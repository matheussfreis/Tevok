import { MainTab, ModuleId, TeolearnState } from '../types/teolearn';
import { summarizeOutcomes } from '../engine/adaptiveEngine';

export interface RankGateNavigationTarget {
  /** Primary tab to activate */
  tab?: MainTab;
  /** Optional school/secondary module to open directly */
  moduleId?: ModuleId;
  /** Concise Portuguese label shown on the interactive shortcut */
  actionLabel: string;
}

export interface AccuracyEvolutionSummary {
  /** Whether there is enough real answered history to compute an evolution comparison */
  hasEnoughHistory: boolean;
  /** Minimum answered attempts needed to show a meaningful trend */
  minRequiredAnswers: number;
  /** Current count of real answered (non-IDK) attempts */
  answeredCount: number;
  /** Accuracy percentage on the earlier half of answered attempts */
  earlyAccuracy: number | null;
  /** Accuracy percentage on the most recent half of answered attempts */
  recentAccuracy: number | null;
  /** Percentage point difference (recent - early) */
  deltaPercent: number | null;
  /** Chronological slices (up to 4) for visual history bars when available */
  buckets: Array<{ label: string; accuracy: number; total: number }>;
}

export interface RealProfileStats {
  /** Total distinct calendar dates with recorded study activity */
  accumulatedStudyDays: number;
  /** Current active consecutive study streak */
  currentStreakDays: number;
  /** Highest recorded streak (at least equal to currentStreakDays) */
  bestStreakDays: number;
  /** Total XP accumulated */
  totalXp: number;
  /** Total distinct Bible chapters marked as read */
  chaptersRead: number;
  /** Total distinct Bible books explored (union of studiedBookIds + books from read chapters) */
  booksExplored: number;
  /** Total completed study units/lessons */
  lessonsCompleted: number;
  /** Total completed daily/weekly missions */
  missionsCompleted: number;
  /** Total completed fixation tests & challenges */
  challengesCompleted: number;
  /** Total unlocked achievements */
  achievementsUnlocked: number;
  /** Quiz performance metrics (never conflating "Não sei" with wrong answers) */
  quiz: {
    totalAttempts: number;
    correct: number;
    wrong: number;
    idk: number;
    answered: number;
    accuracyPercent: number;
  };
  /** Verified accuracy evolution based strictly on persisted chronological attempts */
  accuracyEvolution: AccuracyEvolutionSummary;
  /** Recent real XP history entries (excluding empty zero-XP placeholder unless only item) */
  activeXpHistory: Array<{ date: string; xp: number; label: string }>;
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function addValidDate(target: Set<string>, raw?: string | null): void {
  if (!raw || typeof raw !== 'string') return;
  const candidate = raw.slice(0, 10);
  if (ISO_DATE_PATTERN.test(candidate)) {
    target.add(candidate);
  }
}

/**
 * Computes the count of distinct calendar days on which the user actually interacted
 * or studied, using only persisted state fields (never fabricated values).
 */
export function computeAccumulatedStudyDays(
  state: Pick<
    Partial<TeolearnState>,
    | 'activeStudyDates'
    | 'xpHistory'
    | 'attempts'
    | 'readingHistory'
    | 'dailyReadingDone'
    | 'proverbsCompletedDates'
    | 'dailyPsalmPrayedDates'
    | 'profile'
    | 'xp'
    | 'minutesStudiedToday'
    | 'readChapterIds'
    | 'lastActiveDate'
    | 'streakDays'
  >,
): number {
  const dates = new Set<string>();

  for (const d of state.activeStudyDates ?? []) {
    addValidDate(dates, d);
  }
  for (const entry of state.xpHistory ?? []) {
    if (entry.xp > 0) {
      addValidDate(dates, entry.date);
    }
  }
  for (const attempt of state.attempts ?? []) {
    addValidDate(dates, attempt.timestamp);
  }
  for (const item of state.readingHistory ?? []) {
    addValidDate(dates, item.visitedAt);
  }
  for (const [dateStr, items] of Object.entries(state.dailyReadingDone ?? {})) {
    if (Array.isArray(items) && items.length > 0) {
      addValidDate(dates, dateStr);
    }
  }
  for (const d of state.proverbsCompletedDates ?? []) {
    addValidDate(dates, d);
  }
  for (const d of state.dailyPsalmPrayedDates ?? []) {
    addValidDate(dates, d);
  }

  // Include lastActiveDate when the user has completed onboarding or started studying
  if (
    state.profile?.onboardingComplete ||
    (state.xp ?? 0) > 0 ||
    (state.minutesStudiedToday ?? 0) > 0 ||
    (state.readChapterIds?.length ?? 0) > 0 ||
    (state.attempts?.length ?? 0) > 0
  ) {
    addValidDate(dates, state.lastActiveDate);
  }

  const streak = state.streakDays ?? 0;
  return Math.max(dates.size, streak > 0 && dates.size > 0 ? streak : dates.size);
}

/**
 * Computes distinct books explored from both studiedBookIds and readChapterIds
 * (e.g. 'jhn-4' -> 'jhn').
 */
export function computeBooksExplored(state: TeolearnState): number {
  const bookKeys = new Set<string>();
  for (const id of state.studiedBookIds ?? []) {
    if (id) bookKeys.add(id.toLowerCase());
  }
  for (const chId of state.readChapterIds ?? []) {
    const prefix = chId.split('-')[0];
    if (prefix) bookKeys.add(prefix.toLowerCase());
  }
  return bookKeys.size;
}

/**
 * Computes real accuracy evolution from persisted quiz attempts.
 * Only reports a trend when there are at least 6 answered (non-"Não sei") attempts.
 * Never fabricates historical points.
 */
export function computeAccuracyEvolution(state: TeolearnState): AccuracyEvolutionSummary {
  const minRequiredAnswers = 6;
  const answeredAttempts = [...(state.attempts ?? [])]
    .filter((a) => a.outcome === 'correct' || a.outcome === 'wrong')
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const answeredCount = answeredAttempts.length;
  if (answeredCount < minRequiredAnswers) {
    return {
      hasEnoughHistory: false,
      minRequiredAnswers,
      answeredCount,
      earlyAccuracy: null,
      recentAccuracy: null,
      deltaPercent: null,
      buckets: [],
    };
  }

  const midpoint = Math.floor(answeredCount / 2);
  const earlySlice = answeredAttempts.slice(0, midpoint);
  const recentSlice = answeredAttempts.slice(midpoint);

  const calcPct = (list: typeof answeredAttempts) =>
    Math.round((list.filter((a) => a.outcome === 'correct').length / Math.max(1, list.length)) * 100);

  const earlyAccuracy = calcPct(earlySlice);
  const recentAccuracy = calcPct(recentSlice);

  const bucketCount = answeredCount >= 12 ? 4 : 2;
  const buckets: Array<{ label: string; accuracy: number; total: number }> = [];
  for (let i = 0; i < bucketCount; i++) {
    const start = Math.floor((i * answeredCount) / bucketCount);
    const end = i === bucketCount - 1 ? answeredCount : Math.floor(((i + 1) * answeredCount) / bucketCount);
    const slice = answeredAttempts.slice(start, end);
    if (slice.length > 0) {
      buckets.push({
        label: bucketCount === 2 ? (i === 0 ? 'Início' : 'Recente') : `Fase ${i + 1}`,
        accuracy: calcPct(slice),
        total: slice.length,
      });
    }
  }

  return {
    hasEnoughHistory: true,
    minRequiredAnswers,
    answeredCount,
    earlyAccuracy,
    recentAccuracy,
    deltaPercent: recentAccuracy - earlyAccuracy,
    buckets,
  };
}

/**
 * Aggregates exclusively real, verifiable profile statistics from persisted state.
 */
export function buildRealProfileStats(state: TeolearnState): RealProfileStats {
  const outcomes = summarizeOutcomes(state.attempts ?? []);
  const accumulatedStudyDays = computeAccumulatedStudyDays(state);
  const currentStreakDays = Math.max(0, state.streakDays ?? 0);
  const bestStreakDays = Math.max(currentStreakDays, state.bestStreakDays ?? 0);
  const booksExplored = computeBooksExplored(state);
  const lessonsCompleted = (state.completedUnitIds ?? []).length;
  const missionsCompleted = (state.completedMissionIds ?? []).length;
  const challengesCompleted =
    (state.fixationTestsCompleted ?? 0) +
    (state.preachingQuizzesCompleted ?? 0) +
    (state.oratoryQuizzesCompleted ?? 0) +
    (state.giftsQuizzesCompleted ?? 0) +
    (state.oratoryDrillsCompleted ?? 0);

  const activeXpHistory = (state.xpHistory ?? []).filter((item) => item.xp > 0);

  return {
    accumulatedStudyDays,
    currentStreakDays,
    bestStreakDays,
    totalXp: Math.max(0, state.xp ?? 0),
    chaptersRead: (state.readChapterIds ?? []).length,
    booksExplored,
    lessonsCompleted,
    missionsCompleted,
    challengesCompleted,
    achievementsUnlocked: (state.unlockedAchievementIds ?? []).length,
    quiz: {
      totalAttempts: outcomes.total,
      correct: outcomes.correct,
      wrong: outcomes.wrong,
      idk: outcomes.idk,
      answered: outcomes.correct + outcomes.wrong,
      accuracyPercent: outcomes.accuracyPercent,
    },
    accuracyEvolution: computeAccuracyEvolution(state),
    activeXpHistory,
  };
}

/**
 * Maps every rank requirement gate key in `adaptiveEngine.ts` to a real,
 * working navigation destination inside the application.
 */
export function getRankGateNavigationTarget(gateKey: string): RankGateNavigationTarget {
  switch (gateKey) {
    case 'xp':
      return { tab: 'desafios', actionLabel: 'Ganhar XP em desafios' };
    case 'chapters':
      return { tab: 'biblia', actionLabel: 'Ler na Bíblia' };
    case 'ntLessons':
      return { moduleId: 'escola', actionLabel: 'Abrir Escola Bíblica' };
    case 'quizzes':
      return { tab: 'desafios', actionLabel: 'Praticar quizzes' };
    case 'accuracy':
      return { moduleId: 'revisao', actionLabel: 'Reforçar na Revisão' };
    case 'terms':
      return { moduleId: 'termos', actionLabel: 'Estudar Termos' };
    case 'chars':
      return { moduleId: 'personagens', actionLabel: 'Ver Personagens' };
    case 'books':
      return { moduleId: 'livros', actionLabel: 'Mapear Livros' };
    case 'perspectives':
      return { moduleId: 'teologia', actionLabel: 'Explorar Teologia' };
    case 'ministry':
      return { moduleId: 'pregador', actionLabel: 'Abrir Pregador' };
    case 'atlas':
      return { moduleId: 'atlas', actionLabel: 'Explorar Atlas' };
    case 'devotional':
      return { moduleId: 'oracao', actionLabel: 'Ir para Orações' };
    default:
      return { tab: 'aprender', actionLabel: 'Ir para Aprender' };
  }
}
