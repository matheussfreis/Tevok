import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  FORMATION_JOURNEYS,
  FORMATION_TOPIC_BY_ID,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import { FORMATION_TOTAL_STEPS } from '../data/christianFormationTypes';
import { evaluateAchievements } from '../engine/adaptiveEngine';
import { getTodayDateStr } from '../engine/storage';
import type { QuickStudyReconciliationRecord, TeolearnState } from '../types/teolearn';
import {
  canonicalizeStudiedCharacterIds,
  extractRewardedCanonicalCharacterIds,
  getCharacterActionKeys,
  isCharacterRewarded,
  resolveCanonicalCharacter,
  STANDARD_CHARACTER_XP,
} from './characterProgress';
import { appendLearningEvent } from './learningTimeline';
import {
  DEFAULT_MAX_RECONCILE_XP_PER_PASS,
  reconcileQuickStudyRewards,
  type QuickStudyReconciliationResult,
} from './quickStudyReconciliation';

export interface ProgressiveCompletionCheck {
  allowed: boolean;
  reason?: string;
}

/**
 * Strictly validates that a progressive step-based study (like Formação Cristã 5 steps
 * or School Lessons) can only be marked completed when the learner actually reached the final step.
 */
export function canCompleteProgressiveStepStudy(
  stepIdx: number,
  totalSteps: number,
): ProgressiveCompletionCheck {
  if (!Number.isFinite(stepIdx) || !Number.isFinite(totalSteps) || totalSteps <= 0) {
    return { allowed: false, reason: 'invalid_step_bounds' };
  }
  if (stepIdx < totalSteps - 1) {
    return {
      allowed: false,
      reason: `incomplete_steps:${stepIdx + 1}/${totalSteps}`,
    };
  }
  return { allowed: true };
}

export function makeFormationTopicActionKey(topicId: string): string {
  return `fc:topic:${topicId}`;
}

export function makeFormationJourneyActionKey(journeyId: string): string {
  return `fc:journey:${journeyId}`;
}

export interface UnifiedProgressReconciliationDiagnostics {
  quickStudy: QuickStudyReconciliationResult | null;
  pendingFormationTopicIds: string[];
  pendingFormationJourneyIds: string[];
  pendingCharacterIds: string[];
  repairedOrphanedCharacterIds: string[];
  corruptCompletedStatesFixed: number;
  missingTopicStateSyncs: number;
  missingTimelineTopicIds: string[];
  missingAchievementIds: string[];
  needsReconciliation: boolean;
}

