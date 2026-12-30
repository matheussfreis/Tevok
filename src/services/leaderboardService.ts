/**
 * Tevok — Global Top 100 Leaderboard Service (Queued-Sync Architecture)
 *
 * Read & write cost guarantees:
 * - Zero `onSnapshot` listeners.
 * - Zero `setInterval` polling and zero 4-hour automatic refresh timers.
 * - Opening Rank (`load`) or Profile (`getCachedOnly`) NEVER triggers standalone
 *   Firestore reads or writes; it serves IndexedDB cache immediately and places
 *   refresh requests in a persistent local queue.
 * - Both ranking reads (`pendingRead`) and profile ranking writes (`pendingWrites`)
 *   remain queued in IndexedDB (`tevok_local_state_v1` / `leaderboard_cache`) and
 *   drain strictly alongside real database reads or writes (`tevokRepository`).
 * - Stores strictly non-PII data (`ownerUid` is kept only for Firestore Security Rules
 *   enforcement and is completely stripped from `PublicLeaderboardEntry` UI projections).
 * - When `rankingVisibility === 'anonymous'`, `displayName` and `avatarId` are anonymized
 *   in the stored Firestore document itself (not just hidden visually).
 */

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import { isLegacyRankString, resolveRankFromXp } from '../utils/rankSystem';
import type { TeolearnState } from '../types/teolearn';
import {
  ANONYMOUS_AVATAR_ID,
  ANONYMOUS_DISPLAY_NAME,
  buildTop100Leaderboard,
  computeLeaderboardSyncFingerprint,
  extractPublicStatsFromState,
  findCurrentUserEntry,
  LEADERBOARD_MAX_ENTRIES,
  makeLeaderboardEntryId,
  type PublicLeaderboardEntry,
  type RankingVisibility,
  type RawLeaderboardEntry,
} from '../utils/leaderboard';
import { resolveCreationDateKey } from '../utils/profileIdentity';
import {
  isSafeProfilePhotoUrl,
  MAX_RANKING_THUMB_DATA_URL_LEN,
  resolveRankingPhotoUrl,
} from '../utils/profilePhoto';
import { isSafeEquippedFrameId } from '../utils/profileFrames';
import {
  localAppDb,
  type LocalLeaderboardCacheRecord,
  type QueuedLeaderboardWritePayload,
  type QueuedLeaderboardWriteRecord,
} from './localAppDb';
import type { ProfileSlot } from './tevokRepository';

export const LEADERBOARD_COLLECTION = 'leaderboard_entries';
export const LEADERBOARD_CACHE_KEY = 'global_top_100';

/** Cooldown after a failed refresh to prevent repeated retry loops during DB bursts. */
export const LEADERBOARD_FAILURE_COOLDOWN_MS = 15 * 60 * 1000;

export type LeaderboardFetchSource =
  | 'cache_fresh'
  | 'cache_queued'
  | 'firestore'
  | 'cache_stale_error'
  | 'cache_cooldown'
  | 'empty_error';

export interface LeaderboardLoadResult {
  readonly entries: PublicLeaderboardEntry[];
  readonly currentUserEntry: PublicLeaderboardEntry | null;
  readonly fetchedAtMs: number | null;
  readonly nextRefreshAtMs: number | null;
  readonly source: LeaderboardFetchSource;
  readonly isStale: boolean;
  readonly queuedReadPending: boolean;
  readonly pendingWritesCount: number;
  readonly errorMessage: string | null;
}

export interface LeaderboardQueueFlushSummary {
  readonly didWriteCount: number;
  readonly didRead: boolean;
  readonly remainingWritesCount: number;
  readonly pendingRead: boolean;
  readonly errorMessage: string | null;
}

export interface LeaderboardCacheAdapter {
  load(): Promise<LocalLeaderboardCacheRecord | null>;
  save(record: LocalLeaderboardCacheRecord): Promise<void>;
  clear(): Promise<void>;
}

