/**
 * TEVOK v0.4.9 — Motor Puro de Analytics de Módulos (Agregação, Deduplicação e Privacidade)
 *
 * Princípios obrigatórios:
 * - Zero dados pessoais sensíveis (PII), zero texto de diário, zero respostas reflexivas.
 * - Allowlist estrita de módulos e chaves de funcionalidades sanitizadas.
 * - Deduplicação de sessão para evitar contagem inflada por re-render ou reload rápido.
 * - Agregação exata de usuários únicos, sessões, inícios, conclusões, taxa de conclusão,
 *   retorno, série temporal diária, distribuição por categoria e comparativo entre períodos
 *   (24h, 7d, 30d, 90d, todo o período).
 */

export type AnalyticsEventType =
  | 'module_open'
  | 'activity_start'
  | 'activity_complete'
  | 'activity_abandon'
  | 'activity_return'
  | 'feature_use';

export type AnalyticsPeriod = '24h' | '7d' | '30d' | '90d' | 'all';

export type AnalyticsSortKey =
  | 'opens'
  | 'uniqueUsers'
  | 'starts'
  | 'completes'
  | 'completionRate'
  | 'returnRate';

export interface AnalyticsModuleMetadata {
  id: string;
  label: string;
  category: string;
}

export const ANALYTICS_TRACKED_MODULES: readonly AnalyticsModuleMetadata[] = [
  { id: 'biblia', label: 'Bíblia Sagrada', category: 'Leitura' },
  { id: 'escola_nt', label: 'Escola do Novo Testamento', category: 'Estudos' },
  { id: 'escola_at', label: 'Escola do Antigo Testamento', category: 'Estudos' },
  { id: 'estudos_rapidos', label: 'Estudos Rápidos AT/NT', category: 'Estudos' },
  { id: 'estudo_essencial', label: 'Estudo Essencial Adaptativo', category: 'Estudos' },
  { id: 'trilha_historia', label: 'Trilha da História', category: 'Estudos' },
  { id: 'formacao_crista', label: 'Formação Cristã', category: 'Formação' },
  { id: 'tarefas_diarias', label: 'Tarefas Diárias', category: 'Devocional' },
  { id: 'colecionaveis', label: 'Colecionáveis', category: 'Coleção' },
  { id: 'quizzes', label: 'Quizzes e Desafios', category: 'Prática' },
  { id: 'revisao', label: 'Revisão Espaçada', category: 'Prática' },
  { id: 'termos', label: 'Glossário de Termos', category: 'Referência' },
  { id: 'personagens', label: 'Personagens Bíblicos', category: 'Referência' },
  { id: 'livros', label: 'Panorama dos 66 Livros', category: 'Referência' },
  { id: 'laboratorio', label: 'Laboratório Bíblico', category: 'Exploração' },
  { id: 'atlas', label: 'Atlas Bíblico', category: 'Exploração' },
  { id: 'mundo', label: 'Mundo Bíblico', category: 'Exploração' },
  { id: 'idiomas', label: 'Idiomas Originais', category: 'Exploração' },
  { id: 'teologia', label: 'Perspectivas Teológicas', category: 'Formação' },
  { id: 'dons', label: 'Dons e Ministérios', category: 'Formação' },
  { id: 'pregador', label: 'Oficina do Pregador', category: 'Ministério' },
  { id: 'oratoria', label: 'Oratória Cristã', category: 'Ministério' },
  { id: 'proverbios', label: 'Provérbios do Dia', category: 'Devocional' },
  { id: 'oracao', label: 'Oração e Salmos', category: 'Devocional' },
  { id: 'bibliomancy', label: 'Palavra e Direção', category: 'Devocional' },
  { id: 'conquistas', label: 'Conquistas', category: 'Progresso' },
  { id: 'gamificacao', label: 'Ranks e Ranking', category: 'Progresso' },
  { id: 'trilha', label: 'Trilhas de Estudo', category: 'Estudos' },
];

const TRACKED_MODULE_SET = new Set(ANALYTICS_TRACKED_MODULES.map((m) => m.id));
const MODULE_META_MAP = new Map(ANALYTICS_TRACKED_MODULES.map((m) => [m.id, m]));

