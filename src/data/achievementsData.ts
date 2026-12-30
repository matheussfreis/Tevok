import { AchievementDef, AchievementRarity, TeolearnState } from '../types/teolearn';
import { DONOR_ACHIEVEMENT_IDS, DONOR_TIERS, hasVerifiedDonorRecognitionForLevel } from '../config/donorTiers';
import {
  ACTIVITY_TIERS,
  computeAccountAgeSnapshot,
  countVerifiedActiveDays,
  HISTORY_TIERS,
  isHistoryTierReached,
} from '../config/prestigeOrnaments';
import { countCompletedQuickStudies } from './quickStudies';
import { normalizeCompletedUnitIds } from './ntLessonMigration';

export type { AchievementRarity };
export const ACHIEVEMENT_RARITIES: AchievementRarity[] = ['Comum', 'Rara', 'Épica', 'Lendária'];

export type AchievementCategory =
  | 'Constância'
  | 'Leitura'
  | 'Escola NT'
  | 'Evangelhos'
  | 'Quizzes'
  | 'Personagens'
  | 'Termos'
  | 'Livros & Perspectivas'
  | 'Atlas & Geografia'
  | 'Pregação & Oratória'
  | 'Dons & Discernimento'
  | 'Missões & Ministério'
  | 'Formação Cristã'
  | 'Colecionáveis'
  | 'Ranks'
  | 'Comunidade & Evolução';

export const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Constância',
  'Leitura',
  'Escola NT',
  'Evangelhos',
  'Quizzes',
  'Personagens',
  'Termos',
  'Livros & Perspectivas',
  'Atlas & Geografia',
  'Pregação & Oratória',
  'Dons & Discernimento',
  'Missões & Ministério',
  'Formação Cristã',
  'Colecionáveis',
  'Ranks',
  'Comunidade & Evolução',
];

export interface AchievementEvalContext {
  readChapterTestaments: Record<string, 'AT' | 'NT'>;
  totalXp: number;
}

interface InternalAchievement extends AchievementDef {
  category: AchievementCategory;
  check: (s: TeolearnState, ctx: AchievementEvalContext) => boolean;
  progress?: (s: TeolearnState, ctx: AchievementEvalContext) => { current: number; target: number };
}

const GOSPEL_IDS = new Set(['mat', 'mrk', 'luk', 'jhn']);
const PAULINE_IDS = new Set(['rom', '1co', '2co', 'gal', 'eph', 'php', 'col', '1th', '2th', '1ti', '2ti', 'tit', 'phm']);
const GENERAL_IDS = new Set(['heb', 'jas', '1pe', '2pe', '1jn', '2jn', '3jn', 'jud', 'rev']);

const countCorrect = (s: TeolearnState) => s.attempts.filter((a) => a.outcome === 'correct').length;
const countIdk = (s: TeolearnState) => s.attempts.filter((a) => a.outcome === 'idk').length;
const countReviewCorrect = (s: TeolearnState) =>
  s.attempts.filter((a) => (a.source === 'review' || a.source === 'fixation') && a.outcome === 'correct').length;
const countNTRead = (s: TeolearnState, ctx: AchievementEvalContext) =>
  s.readChapterIds.filter((id) => ctx.readChapterTestaments[id] === 'NT').length;
const countATRead = (s: TeolearnState, ctx: AchievementEvalContext) =>
  s.readChapterIds.filter((id) => ctx.readChapterTestaments[id] === 'AT').length;
const countGospelChapters = (s: TeolearnState) =>
  s.readChapterIds.filter((id) => GOSPEL_IDS.has(id.split('-')[0])).length;
const uniqueBooksRead = (s: TeolearnState) => new Set(s.readChapterIds.map((id) => id.split('-')[0])).size;
const countPaulineRead = (s: TeolearnState) =>
  s.readChapterIds.filter((id) => PAULINE_IDS.has(id.split('-')[0])).length;
const countGeneralRead = (s: TeolearnState) =>
  s.readChapterIds.filter((id) => GENERAL_IDS.has(id.split('-')[0])).length;
const countNTLessons = (s: TeolearnState) =>
  normalizeCompletedUnitIds(s.completedUnitIds).filter((id) => id.startsWith('nt-')).length;
const countQuickStudiesAT = (s: TeolearnState) =>
  countCompletedQuickStudies('AT', s.completedMissionIds);
const countQuickStudiesNT = (s: TeolearnState) =>
  countCompletedQuickStudies('NT', s.completedMissionIds);
const countUserSermons = (s: TeolearnState) => s.sermons.filter((x) => !x.isSample).length;
const countEvCorrect = (s: TeolearnState) =>
  s.attempts.filter((a) => a.category === 'Evangelhos' && a.outcome === 'correct').length;
const countInterpCorrect = (s: TeolearnState) =>
  s.attempts.filter((a) => a.competency === 'interpretacao' && a.outcome === 'correct').length;
const countAppCorrect = (s: TeolearnState) =>
  s.attempts.filter((a) => a.competency === 'aplicacao' && a.outcome === 'correct').length;
const countDistinctCategoriesCorrect = (s: TeolearnState) =>
  new Set(s.attempts.filter((a) => a.outcome === 'correct').map((a) => a.category)).size;
const countMasteredReviews = (s: TeolearnState) => s.reviews.filter((r) => r.mastered).length;
const countLearnedIdk = (s: TeolearnState) =>
  Math.max(
    (s.learnedIdkQuestionIds ?? []).length,
    s.reviews.filter((r) => (r.everIdk || r.reason === 'idk') && (r.learnedFromIdk || r.mastered)).length
  );
const countPrayers = (s: TeolearnState) =>
  (s.prayedPrayerIds ?? []).length + (s.dailyPsalmPrayedDates ?? []).length;
const countGospelLessons = (s: TeolearnState) =>
  ['nt-mat', 'nt-mrk', 'nt-luk', 'nt-jhn'].filter((id) => s.completedUnitIds.includes(id)).length;
const countActsLessons = (s: TeolearnState) => (s.completedUnitIds.includes('nt-act') ? 1 : 0);
const countPaulineBooksStudied = (s: TeolearnState) =>
  (s.studiedBookIds ?? []).filter((id) => PAULINE_IDS.has(id)).length;
const countGospelBooksStudied = (s: TeolearnState) =>
  (s.studiedBookIds ?? []).filter((id) => GOSPEL_IDS.has(id)).length;
const countNTBooksStudied = (s: TeolearnState) =>
  (s.studiedBookIds ?? []).filter((id) => GOSPEL_IDS.has(id) || PAULINE_IDS.has(id) || GENERAL_IDS.has(id) || id === 'act').length;
const countTruthMyth = (s: TeolearnState) => Object.keys(s.truthMythAnswers ?? {}).length;
const countGiftAnswers = (s: TeolearnState) => Object.keys(s.giftAssessmentAnswers ?? {}).length;
const countAtlasPlaces = (s: TeolearnState) => s.atlasVisitedPlaceIds?.length ?? 0;
const countOratoryDrills = (s: TeolearnState) => s.oratoryDrillsCompleted ?? 0;
const countPreachingQuizzes = (s: TeolearnState) => s.preachingQuizzesCompleted ?? 0;
const countOratoryQuizzes = (s: TeolearnState) => s.oratoryQuizzesCompleted ?? 0;
const countGiftsQuizzes = (s: TeolearnState) => s.giftsQuizzesCompleted ?? 0;
const countPersp = (s: TeolearnState) => s.exploredPerspectiveIds?.length ?? 0;
const countChars = (s: TeolearnState) => s.studiedCharacterIds?.length ?? 0;
const countTerms = (s: TeolearnState) => s.masteredTermIds?.length ?? 0;
const countBooksStudied = (s: TeolearnState) => s.studiedBookIds?.length ?? 0;
const countUserJournal = (s: TeolearnState) =>
  s.journal.filter((j) => j.id !== 'j-welcome').length;
const hasPlace = (s: TeolearnState, id: string) => (s.atlasVisitedPlaceIds ?? []).includes(id);
const hasChar = (s: TeolearnState, needle: string) =>
  (s.studiedCharacterIds ?? []).some((id) => id.toLowerCase().includes(needle));
const hasBookRead = (s: TeolearnState, bookId: string) =>
  s.readChapterIds.some((id) => id.startsWith(`${bookId}-`));
const hasBookStudied = (s: TeolearnState, bookId: string) =>
  (s.studiedBookIds ?? []).includes(bookId);
const hasAttemptCat = (s: TeolearnState, needle: string, min = 1) =>
  s.attempts.filter((a) => a.outcome === 'correct' && a.category.toLowerCase().includes(needle)).length >= min;
const countOtStudiesDone = (s: TeolearnState) =>
  s.completedUnitIds.filter((id) => id.startsWith('ot-')).length;
const countCompletedOtBooks = (s: TeolearnState) => {
  const byBook = new Set<string>();
  for (const id of s.completedUnitIds) {
    if (id.startsWith('ot-')) {
      const parts = id.split('-');
      if (parts.length >= 2) byBook.add(parts[1]);
    }
  }
  return byBook.size;
};
const countLabActionsDone = (s: TeolearnState) =>
  (s.rewardedActionIds ?? []).filter((k) => k.startsWith('study:bible_lab:')).length;
const countLabComparisonsDone = (s: TeolearnState) =>
  (s.rewardedActionIds ?? []).filter((k) => k.startsWith('study:bible_lab:cmp-')).length;
const countLabReviewsDone = (s: TeolearnState) =>
  (s.rewardedActionIds ?? []).filter((k) => k.startsWith('study:bible_lab:rev-')).length;
const countComparativePerspDone = (s: TeolearnState) =>
  (s.rewardedActionIds ?? []).filter((k) => k.startsWith('study:perspective:trad-cp-')).length;
const countVerifiedAtlasDone = (s: TeolearnState) =>
  (s.rewardedActionIds ?? []).filter(
    (k) => k.startsWith('study:city:') || k.startsWith('study:place_region:')
  ).length;
const countActiveDays = (s: TeolearnState) => new Set(s.activeStudyDates ?? []).size;
const hasReturnedAfterGap = (s: TeolearnState) => {
  const dates = Array.from(new Set(s.activeStudyDates ?? [])).sort();
  if (dates.length < 2) return false;
  for (let i = 1; i < dates.length; i++) {
    const a = Date.parse(dates[i - 1]);
    const b = Date.parse(dates[i]);
    if (Number.isFinite(a) && Number.isFinite(b) && (b - a) / 86400000 >= 3) return true;
  }
  return false;
};

