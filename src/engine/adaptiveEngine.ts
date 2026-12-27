import {
  AcademicDepth,
  AnswerOutcome,
  BibleSchoolUnit,
  CompetencyKey,
  Difficulty,
  LessonPaceMode,
  MasteryFocus,
  MinistryCategory,
  QuizAttempt,
  QuizQuestion,
  ReadingDuration,
  RetentionProfile,
  SelfKnowledgeLevel,
  SpacedReviewItem,
  TeolearnState,
  TestamentStrength,
} from '../types/teolearn';
import { evaluateAllAchievementIds } from '../data/achievementsData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { getLocalDateKey } from '../utils/localDate';

export const SPACED_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;

export const COMPETENCY_LABELS: Record<CompetencyKey, { label: string; question: string }> = {
  compreensao: { label: 'Compreensão', question: 'Entende o conteúdo?' },
  retencao: { label: 'Retenção', question: 'Consegue lembrar posteriormente?' },
  interpretacao: { label: 'Interpretação', question: 'Compreende o sentido do texto?' },
  aplicacao: { label: 'Aplicação', question: 'Relaciona o conhecimento à vida prática?' },
  comunicacao: { label: 'Comunicação', question: 'Consegue explicar o assunto?' },
};

export const NT_GOSPELS_WHY =
  'Jesus veio cumprir a Lei e os Profetas e inaugurou a Nova Aliança (Mateus 5:17; Hebreus 8:6–13). Muitas práticas, sacrifícios e sombras do Antigo Testamento só fazem pleno sentido quando olhamos primeiro para a vida, os ensinos, a morte e a ressurreição de Cristo. Por isso, recomendamos iniciar pelos 4 Evangelhos e pelo Novo Testamento: eles dão a chave certa para entender toda a Bíblia.';

export const MASTERY_FOCUS_OPTIONS: Array<{
  id: MasteryFocus;
  label: string;
  desc: string;
  recommended?: boolean;
  reason?: string;
}> = [
  {
    id: 'evangelhos',
    label: 'Os 4 Evangelhos (Mateus, Marcos, Lucas e João)',
    desc: 'Conheça Jesus, Seus ensinos e como Ele transformou a leitura do Antigo Testamento.',
    recommended: true,
    reason: 'Recomendação inicial principal: Jesus é o centro e a chave interpretativa das Escrituras.',
  },
  {
    id: 'novo_testamento',
    label: 'Novo Testamento completo',
    desc: 'Atos, cartas de Paulo e cartas gerais: graça, Igreja, Espírito Santo e prática cristã.',
    recommended: true,
    reason: 'Recomendado para entender a Nova Aliança antes de aprofundar leis cerimoniais do AT.',
  },
  {
    id: 'antigo_testamento',
    label: 'Antigo Testamento e História',
    desc: 'Criação, alianças, Israel, Salmos e profetas que anunciam a vinda do Messias.',
  },
  {
    id: 'interpretacao',
    label: 'Interpretação Bíblica (Hermenêutica)',
    desc: 'Contexto histórico, gêneros literários e como evitar versículos fora de contexto.',
  },
  {
    id: 'doutrina',
    label: 'Doutrinas e Perspectivas',
    desc: 'Salvação, fé, graça, batismo, Espírito Santo e comparação honesta de visões.',
  },
  {
    id: 'pregacao_dons',
    label: 'Pregação, Oratória e Dons',
    desc: 'Estruturar sermões, ensinar com clareza e discernir dons espirituais.',
  },
];

export interface OutcomeSummary {
  total: number;
  correct: number;
  wrong: number;
  idk: number;
  accuracyPercent: number; // only over attempted (correct + wrong)
  knowledgeCoveragePercent: number; // correct / total
}

export function summarizeOutcomes(attempts: QuizAttempt[]): OutcomeSummary {
  let correct = 0;
  let wrong = 0;
  let idk = 0;

  for (const a of attempts) {
    if (a.outcome === 'correct') correct += 1;
    else if (a.outcome === 'wrong') wrong += 1;
    else idk += 1;
  }

  const total = correct + wrong + idk;
  const answered = correct + wrong;
  return {
    total,
    correct,
    wrong,
    idk,
    accuracyPercent: answered === 0 ? 0 : Math.round((correct / answered) * 100),
    knowledgeCoveragePercent: total === 0 ? 0 : Math.round((correct / total) * 100),
  };
}

export function calculateQuizXp(outcome: AnswerOutcome, source: QuizAttempt['source']): number {
  if (outcome === 'correct') {
    if (source === 'review' || source === 'fixation') return 12;
    if (source === 'daily') return 10;
    return 8;
  }
  return 0;
}

export const QUESTION_XP_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Anti-XP-spam guard for quiz answers:
 * - Wrong and "Não sei" never earn XP.
 * - Daily question awards XP at most once per calendar date.
 * - Any questionId earns XP at most once per 24h cooldown window, blocking
 *   deliberate loops (e.g. answering wrong/"Não sei" repeatedly or re-answering
 *   the same easy question), while allowing legitimate spaced retention later.
 */
export function canAwardQuestionXp(
  state: TeolearnState,
  questionId: string,
  outcome: AnswerOutcome,
  source: QuizAttempt['source'],
  nowIso: string,
  todayOverride?: string,
  timeZone?: string,
): boolean {
  if (outcome !== 'correct' || !questionId) return false;
  const nowDate = new Date(nowIso);
  const today =
    todayOverride ??
    (Number.isNaN(nowDate.getTime())
      ? nowIso.slice(0, 10)
      : getLocalDateKey(nowDate, timeZone));
  if (source === 'daily' && state.dailyQuestionDate === today) {
    return false;
  }
  const lastRewardedIso = state.rewardedQuestionAt?.[questionId];
  if (lastRewardedIso) {
    const elapsed = nowDate.getTime() - new Date(lastRewardedIso).getTime();
    if (!Number.isNaN(elapsed) && elapsed < QUESTION_XP_COOLDOWN_MS) {
      return false;
    }
  }
  // Fallback for pre-existing state without rewardedQuestionAt: block same-day duplicate correct XP
  const alreadyCorrectToday = state.attempts.some((a) => {
    if (a.questionId !== questionId || a.outcome !== 'correct') return false;
    const attDate = new Date(a.timestamp);
    const attKey = Number.isNaN(attDate.getTime())
      ? a.timestamp.slice(0, 10)
      : getLocalDateKey(attDate, timeZone);
    return attKey === today;
  });
  if (alreadyCorrectToday) return false;

  return true;
}

/**
 * Returns true if an idempotent reward key (e.g. "biblio-applied-x", "truth-tm-1")
 * has not been rewarded yet. Prevents toggle-off / toggle-on XP farming.
 */
export function canClaimActionXp(state: TeolearnState, actionKey: string): boolean {
  if (!actionKey) return false;
  return !(state.rewardedActionIds ?? []).includes(actionKey);
}

export interface RankRequirements {
  minChaptersRead: number;
  minNTLessons: number;
  minCorrectQuizzes: number;
  minAccuracyPercent: number;
  minTermsMastered: number;
  minCharactersStudied: number;
  minBooksStudied: number;
  minPerspectivesExplored: number;
  minMinistryActions: number; // sermons + simulations + oratory drills
  minAtlasPlaces: number;
  minDevotionalActs: number; // prayers + proverbs + applied bibliomancy
}

export interface RankLadderEntry {
  rank: number; // 8 (Novo Convertido) -> 1 (Mestre)
  min: number;
  maxXp: number; // exclusive upper bound for sub-level math (next rank min)
  scoreMin: number;
  title: MinistryCategory;
  badgeLabel: string;
  suggestedDepth: AcademicDepth;
  description: string;
  requirements: RankRequirements;
}

/**
 * 8 Algorithm Ranks × 5 Sub-levels (5 → 4 → 3 → 2 → 1) = 40 tiers!
 * Inverted ordinal scale: Rank 8 (Novo Convertido) → Rank 1 (Mestre).
 * Harder, mastery-gated progression calibrated to the full app (298 AT studies,
 * 170 NT lessons, 100 quick studies, 3,080+ quiz questions, 66 books, 161 terms,
 * 120 characters, 118 Atlas spots, 28 routes, 30 Lab studies, 30 comparative
 * perspectives, 600 prayers, 31 proverbs, ministry & oratory practice).
 */
