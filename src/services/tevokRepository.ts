/**
 * TEVOK — Cloud Firestore Multi-Profile Repository
 *
 * Centralized cloud persistence for:
 * - Authenticated Google accounts (`/users/{uid}` + `/users/{uid}/private/{docId}`)
 * - Up to 3 strictly isolated profiles per account (`slot_1`, `slot_2`, `slot_3`)
 * - 4 partitioned study buckets per profile (`progress`, `quizzes`, `library`, `ministry`)
 * - Optimistic concurrency (`revision`), dirty-bucket writes, and cascade deletions
 */

import { User, deleteUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { createInitialState, hydrateState } from '../engine/storage';
import { TeolearnState, TranslationId } from '../types/teolearn';
import {
  db,
  handleFirestoreError,
  OperationType,
  reauthenticateGoogleUser,
} from './firebase';
import {
  CONSENT_VERSION,
  CookiePreferences,
  toFirestoreCookiePreferences,
} from './cookieConsent';
import {
  createProfileCreationTimestamps,
  PROFILE_AVATAR_CATALOG,
  validateBirthDate,
} from '../utils/profileIdentity';
import {
  buildCompletedReligiousPromptState,
  normalizeReligiousPreference,
  resolveEffectiveReligiousPromptState,
  type ReligiousPreference,
  type ReligiousPromptState,
} from '../data/religiousTraditionsData';
import {
  createDefaultProfilePhotoMeta,
  isSafeProfilePhotoDataUrl,
  MAX_RANKING_THUMB_DATA_URL_LEN,
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
  type ProfilePhotoDraft,
  type ProfilePhotoMediaDoc,
  type ProfilePhotoMeta,
} from '../utils/profilePhoto';
import { sanitizeSavedItemsList } from '../utils/savedItems';
import { getLocalDateKey } from '../utils/localDate';
import { normalizeAppReviewPromptState } from '../utils/qualityFeedback';
import { isSafeEquippedFrameId } from '../utils/profileFrames';
import { clearAdminAccessCache } from './adminAccess';
import {
  clearAllLeaderboardSyncFingerprints,
  clearQueuedLeaderboardWritesForAccount,
  deleteMyLeaderboardEntry,
  ensureInitialLeaderboardReadQueued,
  flushQueuedLeaderboardOperations,
  queueMyLeaderboardWrite,
} from './leaderboardService';

export const PROFILE_SLOTS = ['slot_1', 'slot_2', 'slot_3'] as const;
export type ProfileSlot = (typeof PROFILE_SLOTS)[number];
export const MAX_PROFILES_PER_ACCOUNT = 3;

export const STUDY_BUCKETS = ['progress', 'quizzes', 'library', 'ministry'] as const;
export type StudyBucketId = (typeof STUDY_BUCKETS)[number];

export { PROFILE_AVATAR_CATALOG as PROFILE_AVATARS };

export interface ProfileSummaryCard {
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  photoMeta?: ProfilePhotoMeta;
  profilePhotoUrl?: string | null;
  rankingThumbDataUrl?: string | null;
  equippedFrameId?: string | null;
  xp: number;
  rankTitle: string;
  streakDays: number;
  defaultTranslation: TranslationId;
  revision: number;
  migrationApplied: boolean;
  updatedAtIso: string;
}

export interface ProfileRevisions {
  profile: number;
  progress: number;
  quizzes: number;
  library: number;
  ministry: number;
}

export interface LoadedProfileBundle {
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  profilePhotoUrl?: string | null;
  rankingThumbDataUrl?: string | null;
  state: TeolearnState;
  revisions: ProfileRevisions;
  migrationApplied: boolean;
}

export interface CreateProfileInput {
  displayName: string;
  avatarId: string;
  defaultTranslation: TranslationId;
  dailyMinutes?: number;
  goal?: string;
  photoDraft?: ProfilePhotoDraft;
  religiousPreference?: ReligiousPreference | null;
}

export const SCHEMA_VERSION = 1;

const PROFILE_LIST_CACHE_TTL_MS = 2 * 60_000;
const PROFILE_BUNDLE_CACHE_TTL_MS = 5 * 60_000;
const profileListCache = new Map<string, { items: ProfileSummaryCard[]; fetchedAt: number }>();
const profileBundleCache = new Map<string, { bundle: LoadedProfileBundle; fetchedAt: number }>();
const profileMediaCache = new Map<string, ProfilePhotoMediaDoc | null>();
const verifiedSessionAccounts = new Set<string>();
const verifiedAccountConsentSignatures = new Map<string, string>();
const lastKnownActiveSlots = new Map<string, string>();

// In-flight request deduplication maps prevent concurrent duplicate Firestore calls
const inFlightAccountEnsure = new Map<string, Promise<void>>();
const inFlightProfileLists = new Map<string, Promise<ProfileSummaryCard[]>>();
const inFlightProfileLoads = new Map<string, Promise<LoadedProfileBundle>>();

function bundleCacheKey(uid: string, slot: ProfileSlot): string {
  return `${uid}:${slot}`;
}

export function getCachedProfilePhotoMedia(
  uid: string,
  slot: ProfileSlot,
): ProfilePhotoMediaDoc | null | undefined {
  return profileMediaCache.get(bundleCacheKey(uid, slot));
}

export async function loadProfilePhotoMedia(
  uid: string,
  slot: ProfileSlot,
): Promise<ProfilePhotoMediaDoc | null> {
  const key = bundleCacheKey(uid, slot);
  if (profileMediaCache.has(key)) {
    return profileMediaCache.get(key) ?? null;
  }
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'profile_media', slot));
    if (!snap.exists()) {
      profileMediaCache.set(key, null);
      return null;
    }
    const d = snap.data();
    const profilePhotoDataUrl = isSafeProfilePhotoDataUrl(d.profilePhotoDataUrl)
      ? d.profilePhotoDataUrl
      : '';
    const rankingThumbDataUrl = isSafeProfilePhotoDataUrl(
      d.rankingThumbDataUrl,
      MAX_RANKING_THUMB_DATA_URL_LEN,
    )
      ? d.rankingThumbDataUrl
      : '';
    if (!profilePhotoDataUrl || !rankingThumbDataUrl) {
      profileMediaCache.set(key, null);
      return null;
    }
    const parsed: ProfilePhotoMediaDoc = {
      profilePhotoDataUrl,
      rankingThumbDataUrl,
      updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
    };
    profileMediaCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function getCachedProfileBundle(
  uid: string,
  slot: ProfileSlot,
): LoadedProfileBundle | null {
  const entry = profileBundleCache.get(bundleCacheKey(uid, slot));
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > PROFILE_BUNDLE_CACHE_TTL_MS) {
    profileBundleCache.delete(bundleCacheKey(uid, slot));
    return null;
  }
  return entry.bundle;
}

export function setCachedProfileBundle(uid: string, slot: ProfileSlot, bundle: LoadedProfileBundle): void {
  profileBundleCache.set(bundleCacheKey(uid, slot), { bundle, fetchedAt: Date.now() });
}

