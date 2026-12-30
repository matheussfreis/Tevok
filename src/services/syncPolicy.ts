/**
 * Tevok — Firebase Sync Priority Classification & Batching Policy
 *
 * Pure, deterministic classification engine that separates state mutations into:
 * - `immediate`  : Essential integrity / completion / account mutations synced right away.
 * - `batched`    : High-value progress (partial Bible reading, Atlas pins, study progress)
 *                  persisted encrypted in IndexedDB locally and consolidated into grouped
 *                  Firestore commits on strategic events or idle threshold.
 * - `background` : Low-urgency cosmetic/secondary data (notification read flags, minor
 *                  reading typography adjustments, pure minute ticks) coalesced into the
 *                  next priority flush or soft background window.
 */

import { TeolearnState } from '../types/teolearn';

export type SyncPriorityTier = 'immediate' | 'batched' | 'background' | 'local_only';

export interface SyncClassificationResult {
  tier: SyncPriorityTier;
  reasons: string[];
  hasChanges: boolean;
}

export const SYNC_DELAY_MS: Record<SyncPriorityTier, number> = {
  immediate: 650,
  batched: 30_000,
  background: 60_000,
  local_only: 0,
};

/** Force flush batched changes once this many distinct state mutations accumulate */
export const MAX_BATCHED_MUTATIONS_BEFORE_FLUSH = 15;

/** Local encrypted IndexedDB persistence debounce so partial progress is never lost */
export const LOCAL_PERSIST_DEBOUNCE_MS = 800;

export function shouldScheduleCloudFlush(tier: SyncPriorityTier): boolean {
  return tier !== 'local_only';
}

function didNonIntroProfileFieldChange(
  prev: TeolearnState['profile'],
  next: TeolearnState['profile'],
): boolean {
  return (
    prev.name !== next.name ||
    prev.age !== next.age ||
    prev.experience !== next.experience ||
    prev.selfKnowledge !== next.selfKnowledge ||
    prev.readingDuration !== next.readingDuration ||
    prev.strongerTestament !== next.strongerTestament ||
    prev.activeTrackId !== next.activeTrackId ||
    prev.algorithmRankTitle !== next.algorithmRankTitle ||
    prev.algorithmRankReason !== next.algorithmRankReason ||
    prev.goal !== next.goal ||
    prev.dailyMinutes !== next.dailyMinutes ||
    prev.category !== next.category ||
    prev.preferredDepth !== next.preferredDepth ||
    prev.joinedAt !== next.joinedAt ||
    prev.createdLocalDate !== next.createdLocalDate ||
    prev.birthDate !== next.birthDate ||
    prev.rankingVisibility !== next.rankingVisibility ||
    prev.hideRankingBadgeOnProfile !== next.hideRankingBadgeOnProfile ||
    prev.equippedFrameId !== next.equippedFrameId ||
    prev.fallbackPermanentFrameId !== next.fallbackPermanentFrameId ||
    JSON.stringify(prev.photoMeta ?? null) !== JSON.stringify(next.photoMeta ?? null) ||
    prev.onboardingComplete !== next.onboardingComplete ||
    prev.diagnosticComplete !== next.diagnosticComplete ||
    JSON.stringify(prev.masteryFocus) !== JSON.stringify(next.masteryFocus)
  );
}

/**
 * Compares two TeolearnState snapshots by reference/value and determines the highest
 * required sync priority tier.
 */