export const EIGHT_RANKS: RankLadderEntry[] = [
  {
    rank: 8,
    min: 0,
    maxXp: 1200,
    scoreMin: 0,
    title: 'Novo Convertido',
    badgeLabel: 'Rank 8',
    suggestedDepth: 'Essencial',
    description: 'Seus primeiros passos firmes com Jesus e nos 4 Evangelhos.',
    requirements: {
      minChaptersRead: 0,
      minNTLessons: 0,
      minCorrectQuizzes: 0,
      minAccuracyPercent: 0,
      minTermsMastered: 0,
      minCharactersStudied: 0,
      minBooksStudied: 0,
      minPerspectivesExplored: 0,
      minMinistryActions: 0,
      minAtlasPlaces: 0,
      minDevotionalActs: 0,
    },
  },
  {
    rank: 7,
    min: 1200,
    maxXp: 3500,
    scoreMin: 16,
    title: 'Discípulo',
    badgeLabel: 'Rank 7',
    suggestedDepth: 'Essencial',
    description: 'Cultiva leitura constante, oração diária e os fundamentos da fé.',
    requirements: {
      minChaptersRead: 8,
      minNTLessons: 6,
      minCorrectQuizzes: 25,
      minAccuracyPercent: 52,
      minTermsMastered: 8,
      minCharactersStudied: 5,
      minBooksStudied: 3,
      minPerspectivesExplored: 5,
      minMinistryActions: 0,
      minAtlasPlaces: 3,
      minDevotionalActs: 3,
    },
  },
  {
    rank: 6,
    min: 3500,
    maxXp: 7500,
    scoreMin: 30,
    title: 'Obreiro',
    badgeLabel: 'Rank 6',
    suggestedDepth: 'Contextual',
    description: 'Serve com base bíblica sólida e revisa seus pontos fracos com humildade.',
    requirements: {
      minChaptersRead: 20,
      minNTLessons: 16,
      minCorrectQuizzes: 65,
      minAccuracyPercent: 60,
      minTermsMastered: 15,
      minCharactersStudied: 10,
      minBooksStudied: 8,
      minPerspectivesExplored: 15,
      minMinistryActions: 1,
      minAtlasPlaces: 8,
      minDevotionalActs: 8,
    },
  },
  {
    rank: 5,
    min: 7500,
    maxXp: 13500,
    scoreMin: 44,
    title: 'Diácono',
    badgeLabel: 'Rank 5',
    suggestedDepth: 'Contextual',
    description: 'Une conhecimento da Palavra, vida devocional e serviço prático.',
    requirements: {
      minChaptersRead: 40,
      minNTLessons: 36,
      minCorrectQuizzes: 130,
      minAccuracyPercent: 65,
      minTermsMastered: 25,
      minCharactersStudied: 18,
      minBooksStudied: 14,
      minPerspectivesExplored: 35,
      minMinistryActions: 3,
      minAtlasPlaces: 15,
      minDevotionalActs: 15,
    },
  },
  {
    rank: 4,
    min: 13500,
    maxXp: 22000,
    scoreMin: 58,
    title: 'Missionário',
    badgeLabel: 'Rank 4',
    suggestedDepth: 'Analítico',
    description: 'Avança pelos livros do NT e comunica a mensagem com clareza e amor.',
    requirements: {
      minChaptersRead: 70,
      minNTLessons: 65,
      minCorrectQuizzes: 240,
      minAccuracyPercent: 70,
      minTermsMastered: 38,
      minCharactersStudied: 28,
      minBooksStudied: 22,
      minPerspectivesExplored: 70,
      minMinistryActions: 5,
      minAtlasPlaces: 25,
      minDevotionalActs: 25,
    },
  },
  {
    rank: 3,
    min: 22000,
    maxXp: 34000,
    scoreMin: 72,
    title: 'Evangelista',
    badgeLabel: 'Rank 3',
    suggestedDepth: 'Analítico',
    description: 'Proclama as boas novas com profundidade contextual e alta retenção.',
    requirements: {
      minChaptersRead: 115,
      minNTLessons: 108,
      minCorrectQuizzes: 400,
      minAccuracyPercent: 75,
      minTermsMastered: 55,
      minCharactersStudied: 40,
      minBooksStudied: 34,
      minPerspectivesExplored: 120,
      minMinistryActions: 8,
      minAtlasPlaces: 38,
      minDevotionalActs: 40,
    },
  },
  {
    rank: 2,
    min: 34000,
    maxXp: 52000,
    scoreMin: 85,
    title: 'Presbítero',
    badgeLabel: 'Rank 2',
    suggestedDepth: 'Acadêmico',
    description: 'Interpreta com equilíbrio, contexto histórico e discernimento maduro.',
    requirements: {
      minChaptersRead: 180,
      minNTLessons: 135,
      minCorrectQuizzes: 650,
      minAccuracyPercent: 80,
      minTermsMastered: 78,
      minCharactersStudied: 54,
      minBooksStudied: 48,
      minPerspectivesExplored: 200,
      minMinistryActions: 12,
      minAtlasPlaces: 55,
      minDevotionalActs: 65,
    },
  },
  {
    rank: 1,
    min: 52000,
    maxXp: 75000,
    scoreMin: 96,
    title: 'Mestre',
    badgeLabel: 'Rank 1',
    suggestedDepth: 'Acadêmico',
    description: 'Patamar máximo: exige domínio amplo das Escrituras, alta precisão e prática ministerial e devocional.',
    requirements: {
      minChaptersRead: 300,
      minNTLessons: 170,
      minCorrectQuizzes: 1000,
      minAccuracyPercent: 85,
      minTermsMastered: 95,
      minCharactersStudied: 65,
      minBooksStudied: 66,
      minPerspectivesExplored: 350,
      minMinistryActions: 18,
      minAtlasPlaces: 72,
      minDevotionalActs: 100,
    },
  },
];

// Alias kept for backwards compatibility with older imports
export const SEVEN_RANKS = EIGHT_RANKS;
const RANK_LADDER = EIGHT_RANKS;

export function getLevelInfo(xp: number): {
  level: number;
  title: MinistryCategory;
  subLevel: 5 | 4 | 3 | 2 | 1;
  fullTitle: string;
  badgeLabel: string;
  currentMin: number;
  nextMin: number;
  nextTitle: string;
  nextSubLevelLabel: string;
  progressPercent: number;
  rankProgressPercent: number;
} {
  let current = RANK_LADDER[0];
  let next: RankLadderEntry | undefined = RANK_LADDER[1];
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (xp >= RANK_LADDER[i].min) {
      current = RANK_LADDER[i];
      next = RANK_LADDER[i + 1];
    }
  }

  const rankSpan = Math.max(1, current.maxXp - current.min);
  const perSub = rankSpan / 5;
  const clampedIntoRank = Math.max(0, xp - current.min);
  // step 0..4 => subLevel 5, 4, 3, 2, 1 (5 is lowest, 1 is highest)
  const stepIndex = Math.min(4, Math.floor(clampedIntoRank / perSub));
  const subLevel = (5 - stepIndex) as 5 | 4 | 3 | 2 | 1;

  const subStart = Math.round(current.min + stepIndex * perSub);
  const subEnd = Math.round(current.min + (stepIndex + 1) * perSub);
  const isMaxed = !next && subLevel === 1 && xp >= current.maxXp;

  const subSpan = Math.max(1, subEnd - subStart);
  const progressPercent = isMaxed
    ? 100
    : Math.min(100, Math.max(0, Math.round(((xp - subStart) / subSpan) * 100)));

  const rankProgressPercent = isMaxed
    ? 100
    : Math.min(100, Math.max(0, Math.round((clampedIntoRank / rankSpan) * 100)));

  const nextSubLevelLabel = isMaxed
    ? 'Patamar máximo'
    : subLevel > 1
    ? `${current.title} ${subLevel - 1}`
    : next
    ? `${next.title} 5`
    : 'Formação Contínua';

  return {
    level: current.rank,
    title: current.title,
    subLevel,
    fullTitle: `${current.title} ${subLevel}`,
    badgeLabel: current.badgeLabel,
    currentMin: subStart,
    nextMin: subEnd,
    nextTitle: next ? next.title : 'Formação Contínua',
    nextSubLevelLabel,
    progressPercent,
    rankProgressPercent,
  };
}

export interface RankGateCheck {
  key: string;
  label: string;
  current: number;
  required: number;
  met: boolean;
  suffix?: string;
}

export interface RankEvaluationSnapshot {
  chaptersRead: number;
  ntLessons: number;
  correctQuizzes: number;
  accuracyPercent: number;
  termsMastered: number;
  charactersStudied: number;
  booksStudied: number;
  perspectivesExplored: number;
  ministryActions: number;
  atlasPlaces: number;
  devotionalActs: number;
  xp: number;
}

