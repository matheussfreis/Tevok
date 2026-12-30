/**
 * Tevok — Type-Aware 3-Way Conflict Resolver
 *
 * Replaces blind last-write-wins overwrites with deterministic, domain-aware
 * merging when two devices modify the same Tevok profile concurrently:
 *
 * - Append-only logs (`attempts`, `readingHistory`, `xpHistory`): deduplicated union
 * - Entity collections (`notes`, `bookmarks`, `sermons`, `journal`, `favorites`,
 *   `highlights`, `reviews`, `savedDiscoveries`, `classSimulations`, `pendingRewards`,
 *   `rankHistory`): 3-way merge by ID (preserves additions from BOTH devices, respects
 *   explicit deletions relative to `base`, and selects newer version when both edited)
 * - Progress sets (`readChapterIds`, `completedUnitIds`, `unlockedAchievementIds`, etc.):
 *   union without losing progress from either device
 * - Monotonic counters (`xp`, `bestStreakDays`, etc.): non-overlapping additive XP delta
 *   and `Math.max` for counters, keeping backend authority bounds intact
 * - Profile & preferences: 3-way field-level merge (keeps untouched remote fields)
 */

import { TeolearnState } from '../types/teolearn';
import type { FormationTopicProgress } from '../data/christianFormationTypes';
import { FORMATION_JOURNEYS, FORMATION_TOPIC_BY_ID } from '../data/christianFormationData';
import { mergeGiftsProgressStates } from '../data/giftsThemesData';
import {
  areReligiousPreferencesEqual,
  normalizeReligiousPreference,
} from '../data/religiousTraditionsData';
import { hydrateState } from '../engine/storage';
import { canonicalizeStudiedCharacterIds } from '../utils/characterProgress';
import { SyncOperationType } from './encryptedSyncQueue';

function unionStrings(a: string[] | undefined, b: string[] | undefined, maxItems = 2000): string[] {
  const set = new Set<string>();
  for (const item of a ?? []) set.add(item);
  for (const item of b ?? []) set.add(item);
  return Array.from(set).slice(0, maxItems);
}

function unionNumbers(a: number[] | undefined, b: number[] | undefined): number[] {
  const set = new Set<number>();
  for (const item of a ?? []) set.add(item);
  for (const item of b ?? []) set.add(item);
  return Array.from(set).sort((x, y) => x - y);
}

function mergeKeyedCollection<T>(
  base: T[] | undefined,
  local: T[] | undefined,
  remote: T[] | undefined,
  getKey: (item: T) => string,
  getTimestamp?: (item: T) => string,
  maxItems = 1000,
): T[] {
  const baseMap = new Map<string, T>();
  for (const item of base ?? []) baseMap.set(getKey(item), item);

  const localMap = new Map<string, T>();
  for (const item of local ?? []) localMap.set(getKey(item), item);

  const remoteMap = new Map<string, T>();
  for (const item of remote ?? []) remoteMap.set(getKey(item), item);

  const allKeys = new Set<string>([
    ...remoteMap.keys(),
    ...localMap.keys(),
  ]);

  const result: T[] = [];
  for (const key of allKeys) {
    const inBase = baseMap.has(key);
    const localItem = localMap.get(key);
    const remoteItem = remoteMap.get(key);

    if (localItem && !remoteItem) {
      // Added locally OR deleted remotely
      if (!inBase) {
        result.push(localItem);
      } else {
        // Existed in base and removed remotely: keep only if modified locally after base
        const baseSerialized = JSON.stringify(baseMap.get(key));
        if (JSON.stringify(localItem) !== baseSerialized) {
          result.push(localItem);
        }
      }
      continue;
    }

    if (remoteItem && !localItem) {
      // Added remotely OR deleted locally
      if (!inBase) {
        result.push(remoteItem);
      } else {
        // Existed in base and deleted locally: keep remote only if remote modified it
        const baseSerialized = JSON.stringify(baseMap.get(key));
        if (JSON.stringify(remoteItem) !== baseSerialized) {
          result.push(remoteItem);
        }
      }
      continue;
    }

    if (localItem && remoteItem) {
      const localJson = JSON.stringify(localItem);
      const remoteJson = JSON.stringify(remoteItem);
      if (localJson === remoteJson) {
        result.push(remoteItem);
      } else if (inBase) {
        const baseJson = JSON.stringify(baseMap.get(key));
        if (localJson !== baseJson && remoteJson === baseJson) {
          result.push(localItem);
        } else if (remoteJson !== baseJson && localJson === baseJson) {
          result.push(remoteItem);
        } else if (getTimestamp) {
          result.push(getTimestamp(localItem) >= getTimestamp(remoteItem) ? localItem : remoteItem);
        } else {
          result.push(localItem);
        }
      } else if (getTimestamp) {
        result.push(getTimestamp(localItem) >= getTimestamp(remoteItem) ? localItem : remoteItem);
      } else {
        result.push(localItem);
      }
    }
  }

  return result.slice(0, maxItems);
}

