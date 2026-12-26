/**
 * Tevok — Encrypted IndexedDB Pending Synchronization Queue
 *
 * Stores user mutations that could not yet be confirmed by Cloud Firestore in a
 * dedicated IndexedDB database (`tevok_encrypted_sync_queue_v1`), NEVER in `localStorage`.
 *
 * Design guarantees:
 * - Ciphertext records live in object store `operations`.
 * - Per-user PBKDF2 salt & device pepper live in a SEPARATE object store `key_meta`
 *   (never embedded inside the ciphertext operation records).
 * - Confirmed `opId`s live in `idempotency_ledger` to prevent duplicate replay even
 *   after mid-flight crashes or double-submissions.
 * - Every record carries explicit `uid` and `profileSlot` ownership metadata,
 *   cryptographically bound into AES-GCM AAD.
 * - Exposes a clean `SyncQueueStore` interface with both `IndexedDbSyncQueueStore`
 *   (production browser) and `InMemorySyncQueueStore` (deterministic tests).
 */

import { ProfileSlot } from './tevokRepository';
import {
  CRYPTO_SCHEMA_VERSION,
  CryptoSessionContext,
  EncryptedEnvelope,
  KeyDerivationMaterial,
  createKeyDerivationMaterial,
  decryptPendingPayload,
  deriveUserAesGcmKey,
  encryptPendingPayload,
} from './secureCrypto';
import { ErrorClassification } from './connectivityMonitor';

export const ENCRYPTED_QUEUE_DB_NAME = 'tevok_encrypted_sync_queue_v1';
export const ENCRYPTED_QUEUE_DB_VERSION = 1;
export const STORE_OPERATIONS = 'operations';
export const STORE_KEY_META = 'key_meta';
export const STORE_IDEMPOTENCY = 'idempotency_ledger';

export type PendingOperationStatus =
  | 'pending'
  | 'sending'
  | 'synced'
  | 'temporary_failure'
  | 'needs_intervention';

export type SyncOperationType =
  | 'state_snapshot_patch'
  | 'quiz_completed'
  | 'note_updated'
  | 'progress_updated'
  | 'profile_updated';

export interface EncryptedPendingOperation {
  opId: string;
  uid: string;
  profileSlot: ProfileSlot;
  operationType: SyncOperationType;
  status: PendingOperationStatus;
  createdAt: string;
  updatedAt: string;
  attemptCount: number;
  baseRevision: number;
  lastError: string | null;
  lastErrorCategory: ErrorClassification | null;
  envelope: EncryptedEnvelope;
}

export interface IdempotencyEntry {
  ledgerKey: string; // `${uid}:${profileSlot}:${opId}`
  opId: string;
  uid: string;
  profileSlot: ProfileSlot;
  syncedAt: string;
}

export interface SyncQueueStore {
  getKeyMaterial(uid: string): Promise<KeyDerivationMaterial | null>;
  putKeyMaterial(material: KeyDerivationMaterial): Promise<void>;
  deleteKeyMaterial(uid: string): Promise<void>;

  putOperation(op: EncryptedPendingOperation): Promise<void>;
  getOperation(opId: string): Promise<EncryptedPendingOperation | null>;
  listOperations(filter?: {
    uid?: string;
    profileSlot?: ProfileSlot;
    statuses?: PendingOperationStatus[];
  }): Promise<EncryptedPendingOperation[]>;
  deleteOperation(opId: string): Promise<void>;

  hasIdempotencyKey(uid: string, profileSlot: ProfileSlot, opId: string): Promise<boolean>;
  recordIdempotencyKey(entry: IdempotencyEntry): Promise<void>;
  clearUserIdempotency(uid: string, profileSlot?: ProfileSlot): Promise<void>;
}

/**
 * In-memory implementation with the exact same contract as IndexedDB.
 * Used by automated tests and fallback environments without IndexedDB.
 */
export class InMemorySyncQueueStore implements SyncQueueStore {
  private ops = new Map<string, EncryptedPendingOperation>();
  private keyMeta = new Map<string, KeyDerivationMaterial>();
  private ledger = new Map<string, IdempotencyEntry>();

  async getKeyMaterial(uid: string): Promise<KeyDerivationMaterial | null> {
    const found = this.keyMeta.get(uid);
    return found ? { ...found } : null;
  }

  async putKeyMaterial(material: KeyDerivationMaterial): Promise<void> {
    this.keyMeta.set(material.uid, { ...material });
  }

  async deleteKeyMaterial(uid: string): Promise<void> {
    this.keyMeta.delete(uid);
  }

