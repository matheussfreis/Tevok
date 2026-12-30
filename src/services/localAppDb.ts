/**
 * Tevok — Persistent Local IndexedDB Storage Layer (`tevok_local_state_v1`)
 *
 * Dedicated local persistence layer for non-authoritative or draft client data that
 * must load instantaneously and survive page reloads/offline sessions without burning
 * unnecessary Cloud Firestore writes:
 * - UI preferences (`theme`, typography, layout toggles)
 * - Partial Bible reading drafts (last chapter, verse, visited verses before commit)
 * - Active in-progress quiz sessions (mirrored/recovered seamlessly across reloads)
 * - Per-profile section intro presentation seen flags
 *
 * Security & isolation guarantees:
 * - Every user-scoped record carries explicit `uid` and `profileSlot`.
 * - Keys are prefixed by `${uid}:${profileSlot}` so accounts/profiles never collide or leak.
 * - `clearProfileData(uid, slot)` and `clearAccountData(uid)` purge all local entries cleanly.
 * - Cloud Firestore remains the sole cross-device source of truth for study records.
 */

import type { PersistedQuizSession } from './navigationSession';
import type { ProfileSlot } from './tevokRepository';

export const LOCAL_APP_DB_NAME = 'tevok_local_state_v1';
export const LOCAL_APP_DB_VERSION = 2;
export const STORE_UI_PREFS = 'ui_prefs';
export const STORE_READING_DRAFTS = 'reading_drafts';
export const STORE_ACTIVE_QUIZZES = 'active_quizzes';
export const STORE_SECTION_INTROS = 'section_intros';
export const STORE_LEADERBOARD_CACHE = 'leaderboard_cache';

export interface QueuedLeaderboardWritePayload {
  ownerUid: string;
  profileSlot: ProfileSlot;
  isPublic: true;
  isAnonymous: boolean;
  displayName: string;
  avatarId: string;
  photoUrl?: string;
  xp: number;
  rankBadgeLabel: string;
  rankTitle: string;
  createdAtIso: string;
  createdLocalDate?: string;
  bestRankingPosition?: number;
  bestRankingMedalId?: string;
  publicStats: {
    readChapters: number;
    completedLessons: number;
    achievements: number;
    streakDays: number;
    studyDays: number;
  };
  featuredAchievementIds?: string[];
  equippedFrameId?: string;
  schemaVersion: number;
}

export interface QueuedLeaderboardWriteRecord {
  entryId: string;
  uid: string;
  profileSlot: ProfileSlot;
  fingerprint: string;
  payload: QueuedLeaderboardWritePayload;
  enqueuedAtMs: number;
}

export interface LocalLeaderboardCacheRecord {
  key: string; // e.g. 'global_top_100'
  entries: Array<{
    entryId: string;
    displayName: string;
    avatarId: string;
    photoUrl?: string;
    isAnonymous: boolean;
    xp: number;
    rankBadgeLabel: string;
    rankTitle: string;
    createdAtIso: string;
    createdLocalDate?: string;
    bestRankingPosition?: number;
    bestRankingMedalId?: string;
    publicStats?: {
      readChapters: number;
      completedLessons: number;
      achievements: number;
      streakDays: number;
      studyDays: number;
    };
    featuredAchievementIds?: string[];
    equippedFrameId?: string;
    updatedAtIso?: string;
  }>;
  fetchedAtMs: number;
  lastAttemptFailedAtMs?: number;
  pendingRead?: boolean;
  readQueuedAtMs?: number;
  pendingWrites?: Record<string, QueuedLeaderboardWriteRecord>;
}

export interface LocalReadingDraft {
  scopeKey: string; // `${uid}:${profileSlot}`
  uid: string;
  profileSlot: ProfileSlot;
  chapterId: string;
  verseNumber: number;
  visitedVerses: Record<string, number[]>;
  updatedAt: string;
}

export interface LocalSectionIntrosRecord {
  scopeKey: string; // `${uid}:${profileSlot}`
  uid: string;
  profileSlot: ProfileSlot;
  seen: Record<string, boolean>;
  updatedAt: string;
}

