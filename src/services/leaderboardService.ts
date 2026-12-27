/**
 * Tevok — Global Top 100 Leaderboard Service (with strict 4-hour persistent cache)
 *
 * Read / cost guarantees:
 * - Zero `onSnapshot` listeners.
 * - Zero `setInterval` polling.
 * - Zero Firestore writes when viewing the leaderboard (no per-client view timestamps).
 * - Mandatory 4-hour client refresh interval (`LEADERBOARD_REFRESH_INTERVAL_MS`),
 *   persisted in IndexedDB (`tevok_local_state_v1` / `leaderboard_cache`).
 * - Opening Rank or returning to the app checks IndexedDB FIRST:
 *   if `< 4 hours` elapsed since last successful fetch, serves cached snapshot with 0 reads.
 * - On network/Firestore failure: preserves last valid cached snapshot, records failure
 *   cooldown (`15 min`) to prevent repeated retry loops, and flags `isStale: true`.
 * - Single shared in-flight Promise deduplicates concurrent requests across components.
 *
 * Write guarantees:
 * - `syncMyLeaderboardEntry` only writes when leaderboard-visible fields actually changed
 *   (compared via deterministic fingerprint) — never on navigation or unrelated toggles.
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
import { localAppDb, type LocalLeaderboardCacheRecord } from './localAppDb';
import type { ProfileSlot } from './tevokRepository';

export const LEADERBOARD_COLLECTION = 'leaderboard_entries';
export const LEADERBOARD_CACHE_KEY = 'global_top_100';

/** Strict 4-hour minimum interval between automatic Firestore Top 100 refreshes. */
export const LEADERBOARD_REFRESH_INTERVAL_MS = 4 * 60 * 60 * 1000;

/** Cooldown after a failed refresh to prevent repeated retry loops / read spikes. */
export const LEADERBOARD_FAILURE_COOLDOWN_MS = 15 * 60 * 1000;

export type LeaderboardFetchSource = 'cache_fresh' | 'firestore' | 'cache_stale_error' | 'cache_cooldown' | 'empty_error';

export interface LeaderboardLoadResult {
  readonly entries: PublicLeaderboardEntry[];
  readonly currentUserEntry: PublicLeaderboardEntry | null;
  readonly fetchedAtMs: number | null;
  readonly nextRefreshAtMs: number | null;
  readonly source: LeaderboardFetchSource;
  readonly isStale: boolean;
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
  readonly now?: () => number;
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
      isAnonymous: Boolean(d.isAnonymous),
      xp: typeof d.xp === 'number' && Number.isFinite(d.xp) ? Math.max(0, Math.floor(d.xp)) : 0,
      rankBadgeLabel: typeof d.rankBadgeLabel === 'string' ? d.rankBadgeLabel : 'Rank 8',
      rankTitle: typeof d.rankTitle === 'string' ? d.rankTitle : 'Estudante',
      createdAtIso: typeof d.createdAtIso === 'string' ? d.createdAtIso : '',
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
      updatedAtIso:
        d.updatedAt && typeof d.updatedAt.toDate === 'function'
          ? d.updatedAt.toDate().toISOString()
          : undefined,
    });
  });
  return rows;
}

function buildResult(
  rawEntries: RawLeaderboardEntry[],
  fetchedAtMs: number | null,
  source: LeaderboardFetchSource,
  isStale: boolean,
  errorMessage: string | null,
  viewerEntryId: string | null,
  nowMs: number,
): LeaderboardLoadResult {
  const entries = buildTop100Leaderboard(rawEntries, { viewerEntryId, nowMs });
  return {
    entries,
    currentUserEntry: findCurrentUserEntry(entries),
    fetchedAtMs,
    nextRefreshAtMs:
      fetchedAtMs !== null ? fetchedAtMs + LEADERBOARD_REFRESH_INTERVAL_MS : null,
    source,
    isStale,
    errorMessage,
  };
}

/**
 * Factory for the Top 100 leaderboard loader with strict 4-hour caching,
 * failure cooldown, stale fallback, and in-flight request deduplication.
 * Exposed for deterministic unit testing with mocked cache/remote/clock.
 */