export interface LeaderboardServiceDeps {
  readonly cache: LeaderboardCacheAdapter;
  readonly fetchRemoteTop100: () => Promise<RawLeaderboardEntry[]>;
  readonly writeRemoteEntry?: (
    entryId: string,
    payload: QueuedLeaderboardWritePayload,
  ) => Promise<void>;
  readonly now?: () => number;
}

export interface QueueLeaderboardWriteParams {
  readonly uid: string;
  readonly slot: ProfileSlot;
  readonly displayName: string;
  readonly avatarId: string;
  readonly rankingThumbDataUrl?: string | null;
  readonly accountGooglePhotoUrl?: string | null;
  readonly state: TeolearnState;
  readonly force?: boolean;
}

const defaultCacheAdapter: LeaderboardCacheAdapter = {
  load: () => localAppDb.loadLeaderboardCache(LEADERBOARD_CACHE_KEY),
  save: (record) => localAppDb.saveLeaderboardCache(record),
  clear: () => localAppDb.clearLeaderboardCache(LEADERBOARD_CACHE_KEY),
};

async function fetchRemoteTop100FromFirestore(): Promise<RawLeaderboardEntry[]> {
  const colRef = collection(db, LEADERBOARD_COLLECTION);
  const q = query(
    colRef,
    where('isPublic', '==', true),
    orderBy('xp', 'desc'),
    limit(LEADERBOARD_MAX_ENTRIES),
  );
  const snap = await getDocs(q);
  const rows: RawLeaderboardEntry[] = [];
  snap.forEach((docSnap) => {
    const d = docSnap.data();
    rows.push({
      entryId: docSnap.id,
      displayName: typeof d.displayName === 'string' ? d.displayName : 'Estudante Tevok',
      avatarId: typeof d.avatarId === 'string' ? d.avatarId : 'scroll-gold',
      photoUrl:
        !d.isAnonymous && isSafeProfilePhotoUrl(d.photoUrl, MAX_RANKING_THUMB_DATA_URL_LEN)
          ? d.photoUrl
          : undefined,
      isAnonymous: Boolean(d.isAnonymous),
      xp: typeof d.xp === 'number' && Number.isFinite(d.xp) ? Math.max(0, Math.floor(d.xp)) : 0,
      rankBadgeLabel: (() => {
        const xpVal = typeof d.xp === 'number' && Number.isFinite(d.xp) ? Math.max(0, Math.floor(d.xp)) : 0;
        const rawBadge = typeof d.rankBadgeLabel === 'string' ? d.rankBadgeLabel : '';
        return !rawBadge || isLegacyRankString(rawBadge) ? resolveRankFromXp(xpVal).badgeLabel : rawBadge;
      })(),
      rankTitle: (() => {
        const xpVal = typeof d.xp === 'number' && Number.isFinite(d.xp) ? Math.max(0, Math.floor(d.xp)) : 0;
        const rawTitle = typeof d.rankTitle === 'string' ? d.rankTitle : '';
        return !rawTitle || isLegacyRankString(rawTitle) ? resolveRankFromXp(xpVal).fullTitle : rawTitle;
      })(),
      createdAtIso: typeof d.createdAtIso === 'string' ? d.createdAtIso : '',
      createdLocalDate:
        typeof d.createdLocalDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.createdLocalDate)
          ? d.createdLocalDate
          : undefined,
      bestRankingPosition:
        typeof d.bestRankingPosition === 'number' ? d.bestRankingPosition : undefined,
      bestRankingMedalId:
        typeof d.bestRankingMedalId === 'string' ? d.bestRankingMedalId : undefined,
      publicStats:
        d.publicStats && typeof d.publicStats === 'object'
          ? {
              readChapters: Number((d.publicStats as Record<string, unknown>).readChapters) || 0,
              completedLessons:
                Number((d.publicStats as Record<string, unknown>).completedLessons) || 0,
              achievements: Number((d.publicStats as Record<string, unknown>).achievements) || 0,
              streakDays: Number((d.publicStats as Record<string, unknown>).streakDays) || 0,
              studyDays: Number((d.publicStats as Record<string, unknown>).studyDays) || 0,
            }
          : undefined,
      featuredAchievementIds: Array.isArray(d.featuredAchievementIds)
        ? (d.featuredAchievementIds as unknown[])
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .slice(0, 4)
        : [],
      equippedFrameId:
        !d.isAnonymous && isSafeEquippedFrameId(d.equippedFrameId)
          ? d.equippedFrameId
          : undefined,
      updatedAtIso:
        d.updatedAt && typeof d.updatedAt.toDate === 'function'
          ? d.updatedAt.toDate().toISOString()
          : undefined,
    });
  });
  return rows;
}