export function invalidateProfileBundleCache(uid: string, slot?: ProfileSlot): void {
  if (slot) {
    profileBundleCache.delete(bundleCacheKey(uid, slot));
    return;
  }
  for (const key of profileBundleCache.keys()) {
    if (key.startsWith(`${uid}:`)) {
      profileBundleCache.delete(key);
    }
  }
}

export function invalidateProfileListCache(uid: string): void {
  profileListCache.delete(uid);
}

export function clearAccountFirestoreCaches(uid?: string): void {
  if (!uid) {
    profileListCache.clear();
    profileBundleCache.clear();
    verifiedSessionAccounts.clear();
    verifiedAccountConsentSignatures.clear();
    lastKnownActiveSlots.clear();
    inFlightAccountEnsure.clear();
    inFlightProfileLists.clear();
    inFlightProfileLoads.clear();
    clearAdminAccessCache();
    return;
  }
  profileListCache.delete(uid);
  invalidateProfileBundleCache(uid);
  verifiedSessionAccounts.delete(uid);
  verifiedAccountConsentSignatures.delete(uid);
  lastKnownActiveSlots.delete(uid);
  inFlightAccountEnsure.delete(uid);
  inFlightProfileLists.delete(uid);
  for (const key of inFlightProfileLoads.keys()) {
    if (key.startsWith(`${uid}:`)) {
      inFlightProfileLoads.delete(key);
    }
  }
  clearAdminAccessCache(uid);
}

