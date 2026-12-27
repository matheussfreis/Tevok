/**
 * TEVOK v0.4.7 — Serviço Econômico e Seguro de Analytics de Módulos (Firestore)
 *
 * Arquitetura otimizada para custo e privacidade:
 * - Agrupa eventos em memória e envia em lote (debounce >= 15s + visibilitychange)
 *   para UM único documento compacto diário por usuário: `/analytics_user_daily/{YYYY-MM-DD}_{uid}`.
 * - Deduplicação de sessão (impede contagem dupla em re-renders ou reloads rápidos).
 * - Totalmente fail-silent: nenhuma falha de rede ou permissão de analytics pode quebrar um módulo.
 * - Zero dados sensíveis: não registra e-mail, nome, diário pessoal nem respostas reflexivas.
 * - Leitura administrativa com cache de 5 minutos e query limitada (`limit(200)`).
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
  type AnalyticsEventInput,
  type AnalyticsModuleCounters,
  type AnalyticsUserDailyDoc,
  mergeAnalyticsEventIntoDailyDoc,
  sanitizeAnalyticsFeatureKey,
  sanitizeAnalyticsModuleId,
  shouldDeduplicateAnalyticsEvent,
} from '../utils/analyticsAggregation';

const COLLECTION_NAME = 'analytics_user_daily';
const FLUSH_DEBOUNCE_MS = 15_000;
const ADMIN_CACHE_TTL_MS = 5 * 60_000;

const DEDUPE_WINDOWS_MS: Record<AnalyticsEventInput['type'], number> = {
  module_open: 20_000,
  activity_start: 8_000,
  activity_complete: 5_000,
  activity_abandon: 10_000,
  activity_return: 60_000,
  feature_use: 6_000,
};

let pendingDoc: AnalyticsUserDailyDoc | null = null;
let pendingOwnerUid: string | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isFlushing = false;
let lifecycleBound = false;

const dedupeMap = new Map<string, number>();
const openedModulesThisSession = new Set<string>();

function bindLifecycleListeners() {
  if (lifecycleBound || typeof window === 'undefined' || typeof document === 'undefined') return;
  lifecycleBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void flushPendingAnalytics();
    }
  });
  window.addEventListener('pagehide', () => {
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
  return {
    opens: Math.min(500, (a?.opens ?? 0) + (b?.opens ?? 0)),
    starts: Math.min(500, (a?.starts ?? 0) + (b?.starts ?? 0)),
    completes: Math.min(500, (a?.completes ?? 0) + (b?.completes ?? 0)),
    abandons: Math.min(500, (a?.abandons ?? 0) + (b?.abandons ?? 0)),
    returns: Math.min(500, (a?.returns ?? 0) + (b?.returns ?? 0)),
    features,
  };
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
    const modId = sanitizeAnalyticsModuleId(event.moduleId);
    if (!modId) return;

    bindLifecycleListeners();

    const nowMs = Date.now();
    const featureKey = sanitizeAnalyticsFeatureKey(event.featureKey) ?? '';
    const dedupeKey = `${uid}:${event.type}:${modId}:${featureKey}`;
    const windowMs = DEDUPE_WINDOWS_MS[event.type] ?? 10_000;

    if (shouldDeduplicateAnalyticsEvent(dedupeMap, dedupeKey, nowMs, windowMs)) {
      return;
    }

    const dateKey = getLocalDateKey();

    if (pendingOwnerUid && pendingOwnerUid !== uid) {
      pendingDoc = null;
    }
    if (pendingDoc && pendingDoc.dateKey !== dateKey) {
      void flushPendingAnalytics();
      pendingDoc = null;
    }

    pendingOwnerUid = uid;
    const nowIso = new Date(nowMs).toISOString();

    // Automatically detect intra-session return when user revisits a module in the same session
    if (event.type === 'module_open' && openedModulesThisSession.has(modId)) {
      pendingDoc = mergeAnalyticsEventIntoDailyDoc(
        pendingDoc,
        uid,
        dateKey,
        { type: 'activity_return', moduleId: modId },
        nowIso,
      );
    }
    if (event.type === 'module_open') {
      openedModulesThisSession.add(modId);
    }

    pendingDoc = mergeAnalyticsEventIntoDailyDoc(
      pendingDoc,
      uid,
      dateKey,
      { ...event, moduleId: modId, featureKey: featureKey || undefined },
      nowIso,
    );

    if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        void flushPendingAnalytics();
      }, FLUSH_DEBOUNCE_MS);
    }
  } catch {
    // Strictly fail-silent: analytics must never disrupt learning flows.
  }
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
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const data = existingSnap.data() as Partial<AnalyticsUserDailyDoc>;
        if (data.modules && typeof data.modules === 'object') {
          existingModules = data.modules;
        }
      }
    } catch {
      // Proceed cleanly even if doc does not exist yet
    }

    const mergedModules: Record<string, AnalyticsModuleCounters> = { ...existingModules };
    for (const [modId, delta] of Object.entries(snapshot.modules)) {
      mergedModules[modId] = mergeTwoModuleCounters(existingModules[modId], delta);
    }

    await setDoc(docRef, {
      dateKey: snapshot.dateKey,
      ownerUid: snapshot.ownerUid,
      modules: mergedModules,
      updatedAtIso: new Date().toISOString(),
    });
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

  // Ensure current admin session's pending events are flushed first so numbers feel live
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
