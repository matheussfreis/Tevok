/**
 * Tevok — Navigation & Active Activity Persistence (UI Context Only)
 *
 * Persists strictly navigation context (active profile slot, tab, module,
 * active Bible chapter, and in-progress quiz state) scoped by verified
 * Firebase `uid` (and `profileSlot` for quiz sessions).
 *
 * Security boundaries:
 * - NEVER stores authentication tokens, credentials, or authoritative study records.
 * - Cloud Firestore remains the sole source of truth for user data and profiles.
 * - Restoration happens strictly AFTER Firebase Auth verifies the user AND
 *   confirms the saved profile slot still exists under that account.
 * - Completed or abandoned quizzes are cleared immediately so they never resurrect.
 */

import { getUiPref, setUiPref } from '../engine/uiPrefs';
import {
  AnswerOutcome,
  Difficulty,
  ModuleId,
  QuizAttempt,
  QuizQuestion,
} from '../types/teolearn';
import type { ProfileSlot } from './tevokRepository';

export type PersistedMainTab = 'inicio' | 'biblia' | 'aprender' | 'desafios' | 'perfil';
export type PersistedQuizSubView = 'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards';

export interface PersistedNavigationState {
  uid: string;
  activeProfileSlot: ProfileSlot | null;
  lastUsedProfileSlot: ProfileSlot | null;
  activeTab: PersistedMainTab;
  activeModule: ModuleId;
  activeChapterId: string;
  bibleJumpVerse?: number;
  quizSubView: PersistedQuizSubView;
  quizCategoryPreset: string;
  formationTopicId?: string;
  formationStepIdx?: number;
  formationJourneyId?: string;
  schoolUnitPreset?: string;
  schoolStepPreset?: number;
  bookTargetId?: string;
  updatedAt: string;
}

export interface PersistedQuizSessionItem {
  questionId: string;
  outcome: AnswerOutcome;
  questionSnapshot?: QuizQuestion;
}

export interface PersistedQuizSession {
  scopeKey: string;
  view: 'play' | 'daily';
  questionIds: string[];
  questionSnapshots?: Record<string, QuizQuestion>;
  qIdx: number;
  sessionItems: PersistedQuizSessionItem[];
  sessionXp: number;
  sessionStreak: number;
  currentDiff: Difficulty;
  diffTrend: 'up' | 'down' | 'same';
  sourceMode: QuizAttempt['source'];
  remediationPhase: 'explain' | 'answer';
  adaptiveMode: boolean;
  adaptiveTargetCount: number;
  sessionTitle: string;
  sessionBannerNote: string | null;
  feedback: { outcome: AnswerOutcome; selected: number | null } | null;
  presentationSeed: number;
  savedAt: string;
}

const NAV_PREFIX = 'tevok_nav_session_v1:';
const QUIZ_PREFIX = 'tevok_active_quiz_v1:';
const VALID_SLOTS = new Set<string>(['slot_1', 'slot_2', 'slot_3']);
const VALID_TABS = new Set<string>(['inicio', 'biblia', 'aprender', 'desafios', 'perfil']);
const VALID_QUIZ_VIEWS = new Set<string>(['hub', 'play', 'review', 'daily', 'truth', 'flashcards']);

export const QUIZ_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const NAV_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface SimpleStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): SimpleStorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function getSessionStorage(): SimpleStorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isFresh(iso: string | undefined, ttlMs: number, nowMs: number): boolean {
  if (!iso) return false;
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return false;
  return nowMs - parsed >= -60_000 && nowMs - parsed <= ttlMs;
}

function sanitizeSlot(value: unknown): ProfileSlot | null {
  if (typeof value === 'string' && VALID_SLOTS.has(value)) {
    return value as ProfileSlot;
  }
  return null;
}

export function getNavSessionStorageKey(uid: string): string {
  return `${NAV_PREFIX}${uid}`;
}

export function getQuizSessionStorageKey(scopeKey: string): string {
  return `${QUIZ_PREFIX}${scopeKey}`;
}

