/**
 * TEVOK v0.6.1 — Motor Puro de Analytics Executivo e de Módulos
 *
 * Princípios obrigatórios:
 * - Zero dados pessoais sensíveis (PII), zero texto de diário, zero respostas reflexivas,
 *   zero preferência religiosa sensível.
 * - Allowlist estrita de módulos e chaves de funcionalidades sanitizadas.
 * - Deduplicação de sessão para evitar contagem inflada por re-render ou reload rápido.
 * - Períodos completos: 24h, 7d, 30d, 90d, 12m (365d), all (todo o histórico) e custom (intervalo livre).
 * - Indicadores executivos reais: DAU, WAU, MAU, Retenção D1/D7/D30 (somente quando há coorte elegível),
 *   reativação, novos cadastros, funis de utilização e classificação explícita de confiabilidade:
 *   REAL | ESTIMADO | SIMULADO | INDISPONIVEL.
 */

export type AnalyticsEventType =
  | 'module_open'
  | 'activity_start'
  | 'activity_complete'
  | 'activity_abandon'
  | 'activity_return'
  | 'feature_use';

export type AnalyticsPeriod = '24h' | '7d' | '30d' | '90d' | '12m' | 'all' | 'custom';

export interface AnalyticsCustomRange {
  startDateKey: string; // YYYY-MM-DD
  endDateKey: string;   // YYYY-MM-DD
}

export type DataClassification = 'REAL' | 'ESTIMADO' | 'SIMULADO' | 'INDISPONIVEL';

export interface MetricProvenanceMeta {
  classification: DataClassification;
  source: string;
  periodLabel: string;
  updatedAtIso: string;
  method: string;
  limitation?: string;
}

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
  /relig/i,
  /denom/i,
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

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDateKeysDays(startDateKey: string, endDateKey: string): number {
  const [sy, sm, sd] = startDateKey.split('-').map(Number);
  const [ey, em, ed] = endDateKey.split('-').map(Number);
  const startMs = Date.UTC(sy, (sm || 1) - 1, sd || 1);
  const endMs = Date.UTC(ey, (em || 1) - 1, ed || 1);
  return Math.round((endMs - startMs) / 86_400_000);
}

export function isValidDateKey(raw: string | null | undefined): raw is string {
  return typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw);
}