const INTERNAL_ACHIEVEMENTS: InternalAchievement[] = [
  // === 1. CONSTÂNCIA (12) ===
  {
    id: 'ach-primeiro-estudo',
    category: 'Constância',
    title: 'Diagnóstico concluído',
    description: 'Você deu o primeiro passo com coragem e honestidade para calibrar sua jornada.',
    criteriaLabel: 'Concluir diagnóstico ou 1 estudo',
    xpReward: 25,
    check: (s) => s.profile.diagnosticComplete || s.completedUnitIds.length >= 1,
  },
  {
    id: 'ach-streak-2',
    category: 'Constância',
    title: 'Dois dias de fé',
    description: 'Voltou no dia seguinte para continuar aprendendo a Palavra.',
    criteriaLabel: 'Sequência de 2 dias',
    xpReward: 25,
    check: (s) => s.streakDays >= 2,
  },
  {
    id: 'ach-streak-3',
    category: 'Constância',
    title: 'Três dias firmes',
    description: 'Um ótimo começo de hábito diário com as Escrituras.',
    criteriaLabel: 'Sequência de 3 dias',
    xpReward: 35,
    check: (s) => s.streakDays >= 3,
  },
  {
    id: 'ach-streak-5',
    category: 'Constância',
    title: 'Semana em construção',
    description: 'Cinco dias consecutivos cultivando sabedoria bíblica.',
    criteriaLabel: 'Sequência de 5 dias',
    xpReward: 50,
    check: (s) => s.streakDays >= 5,
  },
  {
    id: 'ach-streak-7',
    category: 'Constância',
    title: 'Uma semana na Palavra',
    description: 'Sete dias seguidos mostrando que constância vence pressa.',
    criteriaLabel: 'Sequência de 7 dias',
    xpReward: 75,
    check: (s) => s.streakDays >= 7,
  },
  {
    id: 'ach-streak-14',
    category: 'Constância',
    title: 'Duas semanas inabaláveis',
    description: 'Catorze dias crescendo passo a passo.',
    criteriaLabel: 'Sequência de 14 dias',
    xpReward: 120,
    check: (s) => s.streakDays >= 14,
  },
  {
    id: 'ach-streak-30',
    category: 'Constância',
    title: 'Mês de fidelidade',
    description: 'Trinta dias consecutivos transformando estudo em estilo de vida.',
    criteriaLabel: 'Sequência de 30 dias',
    xpReward: 250,
    check: (s) => s.streakDays >= 30,
  },
  {
    id: 'ach-streak-60',
    category: 'Constância',
    title: 'Sessenta dias de raiz',
    description: 'Como árvore plantada junto a correntes de águas.',
    criteriaLabel: 'Sequência de 60 dias',
    xpReward: 350,
    check: (s) => s.streakDays >= 60,
  },
  {
    id: 'ach-meta-hoje',
    category: 'Constância',
    title: 'Meta do dia cumprida',
    description: 'Honrou o tempo que você mesmo separou para Deus hoje.',
    criteriaLabel: 'Atingir meta diária de minutos',
    xpReward: 30,
    check: (s) => s.minutesStudiedToday >= Math.max(5, s.profile.dailyMinutes),
  },
  {
    id: 'ach-diario-1',
    category: 'Constância',
    title: 'Primeira página do diário',
    description: 'Registrou uma reflexão pessoal para guardar o que aprendeu.',
    criteriaLabel: 'Criar 1 registro no diário',
    xpReward: 25,
    check: (s) => countUserJournal(s) >= 1,
  },
  {
    id: 'ach-diario-5',
    category: 'Constância',
    title: 'Diário de discípulo',
    description: 'Cinco reflexões ou dúvidas anotadas com sinceridade.',
    criteriaLabel: 'Criar 5 registros no diário',
    xpReward: 50,
    check: (s) => countUserJournal(s) >= 5,
  },
  {
    id: 'ach-diario-15',
    category: 'Constância',
    title: 'Memória viva da fé',
    description: 'Quinze registros pessoais que contam sua caminhada.',
    criteriaLabel: 'Criar 15 registros no diário',
    xpReward: 100,
    check: (s) => countUserJournal(s) >= 15,
  },

  // === 2. LEITURA (14) ===
  {
    id: 'ach-primeiro-capitulo',
    category: 'Leitura',
    title: 'Primeiro capítulo',
    description: 'Leu e marcou seu primeiro capítulo na Bíblia Sagrada.',
    criteriaLabel: 'Ler 1 capítulo bíblico',
    xpReward: 20,
    check: (s) => s.readChapterIds.length >= 1,
  },
  {
    id: 'ach-leitor-nt',
    category: 'Leitura',
    title: 'Explorador do NT',
    description: 'Três capítulos lidos no Novo Testamento.',
    criteriaLabel: 'Ler 3 capítulos do NT',
    xpReward: 40,
    check: (s, ctx) => countNTRead(s, ctx) >= 3,
  },
  {
    id: 'ach-leitor-constante',
    category: 'Leitura',
    title: 'Leitor dedicado',
    description: 'Cinco capítulos completos registrados na sua história.',
    criteriaLabel: 'Ler 5 capítulos bíblicos',
    xpReward: 60,
    check: (s) => s.readChapterIds.length >= 5,
  },
  {
    id: 'ach-cap-10',
    category: 'Leitura',
    title: 'Dez capítulos de luz',
    description: 'A Palavra já virou companhia frequente na sua rotina.',
    criteriaLabel: 'Ler 10 capítulos',
    xpReward: 80,
    check: (s) => s.readChapterIds.length >= 10,
  },
  {
    id: 'ach-cap-25',
    category: 'Leitura',
    title: 'Vinte e cinco capítulos',
    description: 'Um quarto de centena mergulhando nas Escrituras.',
    criteriaLabel: 'Ler 25 capítulos',
    xpReward: 140,
    check: (s) => s.readChapterIds.length >= 25,
  },
  {
    id: 'ach-cap-50',
    category: 'Leitura',
    title: 'Cinquenta capítulos',
    description: 'Dedicação inspiradora que constrói base teológica sólida.',
    criteriaLabel: 'Ler 50 capítulos',
    xpReward: 220,
    check: (s) => s.readChapterIds.length >= 50,
  },
  {
    id: 'ach-cap-100',
    category: 'Leitura',
    title: 'Centurião da leitura',
    description: 'Cem capítulos lidos com atenção e coração aberto.',
    criteriaLabel: 'Ler 100 capítulos',
    xpReward: 380,
    check: (s) => s.readChapterIds.length >= 100,
  },
  {
    id: 'ach-conhecedor-at',
    category: 'Leitura',
    title: 'Raízes no AT',
    description: 'Leu dois capítulos do Antigo Testamento à luz de Cristo.',
    criteriaLabel: 'Ler 2 capítulos do AT',
    xpReward: 35,
    check: (s, ctx) => countATRead(s, ctx) >= 2,
  },
  {
    id: 'ach-at-10',
    category: 'Leitura',
    title: 'Explorador das promessas',
    description: 'Dez capítulos do Antigo Testamento concluídos.',
    criteriaLabel: 'Ler 10 capítulos do AT',
    xpReward: 95,
    check: (s, ctx) => countATRead(s, ctx) >= 10,
  },
  {
    id: 'ach-paulino-read-3',
    category: 'Leitura',
    title: 'Correspondência paulina',
    description: 'Três capítulos lidos nas cartas do apóstolo Paulo.',
    criteriaLabel: 'Ler 3 capítulos paulinos',
    xpReward: 50,
    check: (s) => countPaulineRead(s) >= 3,
  },
  {
    id: 'ach-gerais-read-3',
    category: 'Leitura',
    title: 'Cartas gerais & Apocalipse',
    description: 'Três capítulos lidos de Hebreus até Apocalipse.',
    criteriaLabel: 'Ler 3 capítulos gerais/Ap',
    xpReward: 55,
    check: (s) => countGeneralRead(s) >= 3,
  },
  {
    id: 'ach-livros-lidos-5',
    category: 'Leitura',
    title: 'Cinco livros abertos',
    description: 'Visitou capítulos de cinco livros diferentes da Bíblia.',
    criteriaLabel: 'Ler em 5 livros distintos',
    xpReward: 60,
    check: (s) => uniqueBooksRead(s) >= 5,
  },
  {
    id: 'ach-favorito-1',
    category: 'Leitura',
    title: 'Versículo no coração',
    description: 'Guardou seu primeiro versículo favorito.',
    criteriaLabel: 'Favoritar 1 versículo',
    xpReward: 20,
    check: (s) => s.favorites.length >= 1,
  },
  {
    id: 'ach-notas-3',
    category: 'Leitura',
    title: 'Anotador atento',
    description: 'Registrou três anotações ou marcações pessoais na leitura.',
    criteriaLabel: '3 notas ou destaques',
    xpReward: 35,
    check: (s) => s.notes.length + s.highlights.length >= 3,
  },

  // === 3. ESCOLA NT (12) ===
  {
    id: 'ach-primeiro-livro',
    category: 'Escola NT',
    title: 'Unidade dominada',
    description: 'Concluiu sua primeira lição guiada na Escola Bíblica.',
    criteriaLabel: 'Concluir 1 unidade da Escola',
    xpReward: 35,
    check: (s) => s.completedUnitIds.length >= 1,
  },
  {
    id: 'ach-nt-3',
    category: 'Escola NT',
    title: 'Primeiros passos no NT',
    description: 'Concluiu três lições passo a passo do Novo Testamento.',
    criteriaLabel: '3 lições NT concluídas',
    xpReward: 45,
    check: (s) => countNTLessons(s) >= 3,
  },
  {
    id: 'ach-nt-5',
    category: 'Escola NT',
    title: 'Estudante da Nova Aliança',
    description: 'Cinco livros do NT estudados com clareza.',
    criteriaLabel: '5 lições NT concluídas',
    xpReward: 65,
    check: (s) => countNTLessons(s) >= 5,
  },
  {
    id: 'ach-guardiao-nt',
    category: 'Escola NT',
    title: 'Guardião do Novo Testamento',
    description: 'Dez lições guiadas do Novo Testamento concluídas!',
    criteriaLabel: '10 lições NT concluídas',
    xpReward: 95,
    check: (s) => countNTLessons(s) >= 10,
  },
  {
    id: 'ach-nt-15',
    category: 'Escola NT',
    title: 'Mais da metade do caminho',
    description: 'Quinze livros do Novo Testamento concluídos.',
    criteriaLabel: '15 lições NT concluídas',
    xpReward: 140,
    check: (s) => countNTLessons(s) >= 15,
  },
  {
    id: 'ach-nt-20',
    category: 'Escola NT',
    title: 'Reta final do NT',
    description: 'Vinte livros estudados passo a passo.',
    criteriaLabel: '20 lições NT concluídas',
    xpReward: 180,
    check: (s) => countNTLessons(s) >= 20,
  },
  {
    id: 'ach-nt-27',
    category: 'Escola NT',
    title: 'Mestre do Novo Testamento',
    description: 'Todos os 27 livros do Novo Testamento concluídos!',
    criteriaLabel: '27 lições NT concluídas',
    xpReward: 320,
    check: (s) => countNTLessons(s) >= 27,
  },
  {
    id: 'ach-atos-lesson',
    category: 'Escola NT',
    title: 'História da Igreja viva',
    description: 'Concluiu o estudo de Atos dos Apóstolos.',
    criteriaLabel: 'Estudar Atos na Escola',
    xpReward: 45,
    check: (s) => countActsLessons(s) >= 1,
  },
  {
    id: 'ach-romanos-lesson',
    category: 'Escola NT',
    title: 'Coração do Evangelho',
    description: 'Concluiu o estudo da carta aos Romanos.',
    criteriaLabel: 'Estudar Romanos na Escola',
    xpReward: 55,
    check: (s) => s.completedUnitIds.includes('nt-rom'),
  },
  {
    id: 'ach-hebreus-lesson',
    category: 'Escola NT',
    title: 'Cristo superior a tudo',
    description: 'Concluiu o estudo da carta aos Hebreus.',
    criteriaLabel: 'Estudar Hebreus na Escola',
    xpReward: 55,
    check: (s) => s.completedUnitIds.includes('nt-heb'),
  },
  {
    id: 'ach-apoc-lesson',
    category: 'Escola NT',
    title: 'Esperança triunfante',
    description: 'Concluiu o estudo de Apocalipse sem medo e com clareza.',
    criteriaLabel: 'Estudar Apocalipse na Escola',
    xpReward: 70,
    check: (s) => s.completedUnitIds.includes('nt-rev'),
  },
  {
    id: 'ach-interesse-at',
    category: 'Escola NT',
    title: 'Olhar para o que vem aí',
    description: 'Ativou aviso para uma seção futura do Antigo Testamento.',
    criteriaLabel: 'Marcar interesse no AT',
    xpReward: 15,
    check: (s) => (s.interestedATGroups ?? []).length >= 1,
  },

  // === 4. EVANGELHOS (10) ===
  {
    id: 'ach-explorador-evangelhos',
    category: 'Evangelhos',
    title: 'Passos com Jesus',
    description: 'Leu seu primeiro capítulo em Mateus, Marcos, Lucas ou João.',
    criteriaLabel: 'Ler 1 capítulo dos Evangelhos',
    xpReward: 30,
    check: (s) => countGospelChapters(s) >= 1,
  },
  {
    id: 'ach-ev-cap-5',
    category: 'Evangelhos',
    title: 'Junto ao Mestre',
    description: 'Leu cinco capítulos nos 4 Evangelhos.',
    criteriaLabel: 'Ler 5 capítulos dos Evangelhos',
    xpReward: 55,
    check: (s) => countGospelChapters(s) >= 5,
  },
  {
    id: 'ach-ev-cap-15',
    category: 'Evangelhos',
    title: 'Caminhando com os doze',
    description: 'Quinze capítulos vividos junto aos ensinamentos de Jesus.',
    criteriaLabel: 'Ler 15 capítulos dos Evangelhos',
    xpReward: 110,
    check: (s) => countGospelChapters(s) >= 15,
  },
  {
    id: 'ach-ev-jhn13',
    category: 'Evangelhos',
    title: 'Lição do Lava-pés',
    description: 'Leu João 13 e contemplou o amor servo de Cristo.',
    criteriaLabel: 'Ler João 13',
    xpReward: 40,
    check: (s) => s.readChapterIds.includes('jhn-13'),
  },
  {
    id: 'ach-ev-jhn4',
    category: 'Evangelhos',
    title: 'Água viva em Sicar',
    description: 'Leu João 4 — encontro que quebra todas as barreiras.',
    criteriaLabel: 'Ler João 4',
    xpReward: 35,
    check: (s) => s.readChapterIds.includes('jhn-4'),
  },
  {
    id: 'ach-ev-mat5',
    category: 'Evangelhos',
    title: 'Sermão do Monte',
    description: 'Leu Mateus 5, o coração ético da Nova Aliança.',
    criteriaLabel: 'Ler Mateus 5',
    xpReward: 35,
    check: (s) => s.readChapterIds.includes('mat-5'),
  },
  {
    id: 'ach-ev-luk15',
    category: 'Evangelhos',
    title: 'Abraço do Pai',
    description: 'Leu Lucas 15, as parábolas do perdido reencontrado.',
    criteriaLabel: 'Ler Lucas 15',
    xpReward: 35,
    check: (s) => s.readChapterIds.includes('luk-15'),
  },
  {
    id: 'ach-mestre-evangelhos',
    category: 'Evangelhos',
    title: 'Mestre dos Evangelhos',
    description: 'Três acertos honestos sobre a vida e ensino de Jesus.',
    criteriaLabel: '3+ acertos em Evangelhos',
    xpReward: 50,
    check: (s) => countEvCorrect(s) >= 3,
  },
  {
    id: 'ach-ev-acertos-10',
    category: 'Evangelhos',
    title: 'Testemunha dos Evangelhos',
    description: 'Dez acertos sobre Mateus, Marcos, Lucas e João.',
    criteriaLabel: '10+ acertos em Evangelhos',
    xpReward: 95,
    check: (s) => countEvCorrect(s) >= 10,
  },
  {
    id: 'ach-4-evangelhos',
    category: 'Evangelhos',
    title: 'Os 4 Evangelhos completos',
    description: 'Concluiu as 4 lições dos Evangelhos na Escola Bíblica!',
    criteriaLabel: 'Concluir Mt, Mc, Lc e Jo',
    xpReward: 130,
    check: (s) => countGospelLessons(s) >= 4,
  },

  // === 5. QUIZZES & HONESTIDADE (14) ===
  {
    id: 'ach-honestidade',
    category: 'Quizzes',
    title: 'Honestidade intelectual',
    description: 'Usou “Não sei” sem chutar — a base do crescimento real.',
    criteriaLabel: 'Usar “Não sei” 1ª vez',
    xpReward: 15,
    check: (s) => countIdk(s) >= 1,
  },
  {
    id: 'ach-idk-5',
    category: 'Quizzes',
    title: 'Humildade sábia',
    description: 'Cinco momentos de sinceridade que aceleram seu domínio.',
    criteriaLabel: 'Usar “Não sei” 5 vezes',
    xpReward: 35,
    check: (s) => countIdk(s) >= 5,
  },
  {
    id: 'ach-quiz-1',
    category: 'Quizzes',
    title: 'Primeiro acerto',
    description: 'Conquistou seu primeiro acerto comprovado em quiz.',
    criteriaLabel: '1 acerto em quiz',
    xpReward: 15,
    check: (s) => countCorrect(s) >= 1,
  },
  {
    id: 'ach-quiz-10',
    category: 'Quizzes',
    title: 'Dez acertos firmes',
    description: 'Sua base bíblica está ficando cada vez mais clara.',
    criteriaLabel: '10 acertos em quizzes',
    xpReward: 40,
    check: (s) => countCorrect(s) >= 10,
  },
  {
    id: 'ach-quiz-25',
    category: 'Quizzes',
    title: 'Vinte e cinco acertos',
    description: 'Excelente constância respondendo com compreensão.',
    criteriaLabel: '25 acertos em quizzes',
    xpReward: 75,
    check: (s) => countCorrect(s) >= 25,
  },
  {
    id: 'ach-quiz-50',
    category: 'Quizzes',
    title: 'Cinquenta acertos',
    description: 'Conhecimento que se consolida na prática.',
    criteriaLabel: '50 acertos em quizzes',
    xpReward: 120,
    check: (s) => countCorrect(s) >= 50,
  },
  {
    id: 'ach-quiz-100',
    category: 'Quizzes',
    title: 'Mente afiada nas Escrituras',
    description: 'Cem acertos reais sem recompensar chutes!',
    criteriaLabel: '100 acertos em quizzes',
    xpReward: 220,
    check: (s) => countCorrect(s) >= 100,
  },
  {
    id: 'ach-quiz-200',
    category: 'Quizzes',
    title: 'Biblioteca viva',
    description: 'Duzentos acertos comprovados ao longo da jornada.',
    criteriaLabel: '200 acertos em quizzes',
    xpReward: 340,
    check: (s) => countCorrect(s) >= 200,
  },
  {
    id: 'ach-teste-fixacao',
    category: 'Quizzes',
    title: 'Fixação consolidada',
    description: 'Concluiu seu primeiro Teste de Fixação focado nos pontos fracos.',
    criteriaLabel: '1 Teste de Fixação',
    xpReward: 35,
    check: (s) => (s.fixationTestsCompleted ?? 0) >= 1,
  },
  {
    id: 'ach-fixacao-5',
    category: 'Quizzes',
    title: 'Disciplina de revisão',
    description: 'Cinco Testes de Fixação concluídos!',
    criteriaLabel: '5 Testes de Fixação',
    xpReward: 85,
    check: (s) => (s.fixationTestsCompleted ?? 0) >= 5,
  },
  {
    id: 'ach-idk-resolvido-1',
    category: 'Quizzes',
    title: 'Dúvida vencida!',
    description: 'Corrigiu com acerto uma questão que antes havia marcado como “Não sei”.',
    criteriaLabel: 'Aprender 1 item marcado como “Não sei”',
    xpReward: 25,
    check: (s) => countLearnedIdk(s) >= 1,
  },
  {
    id: 'ach-idk-resolvido-5',
    category: 'Quizzes',
    title: 'Transformando lacunas em base',
    description: 'Aprendeu e acertou 5 questões que antes eram dúvidas “Não sei”.',
    criteriaLabel: 'Aprender 5 itens de “Não sei”',
    xpReward: 55,
    check: (s) => countLearnedIdk(s) >= 5,
  },
  {
    id: 'ach-mestre-revisao',
    category: 'Quizzes',
    title: 'Virada de chave',
    description: 'Transformou dúvidas em acertos em revisão espaçada ou fixação.',
    criteriaLabel: '1+ acerto em revisão / fixação',
    xpReward: 30,
    check: (s) => countReviewCorrect(s) >= 1 || countLearnedIdk(s) >= 1,
  },
  {
    id: 'ach-revisao-mestre-5',
    category: 'Quizzes',
    title: 'Memória blindada',
    description: 'Dominou cinco itens no ciclo de revisão espaçada.',
    criteriaLabel: '5 itens dominados na revisão',
    xpReward: 65,
    check: (s) => countMasteredReviews(s) >= 5,
  },
  {
    id: 'ach-interprete',
    category: 'Quizzes',
    title: 'Intérprete em desenvolvimento',
    description: 'Aplicou contexto literário e histórico com acerto.',
    criteriaLabel: '3+ acertos em Interpretação',
    xpReward: 45,
    check: (s) => countInterpCorrect(s) >= 3,
  },
  {
    id: 'ach-aplicador',
    category: 'Quizzes',
    title: 'Praticante da Palavra',
    description: 'Cinco acertos conectando ensino bíblico à vida real.',
    criteriaLabel: '5+ acertos em Aplicação',
    xpReward: 55,
    check: (s) => countAppCorrect(s) >= 5,
  },
  {
    id: 'ach-categorias-5',
    category: 'Quizzes',
    title: 'Visão panorâmica',
    description: 'Acertou questões em cinco áreas bíblicas diferentes.',
    criteriaLabel: 'Acertar em 5 categorias',
    xpReward: 60,
    check: (s) => countDistinctCategoriesCorrect(s) >= 5,
  },
  {
    id: 'ach-verdade-mito',
    category: 'Quizzes',
    title: 'Caçador de mitos',
    description: 'Analisou três afirmações no desafio Verdade ou Mito.',
    criteriaLabel: '3 respostas em Verdade ou Mito',
    xpReward: 30,
    check: (s) => countTruthMyth(s) >= 3,
  },

  // === 6. PERSONAGENS (10) ===
  {
    id: 'ach-char-1',
    category: 'Personagens',
    title: 'Primeiro encontro biográfico',
    description: 'Estudou seu primeiro personagem bíblico.',
    criteriaLabel: 'Estudar 1 personagem',
    xpReward: 20,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 1,
  },
  {
    id: 'ach-personagens',
    category: 'Personagens',
    title: 'Conhecedor de histórias',
    description: 'Estudou três ou mais personagens bíblicos.',
    criteriaLabel: 'Estudar 3 personagens',
    xpReward: 40,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 3,
  },
  {
    id: 'ach-char-5',
    category: 'Personagens',
    title: 'Galeria da fé',
    description: 'Cinco vidas transformadas estudadas com profundidade.',
    criteriaLabel: 'Estudar 5 personagens',
    xpReward: 55,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 5,
  },
  {
    id: 'ach-char-10',
    category: 'Personagens',
    title: 'Dez exemplos vivos',
    description: 'Aprendeu com forças e alertas de dez personagens.',
    criteriaLabel: 'Estudar 10 personagens',
    xpReward: 85,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 10,
  },
  {
    id: 'ach-char-15',
    category: 'Personagens',
    title: 'Cronista da Igreja',
    description: 'Quinze personagens estudados no Tevok.',
    criteriaLabel: 'Estudar 15 personagens',
    xpReward: 120,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 15,
  },
  {
    id: 'ach-char-20',
    category: 'Personagens',
    title: 'Nuvem de testemunhas',
    description: 'Vinte trajetórias bíblicas concluídas.',
    criteriaLabel: 'Estudar 20 personagens',
    xpReward: 160,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 20,
  },
  {
    id: 'ach-char-30',
    category: 'Personagens',
    title: 'Enciclopédia de vidas',
    description: 'Todos os 30 personagens estudados!',
    criteriaLabel: 'Estudar 30 personagens',
    xpReward: 260,
    check: (s) => (s.studiedCharacterIds?.length ?? 0) >= 30,
  },
  {
    id: 'ach-char-pedro',
    category: 'Personagens',
    title: 'Aprendendo com Pedro',
    description: 'Estudou a jornada de fé e restauração de Pedro.',
    criteriaLabel: 'Estudar Pedro',
    xpReward: 25,
    check: (s) => (s.studiedCharacterIds ?? []).some((id) => id.includes('pedro')),
  },
  {
    id: 'ach-char-paulo',
    category: 'Personagens',
    title: 'Missão com Paulo',
    description: 'Estudou a conversão e ousadia do apóstolo Paulo.',
    criteriaLabel: 'Estudar Paulo',
    xpReward: 25,
    check: (s) => (s.studiedCharacterIds ?? []).some((id) => id.includes('paulo')),
  },
  {
    id: 'ach-char-maria',
    category: 'Personagens',
    title: 'Obediência de Maria',
    description: 'Estudou a entrega e fé de Maria.',
    criteriaLabel: 'Estudar Maria',
    xpReward: 25,
    check: (s) => (s.studiedCharacterIds ?? []).some((id) => id.includes('maria')),
  },

  // === 7. TERMOS & VOCABULÁRIO (10) ===
  {
    id: 'ach-term-1',
    category: 'Termos',
    title: 'Primeira palavra revelada',
    description: 'Dominou seu primeiro termo bíblico incomum.',
    criteriaLabel: 'Dominar 1 termo',
    xpReward: 15,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 1,
  },
  {
    id: 'ach-termos',
    category: 'Termos',
    title: 'Vocabulário das Escrituras',
    description: 'Dominou 5 termos bíblicos como Pentecostes e Koinonia.',
    criteriaLabel: 'Dominar 5 termos',
    xpReward: 45,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 5,
  },
  {
    id: 'ach-term-10',
    category: 'Termos',
    title: 'Dez chaves de leitura',
    description: 'Cada palavra difícil dominada ilumina dez versículos.',
    criteriaLabel: 'Dominar 10 termos',
    xpReward: 70,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 10,
  },
  {
    id: 'ach-term-20',
    category: 'Termos',
    title: 'Dicionário em mente',
    description: 'Vinte termos bíblicos e teológicos dominados!',
    criteriaLabel: 'Dominar 20 termos',
    xpReward: 120,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 20,
  },
  {
    id: 'ach-term-35',
    category: 'Termos',
    title: 'Fluência teológica',
    description: 'Trinta e cinco conceitos dominados com segurança.',
    criteriaLabel: 'Dominar 35 termos',
    xpReward: 180,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 35,
  },
  {
    id: 'ach-term-50',
    category: 'Termos',
    title: 'Mestre do vocabulário',
    description: 'Cinquenta termos estudados e dominados!',
    criteriaLabel: 'Dominar 50 termos',
    xpReward: 240,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 50,
  },
  {
    id: 'ach-term-75',
    category: 'Termos',
    title: 'Lexicógrafo da fé',
    description: 'Setenta e cinco palavras raras desvendadas.',
    criteriaLabel: 'Dominar 75 termos',
    xpReward: 340,
    check: (s) => (s.masteredTermIds?.length ?? 0) >= 75,
  },
  {
    id: 'ach-term-wesleyano',
    category: 'Termos',
    title: 'Conhecedor de tradições',
    description: 'Dominou o termo Wesleyano e seu contexto histórico.',
    criteriaLabel: 'Dominar "Wesleyano"',
    xpReward: 25,
    check: (s) => (s.masteredTermIds ?? []).some((t) => t.toLowerCase().includes('wesleyan')),
  },
  {
    id: 'ach-term-pentateuco',
    category: 'Termos',
    title: 'Raízes do Pentateuco',
    description: 'Aprendeu o significado dos cinco primeiros livros da Bíblia.',
    criteriaLabel: 'Dominar "Pentateuco"',
    xpReward: 20,
    check: (s) => (s.masteredTermIds ?? []).some((t) => t.toLowerCase().includes('pentateuco')),
  },
  {
    id: 'ach-term-pentecostes',
    category: 'Termos',
    title: 'Entendendo Pentecostes',
    description: 'Dominou o sentido histórico e bíblico do Pentecostes.',
    criteriaLabel: 'Dominar "Pentecostes"',
    xpReward: 20,
    check: (s) => (s.masteredTermIds ?? []).some((t) => t.toLowerCase().includes('pentecostes')),
  },

  // === 8. LIVROS & PERSPECTIVAS (12) ===
  {
    id: 'ach-book-1',
    category: 'Livros & Perspectivas',
    title: 'Primeiro livro mapeado',
    description: 'Aprendeu quem escreveu, quando e por quê em 1 livro bíblico.',
    criteriaLabel: 'Estudar 1 livro no módulo Livros',
    xpReward: 25,
    check: (s) => (s.studiedBookIds?.length ?? 0) >= 1,
  },
  {
    id: 'ach-book-4',
    category: 'Livros & Perspectivas',
    title: 'Autores dos Evangelhos',
    description: 'Conheceu o contexto completo dos 4 Evangelhos.',
    criteriaLabel: 'Estudar os 4 Evangelhos (Livros)',
    xpReward: 70,
    check: (s) => countGospelBooksStudied(s) >= 4,
  },
  {
    id: 'ach-book-10',
    category: 'Livros & Perspectivas',
    title: 'Estudante de contexto',
    description: 'Dez livros mapeados com autoria, data e tema central.',
    criteriaLabel: 'Estudar 10 livros',
    xpReward: 90,
    check: (s) => (s.studiedBookIds?.length ?? 0) >= 10,
  },
  {
    id: 'ach-book-paulinos-5',
    category: 'Livros & Perspectivas',
    title: 'Cartas de Paulo mapeadas',
    description: 'Estudou o contexto de cinco cartas paulinas.',
    criteriaLabel: '5 livros paulinos estudados',
    xpReward: 75,
    check: (s) => countPaulineBooksStudied(s) >= 5,
  },
  {
    id: 'ach-book-nt-20',
    category: 'Livros & Perspectivas',
    title: 'Panorama quase completo',
    description: 'Vinte livros do Novo Testamento estudados em Livros.',
    criteriaLabel: '20 livros do NT estudados',
    xpReward: 150,
    check: (s) => countNTBooksStudied(s) >= 20,
  },
  {
    id: 'ach-book-nt-27',
    category: 'Livros & Perspectivas',
    title: 'Arquivista do NT',
    description: 'Todos os 27 livros do Novo Testamento estudados!',
    criteriaLabel: '27 livros do NT estudados',
    xpReward: 250,
    check: (s) => countNTBooksStudied(s) >= 27,
  },
  {
    id: 'ach-persp-1',
    category: 'Livros & Perspectivas',
    title: 'Novo olhar sobre o texto',
    description: 'Explorou sua primeira passagem por vários ângulos.',
    criteriaLabel: 'Explorar 1 perspectiva da mensagem',
    xpReward: 25,
    check: (s) => (s.exploredPerspectiveIds?.length ?? 0) >= 1,
  },
  {
    id: 'ach-persp-lava-pes',
    category: 'Livros & Perspectivas',
    title: 'Deixar Deus cuidar',
    description: 'Meditou nos vários ângulos de João 13 (Jesus lava os pés).',
    criteriaLabel: 'Explorar João 13 nas Perspectivas',
    xpReward: 40,
    check: (s) => (s.exploredPerspectiveIds ?? []).includes('persp-jhn-13-lava-pes'),
  },
  {
    id: 'ach-persp-5',
    category: 'Livros & Perspectivas',
    title: 'Olhar multifacetado',
    description: 'Explorou cinco passagens em múltiplos ângulos.',
    criteriaLabel: 'Explorar 5 perspectivas',
    xpReward: 65,
    check: (s) => (s.exploredPerspectiveIds?.length ?? 0) >= 5,
  },
  {
    id: 'ach-persp-10',
    category: 'Livros & Perspectivas',
    title: 'Profundidade pastoral',
    description: 'Dez passagens contempladas sob diversas perspectivas.',
    criteriaLabel: 'Explorar 10 perspectivas',
    xpReward: 110,
    check: (s) => (s.exploredPerspectiveIds?.length ?? 0) >= 10,
  },
  {
    id: 'ach-persp-15',
    category: 'Livros & Perspectivas',
    title: 'Olhos treinados',
    description: 'Quinze passagens exploradas com sensibilidade e contexto.',
    criteriaLabel: 'Explorar 15 perspectivas',
    xpReward: 160,
    check: (s) => (s.exploredPerspectiveIds?.length ?? 0) >= 15,
  },
  {
    id: 'ach-persp-18',
    category: 'Livros & Perspectivas',
    title: 'Teologia com coração',
    description: 'Todas as 18 perspectivas da mensagem exploradas!',
    criteriaLabel: 'Explorar 18 perspectivas',
    xpReward: 220,
    check: (s) => (s.exploredPerspectiveIds?.length ?? 0) >= 18,
  },

  // === 9. MISSÕES & MINISTÉRIO (12) ===
  {
    id: 'ach-mis-1',
    category: 'Missões & Ministério',
    title: 'Primeira missão cumprida',
    description: 'Concluiu sua primeira missão prática do Novo Testamento.',
    criteriaLabel: 'Concluir 1 missão NT',
    xpReward: 25,
    check: (s) => (s.completedMissionIds?.length ?? 0) >= 1,
  },
  {
    id: 'ach-missoes',
    category: 'Missões & Ministério',
    title: 'Foco em missão',
    description: 'Três missões práticas concluídas no Novo Testamento.',
    criteriaLabel: 'Concluir 3 missões NT',
    xpReward: 50,
    check: (s) => (s.completedMissionIds?.length ?? 0) >= 3,
  },
  {
    id: 'ach-mis-6',
    category: 'Missões & Ministério',
    title: 'Enviado em prática',
    description: 'Seis missões concluídas com constância.',
    criteriaLabel: 'Concluir 6 missões NT',
    xpReward: 80,
    check: (s) => (s.completedMissionIds?.length ?? 0) >= 6,
  },
  {
    id: 'ach-mis-12',
    category: 'Missões & Ministério',
    title: 'Embaixador do Reino',
    description: 'Doze missões do Novo Testamento concluídas!',
    criteriaLabel: 'Concluir 12 missões NT',
    xpReward: 140,
    check: (s) => (s.completedMissionIds?.length ?? 0) >= 12,
  },
  {
    id: 'ach-mis-20',
    category: 'Missões & Ministério',
    title: 'Todas as missões NT',
    description: 'Completou todas as 20 missões do Novo Testamento!',
    criteriaLabel: 'Concluir 20 missões NT',
    xpReward: 240,
    check: (s) => (s.completedMissionIds?.length ?? 0) >= 20,
  },
  {
    id: 'ach-pregador',
    category: 'Missões & Ministério',
    title: 'Pregador em formação',
    description: 'Criou e salvou seu primeiro esboço de sermão.',
    criteriaLabel: 'Salvar 1 esboço próprio',
    xpReward: 40,
    check: (s) => countUserSermons(s) >= 1,
  },
  {
    id: 'ach-pregador-3',
    category: 'Missões & Ministério',
    title: 'Três mensagens prontas',
    description: 'Organizou três esboços bíblicos próprios.',
    criteriaLabel: 'Salvar 3 esboços próprios',
    xpReward: 75,
    check: (s) => countUserSermons(s) >= 3,
  },
  {
    id: 'ach-pregador-10',
    category: 'Missões & Ministério',
    title: 'Púlpito preparado',
    description: 'Dez esboços próprios criados com fidelidade ao texto.',
    criteriaLabel: 'Salvar 10 esboços próprios',
    xpReward: 160,
    check: (s) => countUserSermons(s) >= 10,
  },
  {
    id: 'ach-oratoria-1',
    category: 'Missões & Ministério',
    title: 'Primeira aula simulada',
    description: 'Praticou comunicação clara no simulador de aulas.',
    criteriaLabel: '1 simulação de aula',
    xpReward: 35,
    check: (s) => s.classSimulations.length >= 1,
  },
  {
    id: 'ach-lab-1',
    category: 'Missões & Ministério',
    title: 'Investigador bíblico',
    description: 'Salvou uma descoberta no Laboratório Bíblico.',
    criteriaLabel: '1 descoberta no Laboratório',
    xpReward: 30,
    check: (s) => s.savedDiscoveries.length >= 1,
  },
  {
    id: 'ach-lab-5',
    category: 'Missões & Ministério',
    title: 'Além das palavras',
    description: 'Cinco descobertas salvas no Laboratório Bíblico.',
    criteriaLabel: '5 descobertas no Laboratório',
    xpReward: 70,
    check: (s) => s.savedDiscoveries.length >= 5,
  },
  {
    id: 'ach-dons-eval',
    category: 'Missões & Ministério',
    title: 'Descobrindo áreas de serviço',
    description: 'Respondeu cinco itens do autoconhecimento ministerial.',
    criteriaLabel: '5 respostas em Dons',
    xpReward: 35,
    check: (s) => countGiftAnswers(s) >= 5,
  },

  // === 10. RANKS & XP (8 — alinhados à nova escada Ferro → Mestre!) ===
  {
    id: 'ach-estudante-dedicado',
    category: 'Ranks',
    title: 'Ferro IV · Constância exemplar',
    description: 'Alcançou 500 XP em estudos reais e avançou para a divisão Ferro IV.',
    criteriaLabel: 'Atingir 500 XP (Ferro IV)',
    xpReward: 35,
    check: (_, ctx) => ctx.totalXp >= 500,
  },
  {
    id: 'ach-rank-bronze',
    category: 'Ranks',
    title: 'Rank Bronze · Base firme',
    description: 'Alcançou 2.500 XP e ingressou na categoria Bronze V.',
    criteriaLabel: 'Atingir 2.500 XP (Bronze V)',
    xpReward: 60,
    check: (_, ctx) => ctx.totalXp >= 2500,
  },
  {
    id: 'ach-rank-prata',
    category: 'Ranks',
    title: 'Rank Prata · Disciplina madura',
    description: 'Alcançou 7.500 XP e ingressou na categoria Prata V.',
    criteriaLabel: 'Atingir 7.500 XP (Prata V)',
    xpReward: 95,
    check: (_, ctx) => ctx.totalXp >= 7500,
  },
  {
    id: 'ach-rank-ouro',
    category: 'Ranks',
    title: 'Rank Ouro · Estudante dedicado',
    description: 'Alcançou 16.500 XP e ingressou na categoria Ouro V.',
    criteriaLabel: 'Atingir 16.500 XP (Ouro V)',
    xpReward: 140,
    check: (_, ctx) => ctx.totalXp >= 16500,
  },
  {
    id: 'ach-rank-platina',
    category: 'Ranks',
    title: 'Rank Platina · Síntese bíblica',
    description: 'Alcançou 32.000 XP e ingressou na categoria Platina V.',
    criteriaLabel: 'Atingir 32.000 XP (Platina V)',
    xpReward: 200,
    check: (_, ctx) => ctx.totalXp >= 32000,
  },
  {
    id: 'ach-rank-diamante',
    category: 'Ranks',
    title: 'Rank Diamante · Excelência analítica',
    description: 'Alcançou 56.000 XP e ingressou na categoria Diamante V.',
    criteriaLabel: 'Atingir 56.000 XP (Diamante V)',
    xpReward: 280,
    check: (_, ctx) => ctx.totalXp >= 56000,
  },
  {
    id: 'ach-rank-lider',
    category: 'Ranks',
    title: 'Rank Líder · Referência de estudo',
    description: 'Alcançou 92.000 XP e ingressou na categoria Líder V.',
    criteriaLabel: 'Atingir 92.000 XP (Líder V)',
    xpReward: 380,
    check: (_, ctx) => ctx.totalXp >= 92000,
  },
  {
    id: 'ach-rank-mestre',
    category: 'Ranks',
    title: 'Rank Mestre · Perseverança plena',
    description: 'Alcançou 145.000 XP e ingressou na categoria máxima Mestre III (3 divisões: III → II → I).',
    criteriaLabel: 'Atingir 145.000 XP (Mestre III)',
    xpReward: 550,
    check: (_, ctx) => ctx.totalXp >= 145000,
  },
  {
    id: 'ach-prayer-1',
    category: 'Constância',
    title: 'Vida de oração',
    description: 'Registrou sua primeira oração guiada ou Salmo do Dia em oração.',
    criteriaLabel: 'Orar 1 vez no app',
    xpReward: 15,
    check: (s) => countPrayers(s) >= 1,
  },
  {
    id: 'ach-prayer-5',
    category: 'Constância',
    title: 'Constância no secreto',
    description: 'Registrou cinco momentos de oração bíblica no Tevok.',
    criteriaLabel: 'Registrar 5 orações',
    xpReward: 35,
    check: (s) => countPrayers(s) >= 5,
  },
  {
    id: 'ach-prayer-15',
    category: 'Constância',
    title: 'Intercessor fiel',
    description: 'Quinze momentos de oração em diferentes temas bíblicos.',
    criteriaLabel: 'Registrar 15 orações',
    xpReward: 75,
    check: (s) => countPrayers(s) >= 15,
  },

  // === 11. EXPANSÃO DE CONSTÂNCIA & HÁBITOS (12) ===
  { id: 'ach-streak-45', category: 'Constância', title: 'Quarenta e cinco dias', description: 'Manteve ritmo constante por um mês e meio.', criteriaLabel: 'Sequência de 45 dias', xpReward: 280, check: (s) => s.streakDays >= 45 },
  { id: 'ach-streak-90', category: 'Constância', title: 'Trimestre inabalável', description: 'Noventa dias seguidos meditando nas Escrituras.', criteriaLabel: 'Sequência de 90 dias', xpReward: 420, check: (s) => s.streakDays >= 90 },
  { id: 'ach-streak-120', category: 'Constância', title: 'Quatro meses firmes', description: 'Disciplina de discípulo consolidada.', criteriaLabel: 'Sequência de 120 dias', xpReward: 500, check: (s) => s.streakDays >= 120 },
  { id: 'ach-streak-180', category: 'Constância', title: 'Semestre na Palavra', description: 'Meio ano contínuo crescendo em sabedoria.', criteriaLabel: 'Sequência de 180 dias', xpReward: 650, check: (s) => s.streakDays >= 180 },
  { id: 'ach-streak-365', category: 'Constância', title: 'Ano inteiro de constância', description: 'Um ano completo caminhando todos os dias na Bíblia.', criteriaLabel: 'Sequência de 365 dias', xpReward: 1000, check: (s) => s.streakDays >= 365 },
  { id: 'ach-diario-3', category: 'Constância', title: 'Três anotações vivas', description: 'Cultivou o hábito de registrar o que Deus ensina.', criteriaLabel: '3 registros no diário', xpReward: 35, check: (s) => countUserJournal(s) >= 3 },
  { id: 'ach-diario-10', category: 'Constância', title: 'Caderno de sabedoria', description: 'Dez reflexões escritas no seu diário pessoal.', criteriaLabel: '10 registros no diário', xpReward: 75, check: (s) => countUserJournal(s) >= 10 },
  { id: 'ach-diario-30', category: 'Constância', title: 'Trinta memórias da graça', description: 'Trinta registros edificantes preservados.', criteriaLabel: '30 registros no diário', xpReward: 160, check: (s) => countUserJournal(s) >= 30 },
  { id: 'ach-fav-5', category: 'Constância', title: 'Cinco tesouros guardados', description: 'Cinco versículos favoritos sempre à mão.', criteriaLabel: '5 versículos favoritos', xpReward: 35, check: (s) => s.favorites.length >= 5 },
  { id: 'ach-fav-15', category: 'Constância', title: 'Coleção de promessas', description: 'Quinze versículos marcados no coração.', criteriaLabel: '15 versículos favoritos', xpReward: 70, check: (s) => s.favorites.length >= 15 },
  { id: 'ach-fav-30', category: 'Constância', title: 'Trinta versículos âncora', description: 'Uma biblioteca pessoal de passagens amadas.', criteriaLabel: '30 versículos favoritos', xpReward: 120, check: (s) => s.favorites.length >= 30 },
  { id: 'ach-notas-10', category: 'Constância', title: 'Escriba diligente', description: 'Dez notas ou destaques feitos durante a leitura.', criteriaLabel: '10 notas ou destaques', xpReward: 75, check: (s) => s.notes.length + s.highlights.length >= 10 },

  // === 12. EXPANSÃO DE LEITURA (18) ===
  { id: 'ach-cap-15', category: 'Leitura', title: 'Quinze capítulos', description: 'Avançou de forma consistente na leitura bíblica.', criteriaLabel: 'Ler 15 capítulos', xpReward: 95, check: (s) => s.readChapterIds.length >= 15 },
  { id: 'ach-cap-75', category: 'Leitura', title: 'Setenta e cinco capítulos', description: 'Um grande salto de familiaridade com o texto bíblico.', criteriaLabel: 'Ler 75 capítulos', xpReward: 280, check: (s) => s.readChapterIds.length >= 75 },
  { id: 'ach-cap-150', category: 'Leitura', title: 'Cento e cinquenta capítulos', description: 'Mais de cem e cinquenta capítulos lidos com atenção.', criteriaLabel: 'Ler 150 capítulos', xpReward: 460, check: (s) => s.readChapterIds.length >= 150 },
  { id: 'ach-cap-200', category: 'Leitura', title: 'Duzentos capítulos', description: 'Fôlego exemplar de leitura das Escrituras.', criteriaLabel: 'Ler 200 capítulos', xpReward: 560, check: (s) => s.readChapterIds.length >= 200 },
  { id: 'ach-cap-300', category: 'Leitura', title: 'Trezentos capítulos', description: 'Uma jornada profunda por toda a Bíblia.', criteriaLabel: 'Ler 300 capítulos', xpReward: 720, check: (s) => s.readChapterIds.length >= 300 },
  { id: 'ach-cap-500', category: 'Leitura', title: 'Meio milhar de capítulos', description: 'Quinhentos capítulos lidos no Tevok!', criteriaLabel: 'Ler 500 capítulos', xpReward: 950, check: (s) => s.readChapterIds.length >= 500 },
  { id: 'ach-nt-read-10', category: 'Leitura', title: 'Dez capítulos no NT', description: 'Dez janelas abertas na Nova Aliança.', criteriaLabel: '10 capítulos do NT', xpReward: 70, check: (s, ctx) => countNTRead(s, ctx) >= 10 },
  { id: 'ach-nt-read-25', category: 'Leitura', title: 'Vinte e cinco no NT', description: 'Ritmo admirável no Novo Testamento.', criteriaLabel: '25 capítulos do NT', xpReward: 130, check: (s, ctx) => countNTRead(s, ctx) >= 25 },
  { id: 'ach-nt-read-50', category: 'Leitura', title: 'Cinquenta no NT', description: 'Mergulho profundo nos ensinos de Cristo e dos apóstolos.', criteriaLabel: '50 capítulos do NT', xpReward: 220, check: (s, ctx) => countNTRead(s, ctx) >= 50 },
  { id: 'ach-nt-read-100', category: 'Leitura', title: 'Cem no NT', description: 'Mais de um terço do Novo Testamento lido.', criteriaLabel: '100 capítulos do NT', xpReward: 380, check: (s, ctx) => countNTRead(s, ctx) >= 100 },
  { id: 'ach-at-read-25', category: 'Leitura', title: 'Raízes profundas no AT', description: 'Vinte e cinco capítulos lidos no Antigo Testamento.', criteriaLabel: '25 capítulos do AT', xpReward: 150, check: (s, ctx) => countATRead(s, ctx) >= 25 },
  { id: 'ach-at-read-50', category: 'Leitura', title: 'Caminhos antigos (AT)', description: 'Cinquenta capítulos lidos na Primeira Aliança.', criteriaLabel: '50 capítulos do AT', xpReward: 250, check: (s, ctx) => countATRead(s, ctx) >= 50 },
  { id: 'ach-livros-lidos-10', category: 'Leitura', title: 'Dez livros visitados', description: 'Explorou passagens em dez livros distintos.', criteriaLabel: 'Ler em 10 livros', xpReward: 90, check: (s) => uniqueBooksRead(s) >= 10 },
  { id: 'ach-livros-lidos-20', category: 'Leitura', title: 'Vinte livros visitados', description: 'Panorama amplo de vinte livros bíblicos.', criteriaLabel: 'Ler em 20 livros', xpReward: 160, check: (s) => uniqueBooksRead(s) >= 20 },
  { id: 'ach-livros-lidos-35', category: 'Leitura', title: 'Trinta e cinco livros', description: 'Conheceu de perto mais da metade da biblioteca bíblica.', criteriaLabel: 'Ler em 35 livros', xpReward: 260, check: (s) => uniqueBooksRead(s) >= 35 },
  { id: 'ach-livros-lidos-66', category: 'Leitura', title: 'Os 66 livros abertos', description: 'Leu ao menos um capítulo em cada livro da Bíblia!', criteriaLabel: 'Ler nos 66 livros', xpReward: 800, check: (s) => uniqueBooksRead(s) >= 66 },
  { id: 'ach-read-gen', category: 'Leitura', title: 'No princípio (Gênesis)', description: 'Iniciou a leitura de Gênesis.', criteriaLabel: 'Ler 1 capítulo de Gênesis', xpReward: 25, check: (s) => hasBookRead(s, 'gen') },
  { id: 'ach-read-psa', category: 'Leitura', title: 'Coração nos Salmos', description: 'Leu ao menos um Salmo.', criteriaLabel: 'Ler 1 Salmo', xpReward: 25, check: (s) => hasBookRead(s, 'psa') },

  // === 13. EXPANSÃO DE QUIZZES & HONESTIDADE (14) ===
  { id: 'ach-quiz-5', category: 'Quizzes', title: 'Cinco acertos iniciais', description: 'Começando com firmeza e honestidade.', criteriaLabel: '5 acertos em quizzes', xpReward: 25, check: (s) => countCorrect(s) >= 5 },
  { id: 'ach-quiz-75', category: 'Quizzes', title: 'Setenta e cinco acertos', description: 'Base consolidada em crescimento acelerado.', criteriaLabel: '75 acertos em quizzes', xpReward: 160, check: (s) => countCorrect(s) >= 75 },
  { id: 'ach-quiz-150', category: 'Quizzes', title: 'Cento e cinquenta acertos', description: 'Domínio sólido e verificável nas Escrituras.', criteriaLabel: '150 acertos em quizzes', xpReward: 270, check: (s) => countCorrect(s) >= 150 },
  { id: 'ach-quiz-300', category: 'Quizzes', title: 'Trezentos acertos', description: 'Constância rara em avaliações honestas.', criteriaLabel: '300 acertos em quizzes', xpReward: 420, check: (s) => countCorrect(s) >= 300 },
  { id: 'ach-quiz-500', category: 'Quizzes', title: 'Meio milhar de acertos', description: 'Quinhentas respostas corretas acumuladas!', criteriaLabel: '500 acertos em quizzes', xpReward: 620, check: (s) => countCorrect(s) >= 500 },
  { id: 'ach-quiz-750', category: 'Quizzes', title: 'Setecentos e cinquenta', description: 'Conhecimento bíblico amplo e testado.', criteriaLabel: '750 acertos em quizzes', xpReward: 820, check: (s) => countCorrect(s) >= 750 },
  { id: 'ach-quiz-1000', category: 'Quizzes', title: 'Mil acertos reais', description: 'Marco histórico de domínio bíblico no Tevok!', criteriaLabel: '1.000 acertos em quizzes', xpReward: 1200, check: (s) => countCorrect(s) >= 1000 },
  { id: 'ach-idk-15', category: 'Quizzes', title: 'Sinceridade constante', description: 'Quinze vezes escolheu aprender em vez de chutar.', criteriaLabel: 'Usar “Não sei” 15 vezes', xpReward: 65, check: (s) => countIdk(s) >= 15 },
  { id: 'ach-fixacao-10', category: 'Quizzes', title: 'Dez testes de fixação', description: 'Eliminou lacunas com disciplina exemplar.', criteriaLabel: '10 Testes de Fixação', xpReward: 160, check: (s) => (s.fixationTestsCompleted ?? 0) >= 10 },
  { id: 'ach-revisao-mestre-15', category: 'Quizzes', title: 'Memória de aço', description: 'Quinze itens consolidados na revisão espaçada.', criteriaLabel: '15 itens dominados', xpReward: 170, check: (s) => countMasteredReviews(s) >= 15 },
  { id: 'ach-revisao-mestre-30', category: 'Quizzes', title: 'Retenção exemplar', description: 'Trinta pontos fracos transformados em domínio.', criteriaLabel: '30 itens dominados', xpReward: 280, check: (s) => countMasteredReviews(s) >= 30 },
  { id: 'ach-categorias-8', category: 'Quizzes', title: 'Oito áreas dominadas', description: 'Acertou questões em oito categorias diferentes.', criteriaLabel: 'Acertar em 8 categorias', xpReward: 110, check: (s) => countDistinctCategoriesCorrect(s) >= 8 },
  { id: 'ach-categorias-12', category: 'Quizzes', title: 'Doze frentes bíblicas', description: 'Versatilidade em doze áreas de estudo.', criteriaLabel: 'Acertar em 12 categorias', xpReward: 190, check: (s) => countDistinctCategoriesCorrect(s) >= 12 },
  { id: 'ach-verdade-mito-10', category: 'Quizzes', title: 'Discernimento bíblico', description: 'Respondeu dez desafios de Verdade ou Mito.', criteriaLabel: '10 em Verdade ou Mito', xpReward: 65, check: (s) => countTruthMyth(s) >= 10 },

  // === 14. EXPANSÃO DE PERSONAGENS (15) ===
  { id: 'ach-char-25', category: 'Personagens', title: 'Vinte e cinco histórias', description: 'Vinte e cinco vidas bíblicas estudadas com atenção.', criteriaLabel: 'Estudar 25 personagens', xpReward: 210, check: (s) => countChars(s) >= 25 },
  { id: 'ach-char-35', category: 'Personagens', title: 'Trinta e cinco biografias', description: 'Cruzou fronteiras entre o AT e o NT nos personagens.', criteriaLabel: 'Estudar 35 personagens', xpReward: 290, check: (s) => countChars(s) >= 35 },
  { id: 'ach-char-45', category: 'Personagens', title: 'Quarenta e cinco vozes', description: 'Quarenta e cinco histórias estudadas em profundidade.', criteriaLabel: 'Estudar 45 personagens', xpReward: 380, check: (s) => countChars(s) >= 45 },
  { id: 'ach-char-55', category: 'Personagens', title: 'Cinquenta e cinco vidas', description: 'Galeria monumental de exemplos e alertas bíblicos.', criteriaLabel: 'Estudar 55 personagens', xpReward: 480, check: (s) => countChars(s) >= 55 },
  { id: 'ach-char-60', category: 'Personagens', title: 'Grande Nuvem (60+)', description: 'Estudou 60 personagens entre AT e NT!', criteriaLabel: 'Estudar 60 personagens', xpReward: 600, check: (s) => countChars(s) >= 60 },
  { id: 'ach-char-abraao', category: 'Personagens', title: 'Fé de Abraão', description: 'Estudou a jornada e aliança do patriarca Abraão.', criteriaLabel: 'Estudar Abraão', xpReward: 30, check: (s) => hasChar(s, 'abraao') },
  { id: 'ach-char-moises', category: 'Personagens', title: 'Chamado de Moisés', description: 'Estudou a vida e liderança de Moisés.', criteriaLabel: 'Estudar Moisés', xpReward: 30, check: (s) => hasChar(s, 'moises') },
  { id: 'ach-char-davi', category: 'Personagens', title: 'Coração de Davi', description: 'Estudou o pastor, rei e salmista Davi.', criteriaLabel: 'Estudar Davi', xpReward: 30, check: (s) => hasChar(s, 'davi') },
  { id: 'ach-char-elias', category: 'Personagens', title: 'Zelo de Elias', description: 'Estudou o ministério profético de Elias.', criteriaLabel: 'Estudar Elias', xpReward: 30, check: (s) => hasChar(s, 'elias') },
  { id: 'ach-char-isaias', category: 'Personagens', title: 'Visão de Isaías', description: 'Estudou o profeta messiânico Isaías.', criteriaLabel: 'Estudar Isaías', xpReward: 30, check: (s) => hasChar(s, 'isaias') },
  { id: 'ach-char-ester', category: 'Personagens', title: 'Coragem de Ester', description: 'Estudou a providência na história de Ester.', criteriaLabel: 'Estudar Ester', xpReward: 30, check: (s) => hasChar(s, 'ester') },
  { id: 'ach-char-rute', category: 'Personagens', title: 'Lealdade de Rute', description: 'Estudou a fidelidade de Rute na linhagem de Cristo.', criteriaLabel: 'Estudar Rute', xpReward: 30, check: (s) => hasChar(s, 'rute') },
  { id: 'ach-char-daniel', category: 'Personagens', title: 'Integridade de Daniel', description: 'Estudou a oração e fidelidade de Daniel no exílio.', criteriaLabel: 'Estudar Daniel', xpReward: 30, check: (s) => hasChar(s, 'daniel') },
  { id: 'ach-char-jose', category: 'Personagens', title: 'Perdão de José', description: 'Estudou a providência na vida de José do Egito.', criteriaLabel: 'Estudar José', xpReward: 30, check: (s) => hasChar(s, 'jose-egito') || hasChar(s, 'jose') },
  { id: 'ach-char-joao-ev', category: 'Personagens', title: 'Discípulo amado', description: 'Estudou a história e escritos do apóstolo João.', criteriaLabel: 'Estudar João', xpReward: 30, check: (s) => hasChar(s, 'joao-apostolo') || hasChar(s, 'joao') },

  // === 15. EXPANSÃO DE PERSPECTIVAS & LIVROS (16) ===
  { id: 'ach-persp-25', category: 'Livros & Perspectivas', title: 'Vinte e cinco olhares', description: 'Explorou 25 perspectivas da mensagem.', criteriaLabel: '25 perspectivas exploradas', xpReward: 180, check: (s) => countPersp(s) >= 25 },
  { id: 'ach-persp-50', category: 'Livros & Perspectivas', title: 'Cinquenta ângulos', description: 'Enxerga cada texto com profundidade crescente.', criteriaLabel: '50 perspectivas exploradas', xpReward: 260, check: (s) => countPersp(s) >= 50 },
  { id: 'ach-persp-100', category: 'Livros & Perspectivas', title: 'Cem perspectivas', description: 'Centena de passagens meditadas sob múltiplos ângulos!', criteriaLabel: '100 perspectivas exploradas', xpReward: 380, check: (s) => countPersp(s) >= 100 },
  { id: 'ach-persp-250', category: 'Livros & Perspectivas', title: 'Duzentas e cinquenta', description: 'Olhar pastoral maduro em centenas de textos.', criteriaLabel: '250 perspectivas exploradas', xpReward: 520, check: (s) => countPersp(s) >= 250 },
  { id: 'ach-persp-500', category: 'Livros & Perspectivas', title: 'Quinhentas perspectivas', description: 'Um quarto do acervo completo explorado!', criteriaLabel: '500 perspectivas exploradas', xpReward: 700, check: (s) => countPersp(s) >= 500 },
  { id: 'ach-persp-1000', category: 'Livros & Perspectivas', title: 'Mil perspectivas', description: 'Feito extraordinário de meditação bíblica.', criteriaLabel: '1.000 perspectivas exploradas', xpReward: 1000, check: (s) => countPersp(s) >= 1000 },
  { id: 'ach-persp-2000', category: 'Livros & Perspectivas', title: 'Horizonte total (2.000+)', description: 'Explorou 2.000 perspectivas entre NT e AT!', criteriaLabel: '2.000 perspectivas exploradas', xpReward: 1500, check: (s) => countPersp(s) >= 2000 },
  { id: 'ach-book-15', category: 'Livros & Perspectivas', title: 'Quinze livros estudados', description: 'Autoria, data e tema de 15 livros bíblicos.', criteriaLabel: 'Estudar 15 livros', xpReward: 120, check: (s) => countBooksStudied(s) >= 15 },
  { id: 'ach-book-30', category: 'Livros & Perspectivas', title: 'Trinta livros estudados', description: 'Domínio amplo do contexto canônico.', criteriaLabel: 'Estudar 30 livros', xpReward: 210, check: (s) => countBooksStudied(s) >= 30 },
  { id: 'ach-book-45', category: 'Livros & Perspectivas', title: 'Quarenta e cinco livros', description: 'Rumo ao panorama completo das Escrituras.', criteriaLabel: 'Estudar 45 livros', xpReward: 320, check: (s) => countBooksStudied(s) >= 45 },
  { id: 'ach-book-66', category: 'Livros & Perspectivas', title: 'Mestre dos 66 livros', description: 'Concluiu o estudo de contexto dos 66 livros!', criteriaLabel: 'Estudar todos os 66 livros', xpReward: 650, check: (s) => countBooksStudied(s) >= 66 },
  { id: 'ach-book-rom', category: 'Livros & Perspectivas', title: 'Mapa de Romanos', description: 'Estudou autoria, data e propósito de Romanos.', criteriaLabel: 'Estudar livro Romanos', xpReward: 25, check: (s) => hasBookStudied(s, 'rom') },
  { id: 'ach-book-act', category: 'Livros & Perspectivas', title: 'Mapa de Atos', description: 'Estudou o contexto histórico do livro de Atos.', criteriaLabel: 'Estudar livro Atos', xpReward: 25, check: (s) => hasBookStudied(s, 'act') },
  { id: 'ach-book-rev', category: 'Livros & Perspectivas', title: 'Mapa de Apocalipse', description: 'Estudou o gênero apocalíptico e propósito de Apocalipse.', criteriaLabel: 'Estudar livro Apocalipse', xpReward: 35, check: (s) => hasBookStudied(s, 'rev') },
  { id: 'ach-book-gen', category: 'Livros & Perspectivas', title: 'Mapa de Gênesis', description: 'Estudou a estrutura e propósito de Gênesis.', criteriaLabel: 'Estudar livro Gênesis', xpReward: 25, check: (s) => hasBookStudied(s, 'gen') },
  { id: 'ach-book-isa', category: 'Livros & Perspectivas', title: 'Mapa de Isaías', description: 'Estudou o contexto profético de Isaías.', criteriaLabel: 'Estudar livro Isaías', xpReward: 30, check: (s) => hasBookStudied(s, 'isa') },

  // === 16. EXPANSÃO DE TERMOS (5) ===
  { id: 'ach-term-15', category: 'Termos', title: 'Quinze palavras claras', description: 'Seu vocabulário bíblico está afiado.', criteriaLabel: 'Dominar 15 termos', xpReward: 95, check: (s) => countTerms(s) >= 15 },
  { id: 'ach-term-25', category: 'Termos', title: 'Vinte e cinco termos', description: 'Lê textos densos com fluidez natural.', criteriaLabel: 'Dominar 25 termos', xpReward: 145, check: (s) => countTerms(s) >= 25 },
  { id: 'ach-term-60', category: 'Termos', title: 'Sessenta termos dominados', description: 'Glossário avançado internalizado.', criteriaLabel: 'Dominar 60 termos', xpReward: 290, check: (s) => countTerms(s) >= 60 },
  { id: 'ach-term-90', category: 'Termos', title: 'Noventa chaves lexicais', description: 'Quase toda a terminologia teológica dominada.', criteriaLabel: 'Dominar 90 termos', xpReward: 420, check: (s) => countTerms(s) >= 90 },
  { id: 'ach-term-100', category: 'Termos', title: 'Cem termos bíblicos', description: 'Centena de conceitos dominados com segurança!', criteriaLabel: 'Dominar 100 termos', xpReward: 550, check: (s) => countTerms(s) >= 100 },

  // === 17. ATLAS & GEOGRAFIA (16) ===
  { id: 'ach-atlas-1', category: 'Atlas & Geografia', title: 'Primeiro passo no mapa', description: 'Abriu seu primeiro local no Atlas Bíblico.', criteriaLabel: 'Visitar 1 local no Atlas', xpReward: 20, check: (s) => countAtlasPlaces(s) >= 1 },
  { id: 'ach-atlas-5', category: 'Atlas & Geografia', title: 'Peregrino atento', description: 'Visitou cinco cidades e regiões bíblicas.', criteriaLabel: 'Visitar 5 locais no Atlas', xpReward: 45, check: (s) => countAtlasPlaces(s) >= 5 },
  { id: 'ach-atlas-10', category: 'Atlas & Geografia', title: 'Cartógrafo da fé', description: 'Explorou dez locais históricos entre AT e NT.', criteriaLabel: 'Visitar 10 locais no Atlas', xpReward: 80, check: (s) => countAtlasPlaces(s) >= 10 },
  { id: 'ach-atlas-20', category: 'Atlas & Geografia', title: 'Explorador da Terra Santa', description: 'Vinte locais visitados com contexto bíblico.', criteriaLabel: 'Visitar 20 locais no Atlas', xpReward: 150, check: (s) => countAtlasPlaces(s) >= 20 },
  { id: 'ach-atlas-30', category: 'Atlas & Geografia', title: 'Mestre das estradas bíblicas', description: 'Trinta lugares mapeados no Mediterrâneo e Oriente.', criteriaLabel: 'Visitar 30 locais no Atlas', xpReward: 240, check: (s) => countAtlasPlaces(s) >= 30 },
  { id: 'ach-atlas-45', category: 'Atlas & Geografia', title: 'Atlas completo (45+)', description: 'Visitou praticamente todo o mapa bíblico do Tevok!', criteriaLabel: 'Visitar 45 locais no Atlas', xpReward: 420, check: (s) => countAtlasPlaces(s) >= 45 },
  { id: 'ach-atlas-jerusalem', category: 'Atlas & Geografia', title: 'Paz para Jerusalém', description: 'Explorou Jerusalém, centro da história redentora.', criteriaLabel: 'Visitar Jerusalém', xpReward: 25, check: (s) => hasPlace(s, 'jerusalem') },
  { id: 'ach-atlas-galileia', category: 'Atlas & Geografia', title: 'Às margens da Galileia', description: 'Visitou o Mar da Galileia e Cafarnaum.', criteriaLabel: 'Visitar Galileia ou Cafarnaum', xpReward: 25, check: (s) => hasPlace(s, 'galileia') || hasPlace(s, 'cafarnaum') },
  { id: 'ach-atlas-roma', category: 'Atlas & Geografia', title: 'Todos os caminhos a Roma', description: 'Chegou ao destino final de Atos no Atlas.', criteriaLabel: 'Visitar Roma', xpReward: 25, check: (s) => hasPlace(s, 'roma') },
  { id: 'ach-atlas-sinai', category: 'Atlas & Geografia', title: 'Monte da Aliança', description: 'Visitou o Monte Sinai no Atlas.', criteriaLabel: 'Visitar Monte Sinai', xpReward: 25, check: (s) => hasPlace(s, 'sinai') },
  { id: 'ach-atlas-efeso', category: 'Atlas & Geografia', title: 'Luz na Ásia Menor', description: 'Visitou Éfeso no Atlas Bíblico.', criteriaLabel: 'Visitar Éfeso', xpReward: 25, check: (s) => hasPlace(s, 'efeso') },
  { id: 'ach-atlas-corinto', category: 'Atlas & Geografia', title: 'Igreja no istmo', description: 'Visitou Corinto no Atlas Bíblico.', criteriaLabel: 'Visitar Corinto', xpReward: 25, check: (s) => hasPlace(s, 'corinto') },
  { id: 'ach-atlas-babilonia', category: 'Atlas & Geografia', title: 'Junto aos rios da Babilônia', description: 'Visitou a Babilônia antiga no Atlas.', criteriaLabel: 'Visitar Babilônia', xpReward: 25, check: (s) => hasPlace(s, 'babilonia') },
  { id: 'ach-atlas-patmos', category: 'Atlas & Geografia', title: 'Ilha da revelação', description: 'Visitou Patmos, onde João recebeu o Apocalipse.', criteriaLabel: 'Visitar Patmos', xpReward: 30, check: (s) => hasPlace(s, 'patmos') },
  { id: 'ach-atlas-quiz-3', category: 'Atlas & Geografia', title: 'Bússola bíblica', description: 'Três acertos em questões de Geografia / Atlas.', criteriaLabel: '3 acertos em Atlas/Geografia', xpReward: 60, check: (s) => hasAttemptCat(s, 'geografia', 3) || hasAttemptCat(s, 'atlas', 3) },
  { id: 'ach-atlas-quiz-10', category: 'Atlas & Geografia', title: 'Guia da Terra Santa', description: 'Dez acertos em questões geográficas.', criteriaLabel: '10 acertos em Atlas/Geografia', xpReward: 130, check: (s) => hasAttemptCat(s, 'geografia', 10) || hasAttemptCat(s, 'atlas', 10) },

  // === 18. PREGAÇÃO & ORATÓRIA (16) ===
  { id: 'ach-preg-serm-5', category: 'Pregação & Oratória', title: 'Cinco esboços fiéis', description: 'Cinco sermões autorais construídos com clareza.', criteriaLabel: 'Salvar 5 sermões próprios', xpReward: 110, check: (s) => countUserSermons(s) >= 5 },
  { id: 'ach-preg-serm-20', category: 'Pregação & Oratória', title: 'Homilética em ação', description: 'Vinte esboços salvos para servir à igreja.', criteriaLabel: 'Salvar 20 sermões próprios', xpReward: 280, check: (s) => countUserSermons(s) >= 20 },
  { id: 'ach-preg-quiz-1', category: 'Pregação & Oratória', title: 'Primeiro quiz de pregação', description: 'Concluiu seu primeiro quiz na Escola do Pregador.', criteriaLabel: '1 quiz de pregação', xpReward: 40, check: (s) => countPreachingQuizzes(s) >= 1 },
  { id: 'ach-preg-quiz-3', category: 'Pregação & Oratória', title: 'Exposição afinada', description: 'Três quizzes concluídos em Homilética e Pregação.', criteriaLabel: '3 quizzes de pregação', xpReward: 95, check: (s) => countPreachingQuizzes(s) >= 3 },
  { id: 'ach-preg-quiz-5', category: 'Pregação & Oratória', title: 'Mestre da exposição', description: 'Cinco quizzes de pregação concluídos!', criteriaLabel: '5 quizzes de pregação', xpReward: 160, check: (s) => countPreachingQuizzes(s) >= 5 },
  { id: 'ach-preg-cat-5', category: 'Pregação & Oratória', title: 'Cinco acertos homiléticos', description: 'Acertou cinco questões de pregação fiel.', criteriaLabel: '5 acertos em Pregação', xpReward: 85, check: (s) => hasAttemptCat(s, 'prega', 5) },
  { id: 'ach-oratoria-3', category: 'Pregação & Oratória', title: 'Três aulas simuladas', description: 'Organizou três planos de aula no simulador.', criteriaLabel: '3 simulações de aula', xpReward: 75, check: (s) => s.classSimulations.length >= 3 },
  { id: 'ach-oratoria-10', category: 'Pregação & Oratória', title: 'Professor preparado', description: 'Dez simulações salvas com autoavaliação.', criteriaLabel: '10 simulações de aula', xpReward: 170, check: (s) => s.classSimulations.length >= 10 },
  { id: 'ach-orat-drill-1', category: 'Pregação & Oratória', title: 'Primeiro treino de voz', description: 'Concluiu um exercício cronometrado de oratória.', criteriaLabel: '1 treino de oratória', xpReward: 30, check: (s) => countOratoryDrills(s) >= 1 },
  { id: 'ach-orat-drill-5', category: 'Pregação & Oratória', title: 'Dicção e pausa', description: 'Cinco treinos cronometrados concluídos.', criteriaLabel: '5 treinos de oratória', xpReward: 80, check: (s) => countOratoryDrills(s) >= 5 },
  { id: 'ach-orat-drill-15', category: 'Pregação & Oratória', title: 'Comunicação serena', description: 'Quinze treinos práticos no laboratório de oratória.', criteriaLabel: '15 treinos de oratória', xpReward: 180, check: (s) => countOratoryDrills(s) >= 15 },
  { id: 'ach-orat-quiz-1', category: 'Pregação & Oratória', title: 'Primeiro quiz de oratória', description: 'Testou seus fundamentos de comunicação cristã.', criteriaLabel: '1 quiz de oratória', xpReward: 40, check: (s) => countOratoryQuizzes(s) >= 1 },
  { id: 'ach-orat-quiz-3', category: 'Pregação & Oratória', title: 'Clareza aprovada', description: 'Três quizzes concluídos em Oratória.', criteriaLabel: '3 quizzes de oratória', xpReward: 95, check: (s) => countOratoryQuizzes(s) >= 3 },
  { id: 'ach-orat-quiz-5', category: 'Pregação & Oratória', title: 'Orador cristão equilibrado', description: 'Cinco quizzes concluídos em comunicação e ensino.', criteriaLabel: '5 quizzes de oratória', xpReward: 160, check: (s) => countOratoryQuizzes(s) >= 5 },
  { id: 'ach-orat-cat-5', category: 'Pregação & Oratória', title: 'Cinco acertos em oratória', description: 'Mostrou domínio em clareza, voz e estrutura.', criteriaLabel: '5 acertos em Oratória', xpReward: 85, check: (s) => hasAttemptCat(s, 'orat', 5) },
  { id: 'ach-comunic-10', category: 'Pregação & Oratória', title: 'Voz que edifica', description: 'Dez acertos em competência de Comunicação.', criteriaLabel: '10 acertos em Comunicação', xpReward: 130, check: (s) => s.attempts.filter((a) => a.competency === 'comunicacao' && a.outcome === 'correct').length >= 10 },

  // === 19. DONS & DISCERNIMENTO (12) ===
  { id: 'ach-dons-10', category: 'Dons & Discernimento', title: 'Dez reflexões de serviço', description: 'Avançou no mapeamento das áreas de afinidade.', criteriaLabel: '10 respostas em Dons', xpReward: 65, check: (s) => countGiftAnswers(s) >= 10 },
  { id: 'ach-dons-all', category: 'Dons & Discernimento', title: 'Perfil completo de dons', description: 'Respondeu todo o questionário de autoconhecimento.', criteriaLabel: '12+ respostas em Dons', xpReward: 110, check: (s) => countGiftAnswers(s) >= 12 },
  { id: 'ach-dons-quiz-1', category: 'Dons & Discernimento', title: 'Primeiro quiz de dons', description: 'Testou seus conhecimentos sobre dons e fruto.', criteriaLabel: '1 quiz de dons espirituais', xpReward: 40, check: (s) => countGiftsQuizzes(s) >= 1 },
  { id: 'ach-dons-quiz-3', category: 'Dons & Discernimento', title: 'Discernimento provado', description: 'Três quizzes concluídos na Escola dos Dons.', criteriaLabel: '3 quizzes de dons', xpReward: 95, check: (s) => countGiftsQuizzes(s) >= 3 },
  { id: 'ach-dons-quiz-5', category: 'Dons & Discernimento', title: 'Sabedoria espiritual', description: 'Cinco quizzes de dons e discernimento concluídos!', criteriaLabel: '5 quizzes de dons', xpReward: 160, check: (s) => countGiftsQuizzes(s) >= 5 },
  { id: 'ach-dons-cat-5', category: 'Dons & Discernimento', title: 'Cinco acertos em dons', description: 'Fundamento sólido sobre 1 Coríntios 12–14.', criteriaLabel: '5 acertos em Dons', xpReward: 85, check: (s) => hasAttemptCat(s, 'dons', 5) },
  { id: 'ach-dons-cat-10', category: 'Dons & Discernimento', title: 'Dez acertos em dons', description: 'Clareza bíblica diante de modismos e excessos.', criteriaLabel: '10 acertos em Dons', xpReward: 150, check: (s) => hasAttemptCat(s, 'dons', 10) },
  { id: 'ach-dons-disc-1co14', category: 'Dons & Discernimento', title: 'Ordem e edificação', description: 'Leu 1 Coríntios 14 — tudo feito com amor e ordem.', criteriaLabel: 'Ler 1 Coríntios 14', xpReward: 35, check: (s) => s.readChapterIds.includes('1co-14') },
  { id: 'ach-dons-disc-1jo4', category: 'Dons & Discernimento', title: 'Provai os espíritos', description: 'Leu 1 João 4 — critério bíblico de discernimento.', criteriaLabel: 'Ler 1 João 4', xpReward: 35, check: (s) => s.readChapterIds.includes('1jn-4') },
  { id: 'ach-dons-disc-gal5', category: 'Dons & Discernimento', title: 'Fruto do Espírito', description: 'Leu Gálatas 5 — o caráter acima do espetáculo.', criteriaLabel: 'Ler Gálatas 5', xpReward: 35, check: (s) => s.readChapterIds.includes('gal-5') },
  { id: 'ach-dons-disc-1ts5', category: 'Dons & Discernimento', title: 'Julgai todas as coisas', description: 'Leu 1 Tessalonicenses 5 — equilíbrio espiritual.', criteriaLabel: 'Ler 1 Tessalonicenses 5', xpReward: 35, check: (s) => s.readChapterIds.includes('1th-5') },
  { id: 'ach-dons-lab-10', category: 'Dons & Discernimento', title: 'Investigador maduro', description: 'Salvou dez descobertas no Laboratório Bíblico.', criteriaLabel: '10 descobertas no Laboratório', xpReward: 140, check: (s) => s.savedDiscoveries.length >= 10 },

  // === 20. EXPANSÃO DE RANKS & MAESTRIA (6) ===
  { id: 'ach-xp-1000', category: 'Ranks', title: 'Primeiro milhar', description: 'Alcançou 1.000 XP em estudos comprovados.', criteriaLabel: 'Atingir 1.000 XP', xpReward: 90, check: (_, ctx) => ctx.totalXp >= 1000 },
  { id: 'ach-xp-2500', category: 'Ranks', title: 'Dois mil e quinhentos XP', description: 'Ritmo admirável de crescimento teológico.', criteriaLabel: 'Atingir 2.500 XP', xpReward: 130, check: (_, ctx) => ctx.totalXp >= 2500 },
  { id: 'ach-xp-5000', category: 'Ranks', title: 'Cinco mil XP', description: 'Sólida trajetória de dedicação às Escrituras.', criteriaLabel: 'Atingir 5.000 XP', xpReward: 190, check: (_, ctx) => ctx.totalXp >= 5000 },
  { id: 'ach-xp-10000', category: 'Ranks', title: 'Dez mil XP', description: 'Um marco notável de aprendizado contínuo.', criteriaLabel: 'Atingir 10.000 XP', xpReward: 300, check: (_, ctx) => ctx.totalXp >= 10000 },
  { id: 'ach-xp-25000', category: 'Ranks', title: 'Vinte e cinco mil XP', description: 'Excelência duradoura na formação bíblica!', criteriaLabel: 'Atingir 25.000 XP', xpReward: 600, check: (_, ctx) => ctx.totalXp >= 25000 },
  { id: 'ach-interp-15', category: 'Ranks', title: 'Hermenêutica madura', description: 'Quinze acertos em Interpretação contextual.', criteriaLabel: '15 acertos em Interpretação', xpReward: 180, check: (s) => countInterpCorrect(s) >= 15 },

  // === 21. ETAPA 2 — ESTUDOS AT, LABORATÓRIO, PERSPECTIVAS, ATLAS E CONSTÂNCIA (21) ===
  { id: 'ach-ot-study-1', category: 'Livros & Perspectivas', title: 'Primeiro estudo do AT', description: 'Concluiu seu primeiro estudo estruturado do Velho Testamento.', criteriaLabel: '1 estudo do AT concluído', xpReward: 25, check: (s) => countOtStudiesDone(s) >= 1, progress: (s) => ({ current: countOtStudiesDone(s), target: 1 }) },
  { id: 'ach-ot-study-10', category: 'Livros & Perspectivas', title: 'Dez estudos do AT', description: 'Consolidando fundamentos nos 39 livros do Velho Testamento.', criteriaLabel: '10 estudos do AT concluídos', xpReward: 95, check: (s) => countOtStudiesDone(s) >= 10, progress: (s) => ({ current: countOtStudiesDone(s), target: 10 }) },
  { id: 'ach-ot-study-50', category: 'Livros & Perspectivas', title: 'Cinquenta estudos do AT', description: 'Jornada profunda pelo Pentateuco, História, Poesia e Profetas.', criteriaLabel: '50 estudos do AT concluídos', xpReward: 280, check: (s) => countOtStudiesDone(s) >= 50, progress: (s) => ({ current: countOtStudiesDone(s), target: 50 }) },
  { id: 'ach-ot-study-100', category: 'Livros & Perspectivas', title: 'Centenário do AT', description: 'Cem estudos aprofundados do Velho Testamento concluídos!', criteriaLabel: '100 estudos do AT concluídos', xpReward: 550, check: (s) => countOtStudiesDone(s) >= 100, progress: (s) => ({ current: countOtStudiesDone(s), target: 100 }) },
  { id: 'ach-ot-book-complete-1', category: 'Livros & Perspectivas', title: 'Trilha de livro do AT iniciada', description: 'Avançou em estudos estruturados de um livro do Velho Testamento.', criteriaLabel: 'Concluir estudo em 1 livro do AT', xpReward: 40, check: (s) => countCompletedOtBooks(s) >= 1, progress: (s) => ({ current: countCompletedOtBooks(s), target: 1 }) },
  { id: 'ach-ot-book-complete-10', category: 'Livros & Perspectivas', title: 'Dez livros do AT explorados', description: 'Percorreu estudos estruturados em dez livros distintos do AT.', criteriaLabel: 'Estudar 10 livros do AT', xpReward: 220, check: (s) => countCompletedOtBooks(s) >= 10, progress: (s) => ({ current: countCompletedOtBooks(s), target: 10 }) },

  { id: 'ach-char-50', category: 'Personagens', title: 'Cinquenta biografias', description: 'Estudou cinquenta personagens entre AT e NT.', criteriaLabel: 'Estudar 50 personagens', xpReward: 320, check: (s) => countChars(s) >= 50, progress: (s) => ({ current: countChars(s), target: 50 }) },
  { id: 'ach-atlas-50', category: 'Atlas & Geografia', title: 'Cartógrafo completo (50+)', description: 'Visitou cinquenta localidades bíblicas no Atlas expandido.', criteriaLabel: 'Visitar 50 locais no Atlas', xpReward: 520, check: (s) => countAtlasPlaces(s) >= 50, progress: (s) => ({ current: countAtlasPlaces(s), target: 50 }) },
  { id: 'ach-atlas-verif-10', category: 'Atlas & Geografia', title: 'Dez fichas verificadas no Atlas', description: 'Concluiu verificação de dez localidades históricas.', criteriaLabel: 'Verificar 10 locais no Atlas', xpReward: 130, check: (s) => countVerifiedAtlasDone(s) >= 10, progress: (s) => ({ current: countVerifiedAtlasDone(s), target: 10 }) },

  { id: 'ach-persp-comp-1', category: 'Livros & Perspectivas', title: 'Primeiro diálogo teológico', description: 'Concluiu uma leitura comparativa entre tradições cristãs.', criteriaLabel: '1 perspectiva comparativa concluída', xpReward: 35, check: (s) => countComparativePerspDone(s) >= 1, progress: (s) => ({ current: countComparativePerspDone(s), target: 1 }) },
  { id: 'ach-persp-comp-5', category: 'Livros & Perspectivas', title: 'Analista equilibrado', description: 'Concluiu cinco estudos comparativos com honestidade exegética.', criteriaLabel: '5 perspectivas comparativas concluídas', xpReward: 140, check: (s) => countComparativePerspDone(s) >= 5, progress: (s) => ({ current: countComparativePerspDone(s), target: 5 }) },
  { id: 'ach-persp-comp-10', category: 'Livros & Perspectivas', title: 'Mestre das tradições', description: 'Completou dez estudos comparativos aprofundados!', criteriaLabel: '10 perspectivas comparativas concluídas', xpReward: 320, check: (s) => countComparativePerspDone(s) >= 10, progress: (s) => ({ current: countComparativePerspDone(s), target: 10 }) },

  { id: 'ach-lab-action-1', category: 'Dons & Discernimento', title: 'Primeira prática no Laboratório', description: 'Concluiu seu primeiro estudo ou exercício verificado no Laboratório.', criteriaLabel: '1 atividade no Laboratório', xpReward: 30, check: (s) => countLabActionsDone(s) >= 1, progress: (s) => ({ current: countLabActionsDone(s), target: 1 }) },
  { id: 'ach-lab-action-5', category: 'Dons & Discernimento', title: 'Pesquisador do Laboratório', description: 'Cinco atividades verificadas concluídas no Laboratório Bíblico.', criteriaLabel: '5 atividades no Laboratório', xpReward: 110, check: (s) => countLabActionsDone(s) >= 5, progress: (s) => ({ current: countLabActionsDone(s), target: 5 }) },
  { id: 'ach-lab-action-15', category: 'Dons & Discernimento', title: 'Exegeta disciplinado', description: 'Quinze estudos ou ferramentas concluídos no Laboratório!', criteriaLabel: '15 atividades no Laboratório', xpReward: 300, check: (s) => countLabActionsDone(s) >= 15, progress: (s) => ({ current: countLabActionsDone(s), target: 15 }) },
  { id: 'ach-lab-cmp-1', category: 'Dons & Discernimento', title: 'Primeira comparação textual', description: 'Comparou duas passagens lado a lado no Laboratório.', criteriaLabel: '1 comparação concluída', xpReward: 35, check: (s) => countLabComparisonsDone(s) >= 1, progress: (s) => ({ current: countLabComparisonsDone(s), target: 1 }) },
  { id: 'ach-lab-rev-1', category: 'Dons & Discernimento', title: 'Primeira revisão do AT', description: 'Concluiu uma rodada da Revisão Prática do Antigo Testamento.', criteriaLabel: '1 revisão prática no Laboratório', xpReward: 35, check: (s) => countLabReviewsDone(s) >= 1, progress: (s) => ({ current: countLabReviewsDone(s), target: 1 }) },

  { id: 'ach-dias-ativos-7', category: 'Constância', title: 'Sete dias de estudo acumulados', description: 'Esteve presente estudando a Palavra em sete dias diferentes.', criteriaLabel: '7 dias ativos acumulados', xpReward: 65, check: (s) => countActiveDays(s) >= 7, progress: (s) => ({ current: countActiveDays(s), target: 7 }) },
  { id: 'ach-dias-ativos-30', category: 'Constância', title: 'Trinta dias na jornada', description: 'Um mês completo somando dias reais de estudo bíblico!', criteriaLabel: '30 dias ativos acumulados', xpReward: 240, check: (s) => countActiveDays(s) >= 30, progress: (s) => ({ current: countActiveDays(s), target: 30 }) },
  { id: 'ach-dias-ativos-90', category: 'Constância', title: 'Noventa dias de raízes fundas', description: 'Três meses acumulados de constância nas Escrituras.', criteriaLabel: '90 dias ativos acumulados', xpReward: 550, check: (s) => countActiveDays(s) >= 90, progress: (s) => ({ current: countActiveDays(s), target: 90 }) },
  { id: 'ach-retorno-fiel', category: 'Constância', title: 'Retorno perseverante', description: 'Voltou a estudar após uma pausa — constância real inclui recomeçar.', criteriaLabel: 'Retornar após 3+ dias de pausa', xpReward: 40, check: (s) => hasReturnedAfterGap(s) },

  // --- TEVOK v0.4.0: Trilhas, Investigação, Retenção e Formação Ministerial (28 novas -> 300) ---
  { id: 'ach-v040-ot-5', category: 'Leitura', title: 'Explorador do AT (5 estudos)', description: 'Concluiu 5 estudos progressivos da Escola Bíblica do Antigo Testamento.', criteriaLabel: '5 estudos AT concluídos', xpReward: 45, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('ot-')).length >= 5 },
  { id: 'ach-v040-ot-25', category: 'Leitura', title: 'Caminhante do AT (25 estudos)', description: 'Concluiu 25 estudos da Escola Bíblica do Antigo Testamento.', criteriaLabel: '25 estudos AT concluídos', xpReward: 160, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('ot-')).length >= 25 },
  { id: 'ach-v040-ot-60', category: 'Leitura', title: 'Pesquisador da Antiga Aliança', description: 'Concluiu 60 estudos do Antigo Testamento.', criteriaLabel: '60 estudos AT concluídos', xpReward: 300, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('ot-')).length >= 60 },
  { id: 'ach-v040-ot-120', category: 'Leitura', title: 'Guardião das Promessas', description: 'Superou 120 estudos no Antigo Testamento.', criteriaLabel: '120 estudos AT concluídos', xpReward: 520, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('ot-')).length >= 120 },
  { id: 'ach-v040-nt-25', category: 'Escola NT', title: 'Discípulo do NT (25 aulas)', description: 'Concluiu 25 lições independentes da Escola Bíblica do Novo Testamento.', criteriaLabel: '25 aulas NT concluídas', xpReward: 150, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('nt-')).length >= 25 },
  { id: 'ach-v040-nt-60', category: 'Escola NT', title: 'Estudioso das Cartas e Evangelhos', description: 'Concluiu 60 lições da Escola Bíblica do Novo Testamento.', criteriaLabel: '60 aulas NT concluídas', xpReward: 300, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('nt-')).length >= 60 },
  { id: 'ach-v040-balance-at-nt', category: 'Leitura', title: 'Equilíbrio Canônico (AT & NT)', description: 'Avançou em ambos os testamentos concluindo pelo menos 10 estudos no AT e 10 no NT.', criteriaLabel: '10 AT + 10 NT concluídos', xpReward: 120, check: (s) => s.completedUnitIds.filter((i) => i.startsWith('ot-')).length >= 10 && s.completedUnitIds.filter((i) => i.startsWith('nt-')).length >= 10 },
  { id: 'ach-v040-book-master-10', category: 'Livros & Perspectivas', title: 'Panorama de 10 livros', description: 'Estudou 10 livros bíblicos distintos.', criteriaLabel: '10 livros estudados', xpReward: 90, check: (s) => countBooksStudied(s) >= 10 },
  { id: 'ach-v040-book-master-33', category: 'Livros & Perspectivas', title: 'Metade do cânon (33 livros)', description: 'Estudou metade de toda a biblioteca bíblica.', criteriaLabel: '33 livros estudados', xpReward: 320, check: (s) => countBooksStudied(s) >= 33 },
  { id: 'ach-v040-book-master-66', category: 'Livros & Perspectivas', title: 'Cânon completo (66 livros)', description: 'Alcançou registro de estudo nos 66 livros das Escrituras.', criteriaLabel: '66 livros estudados', xpReward: 600, check: (s) => countBooksStudied(s) >= 66 },
  { id: 'ach-v040-persp-15', category: 'Livros & Perspectivas', title: 'Diálogo Teológico Amplo', description: 'Explorou 15 temas em Perspectivas Teológicas.', criteriaLabel: '15 perspectivas exploradas', xpReward: 140, check: (s) => countPersp(s) >= 15 },
  { id: 'ach-v040-persp-30', category: 'Livros & Perspectivas', title: 'Teólogo Comparativo', description: 'Explorou 30 temas em Perspectivas Teológicas.', criteriaLabel: '30 perspectivas exploradas', xpReward: 320, check: (s) => countPersp(s) >= 30 },
  { id: 'ach-v040-herm-3', category: 'Quizzes', title: 'Olhar Exegético', description: 'Acertou 3 questões de Hermenêutica ou Exegese.', criteriaLabel: '3 acertos em Hermenêutica/Exegese', xpReward: 70, check: (s) => s.attempts.filter((a) => a.outcome === 'correct' && /herm|exeg/i.test(a.category)).length >= 3 },
  { id: 'ach-v040-lang-5', category: 'Termos', title: 'Ponte Hebraico-Grego', description: 'Dominou 5 termos do glossário bíblico e idiomas.', criteriaLabel: '5 termos dominados', xpReward: 50, check: (s) => countTerms(s) >= 5 },
  { id: 'ach-v040-lang-40', category: 'Termos', title: 'Léxico Vivo (40 termos)', description: 'Dominou 40 termos teológicos e expressões originais.', criteriaLabel: '40 termos dominados', xpReward: 260, check: (s) => countTerms(s) >= 40 },
  { id: 'ach-v040-lang-80', category: 'Termos', title: 'Erudito do Glossário (80)', description: 'Dominou 80 conceitos do Glossário Teológico.', criteriaLabel: '80 termos dominados', xpReward: 520, check: (s) => countTerms(s) >= 80 },
  { id: 'ach-v040-retention-5', category: 'Quizzes', title: 'Memória Firme (5 revisões)', description: 'Dominou 5 itens no ciclo de revisão espaçada.', criteriaLabel: '5 revisões dominadas', xpReward: 95, check: (s) => s.reviews.filter((r) => r.mastered).length >= 5 },
  { id: 'ach-v040-retention-20', category: 'Quizzes', title: 'Retenção Consolidada (20)', description: 'Dominou 20 itens na revisão espaçada.', criteriaLabel: '20 revisões dominadas', xpReward: 280, check: (s) => s.reviews.filter((r) => r.mastered).length >= 20 },
  { id: 'ach-v040-retention-50', category: 'Quizzes', title: 'Memória de Longo Prazo', description: 'Dominou 50 itens no ciclo de retenção ativa.', criteriaLabel: '50 revisões dominadas', xpReward: 520, check: (s) => s.reviews.filter((r) => r.mastered).length >= 50 },
  { id: 'ach-v040-lab-notes-3', category: 'Dons & Discernimento', title: 'Caderno de Descobertas (3)', description: 'Registrou 3 descobertas pessoais no Laboratório Bíblico.', criteriaLabel: '3 descobertas salvas', xpReward: 65, check: (s) => s.savedDiscoveries.length >= 3 },
  { id: 'ach-v040-lab-notes-10', category: 'Dons & Discernimento', title: 'Investigador Dedicado (10)', description: 'Registrou 10 anotações no Caderno de Descobertas.', criteriaLabel: '10 descobertas salvas', xpReward: 210, check: (s) => s.savedDiscoveries.length >= 10 },
  { id: 'ach-v040-sermon-3', category: 'Pregação & Oratória', title: 'Três esboços estruturados', description: 'Construiu 3 esboços de pregação bíblica no módulo.', criteriaLabel: '3 esboços salvos', xpReward: 95, check: (s) => s.sermons.filter((x) => !x.isSample).length >= 3 },
  { id: 'ach-v040-sermon-10', category: 'Pregação & Oratória', title: 'Dez esboços fiéis ao texto', description: 'Construiu 10 esboços de sermão expositivos ou temáticos.', criteriaLabel: '10 esboços salvos', xpReward: 260, check: (s) => s.sermons.filter((x) => !x.isSample).length >= 10 },
  { id: 'ach-v040-practice-5', category: 'Missões & Ministério', title: 'Disciplina de Comunicação', description: 'Concluiu 5 práticas ministeriais e de oratória.', criteriaLabel: '5 práticas concluídas', xpReward: 100, check: (s) => s.classSimulations.length >= 5 },
  { id: 'ach-v040-practice-15', category: 'Missões & Ministério', title: 'Voz Preparada (15 práticas)', description: 'Concluiu 15 exercícios práticos de formação ministerial.', criteriaLabel: '15 práticas concluídas', xpReward: 260, check: (s) => s.classSimulations.length >= 15 },
  { id: 'ach-v040-atlas-80', category: 'Atlas & Geografia', title: 'Explorador do Mundo Bíblico', description: 'Visitou 80 localidades históricas no Atlas.', criteriaLabel: '80 locais visitados', xpReward: 550, check: (s) => countAtlasPlaces(s) >= 80 },
  { id: 'ach-v040-char-80', category: 'Personagens', title: 'Historiador das Famílias da Fé', description: 'Estudou 80 personagens bíblicos na enciclopédia central.', criteriaLabel: '80 personagens estudados', xpReward: 500, check: (s) => countChars(s) >= 80 },
  { id: 'ach-v040-humility-10', category: 'Quizzes', title: 'Humildade para Aprender', description: 'Usou “Não sei” com honestidade em 10 ocasiões para gerar revisões reais.', criteriaLabel: '10 registros “Não sei”', xpReward: 40, check: (s) => countIdk(s) >= 10 },

  // --- TEVOK v0.4.2: Estudos Rápidos AT & NT (10 novas conquistas independentes -> 310) ---
  { id: 'ach-qs-at-1', category: 'Leitura', title: 'Primeiro passo (Estudos Rápidos AT)', description: 'Concluiu seu primeiro estudo rápido do Antigo Testamento.', criteriaLabel: '1 estudo rápido AT concluído', xpReward: 30, check: (s) => countQuickStudiesAT(s) >= 1, progress: (s) => ({ current: countQuickStudiesAT(s), target: 1 }) },
  { id: 'ach-qs-at-5', category: 'Leitura', title: 'Explorador (Estudos Rápidos AT)', description: 'Concluiu 5 estudos rápidos do Antigo Testamento.', criteriaLabel: '5 estudos rápidos AT concluídos', xpReward: 60, check: (s) => countQuickStudiesAT(s) >= 5, progress: (s) => ({ current: countQuickStudiesAT(s), target: 5 }) },
  { id: 'ach-qs-at-20', category: 'Leitura', title: 'Estudante dedicado (Estudos Rápidos AT)', description: 'Concluiu 20 estudos rápidos do Antigo Testamento.', criteriaLabel: '20 estudos rápidos AT concluídos', xpReward: 150, check: (s) => countQuickStudiesAT(s) >= 20, progress: (s) => ({ current: countQuickStudiesAT(s), target: 20 }) },
  { id: 'ach-qs-at-30', category: 'Leitura', title: 'Conhecedor (Estudos Rápidos AT)', description: 'Concluiu 30 estudos rápidos do Antigo Testamento.', criteriaLabel: '30 estudos rápidos AT concluídos', xpReward: 260, check: (s) => countQuickStudiesAT(s) >= 30, progress: (s) => ({ current: countQuickStudiesAT(s), target: 30 }) },
  { id: 'ach-qs-at-50', category: 'Leitura', title: 'Mestre dos estudos rápidos (AT)', description: 'Completou todos os 50 estudos rápidos do Antigo Testamento!', criteriaLabel: '50 estudos rápidos AT concluídos', xpReward: 520, check: (s) => countQuickStudiesAT(s) >= 50, progress: (s) => ({ current: countQuickStudiesAT(s), target: 50 }) },

  { id: 'ach-qs-nt-1', category: 'Escola NT', title: 'Primeiro passo (Estudos Rápidos NT)', description: 'Concluiu seu primeiro estudo rápido do Novo Testamento.', criteriaLabel: '1 estudo rápido NT concluído', xpReward: 30, check: (s) => countQuickStudiesNT(s) >= 1, progress: (s) => ({ current: countQuickStudiesNT(s), target: 1 }) },
  { id: 'ach-qs-nt-5', category: 'Escola NT', title: 'Explorador (Estudos Rápidos NT)', description: 'Concluiu 5 estudos rápidos do Novo Testamento.', criteriaLabel: '5 estudos rápidos NT concluídos', xpReward: 60, check: (s) => countQuickStudiesNT(s) >= 5, progress: (s) => ({ current: countQuickStudiesNT(s), target: 5 }) },
  { id: 'ach-qs-nt-20', category: 'Escola NT', title: 'Estudante dedicado (Estudos Rápidos NT)', description: 'Concluiu 20 estudos rápidos do Novo Testamento.', criteriaLabel: '20 estudos rápidos NT concluídos', xpReward: 150, check: (s) => countQuickStudiesNT(s) >= 20, progress: (s) => ({ current: countQuickStudiesNT(s), target: 20 }) },
  { id: 'ach-qs-nt-30', category: 'Escola NT', title: 'Conhecedor (Estudos Rápidos NT)', description: 'Concluiu 30 estudos rápidos do Novo Testamento.', criteriaLabel: '30 estudos rápidos NT concluídos', xpReward: 260, check: (s) => countQuickStudiesNT(s) >= 30, progress: (s) => ({ current: countQuickStudiesNT(s), target: 30 }) },
  { id: 'ach-qs-nt-50', category: 'Escola NT', title: 'Mestre dos estudos rápidos (NT)', description: 'Completou todos os 50 estudos rápidos do Novo Testamento!', criteriaLabel: '50 estudos rápidos NT concluídos', xpReward: 520, check: (s) => countQuickStudiesNT(s) >= 50, progress: (s) => ({ current: countQuickStudiesNT(s), target: 50 }) },

  // --- TEVOK v0.4.6: Comunidade & Evolução (10 conquistas de reconhecimento verificado -> 320) ---
  // IMPORTANTE: Nunca concedidas automaticamente; liberadas somente por elegibilidade verificada em `specialRecognitionIds`.
  {
    id: 'ach-dev-alpha-tester',
    category: 'Comunidade & Evolução',
    title: 'Alpha Tester',
    description: 'Participou dos testes práticos iniciais da fase Alpha do Tevok.',
    criteriaLabel: 'Reconhecimento verificado da fase Alpha',
    xpReward: 220,
    rarity: 'Épica',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-alpha-tester'),
  },
  {
    id: 'ach-dev-alpha-participant',
    category: 'Comunidade & Evolução',
    title: 'Participante da fase Alpha',
    description: 'Integrou o grupo inicial de estudantes durante a fase Alpha.',
    criteriaLabel: 'Elegibilidade verificada na fase Alpha',
    xpReward: 200,
    rarity: 'Épica',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-alpha-participant'),
  },
  {
    id: 'ach-dev-beta-tester',
    category: 'Comunidade & Evolução',
    title: 'Beta Tester',
    description: 'Testou recursos e relatou melhorias durante a fase Beta do Tevok.',
    criteriaLabel: 'Reconhecimento verificado da fase Beta',
    xpReward: 160,
    rarity: 'Rara',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-beta-tester'),
  },
  {
    id: 'ach-dev-beta-participant',
    category: 'Comunidade & Evolução',
    title: 'Participante da fase Beta',
    description: 'Participou ativamente da jornada de validação na fase Beta.',
    criteriaLabel: 'Elegibilidade verificada na fase Beta',
    xpReward: 140,
    rarity: 'Rara',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-beta-participant'),
  },
  {
    id: 'ach-dev-early-supporter',
    category: 'Comunidade & Evolução',
    title: 'Apoiador inicial',
    description: 'Apoiou o desenvolvimento do Tevok desde as primeiras versões.',
    criteriaLabel: 'Reconhecimento verificado de apoio inicial',
    xpReward: 240,
    rarity: 'Épica',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-early-supporter'),
  },
  {
    id: 'ach-dev-pioneer',
    category: 'Comunidade & Evolução',
    title: 'Pioneiro do Tevok',
    description: 'Um dos primeiros estudantes a trilhar e incentivar a missão do Tevok.',
    criteriaLabel: 'Reconhecimento verificado de pioneirismo',
    xpReward: 520,
    rarity: 'Lendária',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-pioneer'),
  },
  {
    id: 'ach-dev-test-collaborator',
    category: 'Comunidade & Evolução',
    title: 'Colaborador de testes',
    description: 'Ajudou a identificar falhas e garantir estabilidade em múltiplas telas.',
    criteriaLabel: 'Reconhecimento verificado de colaboração em testes',
    xpReward: 180,
    rarity: 'Rara',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-test-collaborator'),
  },
  {
    id: 'ach-dev-feature-explorer',
    category: 'Comunidade & Evolução',
    title: 'Explorador de novas funcionalidades',
    description: 'Experimentou e avaliou novos módulos educacionais antes da consolidação.',
    criteriaLabel: 'Reconhecimento verificado de exploração de recursos',
    xpReward: 150,
    rarity: 'Rara',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-feature-explorer'),
  },
  {
    id: 'ach-dev-evolution-contributor',
    category: 'Comunidade & Evolução',
    title: 'Contribuidor da evolução',
    description: 'Contribuiu com sugestões relevantes para o aprimoramento pedagógico e visual.',
    criteriaLabel: 'Reconhecimento verificado de contribuição',
    xpReward: 260,
    rarity: 'Épica',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-evolution-contributor'),
  },
  {
    id: 'ach-dev-founding-member',
    category: 'Comunidade & Evolução',
    title: 'Membro fundador da comunidade',
    description: 'Reconhecimento especial aos membros fundadores da comunidade Tevok.',
    criteriaLabel: 'Reconhecimento verificado de membro fundador',
    xpReward: 550,
    rarity: 'Lendária',
    check: (s) => (s.specialRecognitionIds ?? []).includes('ach-dev-founding-member'),
  },
  ...DONOR_TIERS.map((tier): InternalAchievement => ({
    id: tier.achievementId,
    category: 'Comunidade & Evolução',
    title: tier.achievementTitle,
    description: tier.achievementDescription,
    criteriaLabel: `${tier.label} · Mínimo acumulado de ${tier.minAmountBrlLabel} em doações verificadas`,
    xpReward: 0,
    rarity: tier.achievementRarity,
    donorLevel: tier.level,
    iconKey: tier.achievementIcon,
    check: (s) =>
      hasVerifiedDonorRecognitionForLevel(new Set(s.specialRecognitionIds ?? []), tier.level),
  })),

  // === 14. FORMAÇÃO CRISTÃ (16) ===
  {
    id: 'ach-fc-journey-start-1',
    category: 'Formação Cristã',
    title: 'Início de jornada cristã',
    description: 'Iniciou sua primeira jornada prática no módulo Formação Cristã.',
    criteriaLabel: 'Iniciar 1 jornada em Formação Cristã',
    xpReward: 20,
    check: (s) => (s.christianFormationProgress?.startedJourneyIds?.length ?? 0) >= 1,
    progress: (s) => ({ current: s.christianFormationProgress?.startedJourneyIds?.length ?? 0, target: 1 }),
  },
  {
    id: 'ach-fc-topic-1',
    category: 'Formação Cristã',
    title: 'Primeiro passo de formação',
    description: 'Concluiu seu primeiro tema prático no módulo Formação Cristã.',
    criteriaLabel: 'Concluir 1 tema de Formação Cristã',
    xpReward: 30,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 1,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 1 }),
  },
  {
    id: 'ach-fc-challenge-1',
    category: 'Formação Cristã',
    title: 'Primeiro exercício praticado',
    description: 'Realizou seu primeiro exercício prático bíblico em Formação Cristã.',
    criteriaLabel: 'Concluir 1 exercício prático',
    xpReward: 35,
    check: (s) => (s.christianFormationProgress?.completedChallengeIds?.length ?? 0) >= 1,
    progress: (s) => ({ current: s.christianFormationProgress?.completedChallengeIds?.length ?? 0, target: 1 }),
  },
  {
    id: 'ach-fc-sequence-1',
    category: 'Formação Cristã',
    title: 'Caminho completo em prática',
    description: 'Uniu estudo, exercício prático e reflexão pessoal em um tema de Formação Cristã.',
    criteriaLabel: 'Concluir tema + exercício prático + reflexão pessoal',
    xpReward: 50,
    check: (s) => {
      const p = s.christianFormationProgress;
      if (!p) return false;
      const doneTopics = new Set(p.completedTopicIds ?? []);
      return (
        doneTopics.size >= 1 &&
        (p.completedChallengeIds?.length ?? 0) >= 1 &&
        (p.selfReflections ?? []).some((r) => doneTopics.has(r.topicId))
      );
    },
    progress: (s) => {
      const p = s.christianFormationProgress;
      const hasTopic = (p?.completedTopicIds?.length ?? 0) >= 1 ? 1 : 0;
      const hasChal = (p?.completedChallengeIds?.length ?? 0) >= 1 ? 1 : 0;
      const doneSet = new Set(p?.completedTopicIds ?? []);
      const hasRef = (p?.selfReflections ?? []).some((r) => doneSet.has(r.topicId)) ? 1 : 0;
      return { current: hasTopic + hasChal + hasRef, target: 3 };
    },
  },
  {
    id: 'ach-fc-topic-5',
    category: 'Formação Cristã',
    title: 'Caráter em construção',
    description: 'Concluiu 5 temas fundamentados nas Escrituras em Formação Cristã.',
    criteriaLabel: 'Concluir 5 temas de Formação Cristã',
    xpReward: 75,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 5,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 5 }),
  },
  {
    id: 'ach-fc-topic-10',
    category: 'Formação Cristã',
    title: 'Dez passos na Palavra viva',
    description: 'Completou 10 temas de formação espiritual, ética e relacional.',
    criteriaLabel: 'Concluir 10 temas de Formação Cristã',
    xpReward: 110,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 10,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 10 }),
  },
  {
    id: 'ach-fc-topic-15',
    category: 'Formação Cristã',
    title: 'Praticante da Palavra no cotidiano',
    description: 'Concluiu 15 temas de Formação Cristã aplicando princípios bíblicos à vida diária.',
    criteriaLabel: 'Concluir 15 temas de Formação Cristã',
    xpReward: 160,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 15,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 15 }),
  },
  {
    id: 'ach-fc-topic-20',
    category: 'Formação Cristã',
    title: 'Vinte marcos de caráter',
    description: 'Alcançou 20 temas concluídos em Formação Cristã com aplicação prática.',
    criteriaLabel: 'Concluir 20 temas de Formação Cristã',
    xpReward: 220,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 20,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 20 }),
  },
  {
    id: 'ach-fc-topic-30',
    category: 'Formação Cristã',
    title: 'Maturidade bíblica constante',
    description: 'Alcançou 30 temas concluídos em Formação Cristã.',
    criteriaLabel: 'Concluir 30 temas de Formação Cristã',
    xpReward: 320,
    check: (s) => (s.christianFormationProgress?.completedTopicIds?.length ?? 0) >= 30,
    progress: (s) => ({ current: s.christianFormationProgress?.completedTopicIds?.length ?? 0, target: 30 }),
  },
  {
    id: 'ach-fc-journey-1',
    category: 'Formação Cristã',
    title: 'Primeira jornada concluída',
    description: 'Completou integralmente sua primeira jornada de Formação Cristã.',
    criteriaLabel: 'Concluir 1 jornada completa',
    xpReward: 120,
    check: (s) => (s.christianFormationProgress?.completedJourneyIds?.length ?? 0) >= 1,
    progress: (s) => ({ current: s.christianFormationProgress?.completedJourneyIds?.length ?? 0, target: 1 }),
  },
  {
    id: 'ach-fc-theme-humildade',
    category: 'Formação Cristã',
    title: 'Coração ensinável em Cristo',
    description: 'Concluiu toda a Jornada da Humildade em Formação Cristã.',
    criteriaLabel: 'Concluir a Jornada da Humildade',
    xpReward: 140,
    check: (s) => (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-humildade'),
    progress: (s) => ({
      current: (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-humildade') ? 1 : 0,
      target: 1,
    }),
  },
  {
    id: 'ach-fc-theme-lideranca',
    category: 'Formação Cristã',
    title: 'Liderança que serve com graça',
    description: 'Concluiu toda a Jornada da Liderança Servidora em Formação Cristã.',
    criteriaLabel: 'Concluir a Jornada da Liderança Servidora',
    xpReward: 180,
    check: (s) =>
      (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-lideranca-servidora'),
    progress: (s) => ({
      current: (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-lideranca-servidora')
        ? 1
        : 0,
      target: 1,
    }),
  },
  {
    id: 'ach-fc-theme-maturidade',
    category: 'Formação Cristã',
    title: 'Raízes firmadas em Cristo',
    description: 'Concluiu toda a Jornada da Maturidade Espiritual em Formação Cristã.',
    criteriaLabel: 'Concluir a Jornada da Maturidade Espiritual',
    xpReward: 200,
    check: (s) =>
      (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-maturidade-espiritual'),
    progress: (s) => ({
      current: (s.christianFormationProgress?.completedJourneyIds ?? []).includes('fj-maturidade-espiritual')
        ? 1
        : 0,
      target: 1,
    }),
  },
  {
    id: 'ach-fc-journey-5',
    category: 'Formação Cristã',
    title: 'Caminhada de cinco jornadas',
    description: 'Concluiu 5 jornadas completas em Formação Cristã.',
    criteriaLabel: 'Concluir 5 jornadas completas',
    xpReward: 280,
    check: (s) => (s.christianFormationProgress?.completedJourneyIds?.length ?? 0) >= 5,
    progress: (s) => ({ current: s.christianFormationProgress?.completedJourneyIds?.length ?? 0, target: 5 }),
  },
  {
    id: 'ach-fc-journey-10',
    category: 'Formação Cristã',
    title: 'Formação cristã integral',
    description: 'Completou todas as 10 jornadas de Formação Cristã no Tevok.',
    criteriaLabel: 'Concluir todas as 10 jornadas',
    xpReward: 600,
    check: (s) => (s.christianFormationProgress?.completedJourneyIds?.length ?? 0) >= 10,
    progress: (s) => ({ current: s.christianFormationProgress?.completedJourneyIds?.length ?? 0, target: 10 }),
  },
  {
    id: 'ach-fc-challenge-5',
    category: 'Formação Cristã',
    title: 'Fé que se vê nas obras',
    description: 'Marcou 5 exercícios práticos como realizados em Formação Cristã.',
    criteriaLabel: 'Concluir 5 exercícios práticos',
    xpReward: 90,
    check: (s) => (s.christianFormationProgress?.completedChallengeIds?.length ?? 0) >= 5,
    progress: (s) => ({ current: s.christianFormationProgress?.completedChallengeIds?.length ?? 0, target: 5 }),
  },

  // === 15. COLECIONÁVEIS & ROTINA DIÁRIA (4) ===
  {
    id: 'ach-col-10',
    category: 'Colecionáveis',
    title: 'Primeira coleção de estudo',
    description: 'Desbloqueou 10 itens no módulo Colecionáveis.',
    criteriaLabel: 'Desbloquear 10 colecionáveis',
    xpReward: 40,
    check: (s) => (s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0) >= 10,
    progress: (s) => ({
      current: s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0,
      target: 10,
    }),
  },
  {
    id: 'ach-col-50',
    category: 'Colecionáveis',
    title: 'Curador de flashcards',
    description: 'Alcançou 50 itens desbloqueados nos Colecionáveis.',
    criteriaLabel: 'Desbloquear 50 colecionáveis',
    xpReward: 140,
    check: (s) => (s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0) >= 50,
    progress: (s) => ({
      current: s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0,
      target: 50,
    }),
  },
  {
    id: 'ach-col-150',
    category: 'Colecionáveis',
    title: 'Acervo teológico vivo',
    description: 'Desbloqueou 150 ou mais itens no acervo de Colecionáveis.',
    criteriaLabel: 'Desbloquear 150 colecionáveis',
    xpReward: 340,
    check: (s) => (s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0) >= 150,
    progress: (s) => ({
      current: s.collectiblesData?.unlockedIds?.length ?? s.collectedFlashcardIds?.length ?? 0,
      target: 150,
    }),
  },
  {
    id: 'ach-daily-custom-7',
    category: 'Constância',
    title: 'Disciplina personalizada',
    description: 'Cumpriu integralmente suas tarefas diárias personalizadas por 7 dias.',
    criteriaLabel: '7 dias com 100% das metas diárias',
    xpReward: 180,
    check: (s) =>
      (s.dailyTaskHistory ?? []).filter((h) => h.totalCount > 0 && h.completedCount >= h.totalCount)
        .length >= 7,
    progress: (s) => ({
      current: (s.dailyTaskHistory ?? []).filter(
        (h) => h.totalCount > 0 && h.completedCount >= h.totalCount,
      ).length,
      target: 7,
    }),
  },

  // === 16. CURSOS PROGRESSIVOS & REVISÃO ADAPTATIVA v0.5.3 (10) ===
  {
    id: 'ach-lang-stage-1',
    category: 'Termos',
    title: 'Primeiras letras bíblicas',
    description: 'Concluiu sua primeira etapa na trilha de Idiomas Originais (Hebraico, Aramaico e Grego).',
    criteriaLabel: 'Concluir 1 etapa em Idiomas Originais',
    xpReward: 30,
    rarity: 'Comum',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length >= 1,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length,
      target: 1,
    }),
  },
  {
    id: 'ach-lang-stage-6',
    category: 'Termos',
    title: 'Leitor das raízes bíblicas',
    description: 'Completou 6 etapas na trilha de Idiomas Originais com rigor metodológico.',
    criteriaLabel: 'Concluir 6 etapas em Idiomas Originais',
    xpReward: 120,
    rarity: 'Rara',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length >= 6,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length,
      target: 6,
    }),
  },
  {
    id: 'ach-lang-stage-12',
    category: 'Termos',
    title: 'Estudioso das línguas originais',
    description: 'Completou todas as 12 etapas (Iniciante e Avançado) de Hebraico, Aramaico e Grego Koiné.',
    criteriaLabel: 'Concluir 12 etapas em Idiomas Originais',
    xpReward: 260,
    rarity: 'Épica',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length >= 12,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:language_stage:')).length,
      target: 12,
    }),
  },
  {
    id: 'ach-preach-stage-1',
    category: 'Pregação & Oratória',
    title: 'Fundamento do pregador',
    description: 'Concluiu sua primeira etapa do curso progressivo de Pregação Bíblica.',
    criteriaLabel: 'Concluir 1 etapa do curso Pregador',
    xpReward: 30,
    rarity: 'Comum',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length >= 1,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length,
      target: 1,
    }),
  },
  {
    id: 'ach-preach-stage-5',
    category: 'Pregação & Oratória',
    title: 'Expositor em formação',
    description: 'Concluiu metade do curso completo de Pregação Bíblica (5 etapas).',
    criteriaLabel: 'Concluir 5 etapas do curso Pregador',
    xpReward: 110,
    rarity: 'Rara',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length >= 5,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length,
      target: 5,
    }),
  },
  {
    id: 'ach-preach-stage-10',
    category: 'Pregação & Oratória',
    title: 'Formação integral em pregação',
    description: 'Completou todas as 10 etapas da jornada de Pregação Bíblica fiel ao texto.',
    criteriaLabel: 'Concluir as 10 etapas do curso Pregador',
    xpReward: 260,
    rarity: 'Épica',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length >= 10,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:preacher_stage:')).length,
      target: 10,
    }),
  },
  {
    id: 'ach-oratory-stage-1',
    category: 'Pregação & Oratória',
    title: 'Primeira voz clara',
    description: 'Concluiu sua primeira etapa prática no curso de Oratória.',
    criteriaLabel: 'Concluir 1 etapa do curso de Oratória',
    xpReward: 30,
    rarity: 'Comum',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:oratory_stage:')).length >= 1,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:oratory_stage:')).length,
      target: 1,
    }),
  },
  {
    id: 'ach-oratory-stage-8',
    category: 'Pregação & Oratória',
    title: 'Comunicador preparado',
    description: 'Completou todas as 8 etapas do curso prático de Oratória e comunicação clara.',
    criteriaLabel: 'Concluir as 8 etapas do curso de Oratória',
    xpReward: 220,
    rarity: 'Épica',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:oratory_stage:')).length >= 8,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:oratory_stage:')).length,
      target: 8,
    }),
  },
  {
    id: 'ach-gifts-stage-6',
    category: 'Dons & Discernimento',
    title: 'Compreensão bíblica dos dons',
    description: 'Concluiu todas as 6 etapas da jornada bíblica de Dons Espirituais e discernimento.',
    criteriaLabel: 'Concluir as 6 etapas da Jornada de Dons',
    xpReward: 180,
    rarity: 'Rara',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) =>
        id.startsWith('study:gifts_stage:gifts-'),
      ).length >= 6,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) =>
        id.startsWith('study:gifts_stage:gifts-'),
      ).length,
      target: 6,
    }),
  },
  {
    id: 'ach-review-session-3',
    category: 'Constância',
    title: 'Memória consolidada',
    description: 'Concluiu 3 sessões de Revisão Adaptativa baseadas no seu histórico real de estudos.',
    criteriaLabel: 'Concluir 3 sessões na Central de Revisão',
    xpReward: 95,
    rarity: 'Rara',
    check: (s) =>
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:adaptive_review:')).length >= 3,
    progress: (s) => ({
      current: (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:adaptive_review:')).length,
      target: 3,
    }),
  },
  // === EXPANSÃO v0.5.4: DONS ESPIRITUAIS POR TEMAS E ESTUDO INDIVIDUAL (6) ===
  {
    id: 'ach-gift-study-1',
    category: 'Dons & Discernimento',
    title: 'Primeiro dom estudado',
    description: 'Concluiu as 7 etapas completas de um dom espiritual com fundamentação bíblica e discernimento.',
    criteriaLabel: 'Concluir 1 dom espiritual (7 etapas)',
    xpReward: 40,
    rarity: 'Comum',
    check: (s) =>
      Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length >= 1 ||
      (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length >= 1,
    progress: (s) => ({
      current: Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ),
      target: 1,
    }),
  },
  {
    id: 'ach-gift-study-5',
    category: 'Dons & Discernimento',
    title: 'Estudante dos dons',
    description: 'Concluiu 5 estudos individuais completos de dons espirituais nas Escrituras.',
    criteriaLabel: 'Concluir 5 dons espirituais',
    xpReward: 95,
    rarity: 'Rara',
    check: (s) =>
      Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ) >= 5,
    progress: (s) => ({
      current: Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ),
      target: 5,
    }),
  },
  {
    id: 'ach-gift-study-12',
    category: 'Dons & Discernimento',
    title: 'Panorama dos dons do Espírito',
    description: 'Concluiu metade do catálogo bíblico de 24 dons espirituais com discernimento e amor.',
    criteriaLabel: 'Concluir 12 dons espirituais',
    xpReward: 180,
    rarity: 'Rara',
    check: (s) =>
      Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ) >= 12,
    progress: (s) => ({
      current: Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ),
      target: 12,
    }),
  },
  {
    id: 'ach-gift-study-24',
    category: 'Dons & Discernimento',
    title: 'Mordomo da multiforme graça',
    description: 'Concluiu todos os 24 estudos individuais de dons espirituais nas 4 jornadas bíblicas.',
    criteriaLabel: 'Concluir todos os 24 dons espirituais',
    xpReward: 420,
    rarity: 'Épica',
    check: (s) =>
      Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ) >= 24,
    progress: (s) => ({
      current: Math.max(
        Object.values(s.giftsProgress?.byGiftId ?? {}).filter((g) => g.status === 'completed').length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_study:')).length,
      ),
      target: 24,
    }),
  },
  {
    id: 'ach-gift-theme-1',
    category: 'Dons & Discernimento',
    title: 'Primeira jornada temática de dons',
    description: 'Concluiu uma jornada temática bíblica completa de Dons Espirituais.',
    criteriaLabel: 'Concluir 1 jornada temática de dons',
    xpReward: 110,
    rarity: 'Rara',
    check: (s) =>
      Math.max(
        (s.giftsProgress?.completedThemeIds ?? []).length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_theme:')).length,
      ) >= 1,
    progress: (s) => ({
      current: Math.max(
        (s.giftsProgress?.completedThemeIds ?? []).length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_theme:')).length,
      ),
      target: 1,
    }),
  },
  {
    id: 'ach-gift-theme-4',
    category: 'Dons & Discernimento',
    title: 'Discernimento completo das Escrituras',
    description: 'Concluiu todas as 4 jornadas temáticas (1 Co 12, Rm 12, Ef 4 e Outros Dons no NT).',
    criteriaLabel: 'Concluir as 4 jornadas temáticas de dons',
    xpReward: 520,
    rarity: 'Lendária',
    check: (s) =>
      Math.max(
        (s.giftsProgress?.completedThemeIds ?? []).length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_theme:')).length,
      ) >= 4,
    progress: (s) => ({
      current: Math.max(
        (s.giftsProgress?.completedThemeIds ?? []).length,
        (s.rewardedActionIds ?? []).filter((id) => id.startsWith('study:gift_theme:')).length,
      ),
      target: 4,
    }),
  },
  ...ACTIVITY_TIERS.map(
    (tier): InternalAchievement => ({
      id: tier.achievementId,
      category: 'Constância',
      title: tier.achievementTitle,
      description: `${tier.achievementDescription} Desbloqueia a moldura "${tier.frameName}" (${tier.label}).`,
      criteriaLabel: tier.achievementCriteriaLabel,
      xpReward: 0,
      rarity: tier.achievementRarity,
      iconKey: tier.achievementIcon,
      check: (s) => countVerifiedActiveDays(s) >= tier.minDays,
      progress: (s) => ({
        current: countVerifiedActiveDays(s),
        target: tier.minDays,
      }),
    }),
  ),
  ...HISTORY_TIERS.map(
    (tier): InternalAchievement => ({
      id: tier.achievementId,
      category: 'Comunidade & Evolução',
      title: tier.achievementTitle,
      description: `${tier.achievementDescription} Desbloqueia a moldura "${tier.frameName}" (${tier.label}).`,
      criteriaLabel: tier.achievementCriteriaLabel,
      xpReward: 0,
      rarity: tier.achievementRarity,
      iconKey: tier.achievementIcon,
      check: (s) => isHistoryTierReached(tier, computeAccountAgeSnapshot(s.profile)),
      progress: (s) => {
        const snap = computeAccountAgeSnapshot(s.profile);
        if (tier.thresholdType === 'days') {
          return { current: snap.elapsedDays, target: tier.thresholdValue };
        }
        return { current: snap.elapsedYears, target: tier.thresholdValue };
      },
    }),
  ),
];