export interface LocalQuizRecord {
  scopeKey: string; // `${uid}:${profileSlot}`
  uid: string;
  profileSlot: ProfileSlot;
  session: PersistedQuizSession;
  updatedAt: string;
}

export interface LocalUiPrefsRecord {
  key: string; // e.g. `global` or `${uid}:${profileSlot}`
  uid?: string;
  profileSlot?: ProfileSlot;
  values: Record<string, unknown>;
  updatedAt: string;
}

export interface LocalAppStore {
  getUiPrefs(key: string): Promise<LocalUiPrefsRecord | null>;
  putUiPrefs(record: LocalUiPrefsRecord): Promise<void>;
  deleteUiPrefs(key: string): Promise<void>;

  getReadingDraft(scopeKey: string): Promise<LocalReadingDraft | null>;
  putReadingDraft(draft: LocalReadingDraft): Promise<void>;
  deleteReadingDraft(scopeKey: string): Promise<void>;

  getActiveQuiz(scopeKey: string): Promise<LocalQuizRecord | null>;
  putActiveQuiz(record: LocalQuizRecord): Promise<void>;
  deleteActiveQuiz(scopeKey: string): Promise<void>;

  getSectionIntros(scopeKey: string): Promise<LocalSectionIntrosRecord | null>;
  putSectionIntros(record: LocalSectionIntrosRecord): Promise<void>;
  deleteSectionIntros(scopeKey: string): Promise<void>;

  getLeaderboardCache(key: string): Promise<LocalLeaderboardCacheRecord | null>;
  putLeaderboardCache(record: LocalLeaderboardCacheRecord): Promise<void>;
  deleteLeaderboardCache(key: string): Promise<void>;
}

export function makeProfileScopeKey(uid: string, profileSlot: ProfileSlot): string {
  return `${uid}:${profileSlot}`;
}

export class InMemoryLocalAppStore implements LocalAppStore {
  private uiPrefs = new Map<string, LocalUiPrefsRecord>();
  private readingDrafts = new Map<string, LocalReadingDraft>();
  private activeQuizzes = new Map<string, LocalQuizRecord>();
  private sectionIntros = new Map<string, LocalSectionIntrosRecord>();
  private leaderboardCache = new Map<string, LocalLeaderboardCacheRecord>();

  async getUiPrefs(key: string): Promise<LocalUiPrefsRecord | null> {
    const found = this.uiPrefs.get(key);
    return found ? structuredClone(found) : null;
  }

  async putUiPrefs(record: LocalUiPrefsRecord): Promise<void> {
    this.uiPrefs.set(record.key, structuredClone(record));
  }

  async deleteUiPrefs(key: string): Promise<void> {
    this.uiPrefs.delete(key);
  }

  async getReadingDraft(scopeKey: string): Promise<LocalReadingDraft | null> {
    const found = this.readingDrafts.get(scopeKey);
    return found ? structuredClone(found) : null;
  }

  async putReadingDraft(draft: LocalReadingDraft): Promise<void> {
    this.readingDrafts.set(draft.scopeKey, structuredClone(draft));
  }

  async deleteReadingDraft(scopeKey: string): Promise<void> {
    this.readingDrafts.delete(scopeKey);
  }

  async getActiveQuiz(scopeKey: string): Promise<LocalQuizRecord | null> {
    const found = this.activeQuizzes.get(scopeKey);
    return found ? structuredClone(found) : null;
  }

  async putActiveQuiz(record: LocalQuizRecord): Promise<void> {
    this.activeQuizzes.set(record.scopeKey, structuredClone(record));
  }

  async deleteActiveQuiz(scopeKey: string): Promise<void> {
    this.activeQuizzes.delete(scopeKey);
  }

  async getSectionIntros(scopeKey: string): Promise<LocalSectionIntrosRecord | null> {
    const found = this.sectionIntros.get(scopeKey);
    return found ? structuredClone(found) : null;
  }