export function buildRankSnapshot(state: TeolearnState): RankEvaluationSnapshot {
  const outcomes = summarizeOutcomes(state.attempts);
  const uniqueCorrectIds = new Set(
    state.attempts.filter((a) => a.outcome === 'correct').map((a) => a.questionId)
  );
  const ntLessons = state.completedUnitIds.filter((id) => id.startsWith('nt-')).length;
  const userSermons = state.sermons.filter((s) => !s.isSample).length;
  const ministryActions = userSermons + state.classSimulations.length + (state.oratoryDrillsCompleted ?? 0);
  const devotionalActs =
    (state.prayedPrayerIds ?? []).length +
    (state.proverbsCompletedDays ?? []).length +
    (state.bibliomancyAppliedIds ?? []).length;
  return {
    chaptersRead: state.readChapterIds.length,
    ntLessons,
    correctQuizzes: uniqueCorrectIds.size,
    accuracyPercent: outcomes.accuracyPercent,
    termsMastered: (state.masteredTermIds ?? []).length,
    charactersStudied: (state.studiedCharacterIds ?? []).length,
    booksStudied: (state.studiedBookIds ?? []).length,
    perspectivesExplored: (state.exploredPerspectiveIds ?? []).length,
    ministryActions,
    atlasPlaces: (state.atlasVisitedPlaceIds ?? []).length,
    devotionalActs,
    xp: state.xp,
  };
}

export function getRankGatesForEntry(
  entry: RankLadderEntry,
  snap: RankEvaluationSnapshot
): RankGateCheck[] {
  const r = entry.requirements;
  const checks: RankGateCheck[] = [
    { key: 'xp', label: 'XP acumulado', current: snap.xp, required: entry.min, met: snap.xp >= entry.min },
  ];
  if (r.minChaptersRead > 0) {
    checks.push({ key: 'chapters', label: 'Capítulos lidos', current: snap.chaptersRead, required: r.minChaptersRead, met: snap.chaptersRead >= r.minChaptersRead });
  }
  if (r.minNTLessons > 0) {
    checks.push({ key: 'ntLessons', label: 'Lições do NT', current: snap.ntLessons, required: r.minNTLessons, met: snap.ntLessons >= r.minNTLessons });
  }
  if (r.minCorrectQuizzes > 0) {
    checks.push({ key: 'quizzes', label: 'Acertos únicos em quizzes', current: snap.correctQuizzes, required: r.minCorrectQuizzes, met: snap.correctQuizzes >= r.minCorrectQuizzes });
  }
  if (r.minAccuracyPercent > 0) {
    checks.push({ key: 'accuracy', label: 'Precisão mínima', current: snap.accuracyPercent, required: r.minAccuracyPercent, met: snap.accuracyPercent >= r.minAccuracyPercent, suffix: '%' });
  }
  if (r.minTermsMastered > 0) {
    checks.push({ key: 'terms', label: 'Termos dominados', current: snap.termsMastered, required: r.minTermsMastered, met: snap.termsMastered >= r.minTermsMastered });
  }
  if (r.minCharactersStudied > 0) {
    checks.push({ key: 'chars', label: 'Personagens estudados', current: snap.charactersStudied, required: r.minCharactersStudied, met: snap.charactersStudied >= r.minCharactersStudied });
  }
  if (r.minBooksStudied > 0) {
    checks.push({ key: 'books', label: 'Livros mapeados', current: snap.booksStudied, required: r.minBooksStudied, met: snap.booksStudied >= r.minBooksStudied });
  }
  if (r.minPerspectivesExplored > 0) {
    checks.push({ key: 'perspectives', label: 'Perspectivas exploradas', current: snap.perspectivesExplored, required: r.minPerspectivesExplored, met: snap.perspectivesExplored >= r.minPerspectivesExplored });
  }
  if (r.minMinistryActions > 0) {
    checks.push({ key: 'ministry', label: 'Sermões / aulas / oratória', current: snap.ministryActions, required: r.minMinistryActions, met: snap.ministryActions >= r.minMinistryActions });
  }
  if (r.minAtlasPlaces > 0) {
    checks.push({ key: 'atlas', label: 'Lugares no Atlas', current: snap.atlasPlaces, required: r.minAtlasPlaces, met: snap.atlasPlaces >= r.minAtlasPlaces });
  }
  if (r.minDevotionalActs > 0) {
    checks.push({ key: 'devotional', label: 'Orações / provérbios / práticas', current: snap.devotionalActs, required: r.minDevotionalActs, met: snap.devotionalActs >= r.minDevotionalActs });
  }
  return checks;
}

export function evaluateRankProgress(state: TeolearnState): {
  level: number;
  orderIndex: number;
  title: MinistryCategory;
  subLevel: 5 | 4 | 3 | 2 | 1;
  fullTitle: string;
  badgeLabel: string;
  suggestedDepth: AcademicDepth;
  currentMin: number;
  nextMin: number;
  nextTitle: string;
  nextSubLevelLabel: string;
  progressPercent: number;
  rankProgressPercent: number;
  blockedByMastery: boolean;
  nextRankGates: RankGateCheck[];
  unmetNextRankGates: RankGateCheck[];
  snapshot: RankEvaluationSnapshot;
} {
  const snapshot = buildRankSnapshot(state);
  let currentIdx = 0;
  let blockedByMastery = false;

  for (let i = 1; i < RANK_LADDER.length; i++) {
    const entry = RANK_LADDER[i];
    const gates = getRankGatesForEntry(entry, snapshot);
    const allMet = gates.every((g) => g.met);
    if (allMet) {
      currentIdx = i;
    } else {
      if (snapshot.xp >= entry.min) {
        blockedByMastery = true;
      }
      break;
    }
  }

  const current = RANK_LADDER[currentIdx];
  const next = RANK_LADDER[currentIdx + 1];
  const rankSpan = Math.max(1, current.maxXp - current.min);
  const perSub = rankSpan / 5;
  const clampedIntoRank = Math.min(rankSpan - 1, Math.max(0, state.xp - current.min));
  const stepIndex = blockedByMastery
    ? 4 // Holds at sub-level 1 of current rank until mastery gates are cleared
    : Math.min(4, Math.floor(clampedIntoRank / perSub));
  const subLevel = (5 - stepIndex) as 5 | 4 | 3 | 2 | 1;

  const subStart = Math.round(current.min + stepIndex * perSub);
  const subEnd = Math.round(current.min + (stepIndex + 1) * perSub);
  const isMaxed = !next && subLevel === 1 && state.xp >= current.maxXp;

  const subSpan = Math.max(1, subEnd - subStart);
  const progressPercent = isMaxed || blockedByMastery
    ? 100
    : Math.min(100, Math.max(0, Math.round(((state.xp - subStart) / subSpan) * 100)));

  const rankProgressPercent = isMaxed || blockedByMastery
    ? 100
    : Math.min(100, Math.max(0, Math.round((clampedIntoRank / rankSpan) * 100)));

  const nextRankGates = next ? getRankGatesForEntry(next, snapshot) : [];
  const unmetNextRankGates = nextRankGates.filter((g) => !g.met);

  const nextSubLevelLabel = isMaxed
    ? 'Patamar máximo'
    : blockedByMastery && next
    ? `Conclua os requisitos de ${next.title}`
    : subLevel > 1
    ? `${current.title} ${subLevel - 1}`
    : next
    ? `${next.title} 5`
    : 'Formação Contínua';

  return {
    level: current.rank,
    orderIndex: currentIdx,
    title: current.title,
    subLevel,
    fullTitle: `${current.title} ${subLevel}`,
    badgeLabel: current.badgeLabel,
    suggestedDepth: current.suggestedDepth,
    currentMin: subStart,
    nextMin: subEnd,
    nextTitle: next ? next.title : 'Formação Contínua',
    nextSubLevelLabel,
    progressPercent,
    rankProgressPercent,
    blockedByMastery,
    nextRankGates,
    unmetNextRankGates,
    snapshot,
  };
}

export function buildAdaptiveRankReason(
  state: TeolearnState,
  evaluated?: ReturnType<typeof evaluateRankProgress>
): string {
  const rank = evaluated ?? evaluateRankProgress(state);
  const outcomes = summarizeOutcomes(state.attempts);
  const snap = rank.snapshot;
  const learnedIdk = (state.learnedIdkQuestionIds ?? []).length;

  const baseSummary = `Você está em ${rank.fullTitle} com ${state.xp.toLocaleString('pt-BR')} XP, ${snap.chaptersRead} capítulo(s) lido(s), ${snap.ntLessons}/${NT_CURRICULUM.length} lições do NT e ${outcomes.correct} acerto(s) honesto(s) (${outcomes.accuracyPercent}% de precisão).`;

  if (rank.blockedByMastery && rank.unmetNextRankGates.length > 0) {
    const missing = rank.unmetNextRankGates
      .slice(0, 3)
      .map((g) => `${g.label} (${g.current}/${g.required}${g.suffix ?? ''})`)
      .join(', ');
    return `${baseSummary} Seu XP já alcançou a faixa de ${rank.nextTitle}, mas o algoritmo mantém você em ${rank.fullTitle} até cumprir os requisitos práticos: ${missing}.`;
  }

  if (learnedIdk > 0) {
    return `${baseSummary} Você já transformou ${learnedIdk} dúvida(s) de “Não sei” em conhecimento confirmado — siga cumprindo as metas práticas para avançar para ${rank.nextTitle}.`;
  }

  if (rank.unmetNextRankGates.length > 0) {
    const topPending = rank.unmetNextRankGates[0];
    return `${baseSummary} Para avançar rumo a ${rank.nextTitle}, foque em ${topPending.label} (${topPending.current}/${topPending.required}${topPending.suffix ?? ''}).`;
  }

  return `${baseSummary} Você atingiu todos os requisitos práticos do patamar máximo de formação contínua.`;
}