async function writeRemoteLeaderboardEntryToFirestore(
  entryId: string,
  payload: QueuedLeaderboardWritePayload,
): Promise<void> {
  await setDoc(
    doc(db, LEADERBOARD_COLLECTION, entryId),
    {
      ...payload,
      updatedAt: serverTimestamp(),
    },
    { merge: false },
  );
}

export function buildQueuedLeaderboardWrite(params: QueueLeaderboardWriteParams): {
  entryId: string;
  fingerprint: string;
  payload: QueuedLeaderboardWritePayload;
  rawEntry: RawLeaderboardEntry;
} {
  const { uid, slot, displayName, avatarId, state } = params;
  const entryId = makeLeaderboardEntryId(uid, slot);
  const visibility: RankingVisibility =
    state.profile.rankingVisibility === 'anonymous' ? 'anonymous' : 'visible';
  const level = evaluateRankProgress(state);
  const publicStats = extractPublicStatsFromState(state);
  const effectiveXp = Math.max(0, Math.min(1_000_000, Math.floor(state.xp || 0)));
  const bestPos =
    typeof state.profile.bestRankingPosition === 'number' &&
    state.profile.bestRankingPosition >= 1 &&
    state.profile.bestRankingPosition <= LEADERBOARD_MAX_ENTRIES
      ? Math.floor(state.profile.bestRankingPosition)
      : undefined;

  const createdLocalDate =
    resolveCreationDateKey({
      createdLocalDate: state.profile.createdLocalDate,
      joinedAt: state.profile.joinedAt,
    }) ?? undefined;
  const createdAtIso = (
    state.profile.joinedAt ||
    (createdLocalDate ? `${createdLocalDate}T12:00:00.000Z` : new Date().toISOString())
  ).slice(0, 40);

  const unlockedSet = new Set(state.unlockedAchievementIds ?? []);
  const featuredAchievementIds = (state.featuredAchievementIds ?? [])
    .filter((id) => typeof id === 'string' && unlockedSet.has(id))
    .slice(0, 4);

  const isAnonymous = visibility === 'anonymous';
  const safePhotoUrl = resolveRankingPhotoUrl({
    photoMeta: state.profile.photoMeta,
    rankingThumbDataUrl: params.rankingThumbDataUrl,
    accountGooglePhotoUrl: params.accountGooglePhotoUrl,
    isAnonymous,
  });

  const safeFrameId =
    !isAnonymous && isSafeEquippedFrameId(state.profile.equippedFrameId)
      ? state.profile.equippedFrameId
      : undefined;

  const fingerprint = computeLeaderboardSyncFingerprint({
    displayName: state.profile.name || displayName,
    avatarId,
    photoUrl: safePhotoUrl ?? undefined,
    visibility,
    xp: effectiveXp,
    rankBadgeLabel: level.badgeLabel,
    rankTitle: level.fullTitle,
    createdAtIso,
    createdLocalDate,
    bestRankingPosition: bestPos,
    featuredAchievementIds,
    equippedFrameId: safeFrameId,
    ...publicStats,
  });

  const safeDisplayName = isAnonymous
    ? ANONYMOUS_DISPLAY_NAME
    : (state.profile.name || displayName || 'Estudante Tevok').trim().slice(0, 60);
  const safeAvatarId = isAnonymous
    ? ANONYMOUS_AVATAR_ID
    : (avatarId || 'scroll-gold').trim().slice(0, 40);
  const safeBadge = level.badgeLabel.slice(0, 32);
  const safeTitle = level.fullTitle.slice(0, 60);
  const safeMedalId =
    bestPos !== undefined && state.profile.bestRankingMedalId
      ? state.profile.bestRankingMedalId.slice(0, 24)
      : undefined;

  const payload: QueuedLeaderboardWritePayload = {
    ownerUid: uid,
    profileSlot: slot,
    isPublic: true,
    isAnonymous,
    displayName: safeDisplayName,
    avatarId: safeAvatarId,
    ...(safePhotoUrl ? { photoUrl: safePhotoUrl } : {}),
    ...(safeFrameId ? { equippedFrameId: safeFrameId } : {}),
    xp: effectiveXp,
    rankBadgeLabel: safeBadge,
    rankTitle: safeTitle,
    createdAtIso,
    publicStats,
    featuredAchievementIds,
    schemaVersion: 1,
  };

  if (createdLocalDate) {
    payload.createdLocalDate = createdLocalDate;
  }
  if (bestPos !== undefined) {
    payload.bestRankingPosition = bestPos;
    if (safeMedalId) {
      payload.bestRankingMedalId = safeMedalId;
    }
  }

  const rawEntry: RawLeaderboardEntry = {
    entryId,
    displayName: safeDisplayName,
    avatarId: safeAvatarId,
    ...(safePhotoUrl ? { photoUrl: safePhotoUrl } : {}),
    ...(safeFrameId ? { equippedFrameId: safeFrameId } : {}),
    isAnonymous,
    xp: effectiveXp,
    rankBadgeLabel: safeBadge,
    rankTitle: safeTitle,
    createdAtIso,
    createdLocalDate,
    bestRankingPosition: bestPos,
    bestRankingMedalId: safeMedalId,
    publicStats,
    featuredAchievementIds,
  };

  return { entryId, fingerprint, payload, rawEntry };
}

