/**
 * TEVOK v0.6.2 — Serviço Econômico, Padronizado e Auditável de Analytics (Firestore)
 *
 * Arquitetura v2 (compatível com histórico legado v1 sem mutação silenciosa):
 * - Eventos canônicos: `activity_started`, `activity_completed`, `activity_abandoned`,
 *   `module_opened`, `session_started`, `session_ended`, `user_returned`, `feature_use`.
 * - Pareamento determinístico por sessão `(uid, moduleId, activityId)`:
 *   * Impede conclusão duplicada da mesma atividade na mesma sessão.
 *   * Quando uma atividade é concluída sem um `activity_started` prévio no mesmo fluxo,
 *     emite automaticamente o par (`activity_started` + `activity_completed` pareado)
 *     ou contabiliza honestamente como não pareado se explicitamente desativado.
 *   * Ao trocar de módulo com atividade em aberto, registra `activity_abandoned` uma única vez.
 * - Agrupa em memória e envia em lote (debounce >= 15s + visibilitychange/pagehide)
 *   para UM documento compacto diário por usuário: `/analytics_user_daily/{YYYY-MM-DD}_{uid}`.
 * - Zero dados sensíveis (zero PII, zero texto de diário/reflexões).
 * - Totalmente fail-silent: nenhuma falha de telemetria quebra módulos de estudo.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { getCachedPublicAppConfig } from './adminConfigService';
import { getLocalDateKey } from '../utils/localDate';
import {
  ANALYTICS_SCHEMA_VERSION,
  type AnalyticsEventInput,
  type AnalyticsModuleCounters,
  type AnalyticsUserDailyDoc,
  type CanonicalAnalyticsEventType,
  mergeAnalyticsEventIntoDailyDoc,
  normalizeAnalyticsEventType,
  sanitizeAnalyticsFeatureKey,
  sanitizeAnalyticsModuleId,
  shouldDeduplicateAnalyticsEvent,
} from '../utils/analyticsAggregation';

const COLLECTION_NAME = 'analytics_user_daily';
const FLUSH_DEBOUNCE_MS = 15_000;
const ADMIN_CACHE_TTL_MS = 5 * 60_000;
const LAST_ACTIVE_DATE_STORAGE_PREFIX = 'tevok_analytics_last_day_';

const DEDUPE_WINDOWS_MS: Record<CanonicalAnalyticsEventType, number> = {
  module_opened: 20_000,
  activity_started: 8_000,
  activity_completed: 6_000,
  activity_abandoned: 10_000,
  user_returned: 60_000,
  session_started: 60_000,
  session_ended: 30_000,
  feature_use: 6_000,
};

let pendingDoc: AnalyticsUserDailyDoc | null = null;
let pendingOwnerUid: string | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isFlushing = false;
let lifecycleBound = false;
let currentSessionUid: string | null = null;
let sessionEndedDispatched = false;

const dedupeMap = new Map<string, number>();
const openedModulesThisSession = new Set<string>();
// Tracks in-flight activities keyed by `${uid}:${moduleId}:${activityId}` -> startedAtMs
const activeActivitiesInSession = new Map<string, { moduleId: string; activityId: string; startedAtMs: number }>();
// Prevents double-counting the same completion within the active session
const completedActivitiesThisSession = new Set<string>();

function sanitizeActivityId(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_:-]+/g, '_')
    .slice(0, 64);
}

function enqueueEvent(
  uid: string,
  dateKey: string,
  event: AnalyticsEventInput,
  nowIso: string,
): void {
  if (pendingOwnerUid && pendingOwnerUid !== uid) {
    pendingDoc = null;
  }
  if (pendingDoc && pendingDoc.dateKey !== dateKey) {
    void flushPendingAnalytics();
    pendingDoc = null;
  }
  pendingOwnerUid = uid;
  pendingDoc = mergeAnalyticsEventIntoDailyDoc(pendingDoc, uid, dateKey, event, nowIso);
}

function scheduleFlush(): void {
  if (!flushTimer) {
    flushTimer = setTimeout(() => {
      flushTimer = null;
      void flushPendingAnalytics();
    }, FLUSH_DEBOUNCE_MS);
  }
}

function ensureSessionStarted(uid: string, dateKey: string, nowMs: number, nowIso: string): void {
  if (currentSessionUid === uid) return;
  currentSessionUid = uid;
  sessionEndedDispatched = false;
  openedModulesThisSession.clear();
  activeActivitiesInSession.clear();
  completedActivitiesThisSession.clear();

  enqueueEvent(uid, dateKey, { type: 'session_started' }, nowIso);

  // Detect real cross-day user return safely via localStorage date key
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storageKey = `${LAST_ACTIVE_DATE_STORAGE_PREFIX}${uid.slice(0, 16)}`;
      const prevDate = window.localStorage.getItem(storageKey);
      if (prevDate && prevDate !== dateKey && prevDate < dateKey) {
        const returnDedupeKey = `${uid}:user_returned:cross_day:${dateKey}`;
        if (!shouldDeduplicateAnalyticsEvent(dedupeMap, returnDedupeKey, nowMs, 3_600_000)) {
          enqueueEvent(uid, dateKey, { type: 'user_returned' }, nowIso);
        }
      }
      window.localStorage.setItem(storageKey, dateKey);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

function dispatchSessionEnded(): void {
  try {
    const uid = auth?.currentUser?.uid;
    if (!uid || currentSessionUid !== uid || sessionEndedDispatched) return;
    sessionEndedDispatched = true;
    const dateKey = getLocalDateKey();
    const nowIso = new Date().toISOString();
    enqueueEvent(uid, dateKey, { type: 'session_ended' }, nowIso);
  } catch {
    // Fail-silent
  }
}

function bindLifecycleListeners() {
  if (lifecycleBound || typeof window === 'undefined' || typeof document === 'undefined') return;
  lifecycleBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      dispatchSessionEnded();
      void flushPendingAnalytics();
    } else if (document.visibilityState === 'visible') {
      sessionEndedDispatched = false;
    }
  });
  window.addEventListener('pagehide', () => {
    dispatchSessionEnded();
    void flushPendingAnalytics();
  });
}

function mergeTwoModuleCounters(
  a: AnalyticsModuleCounters | undefined,
  b: AnalyticsModuleCounters | undefined,
): AnalyticsModuleCounters {
  const features: Record<string, number> = {};
  for (const [k, v] of Object.entries(a?.features ?? {})) {
    const clean = sanitizeAnalyticsFeatureKey(k);
    if (clean) features[clean] = Math.min(500, Math.max(0, Number(v) || 0));
  }
  for (const [k, v] of Object.entries(b?.features ?? {})) {
    const clean = sanitizeAnalyticsFeatureKey(k);
    if (clean && (clean in features || Object.keys(features).length < 12)) {
      features[clean] = Math.min(500, (features[clean] ?? 0) + Math.max(0, Number(v) || 0));
    }
  }
  const merged: AnalyticsModuleCounters = {
    opens: Math.min(500, (a?.opens ?? 0) + (b?.opens ?? 0)),
    starts: Math.min(500, (a?.starts ?? 0) + (b?.starts ?? 0)),
    completes: Math.min(500, (a?.completes ?? 0) + (b?.completes ?? 0)),
    abandons: Math.min(500, (a?.abandons ?? 0) + (b?.abandons ?? 0)),
    returns: Math.min(500, (a?.returns ?? 0) + (b?.returns ?? 0)),
    features,
  };
  const pairedCompletes = Math.min(500, (a?.pairedCompletes ?? 0) + (b?.pairedCompletes ?? 0));
  const unpairedCompletes = Math.min(500, (a?.unpairedCompletes ?? 0) + (b?.unpairedCompletes ?? 0));
  if (pairedCompletes > 0) merged.pairedCompletes = pairedCompletes;
  if (unpairedCompletes > 0) merged.unpairedCompletes = unpairedCompletes;
  return merged;
}

/**
 * Pure helper to abandon any unfinished activities belonging to modules different
 * from `nextModuleId`, ensuring `activity_abandoned` is tracked accurately.
 */