export function inspectStudyProgressConsistency(
  state: TeolearnState,
  readChapterTestaments: Record<string, 'AT' | 'NT'> = {},
): UnifiedProgressReconciliationDiagnostics {
  const cf = normalizeFormationProgress(state.christianFormationProgress);
  const rawTopicStates = state.christianFormationProgress?.topicStates ?? {};
  const rewardedSet = new Set(state.rewardedActionIds ?? []);
  const completedTopicSet = new Set(cf.completedTopicIds);
  const unlockedAchSet = new Set(state.unlockedAchievementIds ?? []);
  const existingEvents = state.learningEvents ?? [];
  const existingEventRefs = new Set(
    existingEvents
      .filter((e) => e.origin === 'formacao_crista' && e.kind === 'lesson_completed')
      .map((e) => e.refId),
  );

  // Topics genuinely marked completed that never received their XP key
  const pendingFormationTopicIds = cf.completedTopicIds.filter((tid) => {
    const t = FORMATION_TOPIC_BY_ID.get(tid);
    return Boolean(t) && !rewardedSet.has(makeFormationTopicActionKey(tid));
  });

  // Journeys fully completed that never received their bonus XP key
  const pendingFormationJourneyIds = cf.completedJourneyIds.filter((jid) => {
    const j = FORMATION_JOURNEYS.find((x) => x.id === jid);
    return Boolean(j) && !rewardedSet.has(makeFormationJourneyActionKey(jid));
  });

  // Character consistency: aliases, unrewarded studied characters, and orphaned reward keys
  const charCanon = canonicalizeStudiedCharacterIds(state.studiedCharacterIds);
  const studiedCanonSet = new Set(charCanon.ids);
  const rewardedCanonChars = extractRewardedCanonicalCharacterIds(state.rewardedActionIds);
  const repairedOrphanedCharacterIds = rewardedCanonChars.filter((cid) => !studiedCanonSet.has(cid));
  const pendingCharacterIds = charCanon.ids.filter((cid) => {
    const ch = resolveCanonicalCharacter(cid);
    return Boolean(ch) && !isCharacterRewarded(state, ch!);
  });

  // TopicStates marked 'completed' in raw object without being in completedTopicIds and with < 100%
  let corruptCompletedStatesFixed = 0;
  for (const [tid, raw] of Object.entries(rawTopicStates)) {
    if (
      raw &&
      raw.status === 'completed' &&
      !completedTopicSet.has(tid) &&
      (typeof raw.progressPercent !== 'number' || raw.progressPercent < 100)
    ) {
      corruptCompletedStatesFixed += 1;
    }
  }

  let missingTopicStateSyncs = 0;
  for (const tid of cf.completedTopicIds) {
    const st = rawTopicStates[tid];
    if (!st || st.status !== 'completed' || st.progressPercent < 100) {
      missingTopicStateSyncs += 1;
    }
  }

  const missingTimelineTopicIds = cf.completedTopicIds.filter(
    (tid) => FORMATION_TOPIC_BY_ID.has(tid) && !existingEventRefs.has(tid),
  );

  const expectedAchs = evaluateAchievements(state, readChapterTestaments);
  const missingAchievementIds = expectedAchs.filter((id) => !unlockedAchSet.has(id));

  const qsPreview = reconcileQuickStudyRewards(state, readChapterTestaments, {
    maxXpPerPass: DEFAULT_MAX_RECONCILE_XP_PER_PASS,
  });

  const needsReconciliation =
    qsPreview.changed ||
    pendingFormationTopicIds.length > 0 ||
    pendingFormationJourneyIds.length > 0 ||
    pendingCharacterIds.length > 0 ||
    repairedOrphanedCharacterIds.length > 0 ||
    charCanon.changed ||
    corruptCompletedStatesFixed > 0 ||
    missingTopicStateSyncs > 0 ||
    missingTimelineTopicIds.length > 0 ||
    missingAchievementIds.length > 0;

  return {
    quickStudy: qsPreview.changed ? qsPreview : null,
    pendingFormationTopicIds,
    pendingFormationJourneyIds,
    pendingCharacterIds,
    repairedOrphanedCharacterIds,
    corruptCompletedStatesFixed,
    missingTopicStateSyncs,
    missingTimelineTopicIds,
    missingAchievementIds,
    needsReconciliation,
  };
}

export interface UnifiedProgressReconciliationResult {
  changed: boolean;
  nextState: TeolearnState;
  xpGranted: number;
  creditedFormationTopicIds: string[];
  creditedFormationJourneyIds: string[];
  creditedQuickStudyIds: string[];
  creditedCharacterIds: string[];
  repairedCharacterIds: string[];
  unlockedAchievementIds: string[];
  repairedCorruptStates: number;
}

/**
 * Safely and idempotently reconciles:
 * 1) Quick Studies rewards & achievements (`reconcileQuickStudyRewards`).
 * 2) Completed Formação Cristã topics/journeys whose XP wasn't credited due to network/interrupt failures.
 * 3) Biblical Characters canonical IDs (`ch-maria-mae` vs legacy normalized name aliases),
 *    unrewarded character completions, and orphaned character reward records.
 * 4) Corrupt/partial topicStates (`status: 'completed'` without actual completion) normalized back to `'in_progress'`.
 * 5) Missing completion events in `learningEvents` and missing eligible achievements.
 *
 * Strictly guarantees zero duplicate XP, zero duplicate achievements, and respects Firestore's +500 XP write ceiling.
 */