/**
 * Recursively removes `undefined` properties so Firestore never rejects writes.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    if (value instanceof Timestamp || typeof (value as { toMillis?: unknown }).toMillis === 'function') {
      return value;
    }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      return value;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function findNextAvailableSlot(existingSlots: readonly string[]): ProfileSlot | null {
  for (const slot of PROFILE_SLOTS) {
    if (!existingSlots.includes(slot)) {
      return slot;
    }
  }
  return null;
}

export function buildProfileDocPayload(params: {
  uid: string;
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  state: TeolearnState;
  revision: number;
  migrationApplied: boolean;
  isCreate: boolean;
}): Record<string, unknown> {
  const { uid, slot, displayName, avatarId, state, revision, migrationApplied, isCreate } = params;
  const cleanName = (displayName || state.profile.name || 'Estudante').trim().slice(0, 60);
  const base: Record<string, unknown> = {
    ownerUid: uid,
    slot,
    displayName: cleanName,
    avatarId: (avatarId || 'scroll-gold').slice(0, 40),
    profile: stripUndefined({
      ...state.profile,
      name: cleanName,
      onboardingComplete: true,
      ...(state.profile.equippedFrameId !== undefined
        ? {
            equippedFrameId: isSafeEquippedFrameId(state.profile.equippedFrameId)
              ? state.profile.equippedFrameId
              : null,
          }
        : {}),
      ...(state.profile.fallbackPermanentFrameId !== undefined
        ? {
            fallbackPermanentFrameId: isSafeEquippedFrameId(state.profile.fallbackPermanentFrameId)
              ? state.profile.fallbackPermanentFrameId
              : null,
          }
        : {}),
    }),
    preferences: stripUndefined(state.preferences),
    xp: Math.max(0, Math.min(1_000_000, Math.floor(state.xp || 0))),
    streakDays: Math.max(0, Math.min(3650, Math.floor(state.streakDays || 0))),
    bestStreakDays: Math.max(0, Math.min(3650, Math.floor(state.bestStreakDays ?? state.streakDays ?? 1))),
    dailyReadingStreak: Math.max(0, Math.min(3650, Math.floor(state.dailyReadingStreak || 0))),
    lastActiveDate: (state.lastActiveDate || getLocalDateKey()).slice(0, 20),
    minutesStudiedToday: Math.max(0, Math.min(1440, Math.floor(state.minutesStudiedToday || 0))),
    activeStudyDates: Array.from(
      new Set((state.activeStudyDates ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))),
    )
      .sort()
      .slice(-500),
    xpHistory: (state.xpHistory ?? []).slice(-60),
    rankHistory: (state.rankHistory ?? []).slice(-50),
    tutorialSeen: Boolean(state.tutorialSeen),
    migrationApplied,
    revision,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: serverTimestamp(),
  };

  if (state.lastDailyReadingDate) {
    base.lastDailyReadingDate = state.lastDailyReadingDate.slice(0, 20);
  }
  if (isCreate) {
    base.createdAt = serverTimestamp();
  }
  return base;
}

export function buildStudyBucketPayload(params: {
  uid: string;
  slot: ProfileSlot;
  bucket: StudyBucketId;
  state: TeolearnState;
  revision: number;
}): Record<string, unknown> {
  const { uid, slot, bucket, state, revision } = params;
  const header = {
    ownerUid: uid,
    profileSlot: slot,
    bucket,
    revision,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: serverTimestamp(),
  };

  switch (bucket) {
    case 'progress': {
      const payload: Record<string, unknown> = {
        ...header,
        completedUnitIds: (state.completedUnitIds ?? []).slice(0, 500),
        readChapterIds: (state.readChapterIds ?? []).slice(0, 1500),
        readingHistory: (state.readingHistory ?? []).slice(0, 100),
        completedMissionIds: (state.completedMissionIds ?? []).slice(0, 500),
        masteredTermIds: (state.masteredTermIds ?? []).slice(0, 500),
        studiedCharacterIds: (state.studiedCharacterIds ?? []).slice(0, 500),
        studiedBookIds: (state.studiedBookIds ?? []).slice(0, 100),
        exploredPerspectiveIds: (state.exploredPerspectiveIds ?? []).slice(0, 200),
        proverbsCompletedDays: (state.proverbsCompletedDays ?? []).slice(0, 31),
        proverbsCompletedDates: (state.proverbsCompletedDates ?? []).slice(-400),
        prayedPrayerIds: (state.prayedPrayerIds ?? []).slice(0, 1000),
        dailyPsalmPrayedDates: (state.dailyPsalmPrayedDates ?? []).slice(-400),
        atlasVisitedPlaceIds: (state.atlasVisitedPlaceIds ?? []).slice(0, 300),
        unlockedAchievementIds: (state.unlockedAchievementIds ?? []).slice(0, 400),
        interestedATGroups: (state.interestedATGroups ?? []).slice(0, 50),
        dailyAssignedChapters: stripUndefined(state.dailyAssignedChapters ?? {}),
        dailyReadingDone: stripUndefined(state.dailyReadingDone ?? {}),
        dailyAssignedQuestionIds: stripUndefined(state.dailyAssignedQuestionIds ?? {}),
        chapterVisitedVerses: stripUndefined(state.chapterVisitedVerses ?? {}),
        lastBibleChapterId: (state.lastBibleChapterId || 'jhn-4').slice(0, 32),
        lastBibleVerse: Math.max(1, Math.min(200, Math.floor(state.lastBibleVerse || 1))),
        featuredAchievementIds: (state.featuredAchievementIds ?? []).slice(0, 4),
        specialRecognitionIds: (state.specialRecognitionIds ?? []).slice(0, 30),
        collectedFlashcardIds: (state.collectedFlashcardIds ?? []).slice(0, 500),
        savedFlashcardIds: (state.savedFlashcardIds ?? []).slice(0, 500),
        quickStudyReconciliations: (state.quickStudyReconciliations ?? []).slice(-20),
        dailyActivityCounts: stripUndefined(state.dailyActivityCounts ?? {}),
        dailyTaskHistory: (state.dailyTaskHistory ?? []).slice(-30),
      };
      if (state.dailyGoalConfig) payload.dailyGoalConfig = stripUndefined(state.dailyGoalConfig);
      if (state.christianFormationProgress) {
        payload.christianFormationProgress = stripUndefined(state.christianFormationProgress);
      }
      if (state.collectiblesData) {
        payload.collectiblesData = stripUndefined(state.collectiblesData);
      }
      if (state.achievementUnlockDates && Object.keys(state.achievementUnlockDates).length > 0) {
        payload.achievementUnlockDates = stripUndefined(state.achievementUnlockDates);
      }
      if (state.learningEvents && state.learningEvents.length > 0) {
        payload.learningEvents = (state.learningEvents ?? []).slice(0, 120);
      }
      if (state.unlockedFrameIds && state.unlockedFrameIds.length > 0) {
        payload.unlockedFrameIds = state.unlockedFrameIds
          .filter((id) => isSafeEquippedFrameId(id))
          .slice(0, 120);
      }
      if (state.dailyQuestionDate) payload.dailyQuestionDate = state.dailyQuestionDate;
      if (state.dailyQuestionOutcome) payload.dailyQuestionOutcome = state.dailyQuestionOutcome;
      return stripUndefined(payload);
    }
    case 'quizzes':
      return stripUndefined({
        ...header,
        attempts: (state.attempts ?? []).slice(0, 2000),
        reviews: (state.reviews ?? []).slice(0, 1000),
        learnedIdkQuestionIds: (state.learnedIdkQuestionIds ?? []).slice(0, 1000),
        rewardedQuestionAt: stripUndefined(state.rewardedQuestionAt ?? {}),
        rewardedActionIds: (state.rewardedActionIds ?? []).slice(0, 2500),
        truthMythAnswers: stripUndefined(state.truthMythAnswers ?? {}),
        fixationTestsCompleted: Math.max(0, Math.floor(state.fixationTestsCompleted || 0)),
        preachingQuizzesCompleted: Math.max(0, Math.floor(state.preachingQuizzesCompleted || 0)),
        oratoryQuizzesCompleted: Math.max(0, Math.floor(state.oratoryQuizzesCompleted || 0)),
        giftsQuizzesCompleted: Math.max(0, Math.floor(state.giftsQuizzesCompleted || 0)),
        oratoryDrillsCompleted: Math.max(0, Math.floor(state.oratoryDrillsCompleted || 0)),
      });
    case 'library': {
      const normalizedRelPref = normalizeReligiousPreference(state.religiousPreference);
      const effectivePromptState = resolveEffectiveReligiousPromptState(
        normalizedRelPref,
        state.religiousPromptState,
      );
      return stripUndefined({
        ...header,
        favorites: (state.favorites ?? []).slice(0, 1000),
        highlights: (state.highlights ?? []).slice(0, 2000),
        notes: (state.notes ?? []).slice(0, 1000),
        bookmarks: (state.bookmarks ?? []).slice(0, 500),
        journal: (state.journal ?? []).slice(0, 1000),
        savedDiscoveries: (state.savedDiscoveries ?? []).slice(0, 500),
        bibliomancySavedIds: (state.bibliomancySavedIds ?? []).slice(0, 400),
        bibliomancyAppliedIds: (state.bibliomancyAppliedIds ?? []).slice(0, 400),
        savedItems: sanitizeSavedItemsList(state.savedItems),
        christianFormationDiary: (state.christianFormationDiary ?? []).slice(0, 500),
        religiousPreference: normalizedRelPref ?? null,
        religiousPromptState: effectivePromptState,
        appReviewPromptState: normalizeAppReviewPromptState(state.appReviewPromptState),
      });
    }
    case 'ministry': {
      const payload: Record<string, unknown> = {
        ...header,
        sermons: (state.sermons ?? []).slice(0, 500),
        classSimulations: (state.classSimulations ?? []).slice(0, 500),
        giftAssessmentAnswers: stripUndefined(state.giftAssessmentAnswers ?? {}),
        readNotificationIds: (state.readNotificationIds ?? []).slice(-200),
      };
      if (state.giftsProgress) {
        payload.giftsProgress = stripUndefined(state.giftsProgress);
      }
      return stripUndefined(payload);
    }
  }
}

export function detectDirtyScopes(
  prev: TeolearnState,
  next: TeolearnState,
): { profile: boolean; buckets: StudyBucketId[] } {
  const profile =
    prev.profile !== next.profile ||
    prev.preferences !== next.preferences ||
    prev.xp !== next.xp ||
    prev.streakDays !== next.streakDays ||
    prev.bestStreakDays !== next.bestStreakDays ||
    prev.dailyReadingStreak !== next.dailyReadingStreak ||
    prev.lastActiveDate !== next.lastActiveDate ||
    prev.lastDailyReadingDate !== next.lastDailyReadingDate ||
    prev.minutesStudiedToday !== next.minutesStudiedToday ||
    prev.activeStudyDates !== next.activeStudyDates ||
    prev.xpHistory !== next.xpHistory ||
    prev.rankHistory !== next.rankHistory ||
    prev.tutorialSeen !== next.tutorialSeen;

  const buckets: StudyBucketId[] = [];
  if (
    prev.completedUnitIds !== next.completedUnitIds ||
    prev.readChapterIds !== next.readChapterIds ||
    prev.readingHistory !== next.readingHistory ||
    prev.completedMissionIds !== next.completedMissionIds ||
    prev.masteredTermIds !== next.masteredTermIds ||
    prev.studiedCharacterIds !== next.studiedCharacterIds ||
    prev.studiedBookIds !== next.studiedBookIds ||
    prev.exploredPerspectiveIds !== next.exploredPerspectiveIds ||
    prev.proverbsCompletedDays !== next.proverbsCompletedDays ||
    prev.proverbsCompletedDates !== next.proverbsCompletedDates ||
    prev.prayedPrayerIds !== next.prayedPrayerIds ||
    prev.dailyPsalmPrayedDates !== next.dailyPsalmPrayedDates ||
    prev.atlasVisitedPlaceIds !== next.atlasVisitedPlaceIds ||
    prev.unlockedAchievementIds !== next.unlockedAchievementIds ||
    prev.interestedATGroups !== next.interestedATGroups ||
    prev.dailyAssignedChapters !== next.dailyAssignedChapters ||
    prev.dailyReadingDone !== next.dailyReadingDone ||
    prev.dailyAssignedQuestionIds !== next.dailyAssignedQuestionIds ||
    prev.chapterVisitedVerses !== next.chapterVisitedVerses ||
    prev.dailyQuestionDate !== next.dailyQuestionDate ||
    prev.dailyQuestionOutcome !== next.dailyQuestionOutcome ||
    prev.lastBibleChapterId !== next.lastBibleChapterId ||
    prev.lastBibleVerse !== next.lastBibleVerse ||
    prev.dailyGoalConfig !== next.dailyGoalConfig ||
    prev.featuredAchievementIds !== next.featuredAchievementIds ||
    prev.specialRecognitionIds !== next.specialRecognitionIds ||
    prev.collectedFlashcardIds !== next.collectedFlashcardIds ||
    prev.savedFlashcardIds !== next.savedFlashcardIds ||
    prev.quickStudyReconciliations !== next.quickStudyReconciliations ||
    prev.christianFormationProgress !== next.christianFormationProgress ||
    prev.dailyActivityCounts !== next.dailyActivityCounts ||
    prev.dailyTaskHistory !== next.dailyTaskHistory ||
    prev.collectiblesData !== next.collectiblesData ||
    prev.achievementUnlockDates !== next.achievementUnlockDates ||
    prev.learningEvents !== next.learningEvents ||
    prev.unlockedFrameIds !== next.unlockedFrameIds
  ) {
    buckets.push('progress');
  }

  if (
    prev.attempts !== next.attempts ||
    prev.reviews !== next.reviews ||
    prev.learnedIdkQuestionIds !== next.learnedIdkQuestionIds ||
    prev.rewardedQuestionAt !== next.rewardedQuestionAt ||
    prev.rewardedActionIds !== next.rewardedActionIds ||
    prev.truthMythAnswers !== next.truthMythAnswers ||
    prev.fixationTestsCompleted !== next.fixationTestsCompleted ||
    prev.preachingQuizzesCompleted !== next.preachingQuizzesCompleted ||
    prev.oratoryQuizzesCompleted !== next.oratoryQuizzesCompleted ||
    prev.giftsQuizzesCompleted !== next.giftsQuizzesCompleted ||
    prev.oratoryDrillsCompleted !== next.oratoryDrillsCompleted
  ) {
    buckets.push('quizzes');
  }

  if (
    prev.favorites !== next.favorites ||
    prev.highlights !== next.highlights ||
    prev.notes !== next.notes ||
    prev.bookmarks !== next.bookmarks ||
    prev.journal !== next.journal ||
    prev.savedDiscoveries !== next.savedDiscoveries ||
    prev.bibliomancySavedIds !== next.bibliomancySavedIds ||
    prev.bibliomancyAppliedIds !== next.bibliomancyAppliedIds ||
    prev.savedItems !== next.savedItems ||
    prev.christianFormationDiary !== next.christianFormationDiary ||
    prev.religiousPreference !== next.religiousPreference ||
    prev.religiousPromptState !== next.religiousPromptState ||
    prev.appReviewPromptState !== next.appReviewPromptState
  ) {
    buckets.push('library');
  }

  if (
    prev.sermons !== next.sermons ||
    prev.classSimulations !== next.classSimulations ||
    prev.giftAssessmentAnswers !== next.giftAssessmentAnswers ||
    prev.giftsProgress !== next.giftsProgress ||
    prev.readNotificationIds !== next.readNotificationIds
  ) {
    buckets.push('ministry');
  }

  return { profile, buckets };
}

function timestampToIso(val: unknown): string {
  if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function ensureAccountDocuments(
  user: User,
  cookiePrefs?: CookiePreferences | null,
): Promise<void> {
  const incomingSignature = cookiePrefs
    ? JSON.stringify({
        essential: cookiePrefs.essential,
        preferences: cookiePrefs.preferences,
        analytics: cookiePrefs.analytics,
        version: CONSENT_VERSION,
      })
    : 'none';

  // Skip redundant boot reads/writes when already verified in this tab session with identical consent
  if (
    verifiedSessionAccounts.has(user.uid) &&
    (!cookiePrefs || verifiedAccountConsentSignatures.get(user.uid) === incomingSignature)
  ) {
    return;
  }

  const inflight = inFlightAccountEnsure.get(user.uid);
  if (inflight) {
    return inflight;
  }

  const run = (async () => {
    const userPath = `users/${user.uid}`;
    const piiPath = `users/${user.uid}/private/account_pii`;
    const userRef = doc(db, 'users', user.uid);
    const piiRef = doc(db, 'users', user.uid, 'private', 'account_pii');
    const isFirstSessionBoot = !verifiedSessionAccounts.has(user.uid);

    try {
      const snap = await getDoc(userRef);
      const displayName = (user.displayName || 'Usuário Tevok').trim().slice(0, 100);
      const photoURL = (user.photoURL || '').slice(0, 500);

      if (!snap.exists()) {
        const payload: Record<string, unknown> = {
          uid: user.uid,
          displayName,
          photoURL,
          activeProfileSlot: '',
          isAdmin: false,
          consentVersion: CONSENT_VERSION,
          schemaVersion: SCHEMA_VERSION,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (cookiePrefs) {
          payload.cookiePreferences = toFirestoreCookiePreferences(cookiePrefs);
        }
        await setDoc(userRef, payload);
        lastKnownActiveSlots.set(user.uid, '');
      } else {
        const existing = snap.data();
        if (typeof existing.activeProfileSlot === 'string') {
          lastKnownActiveSlots.set(user.uid, existing.activeProfileSlot);
        }
        const nameChanged = existing.displayName !== displayName;
        const photoChanged = existing.photoURL !== photoURL;
        const schemaChanged = existing.schemaVersion !== SCHEMA_VERSION;
        const incomingConsent = cookiePrefs ? toFirestoreCookiePreferences(cookiePrefs) : null;
        const consentChanged =
          Boolean(incomingConsent) &&
          (existing.consentVersion !== CONSENT_VERSION ||
            JSON.stringify(existing.cookiePreferences ?? null) !== JSON.stringify(incomingConsent));

        if (nameChanged || photoChanged || schemaChanged || consentChanged) {
          const updatePayload: Record<string, unknown> = {
            displayName,
            photoURL,
            schemaVersion: SCHEMA_VERSION,
            updatedAt: serverTimestamp(),
          };
          if (incomingConsent && consentChanged) {
            updatePayload.cookiePreferences = incomingConsent;
            updatePayload.consentVersion = CONSENT_VERSION;
          }
          await updateDoc(userRef, updatePayload);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }

    if (isFirstSessionBoot) {
      try {
        await setDoc(piiRef, {
          ownerUid: user.uid,
          email: user.email || '',
          emailVerified: Boolean(user.emailVerified),
          provider: 'google.com',
          lastLoginAt: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, piiPath);
      }

      await recordSecurityEvent(user.uid, 'login').catch(() => {
        // Audit event is best-effort and never blocks login
      });
      verifiedSessionAccounts.add(user.uid);
    }
    if (cookiePrefs) {
      verifiedAccountConsentSignatures.set(user.uid, incomingSignature);
    }
  })();

  inFlightAccountEnsure.set(user.uid, run);
  try {
    await run;
  } finally {
    inFlightAccountEnsure.delete(user.uid);
  }
}

export async function recordSecurityEvent(
  uid: string,
  eventType:
    | 'login'
    | 'profile_created'
    | 'profile_deleted'
    | 'migration_completed'
    | 'account_delete_requested'
    | 'consent_updated',
): Promise<void> {
  const path = `users/${uid}/private/security_events`;
  const ref = doc(db, 'users', uid, 'private', 'security_events');
  try {
    // Atomic server-side increment eliminates 1 redundant getDoc read per security event
    await setDoc(
      ref,
      {
        ownerUid: uid,
        lastEventType: eventType,
        lastEventAt: new Date().toISOString(),
        eventCount: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function recordMigrationLog(params: {
  uid: string;
  status: 'completed' | 'skipped' | 'failed';
  targetSlot: ProfileSlot | '';
  recordCount: number;
  source: string;
}): Promise<void> {
  const path = `users/${params.uid}/private/migration_log`;
  try {
    await setDoc(doc(db, 'users', params.uid, 'private', 'migration_log'), {
      ownerUid: params.uid,
      migrationStatus: params.status,
      migratedAt: new Date().toISOString(),
      targetSlot: params.targetSlot,
      recordCount: Math.max(0, Math.min(100000, Math.floor(params.recordCount))),
      source: params.source.slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveAccountCookiePreferences(
  uid: string,
  cookiePreferences: CookiePreferences,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      cookiePreferences: toFirestoreCookiePreferences(cookiePreferences),
      consentVersion: CONSENT_VERSION,
      updatedAt: serverTimestamp(),
    });
    await recordSecurityEvent(uid, 'consent_updated').catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function listUserProfiles(
  uid: string,
  options?: { forceRefresh?: boolean },
): Promise<ProfileSummaryCard[]> {
  if (!options?.forceRefresh) {
    const cached = profileListCache.get(uid);
    if (cached && Date.now() - cached.fetchedAt < PROFILE_LIST_CACHE_TTL_MS) {
      return cached.items;
    }
    const inflight = inFlightProfileLists.get(uid);
    if (inflight) {
      return inflight;
    }
  }

  const path = `users/${uid}/profiles`;
  const run = (async () => {
    try {
      const q = query(collection(db, 'users', uid, 'profiles'), limit(MAX_PROFILES_PER_ACCOUNT));
      const snap = await getDocs(q);
      const items: ProfileSummaryCard[] = [];
      snap.forEach((docSnap) => {
        const slot = docSnap.id as ProfileSlot;
        if (!PROFILE_SLOTS.includes(slot)) return;
        const d = docSnap.data();
        const photoMeta = normalizeProfilePhotoMeta(d.profile?.photoMeta);
        const rawFrameId = d.profile?.equippedFrameId;
        const rawFallbackFrameId = d.profile?.fallbackPermanentFrameId;
        const selectorFrameId =
          isSafeEquippedFrameId(rawFrameId) && !rawFrameId.startsWith('frame:ranking:')
            ? rawFrameId
            : isSafeEquippedFrameId(rawFallbackFrameId) &&
                !rawFallbackFrameId.startsWith('frame:ranking:')
              ? rawFallbackFrameId
              : null;
        items.push({
          slot,
          displayName: String(d.displayName || d.profile?.name || 'Perfil'),
          avatarId: String(d.avatarId || 'scroll-gold'),
          photoMeta,
          profilePhotoUrl:
            photoMeta.source === 'google' ? (photoMeta.googlePhotoUrl ?? null) : null,
          rankingThumbDataUrl: null,
          equippedFrameId: selectorFrameId,
          xp: typeof d.xp === 'number' ? d.xp : 0,
          rankTitle: String(d.profile?.algorithmRankTitle || 'Ferro V'),
          streakDays: typeof d.streakDays === 'number' ? d.streakDays : 1,
          defaultTranslation: (d.preferences?.defaultTranslation as TranslationId) || 'kja',
          revision: typeof d.revision === 'number' ? d.revision : 1,
          migrationApplied: Boolean(d.migrationApplied),
          updatedAtIso: timestampToIso(d.updatedAt),
        });
      });

      // Hydrate custom uploaded photos only for profiles with photoMeta.source === 'upload' (cached, max 3 slots)
      await Promise.all(
        items.map(async (item) => {
          if (item.photoMeta?.source !== 'upload') return;
          const media = await loadProfilePhotoMedia(uid, item.slot);
          if (media) {
            item.profilePhotoUrl = media.profilePhotoDataUrl;
            item.rankingThumbDataUrl = media.rankingThumbDataUrl;
          }
        }),
      );

      const sorted = items.sort((a, b) => PROFILE_SLOTS.indexOf(a.slot) - PROFILE_SLOTS.indexOf(b.slot));
      profileListCache.set(uid, { items: sorted, fetchedAt: Date.now() });
      void flushQueuedLeaderboardOperations({ uid, trigger: 'read' }).catch(() => {});
      return sorted;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  })();

  inFlightProfileLists.set(uid, run);
  try {
    return await run;
  } finally {
    inFlightProfileLists.delete(uid);
  }
}

export async function createUserProfile(
  uid: string,
  input: CreateProfileInput,
  migratedState?: TeolearnState | null,
): Promise<LoadedProfileBundle> {
  const existing = await listUserProfiles(uid);
  const nextSlot = findNextAvailableSlot(existing.map((p) => p.slot));
  if (!nextSlot) {
    throw new Error('Limite máximo de 3 perfis por conta Google atingido.');
  }

  const baseState = migratedState ? hydrateState(migratedState) : createInitialState();
  const cleanName = input.displayName.trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('Informe um nome válido para o perfil.');
  }

  baseState.profile.name = cleanName;
  baseState.profile.onboardingComplete = true;
  if (input.dailyMinutes) baseState.profile.dailyMinutes = input.dailyMinutes;
  if (input.goal) baseState.profile.goal = input.goal;
  baseState.preferences.defaultTranslation = input.defaultTranslation || 'kja';
  if (!migratedState) {
    baseState.xp = 0;
    const creationTs = createProfileCreationTimestamps();
    baseState.profile.joinedAt = creationTs.joinedAt;
    baseState.profile.createdLocalDate = creationTs.createdLocalDate;
  }

  const nowIso = new Date().toISOString();
  const normalizedRelPref = normalizeReligiousPreference(input.religiousPreference, nowIso);
  if (normalizedRelPref) {
    baseState.religiousPreference = normalizedRelPref;
    baseState.religiousPromptState = buildCompletedReligiousPromptState(
      baseState.religiousPromptState,
    );
  }

  const hasValidUpload =
    input.photoDraft?.source === 'upload' &&
    isSafeProfilePhotoDataUrl(input.photoDraft.customPhotoDataUrl) &&
    isSafeProfilePhotoDataUrl(
      input.photoDraft.rankingThumbDataUrl,
      MAX_RANKING_THUMB_DATA_URL_LEN,
    );

  const nextPhotoMeta = createDefaultProfilePhotoMeta({
    source: hasValidUpload
      ? 'upload'
      : input.photoDraft?.source === 'google'
      ? 'google'
      : 'none',
    googlePhotoUrl: input.photoDraft?.googlePhotoUrl,
    showPhotoInRanking: Boolean(input.photoDraft?.showPhotoInRanking),
    updatedAtIso: nowIso,
  });
  baseState.profile.photoMeta = nextPhotoMeta;

  const migrationApplied = Boolean(migratedState);
  const profilePath = `users/${uid}/profiles/${nextSlot}`;

  try {
    const batch = writeBatch(db);
    const profileRef = doc(db, 'users', uid, 'profiles', nextSlot);
    batch.set(
      profileRef,
      buildProfileDocPayload({
        uid,
        slot: nextSlot,
        displayName: cleanName,
        avatarId: input.avatarId || 'scroll-gold',
        state: baseState,
        revision: 1,
        migrationApplied,
        isCreate: true,
      }),
    );

    if (hasValidUpload && input.photoDraft?.customPhotoDataUrl && input.photoDraft?.rankingThumbDataUrl) {
      const mediaRef = doc(db, 'users', uid, 'profile_media', nextSlot);
      batch.set(mediaRef, {
        ownerUid: uid,
        slot: nextSlot,
        profilePhotoDataUrl: input.photoDraft.customPhotoDataUrl,
        rankingThumbDataUrl: input.photoDraft.rankingThumbDataUrl,
        updatedAtIso: nowIso,
        updatedAt: serverTimestamp(),
      });
    }

    for (const bucket of STUDY_BUCKETS) {
      const bucketRef = doc(db, 'users', uid, 'profiles', nextSlot, 'study_data', bucket);
      batch.set(
        bucketRef,
        buildStudyBucketPayload({
          uid,
          slot: nextSlot,
          bucket,
          state: baseState,
          revision: 1,
        }),
      );
    }

    batch.update(doc(db, 'users', uid), {
      activeProfileSlot: nextSlot,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, profilePath);
  }

  if (hasValidUpload && input.photoDraft?.customPhotoDataUrl && input.photoDraft?.rankingThumbDataUrl) {
    profileMediaCache.set(bundleCacheKey(uid, nextSlot), {
      profilePhotoDataUrl: input.photoDraft.customPhotoDataUrl,
      rankingThumbDataUrl: input.photoDraft.rankingThumbDataUrl,
      updatedAtIso: nowIso,
    });
  } else {
    profileMediaCache.set(bundleCacheKey(uid, nextSlot), null);
  }

  await recordSecurityEvent(
    uid,
    migrationApplied ? 'migration_completed' : 'profile_created',
  ).catch(() => {});

  const resolvedPhoto = resolveEffectiveProfilePhoto({
    photoMeta: nextPhotoMeta,
    customPhotoDataUrl: hasValidUpload ? input.photoDraft?.customPhotoDataUrl : null,
    displayName: cleanName,
  });

  await queueMyLeaderboardWrite({
    uid,
    slot: nextSlot,
    displayName: cleanName,
    avatarId: input.avatarId || 'scroll-gold',
    rankingThumbDataUrl: hasValidUpload ? input.photoDraft?.rankingThumbDataUrl : null,
    state: baseState,
  }).catch(() => {});
  void flushQueuedLeaderboardOperations({ uid, trigger: 'write' }).catch(() => {});

  const createdBundle: LoadedProfileBundle = {
    slot: nextSlot,
    displayName: cleanName,
    avatarId: input.avatarId || 'scroll-gold',
    profilePhotoUrl: resolvedPhoto.url,
    rankingThumbDataUrl: hasValidUpload ? input.photoDraft?.rankingThumbDataUrl ?? null : null,
    state: baseState,
    revisions: { profile: 1, progress: 1, quizzes: 1, library: 1, ministry: 1 },
    migrationApplied,
  };
  lastKnownActiveSlots.set(uid, nextSlot);
  invalidateProfileListCache(uid);
  setCachedProfileBundle(uid, nextSlot, createdBundle);
  return createdBundle;
}

/**
 * Lightweight single-document revision probe (1 read instead of 5) used by the sync engine
 * to verify whether another device updated this profile before downloading all 4 study buckets.
 */