function mergeAppendOnly<T>(
  local: T[] | undefined,
  remote: T[] | undefined,
  getKey: (item: T) => string,
  maxItems = 1500,
): T[] {
  const map = new Map<string, T>();
  for (const item of remote ?? []) {
    map.set(getKey(item), item);
  }
  for (const item of local ?? []) {
    map.set(getKey(item), item);
  }
  const merged = Array.from(map.values());
  return merged.length > maxItems ? merged.slice(merged.length - maxItems) : merged;
}

function mergeShallowRecord<T extends Record<string, unknown>>(
  base: T,
  local: T,
  remote: T,
): T {
  const result: Record<string, unknown> = { ...remote };
  const keys = new Set<string>([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)]);
  for (const k of keys) {
    const baseVal = base[k];
    const localVal = local[k];
    const remoteVal = remote[k];
    const localChanged = JSON.stringify(localVal) !== JSON.stringify(baseVal);
    const remoteChanged = JSON.stringify(remoteVal) !== JSON.stringify(baseVal);

    if (localChanged && !remoteChanged) {
      result[k] = localVal;
    } else if (!localChanged && remoteChanged) {
      result[k] = remoteVal;
    } else if (localChanged && remoteChanged) {
      result[k] = localVal !== undefined ? localVal : remoteVal;
    }
  }
  return result as T;
}

function mergeStringMap<V>(
  base: Record<string, V> | undefined,
  local: Record<string, V> | undefined,
  remote: Record<string, V> | undefined,
): Record<string, V> {
  return mergeShallowRecord(
    (base ?? {}) as Record<string, unknown>,
    (local ?? {}) as Record<string, unknown>,
    (remote ?? {}) as Record<string, unknown>,
  ) as Record<string, V>;
}

function mergeChapterVisitedVerses(
  local: Record<string, number[]> | undefined,
  remote: Record<string, number[]> | undefined,
): Record<string, number[]> {
  const keys = new Set<string>([...Object.keys(remote ?? {}), ...Object.keys(local ?? {})]);
  const out: Record<string, number[]> = {};
  for (const k of keys) {
    out[k] = unionNumbers(remote?.[k], local?.[k]);
  }
  return out;
}

function mergeDailyReadingDone(
  local: Record<string, string[]> | undefined,
  remote: Record<string, string[]> | undefined,
): Record<string, string[]> {
  const keys = new Set<string>([...Object.keys(remote ?? {}), ...Object.keys(local ?? {})]);
  const out: Record<string, string[]> = {};
  for (const k of keys) {
    out[k] = unionStrings(remote?.[k], local?.[k], 32);
  }
  return out;
}

function mergeDailyActivityCounts(
  local: Record<string, Record<string, number>> | undefined,
  remote: Record<string, Record<string, number>> | undefined,
): Record<string, Record<string, number>> {
  const dates = Array.from(
    new Set<string>([...Object.keys(remote ?? {}), ...Object.keys(local ?? {})]),
  )
    .sort()
    .slice(-30);
  const out: Record<string, Record<string, number>> = {};
  for (const d of dates) {
    const rDay = remote?.[d] ?? {};
    const lDay = local?.[d] ?? {};
    const mods = new Set<string>([...Object.keys(rDay), ...Object.keys(lDay)]);
    const mergedDay: Record<string, number> = {};
    for (const m of mods) {
      mergedDay[m] = Math.max(Number(rDay[m]) || 0, Number(lDay[m]) || 0);
    }
    out[d] = mergedDay;
  }
  return out;
}