  async putSectionIntros(record: LocalSectionIntrosRecord): Promise<void> {
    this.sectionIntros.set(record.scopeKey, structuredClone(record));
  }

  async deleteSectionIntros(scopeKey: string): Promise<void> {
    this.sectionIntros.delete(scopeKey);
  }

  async getLeaderboardCache(key: string): Promise<LocalLeaderboardCacheRecord | null> {
    const found = this.leaderboardCache.get(key);
    return found ? structuredClone(found) : null;
  }

  async putLeaderboardCache(record: LocalLeaderboardCacheRecord): Promise<void> {
    this.leaderboardCache.set(record.key, structuredClone(record));
  }

  async deleteLeaderboardCache(key: string): Promise<void> {
    this.leaderboardCache.delete(key);
  }
}

export class IndexedDbLocalAppStore implements LocalAppStore {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB indisponível neste ambiente.'));
    }

    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(LOCAL_APP_DB_NAME, LOCAL_APP_DB_VERSION);

      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_UI_PREFS)) {
          db.createObjectStore(STORE_UI_PREFS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_READING_DRAFTS)) {
          db.createObjectStore(STORE_READING_DRAFTS, { keyPath: 'scopeKey' });
        }
        if (!db.objectStoreNames.contains(STORE_ACTIVE_QUIZZES)) {
          db.createObjectStore(STORE_ACTIVE_QUIZZES, { keyPath: 'scopeKey' });
        }
        if (!db.objectStoreNames.contains(STORE_SECTION_INTROS)) {
          db.createObjectStore(STORE_SECTION_INTROS, { keyPath: 'scopeKey' });
        }
        if (!db.objectStoreNames.contains(STORE_LEADERBOARD_CACHE)) {
          db.createObjectStore(STORE_LEADERBOARD_CACHE, { keyPath: 'key' });
        }
      };

      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        this.dbPromise = null;
        reject(req.error ?? new Error('Falha ao abrir IndexedDB local do Tevok.'));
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

  async getUiPrefs(key: string): Promise<LocalUiPrefsRecord | null> {
    const res = await this.runTx<LocalUiPrefsRecord | undefined>(
      STORE_UI_PREFS,
      'readonly',
      (s) => s.get(key),
    );
    return res ?? null;
  }

  async putUiPrefs(record: LocalUiPrefsRecord): Promise<void> {
    await this.runTx(STORE_UI_PREFS, 'readwrite', (s) => s.put(record));
  }

  async deleteUiPrefs(key: string): Promise<void> {
    await this.runTx(STORE_UI_PREFS, 'readwrite', (s) => s.delete(key));
  }

  async getReadingDraft(scopeKey: string): Promise<LocalReadingDraft | null> {
    const res = await this.runTx<LocalReadingDraft | undefined>(
      STORE_READING_DRAFTS,
      'readonly',
      (s) => s.get(scopeKey),
    );
    return res ?? null;
  }

  async putReadingDraft(draft: LocalReadingDraft): Promise<void> {
    await this.runTx(STORE_READING_DRAFTS, 'readwrite', (s) => s.put(draft));
  }

  async deleteReadingDraft(scopeKey: string): Promise<void> {
    await this.runTx(STORE_READING_DRAFTS, 'readwrite', (s) => s.delete(scopeKey));
  }

  async getActiveQuiz(scopeKey: string): Promise<LocalQuizRecord | null> {
    const res = await this.runTx<LocalQuizRecord | undefined>(
      STORE_ACTIVE_QUIZZES,
      'readonly',
      (s) => s.get(scopeKey),
    );
    return res ?? null;
  }

  async putActiveQuiz(record: LocalQuizRecord): Promise<void> {
    await this.runTx(STORE_ACTIVE_QUIZZES, 'readwrite', (s) => s.put(record));
  }

  async deleteActiveQuiz(scopeKey: string): Promise<void> {
    await this.runTx(STORE_ACTIVE_QUIZZES, 'readwrite', (s) => s.delete(scopeKey));
  }

  async getSectionIntros(scopeKey: string): Promise<LocalSectionIntrosRecord | null> {
    const res = await this.runTx<LocalSectionIntrosRecord | undefined>(
      STORE_SECTION_INTROS,
      'readonly',
      (s) => s.get(scopeKey),
    );
    return res ?? null;
  }

  async putSectionIntros(record: LocalSectionIntrosRecord): Promise<void> {
    await this.runTx(STORE_SECTION_INTROS, 'readwrite', (s) => s.put(record));
  }

  async deleteSectionIntros(scopeKey: string): Promise<void> {
    await this.runTx(STORE_SECTION_INTROS, 'readwrite', (s) => s.delete(scopeKey));
  }

  async getLeaderboardCache(key: string): Promise<LocalLeaderboardCacheRecord | null> {
    const res = await this.runTx<LocalLeaderboardCacheRecord | undefined>(
      STORE_LEADERBOARD_CACHE,
      'readonly',
      (s) => s.get(key),
    );
    return res ?? null;
  }

  async putLeaderboardCache(record: LocalLeaderboardCacheRecord): Promise<void> {
    await this.runTx(STORE_LEADERBOARD_CACHE, 'readwrite', (s) => s.put(record));
  }

  async deleteLeaderboardCache(key: string): Promise<void> {
    await this.runTx(STORE_LEADERBOARD_CACHE, 'readwrite', (s) => s.delete(key));
  }
}

