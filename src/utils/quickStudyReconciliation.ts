import { ALL_ACHIEVEMENTS, QUICK_STUDY_ACHIEVEMENT_IDS } from '../data/achievementsData';
import {
  ALL_QUICK_STUDIES,
  countCompletedQuickStudies,
  VALID_ALL_QUICK_STUDY_IDS,
  type QuickStudyItem,
} from '../data/quickStudies';
import { evaluateAchievements } from '../engine/adaptiveEngine';
import { getTodayDateStr } from '../engine/storage';
import type { QuickStudyReconciliationRecord, TeolearnState } from '../types/teolearn';

export const QUICK_STUDY_XP_CAP = 12;
/** Keep single reconciliation pass safely under Firestore's +500 XP per profile update rule. */
export const DEFAULT_MAX_RECONCILE_XP_PER_PASS = 440;

const QUICK_STUDY_BY_ID = new Map<string, QuickStudyItem>(
  ALL_QUICK_STUDIES.map((q) => [q.id, q]),
);

const QUICK_ACH_BY_ID = new Map(
  ALL_ACHIEVEMENTS.filter((a) => QUICK_STUDY_ACHIEVEMENT_IDS.includes(a.id)).map((a) => [a.id, a]),
);

export function makeQuickStudyActionKey(studyId: string): string {
  return `quick_study:${studyId}`;
}

export interface QuickStudyConsistencyDiagnostics {
  completedAtCount: number;
  completedNtCount: number;
  completedTotalCount: number;
  creditedActionKeysCount: number;
  pendingRewardStudyIds: string[];
  expectedQuickAchievementIds: string[];
  missingQuickAchievementIds: string[];
  pendingStudyXp: number;
  pendingAchievementXp: number;
  pendingXpTotal: number;
  needsReconciliation: boolean;
  reconciliationsCount: number;
  lastReconciledAt: string | null;
}

/**
 * Inspects a profile's quick-study completion history against its reward ledger
 * (`rewardedActionIds`) and unlocked quick-study achievements.
 * Strictly read-only & side-effect free.
 */
export function inspectQuickStudyRewardConsistency(
  state: Pick<
    TeolearnState,
    | 'completedMissionIds'
    | 'rewardedActionIds'
    | 'unlockedAchievementIds'
    | 'quickStudyReconciliations'
  >,
): QuickStudyConsistencyDiagnostics {
  const doneIds = Array.from(
    new Set((state.completedMissionIds ?? []).filter((id) => VALID_ALL_QUICK_STUDY_IDS.has(id))),
  );
  const completedAtCount = countCompletedQuickStudies('AT', doneIds);
  const completedNtCount = countCompletedQuickStudies('NT', doneIds);
  const rewardedSet = new Set(state.rewardedActionIds ?? []);
  const unlockedSet = new Set(state.unlockedAchievementIds ?? []);

  const pendingRewardStudyIds: string[] = [];
  let pendingStudyXp = 0;
  let creditedActionKeysCount = 0;

  for (const id of doneIds) {
    const key = makeQuickStudyActionKey(id);
    if (rewardedSet.has(key)) {
      creditedActionKeysCount += 1;
    } else {
      pendingRewardStudyIds.push(id);
      const study = QUICK_STUDY_BY_ID.get(id);
      pendingStudyXp += Math.min(study?.xpReward ?? 10, QUICK_STUDY_XP_CAP);
    }
  }

  const expectedQuickAchievementIds: string[] = [];
  const thresholds = [1, 5, 20, 30, 50] as const;
  for (const t of thresholds) {
    if (completedAtCount >= t) expectedQuickAchievementIds.push(`ach-qs-at-${t}`);
    if (completedNtCount >= t) expectedQuickAchievementIds.push(`ach-qs-nt-${t}`);
  }

  const missingQuickAchievementIds = expectedQuickAchievementIds.filter(
    (achId) => !unlockedSet.has(achId),
  );

  let pendingAchievementXp = 0;
  for (const achId of missingQuickAchievementIds) {
    pendingAchievementXp += QUICK_ACH_BY_ID.get(achId)?.xpReward ?? 0;
  }

  const history = state.quickStudyReconciliations ?? [];
  const lastRec = history.length > 0 ? history[history.length - 1] : null;

  return {
    completedAtCount,
    completedNtCount,
    completedTotalCount: doneIds.length,
    creditedActionKeysCount,
    pendingRewardStudyIds,
    expectedQuickAchievementIds,
    missingQuickAchievementIds,
    pendingStudyXp,
    pendingAchievementXp,
    pendingXpTotal: pendingStudyXp + pendingAchievementXp,
    needsReconciliation:
      pendingRewardStudyIds.length > 0 || missingQuickAchievementIds.length > 0,
    reconciliationsCount: history.length,
    lastReconciledAt: lastRec?.reconciledAt ?? null,
  };
}

export interface QuickStudyReconciliationResult {
  changed: boolean;
  nextState: TeolearnState;
  creditedStudyIds: string[];
  unlockedAchievementIds: string[];
  xpGranted: number;
  remainingPendingStudyCount: number;
  record: QuickStudyReconciliationRecord | null;
}

/**
 * Idempotently reconciles missing XP and missing Quick Study achievements for users
 * who completed Quick Studies without receiving full rewards.
 *
 * Guarantees:
 * - Never grants duplicate XP (strictly tracked via `rewardedActionIds` `quick_study:<id>`).
 * - Never grants duplicate achievements (strictly checks `unlockedAchievementIds`).
 * - Never resets legitimate progress, dates, streaks, or historical XP entries.
 * - Respects Firestore's +500 XP single-write ceiling (`maxXpPerPass <= 440`).
 */