function buildResult(
  rawEntries: RawLeaderboardEntry[],
  fetchedAtMs: number | null,
  source: LeaderboardFetchSource,
  isStale: boolean,
  errorMessage: string | null,
  viewerEntryId: string | null,
  nowMs: number,
  queuedReadPending: boolean,
  pendingWritesCount: number,
): LeaderboardLoadResult {
  const entries = buildTop100Leaderboard(rawEntries, { viewerEntryId, nowMs });
  return {
    entries,
    currentUserEntry: findCurrentUserEntry(entries),
    fetchedAtMs,
    nextRefreshAtMs: null,
    source,
    isStale,
    queuedReadPending,
    pendingWritesCount,
    errorMessage,
  };
}

function patchEntryInList(
  entries: RawLeaderboardEntry[],
  updated: RawLeaderboardEntry,
): RawLeaderboardEntry[] | null {
  const idx = entries.findIndex((e) => e.entryId === updated.entryId);
  if (idx === -1) return null;
  const next = [...entries];
  next[idx] = updated;
  return next;
}

/**
 * Factory for the Top 100 leaderboard loader & persistent queue.
 * - `load` and `getCachedOnly` NEVER perform remote reads or writes.
 * - `queueRead` and `queueWrite` persist pending operations in IndexedDB.
 * - `flushQueued` drains pending writes and pending reads ONLY when triggered
 *   by a real database read or write (`tevokRepository`).
 */