const FORBIDDEN_ANALYTICS_KEY_PATTERNS = [
  /diary/i,
  /diario/i,
  /reflection/i,
  /reflex/i,
  /email/i,
  /birth/i,
  /password/i,
  /token/i,
  /note/i,
  /content/i,
  /journal/i,
];

export interface AnalyticsModuleCounters {
  opens: number;
  starts: number;
  completes: number;
  abandons: number;
  returns: number;
  features: Record<string, number>;
}

export interface AnalyticsUserDailyDoc {
  docId: string;
  dateKey: string; // YYYY-MM-DD
  ownerUid: string;
  modules: Record<string, AnalyticsModuleCounters>;
  updatedAtIso: string;
}

export interface AnalyticsEventInput {
  type: AnalyticsEventType;
  moduleId: string;
  featureKey?: string;
}

export function sanitizeAnalyticsModuleId(raw: string): string | null {
  const clean = raw.trim().toLowerCase();
  if (clean === 'escola') return 'escola_nt';
  if (clean === 'ranking') return 'gamificacao';
  if (TRACKED_MODULE_SET.has(clean)) return clean;
  return null;
}

export function sanitizeAnalyticsFeatureKey(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 32);
  if (!clean) return null;
  if (FORBIDDEN_ANALYTICS_KEY_PATTERNS.some((re) => re.test(clean))) {
    return null;
  }
  return clean;
}

export function createEmptyModuleCounters(): AnalyticsModuleCounters {
  return {
    opens: 0,
    starts: 0,
    completes: 0,
    abandons: 0,
    returns: 0,
    features: {},
  };
}

/**
 * Deduplicates rapid repeated events (e.g. React StrictMode double effects, re-renders, quick reloads).
 * Returns true if the event should be skipped as a duplicate within `windowMs`.
 */
export function shouldDeduplicateAnalyticsEvent(
  lastSeenMap: Map<string, number>,
  dedupeKey: string,
  nowMs: number,
  windowMs: number,
): boolean {
  const prev = lastSeenMap.get(dedupeKey);
  if (typeof prev === 'number' && nowMs - prev < windowMs) {
    return true;
  }
  lastSeenMap.set(dedupeKey, nowMs);
  if (lastSeenMap.size > 300) {
    const cutoff = nowMs - Math.max(windowMs, 60_000);
    for (const [k, ts] of lastSeenMap.entries()) {
      if (ts < cutoff) lastSeenMap.delete(k);
    }
  }
  return false;
}

const MAX_FEATURE_KEYS_PER_MODULE = 12;
const MAX_COUNTER_PER_DAY = 500;