export async function probeProfileRevision(
  uid: string,
  slot: ProfileSlot,
): Promise<{ exists: boolean; revision: number }> {
  const path = `users/${uid}/profiles/${slot}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'profiles', slot));
    if (!snap.exists()) {
      return { exists: false, revision: 0 };
    }
    const data = snap.data();
    void flushQueuedLeaderboardOperations({ uid, trigger: 'read' }).catch(() => {});
    return {
      exists: true,
      revision: typeof data.revision === 'number' ? data.revision : 1,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function loadProfileState(
  uid: string,
  slot: ProfileSlot,
  options?: { touchActiveSlot?: boolean },
): Promise<LoadedProfileBundle> {
  const loadKey = bundleCacheKey(uid, slot);
  const inflight = inFlightProfileLoads.get(loadKey);
  if (inflight) {
    return inflight;
  }

  const profilePath = `users/${uid}/profiles/${slot}`;
  const run = (async () => {
    try {
      const profileSnap = await getDoc(doc(db, 'users', uid, 'profiles', slot));
      if (!profileSnap.exists()) {
        invalidateProfileBundleCache(uid, slot);
        throw new Error('O perfil selecionado não foi encontrado na nuvem.');
      }

      const pData = profileSnap.data();
      const bucketsQuery = query(
        collection(db, 'users', uid, 'profiles', slot, 'study_data'),
        limit(STUDY_BUCKETS.length),
      );
      const bucketsSnap = await getDocs(bucketsQuery);

      const revisions: ProfileRevisions = {
        profile: typeof pData.revision === 'number' ? pData.revision : 1,
        progress: 0,
        quizzes: 0,
        library: 0,
        ministry: 0,
      };

      const rawProfileObj =
        pData.profile && typeof pData.profile === 'object'
          ? { ...(pData.profile as Record<string, unknown>) }
          : {};
      if (!rawProfileObj.joinedAt && pData.createdAt) {
        rawProfileObj.joinedAt = timestampToIso(pData.createdAt);
      }

      const merged: Record<string, unknown> = {
        profile: rawProfileObj,
        preferences: pData.preferences,
        xp: pData.xp,
        streakDays: pData.streakDays,
        bestStreakDays: pData.bestStreakDays,
        dailyReadingStreak: pData.dailyReadingStreak,
        lastActiveDate: pData.lastActiveDate,
        lastDailyReadingDate: pData.lastDailyReadingDate,
        minutesStudiedToday: pData.minutesStudiedToday,
        activeStudyDates: pData.activeStudyDates,
        xpHistory: pData.xpHistory,
        rankHistory: pData.rankHistory,
        tutorialSeen: pData.tutorialSeen,
      };

      bucketsSnap.forEach((bSnap) => {
        const id = bSnap.id as StudyBucketId;
        if (!STUDY_BUCKETS.includes(id)) return;
        const bData = bSnap.data();
        revisions[id] = typeof bData.revision === 'number' ? bData.revision : 1;
        for (const [k, v] of Object.entries(bData)) {
          if (
            k !== 'ownerUid' &&
            k !== 'profileSlot' &&
            k !== 'bucket' &&
            k !== 'revision' &&
            k !== 'schemaVersion' &&
            k !== 'updatedAt'
          ) {
            merged[k] = v;
          }
        }
      });

      const hydrated = hydrateState(merged as Partial<TeolearnState>);
      hydrated.profile.onboardingComplete = true;

      let mediaDoc: ProfilePhotoMediaDoc | null = null;
      if (hydrated.profile.photoMeta?.source === 'upload') {
        mediaDoc = await loadProfilePhotoMedia(uid, slot);
      }
      const resolvedPhoto = resolveEffectiveProfilePhoto({
        photoMeta: hydrated.profile.photoMeta,
        customPhotoDataUrl: mediaDoc?.profilePhotoDataUrl ?? null,
        displayName: String(pData.displayName || hydrated.profile.name || 'Perfil'),
      });

      // Only write activeProfileSlot when explicitly selecting a DIFFERENT profile slot
      if (options?.touchActiveSlot === true && lastKnownActiveSlots.get(uid) !== slot) {
        await updateDoc(doc(db, 'users', uid), {
          activeProfileSlot: slot,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
        lastKnownActiveSlots.set(uid, slot);
      }

      const bundle: LoadedProfileBundle = {
        slot,
        displayName: String(pData.displayName || hydrated.profile.name || 'Perfil'),
        avatarId: String(pData.avatarId || 'scroll-gold'),
        profilePhotoUrl: resolvedPhoto.url,
        rankingThumbDataUrl: mediaDoc?.rankingThumbDataUrl ?? null,
        state: hydrated,
        revisions,
        migrationApplied: Boolean(pData.migrationApplied),
      };
      setCachedProfileBundle(uid, slot, bundle);
      void ensureInitialLeaderboardReadQueued()
        .then(() => flushQueuedLeaderboardOperations({ uid, trigger: 'read' }))
        .catch(() => {});
      return bundle;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, profilePath);
    }
  })();

  inFlightProfileLoads.set(loadKey, run);
  try {
    return await run;
  } finally {
    inFlightProfileLoads.delete(loadKey);
  }
}

export async function saveProfileState(params: {
  uid: string;
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  state: TeolearnState;
  revisions: ProfileRevisions;
  migrationApplied: boolean;
  dirtyProfile: boolean;
  dirtyBuckets: StudyBucketId[];
}): Promise<{ revisions: ProfileRevisions; syncedAtIso: string }> {
  const {
    uid,
    slot,
    displayName,
    avatarId,
    state,
    revisions,
    migrationApplied,
    dirtyProfile,
    dirtyBuckets,
  } = params;

  if (!dirtyProfile && dirtyBuckets.length === 0) {
    return { revisions, syncedAtIso: new Date().toISOString() };
  }

  const nextRevisions: ProfileRevisions = { ...revisions };
  const path = `users/${uid}/profiles/${slot}`;

  try {
    const batch = writeBatch(db);

    if (dirtyProfile) {
      const nextRev = revisions.profile + 1;
      nextRevisions.profile = nextRev;
      const profileRef = doc(db, 'users', uid, 'profiles', slot);
      batch.update(
        profileRef,
        buildProfileDocPayload({
          uid,
          slot,
          displayName: state.profile.name || displayName,
          avatarId,
          state,
          revision: nextRev,
          migrationApplied,
          isCreate: false,
        }),
      );
    }

    for (const bucket of dirtyBuckets) {
      const currentRev = revisions[bucket];
      const nextRev = currentRev + 1;
      nextRevisions[bucket] = nextRev;
      const bucketRef = doc(db, 'users', uid, 'profiles', slot, 'study_data', bucket);
      const payload = buildStudyBucketPayload({
        uid,
        slot,
        bucket,
        state,
        revision: nextRev,
      });
      if (currentRev === 0) {
        batch.set(bucketRef, payload);
      } else {
        batch.update(bucketRef, payload);
      }
    }

    await batch.commit();
    const cachedMedia = getCachedProfilePhotoMedia(uid, slot);
    const resolvedPhoto = resolveEffectiveProfilePhoto({
      photoMeta: state.profile.photoMeta,
      customPhotoDataUrl: cachedMedia?.profilePhotoDataUrl ?? null,
      displayName: state.profile.name || displayName,
    });
    const updatedBundle: LoadedProfileBundle = {
      slot,
      displayName: state.profile.name || displayName,
      avatarId,
      profilePhotoUrl: resolvedPhoto.url,
      rankingThumbDataUrl: cachedMedia?.rankingThumbDataUrl ?? null,
      state,
      revisions: nextRevisions,
      migrationApplied,
    };
    setCachedProfileBundle(uid, slot, updatedBundle);
    if (dirtyProfile) {
      invalidateProfileListCache(uid);
      await queueMyLeaderboardWrite({
        uid,
        slot,
        displayName: state.profile.name || displayName,
        avatarId,
        rankingThumbDataUrl: cachedMedia?.rankingThumbDataUrl ?? null,
        state,
      }).catch(() => {});
    }
    void flushQueuedLeaderboardOperations({ uid, trigger: 'write' }).catch(() => {});
    return {
      revisions: nextRevisions,
      syncedAtIso: new Date().toISOString(),
    };
  } catch (err) {
    invalidateProfileBundleCache(uid, slot);
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateProfileIdentity(params: {
  uid: string;
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  birthDate?: string | null;
  photoDraft?: ProfilePhotoDraft;
  religiousPreference?: ReligiousPreference | null;
}): Promise<{
  displayName: string;
  avatarId: string;
  birthDate?: string;
  photoMeta: ProfilePhotoMeta;
  profilePhotoUrl: string | null;
  rankingThumbDataUrl: string | null;
  religiousPreference?: ReligiousPreference | null;
  religiousPromptState?: ReligiousPromptState;
  revisions: ProfileRevisions;
}> {
  const { uid, slot, displayName, avatarId, birthDate, photoDraft, religiousPreference } = params;
  const cleanName = displayName.trim().slice(0, 60);
  if (!cleanName) throw new Error('O nome do perfil não pode ficar vazio.');

  let nextBirthDate = undefined as string | null | undefined;
  if (birthDate === null || birthDate === '') {
    nextBirthDate = null;
  } else if (typeof birthDate === 'string' && birthDate.trim()) {
    const check = validateBirthDate(birthDate.trim());
    if (!check.ok) throw new Error(check.error);
    nextBirthDate = check.isoDate;
  }

  const path = `users/${uid}/profiles/${slot}`;
  try {
    // Reuse fresh in-memory bundle (0 reads) before falling back to a network load
    const bundle = getCachedProfileBundle(uid, slot) ?? (await loadProfileState(uid, slot));
    const nowIso = new Date().toISOString();
    const updatedProfile = {
      ...bundle.state.profile,
      name: cleanName,
    };
    if (nextBirthDate === null) {
      delete updatedProfile.birthDate;
    } else if (typeof nextBirthDate === 'string') {
      updatedProfile.birthDate = nextBirthDate;
    }

    let nextPhotoMeta = normalizeProfilePhotoMeta(updatedProfile.photoMeta);
    let nextMediaDoc: ProfilePhotoMediaDoc | null =
      getCachedProfilePhotoMedia(uid, slot) ??
      (nextPhotoMeta.source === 'upload' ? await loadProfilePhotoMedia(uid, slot) : null);

    if (photoDraft) {
      const hasValidNewUpload =
        photoDraft.source === 'upload' &&
        isSafeProfilePhotoDataUrl(photoDraft.customPhotoDataUrl) &&
        isSafeProfilePhotoDataUrl(photoDraft.rankingThumbDataUrl, MAX_RANKING_THUMB_DATA_URL_LEN);

      if (photoDraft.source === 'upload' && hasValidNewUpload) {
        const mediaRef = doc(db, 'users', uid, 'profile_media', slot);
        await setDoc(mediaRef, {
          ownerUid: uid,
          slot,
          profilePhotoDataUrl: photoDraft.customPhotoDataUrl!,
          rankingThumbDataUrl: photoDraft.rankingThumbDataUrl!,
          updatedAtIso: nowIso,
          updatedAt: serverTimestamp(),
        });
        nextMediaDoc = {
          profilePhotoDataUrl: photoDraft.customPhotoDataUrl!,
          rankingThumbDataUrl: photoDraft.rankingThumbDataUrl!,
          updatedAtIso: nowIso,
        };
        profileMediaCache.set(bundleCacheKey(uid, slot), nextMediaDoc);
      } else if (photoDraft.source !== 'upload') {
        // Clean up cold media document if user removed photo or switched to Google photo
        if (nextPhotoMeta.source === 'upload' || nextMediaDoc) {
          const delBatch = writeBatch(db);
          delBatch.delete(doc(db, 'users', uid, 'profile_media', slot));
          await delBatch.commit().catch(() => {});
        }
        nextMediaDoc = null;
        profileMediaCache.set(bundleCacheKey(uid, slot), null);
      }

      nextPhotoMeta = createDefaultProfilePhotoMeta({
        source:
          photoDraft.source === 'upload' && nextMediaDoc
            ? 'upload'
            : photoDraft.source === 'google'
            ? 'google'
            : 'none',
        googlePhotoUrl: photoDraft.googlePhotoUrl,
        showPhotoInRanking: Boolean(photoDraft.showPhotoInRanking),
        updatedAtIso: nowIso,
      });
      updatedProfile.photoMeta = nextPhotoMeta;
    }

    const dirtyBuckets: StudyBucketId[] = [];
    const nextState: TeolearnState = {
      ...bundle.state,
      profile: updatedProfile,
    };

    if (religiousPreference !== undefined) {
      nextState.religiousPreference = religiousPreference
        ? normalizeReligiousPreference(religiousPreference, nowIso)
        : null;
      nextState.religiousPromptState = buildCompletedReligiousPromptState(
        bundle.state.religiousPromptState,
      );
      dirtyBuckets.push('library');
    }

    const saved = await saveProfileState({
      uid,
      slot,
      displayName: cleanName,
      avatarId,
      state: nextState,
      revisions: bundle.revisions,
      migrationApplied: bundle.migrationApplied,
      dirtyProfile: true,
      dirtyBuckets,
    });
    invalidateProfileListCache(uid);

    const resolvedPhoto = resolveEffectiveProfilePhoto({
      photoMeta: nextPhotoMeta,
      customPhotoDataUrl: nextMediaDoc?.profilePhotoDataUrl ?? null,
      displayName: cleanName,
    });

    return {
      displayName: cleanName,
      avatarId,
      birthDate: updatedProfile.birthDate,
      photoMeta: nextPhotoMeta,
      profilePhotoUrl: resolvedPhoto.url,
      rankingThumbDataUrl: nextMediaDoc?.rankingThumbDataUrl ?? null,
      religiousPreference: nextState.religiousPreference,
      religiousPromptState: nextState.religiousPromptState,
      revisions: saved.revisions,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteProfileCascade(uid: string, slot: ProfileSlot): Promise<void> {
  const path = `users/${uid}/profiles/${slot}`;
  try {
    const batch = writeBatch(db);
    for (const bucket of STUDY_BUCKETS) {
      batch.delete(doc(db, 'users', uid, 'profiles', slot, 'study_data', bucket));
    }
    batch.delete(doc(db, 'users', uid, 'profile_media', slot));
    batch.delete(doc(db, 'users', uid, 'profiles', slot));
    batch.update(doc(db, 'users', uid), {
      activeProfileSlot: '',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    // Verify deletion on server
    const check = await getDoc(doc(db, 'users', uid, 'profiles', slot));
    if (check.exists()) {
      throw new Error('Falha ao confirmar a remoção completa do perfil na nuvem.');
    }

    lastKnownActiveSlots.set(uid, '');
    profileMediaCache.delete(bundleCacheKey(uid, slot));
    invalidateProfileBundleCache(uid, slot);
    invalidateProfileListCache(uid);
    await deleteMyLeaderboardEntry(uid, slot);
    await recordSecurityEvent(uid, 'profile_deleted').catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteAccountCascade(user: User): Promise<void> {
  const uid = user.uid;
  // Reauthenticate first to satisfy Firebase Auth recent-login security requirement
  await reauthenticateGoogleUser(user);
  await recordSecurityEvent(uid, 'account_delete_requested').catch(() => {});

  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    for (const slot of PROFILE_SLOTS) {
      for (const bucket of STUDY_BUCKETS) {
        batch.delete(doc(db, 'users', uid, 'profiles', slot, 'study_data', bucket));
      }
      batch.delete(doc(db, 'users', uid, 'profile_media', slot));
      batch.delete(doc(db, 'users', uid, 'profiles', slot));
    }
    for (const privateDoc of ['account_pii', 'migration_log', 'security_events']) {
      batch.delete(doc(db, 'users', uid, 'private', privateDoc));
    }
    batch.delete(doc(db, 'users', uid));
    await batch.commit();
    await Promise.allSettled(PROFILE_SLOTS.map((slot) => deleteMyLeaderboardEntry(uid, slot)));
    await clearQueuedLeaderboardWritesForAccount(uid).catch(() => {});
    clearAllLeaderboardSyncFingerprints();
    clearAccountFirestoreCaches(uid);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }

  // Delete Firebase Auth account permanently
  await deleteUser(user);
}