export function abandonOpenActivitiesForOtherModules(nextModuleId?: string): void {
  try {
    const uid = auth?.currentUser?.uid;
    if (!uid || activeActivitiesInSession.size === 0) return;
    const cleanNext = nextModuleId ? sanitizeAnalyticsModuleId(nextModuleId) : null;
    const dateKey = getLocalDateKey();
    const nowIso = new Date().toISOString();
    const prefix = `${uid}:`;

    for (const [key, entry] of Array.from(activeActivitiesInSession.entries())) {
      if (!key.startsWith(prefix)) continue;
      if (cleanNext && entry.moduleId === cleanNext) continue;
      activeActivitiesInSession.delete(key);
      enqueueEvent(
        uid,
        dateKey,
        {
          type: 'activity_abandoned',
          moduleId: entry.moduleId,
          activityId: entry.activityId,
        },
        nowIso,
      );
      scheduleFlush();
    }
  } catch {
    // Strictly fail-silent
  }
}

/**
 * Tracks a standardized module analytics event safely in memory and schedules
 * a debounced batched flush to Firestore. Never throws.
 */
export function trackAnalyticsEvent(event: AnalyticsEventInput): void {
  try {
    if (getCachedPublicAppConfig().platformSettings?.analyticsCaptureEnabled === false) return;
    const uid = auth?.currentUser?.uid;
    if (!uid) return;

    const canonicalType = normalizeAnalyticsEventType(event.type);
    const modId = event.moduleId ? sanitizeAnalyticsModuleId(event.moduleId) : null;

    if (
      canonicalType !== 'session_started' &&
      canonicalType !== 'session_ended' &&
      canonicalType !== 'user_returned' &&
      !modId
    ) {
      return;
    }

    bindLifecycleListeners();

    const nowMs = Date.now();
    const dateKey = getLocalDateKey();
    const nowIso = new Date(nowMs).toISOString();

    ensureSessionStarted(uid, dateKey, nowMs, nowIso);

    const featureKey = sanitizeAnalyticsFeatureKey(event.featureKey) ?? '';
    const activityId = sanitizeActivityId(event.activityId) || featureKey || 'default';
    const dedupeKey = `${uid}:${canonicalType}:${modId ?? 'app'}:${activityId}:${featureKey}`;
    const windowMs = DEDUPE_WINDOWS_MS[canonicalType] ?? 10_000;

    if (shouldDeduplicateAnalyticsEvent(dedupeMap, dedupeKey, nowMs, windowMs)) {
      return;
    }

    if (canonicalType === 'module_opened' && modId) {
      // Mark any unfinished activity in another module as abandoned when user leaves it
      abandonOpenActivitiesForOtherModules(modId);

      // Intra-session return when user revisits a module already opened in this session
      if (openedModulesThisSession.has(modId)) {
        enqueueEvent(uid, dateKey, { type: 'user_returned', moduleId: modId }, nowIso);
      }
      openedModulesThisSession.add(modId);

      enqueueEvent(
        uid,
        dateKey,
        { type: 'module_opened', moduleId: modId, featureKey: featureKey || undefined },
        nowIso,
      );
      scheduleFlush();
      return;
    }

    if (canonicalType === 'activity_started' && modId) {
      const pairKey = `${uid}:${modId}:${activityId}`;
      if (activeActivitiesInSession.has(pairKey)) {
        // Already started and still open in this session — avoid duplicate start
        return;
      }
      activeActivitiesInSession.set(pairKey, {
        moduleId: modId,
        activityId,
        startedAtMs: nowMs,
      });
      enqueueEvent(
        uid,
        dateKey,
        {
          type: 'activity_started',
          moduleId: modId,
          activityId,
          featureKey: featureKey || undefined,
        },
        nowIso,
      );
      scheduleFlush();
      return;
    }

    if (canonicalType === 'activity_completed' && modId) {
      const pairKey = `${uid}:${modId}:${activityId}`;
      const completionSessionKey = `${pairKey}:${dateKey}`;
      // Prevent duplicate completion of the exact same activityId in the same session
      if (activityId !== 'default' && completedActivitiesThisSession.has(completionSessionKey)) {
        return;
      }

      let hasMatchingStart = activeActivitiesInSession.has(pairKey);
      if (hasMatchingStart) {
        activeActivitiesInSession.delete(pairKey);
      } else {
        // Also check if module had a generic 'default' active start we can pair with
        const fallbackKey = `${uid}:${modId}:default`;
        if (activeActivitiesInSession.has(fallbackKey)) {
          activeActivitiesInSession.delete(fallbackKey);
          hasMatchingStart = true;
        } else if (event.pairedWithStart !== false) {
          // Ensure canonical start -> complete lifecycle for instant study completions
          enqueueEvent(
            uid,
            dateKey,
            {
              type: 'activity_started',
              moduleId: modId,
              activityId,
              featureKey: featureKey || undefined,
            },
            nowIso,
          );
          hasMatchingStart = true;
        }
      }

      if (activityId !== 'default') {
        completedActivitiesThisSession.add(completionSessionKey);
      }

      enqueueEvent(
        uid,
        dateKey,
        {
          type: 'activity_completed',
          moduleId: modId,
          activityId,
          featureKey: featureKey || undefined,
          pairedWithStart: hasMatchingStart,
        },
        nowIso,
      );
      scheduleFlush();
      return;
    }

    if (canonicalType === 'activity_abandoned' && modId) {
      const pairKey = `${uid}:${modId}:${activityId}`;
      activeActivitiesInSession.delete(pairKey);
      enqueueEvent(
        uid,
        dateKey,
        {
          type: 'activity_abandoned',
          moduleId: modId,
          activityId,
          featureKey: featureKey || undefined,
        },
        nowIso,
      );
      scheduleFlush();
      return;
    }

    enqueueEvent(
      uid,
      dateKey,
      {
        ...event,
        type: canonicalType,
        moduleId: modId ?? undefined,
        featureKey: featureKey || undefined,
      },
      nowIso,
    );
    scheduleFlush();
  } catch {
    // Strictly fail-silent: analytics must never disrupt learning flows.
  }
}