export function createLeaderboardLoader(deps: LeaderboardServiceDeps) {
  const nowFn = deps.now ?? (() => Date.now());
  let memoryCache: LocalLeaderboardCacheRecord | null = null;
  let inFlight: Promise<LocalLeaderboardCacheRecord | { error: string; previous: LocalLeaderboardCacheRecord | null }> | null = null;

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
    async load(options: { viewerEntryId?: string | null; isOnline?: boolean } = {}): Promise<LeaderboardLoadResult> {
      const viewerEntryId = options.viewerEntryId ?? null;
      const nowMs = nowFn();
      const cached = await readCache();

      const hasValidTimestamp = Boolean(cached && typeof cached.fetchedAtMs === 'number' && cached.fetchedAtMs > 0);
      const ageMs = hasValidTimestamp ? nowMs - (cached as LocalLeaderboardCacheRecord).fetchedAtMs : Infinity;

      // 1. Strict 4-hour fresh cache window — 0 Firestore reads!
      if (cached && hasValidTimestamp && ageMs >= 0 && ageMs < LEADERBOARD_REFRESH_INTERVAL_MS) {
        return buildResult(
          cached.entries,
          cached.fetchedAtMs,
          'cache_fresh',
          false,
          null,
          viewerEntryId,
          nowMs,
        );
      }

      // 2. Offline guard — preserve cache gracefully without retry loops
      if (options.isOnline === false) {
        if (cached) {
          return buildResult(
            cached.entries,
            cached.fetchedAtMs || null,
            'cache_stale_error',
            true,
            'Sem conexão no momento. Exibindo o último ranking salvo neste aparelho.',
            viewerEntryId,
            nowMs,
          );
        }
        return buildResult(
          [],
          null,
          'empty_error',
          true,
          'Conecte-se à internet para carregar o ranking global pela primeira vez.',
          viewerEntryId,
          nowMs,
        );
      }

      // 3. Failure cooldown — avoid repeated retry loops after a transient error
      const lastFailedMs = cached?.lastAttemptFailedAtMs ?? 0;
      if (lastFailedMs > 0 && nowMs - lastFailedMs >= 0 && nowMs - lastFailedMs < LEADERBOARD_FAILURE_COOLDOWN_MS) {
        return buildResult(
          cached?.entries ?? [],
          cached?.fetchedAtMs || null,
          cached && cached.entries.length > 0 ? 'cache_cooldown' : 'empty_error',
          true,
          'Os dados podem estar desatualizados. Nova tentativa automática após o intervalo de espera.',
          viewerEntryId,
          nowMs,
        );
      }

      // 4. Deduplicated remote fetch (1 single query with limit(100))
      if (!inFlight) {
        inFlight = (async () => {
          try {
            const remoteRows = await deps.fetchRemoteTop100();
            const record: LocalLeaderboardCacheRecord = {
              key: LEADERBOARD_CACHE_KEY,
              entries: remoteRows,
              fetchedAtMs: nowFn(),
            };
            await writeCache(record);
            return record;
          } catch {
            const failedAt = nowFn();
            const fallbackRecord: LocalLeaderboardCacheRecord = {
              key: LEADERBOARD_CACHE_KEY,
              entries: cached?.entries ?? [],
              fetchedAtMs: cached?.fetchedAtMs ?? 0,
              lastAttemptFailedAtMs: failedAt,
            };
            await writeCache(fallbackRecord);
            return {
              error: 'Não foi possível atualizar o ranking agora. Os dados exibidos podem estar desatualizados.',
              previous: cached,
            };
          } finally {
            inFlight = null;
          }
        })();
      }

      const outcome = await inFlight;
      if ('error' in outcome) {
        const prev = outcome.previous;
        return buildResult(
          prev?.entries ?? [],
          prev && prev.fetchedAtMs > 0 ? prev.fetchedAtMs : null,
          prev && prev.entries.length > 0 ? 'cache_stale_error' : 'empty_error',
          true,
          outcome.error,
          viewerEntryId,
          nowFn(),
        );
      }

      return buildResult(
        outcome.entries,
        outcome.fetchedAtMs,
        'firestore',
        false,
        null,
        viewerEntryId,
        nowFn(),
      );
    },

    async getCachedOnly(viewerEntryId?: string | null): Promise<LeaderboardLoadResult | null> {
      const cached = await readCache();
      if (!cached || !cached.entries.length) return null;
      const nowMs = nowFn();
      const ageMs = cached.fetchedAtMs > 0 ? nowMs - cached.fetchedAtMs : Infinity;
      const isStale = ageMs < 0 || ageMs >= LEADERBOARD_REFRESH_INTERVAL_MS;
      return buildResult(
        cached.entries,
        cached.fetchedAtMs > 0 ? cached.fetchedAtMs : null,
        isStale ? 'cache_stale_error' : 'cache_fresh',
        isStale,
        null,
        viewerEntryId ?? null,
        nowMs,
      );
    },

    async clearLocalCache(): Promise<void> {
      memoryCache = null;
      await deps.cache.clear().catch(() => {});
    },
  };
}

