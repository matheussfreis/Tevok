/**
 * TEVOK — Pure In-Memory State Initialization & Sanitization
 *
 * User data persistence is handled exclusively by Cloud Firestore (`tevokRepository.ts`).
 * This module NO LONGER reads or writes user state to `localStorage` or local IndexedDB.
 * Legacy local migration is isolated exclusively inside `src/services/legacyMigration.ts`.
 */

import { TeolearnState } from '../types/teolearn';
import { getLocalDateKey } from '../utils/localDate';
import { createProfileCreationTimestamps } from '../utils/profileIdentity';
import { sanitizeSavedItemsList } from '../utils/savedItems';
import { XP_RULE_VERSION } from '../config/xpRewardMatrix';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import { normalizeFormationProgress } from '../data/christianFormationData';
import { normalizeCollectiblesState } from '../data/collectiblesRegistry';
import { createEmptyGiftsProgress, normalizeGiftsProgress } from '../data/giftsThemesData';
import {
  normalizeReligiousPreference,
  resolveEffectiveReligiousPromptState,
} from '../data/religiousTraditionsData';
import { createDefaultProfilePhotoMeta, normalizeProfilePhotoMeta } from '../utils/profilePhoto';
import { sanitizeDailyGoalConfig } from './dailyGoals';
import { sanitizeNotificationPreferences } from './notificationPrefs';
import { RANK_MIGRATION_VERSION, migrateUserRankState } from '../utils/rankMigration';
import { isSafeEquippedFrameId } from '../utils/profileFrames';
import {
  createDefaultAppReviewPromptState,
  normalizeAppReviewPromptState,
} from '../utils/qualityFeedback';

export function getTodayDateStr(now?: Date, timeZone?: string): string {
  return getLocalDateKey(now, timeZone);
}

export function createInitialState(): TeolearnState {
  const today = getTodayDateStr();
  const creationTs = createProfileCreationTimestamps();
  return {
    version: 8,
    profile: {
      name: '',
      age: 24,
      experience: 'Leitor ocasional',
      selfKnowledge: 'baixo',
      readingDuration: 'menos_6m',
      strongerTestament: 'equilibrado',
      masteryFocus: ['evangelhos', 'novo_testamento'],
      activeTrackId: 'track-evangelhos',
      algorithmRankTitle: 'Ferro V',
      algorithmRankReason:
        'Seu progresso começa em Ferro V e evolui automaticamente até Mestre I conforme seu XP acumulado em estudos reais no Tevok.',
      goal: 'Conhecer Jesus nos Evangelhos e crescer no entendimento da Bíblia',
      dailyMinutes: 15,
      category: 'Ferro',
      preferredDepth: 'Essencial',
      joinedAt: creationTs.joinedAt,
      createdLocalDate: creationTs.createdLocalDate,
      onboardingComplete: false,
      diagnosticComplete: false,
      photoMeta: createDefaultProfilePhotoMeta(),
      rankMigrationVersion: RANK_MIGRATION_VERSION,
    },
    preferences: {
      theme: 'dark',
      fontSize: 'md',
      defaultTranslation: 'kja',
      readingViewMode: 'carrossel',
      density: 'equilibrada',
      paperTone: 'padrao',
      concentrationMode: false,
      glossaryPopovers: true,
      scripturePopovers: true,
      entityPopovers: true,
      originalWordPopovers: true,
      soundEffects: true,
      periodicReminders: true,
      reminderIntervalMinutes: 20,
      quietDuringReading: true,
      autoShowRewardModal: true,
      lessonPace: 'auto',
      fontFamily: 'editorial',
      fontScale: 1,
      lineHeight: 'normal',
      versesPerSlide: 1,
      notificationSettings: sanitizeNotificationPreferences(),
    },
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    minutesStudiedToday: 0,
    completedUnitIds: [],
    readChapterIds: [],
    readingHistory: [],
    favorites: [],
    highlights: [],
    notes: [],
    attempts: [],
    reviews: [],
    unlockedAchievementIds: [],
    achievementUnlockDates: {},
    completedMissionIds: [],
    masteredTermIds: [],
    studiedCharacterIds: [],
    studiedBookIds: [],
    exploredPerspectiveIds: [],
    readNotificationIds: [],
    interestedATGroups: [],
    xpHistory: [{ date: today, xp: 0, label: 'Início' }],
    fixationTestsCompleted: 0,
    sermons: [],
    journal: [],
    savedDiscoveries: [],
    classSimulations: [],
    giftAssessmentAnswers: {},
    truthMythAnswers: {},
    atlasVisitedPlaceIds: [],
    oratoryDrillsCompleted: 0,
    preachingQuizzesCompleted: 0,
    oratoryQuizzesCompleted: 0,
    giftsQuizzesCompleted: 0,
    lastBibleChapterId: 'jhn-4',
    lastBibleVerse: 1,
    bookmarks: [],
    dailyReadingDone: {},
    dailyAssignedChapters: {},
    dailyAssignedQuestionIds: {},
    chapterVisitedVerses: {},
    proverbsCompletedDays: [],
    proverbsCompletedDates: [],
    dailyReadingStreak: 0,
    prayedPrayerIds: [],
    dailyPsalmPrayedDates: [],
    learnedIdkQuestionIds: [],
    pendingRewards: [],
    bibliomancySavedIds: [],
    bibliomancyAppliedIds: [],
    savedItems: [],
    rewardedQuestionAt: {},
    rewardedActionIds: [],
    tutorialSeen: false,
    bestStreakDays: 1,
    activeStudyDates: [],
    rankHistory: [],
    xpRuleVersion: XP_RULE_VERSION,
    featuredAchievementIds: [],
    specialRecognitionIds: [],
    collectedFlashcardIds: [],
    savedFlashcardIds: [],
    quickStudyReconciliations: [],
    christianFormationProgress: normalizeFormationProgress(),
    christianFormationDiary: [],
    dailyActivityCounts: {},
    dailyTaskHistory: [],
    collectiblesData: normalizeCollectiblesState(),
    giftsProgress: createEmptyGiftsProgress(),
    religiousPreference: null,
    religiousPromptState: { status: 'pending', promptShownCount: 0 },
    unlockedFrameIds: [],
    appReviewPromptState: createDefaultAppReviewPromptState(),
  };
}