export function createLeaderboardLoader(deps: LeaderboardServiceDeps) {
  const nowFn = deps.now ?? (() => Date.now());
  const writeEntryFn = deps.writeRemoteEntry ?? writeRemoteLeaderboardEntryToFirestore;

  let memoryCache: LocalLeaderboardCacheRecord | null = null;
  let inFlightFlush: Promise<LeaderboardQueueFlushSummary> | null = null;
  const lastSyncedFingerprints = new Map<string, string>();
  const subscribers = new Set<() => void>();

  function notifySubscribers(): void {
    for (const cb of subscribers) {
      try {
        cb();
      } catch {
        // Isolate subscriber errors
      }
    }
  }

  function makeEmptyRecord(): LocalLeaderboardCacheRecord {
    return {
      key: LEADERBOARD_CACHE_KEY,
      entries: [],
      fetchedAtMs: 0,
      pendingRead: false,
      pendingWrites: {},
    };
  }

  async function readCache(): Promise<LocalLeaderboardCacheRecord | null> {
    if (memoryCache) return memoryCache;
    try {
      const stored = await deps.cache.load();
      if (stored && Array.isArray(stored.entries)) {
        memoryCache = stored;
        return stored;
      }
    } catch {
      // IndexedDB unavailable or corrupt — safely proceed without throwing
    }
    return null;
  }

  async function writeCache(record: LocalLeaderboardCacheRecord): Promise<void> {
    memoryCache = record;
    try {
      await deps.cache.save(record);
    } catch {
      // Keep memory cache valid even if IndexedDB write fails
    }
  }

  return {
    subscribe(listener: () => void): () => void {
      subscribers.add(listener);
      return () => {
        subscribers.delete(listener);
      };
    },

    /**
     * Serves strictly from local cache (0 Firestore reads/writes).
     * By default (`queueRead !== false`), marks `pendingRead = true` in IndexedDB
     * so the next real database read or write refreshes the Top 100 snapshot.
     */
    async load(
      options: { viewerEntryId?: string | null; isOnline?: boolean; queueRead?: boolean } = {},
    ): Promise<LeaderboardLoadResult> {
      const viewerEntryId = options.viewerEntryId ?? null;
      const shouldQueueRead = options.queueRead !== false;
      const nowMs = nowFn();
      let cached = await readCache();

      if (shouldQueueRead && !cached?.pendingRead) {
        const base = cached ?? makeEmptyRecord();
        const nextRecord: LocalLeaderboardCacheRecord = {
          ...base,
          pendingRead: true,
          readQueuedAtMs: base.readQueuedAtMs ?? nowMs,
        };
        await writeCache(nextRecord);
        cached = nextRecord;
      }

      const entries = cached?.entries ?? [];
      const fetchedAtMs = cached && cached.fetchedAtMs > 0 ? cached.fetchedAtMs : null;
      const queuedReadPending = Boolean(cached?.pendingRead);
      const pendingWritesCount = Object.keys(cached?.pendingWrites ?? {}).length;

      if (entries.length > 0) {
        return buildResult(
          entries,
          fetchedAtMs,
          queuedReadPending ? 'cache_queued' : 'cache_fresh',
          false,
          null,
          viewerEntryId,
          nowMs,
          queuedReadPending,
          pendingWritesCount,
        );
      }

      return buildResult(
        [],
        null,
        queuedReadPending ? 'cache_queued' : 'empty_error',
        false,
        queuedReadPending
          ? null
          : 'Ranking ainda não carregado neste dispositivo.',
        viewerEntryId,
        nowMs,
        queuedReadPending,
        pendingWritesCount,
      );
    },

    /**
     * Reads cached Top 100 strictly from IndexedDB/memory without queuing or remote calls.
     */
    async getCachedOnly(viewerEntryId?: string | null): Promise<LeaderboardLoadResult | null> {
      const cached = await readCache();
      if (!cached || !cached.entries.length) return null;
      const nowMs = nowFn();
      const queuedReadPending = Boolean(cached.pendingRead);
      const pendingWritesCount = Object.keys(cached.pendingWrites ?? {}).length;
      return buildResult(
        cached.entries,
        cached.fetchedAtMs > 0 ? cached.fetchedAtMs : null,
        queuedReadPending ? 'cache_queued' : 'cache_fresh',
        false,
        null,
        viewerEntryId ?? null,
        nowMs,
        queuedReadPending,
        pendingWritesCount,
      );
    },

    async queueRead(): Promise<boolean> {
      const cached = await readCache();
      if (cached?.pendingRead) return false;
      const base = cached ?? makeEmptyRecord();
      await writeCache({
        ...base,
        pendingRead: true,
        readQueuedAtMs: base.readQueuedAtMs ?? nowFn(),
      });
      return true;
    },

    async queueReadIfNeverFetched(): Promise<boolean> {
      const cached = await readCache();
      if (cached && cached.fetchedAtMs > 0) return false;
      if (cached?.pendingRead) return false;
      const base = cached ?? makeEmptyRecord();
      await writeCache({
        ...base,
        pendingRead: true,
        readQueuedAtMs: base.readQueuedAtMs ?? nowFn(),
      });
      return true;
    },

    /**
     * Enqueues a strictly non-PII profile ranking update in IndexedDB without performing
     * any standalone Firestore write. Coalesced per `(uid, slot)`.
     */
    async queueWrite(params: QueueLeaderboardWriteParams): Promise<boolean> {
      if (!params.uid || !params.slot) return false;
      const built = buildQueuedLeaderboardWrite(params);
      const cached = await readCache();
      const pendingWrites = { ...(cached?.pendingWrites ?? {}) };

      if (!params.force && lastSyncedFingerprints.get(built.entryId) === built.fingerprint) {
        if (pendingWrites[built.entryId]) {
          delete pendingWrites[built.entryId];
          await writeCache({
            ...(cached ?? makeEmptyRecord()),
            pendingWrites,
          });
        }
        return false;
      }

      const existingQueued = pendingWrites[built.entryId];
      if (!params.force && existingQueued?.fingerprint === built.fingerprint) {
        return false;
      }

      const nowMs = nowFn();
      pendingWrites[built.entryId] = {
        entryId: built.entryId,
        uid: params.uid,
        profileSlot: params.slot,
        fingerprint: built.fingerprint,
        payload: built.payload,
        enqueuedAtMs: nowMs,
      };

      const base = cached ?? makeEmptyRecord();
      const patchedEntries = patchEntryInList(base.entries, built.rawEntry);
      await writeCache({
        ...base,
        entries: patchedEntries ?? base.entries,
        pendingWrites,
      });

      if (patchedEntries) {
        notifySubscribers();
      }
      return true;
    },

    async removeQueuedWrite(uid: string, slot?: ProfileSlot): Promise<void> {
      if (!uid) return;
      if (slot) {
        lastSyncedFingerprints.delete(makeLeaderboardEntryId(uid, slot));
      } else {
        for (const s of ['slot_1', 'slot_2', 'slot_3'] as const) {
          lastSyncedFingerprints.delete(makeLeaderboardEntryId(uid, s));
        }
      }
      const cached = await readCache();
      if (!cached?.pendingWrites) return;
      const nextWrites = { ...cached.pendingWrites };
      let changed = false;
      for (const [entryId, record] of Object.entries(nextWrites)) {
        if (record.uid === uid && (!slot || record.profileSlot === slot)) {
          delete nextWrites[entryId];
          changed = true;
        }
      }
      if (changed) {
        await writeCache({ ...cached, pendingWrites: nextWrites });
      }
    },

    resetSyncedFingerprint(uid: string, slot: ProfileSlot): void {
      lastSyncedFingerprints.delete(makeLeaderboardEntryId(uid, slot));
    },

    clearAllSyncedFingerprints(): void {
      lastSyncedFingerprints.clear();
    },

    async patchCachedEntry(entry: RawLeaderboardEntry): Promise<void> {
      const cached = await readCache();
      if (!cached || !Array.isArray(cached.entries) || cached.entries.length === 0) return;
      const patched = patchEntryInList(cached.entries, entry);
      if (!patched) return;
      await writeCache({ ...cached, entries: patched });
      notifySubscribers();
    },

    /**
     * Drains queued leaderboard writes and queued leaderboard reads strictly when invoked
     * alongside a real database read or write. Never invoked on timers or Rank navigation.
     */
    async flushQueued(options: {
      uid?: string;
      isOnline?: boolean;
      trigger?: 'read' | 'write';
    } = {}): Promise<LeaderboardQueueFlushSummary> {
      if (inFlightFlush) {
        return inFlightFlush;
      }

      const runner = async (): Promise<LeaderboardQueueFlushSummary> => {
        const cached = await readCache();
        const initialWrites = { ...(cached?.pendingWrites ?? {}) };
        const matchingWrites = Object.values(initialWrites).filter(
          (w) => !options.uid || w.uid === options.uid,
        );
        const shouldRead = Boolean(cached?.pendingRead);

        if (options.isOnline === false) {
          return {
            didWriteCount: 0,
            didRead: false,
            remainingWritesCount: Object.keys(initialWrites).length,
            pendingRead: shouldRead,
            errorMessage: null,
          };
        }

        if (matchingWrites.length === 0 && !shouldRead) {
          return {
            didWriteCount: 0,
            didRead: false,
            remainingWritesCount: Object.keys(initialWrites).length,
            pendingRead: false,
            errorMessage: null,
          };
        }

        let didWriteCount = 0;
        let didRead = false;
        let errorMessage: string | null = null;
        let cacheDirty = false;
        let workingRecord: LocalLeaderboardCacheRecord = cached
          ? {
              ...cached,
              entries: [...cached.entries],
              pendingWrites: { ...initialWrites },
            }
          : makeEmptyRecord();

        // 1. Drain queued writes belonging to the active uid
        for (const writeRec of matchingWrites) {
          if (lastSyncedFingerprints.get(writeRec.entryId) === writeRec.fingerprint) {
            delete workingRecord.pendingWrites![writeRec.entryId];
            cacheDirty = true;
            continue;
          }
          try {
            await writeEntryFn(writeRec.entryId, writeRec.payload);
            lastSyncedFingerprints.set(writeRec.entryId, writeRec.fingerprint);
            delete workingRecord.pendingWrites![writeRec.entryId];
            didWriteCount += 1;
            cacheDirty = true;

            const patched = patchEntryInList(workingRecord.entries, {
              entryId: writeRec.entryId,
              displayName: writeRec.payload.displayName,
              avatarId: writeRec.payload.avatarId,
              ...(writeRec.payload.photoUrl ? { photoUrl: writeRec.payload.photoUrl } : {}),
              isAnonymous: writeRec.payload.isAnonymous,
              xp: writeRec.payload.xp,
              rankBadgeLabel: writeRec.payload.rankBadgeLabel,
              rankTitle: writeRec.payload.rankTitle,
              createdAtIso: writeRec.payload.createdAtIso,
              createdLocalDate: writeRec.payload.createdLocalDate,
              bestRankingPosition: writeRec.payload.bestRankingPosition,
              bestRankingMedalId: writeRec.payload.bestRankingMedalId,
              publicStats: writeRec.payload.publicStats,
              featuredAchievementIds: writeRec.payload.featuredAchievementIds,
            });
            if (patched) {
              workingRecord.entries = patched;
            }
          } catch {
            // Keep failed write queued in IndexedDB for retry on next DB read/write
            errorMessage =
              'Não foi possível atualizar sua posição no ranking agora. Ela permanece na fila.';
          }
        }

        // 2. Drain queued Top 100 read if marked pending and not inside failure cooldown
        if (workingRecord.pendingRead) {
          const nowMs = nowFn();
          const lastFailedMs = workingRecord.lastAttemptFailedAtMs ?? 0;
          const inCooldown =
            lastFailedMs > 0 &&
            nowMs - lastFailedMs >= 0 &&
            nowMs - lastFailedMs < LEADERBOARD_FAILURE_COOLDOWN_MS;

          if (!inCooldown) {
            try {
              const remoteRows = await deps.fetchRemoteTop100();
              // Re-read latest pendingWrites in case another mutation arrived while fetching
              const latestSnapshot = await readCache();
              const mergedPendingWrites: Record<string, QueuedLeaderboardWriteRecord> = {
                ...(latestSnapshot?.pendingWrites ?? {}),
              };
              // Ensure writes we just confirmed above stay removed unless superseded by newer fingerprint
              for (const writeRec of matchingWrites) {
                const maybeLatest = mergedPendingWrites[writeRec.entryId];
                if (
                  maybeLatest &&
                  lastSyncedFingerprints.get(writeRec.entryId) === maybeLatest.fingerprint
                ) {
                  delete mergedPendingWrites[writeRec.entryId];
                }
              }

              workingRecord = {
                key: LEADERBOARD_CACHE_KEY,
                entries: remoteRows,
                fetchedAtMs: nowFn(),
                pendingRead: false,
                pendingWrites: mergedPendingWrites,
              };
              didRead = true;
              cacheDirty = true;
            } catch {
              workingRecord = {
                ...workingRecord,
                pendingRead: true,
                lastAttemptFailedAtMs: nowFn(),
              };
              cacheDirty = true;
              errorMessage =
                'Não foi possível atualizar o ranking agora. Ele permanece na fila para a próxima operação.';
            }
          }
        }

        if (cacheDirty) {
          await writeCache(workingRecord);
          notifySubscribers();
        }

        return {
          didWriteCount,
          didRead,
          remainingWritesCount: Object.keys(workingRecord.pendingWrites ?? {}).length,
          pendingRead: Boolean(workingRecord.pendingRead),
          errorMessage,
        };
      };

      const promise = runner().finally(() => {
        inFlightFlush = null;
      });
      inFlightFlush = promise;
      return promise;
    },

    async clearLocalCache(): Promise<void> {
      memoryCache = null;
      await deps.cache.clear().catch(() => {});
      notifySubscribers();
    },
  };
}