export const globalLeaderboardLoader = createLeaderboardLoader({
  cache: defaultCacheAdapter,
  fetchRemoteTop100: fetchRemoteTop100FromFirestore,
});

// Track last successfully synced fingerprint per opaque entryId to avoid duplicate writes.
const lastSyncedFingerprints = new Map<string, string>();
const inFlightSyncs = new Map<string, Promise<void>>();

export function resetLeaderboardSyncFingerprint(uid: string, slot: ProfileSlot): void {
  lastSyncedFingerprints.delete(makeLeaderboardEntryId(uid, slot));
}

export function clearAllLeaderboardSyncFingerprints(): void {
  lastSyncedFingerprints.clear();
}

/**
 * Syncs the active profile's strictly non-PII leaderboard entry to Firestore.
 * Called ONLY after a real profile save (`dirtyProfile: true`) or identity/privacy update.
 * Skips the write completely if no leaderboard-visible field changed.
 */
export async function syncMyLeaderboardEntry(params: {
  uid: string;
  slot: ProfileSlot;
  displayName: string;
  avatarId: string;
  state: TeolearnState;
  force?: boolean;
}): Promise<boolean> {
  const { uid, slot, displayName, avatarId, state, force = false } = params;
  if (!uid || !slot) return false;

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

  const fingerprint = computeLeaderboardSyncFingerprint({
    displayName: state.profile.name || displayName,
    avatarId,
    visibility,
    xp: effectiveXp,
    rankBadgeLabel: level.badgeLabel,
    rankTitle: level.fullTitle,
    bestRankingPosition: bestPos,
    ...publicStats,
  });

  if (!force && lastSyncedFingerprints.get(entryId) === fingerprint) {
    return false;
  }

  const existing = inFlightSyncs.get(entryId);
  if (existing) {
    await existing.catch(() => {});
    if (lastSyncedFingerprints.get(entryId) === fingerprint) return false;
  }

  const isAnonymous = visibility === 'anonymous';
  const safeDisplayName = isAnonymous
    ? ANONYMOUS_DISPLAY_NAME
    : (state.profile.name || displayName || 'Estudante Tevok').trim().slice(0, 60);
  const safeAvatarId = isAnonymous
    ? ANONYMOUS_AVATAR_ID
    : (avatarId || 'scroll-gold').trim().slice(0, 40);
  const createdAtIso = (state.profile.joinedAt || new Date().toISOString()).slice(0, 40);

  const payload: Record<string, unknown> = {
    ownerUid: uid,
    profileSlot: slot,
    isPublic: true,
    isAnonymous,
    displayName: safeDisplayName,
    avatarId: safeAvatarId,
    xp: effectiveXp,
    rankBadgeLabel: level.badgeLabel.slice(0, 32),
    rankTitle: level.fullTitle.slice(0, 60),
    createdAtIso,
    publicStats,
    schemaVersion: 1,
    updatedAt: serverTimestamp(),
  };

  if (bestPos !== undefined) {
    payload.bestRankingPosition = bestPos;
    if (state.profile.bestRankingMedalId) {
      payload.bestRankingMedalId = state.profile.bestRankingMedalId.slice(0, 24);
    }
  }

  const task = (async () => {
    try {
      await setDoc(doc(db, LEADERBOARD_COLLECTION, entryId), payload, { merge: false });
      lastSyncedFingerprints.set(entryId, fingerprint);
    } finally {
      inFlightSyncs.delete(entryId);
    }
  })();

  inFlightSyncs.set(entryId, task);
  await task;
  return true;
}

/**
 * Deletes a profile's public leaderboard entry when the profile or account is deleted.
 * Best-effort so deletion never gets blocked if entry never existed.
 */
export async function deleteMyLeaderboardEntry(uid: string, slot: ProfileSlot): Promise<void> {
  if (!uid || !slot) return;
  const entryId = makeLeaderboardEntryId(uid, slot);
  lastSyncedFingerprints.delete(entryId);
  try {
    await deleteDoc(doc(db, LEADERBOARD_COLLECTION, entryId));
  } catch {
    // Entry may not exist yet — safe to ignore
  }
}

export function formatLastUpdatedPtBr(fetchedAtMs: number | null): string {
  if (!fetchedAtMs || fetchedAtMs <= 0) return 'Ainda não atualizado';
  try {
    const dt = new Date(fetchedAtMs);
    const date = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const time = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `Atualizado em ${date} às ${time}`;
  } catch {
    return 'Atualizado recentemente';
  }
}