export function getRankBadgeForTitle(title: string | undefined, fallbackBadge: string): string {
  if (!title) return fallbackBadge;
  const clean = title.replace(/\s+[1-5]$/, '').trim();
  const found = RANK_LADDER.find((r) => r.title === clean);
  return found ? found.badgeLabel : fallbackBadge;
}

/**
 * Evaluates how easily the user retains biblical content.
 * When retention is lower (or many "Não sei" appear), serves shorter, sharper
 * micro-lessons (~2 min) so the learner finishes calmly and retains more.
 */
export function computeRetentionProfile(
  attempts: QuizAttempt[],
  reviews: SpacedReviewItem[],
  pacePref: LessonPaceMode = 'auto'
): RetentionProfile {
  const recent = attempts.slice(-14);
  const outcomes = summarizeOutcomes(recent);
  const masteredCount = reviews.filter((r) => r.mastered).length;
  const effectiveRate =
    outcomes.total === 0
      ? 60
      : Math.round(((outcomes.correct + masteredCount * 0.5) / (outcomes.total + masteredCount * 0.5)) * 100);
  const rate = Math.max(0, Math.min(100, effectiveRate));

  let speed: RetentionProfile['speed'] = 'equilibrada';
  let autoMode: 'micro' | 'completa' = 'completa';
  let label = 'Ritmo equilibrado';
  let reason = 'Suas lições seguem o tamanho padrão em passos calmos e objetivos.';

  if (outcomes.total >= 3 && (rate < 55 || outcomes.idk >= Math.ceil(outcomes.total * 0.45))) {
    speed = 'reforco';
    autoMode = 'micro';
    label = 'Modo Micro (retenção guiada)';
    reason = 'Percebemos mais dúvidas ou “Não sei” recentemente. Preparamos lições mais curtas e completas para fixar melhor sem cansaço.';
  } else if (outcomes.total >= 4 && rate >= 78 && outcomes.idk <= 1) {
    speed = 'alta';
    autoMode = 'completa';
    label = 'Retenção elevada';
    reason = 'Você tem retido muito bem! Suas lições incluem contexto e perspectiva extra sem sobrecarregar.';
  }

  const lessonMode = pacePref === 'auto' ? autoMode : pacePref;
  return {
    speed,
    rate,
    lessonMode,
    label: pacePref === 'micro' ? 'Modo Micro (manual)' : pacePref === 'completa' ? 'Modo Completo (manual)' : label,
    reason:
      pacePref === 'micro'
        ? 'Você escolheu lições curtas e objetivas nas Configurações.'
        : pacePref === 'completa'
        ? 'Você escolheu lições completas nas Configurações.'
        : reason,
  };
}

/**
 * Algorithm-judged profile & rank evaluator.
 * Combines onboarding self-report, reading duration, diagnostic performance,
 * and ongoing mastery/fixation progress — transparently explaining the decision.
 */
export function judgeUserRank(params: {
  selfKnowledge: SelfKnowledgeLevel;
  readingDuration: ReadingDuration;
  strongerTestament: TestamentStrength;
  diagnosticAttempts: QuizAttempt[];
  allAttempts?: QuizAttempt[];
  xp?: number;
  completedUnits?: number;
  fixationTestsCompleted?: number;
}): {
  rank: number;
  title: string;
  badgeLabel: string;
  suggestedDepth: AcademicDepth;
  estimatedCategory: MinistryCategory;
  score: number;
  reason: string;
  calibrationNote: string;
} {
  const diag = summarizeOutcomes(params.diagnosticAttempts);
  const all = summarizeOutcomes(params.allAttempts ?? params.diagnosticAttempts);

  const knowledgeWeight: Record<SelfKnowledgeLevel, number> = {
    nenhum: 0,
    baixo: 5,
    moderado: 15,
    avancado: 30,
  };
  const durationWeight: Record<ReadingDuration, number> = {
    nunca_li: 0,
    menos_6m: 3,
    '6m_a_2a': 10,
    '2a_a_5a': 22,
    mais_5a: 35,
  };

  // Harder progression: XP & real sustained practice govern climbing ranks & sub-levels!
  const diagPoints =
    params.diagnosticAttempts.length > 0
      ? Math.round((diag.correct / Math.max(1, diag.total)) * 32) + Math.min(6, diag.idk)
      : 0;
  const xpTierBonus = Math.min(45, Math.floor((params.xp ?? 0) / 260));
  const ongoingPoints =
    xpTierBonus +
    Math.min(16, Math.floor((params.completedUnits ?? 0) * 0.8)) +
    Math.min(12, Math.floor((params.fixationTestsCompleted ?? 0) * 1.2));

  const rawScore = Math.round(
    knowledgeWeight[params.selfKnowledge] * 0.25 +
      durationWeight[params.readingDuration] * 0.25 +
      diagPoints +
      ongoingPoints
  );

  // Strict rank gating: onboarding diagnostic calibrates depth and starting score,
  // never skipping ahead beyond Novo Convertido without meeting mastery requirements.
  const xpInfo = getLevelInfo(params.xp ?? 0);
  const chosen = RANK_LADDER[0];
  const estimatedCategory: MinistryCategory = chosen.title;

  let suggestedDepth: AcademicDepth = 'Essencial';
  const diagPct = params.diagnosticAttempts.length > 0 ? Math.round((diag.correct / diag.total) * 100) : 0;
  if (params.selfKnowledge === 'avancado' && diagPct >= 75) suggestedDepth = 'Analítico';
  else if (diagPct >= 60 || params.selfKnowledge === 'moderado') suggestedDepth = 'Contextual';

  const isTotalBeginner =
    params.selfKnowledge === 'nenhum' ||
    params.readingDuration === 'nunca_li' ||
    params.strongerTestament === 'nenhum';

  let calibrationNote = isTotalBeginner
    ? 'Bem-vindo(a) ao seu primeiro contato com a Bíblia! Preparamos tudo do zero, em linguagem simples e passo a passo pelos Evangelhos.'
    : 'Cada passo conta: você inicia em Novo Convertido 5 e avança por leitura, prática e domínio real.';
  if (params.diagnosticAttempts.length >= 4) {
    if (params.selfKnowledge === 'avancado' && diagPct < 55) {
      calibrationNote =
        'Você declarou nível avançado, mas o algoritmo percebeu pontos para fortalecer com calma — juntos vamos consolidar sua base sem pular etapas.';
    } else if ((params.selfKnowledge === 'baixo' || params.selfKnowledge === 'nenhum') && diagPct >= 70) {
      calibrationNote =
        'Que alegria! Você foi modesto na avaliação e se saiu muito bem — sugerimos profundidade Contextual desde o começo.';
    } else if (diag.idk >= 3) {
      calibrationNote = isTotalBeginner
        ? 'Excelente começo! Começar do zero dizendo “Não sei” permite aprender com calma, sem pressa nem pressão.'
        : 'Admirável honestidade! Responder “Não sei” ajuda você a aprender de verdade, sem pressa e sem pressão.';
    }
  }

  const testLabel =
    params.strongerTestament === 'NT'
      ? 'mais base no Novo Testamento'
      : params.strongerTestament === 'AT'
      ? 'mais base no Antigo Testamento'
      : params.strongerTestament === 'nenhum'
      ? 'ponto de partida totalmente novo (começando do zero)'
      : 'base em descoberta nos dois testamentos';

  const reason = `Avaliado por ${all.total > 0 ? `${all.correct} acerto(s), ${all.wrong} erro(s) e ${all.idk} “Não sei”` : 'perfil inicial'} com ${testLabel}. Profundidade recomendada: ${suggestedDepth}.`;

  return {
    rank: chosen.rank,
    title: xpInfo.fullTitle,
    badgeLabel: chosen.badgeLabel,
    suggestedDepth,
    estimatedCategory,
    score: rawScore,
    reason,
    calibrationNote,
  };
}

const DIFF_ORDER: Difficulty[] = ['Fácil', 'Intermediário', 'Avançado', 'Especialista'];