function mergeFormationTopicStates(
  remoteStates: Record<string, FormationTopicProgress> | undefined,
  localStates: Record<string, FormationTopicProgress> | undefined,
  completedTopicsSet: Set<string>,
): Record<string, FormationTopicProgress> {
  const keys = new Set<string>([
    ...Object.keys(remoteStates ?? {}),
    ...Object.keys(localStates ?? {}),
  ]);
  const out: Record<string, FormationTopicProgress> = {};
  for (const tid of keys) {
    const r = remoteStates?.[tid];
    const l = localStates?.[tid];
    if (!r && !l) continue;
    const isCompleted =
      completedTopicsSet.has(tid) || r?.status === 'completed' || l?.status === 'completed';
    if (r && !l) {
      out[tid] = isCompleted ? { ...r, status: 'completed', progressPercent: 100 } : r;
      continue;
    }
    if (l && !r) {
      out[tid] = isCompleted ? { ...l, status: 'completed', progressPercent: 100 } : l;
      continue;
    }
    if (r && l) {
      const winner =
        isCompleted
          ? (l.completedAtIso || r.completedAtIso ? (l.status === 'completed' ? l : r) : l.updatedAtIso >= r.updatedAtIso ? l : r)
          : l.updatedAtIso > r.updatedAtIso
          ? l
          : r.updatedAtIso > l.updatedAtIso
          ? r
          : l.currentStep >= r.currentStep
          ? l
          : r;
      const earliestStart =
        l.startedAtIso && r.startedAtIso
          ? l.startedAtIso <= r.startedAtIso
            ? l.startedAtIso
            : r.startedAtIso
          : l.startedAtIso ?? r.startedAtIso;
      const totalSteps = Math.max(l.totalSteps || 5, r.totalSteps || 5);
      const maxStepWhenDone = Math.max(0, totalSteps - 1);
      const resolvedStep = isCompleted
        ? maxStepWhenDone
        : Math.max(winner.currentStep, l.updatedAtIso === r.updatedAtIso ? Math.max(l.currentStep, r.currentStep) : winner.currentStep);
      out[tid] = {
        ...winner,
        totalSteps,
        currentStep: resolvedStep,
        status: isCompleted ? 'completed' : winner.status === 'completed' ? 'in_progress' : winner.status,
        progressPercent: isCompleted
          ? 100
          : Math.round(((resolvedStep + 1) / Math.max(1, totalSteps)) * 100),
        startedAtIso: earliestStart,
        completedAtIso: isCompleted ? (l.completedAtIso ?? r.completedAtIso ?? winner.updatedAtIso) : undefined,
      };
    }
  }
  return out;
}

export interface ConflictMergeResult {
  mergedState: TeolearnState;
  hadConcurrentChanges: boolean;
  conflictDetails: string[];
}

/**
 * Deterministic 3-way type-aware merge between `base` (last common state),
 * `local` (device changes queued offline/during failure), and `remote` (latest Firestore state).
 */