export function mergeAnalyticsEventIntoDailyDoc(
  current: AnalyticsUserDailyDoc | null,
  ownerUid: string,
  dateKey: string,
  event: AnalyticsEventInput,
  nowIso = new Date().toISOString(),
): AnalyticsUserDailyDoc | null {
  const modId = sanitizeAnalyticsModuleId(event.moduleId);
  if (!modId || !ownerUid || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return current;
  }

  const base: AnalyticsUserDailyDoc = current
    ? {
        ...current,
        modules: { ...current.modules },
        updatedAtIso: nowIso,
      }
    : {
        docId: `${dateKey}_${ownerUid}`,
        dateKey,
        ownerUid,
        modules: {},
        updatedAtIso: nowIso,
      };

  const prevMod = base.modules[modId] ?? createEmptyModuleCounters();
  const nextMod: AnalyticsModuleCounters = {
    opens: prevMod.opens,
    starts: prevMod.starts,
    completes: prevMod.completes,
    abandons: prevMod.abandons,
    returns: prevMod.returns,
    features: { ...prevMod.features },
  };

  switch (event.type) {
    case 'module_open':
      nextMod.opens = Math.min(MAX_COUNTER_PER_DAY, nextMod.opens + 1);
      break;
    case 'activity_start':
      nextMod.starts = Math.min(MAX_COUNTER_PER_DAY, nextMod.starts + 1);
      break;
    case 'activity_complete':
      nextMod.completes = Math.min(MAX_COUNTER_PER_DAY, nextMod.completes + 1);
      break;
    case 'activity_abandon':
      nextMod.abandons = Math.min(MAX_COUNTER_PER_DAY, nextMod.abandons + 1);
      break;
    case 'activity_return':
      nextMod.returns = Math.min(MAX_COUNTER_PER_DAY, nextMod.returns + 1);
      break;
    case 'feature_use': {
      const fKey = sanitizeAnalyticsFeatureKey(event.featureKey);
      if (fKey) {
        if (
          Object.prototype.hasOwnProperty.call(nextMod.features, fKey) ||
          Object.keys(nextMod.features).length < MAX_FEATURE_KEYS_PER_MODULE
        ) {
          nextMod.features[fKey] = Math.min(MAX_COUNTER_PER_DAY, (nextMod.features[fKey] ?? 0) + 1);
        }
      }
      break;
    }
  }

  base.modules[modId] = nextMod;
  return base;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export interface ModuleDailyPoint {
  dateKey: string;
  opens: number;
  completes: number;
}

export interface PlatformTimelinePoint {
  dateKey: string;
  activeUsers: number;
  opens: number;
  starts: number;
  completes: number;
}

export interface AnalyticsCategoryBreakdown {
  category: string;
  opens: number;
  starts: number;
  completes: number;
  modulesCount: number;
  sharePercent: number;
}

export interface AggregatedModuleMetrics {
  moduleId: string;
  label: string;
  category: string;
  opens: number;
  uniqueUsers: number;
  starts: number;
  completes: number;
  abandons: number;
  returns: number;
  completionRate: number; // 0..100
  returnRate: number; // 0..100 (% of unique users with >= 2 active days or returns)
  featureCounts: Array<{ key: string; count: number }>;
  dailySeries: ModuleDailyPoint[];
  previousOpens: number;
  opensDeltaPercent: number | null;
}

export interface AnalyticsOverviewSummary {
  period: AnalyticsPeriod;
  periodStart: string | null;
  periodEnd: string;
  activeUsers: number;
  previousActiveUsers: number;
  availableModulesCount: number;
  modulesWithActivity: number;
  totalSessions: number;
  previousTotalSessions: number;
  totalStarts: number;
  totalCompletes: number;
  totalAbandons: number;
  overallCompletionRate: number;
  overallReturnRate: number;
  modules: AggregatedModuleMetrics[];
  dailyTimeline: PlatformTimelinePoint[];
  categoryDistribution: AnalyticsCategoryBreakdown[];
}

export function aggregateAnalyticsByPeriod(
  rows: readonly AnalyticsUserDailyDoc[],
  period: AnalyticsPeriod,
  referenceDateKey: string,
): AnalyticsOverviewSummary {
  const periodDays =
    period === '24h'
      ? 1
      : period === '7d'
        ? 7
        : period === '30d'
          ? 30
          : period === '90d'
            ? 90
            : null;
  const periodStart = periodDays ? shiftDateKey(referenceDateKey, -(periodDays - 1)) : null;
  const prevPeriodStart = periodDays && periodStart ? shiftDateKey(periodStart, -periodDays) : null;
  const prevPeriodEnd = periodStart ? shiftDateKey(periodStart, -1) : null;

  const currentRows = rows.filter((r) => {
    if (!r?.dateKey || !r?.ownerUid) return false;
    if (periodStart && r.dateKey < periodStart) return false;
    return r.dateKey <= referenceDateKey;
  });

  const previousRows =
    prevPeriodStart && prevPeriodEnd
      ? rows.filter(
          (r) =>
            Boolean(r?.dateKey && r?.ownerUid) &&
            r.dateKey >= prevPeriodStart &&
            r.dateKey <= prevPeriodEnd,
        )
      : [];

  const allActiveUsers = new Set<string>();
  const prevActiveUsers = new Set<string>();
  const userActiveDays = new Map<string, Set<string>>();

  const timelineMap = new Map<
    string,
    { users: Set<string>; opens: number; starts: number; completes: number }
  >();

  const modStats = new Map<
    string,
    {
      opens: number;
      starts: number;
      completes: number;
      abandons: number;
      returns: number;
      users: Set<string>;
      userDays: Map<string, Set<string>>;
      features: Map<string, number>;
      daily: Map<string, { opens: number; completes: number }>;
    }
  >();

  for (const meta of ANALYTICS_TRACKED_MODULES) {
    modStats.set(meta.id, {
      opens: 0,
      starts: 0,
      completes: 0,
      abandons: 0,
      returns: 0,
      users: new Set<string>(),
      userDays: new Map<string, Set<string>>(),
      features: new Map<string, number>(),
      daily: new Map<string, { opens: number; completes: number }>(),
    });
  }

  for (const row of currentRows) {
    allActiveUsers.add(row.ownerUid);
    let uDays = userActiveDays.get(row.ownerUid);
    if (!uDays) {
      uDays = new Set<string>();
      userActiveDays.set(row.ownerUid, uDays);
    }
    uDays.add(row.dateKey);

    let dayTimeline = timelineMap.get(row.dateKey);
    if (!dayTimeline) {
      dayTimeline = { users: new Set<string>(), opens: 0, starts: 0, completes: 0 };
      timelineMap.set(row.dateKey, dayTimeline);
    }
    dayTimeline.users.add(row.ownerUid);

    for (const [rawModId, counters] of Object.entries(row.modules ?? {})) {
      const modId = sanitizeAnalyticsModuleId(rawModId);
      if (!modId || !counters) continue;
      const acc = modStats.get(modId);
      if (!acc) continue;

      const opens = Math.max(0, Number(counters.opens) || 0);
      const starts = Math.max(0, Number(counters.starts) || 0);
      const completes = Math.max(0, Number(counters.completes) || 0);
      const abandons = Math.max(0, Number(counters.abandons) || 0);
      const returns = Math.max(0, Number(counters.returns) || 0);

      if (opens + starts + completes + abandons + returns > 0) {
        acc.users.add(row.ownerUid);
        let modUDays = acc.userDays.get(row.ownerUid);
        if (!modUDays) {
          modUDays = new Set<string>();
          acc.userDays.set(row.ownerUid, modUDays);
        }
        modUDays.add(row.dateKey);
      }

      acc.opens += opens;
      acc.starts += starts;
      acc.completes += completes;
      acc.abandons += abandons;
      acc.returns += returns;

      dayTimeline.opens += opens;
      dayTimeline.starts += starts;
      dayTimeline.completes += completes;

      const dayEntry = acc.daily.get(row.dateKey) ?? { opens: 0, completes: 0 };
      dayEntry.opens += opens;
      dayEntry.completes += completes;
      acc.daily.set(row.dateKey, dayEntry);

      for (const [fKey, fCount] of Object.entries(counters.features ?? {})) {
        const cleanF = sanitizeAnalyticsFeatureKey(fKey);
        const safeVal = Math.max(0, Number(fCount) || 0);
        if (cleanF && safeVal > 0) {
          acc.features.set(cleanF, (acc.features.get(cleanF) ?? 0) + safeVal);
        }
      }
    }
  }

  const prevOpensByMod = new Map<string, number>();
  let previousTotalSessions = 0;
  for (const row of previousRows) {
    prevActiveUsers.add(row.ownerUid);
    for (const [rawModId, counters] of Object.entries(row.modules ?? {})) {
      const modId = sanitizeAnalyticsModuleId(rawModId);
      if (!modId || !counters) continue;
      const opens = Math.max(0, Number(counters.opens) || 0);
      previousTotalSessions += opens;
      prevOpensByMod.set(modId, (prevOpensByMod.get(modId) ?? 0) + opens);
    }
  }

  let totalSessions = 0;
  let totalStarts = 0;
  let totalCompletes = 0;
  let totalAbandons = 0;
  let modulesWithActivity = 0;

  const catAccumulator = new Map<
    string,
    { opens: number; starts: number; completes: number; modulesCount: number }
  >();

  const modules: AggregatedModuleMetrics[] = ANALYTICS_TRACKED_MODULES.map((meta) => {
    const acc = modStats.get(meta.id)!;
    const uniqueUsers = acc.users.size;
    if (acc.opens > 0 || acc.starts > 0 || acc.completes > 0) {
      modulesWithActivity += 1;
    }

    totalSessions += acc.opens;
    totalStarts += acc.starts;
    totalCompletes += acc.completes;
    totalAbandons += acc.abandons;

    const catEntry = catAccumulator.get(meta.category) ?? {
      opens: 0,
      starts: 0,
      completes: 0,
      modulesCount: 0,
    };
    catEntry.opens += acc.opens;
    catEntry.starts += acc.starts;
    catEntry.completes += acc.completes;
    catEntry.modulesCount += 1;
    catAccumulator.set(meta.category, catEntry);

    const returningUsers = Array.from(acc.userDays.values()).filter((d) => d.size >= 2).length;
    const returnRate =
      uniqueUsers > 0
        ? Math.min(100, Math.round((Math.max(returningUsers, acc.returns > 0 ? 1 : 0) / uniqueUsers) * 100))
        : 0;
    const completionRate =
      acc.starts > 0
        ? Math.min(100, Math.round((acc.completes / acc.starts) * 100))
        : acc.completes > 0
          ? 100
          : 0;

    const previousOpens = prevOpensByMod.get(meta.id) ?? 0;
    const opensDeltaPercent =
      period === 'all'
        ? null
        : previousOpens > 0
          ? Math.round(((acc.opens - previousOpens) / previousOpens) * 100)
          : acc.opens > 0
            ? 100
            : 0;

    const dailySeries: ModuleDailyPoint[] = Array.from(acc.daily.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, vals]) => ({
        dateKey,
        opens: vals.opens,
        completes: vals.completes,
      }));

    const featureCounts = Array.from(acc.features.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      moduleId: meta.id,
      label: MODULE_META_MAP.get(meta.id)?.label ?? meta.id,
      category: meta.category,
      opens: acc.opens,
      uniqueUsers,
      starts: acc.starts,
      completes: acc.completes,
      abandons: acc.abandons,
      returns: acc.returns,
      completionRate,
      returnRate,
      featureCounts,
      dailySeries,
      previousOpens,
      opensDeltaPercent,
    };
  });

  const overallReturningUsers = Array.from(userActiveDays.values()).filter((s) => s.size >= 2).length;
  const overallReturnRate =
    allActiveUsers.size > 0 ? Math.round((overallReturningUsers / allActiveUsers.size) * 100) : 0;
  const overallCompletionRate =
    totalStarts > 0 ? Math.min(100, Math.round((totalCompletes / totalStarts) * 100)) : 0;

  const dailyTimeline: PlatformTimelinePoint[] = Array.from(timelineMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, val]) => ({
      dateKey,
      activeUsers: val.users.size,
      opens: val.opens,
      starts: val.starts,
      completes: val.completes,
    }));

  const categoryDistribution: AnalyticsCategoryBreakdown[] = Array.from(catAccumulator.entries())
    .map(([category, vals]) => ({
      category,
      opens: vals.opens,
      starts: vals.starts,
      completes: vals.completes,
      modulesCount: vals.modulesCount,
      sharePercent: totalSessions > 0 ? Math.round((vals.opens / totalSessions) * 100) : 0,
    }))
    .sort((a, b) => b.opens - a.opens);

  return {
    period,
    periodStart,
    periodEnd: referenceDateKey,
    activeUsers: allActiveUsers.size,
    previousActiveUsers: prevActiveUsers.size,
    availableModulesCount: ANALYTICS_TRACKED_MODULES.length,
    modulesWithActivity,
    totalSessions,
    previousTotalSessions,
    totalStarts,
    totalCompletes,
    totalAbandons,
    overallCompletionRate,
    overallReturnRate,
    modules,
    dailyTimeline,
    categoryDistribution,
  };
}

export function sortAggregatedModules(
  modules: readonly AggregatedModuleMetrics[],
  sortBy: AnalyticsSortKey,
  direction: 'desc' | 'asc' = 'desc',
): AggregatedModuleMetrics[] {
  const mult = direction === 'desc' ? -1 : 1;
  return [...modules].sort((a, b) => {
    const diff = (a[sortBy] - b[sortBy]) * mult;
    if (diff !== 0) return diff;
    return a.label.localeCompare(b.label, 'pt-BR');
  });
}
