import { getProverbForDay } from '../data/proverbsData';
import { getDailyPsalmPrayer } from '../data/prayersData';
import { TeolearnState } from '../types/teolearn';
import { FULL_BIBLE_BOOKS, parseChapterId } from './bibleLibrary';
import { getDailyAdaptiveQuestion } from './megaQuizBank';
import { getLocalDayOfMonth } from '../utils/localDate';

export interface DailyReadingItem {
  id: string;
  kind: 'proverb' | 'nt' | 'psalm' | 'psalm_prayer' | 'question';
  label: string;
  chapterId: string;
  reference: string;
  title: string;
  reason: string;
  dailyPrayer?: string;
  xpReward: number;
  completed: boolean;
}

export interface DailyReadingPlan {
  dateStr: string;
  dayOfMonth: number;
  items: DailyReadingItem[];
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  allDone: boolean;
  encouragement: string;
}

const NT_READING_ORDER: string[] = (() => {
  const order: string[] = [];
  // Prioritize 4 Gospels first, then Acts and Epistles
  const ntBooks = FULL_BIBLE_BOOKS.filter((b) => b.testament === 'NT');
  for (const book of ntBooks) {
    for (let ch = 1; ch <= book.chaptersCount; ch++) {
      order.push(`${book.id}-${ch}`);
    }
  }
  return order;
})();

function hashDate(dateStr: string): number {
  let h = 0;
  for (let i = 0; i < dateStr.length; i++) {
    h = (h * 31 + dateStr.charCodeAt(i)) % 1000003;
  }
  return Math.abs(h);
}

