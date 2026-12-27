import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { ATLAS_LOCATIONS } from '../data/atlasData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { BOOKS_INFO } from '../data/booksData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { NT_MISSIONS } from '../data/ntMissionsData';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import { AnswerOutcome, TeolearnState } from '../types/teolearn';
import { getDailyReadingPlan } from './dailyReadingPlan';

export interface AppProgressSummary {
  ntCompleted: number;
  ntTotal: number;
  ntPercent: number;
  prayersCompleted: number;
  prayersTotal: number;
  prayersPercent: number;
  proverbsCompleted: number;
  proverbsTotal: number;
  chaptersRead: number;
  missionsCompleted: number;
  missionsTotal: number;
  booksStudied: number;
  booksTotal: number;
  charactersStudied: number;
  charactersTotal: number;
  atlasVisited: number;
  atlasTotal: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  dailyCompleted: number;
  dailyTotal: number;
  bibliomancySavedCount: number;
  bibliomancyAppliedCount: number;
}

/**
 * Single source of truth for cross-app completion metrics.
 * Guarantees Dashboard, SchoolHub, Profile, Notifications and Modules
 * never diverge or rely on stale hardcoded totals.
 */
export function buildAppProgressSummary(state: TeolearnState, dateStr?: string): AppProgressSummary {
  const ntIds = new Set(NT_CURRICULUM.map((l) => l.id));
  const ntCompleted = state.completedUnitIds.filter((id) => ntIds.has(id)).length;
  const ntTotal = NT_CURRICULUM.length;
  const prayersCompleted = (state.prayedPrayerIds ?? []).length;
  const prayersTotal = PRAYERS_LIBRARY.length;
  const proverbsCompleted = (state.proverbsCompletedDays ?? []).length;
  const missionsCompleted = (state.completedMissionIds ?? []).length;
  const missionsTotal = NT_MISSIONS.length;
  const booksStudied = (state.studiedBookIds ?? []).length;
  const booksTotal = BOOKS_INFO.length;
  const charactersStudied = (state.studiedCharacterIds ?? []).length;
  const charactersTotal = BIBLICAL_CHARACTERS.length;
  const atlasVisited = (state.atlasVisitedPlaceIds ?? []).length;
  const atlasTotal = ATLAS_LOCATIONS.length;
  const achievementsUnlocked = (state.unlockedAchievementIds ?? []).length;
  const achievementsTotal = ALL_ACHIEVEMENTS.length;
  const daily = dateStr ? getDailyReadingPlan(state, dateStr) : null;

  return {
    ntCompleted,
    ntTotal,
    ntPercent: ntTotal === 0 ? 0 : Math.round((ntCompleted / ntTotal) * 100),
    prayersCompleted,
    prayersTotal,
    prayersPercent: prayersTotal === 0 ? 0 : Math.round((prayersCompleted / prayersTotal) * 100),
    proverbsCompleted,
    proverbsTotal: 31,
    chaptersRead: state.readChapterIds.length,
    missionsCompleted,
    missionsTotal,
    booksStudied,
    booksTotal,
    charactersStudied,
    charactersTotal,
    atlasVisited,
    atlasTotal,
    achievementsUnlocked,
    achievementsTotal,
    dailyCompleted: daily?.completedCount ?? 0,
    dailyTotal: daily?.totalCount ?? 5,
    bibliomancySavedCount: (state.bibliomancySavedIds ?? []).length,
    bibliomancyAppliedCount: (state.bibliomancyAppliedIds ?? []).length,
  };
}

/**
 * Verifies that every single verse (1..totalVerses) of a chapter has been visited.
 * Partial reading or simply opening a chapter never passes this check.
 */
export function isFullChapterRead(
  visitedVerses: readonly number[] | undefined,
  totalVerses: number
): boolean {
  if (!Number.isInteger(totalVerses) || totalVerses <= 0) return false;
  if (!visitedVerses || visitedVerses.length < totalVerses) return false;
  const valid = new Set<number>();
  for (const n of visitedVerses) {
    if (Number.isInteger(n) && n >= 1 && n <= totalVerses) {
      valid.add(n);
    }
  }
  return valid.size >= totalVerses;
}