export function formatPeriodHumanLabel(
  period: AnalyticsPeriod,
  periodStart: string | null,
  periodEnd: string,
): string {
  if (period === '24h') return `Últimas 24h (${periodEnd})`;
  if (period === '7d') return `Últimos 7 dias (${periodStart ?? ''} a ${periodEnd})`;
  if (period === '30d') return `Últimos 30 dias (${periodStart ?? ''} a ${periodEnd})`;
  if (period === '90d') return `Últimos 90 dias (${periodStart ?? ''} a ${periodEnd})`;
  if (period === '12m') return `Últimos 12 meses (${periodStart ?? ''} a ${periodEnd})`;
  if (period === 'custom') return `Personalizado (${periodStart ?? ''} a ${periodEnd})`;
  return `Todo o histórico até ${periodEnd}`;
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
  customRange?: AnalyticsCustomRange | null,
): AnalyticsOverviewSummary {
  let effectiveEnd = referenceDateKey;
  let periodStart: string | null = null;
  let periodDays: number | null = null;

  if (period === 'custom' && customRange && isValidDateKey(customRange.startDateKey) && isValidDateKey(customRange.endDateKey)) {
    const start = customRange.startDateKey <= customRange.endDateKey
      ? customRange.startDateKey
      : customRange.endDateKey;
    const end = customRange.startDateKey <= customRange.endDateKey
      ? customRange.endDateKey
      : customRange.startDateKey;
    periodStart = start;
    effectiveEnd = end;
    periodDays = Math.max(1, diffDateKeysDays(start, end) + 1);
  } else {
    periodDays =
      period === '24h'
        ? 1
        : period === '7d'
          ? 7
          : period === '30d'
            ? 30
            : period === '90d'
              ? 90
              : period === '12m'
                ? 365
                : null;
    periodStart = periodDays ? shiftDateKey(referenceDateKey, -(periodDays - 1)) : null;
  }

  const prevPeriodStart = periodDays && periodStart ? shiftDateKey(periodStart, -periodDays) : null;
  const prevPeriodEnd = periodStart ? shiftDateKey(periodStart, -1) : null;

  const currentRows = rows.filter((r) => {
    if (!r?.dateKey || !r?.ownerUid) return false;
    if (periodStart && r.dateKey < periodStart) return false;
    return r.dateKey <= effectiveEnd;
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
    periodEnd: effectiveEnd,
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

// ── Executive Intelligence Engine (v0.6.1) ──────────────────────────────────

export interface CohortRetentionMetric {
  dayOffset: 1 | 7 | 30;
  label: string;
  eligibleUsers: number;
  retainedUsers: number;
  ratePercent: number | null; // null => INDISPONIVEL
  classification: DataClassification;
  method: string;
  limitation?: string;
}

export interface FunnelStepMetric {
  id: string;
  label: string;
  count: number;
  conversionFromPreviousPct: number | null;
  conversionFromStartPct: number | null;
  classification: DataClassification;
}

export interface ExecutiveUserInput {
  uid: string;
  accountStatus: 'active' | 'suspended';
  activeProfileSlot?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface ExecutiveLeaderboardInput {
  xp: number;
  rankTitle: string;
  streakDays: number;
  achievementsCount: number;
  completedLessonsCount: number;
}

export interface ExecutiveErrorInput {
  severity: 'info' | 'warn' | 'error';
  category: string;
  createdAtIso: string;
}

export interface ExecutiveKpiIndicator {
  id: string;
  label: string;
  valueDisplay: string;
  numericValue: number | null;
  deltaPercent: number | null;
  provenance: MetricProvenanceMeta;
}

export interface ExecutiveAnalyticsSnapshot {
  generatedAtIso: string;
  period: AnalyticsPeriod;
  periodStart: string | null;
  periodEnd: string;
  periodLabel: string;
  historySpanDays: number;
  // Core engagement
  dau: number;
  wau: number;
  mau: number;
  stickinessDauMauPct: number | null;
  // Growth & Accounts
  loadedAccountsCount: number;
  activeAccountsCount: number;
  suspendedAccountsCount: number;
  newSignupsInPeriod: number;
  newSignupsPreviousPeriod: number;
  profilesObservedCount: number | null;
  // Retention & Reactivation
  retentionD1: CohortRetentionMetric;
  retentionD7: CohortRetentionMetric;
  retentionD30: CohortRetentionMetric;
  reactivatedUsers: number | null;
  reactivationClassification: DataClassification;
  // Learning & Gamification
  christianFormationOpens: number;
  christianFormationCompletes: number;
  dailyTasksOpens: number;
  dailyTasksCompletes: number;
  collectiblesOpens: number;
  quizzesStarts: number;
  quizzesCompletes: number;
  schoolsCompletes: number;
  leaderboardSampleCount: number;
  averageLeaderboardXp: number | null;
  totalLeaderboardAchievements: number;
  rankDistribution: Array<{ category: string; count: number; sharePct: number }>;
  // Funnels
  primaryStudyFunnel: FunnelStepMetric[];
  // Technical health slice
  errorsInPeriod: number;
  syncErrorsInPeriod: number;
  authErrorsInPeriod: number;
  // Standardized KPI registry (every metric carries classification + provenance)
  kpis: ExecutiveKpiIndicator[];
}

function extractDateKeyFromIso(iso?: string): string | null {
  if (!iso || typeof iso !== 'string') return null;
  const match = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function extractRankCategoryName(rankTitle: string): string {
  const clean = (rankTitle || '').trim();
  if (!clean) return 'Sem rank';
  const firstWord = clean.split(/\s+/)[0];
  return firstWord || 'Sem rank';
}

function computeCohortRetention(
  userDatesMap: Map<string, Set<string>>,
  referenceDateKey: string,
  dayOffset: 1 | 7 | 30,
  windowToleranceDays: number,
): CohortRetentionMetric {
  const cutoffDateKey = shiftDateKey(referenceDateKey, -dayOffset);
  let eligibleUsers = 0;
  let retainedUsers = 0;

  for (const dates of userDatesMap.values()) {
    const sorted = Array.from(dates).sort();
    if (sorted.length === 0) continue;
    const firstDate = sorted[0];
    if (firstDate <= cutoffDateKey) {
      eligibleUsers += 1;
      const targetStart = shiftDateKey(firstDate, dayOffset);
      const targetEnd = shiftDateKey(firstDate, dayOffset + windowToleranceDays);
      const returned = sorted.some((d) => d >= targetStart && d <= targetEnd);
      if (returned) {
        retainedUsers += 1;
      }
    }
  }

  const windowDesc =
    windowToleranceDays === 0
      ? `D+${dayOffset}`
      : `D+${dayOffset} a D+${dayOffset + windowToleranceDays}`;

  if (eligibleUsers === 0) {
    return {
      dayOffset,
      label: `Retenção D${dayOffset}`,
      eligibleUsers: 0,
      retainedUsers: 0,
      ratePercent: null,
      classification: 'INDISPONIVEL',
      method: `Usuários com primeiro uso em <= ${cutoffDateKey} que retornaram em ${windowDesc} (/analytics_user_daily).`,
      limitation: `Sem coorte elegível com pelo menos ${dayOffset} dia(s) de histórico observado.`,
    };
  }

  return {
    dayOffset,
    label: `Retenção D${dayOffset}`,
    eligibleUsers,
    retainedUsers,
    ratePercent: Math.round((retainedUsers / eligibleUsers) * 100),
    classification: 'REAL',
    method: `${retainedUsers} de ${eligibleUsers} usuários elegíveis (primeiro acesso <= ${cutoffDateKey}) ativos novamente em ${windowDesc}.`,
    limitation:
      eligibleUsers < 10
        ? `Amostra estatística reduzida (${eligibleUsers} usuário(s) elegível(is)).`
        : undefined,
  };
}

export function computeExecutiveAnalyticsSnapshot(params: {
  rows: readonly AnalyticsUserDailyDoc[];
  analyticsOverview: AnalyticsOverviewSummary;
  users: readonly ExecutiveUserInput[];
  leaderboard: readonly ExecutiveLeaderboardInput[];
  errors: readonly ExecutiveErrorInput[];
  referenceDateKey: string;
  customRange?: AnalyticsCustomRange | null;
  nowIso?: string;
  usersHasMore?: boolean;
}): ExecutiveAnalyticsSnapshot {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const { analyticsOverview, referenceDateKey } = params;
  const periodLabel = formatPeriodHumanLabel(
    analyticsOverview.period,
    analyticsOverview.periodStart,
    analyticsOverview.periodEnd,
  );

  // Build full user -> active dates map across all loaded analytics rows
  const userAllDates = new Map<string, Set<string>>();
  let earliestDateKey: string | null = null;
  const dauSet = new Set<string>();
  const wauSet = new Set<string>();
  const mauSet = new Set<string>();

  const wauStart = shiftDateKey(referenceDateKey, -6);
  const mauStart = shiftDateKey(referenceDateKey, -29);

  for (const row of params.rows) {
    if (!row?.ownerUid || !isValidDateKey(row.dateKey)) continue;
    if (row.dateKey > referenceDateKey) continue;
    if (!earliestDateKey || row.dateKey < earliestDateKey) {
      earliestDateKey = row.dateKey;
    }
    let set = userAllDates.get(row.ownerUid);
    if (!set) {
      set = new Set<string>();
      userAllDates.set(row.ownerUid, set);
    }
    set.add(row.dateKey);

    if (row.dateKey === referenceDateKey) dauSet.add(row.ownerUid);
    if (row.dateKey >= wauStart) wauSet.add(row.ownerUid);
    if (row.dateKey >= mauStart) mauSet.add(row.ownerUid);
  }

  const historySpanDays = earliestDateKey
    ? Math.max(1, diffDateKeysDays(earliestDateKey, referenceDateKey) + 1)
    : 0;

  const dau = dauSet.size;
  const wau = wauSet.size;
  const mau = mauSet.size;
  const stickinessDauMauPct = mau > 0 ? Math.round((dau / mau) * 100) : null;

  // Cohort retention (D1 exact day, D7 [D+7..D+8], D30 [D+28..D+32])
  const retentionD1 = computeCohortRetention(userAllDates, referenceDateKey, 1, 0);
  const retentionD7 = computeCohortRetention(userAllDates, referenceDateKey, 7, 1);
  const retentionD30 = computeCohortRetention(userAllDates, referenceDateKey, 30, 2);

  // Reactivation: active in current window, absent for >= 14 days before their current-period activity, yet had prior activity
  let reactivatedUsers: number | null = null;
  let reactivationClassification: DataClassification = 'INDISPONIVEL';
  const windowStart = analyticsOverview.periodStart ?? shiftDateKey(analyticsOverview.periodEnd, -29);
  if (historySpanDays >= 15) {
    const gapStart = shiftDateKey(windowStart, -14);
    let reactivated = 0;
    for (const dates of userAllDates.values()) {
      const sorted = Array.from(dates).sort();
      const activeInWindow = sorted.some(
        (d) => d >= windowStart && d <= analyticsOverview.periodEnd,
      );
      if (!activeInWindow) continue;
      const activeInGap = sorted.some((d) => d >= gapStart && d < windowStart);
      const activeBeforeGap = sorted.some((d) => d < gapStart);
      if (!activeInGap && activeBeforeGap) {
        reactivated += 1;
      }
    }
    reactivatedUsers = reactivated;
    reactivationClassification = 'REAL';
  }

  // Accounts & New Signups
  const loadedAccountsCount = params.users.length;
  const activeAccountsCount = params.users.filter((u) => u.accountStatus !== 'suspended').length;
  const suspendedAccountsCount = loadedAccountsCount - activeAccountsCount;
  const profilesWithSlot = params.users.filter((u) => Boolean(u.activeProfileSlot?.trim())).length;

  const currentPeriodStart = analyticsOverview.periodStart;
  const currentPeriodEnd = analyticsOverview.periodEnd;
  const spanDaysForPrev = currentPeriodStart
    ? Math.max(1, diffDateKeysDays(currentPeriodStart, currentPeriodEnd) + 1)
    : null;
  const prevSignupStart =
    spanDaysForPrev && currentPeriodStart
      ? shiftDateKey(currentPeriodStart, -spanDaysForPrev)
      : null;
  const prevSignupEnd = currentPeriodStart ? shiftDateKey(currentPeriodStart, -1) : null;

  let newSignupsInPeriod = 0;
  let newSignupsPreviousPeriod = 0;
  for (const user of params.users) {
    const createdKey = extractDateKeyFromIso(user.createdAtIso);
    if (!createdKey) continue;
    if ((!currentPeriodStart || createdKey >= currentPeriodStart) && createdKey <= currentPeriodEnd) {
      newSignupsInPeriod += 1;
    } else if (prevSignupStart && prevSignupEnd && createdKey >= prevSignupStart && createdKey <= prevSignupEnd) {
      newSignupsPreviousPeriod += 1;
    }
  }

  // Module spotlights
  const modById = new Map(analyticsOverview.modules.map((m) => [m.moduleId, m]));
  const formacaoMod = modById.get('formacao_crista');
  const tarefasMod = modById.get('tarefas_diarias');
  const colecionaveisMod = modById.get('colecionaveis');
  const quizzesMod = modById.get('quizzes');
  const escolaAt = modById.get('escola_at');
  const escolaNt = modById.get('escola_nt');
  const estudosRapidos = modById.get('estudos_rapidos');

  // Leaderboard XP / Ranks / Achievements
  const leaderboardSampleCount = params.leaderboard.length;
  const averageLeaderboardXp =
    leaderboardSampleCount > 0
      ? Math.round(
          params.leaderboard.reduce((acc, item) => acc + Math.max(0, item.xp || 0), 0) /
            leaderboardSampleCount,
        )
      : null;
  const totalLeaderboardAchievements = params.leaderboard.reduce(
    (acc, item) => acc + Math.max(0, item.achievementsCount || 0),
    0,
  );
  const rankCounts = new Map<string, number>();
  for (const entry of params.leaderboard) {
    const cat = extractRankCategoryName(entry.rankTitle);
    rankCounts.set(cat, (rankCounts.get(cat) ?? 0) + 1);
  }
  const rankDistribution = Array.from(rankCounts.entries())
    .map(([category, count]) => ({
      category,
      count,
      sharePct:
        leaderboardSampleCount > 0 ? Math.round((count / leaderboardSampleCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Funnels
  const opens = analyticsOverview.totalSessions;
  const starts = analyticsOverview.totalStarts;
  const completes = analyticsOverview.totalCompletes;
  const primaryStudyFunnel: FunnelStepMetric[] = [
    {
      id: 'active_users',
      label: 'Usuários ativos no período',
      count: analyticsOverview.activeUsers,
      conversionFromPreviousPct: null,
      conversionFromStartPct: analyticsOverview.activeUsers > 0 ? 100 : null,
      classification: 'REAL',
    },
    {
      id: 'module_opens',
      label: 'Aberturas de módulos',
      count: opens,
      conversionFromPreviousPct: null,
      conversionFromStartPct: opens > 0 ? 100 : null,
      classification: 'REAL',
    },
    {
      id: 'activity_starts',
      label: 'Atividades iniciadas',
      count: starts,
      conversionFromPreviousPct: opens > 0 ? Math.min(100, Math.round((starts / opens) * 100)) : null,
      conversionFromStartPct: opens > 0 ? Math.min(100, Math.round((starts / opens) * 100)) : null,
      classification: 'REAL',
    },
    {
      id: 'activity_completes',
      label: 'Atividades concluídas',
      count: completes,
      conversionFromPreviousPct:
        starts > 0 ? Math.min(100, Math.round((completes / starts) * 100)) : null,
      conversionFromStartPct:
        opens > 0 ? Math.min(100, Math.round((completes / opens) * 100)) : null,
      classification: 'REAL',
    },
  ];

  // Technical errors in period
  const filteredErrors = params.errors.filter((e) => {
    const dk = extractDateKeyFromIso(e.createdAtIso);
    if (!dk) return true;
    if (currentPeriodStart && dk < currentPeriodStart) return false;
    return dk <= currentPeriodEnd;
  });
  const errorsInPeriod = filteredErrors.filter((e) => e.severity === 'error').length;
  const syncErrorsInPeriod = filteredErrors.filter(
    (e) => e.severity === 'error' && /firestore|sync|load/i.test(e.category),
  ).length;
  const authErrorsInPeriod = filteredErrors.filter(
    (e) => e.severity === 'error' && /auth/i.test(e.category),
  ).length;

  const activeDelta =
    analyticsOverview.period === 'all'
      ? null
      : analyticsOverview.previousActiveUsers > 0
        ? Math.round(
            ((analyticsOverview.activeUsers - analyticsOverview.previousActiveUsers) /
              analyticsOverview.previousActiveUsers) *
              100,
          )
        : analyticsOverview.activeUsers > 0
          ? 100
          : 0;

  const signupDelta =
    analyticsOverview.period === 'all'
      ? null
      : newSignupsPreviousPeriod > 0
        ? Math.round(
            ((newSignupsInPeriod - newSignupsPreviousPeriod) / newSignupsPreviousPeriod) * 100,
          )
        : newSignupsInPeriod > 0
          ? 100
          : 0;

  const accountsLimitation = params.usersHasMore
    ? 'Amostra paginada carregada na sessão; carregue mais páginas em Usuários para contagem integral.'
    : undefined;

  const kpis: ExecutiveKpiIndicator[] = [
    {
      id: 'accounts_total',
      label: 'Contas carregadas',
      valueDisplay: `${loadedAccountsCount}${params.usersHasMore ? '+' : ''}`,
      numericValue: loadedAccountsCount,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /users',
        periodLabel: 'Estado atual',
        updatedAtIso: nowIso,
        method: 'Contagem direta de documentos em /users (sem PII).',
        limitation: accountsLimitation,
      },
    },
    {
      id: 'profiles_observed',
      label: 'Perfis ativos (slot principal)',
      valueDisplay: loadedAccountsCount > 0 ? String(profilesWithSlot) : 'INDISPONÍVEL',
      numericValue: loadedAccountsCount > 0 ? profilesWithSlot : null,
      deltaPercent: null,
      provenance: {
        classification: loadedAccountsCount > 0 ? 'ESTIMADO' : 'INDISPONIVEL',
        source: 'Firestore /users.activeProfileSlot',
        periodLabel: 'Estado atual',
        updatedAtIso: nowIso,
        method: 'Contas com slot ativo definido (limite inferior: cada conta suporta até 3 perfis em subcoleção /profiles).',
        limitation: 'Contagem exata de todos os slots secundários requer consulta agregada server-side (Cloud Functions).',
      },
    },
    {
      id: 'new_signups',
      label: 'Novos cadastros',
      valueDisplay: String(newSignupsInPeriod),
      numericValue: newSignupsInPeriod,
      deltaPercent: signupDelta,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /users (createdAt)',
        periodLabel,
        updatedAtIso: nowIso,
        method: 'Contas cujo createdAt cai no intervalo selecionado comparado ao intervalo imediatamente anterior.',
        limitation: accountsLimitation,
      },
    },
    {
      id: 'dau',
      label: 'DAU (Ativos hoje)',
      valueDisplay: String(dau),
      numericValue: dau,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Dia ${referenceDateKey}`,
        updatedAtIso: nowIso,
        method: 'UIDs distintos com registro em /analytics_user_daily na data de referência.',
      },
    },
    {
      id: 'wau',
      label: 'WAU (Ativos 7d)',
      valueDisplay: String(wau),
      numericValue: wau,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /analytics_user_daily',
        periodLabel: `${wauStart} a ${referenceDateKey}`,
        updatedAtIso: nowIso,
        method: 'UIDs distintos com pelo menos 1 sessão nos últimos 7 dias.',
      },
    },
    {
      id: 'mau',
      label: 'MAU (Ativos 30d)',
      valueDisplay: String(mau),
      numericValue: mau,
      deltaPercent: activeDelta,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /analytics_user_daily',
        periodLabel: `${mauStart} a ${referenceDateKey}`,
        updatedAtIso: nowIso,
        method: 'UIDs distintos com pelo menos 1 sessão nos últimos 30 dias.',
      },
    },
    {
      id: 'stickiness',
      label: 'Stickiness (DAU/MAU)',
      valueDisplay: stickinessDauMauPct !== null ? `${stickinessDauMauPct}%` : 'INDISPONÍVEL',
      numericValue: stickinessDauMauPct,
      deltaPercent: null,
      provenance: {
        classification: stickinessDauMauPct !== null ? 'REAL' : 'INDISPONIVEL',
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Ref. ${referenceDateKey}`,
        updatedAtIso: nowIso,
        method: 'Fórmula (DAU / MAU) × 100.',
        limitation: stickinessDauMauPct === null ? 'Necessário MAU > 0 para calcular aderência.' : undefined,
      },
    },
    {
      id: 'retention_d1',
      label: 'Retenção D1',
      valueDisplay: retentionD1.ratePercent !== null ? `${retentionD1.ratePercent}%` : 'INDISPONÍVEL',
      numericValue: retentionD1.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD1.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Coorte até ${shiftDateKey(referenceDateKey, -1)}`,
        updatedAtIso: nowIso,
        method: retentionD1.method,
        limitation: retentionD1.limitation,
      },
    },
    {
      id: 'retention_d7',
      label: 'Retenção D7',
      valueDisplay: retentionD7.ratePercent !== null ? `${retentionD7.ratePercent}%` : 'INDISPONÍVEL',
      numericValue: retentionD7.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD7.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Coorte até ${shiftDateKey(referenceDateKey, -7)}`,
        updatedAtIso: nowIso,
        method: retentionD7.method,
        limitation: retentionD7.limitation,
      },
    },
    {
      id: 'retention_d30',
      label: 'Retenção D30',
      valueDisplay: retentionD30.ratePercent !== null ? `${retentionD30.ratePercent}%` : 'INDISPONÍVEL',
      numericValue: retentionD30.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD30.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Coorte até ${shiftDateKey(referenceDateKey, -30)}`,
        updatedAtIso: nowIso,
        method: retentionD30.method,
        limitation: retentionD30.limitation,
      },
    },
    {
      id: 'reactivation',
      label: 'Reativações (14d+ inativo)',
      valueDisplay: reactivatedUsers !== null ? String(reactivatedUsers) : 'INDISPONÍVEL',
      numericValue: reactivatedUsers,
      deltaPercent: null,
      provenance: {
        classification: reactivationClassification,
        source: 'Firestore /analytics_user_daily',
        periodLabel,
        updatedAtIso: nowIso,
        method: 'Usuários ativos no período que ficaram >= 14 dias sem atividade após um acesso anterior.',
        limitation:
          reactivatedUsers === null
            ? 'Necessário histórico mínimo de 15 dias em /analytics_user_daily.'
            : undefined,
      },
    },
    {
      id: 'completion_rate',
      label: 'Taxa global de conclusão',
      valueDisplay: analyticsOverview.totalStarts > 0 ? `${analyticsOverview.overallCompletionRate}%` : 'INDISPONÍVEL',
      numericValue: analyticsOverview.totalStarts > 0 ? analyticsOverview.overallCompletionRate : null,
      deltaPercent: null,
      provenance: {
        classification: analyticsOverview.totalStarts > 0 ? 'REAL' : 'INDISPONIVEL',
        source: 'Firestore /analytics_user_daily',
        periodLabel,
        updatedAtIso: nowIso,
        method: '(Atividades concluídas / Atividades iniciadas) × 100.',
        limitation:
          analyticsOverview.totalStarts === 0
            ? 'Nenhuma atividade iniciada registrada no período.'
            : undefined,
      },
    },
    {
      id: 'xp_avg_ranking',
      label: 'XP médio (Ranking Top 100)',
      valueDisplay: averageLeaderboardXp !== null ? `${averageLeaderboardXp.toLocaleString('pt-BR')} XP` : 'INDISPONÍVEL',
      numericValue: averageLeaderboardXp,
      deltaPercent: null,
      provenance: {
        classification: averageLeaderboardXp !== null ? 'REAL' : 'INDISPONIVEL',
        source: 'Firestore /leaderboard_entries (Top 100)',
        periodLabel: 'Snapshot atual',
        updatedAtIso: nowIso,
        method: 'Média aritmética do XP dos perfis públicos participantes do Ranking Global.',
        limitation: 'Inclui apenas usuários que optaram por participar do ranking público.',
      },
    },
    {
      id: 'errors_period',
      label: 'Erros técnicos persistidos',
      valueDisplay: String(errorsInPeriod),
      numericValue: errorsInPeriod,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /admin_error_logs',
        periodLabel,
        updatedAtIso: nowIso,
        method: 'Contagem de registros com severidade "error" gravados no período (sem PII).',
      },
    },
  ];

  return {
    generatedAtIso: nowIso,
    period: analyticsOverview.period,
    periodStart: analyticsOverview.periodStart,
    periodEnd: analyticsOverview.periodEnd,
    periodLabel,
    historySpanDays,
    dau,
    wau,
    mau,
    stickinessDauMauPct,
    loadedAccountsCount,
    activeAccountsCount,
    suspendedAccountsCount,
    newSignupsInPeriod,
    newSignupsPreviousPeriod,
    profilesObservedCount: loadedAccountsCount > 0 ? profilesWithSlot : null,
    retentionD1,
    retentionD7,
    retentionD30,
    reactivatedUsers,
    reactivationClassification,
    christianFormationOpens: formacaoMod?.opens ?? 0,
    christianFormationCompletes: formacaoMod?.completes ?? 0,
    dailyTasksOpens: tarefasMod?.opens ?? 0,
    dailyTasksCompletes: tarefasMod?.completes ?? 0,
    collectiblesOpens: colecionaveisMod?.opens ?? 0,
    quizzesStarts: quizzesMod?.starts ?? 0,
    quizzesCompletes: quizzesMod?.completes ?? 0,
    schoolsCompletes:
      (escolaAt?.completes ?? 0) + (escolaNt?.completes ?? 0) + (estudosRapidos?.completes ?? 0),
    leaderboardSampleCount,
    averageLeaderboardXp,
    totalLeaderboardAchievements,
    rankDistribution,
    primaryStudyFunnel,
    errorsInPeriod,
    syncErrorsInPeriod,
    authErrorsInPeriod,
    kpis,
  };
}