export const globalLeaderboardLoader = createLeaderboardLoader({
  cache: defaultCacheAdapter,
  fetchRemoteTop100: fetchRemoteTop100FromFirestore,
  writeRemoteEntry: writeRemoteLeaderboardEntryToFirestore,
});

export function resetLeaderboardSyncFingerprint(uid: string, slot: ProfileSlot): void {
  globalLeaderboardLoader.resetSyncedFingerprint(uid, slot);
}

export function clearAllLeaderboardSyncFingerprints(): void {
  globalLeaderboardLoader.clearAllSyncedFingerprints();
}

export async function queueMyLeaderboardWrite(
  params: QueueLeaderboardWriteParams,
): Promise<boolean> {
  return globalLeaderboardLoader.queueWrite(params);
}

export async function queueGlobalLeaderboardRead(): Promise<boolean> {
  return globalLeaderboardLoader.queueRead();
}

export async function ensureInitialLeaderboardReadQueued(): Promise<boolean> {
  return globalLeaderboardLoader.queueReadIfNeverFetched();
}

export async function flushQueuedLeaderboardOperations(options?: {
  uid?: string;
  trigger?: 'read' | 'write';
}): Promise<LeaderboardQueueFlushSummary> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  return globalLeaderboardLoader.flushQueued({
    uid: options?.uid,
    trigger: options?.trigger,
    isOnline,
  });
}