/**
 * Pure helper computing all cross-module side effects when a Bible chapter is marked read.
 * Keeps Daily Reading Plan, Proverbs module, and Bible reader perfectly synchronized.
 * Strictly decoupled from Daily Psalm prayer completion.
 */
export function applyChapterReadSync(
  prev: TeolearnState,
  chapterId: string,
  today: string,
  options?: { visitedVerses?: readonly number[]; totalVerses?: number }
): {
  alreadyRead: boolean;
  xpGain: number;
  readChapterIds: string[];
  dailyAssignedChapters: NonNullable<TeolearnState['dailyAssignedChapters']>;
  dailyReadingDone: NonNullable<TeolearnState['dailyReadingDone']>;
  proverbsCompletedDays: number[];
  proverbsCompletedDates: string[];
  didUpdateAny: boolean;
} {
  // Guard against partial reading when chapter verse count is supplied
  if (
    typeof options?.totalVerses === 'number' &&
    !isFullChapterRead(options.visitedVerses, options.totalVerses)
  ) {
    return {
      alreadyRead: prev.readChapterIds.includes(chapterId),
      xpGain: 0,
      readChapterIds: prev.readChapterIds,
      dailyAssignedChapters: prev.dailyAssignedChapters ?? {},
      dailyReadingDone: prev.dailyReadingDone ?? {},
      proverbsCompletedDays: prev.proverbsCompletedDays ?? [],
      proverbsCompletedDates: prev.proverbsCompletedDates ?? [],
      didUpdateAny: false,
    };
  }

  const plan = getDailyReadingPlan(prev, today);
  const ntItem = plan.items.find((i) => i.kind === 'nt');
  const psalmItem = plan.items.find((i) => i.kind === 'psalm');
  const proverbItem = plan.items.find((i) => i.kind === 'proverb');
  const existingPin = prev.dailyAssignedChapters?.[today];
  const pinnedNtId = existingPin?.ntChapterId ?? ntItem?.chapterId ?? 'mat-1';
  const pinnedPsalmNum =
    existingPin?.psalmNum ??
    (psalmItem ? Number(psalmItem.chapterId.replace('psa-', '')) || 1 : 1);
  const dailyPsalmChapterId = `psa-${pinnedPsalmNum}`;

  const prevDaily = prev.dailyReadingDone?.[today] ?? [];
  const nextDaily = [...prevDaily];
  let completedDailyPsalmNow = false;
  if (chapterId === pinnedNtId && !nextDaily.includes(`nt-${chapterId}`)) {
    nextDaily.push(`nt-${chapterId}`);
  }
  if (chapterId === dailyPsalmChapterId && !nextDaily.includes(`psalm-${chapterId}`)) {
    nextDaily.push(`psalm-${chapterId}`);
    completedDailyPsalmNow = true;
  }

  let proverbsDays = prev.proverbsCompletedDays ?? [];
  let proverbsDates = prev.proverbsCompletedDates ?? [];
  let proverbChanged = false;
  if (chapterId.startsWith('pro-')) {
    const dayNum = Number(chapterId.slice(4));
    if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 31) {
      if (!proverbsDays.includes(dayNum)) {
        proverbsDays = [...proverbsDays, dayNum];
        proverbChanged = true;
      }
      if (proverbItem && chapterId === proverbItem.chapterId) {
        if (!proverbsDates.includes(today)) {
          proverbsDates = [...proverbsDates, today];
          proverbChanged = true;
        }
        if (!nextDaily.includes(`proverb-${chapterId}`)) {
          nextDaily.push(`proverb-${chapterId}`);
        }
      }
    }
  }

  const alreadyRead = prev.readChapterIds.includes(chapterId);
  const nextRead = alreadyRead ? prev.readChapterIds : [...prev.readChapterIds, chapterId];
  const dailyChanged = nextDaily.length !== prevDaily.length;
  const didUpdateAny = !alreadyRead || dailyChanged || !existingPin || proverbChanged;

  // Award +10 XP once when first reading a chapter OR once per daily cycle when completing today's Daily Psalm reading
  const xpGain = !alreadyRead || completedDailyPsalmNow ? 10 : 0;

  return {
    alreadyRead,
    xpGain,
    readChapterIds: nextRead,
    dailyAssignedChapters: {
      ...(prev.dailyAssignedChapters ?? {}),
      [today]: { ntChapterId: pinnedNtId, psalmNum: pinnedPsalmNum },
    },
    dailyReadingDone: {
      ...(prev.dailyReadingDone ?? {}),
      [today]: nextDaily,
    },
    proverbsCompletedDays: proverbsDays,
    proverbsCompletedDates: proverbsDates,
    didUpdateAny,
  };
}