export function mergeTeolearnStates(
  baseInput: TeolearnState,
  localInput: TeolearnState,
  remoteInput: TeolearnState,
): ConflictMergeResult {
  const base = hydrateState(baseInput);
  const local = hydrateState(localInput);
  const remote = hydrateState(remoteInput);

  const conflictDetails: string[] = [];
  const remoteDiffersFromBase = JSON.stringify(remote) !== JSON.stringify(base);

  if (!remoteDiffersFromBase) {
    return {
      mergedState: local,
      hadConcurrentChanges: false,
      conflictDetails: [],
    };
  }

  // Compute additive XP delta safely while deduplicating overlapping idempotent Formation/QuickStudy actions
  const baseActions = new Set(base.rewardedActionIds ?? []);
  const localActions = new Set(local.rewardedActionIds ?? []);
  const remoteActions = new Set(remote.rewardedActionIds ?? []);
  let overlappingActionXp = 0;
  for (const key of localActions) {
    if (baseActions.has(key) || !remoteActions.has(key)) continue;
    if (key.startsWith('fc:topic:')) {
      const tid = key.slice('fc:topic:'.length);
      const topic = FORMATION_TOPIC_BY_ID.get(tid);
      overlappingActionXp += topic ? Math.min(18, Math.max(8, topic.xpReward || 12)) : 12;
    } else if (key.startsWith('fc:journey:')) {
      const jid = key.slice('fc:journey:'.length);
      const journey = FORMATION_JOURNEYS.find((j) => j.id === jid);
      if (journey) overlappingActionXp += journey.completionXpBonus;
    } else if (key.startsWith('quick_study:')) {
      overlappingActionXp += 10;
    } else if (key.startsWith('study:gift_study:')) {
      overlappingActionXp += 12;
    } else if (key.startsWith('study:gift_theme:')) {
      overlappingActionXp += 20;
    }
  }
  const localXpDelta = Math.max(0, local.xp - base.xp);
  const remoteXpDelta = Math.max(0, remote.xp - base.xp);
  const rawMergedXp = base.xp + localXpDelta + remoteXpDelta - overlappingActionXp;
  const mergedXp = Math.min(1_000_000, Math.max(local.xp, remote.xp, rawMergedXp));
  if (localXpDelta > 0 && remoteXpDelta > 0) {
    conflictDetails.push(`XP combinado (+${localXpDelta} local e +${remoteXpDelta} remoto)`);
  }

  const mergedNotes = mergeKeyedCollection(
    base.notes,
    local.notes,
    remote.notes,
    (n) => n.id,
    (n) => n.createdAt,
    1000,
  );
  if (mergedNotes.length > Math.max(local.notes.length, remote.notes.length)) {
    conflictDetails.push('Anotações preservadas de ambos os dispositivos');
  }

  const mergedAttempts = mergeAppendOnly(
    local.attempts,
    remote.attempts,
    (a) => `${a.questionId}|${a.timestamp}`,
    1500,
  );
  if (mergedAttempts.length > Math.max(local.attempts.length, remote.attempts.length)) {
    conflictDetails.push('Respostas de quizzes preservadas de ambos os dispositivos');
  }

  const mergedReadChapters = unionStrings(remote.readChapterIds, local.readChapterIds, 1500);
  if (mergedReadChapters.length > Math.max(local.readChapterIds.length, remote.readChapterIds.length)) {
    conflictDetails.push('Capítulos lidos combinados sem perda');
  }

  const mergedBookmarks = mergeKeyedCollection(
    base.bookmarks,
    local.bookmarks,
    remote.bookmarks,
    (b) => b.id,
    (b) => b.createdAt,
    500,
  );

  const mergedSermons = mergeKeyedCollection(
    base.sermons,
    local.sermons,
    remote.sermons,
    (s) => s.id,
    (s) => s.updatedAt,
    500,
  );

  const mergedJournal = mergeKeyedCollection(
    base.journal,
    local.journal,
    remote.journal,
    (j) => j.id,
    (j) => j.createdAt,
    1000,
  );

  const mergedFavorites = mergeKeyedCollection(
    base.favorites,
    local.favorites,
    remote.favorites,
    (f) => f.key,
    (f) => f.createdAt,
    1000,
  );

  const mergedHighlights = mergeKeyedCollection(
    base.highlights,
    local.highlights,
    remote.highlights,
    (h) => h.key,
    undefined,
    2000,
  );

  const mergedReviews = mergeKeyedCollection(
    base.reviews,
    local.reviews,
    remote.reviews,
    (r) => r.id,
    (r) => r.lastReviewedAt || r.dueAt,
    1000,
  );

  const mergedSavedDiscoveries = mergeKeyedCollection(
    base.savedDiscoveries,
    local.savedDiscoveries,
    remote.savedDiscoveries,
    (d) => d.id,
    (d) => d.createdAt,
    500,
  );

  const mergedClassSimulations = mergeKeyedCollection(
    base.classSimulations,
    local.classSimulations,
    remote.classSimulations,
    (c) => c.id,
    (c) => c.createdAt,
    500,
  );

  const mergedSavedItems = mergeKeyedCollection(
    base.savedItems,
    local.savedItems,
    remote.savedItems,
    (s) => s.id,
    (s) => s.savedAt,
    500,
  );

  const baseBibSet = new Set(base.bibliomancySavedIds ?? []);
  const localBibSet = new Set(local.bibliomancySavedIds ?? []);
  const remoteBibSet = new Set(remote.bibliomancySavedIds ?? []);
  const mergedBibliomancySavedIds: string[] = [];
  for (const id of [...(local.bibliomancySavedIds ?? []), ...(remote.bibliomancySavedIds ?? [])]) {
    if (mergedBibliomancySavedIds.includes(id)) continue;
    const inBase = baseBibSet.has(id);
    const inLocal = localBibSet.has(id);
    const inRemote = remoteBibSet.has(id);
    if (inLocal && inRemote) {
      mergedBibliomancySavedIds.push(id);
    } else if (!inBase && (inLocal || inRemote)) {
      // Added on one device
      mergedBibliomancySavedIds.push(id);
    }
    // If inBase && (!inLocal || !inRemote), it was explicitly removed on one device -> omit
    if (mergedBibliomancySavedIds.length >= 300) break;
  }

  const mergedPendingRewards = mergeKeyedCollection(
    base.pendingRewards,
    local.pendingRewards,
    remote.pendingRewards,
    (r) => r.id,
    undefined,
    200,
  );

  const mergedRankHistory = mergeKeyedCollection(
    base.rankHistory,
    local.rankHistory,
    remote.rankHistory,
    (r) => `${r.rankTitle}|${r.badgeLabel}|${r.date}|${r.xp}`,
    (r) => r.date,
    200,
  );

  const mergedReadingHistory = mergeAppendOnly(
    local.readingHistory,
    remote.readingHistory,
    (h) => `${h.chapterId}|${h.visitedAt}`,
    100,
  );

  const mergedXpHistory = mergeAppendOnly(
    local.xpHistory,
    remote.xpHistory,
    (x) => `${x.date}|${x.label}|${x.xp}`,
    365,
  );

  const mergedProfile = mergeShallowRecord(
    base.profile as unknown as Record<string, unknown>,
    local.profile as unknown as Record<string, unknown>,
    remote.profile as unknown as Record<string, unknown>,
  ) as unknown as TeolearnState['profile'];
  const mergedSeenIntros: Record<string, boolean> = {};
  for (const source of [remote.profile?.seenIntros, local.profile?.seenIntros]) {
    if (!source) continue;
    for (const [k, v] of Object.entries(source)) {
      if (v === true) mergedSeenIntros[k] = true;
    }
  }
  if (Object.keys(mergedSeenIntros).length > 0) {
    mergedProfile.seenIntros = mergedSeenIntros;
  }

  const localBest = local.profile?.bestRankingPosition;
  const remoteBest = remote.profile?.bestRankingPosition;
  const validLocalBest =
    typeof localBest === 'number' && Number.isFinite(localBest) && localBest >= 1 && localBest <= 100
      ? Math.floor(localBest)
      : null;
  const validRemoteBest =
    typeof remoteBest === 'number' && Number.isFinite(remoteBest) && remoteBest >= 1 && remoteBest <= 100
      ? Math.floor(remoteBest)
      : null;
  if (validLocalBest !== null && (validRemoteBest === null || validLocalBest < validRemoteBest)) {
    mergedProfile.bestRankingPosition = validLocalBest;
    if (local.profile?.bestRankingMedalId) {
      mergedProfile.bestRankingMedalId = local.profile.bestRankingMedalId;
    }
  } else if (validRemoteBest !== null) {
    mergedProfile.bestRankingPosition = validRemoteBest;
    if (remote.profile?.bestRankingMedalId) {
      mergedProfile.bestRankingMedalId = remote.profile.bestRankingMedalId;
    }
  }
  if (remote.profile?.joinedAt) {
    mergedProfile.joinedAt = remote.profile.joinedAt;
  }
  if (remote.profile?.createdLocalDate) {
    mergedProfile.createdLocalDate = remote.profile.createdLocalDate;
  } else if (local.profile?.createdLocalDate) {
    mergedProfile.createdLocalDate = local.profile.createdLocalDate;
  }

  // Explicitly preserve ornament selection changes (including explicit `null` when cleared locally)
  const baseEquippedFrame = base.profile?.equippedFrameId ?? null;
  const localEquippedFrame = local.profile?.equippedFrameId ?? null;
  const remoteEquippedFrame = remote.profile?.equippedFrameId ?? null;
  if (localEquippedFrame !== baseEquippedFrame) {
    mergedProfile.equippedFrameId = localEquippedFrame;
  } else if (remoteEquippedFrame !== baseEquippedFrame) {
    mergedProfile.equippedFrameId = remoteEquippedFrame;
  } else if (local.profile && 'equippedFrameId' in local.profile) {
    mergedProfile.equippedFrameId = localEquippedFrame;
  } else if (remote.profile && 'equippedFrameId' in remote.profile) {
    mergedProfile.equippedFrameId = remoteEquippedFrame;
  }

  const baseFallbackFrame = base.profile?.fallbackPermanentFrameId ?? null;
  const localFallbackFrame = local.profile?.fallbackPermanentFrameId ?? null;
  const remoteFallbackFrame = remote.profile?.fallbackPermanentFrameId ?? null;
  if (localFallbackFrame !== baseFallbackFrame) {
    mergedProfile.fallbackPermanentFrameId = localFallbackFrame;
  } else if (remoteFallbackFrame !== baseFallbackFrame) {
    mergedProfile.fallbackPermanentFrameId = remoteFallbackFrame;
  } else if (local.profile && 'fallbackPermanentFrameId' in local.profile) {
    mergedProfile.fallbackPermanentFrameId = localFallbackFrame;
  } else if (remote.profile && 'fallbackPermanentFrameId' in remote.profile) {
    mergedProfile.fallbackPermanentFrameId = remoteFallbackFrame;
  }

  const mergedPreferences = mergeShallowRecord(
    base.preferences as unknown as Record<string, unknown>,
    local.preferences as unknown as Record<string, unknown>,
    remote.preferences as unknown as Record<string, unknown>,
  ) as unknown as TeolearnState['preferences'];

  const mergedFormationCompletedTopics = unionStrings(
    remote.christianFormationProgress?.completedTopicIds,
    local.christianFormationProgress?.completedTopicIds,
    100,
  );
  const mergedLearningEvents = mergeAppendOnly(
    remote.learningEvents,
    local.learningEvents,
    (e) => e.id,
    120,
  ).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  const merged = hydrateState({
    ...remote,
    profile: mergedProfile,
    preferences: mergedPreferences,
    xp: mergedXp,
    streakDays: Math.max(remote.streakDays, local.streakDays),
    bestStreakDays: Math.max(remote.bestStreakDays ?? 1, local.bestStreakDays ?? 1),
    lastActiveDate:
      local.lastActiveDate >= remote.lastActiveDate ? local.lastActiveDate : remote.lastActiveDate,
    minutesStudiedToday: Math.max(remote.minutesStudiedToday, local.minutesStudiedToday),
    completedUnitIds: unionStrings(remote.completedUnitIds, local.completedUnitIds, 500),
    readChapterIds: mergedReadChapters,
    readingHistory: mergedReadingHistory,
    favorites: mergedFavorites,
    highlights: mergedHighlights,
    notes: mergedNotes,
    attempts: mergedAttempts,
    reviews: mergedReviews,
    unlockedAchievementIds: unionStrings(
      remote.unlockedAchievementIds,
      local.unlockedAchievementIds,
      400,
    ),
    completedMissionIds: unionStrings(remote.completedMissionIds, local.completedMissionIds, 500),
    masteredTermIds: unionStrings(remote.masteredTermIds, local.masteredTermIds, 500),
    studiedCharacterIds: canonicalizeStudiedCharacterIds(
      unionStrings(remote.studiedCharacterIds, local.studiedCharacterIds, 500),
    ).ids,
    studiedBookIds: unionStrings(remote.studiedBookIds, local.studiedBookIds, 100),
    exploredPerspectiveIds: unionStrings(
      remote.exploredPerspectiveIds,
      local.exploredPerspectiveIds,
      200,
    ),
    readNotificationIds: unionStrings(remote.readNotificationIds, local.readNotificationIds, 500),
    interestedATGroups: unionStrings(remote.interestedATGroups, local.interestedATGroups, 100),
    xpHistory: mergedXpHistory,
    fixationTestsCompleted: Math.max(
      remote.fixationTestsCompleted ?? 0,
      local.fixationTestsCompleted ?? 0,
    ),
    sermons: mergedSermons,
    journal: mergedJournal,
    savedDiscoveries: mergedSavedDiscoveries,
    classSimulations: mergedClassSimulations,
    giftAssessmentAnswers: mergeStringMap(
      base.giftAssessmentAnswers,
      local.giftAssessmentAnswers,
      remote.giftAssessmentAnswers,
    ),
    truthMythAnswers: mergeStringMap(
      base.truthMythAnswers,
      local.truthMythAnswers,
      remote.truthMythAnswers,
    ),
    atlasVisitedPlaceIds: unionStrings(
      remote.atlasVisitedPlaceIds,
      local.atlasVisitedPlaceIds,
      200,
    ),
    oratoryDrillsCompleted: Math.max(
      remote.oratoryDrillsCompleted ?? 0,
      local.oratoryDrillsCompleted ?? 0,
    ),
    preachingQuizzesCompleted: Math.max(
      remote.preachingQuizzesCompleted ?? 0,
      local.preachingQuizzesCompleted ?? 0,
    ),
    oratoryQuizzesCompleted: Math.max(
      remote.oratoryQuizzesCompleted ?? 0,
      local.oratoryQuizzesCompleted ?? 0,
    ),
    giftsQuizzesCompleted: Math.max(
      remote.giftsQuizzesCompleted ?? 0,
      local.giftsQuizzesCompleted ?? 0,
    ),
    lastBibleChapterId:
      local.lastBibleChapterId !== base.lastBibleChapterId
        ? local.lastBibleChapterId
        : remote.lastBibleChapterId,
    lastBibleVerse:
      local.lastBibleVerse !== base.lastBibleVerse ? local.lastBibleVerse : remote.lastBibleVerse,
    bookmarks: mergedBookmarks,
    dailyReadingDone: mergeDailyReadingDone(
      local.dailyReadingDone,
      remote.dailyReadingDone,
    ),
    dailyAssignedChapters: mergeStringMap(
      base.dailyAssignedChapters,
      local.dailyAssignedChapters,
      remote.dailyAssignedChapters,
    ),
    dailyAssignedQuestionIds: mergeStringMap(
      base.dailyAssignedQuestionIds,
      local.dailyAssignedQuestionIds,
      remote.dailyAssignedQuestionIds,
    ),
    chapterVisitedVerses: mergeChapterVisitedVerses(
      local.chapterVisitedVerses,
      remote.chapterVisitedVerses,
    ),
    proverbsCompletedDays: unionNumbers(remote.proverbsCompletedDays, local.proverbsCompletedDays),
    proverbsCompletedDates: unionStrings(
      remote.proverbsCompletedDates,
      local.proverbsCompletedDates,
      500,
    ),
    dailyReadingStreak: Math.max(remote.dailyReadingStreak ?? 0, local.dailyReadingStreak ?? 0),
    prayedPrayerIds: unionStrings(remote.prayedPrayerIds, local.prayedPrayerIds, 500),
    dailyPsalmPrayedDates: unionStrings(
      remote.dailyPsalmPrayedDates,
      local.dailyPsalmPrayedDates,
      500,
    ),
    learnedIdkQuestionIds: unionStrings(
      remote.learnedIdkQuestionIds,
      local.learnedIdkQuestionIds,
      500,
    ),
    pendingRewards: mergedPendingRewards,
    bibliomancySavedIds: mergedBibliomancySavedIds,
    bibliomancyAppliedIds: unionStrings(
      remote.bibliomancyAppliedIds,
      local.bibliomancyAppliedIds,
      200,
    ),
    savedItems: mergedSavedItems,
    rewardedQuestionAt: mergeStringMap(
      base.rewardedQuestionAt,
      local.rewardedQuestionAt,
      remote.rewardedQuestionAt,
    ),
    rewardedActionIds: unionStrings(remote.rewardedActionIds, local.rewardedActionIds, 2500),
    tutorialSeen: Boolean(remote.tutorialSeen || local.tutorialSeen),
    activeStudyDates: unionStrings(remote.activeStudyDates, local.activeStudyDates, 1000),
    rankHistory: mergedRankHistory,
    dailyGoalConfig:
      JSON.stringify(local.dailyGoalConfig) !== JSON.stringify(base.dailyGoalConfig)
        ? local.dailyGoalConfig
        : remote.dailyGoalConfig,
    achievementUnlockDates: mergeStringMap(
      base.achievementUnlockDates,
      local.achievementUnlockDates,
      remote.achievementUnlockDates,
    ),
    featuredAchievementIds:
      JSON.stringify(local.featuredAchievementIds) !== JSON.stringify(base.featuredAchievementIds)
        ? (local.featuredAchievementIds ?? []).slice(0, 4)
        : (remote.featuredAchievementIds ?? []).slice(0, 4),
    specialRecognitionIds: unionStrings(
      remote.specialRecognitionIds,
      local.specialRecognitionIds,
      30,
    ),
    unlockedFrameIds: unionStrings(
      remote.unlockedFrameIds,
      local.unlockedFrameIds,
      120,
    ),
    collectedFlashcardIds: unionStrings(
      remote.collectedFlashcardIds,
      local.collectedFlashcardIds,
      500,
    ),
    savedFlashcardIds: unionStrings(
      remote.savedFlashcardIds,
      local.savedFlashcardIds,
      500,
    ),
    quickStudyReconciliations: mergeAppendOnly(
      local.quickStudyReconciliations,
      remote.quickStudyReconciliations,
      (r) => `${r.reconciledAt}:${r.studiesCredited}:${r.xpGranted}`,
      20,
    ),
    christianFormationProgress: {
      completedTopicIds: mergedFormationCompletedTopics,
      startedJourneyIds: unionStrings(
        remote.christianFormationProgress?.startedJourneyIds,
        local.christianFormationProgress?.startedJourneyIds,
        30,
      ),
      completedJourneyIds: unionStrings(
        remote.christianFormationProgress?.completedJourneyIds,
        local.christianFormationProgress?.completedJourneyIds,
        30,
      ),
      completedChallengeIds: unionStrings(
        remote.christianFormationProgress?.completedChallengeIds,
        local.christianFormationProgress?.completedChallengeIds,
        100,
      ),
      selfReflections: mergeKeyedCollection(
        base.christianFormationProgress?.selfReflections,
        local.christianFormationProgress?.selfReflections,
        remote.christianFormationProgress?.selfReflections,
        (r) => r.topicId,
        (r) => r.date,
        100,
      ),
      personalGoals: mergeKeyedCollection(
        base.christianFormationProgress?.personalGoals,
        local.christianFormationProgress?.personalGoals,
        remote.christianFormationProgress?.personalGoals,
        (g) => g.id,
        (g) => g.completedAtIso ?? g.createdAtIso,
        60,
      ),
      topicStates: mergeFormationTopicStates(
        remote.christianFormationProgress?.topicStates,
        local.christianFormationProgress?.topicStates,
        new Set(mergedFormationCompletedTopics),
      ),
      lastVisitedTopicId:
        local.christianFormationProgress?.lastVisitedTopicId ??
        remote.christianFormationProgress?.lastVisitedTopicId,
      lastVisitedJourneyId:
        local.christianFormationProgress?.lastVisitedJourneyId ??
        remote.christianFormationProgress?.lastVisitedJourneyId,
    },
    learningEvents: mergedLearningEvents,
    christianFormationDiary: mergeKeyedCollection(
      base.christianFormationDiary,
      local.christianFormationDiary,
      remote.christianFormationDiary,
      (e) => e.id,
      (e) => e.createdAtIso,
      500,
    ),
    dailyActivityCounts: mergeDailyActivityCounts(
      local.dailyActivityCounts,
      remote.dailyActivityCounts,
    ),
    dailyTaskHistory: mergeKeyedCollection(
      base.dailyTaskHistory,
      local.dailyTaskHistory,
      remote.dailyTaskHistory,
      (h) => h.date,
      (h) => h.date,
      30,
    ),
    collectiblesData: {
      migrationVersion: Math.max(
        remote.collectiblesData?.migrationVersion ?? 0,
        local.collectiblesData?.migrationVersion ?? 0,
      ),
      unlockedIds: unionStrings(
        remote.collectiblesData?.unlockedIds,
        local.collectiblesData?.unlockedIds,
        1000,
      ),
      savedIds: unionStrings(
        remote.collectiblesData?.savedIds,
        local.collectiblesData?.savedIds,
        1000,
      ),
      reviewedIds: unionStrings(
        remote.collectiblesData?.reviewedIds,
        local.collectiblesData?.reviewedIds,
        1000,
      ),
      recentUnlocks: mergeAppendOnly(
        local.collectiblesData?.recentUnlocks,
        remote.collectiblesData?.recentUnlocks,
        (u) => u.id,
        30,
      ),
      migratedAtIso:
        remote.collectiblesData?.migratedAtIso ?? local.collectiblesData?.migratedAtIso,
      lastMigratedLegacyCount: Math.max(
        remote.collectiblesData?.lastMigratedLegacyCount ?? 0,
        local.collectiblesData?.lastMigratedLegacyCount ?? 0,
      ),
    },
    giftsProgress: mergeGiftsProgressStates(remote.giftsProgress, local.giftsProgress),
    religiousPreference: !areReligiousPreferencesEqual(
      local.religiousPreference,
      base.religiousPreference,
    )
      ? normalizeReligiousPreference(local.religiousPreference) ?? null
      : normalizeReligiousPreference(remote.religiousPreference) ?? null,
    religiousPromptState: (() => {
      const rank: Record<string, number> = {
        pending: 0,
        snoozed: 1,
        dismissed: 2,
        completed: 3,
      };
      const l = local.religiousPromptState;
      const r = remote.religiousPromptState;
      if (!l) return r;
      if (!r) return l;
      return (rank[l.status] ?? 0) >= (rank[r.status] ?? 0) ? l : r;
    })(),
  });

  return {
    mergedState: merged,
    hadConcurrentChanges: true,
    conflictDetails,
  };
}

