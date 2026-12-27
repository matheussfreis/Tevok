/**
 * Tevok — Smart Firebase Synchronization Engine
 *
 * Centralizes safe local persistence (AES-GCM encrypted IndexedDB) and ordered
 * Firebase Cloud Firestore synchronization with:
 * - Explicit status differentiation: "Salvo neste dispositivo" vs. "Sincronizado com a nuvem"
 * - Unique `opId` + idempotency ledger (safe against retries and double submission)
 * - Recovery of interrupted `'sending'` operations across reloads / crashes
 * - Strict `(uid, profileSlot)` ownership verification before decrypting or sending
 * - Type-aware 3-way conflict resolution when another device updated the profile
 * - Server-rule compliance (respects Firestore rules `revision == existing + 1` and `xp <= existing + 500`)
 * - Profile-switch isolation and logout protection (never silently discards pending data)
 */

import { TeolearnState } from '../types/teolearn';
import { hydrateState } from '../engine/storage';
import {
  LoadedProfileBundle,
  ProfileRevisions,
  ProfileSlot,
  clearAccountFirestoreCaches,
  detectDirtyScopes,
  getCachedProfileBundle,
  invalidateProfileBundleCache,
  loadProfileState,
  probeProfileRevision,
  saveProfileState,
} from './tevokRepository';
import {
  CryptoSessionContext,
  clearSessionCryptoKeys,
} from './secureCrypto';
import {
  EncryptedPendingOperation,
  EncryptedSyncQueue,
  SyncOperationType,
  encryptedSyncQueue,
} from './encryptedSyncQueue';
import {
  ConnectivityMonitor,
  classifyServiceError,
  connectivityMonitor,
} from './connectivityMonitor';
import {
  inferSyncOperationType,
  mergeTeolearnStates,
} from './conflictResolver';

export type SyncBannerStatus =
  | 'synced'
  | 'saved_locally'
  | 'syncing'
  | 'sync_error'
  | 'offline';

export interface SyncUiSnapshot {
  status: SyncBannerStatus;
  activeUid: string | null;
  activeProfileSlot: ProfileSlot | null;
  pendingCount: number;
  needsInterventionCount: number;
  accountTotalPendingCount: number;
  lastSavedLocallyAt: string | null;
  lastSyncedAt: string | null;
  lastError: string | null;
  lastConflictNote: string | null;
  syncedEventCounter: number;
}

export interface QueuedStatePayload {
  baseState: TeolearnState;
  targetState: TeolearnState;
}

export interface RemoteProfileBundle {
  state: TeolearnState;
  revision: number;
  /** Optional rich metadata from Firestore repository for multi-bucket commits */
  repositoryBundle?: LoadedProfileBundle;
}

export interface SyncRemoteAdapter {
  loadProfile(uid: string, slot: ProfileSlot): Promise<RemoteProfileBundle | null>;
  saveProfile(
    uid: string,
    slot: ProfileSlot,
    state: TeolearnState,
    expectedRevision: number,
    context?: {
      previousRemote?: RemoteProfileBundle | null;
    },
  ): Promise<number>;
}

export interface SyncEngineDependencies {
  queue?: EncryptedSyncQueue;
  monitor?: ConnectivityMonitor;
  remote?: SyncRemoteAdapter;
  maxTransientRetries?: number;
  maxXpDeltaPerWrite?: number;
  nowImpl?: () => number;
}

const DEFAULT_MAX_TRANSIENT_RETRIES = 8;
const FIRESTORE_RULE_MAX_XP_STEP = 500;
const BASE_RETRY_BACKOFF_MS = 2_000;
const MAX_RETRY_BACKOFF_MS = 60_000;

/**
 * Pure exponential backoff calculator: 2s -> 4s -> 8s -> 16s -> 32s -> 60s (capped).
 */
export function computeSyncBackoffDelayMs(attemptCount: number): number {
  const safeAttempt = Math.max(1, Math.floor(attemptCount));
  return Math.min(MAX_RETRY_BACKOFF_MS, BASE_RETRY_BACKOFF_MS * 2 ** (safeAttempt - 1));
}