export function reconcileQuickStudyRewards(
  state: TeolearnState,
  readChapterTestaments: Record<string, 'AT' | 'NT'> = {},
  options?: {
    nowIso?: string;
    todayStr?: string;
    maxXpPerPass?: number;
  },
): QuickStudyReconciliationResult {
  const diag = inspectQuickStudyRewardConsistency(state);
  if (!diag.needsReconciliation) {
    return {
      changed: false,
      nextState: state,
      creditedStudyIds: [],
      unlockedAchievementIds: [],
      xpGranted: 0,
      remainingPendingStudyCount: 0,
      record: null,
    };
  }

  const maxXp = Math.max(50, Math.min(480, options?.maxXpPerPass ?? DEFAULT_MAX_RECONCILE_XP_PER_PASS));
  const nowIso = (options?.nowIso ?? new Date().toISOString()).slice(0, 40);
  const today = options?.todayStr ?? getTodayDateStr();

  let xpBudgetRemaining = maxXp;
  const creditedStudyIds: string[] = [];
  const nextRewardedActionIds = [...(state.rewardedActionIds ?? [])];
  let xpFromStudies = 0;

  for (const studyId of diag.pendingRewardStudyIds) {
    const study = QUICK_STUDY_BY_ID.get(studyId);
    const gain = Math.min(study?.xpReward ?? 10, QUICK_STUDY_XP_CAP);
    if (gain > xpBudgetRemaining && creditedStudyIds.length > 0) {
      break;
    }
    const actionKey = makeQuickStudyActionKey(studyId);
    if (!nextRewardedActionIds.includes(actionKey)) {
      nextRewardedActionIds.push(actionKey);
    }
    creditedStudyIds.push(studyId);
    xpFromStudies += gain;
    xpBudgetRemaining = Math.max(0, xpBudgetRemaining - gain);
  }

  const newlyUnlockedAchIds: string[] = [];
  let xpFromAchievements = 0;
  const nextUnlockedSet = new Set(state.unlockedAchievementIds ?? []);

  // Re-evaluate all eligible quick study achievements (and never duplicate already unlocked ones)
  const evaluatedAll = evaluateAchievements(
    {
      ...state,
      xp: state.xp + xpFromStudies,
      rewardedActionIds: nextRewardedActionIds,
    },
    readChapterTestaments,
  );
  const candidateQuickAchIds = Array.from(
    new Set([
      ...diag.missingQuickAchievementIds,
      ...evaluatedAll.filter(
        (id) => QUICK_STUDY_ACHIEVEMENT_IDS.includes(id) && !nextUnlockedSet.has(id),
      ),
    ]),
  );

  for (const achId of candidateQuickAchIds) {
    if (nextUnlockedSet.has(achId)) continue;
    const achReward = QUICK_ACH_BY_ID.get(achId)?.xpReward ?? 0;
    if (achReward > xpBudgetRemaining && (creditedStudyIds.length > 0 || newlyUnlockedAchIds.length > 0)) {
      break;
    }
    nextUnlockedSet.add(achId);
    newlyUnlockedAchIds.push(achId);
    xpFromAchievements += achReward;
    xpBudgetRemaining = Math.max(0, xpBudgetRemaining - achReward);
  }

  const xpGranted = xpFromStudies + xpFromAchievements;
  if (creditedStudyIds.length === 0 && newlyUnlockedAchIds.length === 0) {
    return {
      changed: false,
      nextState: state,
      creditedStudyIds: [],
      unlockedAchievementIds: [],
      xpGranted: 0,
      remainingPendingStudyCount: diag.pendingRewardStudyIds.length,
      record: null,
    };
  }

  const nextXp = Math.min(1_000_000, Math.max(0, state.xp) + xpGranted);

  // Preserve historical XP dates faithfully; append/update today's entry only
  const prevHistory = state.xpHistory ?? [{ date: today, xp: state.xp, label: 'Início' }];
  let nextHistory = prevHistory;
  if (xpGranted > 0) {
    const label = today.slice(5).split('-').reverse().join('/');
    const last = prevHistory[prevHistory.length - 1];
    if (last && last.date === today) {
      nextHistory = [...prevHistory.slice(0, -1), { date: today, xp: nextXp, label }];
    } else {
      nextHistory = [...prevHistory, { date: today, xp: nextXp, label }].slice(-60);
    }
  }

  const record: QuickStudyReconciliationRecord = {
    reconciledAt: nowIso,
    studiesCredited: creditedStudyIds.length,
    achievementsUnlocked: newlyUnlockedAchIds.length,
    xpGranted,
  };

  const nextReconciliations = [...(state.quickStudyReconciliations ?? []), record].slice(-20);

  const nextState: TeolearnState = {
    ...state,
    xp: nextXp,
    xpHistory: nextHistory,
    rewardedActionIds: nextRewardedActionIds.slice(0, 2500),
    unlockedAchievementIds: Array.from(nextUnlockedSet).slice(0, 400),
    quickStudyReconciliations: nextReconciliations,
  };

  const remainingPendingStudyCount = Math.max(
    0,
    diag.pendingRewardStudyIds.length - creditedStudyIds.length,
  );

  return {
    changed: true,
    nextState,
    creditedStudyIds,
    unlockedAchievementIds: newlyUnlockedAchIds,
    xpGranted,
    remainingPendingStudyCount,
    record,
  };
}