export function createDefaultLocalAppStore(): LocalAppStore {
  if (typeof indexedDB !== 'undefined') {
    return new IndexedDbLocalAppStore();
  }
  return new InMemoryLocalAppStore();
}

const ALL_SLOTS: readonly ProfileSlot[] = ['slot_1', 'slot_2', 'slot_3'];

export class LocalAppDb {
  constructor(private readonly store: LocalAppStore = createDefaultLocalAppStore()) {}

  async saveUiPreferences(
    key: string,
    values: Record<string, unknown>,
    meta?: { uid?: string; profileSlot?: ProfileSlot },
  ): Promise<void> {
    const existing = await this.store.getUiPrefs(key);
    await this.store.putUiPrefs({
      key,
      uid: meta?.uid ?? existing?.uid,
      profileSlot: meta?.profileSlot ?? existing?.profileSlot,
      values: { ...(existing?.values ?? {}), ...values },
      updatedAt: new Date().toISOString(),
    });
  }

  async loadUiPreferences(key: string): Promise<Record<string, unknown>> {
    const record = await this.store.getUiPrefs(key);
    return record?.values ?? {};
  }

  async saveReadingDraft(
    uid: string,
    profileSlot: ProfileSlot,
    patch: {
      chapterId: string;
      verseNumber: number;
      visitedVerses?: Record<string, number[]>;
    },
  ): Promise<void> {
    if (!uid || !profileSlot) return;
    const scopeKey = makeProfileScopeKey(uid, profileSlot);
    const existing = await this.store.getReadingDraft(scopeKey);
    const mergedVisited: Record<string, number[]> = { ...(existing?.visitedVerses ?? {}) };
    if (patch.visitedVerses) {
      for (const [chId, nums] of Object.entries(patch.visitedVerses)) {
        const union = new Set([...(mergedVisited[chId] ?? []), ...nums]);
        mergedVisited[chId] = Array.from(union).sort((a, b) => a - b);
      }
    }
    await this.store.putReadingDraft({
      scopeKey,
      uid,
      profileSlot,
      chapterId: patch.chapterId,
      verseNumber: Math.max(1, Math.floor(patch.verseNumber)),
      visitedVerses: mergedVisited,
      updatedAt: new Date().toISOString(),
    });
  }

  async loadReadingDraft(uid: string, profileSlot: ProfileSlot): Promise<LocalReadingDraft | null> {
    if (!uid || !profileSlot) return null;
    const draft = await this.store.getReadingDraft(makeProfileScopeKey(uid, profileSlot));
    if (!draft || draft.uid !== uid || draft.profileSlot !== profileSlot) return null;
    return draft;
  }