export function readNavigationSession(
  uid: string,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): PersistedNavigationState | null {
  if (!uid || !storage) return null;
  try {
    const raw = storage.getItem(getNavSessionStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedNavigationState>;
    if (!parsed || parsed.uid !== uid) return null;
    if (!isFresh(parsed.updatedAt, NAV_SESSION_TTL_MS, nowMs)) {
      storage.removeItem(getNavSessionStorageKey(uid));
      return null;
    }
    const activeProfileSlot = sanitizeSlot(parsed.activeProfileSlot);
    const lastUsedProfileSlot = sanitizeSlot(parsed.lastUsedProfileSlot) ?? activeProfileSlot;
    const activeTab: PersistedMainTab =
      typeof parsed.activeTab === 'string' && VALID_TABS.has(parsed.activeTab)
        ? (parsed.activeTab as PersistedMainTab)
        : 'inicio';
    const quizSubView: PersistedQuizSubView =
      typeof parsed.quizSubView === 'string' && VALID_QUIZ_VIEWS.has(parsed.quizSubView)
        ? (parsed.quizSubView as PersistedQuizSubView)
        : 'hub';
    const activeModule =
      typeof parsed.activeModule === 'string' && parsed.activeModule.length > 0 && parsed.activeModule.length <= 40
        ? (parsed.activeModule as ModuleId)
        : 'hub';
    const activeChapterId =
      typeof parsed.activeChapterId === 'string' && /^[a-z0-9-]{3,20}$/i.test(parsed.activeChapterId)
        ? parsed.activeChapterId
        : 'jhn-4';
    const bibleJumpVerse =
      typeof parsed.bibleJumpVerse === 'number' &&
      Number.isFinite(parsed.bibleJumpVerse) &&
      parsed.bibleJumpVerse >= 1 &&
      parsed.bibleJumpVerse <= 200
        ? Math.floor(parsed.bibleJumpVerse)
        : undefined;

    return {
      uid,
      activeProfileSlot,
      lastUsedProfileSlot,
      activeTab,
      activeModule,
      activeChapterId,
      bibleJumpVerse,
      quizSubView,
      quizCategoryPreset:
        typeof parsed.quizCategoryPreset === 'string' ? parsed.quizCategoryPreset.slice(0, 80) : 'Todas',
      formationTopicId:
        typeof parsed.formationTopicId === 'string' && parsed.formationTopicId.length > 0
          ? parsed.formationTopicId.slice(0, 80)
          : undefined,
      formationStepIdx:
        typeof parsed.formationStepIdx === 'number' && Number.isFinite(parsed.formationStepIdx)
          ? Math.max(0, Math.min(20, Math.floor(parsed.formationStepIdx)))
          : undefined,
      formationJourneyId:
        typeof parsed.formationJourneyId === 'string' && parsed.formationJourneyId.length > 0
          ? parsed.formationJourneyId.slice(0, 80)
          : undefined,
      schoolUnitPreset:
        typeof parsed.schoolUnitPreset === 'string' && parsed.schoolUnitPreset.length > 0
          ? parsed.schoolUnitPreset.slice(0, 80)
          : undefined,
      schoolStepPreset:
        typeof parsed.schoolStepPreset === 'number' && Number.isFinite(parsed.schoolStepPreset)
          ? Math.max(0, Math.min(20, Math.floor(parsed.schoolStepPreset)))
          : undefined,
      bookTargetId:
        typeof parsed.bookTargetId === 'string' && parsed.bookTargetId.length > 0
          ? parsed.bookTargetId.slice(0, 40)
          : undefined,
      updatedAt: parsed.updatedAt!,
    };
  } catch {
    return null;
  }
}

export function writeNavigationSession(
  state: Omit<PersistedNavigationState, 'updatedAt'>,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  nowMs = Date.now(),
): void {
  if (!state.uid || !storage) return;
  try {
    const payload: PersistedNavigationState = {
      ...state,
      updatedAt: new Date(nowMs).toISOString(),
    };
    storage.setItem(getNavSessionStorageKey(state.uid), JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode issues safely
  }
}

export function clearNavigationSession(
  uid: string | undefined,
  preserveLastUsed = false,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!uid || !storage) return;
  try {
    if (preserveLastUsed) {
      const current = readNavigationSession(uid, storage);
      if (current?.lastUsedProfileSlot) {
        writeNavigationSession(
          {
            uid,
            activeProfileSlot: null,
            lastUsedProfileSlot: current.lastUsedProfileSlot,
            activeTab: 'inicio',
            activeModule: 'hub',
            activeChapterId: current.activeChapterId,
            quizSubView: 'hub',
            quizCategoryPreset: 'Todas',
          },
          storage,
        );
        return;
      }
    }
    storage.removeItem(getNavSessionStorageKey(uid));
  } catch {
    // Ignore errors safely
  }
}

export function resolveRestorableSlot(
  saved: PersistedNavigationState | null,
  availableSlots: readonly ProfileSlot[],
): ProfileSlot | null {
  if (!saved?.activeProfileSlot) return null;
  return availableSlots.includes(saved.activeProfileSlot) ? saved.activeProfileSlot : null;
}

export function saveActiveQuizSession(
  session: Omit<PersistedQuizSession, 'savedAt'>,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  tabStorage: SimpleStorageLike | null = getSessionStorage(),
  nowMs = Date.now(),
): void {
  if (!session.scopeKey || session.questionIds.length === 0) return;
  const payload: PersistedQuizSession = {
    ...session,
    savedAt: new Date(nowMs).toISOString(),
  };
  const serialized = JSON.stringify(payload);
  const key = getQuizSessionStorageKey(session.scopeKey);
  try {
    tabStorage?.setItem(key, serialized);
  } catch {
    // Ignore quota errors
  }
  try {
    storage?.setItem(key, serialized);
  } catch {
    // Ignore quota errors
  }
}

export function readActiveQuizSession(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  tabStorage: SimpleStorageLike | null = getSessionStorage(),
  nowMs = Date.now(),
): PersistedQuizSession | null {
  if (!scopeKey) return null;
  const key = getQuizSessionStorageKey(scopeKey);
  let raw: string | null = null;
  try {
    raw = tabStorage?.getItem(key) ?? null;
  } catch {
    raw = null;
  }
  if (!raw) {
    try {
      raw = storage?.getItem(key) ?? null;
    } catch {
      raw = null;
    }
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedQuizSession>;
    if (!parsed || parsed.scopeKey !== scopeKey) return null;
    if (!isFresh(parsed.savedAt, QUIZ_SESSION_TTL_MS, nowMs)) {
      clearActiveQuizSession(scopeKey, storage, tabStorage);
      return null;
    }
    if (!Array.isArray(parsed.questionIds) || parsed.questionIds.length === 0) {
      return null;
    }
    const qIdx =
      typeof parsed.qIdx === 'number' && Number.isFinite(parsed.qIdx)
        ? Math.max(0, Math.min(parsed.questionIds.length - 1, Math.floor(parsed.qIdx)))
        : 0;

    return {
      scopeKey,
      view: parsed.view === 'daily' ? 'daily' : 'play',
      questionIds: parsed.questionIds.filter((id): id is string => typeof id === 'string' && id.length > 0),
      questionSnapshots:
        parsed.questionSnapshots && typeof parsed.questionSnapshots === 'object'
          ? parsed.questionSnapshots
          : undefined,
      qIdx,
      sessionItems: Array.isArray(parsed.sessionItems) ? parsed.sessionItems : [],
      sessionXp: typeof parsed.sessionXp === 'number' && Number.isFinite(parsed.sessionXp) ? Math.max(0, parsed.sessionXp) : 0,
      sessionStreak:
        typeof parsed.sessionStreak === 'number' && Number.isFinite(parsed.sessionStreak)
          ? Math.max(0, parsed.sessionStreak)
          : 0,
      currentDiff:
        parsed.currentDiff === 'Fácil' ||
        parsed.currentDiff === 'Intermediário' ||
        parsed.currentDiff === 'Avançado' ||
        parsed.currentDiff === 'Especialista'
          ? parsed.currentDiff
          : 'Fácil',
      diffTrend:
        parsed.diffTrend === 'up' || parsed.diffTrend === 'down' ? parsed.diffTrend : 'same',
      sourceMode:
        parsed.sourceMode === 'diagnostic' ||
        parsed.sourceMode === 'quiz' ||
        parsed.sourceMode === 'review' ||
        parsed.sourceMode === 'daily' ||
        parsed.sourceMode === 'fixation'
          ? parsed.sourceMode
          : 'quiz',
      remediationPhase: parsed.remediationPhase === 'explain' ? 'explain' : 'answer',
      adaptiveMode: Boolean(parsed.adaptiveMode),
      adaptiveTargetCount:
        typeof parsed.adaptiveTargetCount === 'number' && Number.isFinite(parsed.adaptiveTargetCount)
          ? Math.max(1, Math.min(30, Math.floor(parsed.adaptiveTargetCount)))
          : parsed.questionIds.length,
      sessionTitle:
        typeof parsed.sessionTitle === 'string' && parsed.sessionTitle.trim().length > 0
          ? parsed.sessionTitle.slice(0, 120)
          : 'Desafio Bíblico',
      sessionBannerNote: typeof parsed.sessionBannerNote === 'string' ? parsed.sessionBannerNote.slice(0, 300) : null,
      feedback:
        parsed.feedback &&
        typeof parsed.feedback === 'object' &&
        (parsed.feedback.outcome === 'correct' ||
          parsed.feedback.outcome === 'wrong' ||
          parsed.feedback.outcome === 'idk')
          ? {
              outcome: parsed.feedback.outcome,
              selected: typeof parsed.feedback.selected === 'number' ? parsed.feedback.selected : null,
            }
          : null,
      presentationSeed:
        typeof parsed.presentationSeed === 'number' && Number.isFinite(parsed.presentationSeed)
          ? Math.floor(parsed.presentationSeed)
          : 0,
      savedAt: parsed.savedAt!,
    };
  } catch {
    return null;
  }
}

export function clearActiveQuizSession(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  tabStorage: SimpleStorageLike | null = getSessionStorage(),
): void {
  if (!scopeKey) return;
  const key = getQuizSessionStorageKey(scopeKey);
  try {
    tabStorage?.removeItem(key);
  } catch {
    // Ignore errors safely
  }
  try {
    storage?.removeItem(key);
  } catch {
    // Ignore errors safely
  }
}

export function clearAllAccountQuizSessions(
  uid: string | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
  tabStorage: SimpleStorageLike | null = getSessionStorage(),
): void {
  if (!uid) return;
  for (const slot of ['slot_1', 'slot_2', 'slot_3'] as const) {
    clearActiveQuizSession(`${uid}:${slot}`, storage, tabStorage);
  }
}

/**
 * Persists non-PII theme preference for instant pre-paint rendering so
 * refresh/reopen never flashes light mode when dark mode is active (default: dark).
 */
export function getSavedGlobalTheme(): 'dark' | 'light' {
  const value = getUiPref<string>('theme', 'dark');
  return value === 'light' ? 'light' : 'dark';
}

export function setSavedGlobalTheme(theme: 'dark' | 'light'): void {
  setUiPref('theme', theme);
}

export type GuideModalId = 'bible_gospels_intro' | 'school_favorites_intro';

const GUIDES_STORAGE_PREFIX = 'tevok_guides_seen_v1:';

export function getGuidesStorageKey(scopeKey: string): string {
  return `${GUIDES_STORAGE_PREFIX}${scopeKey}`;
}

export function readProfileGuideFlags(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): Partial<Record<GuideModalId, boolean>> {
  if (!scopeKey || !storage) return {};
  try {
    const raw = storage.getItem(getGuidesStorageKey(scopeKey));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const record = parsed as Record<string, unknown>;
    return {
      bible_gospels_intro: record.bible_gospels_intro === true,
      school_favorites_intro: record.school_favorites_intro === true,
    };
  } catch {
    return {};
  }
}

export function hasSeenGuideModal(
  scopeKey: string | null | undefined,
  guideId: GuideModalId,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): boolean {
  const flags = readProfileGuideFlags(scopeKey, storage);
  return flags[guideId] === true;
}

export function markGuideModalSeen(
  scopeKey: string | null | undefined,
  guideId: GuideModalId,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!scopeKey || !storage) return;
  try {
    const current = readProfileGuideFlags(scopeKey, storage);
    current[guideId] = true;
    storage.setItem(getGuidesStorageKey(scopeKey), JSON.stringify(current));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function clearProfileGuideFlags(
  scopeKey: string | null | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!scopeKey || !storage) return;
  try {
    storage.removeItem(getGuidesStorageKey(scopeKey));
  } catch {
    // Ignore errors safely
  }
}

export function clearAllAccountGuideFlags(
  uid: string | undefined,
  storage: SimpleStorageLike | null = getDefaultStorage(),
): void {
  if (!uid || !storage) return;
  for (const slot of ['slot_1', 'slot_2', 'slot_3'] as const) {
    clearProfileGuideFlags(`${uid}:${slot}`, storage);
  }
}

