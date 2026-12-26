/**
 * TEVOK — Lossless Legacy Local Data Migration Service
 *
 * Detects pre-cloud TEOLEARN data saved in browser `localStorage` or legacy
 * IndexedDB (`teolearn_offline_db`), validates & sanitizes it, persists it
 * to Cloud Firestore under a chosen user profile, verifies remote read-back,
 * and ONLY cleans legacy local keys AFTER confirmed cloud integrity.
 */

import { hydrateState } from '../engine/storage';
import { TeolearnState } from '../types/teolearn';

export const LEGACY_STATE_KEY = 'teolearn_v2_state';
export const LEGACY_BIBLIOMANCY_SAVED_KEY = 'teolearn_bibliomancy_saved';
export const LEGACY_BIBLIOMANCY_APPLIED_KEY = 'teolearn_bibliomancy_applied';
export const LEGACY_CLOUD_META_KEY = 'teolearn_cloud_sync_meta_v1';
export const LEGACY_IDB_NAME = 'teolearn_offline_db';
export const LEGACY_IDB_STORE = 'app_state';

export interface LegacyLocalSummary {
  hasLegacyData: boolean;
  source: 'localStorage' | 'indexedDB' | 'both' | 'none';
  profileName: string;
  xp: number;
  readChaptersCount: number;
  completedLessonsCount: number;
  notesCount: number;
  bookmarksCount: number;
  sermonsCount: number;
  journalCount: number;
  attemptsCount: number;
  totalRecords: number;
  state: TeolearnState | null;
}

export interface StorageAdapter {
  getItem(key: string): string | null;
  removeItem(key: string): void;
}

function getBrowserStorage(override?: StorageAdapter): StorageAdapter | null {
  if (override) return override;
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return null;
  return window.localStorage;
}

function readLegacyStringArray(storage: StorageAdapter | null, key: string): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