export const defaultFirestoreRemoteAdapter: SyncRemoteAdapter = {
  async loadProfile(uid: string, slot: ProfileSlot): Promise<RemoteProfileBundle | null> {
    const cached = getCachedProfileBundle(uid, slot);
    if (cached) {
      // Lightweight 1-document revision probe instead of downloading all 4 study buckets (80% read savings)
      const probe = await probeProfileRevision(uid, slot);
      if (!probe.exists) {
        invalidateProfileBundleCache(uid, slot);
        return null;
      }
      if (probe.revision === cached.revisions.profile) {
        return {
          state: cached.state,
          revision: cached.revisions.profile,
          repositoryBundle: cached,
        };
      }
      // Another device wrote a newer revision -> fetch full bundle for 3-way merge
      invalidateProfileBundleCache(uid, slot);
    }

    const loaded = await loadProfileState(uid, slot, { touchActiveSlot: false });
    return {
      state: loaded.state,
      revision: loaded.revisions.profile,
      repositoryBundle: loaded,
    };
  },
  async saveProfile(
    uid: string,
    slot: ProfileSlot,
    state: TeolearnState,
    expectedRevision: number,
    context?: { previousRemote?: RemoteProfileBundle | null },
  ): Promise<number> {
    const repoBundle =
      context?.previousRemote?.repositoryBundle ??
      getCachedProfileBundle(uid, slot) ??
      (await loadProfileState(uid, slot, { touchActiveSlot: false }));
    const revisions: ProfileRevisions = {
      ...repoBundle.revisions,
      profile: Math.max(repoBundle.revisions.profile, expectedRevision),
    };
    const dirty = detectDirtyScopes(repoBundle.state, state);
    if (!dirty.profile && dirty.buckets.length === 0) {
      return revisions.profile;
    }
    const res = await saveProfileState({
      uid,
      slot,
      displayName: state.profile.name || repoBundle.displayName,
      avatarId: repoBundle.avatarId,
      state,
      revisions,
      migrationApplied: repoBundle.migrationApplied,
      dirtyProfile: dirty.profile,
      dirtyBuckets: dirty.buckets,
    });
    return res.revisions.profile;
  },
};

export interface FlushResult {
  syncedCount: number;
  remainingCount: number;
  latestRevision: number;
  mergedState: TeolearnState | null;
  hadConflicts: boolean;
  lastError: string | null;
}

export class SyncEngine {
  private readonly queue: EncryptedSyncQueue;
  private readonly monitor: ConnectivityMonitor;
  private readonly remote: SyncRemoteAdapter;
  private readonly maxTransientRetries: number;
  private readonly maxXpDeltaPerWrite: number;
  private readonly nowImpl: () => number;

  private listeners = new Set<(snap: SyncUiSnapshot) => void>();
  private inFlightFlush = new Map<string, Promise<FlushResult>>();
  private retryTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private knownRevisions = new Map<string, number>();

  private snapshot: SyncUiSnapshot = {
    status: 'synced',
    activeUid: null,
    activeProfileSlot: null,
    pendingCount: 0,
    needsInterventionCount: 0,
    accountTotalPendingCount: 0,
    lastSavedLocallyAt: null,
    lastSyncedAt: null,
    lastError: null,
    lastConflictNote: null,
    syncedEventCounter: 0,
  };

  constructor(deps: SyncEngineDependencies = {}) {
    this.queue = deps.queue ?? encryptedSyncQueue;
    this.monitor = deps.monitor ?? connectivityMonitor;
    this.remote = deps.remote ?? defaultFirestoreRemoteAdapter;
    this.maxTransientRetries = deps.maxTransientRetries ?? DEFAULT_MAX_TRANSIENT_RETRIES;
    this.maxXpDeltaPerWrite = deps.maxXpDeltaPerWrite ?? FIRESTORE_RULE_MAX_XP_STEP;
    this.nowImpl = deps.nowImpl ?? (() => Date.now());
  }

  private scopeKey(uid: string, slot: ProfileSlot): string {
    return `${uid}:${slot}`;
  }

  getSnapshot(): SyncUiSnapshot {
    return { ...this.snapshot };
  }