/** Convenience canonical helpers */
export function trackModuleOpened(moduleId: string): void {
  trackAnalyticsEvent({ type: 'module_opened', moduleId });
}

export function trackActivityStarted(moduleId: string, activityId?: string, featureKey?: string): void {
  trackAnalyticsEvent({ type: 'activity_started', moduleId, activityId, featureKey });
}

export function trackActivityCompleted(moduleId: string, activityId?: string, featureKey?: string): void {
  trackAnalyticsEvent({ type: 'activity_completed', moduleId, activityId, featureKey });
}

export function trackActivityAbandoned(moduleId: string, activityId?: string, featureKey?: string): void {
  trackAnalyticsEvent({ type: 'activity_abandoned', moduleId, activityId, featureKey });
}

export async function flushPendingAnalytics(): Promise<void> {
  if (isFlushing || !pendingDoc) return;
  const uid = auth?.currentUser?.uid;
  if (!uid || pendingDoc.ownerUid !== uid) {
    pendingDoc = null;
    return;
  }

  const snapshot = pendingDoc;
  pendingDoc = null;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  isFlushing = true;
  try {
    const docRef = doc(db, COLLECTION_NAME, snapshot.docId);
    let existingModules: Record<string, AnalyticsModuleCounters> = {};
    let existingSessionsStarted = 0;
    let existingSessionsEnded = 0;
    let existingUserReturnedCount = 0;

    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const data = existingSnap.data() as Partial<AnalyticsUserDailyDoc>;
        if (data.modules && typeof data.modules === 'object') {
          existingModules = data.modules;
        }
        existingSessionsStarted = Math.max(0, Number(data.sessionsStarted) || 0);
        existingSessionsEnded = Math.max(0, Number(data.sessionsEnded) || 0);
        existingUserReturnedCount = Math.max(0, Number(data.userReturnedCount) || 0);
      }
    } catch {
      // Proceed cleanly even if doc does not exist yet
    }

    const mergedModules: Record<string, AnalyticsModuleCounters> = { ...existingModules };
    for (const [modId, delta] of Object.entries(snapshot.modules)) {
      mergedModules[modId] = mergeTwoModuleCounters(existingModules[modId], delta);
    }

    const payload: Record<string, unknown> = {
      dateKey: snapshot.dateKey,
      ownerUid: snapshot.ownerUid,
      schemaVersion: ANALYTICS_SCHEMA_VERSION,
      sessionsStarted: Math.min(200, existingSessionsStarted + (snapshot.sessionsStarted ?? 0)),
      sessionsEnded: Math.min(200, existingSessionsEnded + (snapshot.sessionsEnded ?? 0)),
      userReturnedCount: Math.min(200, existingUserReturnedCount + (snapshot.userReturnedCount ?? 0)),
      modules: mergedModules,
      updatedAtIso: new Date().toISOString(),
    };

    await setDoc(docRef, payload);
  } catch {
    // Strictly fail-silent: never crash or spam errors for end users.
  } finally {
    isFlushing = false;
  }
}

