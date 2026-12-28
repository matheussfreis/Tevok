/**
 * Tevok — Smart Suspended Activities Registry
 *
 * Manages activities that the user temporarily leaves to consult another module
 * (e.g., pausing a Quiz to open a Bible chapter, Study, or Atlas map) while keeping
 * full context recoverable across page switches, browser refreshes, and app reopens.
 *
 * Strictly scoped per `(uid, profileSlot)` and cleared on profile/account deletion.
 */

import { MainTab, ModuleId } from '../types/teolearn';
import { SimpleStorageLike } from './navigationSession';

export type SuspendedActivityKind = 'quiz' | 'bible' | 'study' | 'formation';
export type SuspendedActivityStatus = 'suspended' | 'completed' | 'abandoned';

export interface SuspendedActivity {
  id: string;
  kind: SuspendedActivityKind;
  status: SuspendedActivityStatus;
  title: string;
  subtitle?: string;
  returnLabel: string;
  tab: MainTab;
  module: ModuleId;
  activeChapterId?: string;
  bibleJumpVerse?: number;
  schoolUnitPreset?: string;
  schoolStepPreset?: number;
  formationTopicId?: string;
  formationStepIdx?: number;
  formationJourneyId?: string;
  termTargetId?: string;
  bookTargetId?: string;
  atlasPlaceId?: string | null;
  charId?: string | null;
  quizSubView?: 'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards';
  updatedAt: string;
}

const SUSPENDED_PREFIX = 'tevok_suspended_activities_v1:';
const MAX_SUSPENDED_ACTIVITIES = 5;
export const SUSPENDED_TTL_MS = 24 * 60 * 60 * 1000;

function getDefaultStorage(): SimpleStorageLike | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function getSuspendedStorageKey(scopeKey: string): string {
  return `${SUSPENDED_PREFIX}${scopeKey}`;
}

export function readSuspendedActivities(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): SuspendedActivity[] {
  if (!scopeKey || !storage) return [];
  try {
    const raw = storage.getItem(getSuspendedStorageKey(scopeKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    const valid: SuspendedActivity[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Partial<SuspendedActivity>;
      if (rec.status !== 'suspended') continue;
      if (typeof rec.id !== 'string' || typeof rec.tab !== 'string' || typeof rec.module !== 'string') {
        continue;
      }
      if (rec.updatedAt) {
        const ts = Date.parse(rec.updatedAt);
        if (Number.isFinite(ts) && nowMs - ts > SUSPENDED_TTL_MS) {
          continue;
        }
      }
      valid.push({
        id: rec.id,
        kind:
          rec.kind === 'quiz' ||
          rec.kind === 'bible' ||
          rec.kind === 'study' ||
          rec.kind === 'formation'
            ? rec.kind
            : 'study',
        status: 'suspended',
        title: typeof rec.title === 'string' && rec.title.trim() ? rec.title.slice(0, 60) : 'Atividade',
        subtitle: typeof rec.subtitle === 'string' ? rec.subtitle.slice(0, 80) : undefined,
        returnLabel:
          typeof rec.returnLabel === 'string' && rec.returnLabel.trim()
            ? rec.returnLabel.slice(0, 40)
            : 'Voltar à atividade',
        tab: rec.tab as MainTab,
        module: rec.module as ModuleId,
        activeChapterId: typeof rec.activeChapterId === 'string' ? rec.activeChapterId : undefined,
        bibleJumpVerse:
          typeof rec.bibleJumpVerse === 'number' && Number.isFinite(rec.bibleJumpVerse)
            ? rec.bibleJumpVerse
            : undefined,
        schoolUnitPreset: typeof rec.schoolUnitPreset === 'string' ? rec.schoolUnitPreset : undefined,
        schoolStepPreset:
          typeof rec.schoolStepPreset === 'number' && Number.isFinite(rec.schoolStepPreset)
            ? rec.schoolStepPreset
            : undefined,
        formationTopicId: typeof rec.formationTopicId === 'string' ? rec.formationTopicId : undefined,
        formationStepIdx:
          typeof rec.formationStepIdx === 'number' && Number.isFinite(rec.formationStepIdx)
            ? rec.formationStepIdx
            : undefined,
        formationJourneyId: typeof rec.formationJourneyId === 'string' ? rec.formationJourneyId : undefined,
        termTargetId: typeof rec.termTargetId === 'string' ? rec.termTargetId : undefined,
        bookTargetId: typeof rec.bookTargetId === 'string' ? rec.bookTargetId : undefined,
        atlasPlaceId: typeof rec.atlasPlaceId === 'string' ? rec.atlasPlaceId : null,
        charId: typeof rec.charId === 'string' ? rec.charId : null,
        quizSubView: rec.quizSubView,
        updatedAt: rec.updatedAt || new Date(nowMs).toISOString(),
      });
    }

    return valid
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, MAX_SUSPENDED_ACTIVITIES);
  } catch {
    return [];
  }
}

function writeList(
  scopeKey: string,
  list: SuspendedActivity[],
  storage: SimpleStorageLike | null,
): void {
  if (!storage) return;
  try {
    const clean = list.filter((a) => a.status === 'suspended').slice(0, MAX_SUSPENDED_ACTIVITIES);
    if (clean.length === 0) {
      storage.removeItem(getSuspendedStorageKey(scopeKey));
    } else {
      storage.setItem(getSuspendedStorageKey(scopeKey), JSON.stringify(clean));
    }
  } catch {
    // Ignore quota errors safely
  }
}

export function suspendActivity(
  scopeKey: string | null | undefined,
  activity: Omit<SuspendedActivity, 'status' | 'updatedAt'>,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): SuspendedActivity[] {
  if (!scopeKey) return [];
  const current = readSuspendedActivities(scopeKey, storage, nowMs);
  const entry: SuspendedActivity = {
    ...activity,
    status: 'suspended',
    updatedAt: new Date(nowMs).toISOString(),
  };
  const next = [
    entry,
    ...current.filter((a) => a.id !== entry.id),
  ].slice(0, MAX_SUSPENDED_ACTIVITIES);
  writeList(scopeKey, next, storage);
  return next;
}

export function resolveSuspendedActivity(
  scopeKey: string | null | undefined,
  activityId: string,
  _resolution: 'completed' | 'abandoned' | 'resumed',
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): SuspendedActivity[] {
  if (!scopeKey) return [];
  const current = readSuspendedActivities(scopeKey, storage, nowMs);
  const next = current.filter((a) => a.id !== activityId);
  writeList(scopeKey, next, storage);
  return next;
}

export function clearSuspendedActivitiesByKind(
  scopeKey: string | null | undefined,
  kind: SuspendedActivityKind,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): SuspendedActivity[] {
  if (!scopeKey) return [];
  const current = readSuspendedActivities(scopeKey, storage, nowMs);
  const next = current.filter((a) => a.kind !== kind);
  writeList(scopeKey, next, storage);
  return next;
}

export function clearProfileSuspendedActivities(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!scopeKey || !storage) return;
  try {
    storage.removeItem(getSuspendedStorageKey(scopeKey));
  } catch {
    // Ignore errors safely
  }
}

export function clearAllAccountSuspendedActivities(
  uid: string | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!uid || !storage) return;
  for (const slot of ['slot_1', 'slot_2', 'slot_3'] as const) {
    clearProfileSuspendedActivities(`${uid}:${slot}`, storage);
  }
}