export function getStartingDifficulty(selfKnowledge: SelfKnowledgeLevel, duration: ReadingDuration): Difficulty {
  if (selfKnowledge === 'nenhum' || duration === 'nunca_li') return 'Fácil';
  if (selfKnowledge === 'avancado' && (duration === '2a_a_5a' || duration === 'mais_5a')) return 'Avançado';
  if (selfKnowledge === 'avancado' || (selfKnowledge === 'moderado' && duration !== 'menos_6m')) return 'Intermediário';
  return 'Fácil';
}

function questionMatchesTestament(q: QuizQuestion, target: 'AT' | 'NT' | 'GERAL'): boolean {
  if (q.testament) return q.testament === target;
  const cat = q.category.toLowerCase();
  if (['evangelhos', 'novo testamento', 'atos', 'cartas paulinas', 'dons espirituais', 'teologia e dons'].includes(cat)) {
    return target === 'NT';
  }
  if (['antigo testamento', 'pentateuco', 'livros poéticos', 'personagens', 'história bíblica'].includes(cat)) {
    return target === 'AT';
  }
  return target === 'GERAL';
}

/**
 * Real-time Computerized Adaptive Testing (CAT) question selector.
 * Raises difficulty after correct answers, lowers/targets weak areas after wrong/"Não sei".
 */