export function reconcileStudyProgressAndRewards(
  state: TeolearnState,
  readChapterTestaments: Record<string, 'AT' | 'NT'> = {},
  options?: {
    nowIso?: string;
    todayStr?: string;
    maxXpPerPass?: number;
  },
): UnifiedProgressReconciliationResult {
  const maxXp = Math.max(50, Math.min(480, options?.maxXpPerPass ?? DEFAULT_MAX_RECONCILE_XP_PER_PASS));
  const nowIso = (options?.nowIso ?? new Date().toISOString()).slice(0, 40);
  const today = options?.todayStr ?? getTodayDateStr();

  // Step 1: Reconcile Quick Studies first (strictly inside XP budget)
  const qsRes = reconcileQuickStudyRewards(state, readChapterTestaments, {
    nowIso,
    todayStr: today,
    maxXpPerPass: maxXp,
  });
  let working = qsRes.nextState;
  let xpBudgetRemaining = Math.max(0, maxXp - qsRes.xpGranted);
  let totalXpAddedHere = 0;

  const cf = normalizeFormationProgress(working.christianFormationProgress);
  const rewardedSet = new Set(working.rewardedActionIds ?? []);
  const nextRewardedActionIds = [...(working.rewardedActionIds ?? [])];

  const creditedFormationTopicIds: string[] = [];
  const creditedFormationJourneyIds: string[] = [];
  const creditedCharacterIds: string[] = [];
  const repairedCharacterIds: string[] = [];
  let nextEvents = [...(working.learningEvents ?? [])];

  // Step 2: Reconcile unrewarded completed Formation topics
  for (const tid of cf.completedTopicIds) {
    const topic = FORMATION_TOPIC_BY_ID.get(tid);
    if (!topic) continue;
    const actionKey = makeFormationTopicActionKey(tid);
    if (!rewardedSet.has(actionKey)) {
      const gain = Math.min(18, Math.max(8, topic.xpReward || 12));
      if (gain <= xpBudgetRemaining || (qsRes.xpGranted === 0 && totalXpAddedHere === 0)) {
        rewardedSet.add(actionKey);
        nextRewardedActionIds.push(actionKey);
        creditedFormationTopicIds.push(tid);
        totalXpAddedHere += gain;
        xpBudgetRemaining = Math.max(0, xpBudgetRemaining - gain);
      }
    }
    const hasEvent = nextEvents.some(
      (e) => e.origin === 'formacao_crista' && e.kind === 'lesson_completed' && e.refId === tid,
    );
    if (!hasEvent) {
      nextEvents = appendLearningEvent(nextEvents, {
        kind: 'lesson_completed',
        title: `Formação Cristã: ${topic.title}`,
        origin: 'formacao_crista',
        refId: tid,
        status: 'concluido',
        date: cf.topicStates?.[tid]?.completedAtIso ?? cf.topicStates?.[tid]?.updatedAtIso ?? nowIso,
        xp: Math.min(18, Math.max(8, topic.xpReward || 12)),
        meta: {
          step: FORMATION_TOTAL_STEPS,
          totalSteps: FORMATION_TOTAL_STEPS,
          progressPercent: 100,
        },
      });
    }
  }

  // Step 3: Reconcile unrewarded completed Formation journeys
  for (const jid of cf.completedJourneyIds) {
    const journey = FORMATION_JOURNEYS.find((j) => j.id === jid);
    if (!journey) continue;
    const actionKey = makeFormationJourneyActionKey(jid);
    if (!rewardedSet.has(actionKey)) {
      const gain = journey.completionXpBonus;
      if (gain <= xpBudgetRemaining || (qsRes.xpGranted === 0 && totalXpAddedHere === 0)) {
        rewardedSet.add(actionKey);
        nextRewardedActionIds.push(actionKey);
        creditedFormationJourneyIds.push(jid);
        totalXpAddedHere += gain;
        xpBudgetRemaining = Math.max(0, xpBudgetRemaining - gain);
      }
    }
  }

  // Step 3B: Reconcile Biblical Characters (canonical ID normalization + orphaned reward repair + missing XP)
  const charCanon = canonicalizeStudiedCharacterIds(working.studiedCharacterIds);
  const nextStudiedCharacterIds = [...charCanon.ids];
  const studiedCharSet = new Set(nextStudiedCharacterIds);
  let charactersChanged = charCanon.changed;

  // 3B.1 Repair orphaned rewards (`study:character:*` present in rewardedActionIds without canonical ID in studiedCharacterIds)
  const rewardedCanonChars = extractRewardedCanonicalCharacterIds(nextRewardedActionIds);
  for (const cid of rewardedCanonChars) {
    if (!studiedCharSet.has(cid)) {
      studiedCharSet.add(cid);
      nextStudiedCharacterIds.push(cid);
      repairedCharacterIds.push(cid);
      charactersChanged = true;
    }
  }

  // 3B.2 Credit completed characters that never received their XP reward & backfill missing timeline event
  for (const cid of nextStudiedCharacterIds) {
    const ch = resolveCanonicalCharacter(cid);
    if (!ch) continue;
    const { canonicalKey, legacyNameKey } = getCharacterActionKeys(ch);
    const hasAnyRewardKey = rewardedSet.has(canonicalKey) || rewardedSet.has(legacyNameKey);
    if (!hasAnyRewardKey) {
      const gain = STANDARD_CHARACTER_XP;
      if (gain <= xpBudgetRemaining || (qsRes.xpGranted === 0 && totalXpAddedHere === 0)) {
        rewardedSet.add(canonicalKey);
        nextRewardedActionIds.push(canonicalKey);
        creditedCharacterIds.push(ch.id);
        totalXpAddedHere += gain;
        xpBudgetRemaining = Math.max(0, xpBudgetRemaining - gain);
      }
    } else if (!rewardedSet.has(canonicalKey)) {
      // Normalize legacy key presence by also recording canonical key (0 XP)
      rewardedSet.add(canonicalKey);
      nextRewardedActionIds.push(canonicalKey);
      charactersChanged = true;
    }

    const hasCharEvent = nextEvents.some(
      (e) => e.origin === 'personagens' && e.kind === 'lesson_completed' && e.refId === ch.id,
    );
    if (!hasCharEvent) {
      nextEvents = appendLearningEvent(nextEvents, {
        kind: 'lesson_completed',
        title: `Personagem estudado: ${ch.name}`,
        origin: 'personagens',
        refId: ch.id,
        status: 'concluido',
        date: working.lastActiveDate || nowIso,
        xp: STANDARD_CHARACTER_XP,
      });
    }
  }

  // Step 4: Check any missing eligible achievements
  const preAchState: TeolearnState = {
    ...working,
    xp: Math.min(1_000_000, working.xp + totalXpAddedHere),
    studiedCharacterIds: nextStudiedCharacterIds.slice(0, 500),
    rewardedActionIds: nextRewardedActionIds.slice(-2500),
    christianFormationProgress: cf,
    learningEvents: nextEvents,
  };
  const evaluatedAch = evaluateAchievements(preAchState, readChapterTestaments);
  const nextUnlockedSet = new Set(preAchState.unlockedAchievementIds ?? []);
  const newlyUnlockedAchIds: string[] = [];
  const nextAchDates: Record<string, string> = { ...(preAchState.achievementUnlockDates ?? {}) };

  for (const achId of evaluatedAch) {
    if (nextUnlockedSet.has(achId)) continue;
    const def = ALL_ACHIEVEMENTS.find((a) => a.id === achId);
    const achXp = def?.xpReward ?? 0;
    if (achXp > xpBudgetRemaining && (qsRes.xpGranted > 0 || totalXpAddedHere > 0)) {
      break;
    }
    nextUnlockedSet.add(achId);
    newlyUnlockedAchIds.push(achId);
    if (!nextAchDates[achId]) nextAchDates[achId] = today;
    totalXpAddedHere += achXp;
    xpBudgetRemaining = Math.max(0, xpBudgetRemaining - achXp);
    if (def) {
      nextEvents = appendLearningEvent(nextEvents, {
        kind: 'achievement_unlocked',
        title: `Conquista: ${def.title}`,
        origin: 'conquista',
        refId: def.id,
        status: 'recompensa',
        date: nowIso,
        xp: def.xpReward > 0 ? def.xpReward : undefined,
      });
    }
  }

  const normalizedChanged =
    JSON.stringify(cf) !== JSON.stringify(working.christianFormationProgress ?? {});
  const eventsChanged = nextEvents.length !== (working.learningEvents ?? []).length;

  const totalCombinedXp = qsRes.xpGranted + totalXpAddedHere;
  if (
    !qsRes.changed &&
    creditedFormationTopicIds.length === 0 &&
    creditedFormationJourneyIds.length === 0 &&
    creditedCharacterIds.length === 0 &&
    repairedCharacterIds.length === 0 &&
    !charactersChanged &&
    newlyUnlockedAchIds.length === 0 &&
    !normalizedChanged &&
    !eventsChanged
  ) {
    return {
      changed: false,
      nextState: state,
      xpGranted: 0,
      creditedFormationTopicIds: [],
      creditedFormationJourneyIds: [],
      creditedQuickStudyIds: [],
      creditedCharacterIds: [],
      repairedCharacterIds: [],
      unlockedAchievementIds: [],
      repairedCorruptStates: 0,
    };
  }

  const finalXp = Math.min(1_000_000, Math.max(0, working.xp) + totalXpAddedHere);
  let nextHistory = preAchState.xpHistory ?? [{ date: today, xp: working.xp, label: 'Início' }];
  if (totalXpAddedHere > 0) {
    const label = today.slice(5).split('-').reverse().join('/');
    const last = nextHistory[nextHistory.length - 1];
    if (last && last.date === today) {
      nextHistory = [...nextHistory.slice(0, -1), { date: today, xp: finalXp, label }];
    } else {
      nextHistory = [...nextHistory, { date: today, xp: finalXp, label }].slice(-60);
    }
  }

  let nextReconciliations = preAchState.quickStudyReconciliations ?? [];
  if (
    !qsRes.changed &&
    (creditedFormationTopicIds.length > 0 ||
      creditedFormationJourneyIds.length > 0 ||
      creditedCharacterIds.length > 0 ||
      newlyUnlockedAchIds.length > 0)
  ) {
    const rec: QuickStudyReconciliationRecord = {
      reconciledAt: nowIso,
      studiesCredited:
        creditedFormationTopicIds.length +
        creditedFormationJourneyIds.length +
        creditedCharacterIds.length,
      achievementsUnlocked: newlyUnlockedAchIds.length,
      xpGranted: totalXpAddedHere,
    };
    nextReconciliations = [...nextReconciliations, rec].slice(-20);
  }

  const rawTopicStates = state.christianFormationProgress?.topicStates ?? {};
  const completedSet = new Set(cf.completedTopicIds);
  let repairedCorruptStates = 0;
  for (const [tid, raw] of Object.entries(rawTopicStates)) {
    if (
      raw &&
      raw.status === 'completed' &&
      !completedSet.has(tid) &&
      (typeof raw.progressPercent !== 'number' || raw.progressPercent < 100)
    ) {
      repairedCorruptStates += 1;
    }
  }

  const finalState: TeolearnState = {
    ...preAchState,
    xp: finalXp,
    xpHistory: nextHistory,
    studiedCharacterIds: nextStudiedCharacterIds.slice(0, 500),
    unlockedAchievementIds: Array.from(nextUnlockedSet).slice(0, 400),
    achievementUnlockDates: nextAchDates,
    christianFormationProgress: cf,
    learningEvents: nextEvents,
    quickStudyReconciliations: nextReconciliations,
  };

  return {
    changed: true,
    nextState: finalState,
    xpGranted: totalCombinedXp,
    creditedFormationTopicIds,
    creditedFormationJourneyIds,
    creditedQuickStudyIds: qsRes.creditedStudyIds,
    creditedCharacterIds,
    repairedCharacterIds,
    unlockedAchievementIds: [...qsRes.unlockedAchievementIds, ...newlyUnlockedAchIds],
    repairedCorruptStates,
  };
}