export async function clearQueuedLeaderboardWritesForAccount(
  uid: string,
  slot?: ProfileSlot,
): Promise<void> {
  await globalLeaderboardLoader.removeQueuedWrite(uid, slot);
}

/**
 * Deletes a profile's public leaderboard entry when the profile or account is deleted.
 * Best-effort so deletion never gets blocked if entry never existed.
 */
export async function deleteMyLeaderboardEntry(uid: string, slot: ProfileSlot): Promise<void> {
  if (!uid || !slot) return;
  const entryId = makeLeaderboardEntryId(uid, slot);
  await globalLeaderboardLoader.removeQueuedWrite(uid, slot);
  try {
    await deleteDoc(doc(db, LEADERBOARD_COLLECTION, entryId));
  } catch {
    // Entry may not exist yet — safe to ignore
  }
}

export function formatLastUpdatedPtBr(
  fetchedAtMs: number | null,
  queuedReadPending = false,
): string {
  if (!fetchedAtMs || fetchedAtMs <= 0) {
    return queuedReadPending ? 'Na fila de sincronização' : 'Ainda não carregado';
  }
  try {
    const dt = new Date(fetchedAtMs);
    const date = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const time = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return queuedReadPending
      ? `Atualizado em ${date} às ${time} · na fila`
      : `Atualizado em ${date} às ${time}`;
  } catch {
    return queuedReadPending ? 'Atualizado · na fila' : 'Atualizado recentemente';
  }
}