  async clearReadingDraft(uid: string, profileSlot: ProfileSlot): Promise<void> {
    if (!uid || !profileSlot) return;
    await this.store.deleteReadingDraft(makeProfileScopeKey(uid, profileSlot));
  }

  async saveActiveQuiz(
    uid: string,
    profileSlot: ProfileSlot,
    session: PersistedQuizSession,
  ): Promise<void> {
    if (!uid || !profileSlot) return;
    const scopeKey = makeProfileScopeKey(uid, profileSlot);
    if (session.scopeKey !== scopeKey) return;
    await this.store.putActiveQuiz({
      scopeKey,
      uid,
      profileSlot,
      session,
      updatedAt: new Date().toISOString(),
    });
  }

  async loadActiveQuiz(uid: string, profileSlot: ProfileSlot): Promise<PersistedQuizSession | null> {
    if (!uid || !profileSlot) return null;
    const rec = await this.store.getActiveQuiz(makeProfileScopeKey(uid, profileSlot));
    if (!rec || rec.uid !== uid || rec.profileSlot !== profileSlot) return null;
    return rec.session;
  }

  async clearActiveQuiz(uid: string, profileSlot: ProfileSlot): Promise<void> {
    if (!uid || !profileSlot) return;
    await this.store.deleteActiveQuiz(makeProfileScopeKey(uid, profileSlot));
  }

  async saveSectionIntros(
    uid: string,
    profileSlot: ProfileSlot,
    seen: Record<string, boolean>,
  ): Promise<Record<string, boolean>> {
    if (!uid || !profileSlot) return seen;
    const scopeKey = makeProfileScopeKey(uid, profileSlot);
    const existing = await this.store.getSectionIntros(scopeKey);
    const merged: Record<string, boolean> = { ...(existing?.seen ?? {}) };
    for (const [k, v] of Object.entries(seen)) {
      if (v) merged[k] = true;
    }
    await this.store.putSectionIntros({
      scopeKey,
      uid,
      profileSlot,
      seen: merged,
      updatedAt: new Date().toISOString(),
    });
    return merged;
  }

  async replaceSectionIntros(
    uid: string,
    profileSlot: ProfileSlot,
    seen: Record<string, boolean>,
  ): Promise<void> {
    if (!uid || !profileSlot) return;
    const scopeKey = makeProfileScopeKey(uid, profileSlot);
    await this.store.putSectionIntros({
      scopeKey,
      uid,
      profileSlot,
      seen: { ...seen },
      updatedAt: new Date().toISOString(),
    });
  }

  async loadSectionIntros(uid: string, profileSlot: ProfileSlot): Promise<Record<string, boolean>> {
    if (!uid || !profileSlot) return {};
    const rec = await this.store.getSectionIntros(makeProfileScopeKey(uid, profileSlot));
    if (!rec || rec.uid !== uid || rec.profileSlot !== profileSlot) return {};
    return rec.seen ?? {};
  }

  async clearProfileData(uid: string, profileSlot: ProfileSlot): Promise<void> {
    if (!uid || !profileSlot) return;
    const scopeKey = makeProfileScopeKey(uid, profileSlot);
    await Promise.all([
      this.store.deleteUiPrefs(scopeKey),
      this.store.deleteReadingDraft(scopeKey),
      this.store.deleteActiveQuiz(scopeKey),
      this.store.deleteSectionIntros(scopeKey),
    ]);
  }

  async clearAccountData(uid: string): Promise<void> {
    if (!uid) return;
    await Promise.all(ALL_SLOTS.map((slot) => this.clearProfileData(uid, slot)));
  }

  async loadLeaderboardCache(key = 'global_top_100'): Promise<LocalLeaderboardCacheRecord | null> {
    return this.store.getLeaderboardCache(key);
  }

  async saveLeaderboardCache(record: LocalLeaderboardCacheRecord): Promise<void> {
    await this.store.putLeaderboardCache(record);
  }

  async clearLeaderboardCache(key = 'global_top_100'): Promise<void> {
    await this.store.deleteLeaderboardCache(key);
  }
}

export const localAppDb = new LocalAppDb();