function clampString(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function safeStringArray(val: unknown, maxItems: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.length <= 160)
    .slice(0, maxItems);
}

function sanitizeUnlockDatesMap(val: unknown): Record<string, string> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof k === 'string' && k.length <= 80 && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      out[k] = v.slice(0, 24);
      if (Object.keys(out).length >= 400) break;
    }
  }
  return out;
}

export function hydrateState(parsed: Partial<TeolearnState>): TeolearnState {
  const base = createInitialState();
  const rawProfile = { ...base.profile, ...(parsed.profile ?? {}) };
  const normalizedCategory =
    (rawProfile.category as string) === 'Pastor / Mestre' ? 'Mestre' : rawProfile.category;
  const normalizedRankTitle = rawProfile.algorithmRankTitle?.includes('Pastor / Mestre')
    ? rawProfile.algorithmRankTitle.replace('Pastor / Mestre', 'Mestre')
    : rawProfile.algorithmRankTitle;

  const xp = clampInt(parsed.xp, 0, 0, 1_000_000);
  const streakDays = clampInt(parsed.streakDays, 1, 0, 3650);
  const bestStreakDays = Math.max(
    clampInt(parsed.bestStreakDays, 1, 0, 3650),
    streakDays,
  );

  const hasStoredJoinedAt =
    typeof parsed.profile?.joinedAt === 'string' && parsed.profile.joinedAt.trim().length > 0;
  const resolvedJoinedAt = hasStoredJoinedAt
    ? parsed.profile!.joinedAt!.trim().slice(0, 40)
    : base.profile.joinedAt;
  const storedCreatedLocalDate =
    typeof parsed.profile?.createdLocalDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(parsed.profile.createdLocalDate.trim())
      ? parsed.profile.createdLocalDate.trim()
      : undefined;
  const resolvedCreatedLocalDate =
    storedCreatedLocalDate ?? (hasStoredJoinedAt ? undefined : base.profile.createdLocalDate);
  const resolvedBirthDate =
    typeof parsed.profile?.birthDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(parsed.profile.birthDate.trim())
      ? parsed.profile.birthDate.trim()
      : undefined;

  const rawMigrationVersion =
    typeof parsed.profile?.rankMigrationVersion === 'number' &&
    Number.isFinite(parsed.profile.rankMigrationVersion)
      ? clampInt(parsed.profile.rankMigrationVersion, 0, 0, 100)
      : undefined;
  const rawNotice = parsed.profile?.rankMigrationNotice;
  const sanitizedNotice =
    rawNotice &&
    typeof rawNotice === 'object' &&
    (rawNotice.status === 'pending' || rawNotice.status === 'seen') &&
    typeof rawNotice.migratedAtIso === 'string' &&
    typeof rawNotice.newRankTitle === 'string'
      ? {
          status: rawNotice.status,
          migratedAtIso: rawNotice.migratedAtIso.slice(0, 40),
          newRankTitle: rawNotice.newRankTitle.slice(0, 48),
          ...(typeof rawNotice.previousRankTitle === 'string' && rawNotice.previousRankTitle.trim()
            ? { previousRankTitle: rawNotice.previousRankTitle.trim().slice(0, 48) }
            : {}),
          ...(typeof rawNotice.dismissedAtIso === 'string' && rawNotice.dismissedAtIso.trim()
            ? { dismissedAtIso: rawNotice.dismissedAtIso.trim().slice(0, 40) }
            : {}),
        }
      : undefined;

  const hydrated: TeolearnState = {
    ...base,
    ...parsed,
    version: 8,
    profile: {
      ...rawProfile,
      name: clampString(rawProfile.name, '', 60),
      age: clampInt(rawProfile.age, 24, 5, 125),
      dailyMinutes: clampInt(rawProfile.dailyMinutes, 15, 5, 240),
      goal: clampString(rawProfile.goal, base.profile.goal, 240),
      category: normalizedCategory,
      algorithmRankTitle: clampString(normalizedRankTitle, base.profile.algorithmRankTitle, 80),
      algorithmRankReason: clampString(
        rawProfile.algorithmRankReason?.replace(/TEOLEARN|TEVOK/g, 'Tevok'),
        base.profile.algorithmRankReason,
        300,
      ),
      joinedAt: resolvedJoinedAt,
      createdLocalDate: resolvedCreatedLocalDate,
      birthDate: resolvedBirthDate,
      photoMeta: normalizeProfilePhotoMeta(parsed.profile?.photoMeta),
      rankMigrationVersion: rawMigrationVersion,
      rankMigrationNotice: sanitizedNotice,
    },
    preferences: {
      ...base.preferences,
      ...(parsed.preferences ?? {}),
      notificationSettings: sanitizeNotificationPreferences(parsed.preferences?.notificationSettings),
    },
    xp,
    streakDays,
    bestStreakDays,
    lastActiveDate: clampString(parsed.lastActiveDate, base.lastActiveDate, 20),
    minutesStudiedToday: clampInt(parsed.minutesStudiedToday, 0, 0, 1440),
    sermons: Array.isArray(parsed.sermons)
      ? parsed.sermons.filter((s) => s && !s.isSample).slice(0, 500)
      : [],
    completedUnitIds: normalizeCompletedUnitIds(safeStringArray(parsed.completedUnitIds, 500)).slice(0, 500),
    readChapterIds: safeStringArray(parsed.readChapterIds, 1500),
    readingHistory: Array.isArray(parsed.readingHistory) ? parsed.readingHistory.slice(0, 100) : [],
    unlockedAchievementIds: safeStringArray(parsed.unlockedAchievementIds, 400),
    achievementUnlockDates: sanitizeUnlockDatesMap(parsed.achievementUnlockDates),
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites.slice(0, 1000) : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes.slice(0, 1000) : [],
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 2000) : [],
    journal: Array.isArray(parsed.journal)
      ? parsed.journal.filter((j) => j && j.id !== 'j-welcome').slice(0, 1000)
      : [],
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts.slice(0, 2000) : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews.slice(0, 1000) : [],
    savedDiscoveries: Array.isArray(parsed.savedDiscoveries)
      ? parsed.savedDiscoveries.slice(0, 500)
      : [],
    classSimulations: Array.isArray(parsed.classSimulations)
      ? parsed.classSimulations.slice(0, 500)
      : [],
    giftAssessmentAnswers:
      parsed.giftAssessmentAnswers &&
      typeof parsed.giftAssessmentAnswers === 'object' &&
      !Array.isArray(parsed.giftAssessmentAnswers)
        ? parsed.giftAssessmentAnswers
        : {},
    truthMythAnswers:
      parsed.truthMythAnswers &&
      typeof parsed.truthMythAnswers === 'object' &&
      !Array.isArray(parsed.truthMythAnswers)
        ? parsed.truthMythAnswers
        : {},
    completedMissionIds: safeStringArray(parsed.completedMissionIds, 500),
    masteredTermIds: safeStringArray(parsed.masteredTermIds, 500),
    studiedCharacterIds: safeStringArray(parsed.studiedCharacterIds, 500),
    studiedBookIds: safeStringArray(parsed.studiedBookIds, 100),
    exploredPerspectiveIds: safeStringArray(parsed.exploredPerspectiveIds, 200),
    readNotificationIds: safeStringArray(parsed.readNotificationIds, 200),
    interestedATGroups: safeStringArray(parsed.interestedATGroups, 50),
    xpHistory:
      Array.isArray(parsed.xpHistory) && parsed.xpHistory.length > 0
        ? parsed.xpHistory.slice(-60)
        : base.xpHistory,
    atlasVisitedPlaceIds: safeStringArray(parsed.atlasVisitedPlaceIds, 300),
    oratoryDrillsCompleted: clampInt(parsed.oratoryDrillsCompleted, 0, 0, 100000),
    preachingQuizzesCompleted: clampInt(parsed.preachingQuizzesCompleted, 0, 0, 100000),
    oratoryQuizzesCompleted: clampInt(parsed.oratoryQuizzesCompleted, 0, 0, 100000),
    giftsQuizzesCompleted: clampInt(parsed.giftsQuizzesCompleted, 0, 0, 100000),
    fixationTestsCompleted: clampInt(parsed.fixationTestsCompleted, 0, 0, 100000),
    lastBibleChapterId: clampString(parsed.lastBibleChapterId, 'jhn-4', 32),
    lastBibleVerse: clampInt(parsed.lastBibleVerse, 1, 1, 200),
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.slice(0, 500) : [],
    dailyReadingDone:
      parsed.dailyReadingDone &&
      typeof parsed.dailyReadingDone === 'object' &&
      !Array.isArray(parsed.dailyReadingDone)
        ? parsed.dailyReadingDone
        : {},
    dailyAssignedChapters:
      parsed.dailyAssignedChapters &&
      typeof parsed.dailyAssignedChapters === 'object' &&
      !Array.isArray(parsed.dailyAssignedChapters)
        ? parsed.dailyAssignedChapters
        : {},
    dailyAssignedQuestionIds:
      parsed.dailyAssignedQuestionIds &&
      typeof parsed.dailyAssignedQuestionIds === 'object' &&
      !Array.isArray(parsed.dailyAssignedQuestionIds)
        ? parsed.dailyAssignedQuestionIds
        : {},
    chapterVisitedVerses:
      parsed.chapterVisitedVerses &&
      typeof parsed.chapterVisitedVerses === 'object' &&
      !Array.isArray(parsed.chapterVisitedVerses)
        ? parsed.chapterVisitedVerses
        : {},
    proverbsCompletedDays: Array.isArray(parsed.proverbsCompletedDays)
      ? parsed.proverbsCompletedDays.filter((n): n is number => typeof n === 'number').slice(0, 31)
      : [],
    proverbsCompletedDates: safeStringArray(parsed.proverbsCompletedDates, 400),
    dailyReadingStreak: clampInt(parsed.dailyReadingStreak, 0, 0, 3650),
    prayedPrayerIds: safeStringArray(parsed.prayedPrayerIds, 1000),
    dailyPsalmPrayedDates: safeStringArray(parsed.dailyPsalmPrayedDates, 400),
    learnedIdkQuestionIds: safeStringArray(parsed.learnedIdkQuestionIds, 1000),
    pendingRewards: [],
    bibliomancySavedIds: safeStringArray(parsed.bibliomancySavedIds, 400),
    bibliomancyAppliedIds: safeStringArray(parsed.bibliomancyAppliedIds, 400),
    savedItems: sanitizeSavedItemsList(parsed.savedItems),
    rewardedQuestionAt:
      parsed.rewardedQuestionAt &&
      typeof parsed.rewardedQuestionAt === 'object' &&
      !Array.isArray(parsed.rewardedQuestionAt)
        ? parsed.rewardedQuestionAt
        : {},
    rewardedActionIds: safeStringArray(parsed.rewardedActionIds, 2500),
    tutorialSeen: Boolean(parsed.tutorialSeen),
    activeStudyDates: safeStringArray(parsed.activeStudyDates, 366),
    rankHistory: Array.isArray(parsed.rankHistory) ? parsed.rankHistory.slice(-50) : [],
    xpRuleVersion:
      typeof parsed.xpRuleVersion === 'string' && parsed.xpRuleVersion.trim()
        ? parsed.xpRuleVersion.trim().slice(0, 24)
        : XP_RULE_VERSION,
    dailyGoalConfig:
      parsed.dailyGoalConfig &&
      typeof parsed.dailyGoalConfig === 'object' &&
      !Array.isArray(parsed.dailyGoalConfig)
        ? sanitizeDailyGoalConfig(parsed.dailyGoalConfig)
        : undefined,
    featuredAchievementIds: safeStringArray(parsed.featuredAchievementIds, 4),
    specialRecognitionIds: safeStringArray(parsed.specialRecognitionIds, 20),
    collectedFlashcardIds: safeStringArray(parsed.collectedFlashcardIds, 500),
    savedFlashcardIds: safeStringArray(parsed.savedFlashcardIds, 500),
    quickStudyReconciliations: Array.isArray(parsed.quickStudyReconciliations)
      ? parsed.quickStudyReconciliations
          .filter(
            (r): r is NonNullable<TeolearnState['quickStudyReconciliations']>[number] =>
              Boolean(r) &&
              typeof r === 'object' &&
              typeof r.reconciledAt === 'string' &&
              typeof r.xpGranted === 'number',
          )
          .slice(-20)
      : [],
    christianFormationProgress: normalizeFormationProgress(parsed.christianFormationProgress),
    christianFormationDiary: Array.isArray(parsed.christianFormationDiary)
      ? parsed.christianFormationDiary
          .filter(
            (e): e is NonNullable<TeolearnState['christianFormationDiary']>[number] =>
              Boolean(e) &&
              typeof e === 'object' &&
              typeof e.id === 'string' &&
              typeof e.content === 'string',
          )
          .slice(0, 500)
      : [],
    dailyActivityCounts:
      parsed.dailyActivityCounts &&
      typeof parsed.dailyActivityCounts === 'object' &&
      !Array.isArray(parsed.dailyActivityCounts)
        ? parsed.dailyActivityCounts
        : {},
    dailyTaskHistory: Array.isArray(parsed.dailyTaskHistory)
      ? parsed.dailyTaskHistory
          .filter(
            (h): h is NonNullable<TeolearnState['dailyTaskHistory']>[number] =>
              Boolean(h) &&
              typeof h === 'object' &&
              typeof h.date === 'string' &&
              typeof h.percent === 'number',
          )
          .slice(-30)
      : [],
    collectiblesData: normalizeCollectiblesState(parsed.collectiblesData),
    giftsProgress: normalizeGiftsProgress(
      parsed.giftsProgress,
      safeStringArray(parsed.rewardedActionIds, 2500),
    ),
    learningEvents: Array.isArray(parsed.learningEvents)
      ? parsed.learningEvents
          .filter(
            (ev): ev is NonNullable<TeolearnState['learningEvents']>[number] =>
              Boolean(ev) &&
              typeof ev === 'object' &&
              typeof ev.id === 'string' &&
              typeof ev.kind === 'string' &&
              typeof ev.title === 'string' &&
              typeof ev.origin === 'string' &&
              typeof ev.refId === 'string' &&
              typeof ev.date === 'string',
          )
          .slice(0, 120)
      : [],
    religiousPreference: normalizeReligiousPreference(parsed.religiousPreference),
    religiousPromptState: resolveEffectiveReligiousPromptState(
      parsed.religiousPreference,
      parsed.religiousPromptState,
    ),
    unlockedFrameIds: safeStringArray(parsed.unlockedFrameIds, 120).filter((id) =>
      isSafeEquippedFrameId(id),
    ),
    appReviewPromptState: normalizeAppReviewPromptState(parsed.appReviewPromptState),
  };

  if (hydrated.profile.equippedFrameId && !isSafeEquippedFrameId(hydrated.profile.equippedFrameId)) {
    hydrated.profile.equippedFrameId = null;
  }
  if (
    hydrated.profile.fallbackPermanentFrameId &&
    !isSafeEquippedFrameId(hydrated.profile.fallbackPermanentFrameId)
  ) {
    hydrated.profile.fallbackPermanentFrameId = null;
  }

  return migrateUserRankState(hydrated).state;
}