export function getDailyReadingPlan(state: TeolearnState, dateStr: string): DailyReadingPlan {
  const dayOfMonth = getLocalDayOfMonth(dateStr);
  const proverb = getProverbForDay(dayOfMonth);
  const doneSet = new Set(state.dailyReadingDone?.[dateStr] ?? []);
  const readSet = new Set(state.readChapterIds ?? []);
  const prayedPsalmDates = new Set(state.dailyPsalmPrayedDates ?? []);

  // Pin NT chapter for the entire day so completing it stays GREEN instead of jumping to chapter 2
  const pinnedForDay = state.dailyAssignedChapters?.[dateStr];
  const completedNtKeyToday = Array.from(doneSet).find((k) => k.startsWith('nt-'));
  const completedNtChapterFromDone = completedNtKeyToday ? completedNtKeyToday.slice(3) : undefined;
  const firstUnreadNt = NT_READING_ORDER.find((id) => !readSet.has(id));
  const ntChapterId =
    pinnedForDay?.ntChapterId ??
    completedNtChapterFromDone ??
    firstUnreadNt ??
    NT_READING_ORDER[hashDate(dateStr) % NT_READING_ORDER.length];
  const ntParsed = parseChapterId(ntChapterId);

  // Psalm of the day: rotates gracefully across all 150 Psalms with an independent daily prayer
  const psalmNum = pinnedForDay?.psalmNum ?? (((hashDate(dateStr) + dayOfMonth) % 150) + 1);
  const psalmChapterId = `psa-${psalmNum}`;
  const psalmPrayer = getDailyPsalmPrayer(psalmNum);

  // Adaptive Question of the Day
  const preferredDiff =
    state.profile.selfKnowledge === 'avancado'
      ? 'Avançado'
      : state.profile.selfKnowledge === 'moderado'
      ? 'Intermediário'
      : 'Fácil';
  const dailyQ = getDailyAdaptiveQuestion({
    dateStr,
    preferredDifficulty: preferredDiff,
  });
  const dailyQCompleted = state.dailyQuestionDate === dateStr || doneSet.has(`daily-question-${dateStr}`);

  const ntDoneToday = doneSet.has(`nt-${ntChapterId}`) || (pinnedForDay?.ntChapterId === ntChapterId && readSet.has(ntChapterId));
  const proverbDoneToday =
    doneSet.has(`proverb-${proverb.chapterId}`) ||
    (state.proverbsCompletedDates ?? []).includes(dateStr);

  // CRITICAL SEPARATION:
  // 1) Psalm reading is completed ONLY when the full Psalm chapter is read today (never by praying).
  // 2) Psalm prayer is completed ONLY when today's Psalm prayer is concluded (never by reading).
  const psalmReadDoneToday = doneSet.has(`psalm-${psalmChapterId}`);
  const psalmPrayerDoneToday =
    prayedPsalmDates.has(dateStr) || doneSet.has(`psalm-prayer-${psalmChapterId}`);

  const items: DailyReadingItem[] = [
    {
      id: `proverb-${proverb.chapterId}`,
      kind: 'proverb',
      label: 'Provérbio do Dia',
      chapterId: proverb.chapterId,
      reference: `Provérbios ${proverb.day}`,
      title: proverb.title,
      reason: proverbDoneToday ? 'Concluído hoje' : `Sabedoria prática do dia ${dayOfMonth}`,
      xpReward: 8,
      completed: proverbDoneToday,
    },
    {
      id: `nt-${ntChapterId}`,
      kind: 'nt',
      label: 'Novo Testamento',
      chapterId: ntChapterId,
      reference: `${ntParsed.book.name} ${ntParsed.chapter}`,
      title: ntParsed.book.group === 'Evangelhos' ? 'Caminhe com Jesus nos Evangelhos' : `Avance em ${ntParsed.book.name}`,
      reason: ntDoneToday
        ? 'Concluído hoje'
        : firstUnreadNt
        ? 'Leitura designada para hoje'
        : 'Leitura de revisão diária do NT',
      xpReward: 10,
      completed: ntDoneToday,
    },
    {
      id: `psalm-${psalmChapterId}`,
      kind: 'psalm',
      label: 'Leitura do Salmo',
      chapterId: psalmChapterId,
      reference: `Salmos ${psalmNum}`,
      title: psalmPrayer.focus,
      reason: psalmReadDoneToday
        ? 'Leitura integral concluída hoje'
        : 'Leia o capítulo completo do Salmo',
      xpReward: 10,
      completed: psalmReadDoneToday,
    },
    {
      id: `psalm-prayer-${psalmChapterId}`,
      kind: 'psalm_prayer',
      label: 'Oração do Salmo',
      chapterId: psalmChapterId,
      reference: `Orar Salmos ${psalmNum}`,
      title: psalmPrayer.focus,
      reason: psalmPrayerDoneToday
        ? 'Oração concluída hoje'
        : 'Ore o Salmo na Central de Orações',
      dailyPrayer: psalmPrayer.prayerText,
      xpReward: 8,
      completed: psalmPrayerDoneToday,
    },
    {
      id: `daily-question-${dateStr}`,
      kind: 'question',
      label: 'Pergunta do Dia',
      chapterId: '',
      reference: 'Quiz Diário (1 min)',
      title: dailyQ.prompt,
      reason: `Desafio adaptativo (${dailyQ.category})`,
      xpReward: 10,
      completed: dailyQCompleted,
    },
  ];

  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);
  const allDone = completedCount === totalCount;
  const remaining = totalCount - completedCount;

  const encouragement = allDone
    ? 'Deveres diários concluídos! Sua constância na Palavra e na oração está criando raízes profundas.'
    : completedCount === 0
    ? 'Seus 5 deveres diários: Provérbio, capítulo do NT, Leitura do Salmo, Oração do Salmo e Pergunta do Dia.'
    : remaining === 1
    ? 'Quase lá! Falta apenas 1 dever diário para concluir o seu dia com chave de ouro.'
    : completedCount === 1
    ? `Ótimo começo! Faltam ${remaining} deveres curtos para fechar sua jornada diária.`
    : `Bom ritmo! Faltam ${remaining} deveres para concluir sua jornada diária.`;

  return {
    dateStr,
    dayOfMonth,
    items,
    completedCount,
    totalCount,
    progressPercent,
    allDone,
    encouragement,
  };
}