export const QUICK_STUDY_ACHIEVEMENT_IDS: readonly string[] = [
  'ach-qs-at-1',
  'ach-qs-at-5',
  'ach-qs-at-20',
  'ach-qs-at-30',
  'ach-qs-at-50',
  'ach-qs-nt-1',
  'ach-qs-nt-5',
  'ach-qs-nt-20',
  'ach-qs-nt-30',
  'ach-qs-nt-50',
];

export const DONOR_RECOGNITION_ACHIEVEMENT_ID = 'ach-dev-donor-supporter' as const;

export const DEV_COMMUNITY_ACHIEVEMENT_IDS: readonly string[] = [
  'ach-dev-alpha-tester',
  'ach-dev-alpha-participant',
  'ach-dev-beta-tester',
  'ach-dev-beta-participant',
  'ach-dev-early-supporter',
  'ach-dev-pioneer',
  'ach-dev-test-collaborator',
  'ach-dev-feature-explorer',
  'ach-dev-evolution-contributor',
  'ach-dev-founding-member',
  ...DONOR_ACHIEVEMENT_IDS,
];

function scaleAchievementXp(rawXp: number): number {
  if (rawXp >= 500) return 25;
  if (rawXp >= 200) return 18;
  if (rawXp >= 80) return 12;
  if (rawXp >= 35) return 8;
  return 5;
}