async function readLegacyIndexedDbState(): Promise<Partial<TeolearnState> | null> {
  if (typeof indexedDB === 'undefined') return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(LEGACY_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        // Do not create new stores if none exist
      };
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(LEGACY_IDB_STORE)) {
          db.close();
          resolve(null);
          return;
        }
        try {
          const tx = db.transaction(LEGACY_IDB_STORE, 'readonly');
          const getReq = tx.objectStore(LEGACY_IDB_STORE).get('primary');
          getReq.onsuccess = () => {
            const val = getReq.result as Partial<TeolearnState> | undefined;
            db.close();
            resolve(val && typeof val === 'object' ? val : null);
          };
          getReq.onerror = () => {
            db.close();
            resolve(null);
          };
        } catch {
          db.close();
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function deleteLegacyIndexedDb(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  await new Promise<void>((resolve) => {
    try {
      const req = indexedDB.deleteDatabase(LEGACY_IDB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function isMeaningfulLegacyState(state: TeolearnState): boolean {
  return Boolean(
    state.profile.onboardingComplete ||
      state.profile.name.trim().length > 0 ||
      state.xp > 0 ||
      state.readChapterIds.length > 0 ||
      state.completedUnitIds.length > 0 ||
      state.notes.length > 0 ||
      (state.bookmarks?.length ?? 0) > 0 ||
      state.sermons.length > 0 ||
      state.journal.length > 0 ||
      state.attempts.length > 0,
  );
}

export async function inspectLegacyLocalData(
  storageOverride?: StorageAdapter,
): Promise<LegacyLocalSummary> {
  const empty: LegacyLocalSummary = {
    hasLegacyData: false,
    source: 'none',
    profileName: '',
    xp: 0,
    readChaptersCount: 0,
    completedLessonsCount: 0,
    notesCount: 0,
    bookmarksCount: 0,
    sermonsCount: 0,
    journalCount: 0,
    attemptsCount: 0,
    totalRecords: 0,
    state: null,
  };

  const storage = getBrowserStorage(storageOverride);
  let lsParsed: Partial<TeolearnState> | null = null;
  if (storage) {
    try {
      const raw = storage.getItem(LEGACY_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          lsParsed = parsed as Partial<TeolearnState>;
        }
      }
    } catch {
      lsParsed = null;
    }
  }

  const idbParsed = storageOverride ? null : await readLegacyIndexedDbState();
  if (!lsParsed && !idbParsed) {
    return empty;
  }

  // Pick the richest snapshot (higher XP or more records)
  let chosenRaw: Partial<TeolearnState>;
  let source: LegacyLocalSummary['source'] = 'localStorage';
  if (lsParsed && idbParsed) {
    const lsXp = typeof lsParsed.xp === 'number' ? lsParsed.xp : 0;
    const idbXp = typeof idbParsed.xp === 'number' ? idbParsed.xp : 0;
    chosenRaw = idbXp > lsXp ? idbParsed : lsParsed;
    source = 'both';
  } else if (lsParsed) {
    chosenRaw = lsParsed;
    source = 'localStorage';
  } else {
    chosenRaw = idbParsed!;
    source = 'indexedDB';
  }

  // Fold legacy bibliomancy keys if not already inside state
  const legacySaved = readLegacyStringArray(storage, LEGACY_BIBLIOMANCY_SAVED_KEY);
  const legacyApplied = readLegacyStringArray(storage, LEGACY_BIBLIOMANCY_APPLIED_KEY);
  const hydrated = hydrateState({
    ...chosenRaw,
    bibliomancySavedIds:
      Array.isArray(chosenRaw.bibliomancySavedIds) && chosenRaw.bibliomancySavedIds.length > 0
        ? chosenRaw.bibliomancySavedIds
        : legacySaved,
    bibliomancyAppliedIds:
      Array.isArray(chosenRaw.bibliomancyAppliedIds) && chosenRaw.bibliomancyAppliedIds.length > 0
        ? chosenRaw.bibliomancyAppliedIds
        : legacyApplied,
  });

  if (!isMeaningfulLegacyState(hydrated)) {
    return empty;
  }

  // Cap migrated XP within server-enforced ceiling for one-time migration
  hydrated.xp = Math.min(hydrated.xp, 100000);
  hydrated.profile.onboardingComplete = true;

  const totalRecords =
    hydrated.readChapterIds.length +
    hydrated.completedUnitIds.length +
    hydrated.notes.length +
    (hydrated.bookmarks?.length ?? 0) +
    hydrated.sermons.length +
    hydrated.journal.length +
    hydrated.attempts.length +
    hydrated.favorites.length;

  return {
    hasLegacyData: true,
    source,
    profileName: hydrated.profile.name || 'Perfil Migrado',
    xp: hydrated.xp,
    readChaptersCount: hydrated.readChapterIds.length,
    completedLessonsCount: hydrated.completedUnitIds.length,
    notesCount: hydrated.notes.length,
    bookmarksCount: hydrated.bookmarks?.length ?? 0,
    sermonsCount: hydrated.sermons.length,
    journalCount: hydrated.journal.length,
    attemptsCount: hydrated.attempts.length,
    totalRecords,
    state: hydrated,
  };
}

/**
 * Purges legacy local user-data keys ONLY AFTER confirmed cloud persistence
 * and integrity read-back verification.
 */
export async function clearLegacyLocalDataAfterConfirmedMigration(
  storageOverride?: StorageAdapter,
): Promise<void> {
  const storage = getBrowserStorage(storageOverride);
  if (storage) {
    for (const key of [
      LEGACY_STATE_KEY,
      LEGACY_BIBLIOMANCY_SAVED_KEY,
      LEGACY_BIBLIOMANCY_APPLIED_KEY,
      LEGACY_CLOUD_META_KEY,
    ]) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore storage errors gracefully
      }
    }
  }
  if (!storageOverride) {
    await deleteLegacyIndexedDb();
  }
}

export interface MigrationExecutionResult {
  migrated: boolean;
  verified: boolean;
  error?: string;
}

/**
 * Transactional migration orchestrator (purely testable with injected persist/verify hooks):
 * 1. Persists sanitized state to Firestore
 * 2. Reads back and verifies integrity (XP, name, notes/chapters count)
 * 3. ONLY clears legacy localStorage/IndexedDB when both persist and verify succeed.
 *    On any failure, legacy local data stays untouched (rollback safe).
 */
export async function executeConfirmedLegacyMigration(params: {
  legacy: LegacyLocalSummary;
  persistToCloud: (state: TeolearnState) => Promise<void>;
  verifyCloudIntegrity: (expected: TeolearnState) => Promise<boolean>;
  storageOverride?: StorageAdapter;
}): Promise<MigrationExecutionResult> {
  const { legacy, persistToCloud, verifyCloudIntegrity, storageOverride } = params;
  if (!legacy.hasLegacyData || !legacy.state) {
    return { migrated: false, verified: false, error: 'Nenhum dado local legado encontrado.' };
  }

  try {
    await persistToCloud(legacy.state);
    const verified = await verifyCloudIntegrity(legacy.state);
    if (!verified) {
      return {
        migrated: false,
        verified: false,
        error:
          'A confirmação de integridade na nuvem falhou. Seus dados locais foram preservados intactos para nova tentativa.',
      };
    }

    await clearLegacyLocalDataAfterConfirmedMigration(storageOverride);
    return { migrated: true, verified: true };
  } catch (err: unknown) {
    return {
      migrated: false,
      verified: false,
      error:
        err instanceof Error
          ? err.message
          : 'Erro ao migrar dados para a nuvem. Seus dados locais foram preservados.',
    };
  }
}