export function pickNextAdaptiveQuestion(
  bank: QuizQuestion[],
  askedIds: string[],
  params: {
    targetDifficulty: Difficulty;
    strongerTestament: TestamentStrength;
    masteryFocus: MasteryFocus[];
    lastOutcome?: AnswerOutcome;
    lastCategory?: string;
    preferWeakerTestament?: boolean;
  }
): QuizQuestion | null {
  const remaining = bank.filter((q) => !askedIds.includes(q.id));
  if (remaining.length === 0) return null;

  let diffIdx = DIFF_ORDER.indexOf(params.targetDifficulty);
  if (params.lastOutcome === 'correct') diffIdx = Math.min(DIFF_ORDER.length - 1, diffIdx + 1);
  else if (params.lastOutcome === 'wrong' || params.lastOutcome === 'idk') diffIdx = Math.max(0, diffIdx - 1);

  const desiredDiff = DIFF_ORDER[diffIdx];
  const weaker: 'AT' | 'NT' = params.strongerTestament === 'NT' ? 'AT' : 'NT';

  const scored = remaining.map((q) => {
    let score = 0;
    const qDiffIdx = DIFF_ORDER.indexOf(q.difficulty);
    const diffGap = Math.abs(qDiffIdx - diffIdx);
    score += Math.max(0, 30 - diffGap * 12);

    if (q.difficulty === desiredDiff) score += 10;

    // Total beginners start gently in Gospels/NT before introducing AT breadth
    if (params.strongerTestament === 'nenhum') {
      if (q.difficulty === 'Fácil') score += 14;
      if (questionMatchesTestament(q, 'NT')) score += 10;
    } else if (params.preferWeakerTestament && questionMatchesTestament(q, weaker)) {
      score += 16;
    }
    if (params.masteryFocus.includes('evangelhos') && q.category === 'Evangelhos') score += 14;
    if (params.masteryFocus.includes('novo_testamento') && questionMatchesTestament(q, 'NT')) score += 10;
    if (params.masteryFocus.includes('antigo_testamento') && questionMatchesTestament(q, 'AT')) score += 10;
    if (params.masteryFocus.includes('interpretacao') && q.category === 'Interpretação Bíblica') score += 14;
    if (params.masteryFocus.includes('doutrina') && (q.category === 'Doutrinas Fundamentais' || q.category === 'Teologia e Dons')) score += 14;
    if (params.masteryFocus.includes('pregacao_dons') && (q.category === 'Dons Espirituais' || q.competency === 'comunicacao')) score += 14;

    // Slight variety: avoid repeating the exact same category right after a correct answer
    if (params.lastOutcome === 'correct' && params.lastCategory === q.category) score -= 8;
    // Slight reinforcement after idk/wrong in the same broader topic
    if ((params.lastOutcome === 'wrong' || params.lastOutcome === 'idk') && params.lastCategory === q.category) score += 6;

    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.q ?? remaining[0];
}

export function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(baseIso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function updateSpacedReviewList(
  existing: SpacedReviewItem[],
  params: {
    questionId: string;
    title: string;
    category: string;
    outcome: AnswerOutcome;
    nowIso: string;
    source?: QuizAttempt['source'];
  }
): SpacedReviewItem[] {
  const idx = existing.findIndex((r) => r.itemType === 'question' && r.refId === params.questionId);
  const current = idx >= 0 ? existing[idx] : null;

  if (params.outcome === 'correct') {
    if (!current) return existing;
    const wasIdk = Boolean(current.everIdk || current.reason === 'idk');
    const explicitCorrection = params.source === 'review' || params.source === 'fixation';
    const nextConsecutive = explicitCorrection
      ? Math.max(2, current.consecutiveCorrect + 1)
      : current.consecutiveCorrect + 1;
    const nextStage = explicitCorrection
      ? Math.max(2, Math.min(SPACED_INTERVAL_DAYS.length - 1, current.stageIndex + 1))
      : Math.min(SPACED_INTERVAL_DAYS.length - 1, current.stageIndex + 1);
    const mastered = (nextConsecutive >= 2 && nextStage >= 2) || (explicitCorrection && wasIdk);
    const updated: SpacedReviewItem = {
      ...current,
      stageIndex: nextStage,
      consecutiveCorrect: nextConsecutive,
      lastReviewedAt: params.nowIso,
      dueAt: addDaysIso(params.nowIso, SPACED_INTERVAL_DAYS[nextStage]),
      mastered,
      everIdk: wasIdk,
      learnedFromIdk: Boolean(current.learnedFromIdk || wasIdk),
    };
    const copy = [...existing];
    copy[idx] = updated;
    return copy;
  }

  const reason: SpacedReviewItem['reason'] = params.outcome === 'idk' ? 'idk' : 'wrong';
  const nextStage = params.outcome === 'idk' ? 0 : 1;
  const item: SpacedReviewItem = {
    id: current?.id ?? `rev-q-${params.questionId}`,
    itemType: 'question',
    refId: params.questionId,
    title: params.title,
    category: params.category,
    reason,
    stageIndex: nextStage,
    dueAt: addDaysIso(params.nowIso, SPACED_INTERVAL_DAYS[nextStage]),
    lastReviewedAt: params.nowIso,
    consecutiveCorrect: 0,
    mastered: false,
    everIdk: Boolean(current?.everIdk || params.outcome === 'idk'),
    learnedFromIdk: false,
  };

  if (idx >= 0) {
    const copy = [...existing];
    copy[idx] = item;
    return copy;
  }
  return [item, ...existing];
}

export function scheduleUnitReview(
  existing: SpacedReviewItem[],
  unit: BibleSchoolUnit,
  nowIso: string
): SpacedReviewItem[] {
  const id = `rev-u-${unit.id}`;
  if (existing.some((r) => r.id === id)) return existing;
  return [
    {
      id,
      itemType: 'unit',
      refId: unit.id,
      title: `${unit.reference} — ${unit.title}`,
      category: unit.category,
      reason: 'unit_completed',
      stageIndex: 1,
      dueAt: addDaysIso(nowIso, SPACED_INTERVAL_DAYS[1]),
      lastReviewedAt: nowIso,
      consecutiveCorrect: 0,
      mastered: false,
    },
    ...existing,
  ];
}

export function computeCompetencyScores(
  attempts: QuizAttempt[],
  completedUnitCount: number,
  sermonCount: number,
  simulationCount: number
): Record<CompetencyKey, { score: number; answered: number; idk: number; wrong: number; correct: number }> {
  const keys: CompetencyKey[] = ['compreensao', 'retencao', 'interpretacao', 'aplicacao', 'comunicacao'];
  const result = {} as Record<CompetencyKey, { score: number; answered: number; idk: number; wrong: number; correct: number }>;

  for (const key of keys) {
    const scoped = attempts.filter((a) => a.competency === key);
    const s = summarizeOutcomes(scoped);
    let bonus = 0;
    if (key === 'compreensao') bonus = Math.min(20, completedUnitCount * 5);
    if (key === 'comunicacao') bonus = Math.min(35, sermonCount * 15 + simulationCount * 15);
    if (key === 'aplicacao') bonus = Math.min(15, completedUnitCount * 4);
    const base = s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100);
    result[key] = {
      score: Math.min(100, s.total === 0 ? bonus : Math.round(base * 0.8 + bonus)),
      answered: s.correct + s.wrong,
      idk: s.idk,
      wrong: s.wrong,
      correct: s.correct,
    };
  }

  return result;
}

export interface WeakPointItem {
  category: string;
  correct: number;
  wrong: number;
  idk: number;
  total: number;
  masteryPercent: number;
  urgency: 'alta' | 'media' | 'estavel';
  suggestedUnitId?: string;
  suggestedChapterId: string;
  actionTip: string;
}

export function analyzeWeakPoints(state: TeolearnState, units: BibleSchoolUnit[]): WeakPointItem[] {
  const map = new Map<string, { correct: number; wrong: number; idk: number }>();

  for (const a of state.attempts) {
    const cur = map.get(a.category) ?? { correct: 0, wrong: 0, idk: 0 };
    if (a.outcome === 'correct') cur.correct += 1;
    else if (a.outcome === 'wrong') cur.wrong += 1;
    else cur.idk += 1;
    map.set(a.category, cur);
  }

  const chapterMap: Record<string, string> = {
    Evangelhos: 'jhn-4',
    'Novo Testamento': 'rom-8',
    'Antigo Testamento': 'gen-1',
    Pentateuco: 'gen-1',
    'Livros Poéticos': 'psa-23',
    Atos: 'act-2',
    'Cartas Paulinas': 'gal-3',
    'Dons Espirituais': '1co-12',
    'Teologia e Dons': '1co-12',
    'Doutrinas Fundamentais': 'eph-2',
    'Interpretação Bíblica': 'mat-5',
    'História Bíblica': 'act-2',
    Personagens: 'psa-23',
  };

  const items: WeakPointItem[] = [];
  for (const [category, s] of map.entries()) {
    const total = s.correct + s.wrong + s.idk;
    const masteryPercent = total === 0 ? 0 : Math.round((s.correct / total) * 100);
    const urgency: WeakPointItem['urgency'] =
      s.idk > 0 || masteryPercent < 50 ? 'alta' : masteryPercent < 75 ? 'media' : 'estavel';
    const matchUnit = units.find((u) => u.category === category);
    items.push({
      category,
      correct: s.correct,
      wrong: s.wrong,
      idk: s.idk,
      total,
      masteryPercent,
      urgency,
      suggestedUnitId: matchUnit?.id,
      suggestedChapterId: chapterMap[category] ?? 'jhn-4',
      actionTip:
        s.idk > 0
          ? `Você admitiu “Não sei” em ${s.idk} ${s.idk === 1 ? 'item' : 'itens'} — comece lendo o capítulo base e faça um Teste de Fixação.`
          : s.wrong > 0
          ? `Revise o contexto histórico e textual antes de tentar novamente.`
          : 'Bom domínio inicial! Mantenha com revisões espaçadas.',
    });
  }

  return items.sort((a, b) => {
    const rank = { alta: 0, media: 1, estavel: 2 };
    if (rank[a.urgency] !== rank[b.urgency]) return rank[a.urgency] - rank[b.urgency];
    return a.masteryPercent - b.masteryPercent;
  });
}

export interface AdaptiveTrackStep {
  id: string;
  label: string;
  module: 'biblia' | 'escola' | 'quizzes' | 'revisao' | 'laboratorio' | 'pregador' | 'dons';
  targetId?: string;
  done: boolean;
}

export interface AdaptiveTrack {
  id: string;
  title: string;
  subtitle: string;
  recommended: boolean;
  whyRecommended: string;
  focusTag: string;
  steps: AdaptiveTrackStep[];
}

export function buildAdaptiveTracks(state: TeolearnState, units: BibleSchoolUnit[]): AdaptiveTrack[] {
  const weak = analyzeWeakPoints(state, units).filter((w) => w.urgency !== 'estavel');
  const read = new Set(state.readChapterIds);
  const doneUnits = new Set(state.completedUnitIds);

  const tracks: AdaptiveTrack[] = [];

  // 1. Recommended Initial Track: Os 4 Evangelhos & Nova Aliança
  tracks.push({
    id: 'track-evangelhos',
    title: 'Os 4 Evangelhos: A Chave da Bíblia',
    subtitle: 'Recomendação inicial principal para todo estudante',
    recommended: true,
    whyRecommended: NT_GOSPELS_WHY,
    focusTag: 'Novo Testamento · Prioritária',
    steps: [
      { id: 'ev-1', label: 'Ler João 1 (O Verbo eterno)', module: 'biblia', targetId: 'jhn-1', done: read.has('jhn-1') },
      { id: 'ev-2', label: 'Ler João 4 (Adoração em espírito)', module: 'biblia', targetId: 'jhn-4', done: read.has('jhn-4') },
      { id: 'ev-3', label: 'Estudar João 4 na Escola Bíblica', module: 'escola', targetId: 'unit-jhn-4', done: doneUnits.has('unit-jhn-4') },
      { id: 'ev-4', label: 'Ler Mateus 5 (Jesus e a Lei)', module: 'biblia', targetId: 'mat-5', done: read.has('mat-5') },
      { id: 'ev-5', label: 'Ler Marcos 1 (Jesus em ação)', module: 'biblia', targetId: 'mrk-1', done: read.has('mrk-1') },
      { id: 'ev-6', label: 'Ler Lucas 15 (Graça ao perdido)', module: 'biblia', targetId: 'luk-15', done: read.has('luk-15') },
    ],
  });

  // 2. Dynamic Weak Points Recovery Track
  if (weak.length > 0) {
    tracks.push({
      id: 'track-pontos-fracos',
      title: 'Recuperação dos seus Pontos Fracos',
      subtitle: `Gerada automaticamente pelo algoritmo para ${weak.slice(0, 2).map((w) => w.category).join(' e ')}`,
      recommended: true,
      whyRecommended:
        'Prioriza exatamente as áreas onde você teve erros ou declarou “Não sei”, combinando leitura contextual e Teste de Fixação.',
      focusTag: 'Adaptativa · Pessoal',
      steps: weak.slice(0, 4).map((w, idx) => ({
        id: `wp-${idx}`,
        label: `Reforçar ${w.category} (${w.masteryPercent}% acerto)`,
        module: 'revisao',
        targetId: w.category,
        done: false,
      })),
    });
  }

  // 3. Novo Testamento Essencial
  tracks.push({
    id: 'track-nt',
    title: 'Fundamentos do Novo Testamento',
    subtitle: 'Da Igreja primitiva em Atos à prática nas cartas',
    recommended: true,
    whyRecommended:
      'Aprofunda o entendimento da Nova Aliança, da salvação pela graça e da ação do Espírito Santo na Igreja.',
    focusTag: 'Novo Testamento',
    steps: [
      { id: 'nt-1', label: 'Ler Atos 2 (Pentecostes)', module: 'biblia', targetId: 'act-2', done: read.has('act-2') },
      { id: 'nt-2', label: 'Estudar Atos 2 na Escola Bíblica', module: 'escola', targetId: 'unit-act-2', done: doneUnits.has('unit-act-2') },
      { id: 'nt-3', label: 'Ler Romanos 8 (Vida no Espírito)', module: 'biblia', targetId: 'rom-8', done: read.has('rom-8') },
      { id: 'nt-4', label: 'Ler Efésios 2 (Graça e fé)', module: 'biblia', targetId: 'eph-2', done: read.has('eph-2') },
      { id: 'nt-5', label: 'Ler 1 Coríntios 12–13 (Dons e amor)', module: 'biblia', targetId: '1co-12', done: read.has('1co-12') },
    ],
  });

  // 4. Antigo Testamento à Luz de Cristo
  tracks.push({
    id: 'track-at',
    title: 'Antigo Testamento à Luz de Cristo',
    subtitle: 'Entenda as raízes, promessas e profecias',
    recommended: false,
    whyRecommended:
      'Recomendada após conhecer os Evangelhos, para enxergar como Gênesis, Salmos e os Profetas apontam para Jesus.',
    focusTag: 'Antigo Testamento',
    steps: [
      { id: 'at-1', label: 'Ler Gênesis 1 (Criação)', module: 'biblia', targetId: 'gen-1', done: read.has('gen-1') },
      { id: 'at-2', label: 'Estudar Gênesis 1 na Escola', module: 'escola', targetId: 'unit-gen-1', done: doneUnits.has('unit-gen-1') },
      { id: 'at-3', label: 'Ler Gênesis 12 (Promessa a Abraão)', module: 'biblia', targetId: 'gen-12', done: read.has('gen-12') },
      { id: 'at-4', label: 'Ler Salmos 23 (O Bom Pastor)', module: 'biblia', targetId: 'psa-23', done: read.has('psa-23') },
      { id: 'at-5', label: 'Ler Isaías 53 (O Servo Sofredor)', module: 'biblia', targetId: 'isa-53', done: read.has('isa-53') },
    ],
  });

  // 5. Dons Espirituais e Ministério
  tracks.push({
    id: 'track-dons-pregacao',
    title: 'Dons Espirituais e Comunicação Bíblica',
    subtitle: 'Para quem deseja servir, ensinar ou pregar',
    recommended: false,
    whyRecommended: 'Une discernimento responsável dos dons, exposição bíblica e comunicação clara.',
    focusTag: 'Ministério',
    steps: [
      { id: 'dp-1', label: 'Estudar 1 Coríntios 12 na Escola', module: 'escola', targetId: 'unit-1co-12', done: doneUnits.has('unit-1co-12') },
      { id: 'dp-2', label: 'Explorar Escola dos Dons', module: 'dons', done: Object.keys(state.giftAssessmentAnswers).length > 0 },
      { id: 'dp-3', label: 'Investigar no Laboratório Bíblico', module: 'laboratorio', done: state.savedDiscoveries.length > 0 },
      { id: 'dp-4', label: 'Montar esboço no Construtor de Sermões', module: 'pregador', done: state.sermons.some((s) => !s.isSample) },
    ],
  });

  return tracks;
}

export function buildFixationTest(
  bank: QuizQuestion[],
  state: TeolearnState,
  targetCategory?: string,
  count = 4
): QuizQuestion[] {
  const priorityIds = new Set(
    state.reviews.filter((r) => !r.mastered && r.itemType === 'question').map((r) => r.refId)
  );
  const weakCats = new Set(
    state.attempts.filter((a) => a.outcome !== 'correct').map((a) => a.category)
  );

  const scored = bank.map((q) => {
    let score = 0;
    if (targetCategory && q.category === targetCategory) score += 50;
    if (priorityIds.has(q.id)) score += 35;
    if (weakCats.has(q.category)) score += 20;
    if (q.category === 'Evangelhos') score += 8;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.q);
}

/**
 * Returns ONLY the exact failed / "Não sei" question(s) targeted for correction,
 * never padding with extra unrelated questions from the full bank.
 */
export function buildTargetedReviewQuestions(
  bank: QuizQuestion[],
  state: TeolearnState,
  opts?: { questionId?: string; category?: string }
): QuizQuestion[] {
  if (opts?.questionId) {
    const exact = bank.find((q) => q.id === opts.questionId);
    return exact ? [exact] : [];
  }
  const pendingReviews = state.reviews.filter(
    (r) =>
      !r.mastered &&
      r.itemType === 'question' &&
      (!opts?.category || r.category === opts.category)
  );
  if (pendingReviews.length === 0) return [];
  const prioritized = [...pendingReviews].sort((a, b) => {
    if (a.reason === 'idk' && b.reason !== 'idk') return -1;
    if (a.reason !== 'idk' && b.reason === 'idk') return 1;
    return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  });
  const byId = new Map(bank.map((q) => [q.id, q]));
  return prioritized
    .map((r) => byId.get(r.refId))
    .filter((q): q is QuizQuestion => Boolean(q));
}

export interface DiagnosticAnalysis {
  summary: OutcomeSummary;
  initialLevel: string;
  strongAreas: string[];
  studyAreas: string[];
  idkAreas: string[];
  recommendedUnitId: string;
  recommendedTrack: string;
  rankJudgment: ReturnType<typeof judgeUserRank>;
}

export function analyzeDiagnostic(
  diagnosticAttempts: QuizAttempt[],
  category: MinistryCategory,
  profileInputs?: {
    selfKnowledge: SelfKnowledgeLevel;
    readingDuration: ReadingDuration;
    strongerTestament: TestamentStrength;
  }
): DiagnosticAnalysis {
  const summary = summarizeOutcomes(diagnosticAttempts);
  const byCat = new Map<string, { correct: number; wrong: number; idk: number }>();

  for (const a of diagnosticAttempts) {
    const cur = byCat.get(a.category) ?? { correct: 0, wrong: 0, idk: 0 };
    if (a.outcome === 'correct') cur.correct += 1;
    else if (a.outcome === 'wrong') cur.wrong += 1;
    else cur.idk += 1;
    byCat.set(a.category, cur);
  }

  const strongAreas: string[] = [];
  const studyAreas: string[] = [];
  const idkAreas: string[] = [];

  for (const [cat, stats] of byCat.entries()) {
    if (stats.idk > 0) idkAreas.push(cat);
    if (stats.correct > stats.wrong && stats.idk === 0) strongAreas.push(cat);
    else studyAreas.push(cat);
  }

  const rankJudgment = judgeUserRank({
    selfKnowledge: profileInputs?.selfKnowledge ?? 'baixo',
    readingDuration: profileInputs?.readingDuration ?? 'menos_6m',
    strongerTestament: profileInputs?.strongerTestament ?? 'equilibrado',
    diagnosticAttempts,
  });

  const initialLevel = rankJudgment.suggestedDepth;

  let recommendedUnitId = 'unit-jhn-4';
  if (studyAreas.includes('Antigo Testamento') || studyAreas.includes('Pentateuco')) {
    recommendedUnitId = 'unit-jhn-4'; // Ainda prioriza Evangelhos como base inicial
  } else if (studyAreas.includes('Atos')) {
    recommendedUnitId = 'unit-act-2';
  } else if (studyAreas.includes('Teologia e Dons') || studyAreas.includes('Dons Espirituais')) {
    recommendedUnitId = 'unit-1co-12';
  }

  const recommendedTrack =
    rankJudgment.rank >= 7
      ? 'Os 4 Evangelhos: A Chave da Bíblia'
      : category === 'Mestre' || category === 'Presbítero'
      ? 'Fundamentos do Novo Testamento e Exposições'
      : 'Os 4 Evangelhos e Novo Testamento';

  return {
    summary,
    initialLevel,
    strongAreas,
    studyAreas,
    idkAreas,
    recommendedUnitId,
    recommendedTrack,
    rankJudgment,
  };
}

export interface AdaptiveRecommendation {
  id: string;
  priority: 'alta' | 'media' | 'normal';
  reason: string;
  title: string;
  module: 'biblia' | 'escola' | 'quizzes' | 'revisao' | 'laboratorio' | 'pregador' | 'dons';
  targetId?: string;
}

export function getAdaptiveRecommendations(
  state: TeolearnState,
  units: BibleSchoolUnit[],
  questions: QuizQuestion[]
): AdaptiveRecommendation[] {
  const recs: AdaptiveRecommendation[] = [];

  const idkReviews = state.reviews.filter((r) => !r.mastered && r.reason === 'idk');
  if (idkReviews.length > 0) {
    recs.push({
      id: 'rec-idk',
      priority: 'alta',
      reason: `Você declarou “Não sei” em ${idkReviews.length} ${idkReviews.length === 1 ? 'questão' : 'questões'}. Um Teste de Fixação transforma dúvida em domínio.`,
      title: `Reforçar ${idkReviews.length} ponto(s) marcados como “Não sei”`,
      module: 'revisao',
      targetId: 'idk',
    });
  }

  const wrongReviews = state.reviews.filter((r) => !r.mastered && r.reason === 'wrong');
  if (wrongReviews.length > 0) {
    recs.push({
      id: 'rec-wrong',
      priority: 'alta',
      reason: `${wrongReviews.length} ${wrongReviews.length === 1 ? 'erro recente' : 'erros recentes'} prontos para revisão contextual guiada.`,
      title: 'Praticar Teste de Fixação dos erros',
      module: 'revisao',
      targetId: 'wrong',
    });
  }

  if (state.readChapterIds.length === 0 || !state.readChapterIds.includes('jhn-4')) {
    recs.push({
      id: 'rec-read-jhn4',
      priority: 'media',
      reason: 'Recomendação inicial: comece pelos Evangelhos para entender Jesus como chave de toda a Bíblia.',
      title: 'Ler João 4 na Bíblia completa (NVI / ARC / +19 traduções)',
      module: 'biblia',
      targetId: 'jhn-4',
    });
  }

  const nextUnit = units.find(
    (u) =>
      !state.completedUnitIds.includes(u.id) &&
      (u.prerequisites ?? []).every((pre) => state.completedUnitIds.includes(pre))
  );
  if (nextUnit) {
    recs.push({
      id: `rec-unit-${nextUnit.id}`,
      priority: 'media',
      reason: `Estudo guiado em 13 passos (${nextUnit.durationMin} min) com profundidade ${state.profile.preferredDepth}.`,
      title: `Escola Bíblica: ${nextUnit.reference} — ${nextUnit.title}`,
      module: 'escola',
      targetId: nextUnit.id,
    });
  }

  if (state.attempts.length === 0) {
    recs.push({
      id: 'rec-first-quiz',
      priority: 'normal',
      reason: 'O algoritmo adapta a dificuldade em tempo real e oferece “Não sei” em toda questão.',
      title: 'Iniciar um Desafio Adaptativo',
      module: 'quizzes',
    });
  }

  if (state.savedDiscoveries.length === 0 && recs.length < 4) {
    recs.push({
      id: 'rec-lab',
      priority: 'normal',
      reason: 'Investigue João 4:7 além da leitura superficial em 7 camadas.',
      title: 'Explorar o Laboratório Bíblico',
      module: 'laboratorio',
      targetId: 'lab-jhn-4-7',
    });
  }

  if (recs.length === 0 && questions.length > 0) {
    recs.push({
      id: 'rec-quiz-general',
      priority: 'normal',
      reason: 'Mantenha a retenção ativa com desafios curtos e testes de fixação.',
      title: 'Praticar Desafio Adaptativo do Novo Testamento',
      module: 'quizzes',
    });
  }

  return recs.slice(0, 4);
}

export function evaluateAchievements(state: TeolearnState, readChapterTestaments: Record<string, 'AT' | 'NT'>): string[] {
  return evaluateAllAchievementIds(state, readChapterTestaments);
}

export type PedagogicalDomainKey =
  | 'conhecimento'
  | 'compreensao'
  | 'interpretacao'
  | 'relacao'
  | 'aplicacao'
  | 'retencao';

export interface DomainMasteryItem {
  key: PedagogicalDomainKey;
  label: string;
  score: number; // 0..100
  evidenceLabel: string;
  status: 'solido' | 'em_evolucao' | 'prioridade';
}

export interface AdaptiveLearningRecommendation {
  id: string;
  kind: 'reforco' | 'revisao' | 'aprofundamento' | 'equilibrio';
  title: string;
  reason: string;
  targetModule: 'escola_at' | 'escola_nt' | 'quizzes' | 'revisao' | 'laboratorio' | 'termos' | 'teologia';
  priority: number;
}

/**
 * Evaluates mastery across the 6 pedagogical domains of Tevok 0.3.0.
 * Never penalizes "Não sei" honesty — treats confirmed reviews as recovery evidence.
 */
export function evaluateDomainMastery(state: TeolearnState): DomainMasteryItem[] {
  const outcomes = summarizeOutcomes(state.attempts);
  const otDone = state.completedUnitIds.filter((id) => id.startsWith('ot-')).length;
  const ntDone = state.completedUnitIds.filter((id) => id.startsWith('nt-')).length;
  const readCount = state.readChapterIds.length;
  const termsCount = (state.masteredTermIds ?? []).length;
  const charsCount = (state.studiedCharacterIds ?? []).length;
  const atlasCount = (state.atlasVisitedPlaceIds ?? []).length;
  const perspectivesCount = (state.exploredPerspectiveIds ?? []).length;
  const practicedCount =
    (state.prayedPrayerIds ?? []).length +
    (state.proverbsCompletedDays ?? []).length +
    (state.bibliomancyAppliedIds ?? []).length +
    state.sermons.filter((s) => !s.isSample).length;
  const masteredReviews = state.reviews.filter((r) => r.mastered).length;
  const pendingReviews = state.reviews.filter((r) => !r.mastered).length;
  const learnedIdk = (state.learnedIdkQuestionIds ?? []).length;

  const scoreFor = (val: number) => Math.max(0, Math.min(100, Math.round(val)));
  const statusFor = (score: number): DomainMasteryItem['status'] =>
    score >= 70 ? 'solido' : score >= 35 ? 'em_evolucao' : 'prioridade';

  const conhecimento = scoreFor(Math.min(100, readCount * 2 + (otDone + ntDone) * 1.5));
  const compreensao = scoreFor(outcomes.total > 0 ? outcomes.accuracyPercent * 0.7 + Math.min(30, ntDone + otDone) : (otDone + ntDone) * 2);
  const interpretacao = scoreFor(Math.min(100, termsCount * 4 + perspectivesCount * 5 + (state.savedDiscoveries?.length ?? 0) * 6));
  const relacao = scoreFor(Math.min(100, charsCount * 2.5 + atlasCount * 2 + (state.studiedBookIds?.length ?? 0) * 4));
  const aplicacao = scoreFor(Math.min(100, practicedCount * 6 + state.classSimulations.length * 10));
  const retencaoRaw =
    masteredReviews + pendingReviews > 0
      ? (masteredReviews / Math.max(1, masteredReviews + pendingReviews)) * 75 + Math.min(25, learnedIdk * 5)
      : state.streakDays > 1
      ? Math.min(45, state.streakDays * 6)
      : 0;
  const retencao = scoreFor(retencaoRaw);

  return [
    {
      key: 'conhecimento',
      label: 'Conhecimento',
      score: conhecimento,
      evidenceLabel: `${readCount} cap. · ${otDone} AT · ${ntDone} NT`,
      status: statusFor(conhecimento),
    },
    {
      key: 'compreensao',
      label: 'Compreensão',
      score: compreensao,
      evidenceLabel: `${outcomes.correct} acertos · ${outcomes.accuracyPercent}% precisão`,
      status: statusFor(compreensao),
    },
    {
      key: 'interpretacao',
      label: 'Interpretação',
      score: interpretacao,
      evidenceLabel: `${termsCount} termos · ${perspectivesCount} perspectivas`,
      status: statusFor(interpretacao),
    },
    {
      key: 'relacao',
      label: 'Relação Canônica',
      score: relacao,
      evidenceLabel: `${charsCount} personagens · ${atlasCount} locais`,
      status: statusFor(relacao),
    },
    {
      key: 'aplicacao',
      label: 'Aplicação Prática',
      score: aplicacao,
      evidenceLabel: `${practicedCount} práticas registradas`,
      status: statusFor(aplicacao),
    },
    {
      key: 'retencao',
      label: 'Retenção Ativa',
      score: retencao,
      evidenceLabel: `${masteredReviews} fixadas · ${pendingReviews} pendentes`,
      status: statusFor(retencao),
    },
  ];
}

/**
 * Contextual recommendation engine detecting forgotten content, AT/NT imbalance,
 * and deciding between reinforcement vs. deepening.
 */
export function buildAdaptiveRecommendations(
  state: TeolearnState,
  nowMs = Date.now(),
): AdaptiveLearningRecommendation[] {
  const recs: AdaptiveLearningRecommendation[] = [];
  const dueReviews = state.reviews.filter((r) => {
    if (r.mastered) return false;
    const dueMs = Date.parse(r.dueAt);
    return Number.isFinite(dueMs) && dueMs <= nowMs;
  });

  if (dueReviews.length > 0) {
    recs.push({
      id: 'due-spaced-reviews',
      kind: 'revisao',
      priority: 1,
      title: `Revisar ${dueReviews.length} item(ns) com risco de esquecimento`,
      reason: 'A janela de revisão espaçada expirou; uma sessão curta restaura a memória de longo prazo.',
      targetModule: 'revisao',
    });
  }

  const otDone = state.completedUnitIds.filter((id) => id.startsWith('ot-')).length;
  const ntDone = state.completedUnitIds.filter((id) => id.startsWith('nt-')).length;
  if (ntDone >= otDone + 4) {
    recs.push({
      id: 'balance-ot',
      kind: 'equilibrio',
      priority: 2,
      title: 'Equilibrar sua trilha com o Antigo Testamento',
      reason: `Você concluiu ${ntDone} lições no NT e ${otDone} no AT. Aprofundar o AT ilumina profecias e alianças.`,
      targetModule: 'escola_at',
    });
  } else if (otDone >= ntDone + 4) {
    recs.push({
      id: 'balance-nt',
      kind: 'equilibrio',
      priority: 2,
      title: 'Conectar o AT ao Novo Testamento',
      reason: `Você concluiu ${otDone} estudos no AT e ${ntDone} no NT. Veja o cumprimento em Cristo na Escola NT.`,
      targetModule: 'escola_nt',
    });
  }

  const domains = evaluateDomainMastery(state);
  const weakDomain = [...domains].sort((a, b) => a.score - b.score)[0];
  if (weakDomain && weakDomain.score < 35) {
    recs.push({
      id: `reinforce-${weakDomain.key}`,
      kind: 'reforco',
      priority: 3,
      title: `Fortalecer domínio: ${weakDomain.label}`,
      reason: `Pontuação atual em ${weakDomain.score}% (${weakDomain.evidenceLabel}). Foque em sessões curtas e consistentes.`,
      targetModule:
        weakDomain.key === 'interpretacao'
          ? 'termos'
          : weakDomain.key === 'relacao'
          ? 'laboratorio'
          : weakDomain.key === 'retencao'
          ? 'revisao'
          : 'quizzes',
    });
  } else {
    recs.push({
      id: 'deepen-theology',
      kind: 'aprofundamento',
      priority: 4,
      title: 'Aprofundar com Perspectivas Comparadas',
      reason: 'Sua base está crescendo bem; compare interpretações bíblicas e doutrinárias no módulo de Perspectivas.',
      targetModule: 'teologia',
    });
  }

  return recs.sort((a, b) => a.priority - b.priority).slice(0, 4);
}