function deriveRarity(scaledXp: number): AchievementRarity {
  if (scaledXp >= 25) return 'Lendária';
  if (scaledXp >= 18) return 'Épica';
  if (scaledXp >= 12) return 'Rara';
  return 'Comum';
}

const INTERNAL_ACH_BY_ID = new Map<string, InternalAchievement>(
  INTERNAL_ACHIEVEMENTS.map((a) => [a.id, a])
);

export const ALL_ACHIEVEMENTS: AchievementDef[] = INTERNAL_ACHIEVEMENTS.map(
  ({ id, title, description, criteriaLabel, xpReward, category, rarity, donorLevel, iconKey }) => {
    const scaledXp = donorLevel || xpReward <= 0 ? 0 : scaleAchievementXp(xpReward);
    return {
      id,
      title,
      description,
      criteriaLabel,
      xpReward: scaledXp,
      category,
      rarity: rarity ?? deriveRarity(scaledXp),
      ...(donorLevel !== undefined ? { donorLevel } : {}),
      ...(iconKey ? { iconKey } : {}),
    };
  }
);

function inferAchievementProgress(
  ach: InternalAchievement,
  state: TeolearnState,
  ctx: AchievementEvalContext
): { current: number; target: number } | null {
  if (ach.progress) return ach.progress(state, ctx);
  const id = ach.id;
  const numMatch = id.match(/-(\d+)$/);
  const target = numMatch ? Number(numMatch[1]) : 0;
  if (target <= 0) return null;
  if (id.startsWith('ach-streak-')) return { current: state.streakDays, target };
  if (id.startsWith('ach-char-')) return { current: countChars(state), target };
  if (id.startsWith('ach-term-')) return { current: countTerms(state), target };
  if (id.startsWith('ach-atlas-')) return { current: countAtlasPlaces(state), target };
  if (id.startsWith('ach-persp-')) return { current: countPersp(state), target };
  if (id.startsWith('ach-book-')) return { current: countBooksStudied(state), target };
  if (id.startsWith('ach-xp-')) return { current: ctx.totalXp, target };
  if (id.startsWith('ach-dons-lab-')) return { current: state.savedDiscoveries.length, target };
  if (id.startsWith('ach-interp-')) return { current: countInterpCorrect(state), target };
  return null;
}