  async putOperation(op: EncryptedPendingOperation): Promise<void> {
    this.ops.set(op.opId, structuredClone(op));
  }

  async getOperation(opId: string): Promise<EncryptedPendingOperation | null> {
    const found = this.ops.get(opId);
    return found ? structuredClone(found) : null;
  }

  async listOperations(filter?: {
    uid?: string;
    profileSlot?: ProfileSlot;
    statuses?: PendingOperationStatus[];
  }): Promise<EncryptedPendingOperation[]> {
    const list: EncryptedPendingOperation[] = [];
    for (const op of this.ops.values()) {
      if (filter?.uid && op.uid !== filter.uid) continue;
      if (filter?.profileSlot && op.profileSlot !== filter.profileSlot) continue;
      if (filter?.statuses && !filter.statuses.includes(op.status)) continue;
      list.push(structuredClone(op));
    }
    return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async deleteOperation(opId: string): Promise<void> {
    this.ops.delete(opId);
  }

  async hasIdempotencyKey(uid: string, profileSlot: ProfileSlot, opId: string): Promise<boolean> {
    return this.ledger.has(`${uid}:${profileSlot}:${opId}`);
  }

  async recordIdempotencyKey(entry: IdempotencyEntry): Promise<void> {
    this.ledger.set(entry.ledgerKey, { ...entry });
    // Cap ledger size per user to avoid unbounded growth
    if (this.ledger.size > 500) {
      const oldest = Array.from(this.ledger.values())
        .sort((a, b) => a.syncedAt.localeCompare(b.syncedAt))
        .slice(0, this.ledger.size - 350);
      for (const item of oldest) {
        this.ledger.delete(item.ledgerKey);
      }
    }
  }

  async clearUserIdempotency(uid: string, profileSlot?: ProfileSlot): Promise<void> {
    for (const [k, v] of this.ledger.entries()) {
      if (v.uid === uid && (!profileSlot || v.profileSlot === profileSlot)) {
        this.ledger.delete(k);
      }
    }
  }

  /** Test inspection helper to read raw encrypted records stored at rest */
  getRawStoredRecords(): EncryptedPendingOperation[] {
    return Array.from(this.ops.values()).map((op) => structuredClone(op));
  }
}

/**
 * Real browser IndexedDB storage backend (`tevok_encrypted_sync_queue_v1`).
 */
export class IndexedDbSyncQueueStore implements SyncQueueStore {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB indisponível neste ambiente.'));
    }

    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(ENCRYPTED_QUEUE_DB_NAME, ENCRYPTED_QUEUE_DB_VERSION);

      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_OPERATIONS)) {
          const opStore = db.createObjectStore(STORE_OPERATIONS, { keyPath: 'opId' });
          opStore.createIndex('by_uid', 'uid', { unique: false });
          opStore.createIndex('by_uid_slot', ['uid', 'profileSlot'], { unique: false });
          opStore.createIndex('by_status', 'status', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_KEY_META)) {
          db.createObjectStore(STORE_KEY_META, { keyPath: 'uid' });
        }
        if (!db.objectStoreNames.contains(STORE_IDEMPOTENCY)) {
          const idempStore = db.createObjectStore(STORE_IDEMPOTENCY, { keyPath: 'ledgerKey' });
          idempStore.createIndex('by_uid', 'uid', { unique: false });
        }
      };

      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        this.dbPromise = null;
        reject(req.error ?? new Error('Falha ao abrir IndexedDB de sincronização segura.'));
      };
    });

    return this.dbPromise;
  }

  private async runTx<T>(
    storeName: string,
    mode: IDBTransactionMode,
    executor: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await this.openDb();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = executor(store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error(`Erro IndexedDB em ${storeName}.`));
    });
  }

  async getKeyMaterial(uid: string): Promise<KeyDerivationMaterial | null> {
    const res = await this.runTx<KeyDerivationMaterial | undefined>(
      STORE_KEY_META,
      'readonly',
      (store) => store.get(uid),
    );
    return res ?? null;
  }

  async putKeyMaterial(material: KeyDerivationMaterial): Promise<void> {
    await this.runTx(STORE_KEY_META, 'readwrite', (store) => store.put(material));
  }

  async deleteKeyMaterial(uid: string): Promise<void> {
    await this.runTx(STORE_KEY_META, 'readwrite', (store) => store.delete(uid));
  }

  async putOperation(op: EncryptedPendingOperation): Promise<void> {
    await this.runTx(STORE_OPERATIONS, 'readwrite', (store) => store.put(op));
  }

  async getOperation(opId: string): Promise<EncryptedPendingOperation | null> {
    const res = await this.runTx<EncryptedPendingOperation | undefined>(
      STORE_OPERATIONS,
      'readonly',
      (store) => store.get(opId),
    );
    return res ?? null;
  }

  async listOperations(filter?: {
    uid?: string;
    profileSlot?: ProfileSlot;
    statuses?: PendingOperationStatus[];
  }): Promise<EncryptedPendingOperation[]> {
    const db = await this.openDb();
    const all = await new Promise<EncryptedPendingOperation[]>((resolve, reject) => {
      const tx = db.transaction(STORE_OPERATIONS, 'readonly');
      const store = tx.objectStore(STORE_OPERATIONS);
      let req: IDBRequest<EncryptedPendingOperation[]>;
      if (filter?.uid && filter?.profileSlot) {
        req = store.index('by_uid_slot').getAll([filter.uid, filter.profileSlot]);
      } else if (filter?.uid) {
        req = store.index('by_uid').getAll(filter.uid);
      } else {
        req = store.getAll();
      }
      req.onsuccess = () => resolve(req.result ?? []);
      req.onerror = () => reject(req.error ?? new Error('Erro ao listar operações pendentes.'));
    });

    return all
      .filter((op) => {
        if (filter?.uid && op.uid !== filter.uid) return false;
        if (filter?.profileSlot && op.profileSlot !== filter.profileSlot) return false;
        if (filter?.statuses && !filter.statuses.includes(op.status)) return false;
        return true;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async deleteOperation(opId: string): Promise<void> {
    await this.runTx(STORE_OPERATIONS, 'readwrite', (store) => store.delete(opId));
  }

  async hasIdempotencyKey(uid: string, profileSlot: ProfileSlot, opId: string): Promise<boolean> {
    const key = `${uid}:${profileSlot}:${opId}`;
    const res = await this.runTx<IdempotencyEntry | undefined>(
      STORE_IDEMPOTENCY,
      'readonly',
      (store) => store.get(key),
    );
    return Boolean(res);
  }

  async recordIdempotencyKey(entry: IdempotencyEntry): Promise<void> {
    await this.runTx(STORE_IDEMPOTENCY, 'readwrite', (store) => store.put(entry));
  }

  async clearUserIdempotency(uid: string, profileSlot?: ProfileSlot): Promise<void> {
    const db = await this.openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_IDEMPOTENCY, 'readwrite');
      const store = tx.objectStore(STORE_IDEMPOTENCY);
      const req = store.index('by_uid').getAll(uid);
      req.onsuccess = () => {
        const rows = (req.result as IdempotencyEntry[]) ?? [];
        for (const row of rows) {
          if (!profileSlot || row.profileSlot === profileSlot) {
            store.delete(row.ledgerKey);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Erro ao limpar ledger de idempotência.'));
    });
  }
}

export function createDefaultSyncQueueStore(): SyncQueueStore {
  if (typeof indexedDB !== 'undefined') {
    return new IndexedDbSyncQueueStore();
  }
  return new InMemorySyncQueueStore();
}

export function generateOperationId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `op_${globalThis.crypto.randomUUID()}`;
  }
  return `op_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * High-level encrypted queue service wrapping `SyncQueueStore` + `secureCrypto`.
 */
export class EncryptedSyncQueue {
  constructor(private readonly store: SyncQueueStore = createDefaultSyncQueueStore()) {}

  private async getOrCreateKey(session: CryptoSessionContext): Promise<CryptoKey> {
    let material = await this.store.getKeyMaterial(session.uid);
    if (!material) {
      material = createKeyDerivationMaterial(session.uid);
      await this.store.putKeyMaterial(material);
    }
    return deriveUserAesGcmKey(session, material);
  }

  /**
   * Encrypts and persists a pending operation for `(session.uid, profileSlot)`.
   * Checks idempotency ledger and existing queue to avoid duplicates if the same `opId` is submitted twice.
   */
  async enqueue<T>(params: {
    session: CryptoSessionContext;
    profileSlot: ProfileSlot;
    operationType: SyncOperationType;
    payload: T;
    baseRevision: number;
    opId?: string;
    nowIso?: string;
  }): Promise<{ record: EncryptedPendingOperation; deduplicated: boolean }> {
    const opId = params.opId ?? generateOperationId();
    const nowIso = params.nowIso ?? new Date().toISOString();

    // Idempotency guard 1: already confirmed synced
    const alreadySynced = await this.store.hasIdempotencyKey(
      params.session.uid,
      params.profileSlot,
      opId,
    );
    if (alreadySynced) {
      const existing = await this.store.getOperation(opId);
      return {
        deduplicated: true,
        record: existing ?? {
          opId,
          uid: params.session.uid,
          profileSlot: params.profileSlot,
          operationType: params.operationType,
          status: 'synced',
          createdAt: nowIso,
          updatedAt: nowIso,
          attemptCount: 1,
          baseRevision: params.baseRevision,
          lastError: null,
          lastErrorCategory: null,
          envelope: {
            schemaVersion: CRYPTO_SCHEMA_VERSION,
            ivBase64: '',
            aad: '',
            ciphertextBase64: '',
            checksumSha256: '',
          },
        },
      };
    }

    // Idempotency guard 2: already queued with same opId
    const existingOp = await this.store.getOperation(opId);
    if (existingOp && existingOp.uid === params.session.uid) {
      return { record: existingOp, deduplicated: true };
    }

    const key = await this.getOrCreateKey(params.session);
    const envelope = await encryptPendingPayload(params.payload, key, {
      uid: params.session.uid,
      profileSlot: params.profileSlot,
      opId,
      schemaVersion: CRYPTO_SCHEMA_VERSION,
    });

    const record: EncryptedPendingOperation = {
      opId,
      uid: params.session.uid,
      profileSlot: params.profileSlot,
      operationType: params.operationType,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
      attemptCount: 0,
      baseRevision: params.baseRevision,
      lastError: null,
      lastErrorCategory: null,
      envelope,
    };

    await this.store.putOperation(record);
    return { record, deduplicated: false };
  }

  /**
   * Coalesces consecutive mutable state updates for the same `(uid, profileSlot)` into
   * the existing `'pending'` operation (never touching `'sending'` or `'needs_intervention'`),
   * keeping the original base snapshot while replacing targetState with the newest version.
   * This prevents bursts of redundant encrypted records and Firestore writes.
   */
  async upsertCoalescedOperation<T>(params: {
    session: CryptoSessionContext;
    profileSlot: ProfileSlot;
    operationType: SyncOperationType;
    baseRevision: number;
    buildPayload: (existing: T | null) => T;
    nowIso?: string;
  }): Promise<{ record: EncryptedPendingOperation; coalesced: boolean }> {
    const nowIso = params.nowIso ?? new Date().toISOString();
    const pendingList = await this.store.listOperations({
      uid: params.session.uid,
      profileSlot: params.profileSlot,
      statuses: ['pending'],
    });

    const reusable = pendingList.length > 0 ? pendingList[pendingList.length - 1] : null;
    if (reusable) {
      try {
        const existingPayload = await this.decryptOperation<T>(
          reusable,
          params.session,
          params.profileSlot,
        );
        const mergedPayload = params.buildPayload(existingPayload);
        const key = await this.getOrCreateKey(params.session);
        const envelope = await encryptPendingPayload(mergedPayload, key, {
          uid: params.session.uid,
          profileSlot: params.profileSlot,
          opId: reusable.opId,
          schemaVersion: CRYPTO_SCHEMA_VERSION,
        });
        const updated: EncryptedPendingOperation = {
          ...reusable,
          operationType: params.operationType,
          updatedAt: nowIso,
          envelope,
        };
        await this.store.putOperation(updated);
        return { record: updated, coalesced: true };
      } catch {
        // If existing pending payload cannot be decrypted, fall through and create a fresh record
      }
    }

    const freshPayload = params.buildPayload(null);
    const { record } = await this.enqueue<T>({
      session: params.session,
      profileSlot: params.profileSlot,
      operationType: params.operationType,
      payload: freshPayload,
      baseRevision: params.baseRevision,
      nowIso,
    });
    return { record, coalesced: false };
  }

  /**
   * Strictly verifies ownership (`record.uid === session.uid` and `record.profileSlot === expectedSlot`)
   * before deriving the key and decrypting the payload with AES-GCM + SHA-256 verification.
   */
  async decryptOperation<T>(
    record: EncryptedPendingOperation,
    session: CryptoSessionContext,
    expectedProfileSlot?: ProfileSlot,
  ): Promise<T> {
    if (!session.uid || record.uid !== session.uid) {
      throw new Error('Bloqueio de segurança: tentativa de descriptografar operação de outra conta.');
    }
    if (expectedProfileSlot && record.profileSlot !== expectedProfileSlot) {
      throw new Error('Bloqueio de segurança: operação pertence a outro perfil da conta.');
    }

    const material = await this.store.getKeyMaterial(session.uid);
    if (!material) {
      throw new Error('Material criptográfico não encontrado para esta conta neste dispositivo.');
    }

    const key = await deriveUserAesGcmKey(session, material);
    return decryptPendingPayload<T>(record.envelope, key, {
      uid: record.uid,
      profileSlot: record.profileSlot,
      opId: record.opId,
    });
  }

  async updateOperationStatus(
    opId: string,
    patch: Partial<
      Pick<
        EncryptedPendingOperation,
        'status' | 'attemptCount' | 'lastError' | 'lastErrorCategory' | 'updatedAt'
      >
    >,
  ): Promise<EncryptedPendingOperation | null> {
    const existing = await this.store.getOperation(opId);
    if (!existing) return null;
    const updated: EncryptedPendingOperation = {
      ...existing,
      ...patch,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    await this.store.putOperation(updated);
    return updated;
  }

  async markSyncedAndClean(record: EncryptedPendingOperation, nowIso?: string): Promise<void> {
    const syncedAt = nowIso ?? new Date().toISOString();
    await this.store.recordIdempotencyKey({
      ledgerKey: `${record.uid}:${record.profileSlot}:${record.opId}`,
      opId: record.opId,
      uid: record.uid,
      profileSlot: record.profileSlot,
      syncedAt,
    });
    // Remove confirmed ciphertext from local IndexedDB after cloud confirmation
    await this.store.deleteOperation(record.opId);
  }

  async isAlreadySynced(uid: string, profileSlot: ProfileSlot, opId: string): Promise<boolean> {
    return this.store.hasIdempotencyKey(uid, profileSlot, opId);
  }

  /**
   * Recovers operations stuck in `'sending'` state after an unexpected tab close,
   * crash, or mid-send network interruption, moving them safely back to `'pending'`.
   */
  async recoverInterruptedSendingOps(uid?: string): Promise<number> {
    const stuck = await this.store.listOperations({
      uid,
      statuses: ['sending'],
    });
    const nowIso = new Date().toISOString();
    for (const op of stuck) {
      await this.store.putOperation({
        ...op,
        status: 'pending',
        updatedAt: nowIso,
        lastError: 'Envio anterior interrompido antes da confirmação; reagendado com segurança.',
      });
    }
    return stuck.length;
  }

  async listActionableOperations(
    uid: string,
    profileSlot?: ProfileSlot,
  ): Promise<EncryptedPendingOperation[]> {
    return this.store.listOperations({
      uid,
      profileSlot,
      statuses: ['pending', 'temporary_failure'],
    });
  }

  async listAllUnsyncedOperations(
    uid: string,
    profileSlot?: ProfileSlot,
  ): Promise<EncryptedPendingOperation[]> {
    return this.store.listOperations({
      uid,
      profileSlot,
      statuses: ['pending', 'sending', 'temporary_failure', 'needs_intervention'],
    });
  }

  async countUnsynced(uid: string, profileSlot?: ProfileSlot): Promise<{
    total: number;
    pending: number;
    temporaryFailure: number;
    needsIntervention: number;
    sending: number;
  }> {
    const ops = await this.listAllUnsyncedOperations(uid, profileSlot);
    let pending = 0;
    let temporaryFailure = 0;
    let needsIntervention = 0;
    let sending = 0;
    for (const op of ops) {
      if (op.status === 'pending') pending++;
      else if (op.status === 'temporary_failure') temporaryFailure++;
      else if (op.status === 'needs_intervention') needsIntervention++;
      else if (op.status === 'sending') sending++;
    }
    return {
      total: ops.length,
      pending,
      temporaryFailure,
      needsIntervention,
      sending,
    };
  }

  /**
   * Deletes all queued records for a specific profile (used when user permanently deletes a profile).
   */
  async purgeProfileQueue(uid: string, profileSlot: ProfileSlot): Promise<void> {
    const ops = await this.store.listOperations({ uid, profileSlot });
    for (const op of ops) {
      await this.store.deleteOperation(op.opId);
    }
    await this.store.clearUserIdempotency(uid, profileSlot);
  }

  /**
   * Deletes all queued records and key material for an account (used when user permanently deletes account).
   */
  async purgeAccountQueue(uid: string): Promise<void> {
    const ops = await this.store.listOperations({ uid });
    for (const op of ops) {
      await this.store.deleteOperation(op.opId);
    }
    await this.store.clearUserIdempotency(uid);
    await this.store.deleteKeyMaterial(uid);
  }
}

export const encryptedSyncQueue = new EncryptedSyncQueue();