export function classifyStateChange(
  prev: TeolearnState,
  next: TeolearnState,
): SyncClassificationResult {
  if (prev === next) {
    return { tier: 'local_only', reasons: [], hasChanges: false };
  }

  const immediateReasons: string[] = [];
  const batchedReasons: string[] = [];
  const backgroundReasons: string[] = [];
  const localOnlyReasons: string[] = [];

  // === TIER A: IMMEDIATE (integrity, identity, completions, user-authored content) ===
  if (prev.profile !== next.profile) {
    if (didNonIntroProfileFieldChange(prev.profile, next.profile)) {
      immediateReasons.push('profile');
    } else {
      if (
        JSON.stringify(prev.profile.seenIntros ?? {}) !==
        JSON.stringify(next.profile.seenIntros ?? {})
      ) {
        // Dismissing contextual section intros should NOT burn a standalone immediate write
        batchedReasons.push('section_intros');
      }
      if (
        prev.profile.bestRankingPosition !== next.profile.bestRankingPosition ||
        prev.profile.bestRankingMedalId !== next.profile.bestRankingMedalId
      ) {
        // Best historical Top 100 mark discovered from local cache rides on next DB write
        localOnlyReasons.push('ranking_best_local');
      }
    }
  }
  if (prev.xp !== next.xp) immediateReasons.push('xp');
  if (prev.rankHistory !== next.rankHistory) immediateReasons.push('rankHistory');
  if (prev.streakDays !== next.streakDays) immediateReasons.push('streakDays');
  if (prev.bestStreakDays !== next.bestStreakDays) immediateReasons.push('bestStreakDays');
  if (prev.dailyReadingStreak !== next.dailyReadingStreak) immediateReasons.push('dailyReadingStreak');
  if (prev.readChapterIds !== next.readChapterIds) immediateReasons.push('chapter_completed');
  if (prev.completedUnitIds !== next.completedUnitIds) immediateReasons.push('lesson_completed');
  if (prev.completedMissionIds !== next.completedMissionIds) immediateReasons.push('mission_completed');
  if (prev.proverbsCompletedDays !== next.proverbsCompletedDays) immediateReasons.push('proverbs_completed');
  if (prev.proverbsCompletedDates !== next.proverbsCompletedDates) immediateReasons.push('proverbs_dates');
  if (prev.prayedPrayerIds !== next.prayedPrayerIds) immediateReasons.push('prayer_recorded');
  if (prev.dailyPsalmPrayedDates !== next.dailyPsalmPrayedDates) immediateReasons.push('daily_psalm');
  if (prev.unlockedAchievementIds !== next.unlockedAchievementIds) immediateReasons.push('achievement');
  if (prev.dailyReadingDone !== next.dailyReadingDone) immediateReasons.push('daily_reading_done');
  if (prev.attempts !== next.attempts) immediateReasons.push('quiz_attempts');
  if (prev.reviews !== next.reviews) immediateReasons.push('quiz_reviews');
  if (prev.learnedIdkQuestionIds !== next.learnedIdkQuestionIds) immediateReasons.push('quiz_learned_idk');
  if (prev.truthMythAnswers !== next.truthMythAnswers) immediateReasons.push('truth_myth');
  if (prev.fixationTestsCompleted !== next.fixationTestsCompleted) immediateReasons.push('fixation_test');
  if (prev.preachingQuizzesCompleted !== next.preachingQuizzesCompleted) immediateReasons.push('preaching_quiz');
  if (prev.oratoryQuizzesCompleted !== next.oratoryQuizzesCompleted) immediateReasons.push('oratory_quiz');
  if (prev.giftsQuizzesCompleted !== next.giftsQuizzesCompleted) immediateReasons.push('gifts_quiz');
  if (prev.oratoryDrillsCompleted !== next.oratoryDrillsCompleted) immediateReasons.push('oratory_drill');
  if (prev.notes !== next.notes) immediateReasons.push('notes');
  if (prev.bookmarks !== next.bookmarks) immediateReasons.push('bookmarks');
  if (prev.favorites !== next.favorites) immediateReasons.push('favorites');
  if (prev.highlights !== next.highlights) immediateReasons.push('highlights');
  if (prev.journal !== next.journal) immediateReasons.push('journal');
  if (prev.savedDiscoveries !== next.savedDiscoveries) immediateReasons.push('saved_discoveries');
  if (prev.bibliomancySavedIds !== next.bibliomancySavedIds) immediateReasons.push('bibliomancy_saved');
  if (prev.bibliomancyAppliedIds !== next.bibliomancyAppliedIds) immediateReasons.push('bibliomancy_applied');
  if (prev.savedItems !== next.savedItems) immediateReasons.push('saved_items');
  if (prev.sermons !== next.sermons) immediateReasons.push('sermons');
  if (prev.classSimulations !== next.classSimulations) immediateReasons.push('class_simulations');
  if (prev.giftAssessmentAnswers !== next.giftAssessmentAnswers) immediateReasons.push('gift_assessment');
  if (prev.dailyGoalConfig !== next.dailyGoalConfig) immediateReasons.push('daily_goal_config');
  if (prev.featuredAchievementIds !== next.featuredAchievementIds) immediateReasons.push('featured_achievements');
  if (prev.specialRecognitionIds !== next.specialRecognitionIds) immediateReasons.push('special_recognitions');
  if (prev.quickStudyReconciliations !== next.quickStudyReconciliations) immediateReasons.push('qs_reconciliation');
  if (prev.savedFlashcardIds !== next.savedFlashcardIds) immediateReasons.push('saved_flashcards');
  if (prev.christianFormationDiary !== next.christianFormationDiary) immediateReasons.push('formation_diary');
  if (prev.christianFormationProgress !== next.christianFormationProgress) {
    const pPrev = prev.christianFormationProgress;
    const pNext = next.christianFormationProgress;
    const completionOrGoalsChanged =
      JSON.stringify(pPrev?.completedTopicIds ?? []) !== JSON.stringify(pNext?.completedTopicIds ?? []) ||
      JSON.stringify(pPrev?.completedJourneyIds ?? []) !== JSON.stringify(pNext?.completedJourneyIds ?? []) ||
      JSON.stringify(pPrev?.completedChallengeIds ?? []) !== JSON.stringify(pNext?.completedChallengeIds ?? []) ||
      JSON.stringify(pPrev?.selfReflections ?? []) !== JSON.stringify(pNext?.selfReflections ?? []) ||
      JSON.stringify(pPrev?.personalGoals ?? []) !== JSON.stringify(pNext?.personalGoals ?? []);
    if (completionOrGoalsChanged) {
      immediateReasons.push('formation_completion_or_goals');
    } else {
      batchedReasons.push('formation_progress_step');
    }
  }

  // Preference changes:
  // - defaultTranslation: batched (useful across devices, no need for immediate write)
  // - theme & all UI/reading/notification toggles: local_only (persisted in IndexedDB instantly;
  //   piggybacked on the next real profile commit instead of firing standalone Firestore writes)
  if (prev.preferences !== next.preferences) {
    if (prev.preferences.defaultTranslation !== next.preferences.defaultTranslation) {
      batchedReasons.push('preferences_translation');
    } else {
      localOnlyReasons.push('preferences_local_ui');
    }
  }

  // Legacy tutorial flag: coalesce quietly in background instead of forcing immediate write
  if (prev.tutorialSeen !== next.tutorialSeen) {
    backgroundReasons.push('tutorial_seen');
  }

  // === TIER B: BATCHED (partial reading progress, exploration, study counters) ===
  if (prev.chapterVisitedVerses !== next.chapterVisitedVerses) batchedReasons.push('verses_visited');
  if (prev.lastBibleChapterId !== next.lastBibleChapterId) batchedReasons.push('last_chapter');
  if (prev.lastBibleVerse !== next.lastBibleVerse) batchedReasons.push('last_verse');
  if (prev.readingHistory !== next.readingHistory) batchedReasons.push('reading_history');
  if (prev.atlasVisitedPlaceIds !== next.atlasVisitedPlaceIds) batchedReasons.push('atlas_visited');
  if (prev.masteredTermIds !== next.masteredTermIds) batchedReasons.push('terms_mastered');
  if (prev.studiedCharacterIds !== next.studiedCharacterIds) batchedReasons.push('characters_studied');
  if (prev.studiedBookIds !== next.studiedBookIds) batchedReasons.push('books_studied');
  if (prev.exploredPerspectiveIds !== next.exploredPerspectiveIds) batchedReasons.push('perspectives_explored');
  if (prev.dailyAssignedChapters !== next.dailyAssignedChapters) batchedReasons.push('daily_chapters_assigned');
  if (prev.dailyAssignedQuestionIds !== next.dailyAssignedQuestionIds) batchedReasons.push('daily_question_assigned');
  if (prev.dailyQuestionDate !== next.dailyQuestionDate) batchedReasons.push('daily_question_date');
  if (prev.dailyQuestionOutcome !== next.dailyQuestionOutcome) batchedReasons.push('daily_question_outcome');
  if (prev.rewardedQuestionAt !== next.rewardedQuestionAt) batchedReasons.push('rewarded_questions');
  if (prev.rewardedActionIds !== next.rewardedActionIds) batchedReasons.push('rewarded_actions');
  if (prev.interestedATGroups !== next.interestedATGroups) batchedReasons.push('at_interest');
  if (prev.collectedFlashcardIds !== next.collectedFlashcardIds) batchedReasons.push('collected_flashcards');
  if (prev.collectiblesData !== next.collectiblesData) batchedReasons.push('collectibles_data');
  if (prev.dailyActivityCounts !== next.dailyActivityCounts) batchedReasons.push('daily_activity_counts');
  if (prev.dailyTaskHistory !== next.dailyTaskHistory) batchedReasons.push('daily_task_history');
  if (prev.achievementUnlockDates !== next.achievementUnlockDates) batchedReasons.push('achievement_dates');
  if (prev.learningEvents !== next.learningEvents) batchedReasons.push('learning_events');
  if (prev.unlockedFrameIds !== next.unlockedFrameIds) batchedReasons.push('unlocked_frames');

  // === TIER C: BACKGROUND (non-urgent telemetry / read flags) ===
  if (prev.readNotificationIds !== next.readNotificationIds) backgroundReasons.push('notifications_read');
  if (prev.minutesStudiedToday !== next.minutesStudiedToday) backgroundReasons.push('minutes_today');
  if (prev.activeStudyDates !== next.activeStudyDates) backgroundReasons.push('study_dates');
  if (prev.lastActiveDate !== next.lastActiveDate) backgroundReasons.push('last_active_date');
  if (prev.lastDailyReadingDate !== next.lastDailyReadingDate) backgroundReasons.push('last_daily_reading_date');
  if (prev.xpHistory !== next.xpHistory) backgroundReasons.push('xp_history');

  if (immediateReasons.length > 0) {
    return { tier: 'immediate', reasons: immediateReasons, hasChanges: true };
  }
  if (batchedReasons.length > 0) {
    return { tier: 'batched', reasons: batchedReasons, hasChanges: true };
  }
  if (backgroundReasons.length > 0) {
    return { tier: 'background', reasons: backgroundReasons, hasChanges: true };
  }
  if (localOnlyReasons.length > 0) {
    return { tier: 'local_only', reasons: localOnlyReasons, hasChanges: true };
  }
  return { tier: 'local_only', reasons: [], hasChanges: false };
}