/**
 * Classifies what kind of mutation occurred between two Tevok states.
 */
export function inferSyncOperationType(
  prev: TeolearnState,
  next: TeolearnState,
): SyncOperationType {
  if (next.attempts.length !== prev.attempts.length) return 'quiz_completed';
  if (
    next.notes.length !== prev.notes.length ||
    next.journal.length !== prev.journal.length ||
    next.sermons.length !== prev.sermons.length ||
    (next.bookmarks?.length ?? 0) !== (prev.bookmarks?.length ?? 0) ||
    (next.savedItems?.length ?? 0) !== (prev.savedItems?.length ?? 0) ||
    (next.christianFormationDiary?.length ?? 0) !== (prev.christianFormationDiary?.length ?? 0)
  ) {
    return 'note_updated';
  }
  if (
    next.readChapterIds.length !== prev.readChapterIds.length ||
    next.completedUnitIds.length !== prev.completedUnitIds.length ||
    next.xp !== prev.xp
  ) {
    return 'progress_updated';
  }
  if (
    JSON.stringify(next.profile) !== JSON.stringify(prev.profile) ||
    JSON.stringify(next.preferences) !== JSON.stringify(prev.preferences)
  ) {
    return 'profile_updated';
  }
  return 'state_snapshot_patch';
}