  subscribe(listener: (snap: SyncUiSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<SyncUiSnapshot>): SyncUiSnapshot {
    this.snapshot = { ...this.snapshot, ...patch };
    const copy = this.getSnapshot();
    for (const listener of this.listeners) {
      try {
        listener(copy);
      } catch {
        // Isolate subscriber errors
      }
    }
    return copy;
  }

  private clearRetryTimer(key?: string): void {
    if (key) {
      const existing = this.retryTimers.get(key);
      if (existing) {
        clearTimeout(existing);
        this.retryTimers.delete(key);
      }
      return;
    }
    for (const timer of this.retryTimers.values()) {
      clearTimeout(timer);
    }
    this.retryTimers.clear();
  }

  private scheduleRetry(
    session: CryptoSessionContext,
    profileSlot: ProfileSlot,
    attemptCount: number,
    options?: { onStateMerged?: (mergedState: TeolearnState, newRevision: number) => void },
  ): void {
    const key = this.scopeKey(session.uid, profileSlot);
    this.clearRetryTimer(key);
    const delayMs = computeSyncBackoffDelayMs(attemptCount);
    const timer = setTimeout(() => {
      this.retryTimers.delete(key);
      // Never retry if the user logged out or switched to another profile
      if (
        this.snapshot.activeUid !== session.uid ||
        this.snapshot.activeProfileSlot !== profileSlot
      ) {
        return;
      }
      if (this.monitor.getSnapshot().state === 'disconnected') {
        return;
      }
      void this.flushQueue(session, profileSlot, options);
    }, delayMs);
    this.retryTimers.set(key, timer);
  }

  setKnownRevision(uid: string, slot: ProfileSlot, revision: number): void {
    this.knownRevisions.set(this.scopeKey(uid, slot), revision);
  }

  getKnownRevision(uid: string, slot: ProfileSlot): number {
    return this.knownRevisions.get(this.scopeKey(uid, slot)) ?? 1;
  }

  async setActiveContext(uid: string | null, slot: ProfileSlot | null, revision?: number): Promise<void> {
    if (
      this.snapshot.activeUid !== uid ||
      this.snapshot.activeProfileSlot !== slot
    ) {
      // Cancel pending backoff retries from the previous account/profile
      this.clearRetryTimer();
    }
    if (uid && slot && typeof revision === 'number') {
      this.setKnownRevision(uid, slot, revision);
    }
    this.emit({
      activeUid: uid,
      activeProfileSlot: slot,
      lastError: null,
    });
    if (uid) {
      await this.refreshCounts(uid, slot);
    } else {
      this.emit({
        status: 'synced',
        pendingCount: 0,
        needsInterventionCount: 0,
        accountTotalPendingCount: 0,
      });
    }
  }

  async refreshCounts(uid: string, slot: ProfileSlot | null): Promise<void> {
    const accountCounts = await this.queue.countUnsynced(uid);
    const slotCounts = slot ? await this.queue.countUnsynced(uid, slot) : accountCounts;
    const connState = this.monitor.getSnapshot().state;

    let status: SyncBannerStatus = 'synced';
    if (connState === 'disconnected' || connState === 'firebase_unavailable') {
      status = slotCounts.total > 0 ? 'saved_locally' : 'offline';
    } else if (slotCounts.needsIntervention > 0) {
      status = 'sync_error';
    } else if (slotCounts.sending > 0) {
      status = 'syncing';
    } else if (slotCounts.total > 0) {
      status = 'saved_locally';
    } else {
      status = 'synced';
    }

    this.emit({
      pendingCount: slotCounts.total,
      needsInterventionCount: slotCounts.needsIntervention,
      accountTotalPendingCount: accountCounts.total,
      status,
    });
  }

  /**
   * Returns exact pending counts across all profiles of an account.
   * Used before logout or profile switch so unsynced changes are never silently lost.
   */
  async getAccountPendingSummary(uid: string): Promise<{
    totalPending: number;
    bySlot: Partial<Record<ProfileSlot, number>>;
  }> {
    const ops = await this.queue.listAllUnsyncedOperations(uid);
    const bySlot: Partial<Record<ProfileSlot, number>> = {};
    for (const op of ops) {
      bySlot[op.profileSlot] = (bySlot[op.profileSlot] ?? 0) + 1;
    }
    return {
      totalPending: ops.length,
      bySlot,
    };
  }

  /**
   * Called on app reopen or when selecting a profile: recovers any operations stuck in
   * `'sending'` and replays pending encrypted changes in-memory on top of the cloud state
   * so the user immediately sees their preserved work without losing anything.
   */
  async rehydratePendingOntoState(
    session: CryptoSessionContext,
    profileSlot: ProfileSlot,
    cloudState: TeolearnState,
    cloudRevision: number,
  ): Promise<{
    effectiveState: TeolearnState;
    pendingCount: number;
    recoveredInterruptedCount: number;
  }> {
    this.setKnownRevision(session.uid, profileSlot, cloudRevision);
    const recoveredInterruptedCount = await this.queue.recoverInterruptedSendingOps(session.uid);
    const pendingOps = await this.queue.listAllUnsyncedOperations(session.uid, profileSlot);

    let effective = hydrateState(cloudState);
    for (const op of pendingOps) {
      if (op.uid !== session.uid || op.profileSlot !== profileSlot) continue;
      try {
        const decrypted = await this.queue.decryptOperation<QueuedStatePayload>(
          op,
          session,
          profileSlot,
        );
        const merged = mergeTeolearnStates(
          decrypted.baseState,
          decrypted.targetState,
          effective,
        );
        effective = merged.mergedState;
      } catch {
        // Keep operation flagged if integrity check fails; do not crash app boot
      }
    }

    await this.refreshCounts(session.uid, profileSlot);
    return {
      effectiveState: effective,
      pendingCount: pendingOps.length,
      recoveredInterruptedCount,
    };
  }

  /**
   * Encrypts and persists a state mutation in IndexedDB FIRST ("Salvo neste dispositivo"),
   * NEVER claiming cloud sync before Firestore confirms the write.
   * If `autoFlush` is true and connectivity is confirmed, immediately attempts cloud sync.
   */
  async enqueueStateMutation(params: {
    session: CryptoSessionContext;
    profileSlot: ProfileSlot;
    baseState: TeolearnState;
    targetState: TeolearnState;
    baseRevision?: number;
    operationType?: SyncOperationType;
    opId?: string;
    autoFlush?: boolean;
  }): Promise<{
    record: EncryptedPendingOperation;
    deduplicated: boolean;
    flushResult?: FlushResult;
  }> {
    const baseRevision =
      params.baseRevision ?? this.getKnownRevision(params.session.uid, params.profileSlot);
    const operationType =
      params.operationType ?? inferSyncOperationType(params.baseState, params.targetState);
    const nowIso = new Date(this.nowImpl()).toISOString();

    // 1. Encrypt with Web Crypto AES-GCM and store in IndexedDB FIRST.
    // When no explicit opId is passed, coalesce consecutive pending mutations for the same
    // (uid, profileSlot) into a single operation to avoid redundant writes on reconnect.
    let record: EncryptedPendingOperation;
    let deduplicated = false;
    if (params.opId) {
      const enq = await this.queue.enqueue<QueuedStatePayload>({
        session: params.session,
        profileSlot: params.profileSlot,
        operationType,
        payload: {
          baseState: params.baseState,
          targetState: params.targetState,
        },
        baseRevision,
        opId: params.opId,
        nowIso,
      });
      record = enq.record;
      deduplicated = enq.deduplicated;
    } else {
      const upserted = await this.queue.upsertCoalescedOperation<QueuedStatePayload>({
        session: params.session,
        profileSlot: params.profileSlot,
        operationType,
        baseRevision,
        nowIso,
        buildPayload: (existing) => ({
          baseState: existing ? existing.baseState : params.baseState,
          targetState: params.targetState,
        }),
      });
      record = upserted.record;
      deduplicated = upserted.coalesced;
    }

    this.emit({
      lastSavedLocallyAt: nowIso,
      status: 'saved_locally',
    });
    await this.refreshCounts(params.session.uid, params.profileSlot);

    // 2. Attempt immediate cloud sync ONLY if connectivity monitor says connected
    if (params.autoFlush !== false && this.monitor.getSnapshot().state === 'connected') {
      const flushResult = await this.flushQueue(params.session, params.profileSlot);
      return { record, deduplicated, flushResult };
    }

    return { record, deduplicated };
  }

  /**
   * Drains all pending / temporary_failure encrypted operations sequentially for `(session.uid, profileSlot)`.
   * Enforces ownership checks, idempotency, conflict-aware merging, and backend authority bounds.
   */
  async flushQueue(
    session: CryptoSessionContext,
    profileSlot: ProfileSlot,
    options?: {
      onStateMerged?: (mergedState: TeolearnState, newRevision: number) => void;
    },
  ): Promise<FlushResult> {
    const key = this.scopeKey(session.uid, profileSlot);
    const existingFlight = this.inFlightFlush.get(key);
    if (existingFlight) {
      return existingFlight;
    }

    const runner = async (): Promise<FlushResult> => {
      // Recover any interrupted sending ops for this account first
      await this.queue.recoverInterruptedSendingOps(session.uid);

      const actionable = await this.queue.listActionableOperations(session.uid, profileSlot);
      if (actionable.length === 0) {
        await this.refreshCounts(session.uid, profileSlot);
        return {
          syncedCount: 0,
          remainingCount: (await this.queue.countUnsynced(session.uid, profileSlot)).total,
          latestRevision: this.getKnownRevision(session.uid, profileSlot),
          mergedState: null,
          hadConflicts: false,
          lastError: null,
        };
      }

      this.emit({ status: 'syncing', lastError: null });

      let syncedCount = 0;
      let latestRevision = this.getKnownRevision(session.uid, profileSlot);
      let latestMergedState: TeolearnState | null = null;
      let hadConflicts = false;
      let lastError: string | null = null;

      for (const op of actionable) {
        // Strict ownership verification BEFORE decrypting or sending
        if (op.uid !== session.uid || op.profileSlot !== profileSlot) {
          continue;
        }

        // Idempotency guard: if already recorded in ledger, clean up and skip duplicate write
        const alreadyDone = await this.queue.isAlreadySynced(op.uid, op.profileSlot, op.opId);
        if (alreadyDone) {
          await this.queue.markSyncedAndClean(op, new Date(this.nowImpl()).toISOString());
          continue;
        }

        // Transition to 'sending' BEFORE remote write so crashes are recoverable
        await this.queue.updateOperationStatus(op.opId, {
          status: 'sending',
          attemptCount: op.attemptCount + 1,
          updatedAt: new Date(this.nowImpl()).toISOString(),
        });

        let payload: QueuedStatePayload;
        try {
          payload = await this.queue.decryptOperation<QueuedStatePayload>(
            op,
            session,
            profileSlot,
          );
        } catch (cryptoErr) {
          const msg =
            cryptoErr instanceof Error
              ? cryptoErr.message
              : 'Falha de integridade ao descriptografar alteração pendente.';
          await this.queue.updateOperationStatus(op.opId, {
            status: 'needs_intervention',
            lastError: msg,
            lastErrorCategory: 'permission_error',
            updatedAt: new Date(this.nowImpl()).toISOString(),
          });
          lastError = msg;
          break;
        }

        try {
          // Load latest remote state to detect concurrent multi-device edits BEFORE overwriting
          const remoteBundle = await this.remote.loadProfile(session.uid, profileSlot);
          let stateToCommit = hydrateState(payload.targetState);
          let revisionToExpect = latestRevision;

          if (remoteBundle) {
            revisionToExpect = remoteBundle.revision;
            if (remoteBundle.revision !== op.baseRevision) {
              const mergeRes = mergeTeolearnStates(
                payload.baseState,
                payload.targetState,
                remoteBundle.state,
              );
              stateToCommit = mergeRes.mergedState;
              if (mergeRes.hadConcurrentChanges) {
                hadConflicts = true;
                this.emit({
                  lastConflictNote:
                    mergeRes.conflictDetails.length > 0
                      ? mergeRes.conflictDetails.join(' · ')
                      : 'Alterações simultâneas combinadas com segurança.',
                });
              }
            }

            // Respect Firestore security rules XP cap per commit (`xp <= existing.xp + 500`)
            // without ever bypassing backend authority.
            const maxAllowedXp = remoteBundle.state.xp + this.maxXpDeltaPerWrite;
            if (stateToCommit.xp > maxAllowedXp) {
              stateToCommit = {
                ...stateToCommit,
                xp: maxAllowedXp,
              };
            }
          }

          const newRev = await this.remote.saveProfile(
            session.uid,
            profileSlot,
            stateToCommit,
            revisionToExpect,
            { previousRemote: remoteBundle },
          );

          // Confirmed by Cloud Firestore! Only NOW mark synced & remove from local queue.
          const confirmedAt = new Date(this.nowImpl()).toISOString();
          await this.queue.markSyncedAndClean(op, confirmedAt);
          latestRevision = newRev;
          this.setKnownRevision(session.uid, profileSlot, newRev);
          latestMergedState = stateToCommit;
          syncedCount++;

          if (options?.onStateMerged) {
            options.onStateMerged(stateToCommit, newRev);
          }
        } catch (err) {
          const classified = classifyServiceError(err);
          lastError = classified.message;
          const nextAttempts = op.attemptCount + 1;

          // Permanent errors or exhausted retry budget require intervention (never silently dropped!)
          const isPermanent = classified.permanent || nextAttempts >= this.maxTransientRetries;

          await this.queue.updateOperationStatus(op.opId, {
            status: isPermanent ? 'needs_intervention' : 'temporary_failure',
            lastError: classified.message,
            lastErrorCategory: classified.category,
            updatedAt: new Date(this.nowImpl()).toISOString(),
          });

          // Report runtime failure to centralized connectivity monitor
          this.monitor.reportFailure(classified.category, classified.message);

          // Schedule automatic retry with progressive exponential backoff for transient failures
          if (!isPermanent && this.snapshot.activeUid === session.uid && this.snapshot.activeProfileSlot === profileSlot) {
            this.scheduleRetry(session, profileSlot, nextAttempts, options);
          }
          break;
        }
      }

      const remaining = await this.queue.countUnsynced(session.uid, profileSlot);
      const nowIso = new Date(this.nowImpl()).toISOString();

      if (syncedCount > 0 && remaining.total === 0) {
        this.clearRetryTimer(key);
        this.emit({
          lastSyncedAt: nowIso,
          lastError: null,
          syncedEventCounter: this.snapshot.syncedEventCounter + 1,
        });
      } else if (lastError) {
        this.emit({ lastError });
      }

      await this.refreshCounts(session.uid, profileSlot);

      return {
        syncedCount,
        remainingCount: remaining.total,
        latestRevision,
        mergedState: latestMergedState,
        hadConflicts,
        lastError,
      };
    };

    const promise = runner().finally(() => {
      this.inFlightFlush.delete(key);
    });
    this.inFlightFlush.set(key, promise);
    return promise;
  }

  /**
   * Retries operations previously marked `needs_intervention` when user explicitly clicks Retry
   * (e.g. after re-authenticating or fixing a transient permission state).
   */
  async retryInterventionOperations(
    session: CryptoSessionContext,
    profileSlot: ProfileSlot,
    options?: {
      onStateMerged?: (mergedState: TeolearnState, newRevision: number) => void;
    },
  ): Promise<FlushResult> {
    const allUnsynced = await this.queue.listAllUnsyncedOperations(session.uid, profileSlot);
    for (const op of allUnsynced) {
      if (op.status === 'needs_intervention') {
        await this.queue.updateOperationStatus(op.opId, {
          status: 'pending',
          attemptCount: 0,
          lastError: null,
          lastErrorCategory: null,
        });
      }
    }
    return this.flushQueue(session, profileSlot, options);
  }

  /**
   * Called on logout: immediately wipes derived CryptoKeys from RAM while preserving
   * any encrypted pending operations safely locked in IndexedDB under `uid` so they
   * cannot be read by another account and can be recovered when the same user signs back in.
   */
  handleUserSignedOut(uid?: string): void {
    this.clearRetryTimer();
    clearSessionCryptoKeys(uid);
    clearAccountFirestoreCaches(uid);
    this.emit({
      status: 'synced',
      activeUid: null,
      activeProfileSlot: null,
      pendingCount: 0,
      needsInterventionCount: 0,
      accountTotalPendingCount: 0,
      lastError: null,
    });
  }
}

export const syncEngine = new SyncEngine();