export function computeFlushDelayMs(
  tier: SyncPriorityTier,
  accumulatedBatchedCount: number,
): number {
  if (tier === 'immediate') return SYNC_DELAY_MS.immediate;
  if (tier === 'batched') {
    if (accumulatedBatchedCount >= MAX_BATCHED_MUTATIONS_BEFORE_FLUSH) {
      return 350;
    }
    return SYNC_DELAY_MS.batched;
  }
  if (tier === 'background') return SYNC_DELAY_MS.background;
  return 0;
}

/**
 * Reproducible operation-count comparison model for reading a Bible chapter:
 * - Legacy strategy (before v0.1.9): 900ms debounce fired on every scroll/verse event,
 *   and each flush executed `loadProfileState` (1 profile read + 4 bucket reads + 1 activeSlot write)
 *   + `saveProfileState` (1 bucket write) = 5 reads + 2 writes per burst.
 * - Optimized strategy (v0.1.9): local encrypted batching coalesces verse bursts into 1 commit on
 *   chapter completion (or idle exit); `defaultFirestoreRemoteAdapter` probes only the 1 profile doc
 *   to verify revision match instead of reading all 4 study buckets and skips `activeProfileSlot` write.
 */
export function estimateChapterReadingOpsComparison(verseBursts: number): {
  legacy: { reads: number; writes: number; totalOps: number };
  optimized: { reads: number; writes: number; totalOps: number };
  savedReads: number;
  savedWrites: number;
  reductionPercent: number;
} {
  const bursts = Math.max(1, Math.floor(verseBursts));
  const legacyReads = bursts * 5;
  const legacyWrites = bursts * 2;
  const legacyTotal = legacyReads + legacyWrites;

  // 1 revision-check read + 1 progress-bucket write (plus 1 profile write on chapter complete XP)
  const optimizedReads = 1;
  const optimizedWrites = 2;
  const optimizedTotal = optimizedReads + optimizedWrites;

  const savedReads = Math.max(0, legacyReads - optimizedReads);
  const savedWrites = Math.max(0, legacyWrites - optimizedWrites);
  const reductionPercent =
    legacyTotal > 0 ? Math.round(((legacyTotal - optimizedTotal) / legacyTotal) * 100) : 0;

  return {
    legacy: { reads: legacyReads, writes: legacyWrites, totalOps: legacyTotal },
    optimized: { reads: optimizedReads, writes: optimizedWrites, totalOps: optimizedTotal },
    savedReads,
    savedWrites,
    reductionPercent,
  };
}