export function getAchievementProgress(
  achievementId: string,
  state: TeolearnState,
  readChapterTestaments: Record<string, 'AT' | 'NT'> = {}
): { current: number; target: number; percent: number } | null {
  const ach = INTERNAL_ACH_BY_ID.get(achievementId);
  if (!ach) return null;
  const raw = inferAchievementProgress(ach, state, {
    readChapterTestaments,
    totalXp: state.xp,
  });
  if (!raw || raw.target <= 0) return null;
  const current = Math.max(0, Math.min(raw.target, raw.current));
  const percent = Math.round((current / raw.target) * 100);
  return { current, target: raw.target, percent };
}

const ALL_ACH_BY_ID = new Map<string, AchievementDef>(
  ALL_ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function getAchievementById(id: string): AchievementDef | undefined {
  return ALL_ACH_BY_ID.get(id);
}

export const MAX_FEATURED_ACHIEVEMENTS = 4;

export function resolveFeaturedAchievements(
  featuredIds: readonly string[] | undefined,
  unlockedIds?: readonly string[],
): AchievementDef[] {
  if (!Array.isArray(featuredIds) || featuredIds.length === 0) return [];
  const unlockedSet = unlockedIds ? new Set(unlockedIds) : null;
  const out: AchievementDef[] = [];
  const seen = new Set<string>();
  for (const id of featuredIds) {
    if (seen.has(id)) continue;
    if (unlockedSet && !unlockedSet.has(id)) continue;
    const def = ALL_ACH_BY_ID.get(id);
    if (!def) continue;
    seen.add(id);
    out.push(def);
    if (out.length >= MAX_FEATURED_ACHIEVEMENTS) break;
  }
  return out;
}

export function evaluateAllAchievementIds(
  state: TeolearnState,
  readChapterTestaments: Record<string, 'AT' | 'NT'>
): string[] {
  const unlocked = new Set(state.unlockedAchievementIds);
  const ctx: AchievementEvalContext = {
    readChapterTestaments,
    totalXp: state.xp,
  };
  for (const ach of INTERNAL_ACHIEVEMENTS) {
    if (!unlocked.has(ach.id) && ach.check(state, ctx)) {
      unlocked.add(ach.id);
    }
  }
  return Array.from(unlocked);
}
