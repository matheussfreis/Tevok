/**
 * Tevok — Contextual Study Return Registry
 *
 * Preserves the student's originating study context (module, content ID, step, journey)
 * when the student jumps from an active study into Flashcards/Colecionáveis or explores
 * multiple subsequent modules/tabs, so they can reliably return to their exact starting point.
 *
 * Scoped strictly per `(uid:profileSlot)` and safe across page reloads and re-logins.
 */

import type { MainTab, ModuleId } from '../types/teolearn';
import type { SimpleStorageLike } from './navigationSession';

export interface StudyReturnOrigin {
  id: string;
  sourceTab: MainTab;
  sourceModule: ModuleId;
  sourceContentId?: string;
  sourceStep?: number;
  sourceJourneyId?: string;
  sourceChapterId?: string;
  sourceVerse?: number;
  sourceTitle: string;
  returnLabel: string;
  enteredVia: 'flashcard' | 'crosslink' | 'tab_switch';
  hops: number;
  createdAtIso: string;
  updatedAtIso: string;
}

const RETURN_ORIGIN_PREFIX = 'tevok_study_return_origin_v1:';
export const STUDY_RETURN_TTL_MS = 24 * 60 * 60 * 1000;

function getDefaultStorage(): SimpleStorageLike | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function getStudyReturnKey(scopeKey: string): string {
  return `${RETURN_ORIGIN_PREFIX}${scopeKey}`;
}

export function readStudyReturnOrigin(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): StudyReturnOrigin | null {
  if (!scopeKey || !storage) return null;
  try {
    const raw = storage.getItem(getStudyReturnKey(scopeKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudyReturnOrigin> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.sourceTab !== 'string' || typeof parsed.sourceModule !== 'string') return null;
    if (typeof parsed.sourceTitle !== 'string' || !parsed.sourceTitle.trim()) return null;
    if (typeof parsed.updatedAtIso === 'string') {
      const ts = Date.parse(parsed.updatedAtIso);
      if (Number.isFinite(ts) && nowMs - ts > STUDY_RETURN_TTL_MS) {
        storage.removeItem(getStudyReturnKey(scopeKey));
        return null;
      }
    }
    return {
      id: typeof parsed.id === 'string' && parsed.id ? parsed.id : `ret:${parsed.sourceModule}`,
      sourceTab: parsed.sourceTab as MainTab,
      sourceModule: parsed.sourceModule as ModuleId,
      sourceContentId: typeof parsed.sourceContentId === 'string' ? parsed.sourceContentId : undefined,
      sourceStep:
        typeof parsed.sourceStep === 'number' && Number.isFinite(parsed.sourceStep)
          ? parsed.sourceStep
          : undefined,
      sourceJourneyId: typeof parsed.sourceJourneyId === 'string' ? parsed.sourceJourneyId : undefined,
      sourceChapterId: typeof parsed.sourceChapterId === 'string' ? parsed.sourceChapterId : undefined,
      sourceVerse:
        typeof parsed.sourceVerse === 'number' && Number.isFinite(parsed.sourceVerse)
          ? parsed.sourceVerse
          : undefined,
      sourceTitle: parsed.sourceTitle.slice(0, 80),
      returnLabel:
        typeof parsed.returnLabel === 'string' && parsed.returnLabel.trim()
          ? parsed.returnLabel.slice(0, 60)
          : parsed.sourceTitle.slice(0, 60),
      enteredVia:
        parsed.enteredVia === 'flashcard' ||
        parsed.enteredVia === 'crosslink' ||
        parsed.enteredVia === 'tab_switch'
          ? parsed.enteredVia
          : 'flashcard',
      hops: typeof parsed.hops === 'number' && Number.isFinite(parsed.hops) ? Math.max(0, parsed.hops) : 0,
      createdAtIso:
        typeof parsed.createdAtIso === 'string' && parsed.createdAtIso
          ? parsed.createdAtIso
          : new Date(nowMs).toISOString(),
      updatedAtIso:
        typeof parsed.updatedAtIso === 'string' && parsed.updatedAtIso
          ? parsed.updatedAtIso
          : new Date(nowMs).toISOString(),
    };
  } catch {
    return null;
  }
}

export function setStudyReturnOrigin(
  scopeKey: string | null | undefined,
  origin: Omit<StudyReturnOrigin, 'hops' | 'createdAtIso' | 'updatedAtIso'>,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): StudyReturnOrigin | null {
  if (!scopeKey || !storage) return null;
  const nowIso = new Date(nowMs).toISOString();
  const entry: StudyReturnOrigin = {
    ...origin,
    sourceTitle: origin.sourceTitle.slice(0, 80),
    returnLabel: origin.returnLabel.slice(0, 60),
    hops: 0,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
  try {
    storage.setItem(getStudyReturnKey(scopeKey), JSON.stringify(entry));
    return entry;
  } catch {
    return entry;
  }
}

export function recordStudyReturnHop(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): StudyReturnOrigin | null {
  const existing = readStudyReturnOrigin(scopeKey, storage, nowMs);
  if (!existing || !scopeKey || !storage) return null;
  const updated: StudyReturnOrigin = {
    ...existing,
    hops: existing.hops + 1,
    updatedAtIso: new Date(nowMs).toISOString(),
  };
  try {
    storage.setItem(getStudyReturnKey(scopeKey), JSON.stringify(updated));
  } catch {
    // ignore storage quota errors safely
  }
  return updated;
}

export function clearStudyReturnOrigin(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!scopeKey || !storage) return;
  try {
    storage.removeItem(getStudyReturnKey(scopeKey));
  } catch {
    // ignore
  }
}

export function clearAllAccountStudyReturnOrigins(
  uid: string | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!uid || !storage) return;
  for (const slot of ['slot_1', 'slot_2', 'slot_3'] as const) {
    clearStudyReturnOrigin(`${uid}:${slot}`, storage);
  }
}