interface AdminAnalyticsCache {
  fetchedAt: number;
  maxDays: number;
  rows: AnalyticsUserDailyDoc[];
}

let adminCache: AdminAnalyticsCache | null = null;

function shiftDateKeyLocal(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Admin-only bounded read of daily module analytics summaries (max 200 docs per query,
 * cached for 5 minutes to protect Firestore read quotas).
 * Preserves legacy v1 documents untouched (schemaVersion undefined -> treated as v1).
 */
export async function fetchAdminAnalyticsRows(
  maxDays = 180,
  forceRefresh = false,
): Promise<AnalyticsUserDailyDoc[]> {
  const now = Date.now();
  if (
    !forceRefresh &&
    adminCache &&
    adminCache.maxDays >= maxDays &&
    now - adminCache.fetchedAt < ADMIN_CACHE_TTL_MS
  ) {
    return adminCache.rows;
  }

  await flushPendingAnalytics();

  const today = getLocalDateKey();
  const minDate = maxDays > 0 ? shiftDateKeyLocal(today, -maxDays) : '2025-01-01';

  const q = query(
    collection(db, COLLECTION_NAME),
    where('dateKey', '>=', minDate),
    orderBy('dateKey', 'desc'),
    limit(200),
  );

  const snap = await getDocs(q);
  const rows: AnalyticsUserDailyDoc[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as Partial<AnalyticsUserDailyDoc>;
    if (
      typeof data.dateKey === 'string' &&
      typeof data.ownerUid === 'string' &&
      data.modules &&
      typeof data.modules === 'object'
    ) {
      rows.push({
        docId: docSnap.id,
        dateKey: data.dateKey,
        ownerUid: data.ownerUid,
        schemaVersion: typeof data.schemaVersion === 'number' ? data.schemaVersion : undefined,
        sessionsStarted:
          typeof data.sessionsStarted === 'number' ? data.sessionsStarted : undefined,
        sessionsEnded: typeof data.sessionsEnded === 'number' ? data.sessionsEnded : undefined,
        userReturnedCount:
          typeof data.userReturnedCount === 'number' ? data.userReturnedCount : undefined,
        modules: data.modules,
        updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : '',
      });
    }
  });

  adminCache = {
    fetchedAt: now,
    maxDays,
    rows,
  };
  return rows;
}