/**
 * Pure helper computing all side effects when the user concludes the Daily Psalm PRAYER.
 * CRITICAL: Strictly decoupled from full Psalm chapter reading — NEVER writes `psalm-${chapterId}`
 * or touches `readChapterIds`. Idempotent per local day (zero duplicate XP or duplicate entries).
 */
export function applyDailyPsalmPrayerSync(
  prev: TeolearnState,
  psalmNumber: number,
  chapterId: string,
  today: string
): {
  didUpdate: boolean;
  xpGain: number;
  dailyPsalmPrayedDates: string[];
  dailyAssignedChapters: NonNullable<TeolearnState['dailyAssignedChapters']>;
  dailyReadingDone: NonNullable<TeolearnState['dailyReadingDone']>;
} {
  const dates = prev.dailyPsalmPrayedDates ?? [];
  const prevDaily = prev.dailyReadingDone?.[today] ?? [];
  const prayerKey = `psalm-prayer-${chapterId}`;
  const alreadyPrayedToday = dates.includes(today) || prevDaily.includes(prayerKey);

  if (alreadyPrayedToday) {
    return {
      didUpdate: false,
      xpGain: 0,
      dailyPsalmPrayedDates: dates,
      dailyAssignedChapters: prev.dailyAssignedChapters ?? {},
      dailyReadingDone: prev.dailyReadingDone ?? {},
    };
  }

  const plan = getDailyReadingPlan(prev, today);
  const ntItem = plan.items.find((i) => i.kind === 'nt');
  const existingPin = prev.dailyAssignedChapters?.[today];

  return {
    didUpdate: true,
    xpGain: 8,
    dailyPsalmPrayedDates: [...dates, today],
    dailyAssignedChapters: {
      ...(prev.dailyAssignedChapters ?? {}),
      [today]: {
        ntChapterId: existingPin?.ntChapterId ?? ntItem?.chapterId ?? 'mat-1',
        psalmNum: existingPin?.psalmNum ?? psalmNumber,
      },
    },
    dailyReadingDone: {
      ...(prev.dailyReadingDone ?? {}),
      [today]: [...prevDaily, prayerKey],
    },
  };
}

/**
 * Pure helper syncing a daily quiz answer into dailyReadingDone as well as dailyQuestionDate.
 */
export function applyDailyQuestionSync(
  prev: TeolearnState,
  outcome: AnswerOutcome,
  today: string
): Pick<TeolearnState, 'dailyQuestionDate' | 'dailyQuestionOutcome' | 'dailyReadingDone'> {
  const prevDaily = prev.dailyReadingDone?.[today] ?? [];
  const key = `daily-question-${today}`;
  const nextDaily = prevDaily.includes(key) ? prevDaily : [...prevDaily, key];
  return {
    dailyQuestionDate: today,
    dailyQuestionOutcome: outcome,
    dailyReadingDone: {
      ...(prev.dailyReadingDone ?? {}),
      [today]: nextDaily,
    },
  };
}

/**
 * Pure helper counting daily duties from state cleanly for badges/notifications.
 */
export function getPrayerCompletionCount(state: TeolearnState): {
  uniquePrayedCount: number;
  totalPrayers: number;
  dailyPsalmDatesCount: number;
} {
  return {
    uniquePrayedCount: (state.prayedPrayerIds ?? []).length,
    totalPrayers: PRAYERS_LIBRARY.length,
    dailyPsalmDatesCount: (state.dailyPsalmPrayedDates ?? []).length,
  };
}
