/**
 * TEVOK v0.6.2 — Motor Puro de Analytics Executivo, Integridade de Eventos e Retenção
 *
 * Princípios obrigatórios:
 * - Zero dados pessoais sensíveis (PII), zero texto de diário, zero respostas reflexivas,
 *   zero preferência religiosa sensível.
 * - Eventos canônicos padronizados:
 *   activity_started | activity_completed | activity_abandoned | module_opened |
 *   session_started | session_ended | user_returned | feature_use
 *   (com suporte retrocompatível a aliases v1 para não quebrar histórico legado).
 * - NUNCA limita artificialmente taxas de conclusão a 100%: sinaliza inconsistências reais.
 * - Separa explicitamente registros legados (v1, sem pareamento por activityId) dos registros v2.
 * - Retenção D1/D7/D30 exibe sempre amostra, elegíveis, período e "Dados insuficientes" quando
 *   não houver base mínima, nunca mascarando 1 usuário como retenção expressiva.
 */

export type CanonicalAnalyticsEventType =
  | 'module_opened'
  | 'activity_started'
  | 'activity_completed'
  | 'activity_abandoned'
  | 'session_started'
  | 'session_ended'
  | 'user_returned'
  | 'feature_use';

export type LegacyAnalyticsEventType =
  | 'module_open'
  | 'activity_start'
  | 'activity_complete'
  | 'activity_abandon'
  | 'activity_return';

export type AnalyticsEventType = CanonicalAnalyticsEventType | LegacyAnalyticsEventType;

export const ANALYTICS_SCHEMA_VERSION = 2;
export const MIN_SIGNIFICANT_COHORT_SAMPLE = 5;

export function normalizeAnalyticsEventType(type: AnalyticsEventType): CanonicalAnalyticsEventType {
  switch (type) {
    case 'module_open':
    case 'module_opened':
      return 'module_opened';
    case 'activity_start':
    case 'activity_started':
      return 'activity_started';
    case 'activity_complete':
    case 'activity_completed':
      return 'activity_completed';
    case 'activity_abandon':
    case 'activity_abandoned':
      return 'activity_abandoned';
    case 'activity_return':
    case 'user_returned':
      return 'user_returned';
    case 'session_started':
      return 'session_started';
    case 'session_ended':
      return 'session_ended';
    case 'feature_use':
    default:
      return 'feature_use';
  }
}

export type AnalyticsPeriod = '24h' | '7d' | '30d' | '90d' | '12m' | 'all' | 'custom';

export interface AnalyticsCustomRange {
  startDateKey: string; // YYYY-MM-DD
  endDateKey: string;   // YYYY-MM-DD
}

export type DataClassification =
  | 'REAL'
  | 'ESTIMADO'
  | 'SIMULADO'
  | 'INDISPONIVEL'
  | 'INCONSISTENTE';

export type ReliabilityStatus = 'confiavel' | 'limitado' | 'inconsistente' | 'indisponivel';

export interface MetricProvenanceMeta {
  classification: DataClassification;
  reliabilityStatus?: ReliabilityStatus;
  source: string;
  periodLabel: string;
  updatedAtIso: string;
  method: string;
  sampleSize?: number;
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
  /** v2: conclusões com activity_started correspondente (mesmo usuário + activityId). */
  pairedCompletes?: number;
  /** v2: conclusões recebidas sem início prévio rastreado (sinaliza falha de instrumentação). */
  unpairedCompletes?: number;
}

export interface AnalyticsUserDailyDoc {
  docId: string;
  dateKey: string; // YYYY-MM-DD
  ownerUid: string;
  modules: Record<string, AnalyticsModuleCounters>;
  updatedAtIso: string;
  /** Ausente ou 1 => registro legado v1; 2 => instrumentação padronizada v0.6.2+. */
  schemaVersion?: number;
  sessionsStarted?: number;
  sessionsEnded?: number;
  userReturnedCount?: number;
}

export interface AnalyticsEventInput {
  type: AnalyticsEventType;
  moduleId?: string;
  featureKey?: string;
  /** Identificador determinístico da atividade para parear início -> conclusão/abandono. */
  activityId?: string;
  /** Definido pelo analyticsService após verificar se houve activity_started correspondente. */
  pairedWithStart?: boolean;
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
    pairedCompletes: 0,
    unpairedCompletes: 0,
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
  if (!ownerUid || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return current;
  }

  const canonicalType = normalizeAnalyticsEventType(event.type);
  const base: AnalyticsUserDailyDoc = current
    ? {
        ...current,
        schemaVersion: Math.max(current.schemaVersion ?? 1, ANALYTICS_SCHEMA_VERSION),
        sessionsStarted: current.sessionsStarted ?? 0,
        sessionsEnded: current.sessionsEnded ?? 0,
        userReturnedCount: current.userReturnedCount ?? 0,
        modules: { ...current.modules },
        updatedAtIso: nowIso,
      }
    : {
        docId: `${dateKey}_${ownerUid}`,
        dateKey,
        ownerUid,
        schemaVersion: ANALYTICS_SCHEMA_VERSION,
        sessionsStarted: 0,
        sessionsEnded: 0,
        userReturnedCount: 0,
        modules: {},
        updatedAtIso: nowIso,
      };

  // Session-level events do not require a moduleId
  if (canonicalType === 'session_started') {
    base.sessionsStarted = Math.min(MAX_COUNTER_PER_DAY, (base.sessionsStarted ?? 0) + 1);
    return base;
  }
  if (canonicalType === 'session_ended') {
    base.sessionsEnded = Math.min(MAX_COUNTER_PER_DAY, (base.sessionsEnded ?? 0) + 1);
    return base;
  }

  const modId = event.moduleId ? sanitizeAnalyticsModuleId(event.moduleId) : null;
  if (canonicalType === 'user_returned' && !modId) {
    base.userReturnedCount = Math.min(MAX_COUNTER_PER_DAY, (base.userReturnedCount ?? 0) + 1);
    return base;
  }
  if (!modId) {
    return current;
  }

  const prevMod = base.modules[modId] ?? createEmptyModuleCounters();
  const nextMod: AnalyticsModuleCounters = {
    opens: prevMod.opens ?? 0,
    starts: prevMod.starts ?? 0,
    completes: prevMod.completes ?? 0,
    abandons: prevMod.abandons ?? 0,
    returns: prevMod.returns ?? 0,
    pairedCompletes: prevMod.pairedCompletes ?? 0,
    unpairedCompletes: prevMod.unpairedCompletes ?? 0,
    features: { ...(prevMod.features ?? {}) },
  };

  switch (canonicalType) {
    case 'module_opened':
      nextMod.opens = Math.min(MAX_COUNTER_PER_DAY, nextMod.opens + 1);
      break;
    case 'activity_started':
      nextMod.starts = Math.min(MAX_COUNTER_PER_DAY, nextMod.starts + 1);
      break;
    case 'activity_completed':
      nextMod.completes = Math.min(MAX_COUNTER_PER_DAY, nextMod.completes + 1);
      if (event.pairedWithStart === true) {
        nextMod.pairedCompletes = Math.min(MAX_COUNTER_PER_DAY, (nextMod.pairedCompletes ?? 0) + 1);
      } else if (event.pairedWithStart === false) {
        nextMod.unpairedCompletes = Math.min(
          MAX_COUNTER_PER_DAY,
          (nextMod.unpairedCompletes ?? 0) + 1,
        );
      }
      break;
    case 'activity_abandoned':
      nextMod.abandons = Math.min(MAX_COUNTER_PER_DAY, nextMod.abandons + 1);
      break;
    case 'user_returned':
      nextMod.returns = Math.min(MAX_COUNTER_PER_DAY, nextMod.returns + 1);
      base.userReturnedCount = Math.min(MAX_COUNTER_PER_DAY, (base.userReturnedCount ?? 0) + 1);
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
  abandons: number;
  sessionsStarted: number;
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
  pairedCompletes: number;
  unpairedCompletes: number;
  abandons: number;
  returns: number;
  /** Taxa bruta (completes / starts * 100), NUNCA limitada artificialmente a 100%. */
  rawCompletionRatePct: number | null;
  /** Taxa pareada v2 (pairedCompletes / v2Starts * 100), considera apenas conclusões com início válido. */
  pairedCompletionRatePct: number | null;
  /** Valor numérico principal para ordenação/tabelas (sem clamping artificial a 100%). */
  completionRate: number;
  hasCompletionInconsistency: boolean;
  inconsistencyReason?: string;
  returningUsersCount: number;
  returnRate: number; // 0..100 (% of unique users with >= 2 active days)
  returnReliability: ReliabilityStatus;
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
  /** Total de eventos registrados no período (aberturas + inícios + conclusões + abandonos + retornos + sessões). */
  totalEventsRegistered: number;
  /** Total de aberturas de módulos (alias legado: totalSessions). */
  totalModuleOpens: number;
  /** Alias mantido para retrocompatibilidade com UI/exportações v0.6.1 (= totalModuleOpens). */
  totalSessions: number;
  previousTotalSessions: number;
  /** Sessões reais registradas via session_started / session_ended (instrumentação v2). */
  realSessionsStarted: number;
  realSessionsEnded: number;
  totalStarts: number;
  totalCompletes: number;
  totalPairedCompletes: number;
  totalUnpairedCompletes: number;
  totalAbandons: number;
  totalReturns: number;
  /** Taxa bruta (totalCompletes / totalStarts * 100), sem clamping a 100%. */
  rawCompletionRatePct: number | null;
  /** Taxa válida pareada v2 (totalPairedCompletes / v2Starts * 100). */
  pairedCompletionRatePct: number | null;
  /** Taxa numérica principal (sem limitar artificialmente acima de 100%). */
  overallCompletionRate: number;
  overallReturnRate: number;
  hasCompletionInconsistency: boolean;
  inconsistentModulesCount: number;
  inconsistentRecordsCount: number;
  legacyRowsCount: number;
  v2RowsCount: number;
  hasLegacyData: boolean;
  legacyComparisonWarning?: string;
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
    {
      users: Set<string>;
      opens: number;
      starts: number;
      completes: number;
      abandons: number;
      sessionsStarted: number;
    }
  >();

  const modStats = new Map<
    string,
    {
      opens: number;
      starts: number;
      v2Starts: number;
      completes: number;
      pairedCompletes: number;
      unpairedCompletes: number;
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
      v2Starts: 0,
      completes: 0,
      pairedCompletes: 0,
      unpairedCompletes: 0,
      abandons: 0,
      returns: 0,
      users: new Set<string>(),
      userDays: new Map<string, Set<string>>(),
      features: new Map<string, number>(),
      daily: new Map<string, { opens: number; completes: number }>(),
    });
  }

  let legacyRowsCount = 0;
  let v2RowsCount = 0;
  let realSessionsStarted = 0;
  let realSessionsEnded = 0;
  let docUserReturnedCount = 0;
  let inconsistentRecordsCount = 0;

  for (const row of currentRows) {
    const isV2 = typeof row.schemaVersion === 'number' && row.schemaVersion >= 2;
    if (isV2) v2RowsCount += 1;
    else legacyRowsCount += 1;

    const rowSessionsStart = Math.max(0, Number(row.sessionsStarted) || 0);
    const rowSessionsEnd = Math.max(0, Number(row.sessionsEnded) || 0);
    const rowReturns = Math.max(0, Number(row.userReturnedCount) || 0);
    realSessionsStarted += rowSessionsStart;
    realSessionsEnded += rowSessionsEnd;
    docUserReturnedCount += rowReturns;

    allActiveUsers.add(row.ownerUid);
    let uDays = userActiveDays.get(row.ownerUid);
    if (!uDays) {
      uDays = new Set<string>();
      userActiveDays.set(row.ownerUid, uDays);
    }
    uDays.add(row.dateKey);

    let dayTimeline = timelineMap.get(row.dateKey);
    if (!dayTimeline) {
      dayTimeline = {
        users: new Set<string>(),
        opens: 0,
        starts: 0,
        completes: 0,
        abandons: 0,
        sessionsStarted: 0,
      };
      timelineMap.set(row.dateKey, dayTimeline);
    }
    dayTimeline.users.add(row.ownerUid);
    dayTimeline.sessionsStarted += rowSessionsStart;

    let rowHasInconsistency = false;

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
      const pairedCompletes = isV2 ? Math.max(0, Number(counters.pairedCompletes) || 0) : 0;
      const unpairedCompletes = isV2
        ? Math.max(0, Number(counters.unpairedCompletes) || 0)
        : Math.max(0, completes - starts);

      if (completes > starts || unpairedCompletes > 0) {
        rowHasInconsistency = true;
      }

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
      if (isV2) acc.v2Starts += starts;
      acc.completes += completes;
      acc.pairedCompletes += pairedCompletes;
      acc.unpairedCompletes += unpairedCompletes;
      acc.abandons += abandons;
      acc.returns += returns;

      dayTimeline.opens += opens;
      dayTimeline.starts += starts;
      dayTimeline.completes += completes;
      dayTimeline.abandons += abandons;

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

    if (rowHasInconsistency) {
      inconsistentRecordsCount += 1;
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

  let totalModuleOpens = 0;
  let totalStarts = 0;
  let totalV2Starts = 0;
  let totalCompletes = 0;
  let totalPairedCompletes = 0;
  let totalUnpairedCompletes = 0;
  let totalAbandons = 0;
  let totalModuleReturns = 0;
  let modulesWithActivity = 0;
  let inconsistentModulesCount = 0;

  const catAccumulator = new Map<
    string,
    { opens: number; starts: number; completes: number; modulesCount: number }
  >();

  const modules: AggregatedModuleMetrics[] = ANALYTICS_TRACKED_MODULES.map((meta) => {
    const acc = modStats.get(meta.id)!;
    const uniqueUsers = acc.users.size;
    if (acc.opens > 0 || acc.starts > 0 || acc.completes > 0 || acc.abandons > 0) {
      modulesWithActivity += 1;
    }

    totalModuleOpens += acc.opens;
    totalStarts += acc.starts;
    totalV2Starts += acc.v2Starts;
    totalCompletes += acc.completes;
    totalPairedCompletes += acc.pairedCompletes;
    totalUnpairedCompletes += acc.unpairedCompletes;
    totalAbandons += acc.abandons;
    totalModuleReturns += acc.returns;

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

    const returningUsersCount = Array.from(acc.userDays.values()).filter((d) => d.size >= 2).length;
    const returnRate =
      uniqueUsers > 0 ? Math.round((returningUsersCount / uniqueUsers) * 100) : 0;
    const returnReliability: ReliabilityStatus =
      uniqueUsers === 0
        ? 'indisponivel'
        : uniqueUsers < MIN_SIGNIFICANT_COHORT_SAMPLE
          ? 'limitado'
          : 'confiavel';

    // NEVER clamp completion rate artificially to 100%!
    const rawCompletionRatePct =
      acc.starts > 0 ? Math.round((acc.completes / acc.starts) * 100) : null;
    const pairedCompletionRatePct =
      acc.v2Starts > 0 ? Math.round((acc.pairedCompletes / acc.v2Starts) * 100) : null;

    const hasCompletionInconsistency =
      acc.completes > acc.starts ||
      acc.unpairedCompletes > 0 ||
      (acc.starts === 0 && acc.completes > 0);
    if (hasCompletionInconsistency) {
      inconsistentModulesCount += 1;
    }

    let inconsistencyReason: string | undefined;
    if (acc.starts === 0 && acc.completes > 0) {
      inconsistencyReason = `${acc.completes} conclusão(ões) sem nenhum início registrado (dados legados v1 ou evento activity_started ausente).`;
    } else if (acc.completes > acc.starts) {
      inconsistencyReason = `${acc.completes} conclusões excedem ${acc.starts} inícios (${rawCompletionRatePct}% bruto — não limitado a 100%).`;
    } else if (acc.unpairedCompletes > 0) {
      inconsistencyReason = `${acc.unpairedCompletes} conclusão(ões) sem pareamento com activity_started correspondente.`;
    }

    const completionRate = pairedCompletionRatePct ?? rawCompletionRatePct ?? 0;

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
      pairedCompletes: acc.pairedCompletes,
      unpairedCompletes: acc.unpairedCompletes,
      abandons: acc.abandons,
      returns: acc.returns,
      rawCompletionRatePct,
      pairedCompletionRatePct,
      completionRate,
      hasCompletionInconsistency,
      inconsistencyReason,
      returningUsersCount,
      returnRate,
      returnReliability,
      featureCounts,
      dailySeries,
      previousOpens,
      opensDeltaPercent,
    };
  });

  const overallReturningUsers = Array.from(userActiveDays.values()).filter((s) => s.size >= 2).length;
  const overallReturnRate =
    allActiveUsers.size > 0 ? Math.round((overallReturningUsers / allActiveUsers.size) * 100) : 0;

  // NEVER clamp global completion rate to 100%!
  const rawCompletionRatePct =
    totalStarts > 0 ? Math.round((totalCompletes / totalStarts) * 100) : null;
  const pairedCompletionRatePct =
    totalV2Starts > 0 ? Math.round((totalPairedCompletes / totalV2Starts) * 100) : null;
  const overallCompletionRate = pairedCompletionRatePct ?? rawCompletionRatePct ?? 0;

  const hasCompletionInconsistency =
    totalCompletes > totalStarts ||
    totalUnpairedCompletes > 0 ||
    (totalStarts === 0 && totalCompletes > 0);

  const totalReturns = Math.max(totalModuleReturns, docUserReturnedCount);
  const totalEventsRegistered =
    totalModuleOpens +
    totalStarts +
    totalCompletes +
    totalAbandons +
    totalReturns +
    realSessionsStarted +
    realSessionsEnded;

  const hasLegacyData = legacyRowsCount > 0;
  const legacyComparisonWarning =
    legacyRowsCount > 0 && v2RowsCount > 0
      ? `Período contém ${legacyRowsCount} registro(s) legado(s) v1 e ${v2RowsCount} registro(s) v2. Registros legados preservados sem alteração; comparações de taxa de conclusão entre v1 e v2 não são equivalentes.`
      : legacyRowsCount > 0
        ? `Período composto exclusivamente por ${legacyRowsCount} registro(s) legado(s) v1 (anteriores ao pareamento activity_started → activity_completed da v0.6.2). Histórico preservado sem mutação silenciosa.`
        : undefined;

  const dailyTimeline: PlatformTimelinePoint[] = Array.from(timelineMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, val]) => ({
      dateKey,
      activeUsers: val.users.size,
      opens: val.opens,
      starts: val.starts,
      completes: val.completes,
      abandons: val.abandons,
      sessionsStarted: val.sessionsStarted,
    }));

  const categoryDistribution: AnalyticsCategoryBreakdown[] = Array.from(catAccumulator.entries())
    .map(([category, vals]) => ({
      category,
      opens: vals.opens,
      starts: vals.starts,
      completes: vals.completes,
      modulesCount: vals.modulesCount,
      sharePercent: totalModuleOpens > 0 ? Math.round((vals.opens / totalModuleOpens) * 100) : 0,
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
    totalEventsRegistered,
    totalModuleOpens,
    totalSessions: totalModuleOpens,
    previousTotalSessions,
    realSessionsStarted,
    realSessionsEnded,
    totalStarts,
    totalCompletes,
    totalPairedCompletes,
    totalUnpairedCompletes,
    totalAbandons,
    totalReturns,
    rawCompletionRatePct,
    pairedCompletionRatePct,
    overallCompletionRate,
    overallReturnRate,
    hasCompletionInconsistency,
    inconsistentModulesCount,
    inconsistentRecordsCount,
    legacyRowsCount,
    v2RowsCount,
    hasLegacyData,
    legacyComparisonWarning,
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

// ── Executive Intelligence Engine (v0.6.1 → v0.6.2) ─────────────────────────

export interface CohortRetentionMetric {
  dayOffset: 1 | 7 | 30;
  label: string;
  eligibleUsers: number;
  retainedUsers: number;
  sampleSize: number;
  periodObserved: string;
  ratePercent: number | null; // null => INDISPONIVEL (zero eligible users)
  displayValue: string; // Never headline 100% as expressive when sampleSize < MIN_SIGNIFICANT_COHORT_SAMPLE
  isStatisticallyLimited: boolean;
  reliabilityStatus: ReliabilityStatus;
  classification: DataClassification;
  method: string;
  limitation?: string;
}

export interface ModuleRetentionSummary {
  moduleId: string;
  label: string;
  uniqueUsers: number;
  returningUsers: number;
  returnRatePct: number | null;
  reliabilityStatus: ReliabilityStatus;
  displayValue: string;
}

export interface FunnelStepMetric {
  id: string;
  label: string;
  count: number;
  conversionFromPreviousPct: number | null;
  conversionFromStartPct: number | null;
  classification: DataClassification;
  hasInconsistency?: boolean;
  note?: string;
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
  earliestObservedDateKey: string | null;
  // Core engagement
  dau: number;
  wau: number;
  mau: number;
  stickinessDauMauPct: number | null;
  recurringUsersInPeriod: number;
  abandonsInPeriod: number;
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
  moduleRetention: ModuleRetentionSummary[];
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

export function computeCohortRetention(
  userDatesMap: Map<string, Set<string>>,
  referenceDateKey: string,
  dayOffset: 1 | 7 | 30,
  windowToleranceDays: number,
  earliestDateKey: string | null = null,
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
  const periodObserved = earliestDateKey
    ? `${earliestDateKey} a ${referenceDateKey} (corte <= ${cutoffDateKey})`
    : `Ref. ${referenceDateKey} (corte <= ${cutoffDateKey})`;

  if (eligibleUsers === 0) {
    return {
      dayOffset,
      label: `Retenção D${dayOffset}`,
      eligibleUsers: 0,
      retainedUsers: 0,
      sampleSize: 0,
      periodObserved,
      ratePercent: null,
      displayValue: 'Dados insuficientes',
      isStatisticallyLimited: true,
      reliabilityStatus: 'indisponivel',
      classification: 'INDISPONIVEL',
      method: `Usuários com primeiro uso em <= ${cutoffDateKey} que retornaram em ${windowDesc} (/analytics_user_daily).`,
      limitation: `Dados insuficientes: 0 usuários elegíveis com pelo menos ${dayOffset} dia(s) de histórico observado.`,
    };
  }

  const ratePercent = Math.round((retainedUsers / eligibleUsers) * 100);
  const isStatisticallyLimited = eligibleUsers < MIN_SIGNIFICANT_COHORT_SAMPLE;

  // Never headline "100%" as an expressive metric when only 1..4 users are eligible.
  const displayValue = isStatisticallyLimited
    ? `${retainedUsers}/${eligibleUsers} (${ratePercent}% · amostra reduzida)`
    : `${ratePercent}%`;

  return {
    dayOffset,
    label: `Retenção D${dayOffset}`,
    eligibleUsers,
    retainedUsers,
    sampleSize: eligibleUsers,
    periodObserved,
    ratePercent,
    displayValue,
    isStatisticallyLimited,
    reliabilityStatus: isStatisticallyLimited ? 'limitado' : 'confiavel',
    classification: 'REAL',
    method: `${retainedUsers} de ${eligibleUsers} usuários elegíveis (primeiro acesso <= ${cutoffDateKey}) ativos novamente em ${windowDesc}.`,
    limitation: isStatisticallyLimited
      ? `Amostra insuficiente para leitura estatística expressiva (${eligibleUsers} usuário(s) elegível(is); mínimo recomendado: ${MIN_SIGNIFICANT_COHORT_SAMPLE}).`
      : eligibleUsers < 10
        ? `Amostra estatística em consolidação (${eligibleUsers} usuários elegíveis).`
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
  const userPeriodDates = new Map<string, Set<string>>();
  let earliestDateKey: string | null = null;
  const dauSet = new Set<string>();
  const wauSet = new Set<string>();
  const mauSet = new Set<string>();

  const wauStart = shiftDateKey(referenceDateKey, -6);
  const mauStart = shiftDateKey(referenceDateKey, -29);
  const currentPeriodStart = analyticsOverview.periodStart;
  const currentPeriodEnd = analyticsOverview.periodEnd;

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

    if (
      (!currentPeriodStart || row.dateKey >= currentPeriodStart) &&
      row.dateKey <= currentPeriodEnd
    ) {
      let pSet = userPeriodDates.get(row.ownerUid);
      if (!pSet) {
        pSet = new Set<string>();
        userPeriodDates.set(row.ownerUid, pSet);
      }
      pSet.add(row.dateKey);
    }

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
  const recurringUsersInPeriod = Array.from(userPeriodDates.values()).filter(
    (dates) => dates.size >= 2,
  ).length;

  // Cohort retention (D1 exact day, D7 [D+7..D+8], D30 [D+30..D+32]) with minimum sample guard
  const retentionD1 = computeCohortRetention(
    userAllDates,
    referenceDateKey,
    1,
    0,
    earliestDateKey,
  );
  const retentionD7 = computeCohortRetention(
    userAllDates,
    referenceDateKey,
    7,
    1,
    earliestDateKey,
  );
  const retentionD30 = computeCohortRetention(
    userAllDates,
    referenceDateKey,
    30,
    2,
    earliestDateKey,
  );

  // Per-module retention (users active on >= 2 distinct days in the module within the period)
  const moduleRetention: ModuleRetentionSummary[] = analyticsOverview.modules
    .filter((m) => m.uniqueUsers > 0)
    .map((m) => {
      const displayValue =
        m.uniqueUsers === 0
          ? 'Dados insuficientes'
          : m.uniqueUsers < MIN_SIGNIFICANT_COHORT_SAMPLE
            ? `${m.returningUsersCount}/${m.uniqueUsers} (${m.returnRate}% · amostra reduzida)`
            : `${m.returnRate}%`;
      return {
        moduleId: m.moduleId,
        label: m.label,
        uniqueUsers: m.uniqueUsers,
        returningUsers: m.returningUsersCount,
        returnRatePct: m.uniqueUsers > 0 ? m.returnRate : null,
        reliabilityStatus: m.returnReliability,
        displayValue,
      };
    })
    .sort((a, b) => b.uniqueUsers - a.uniqueUsers || (b.returnRatePct ?? -1) - (a.returnRatePct ?? -1));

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

  // Funnels — NEVER clamp artificially to 100%; expose inconsistencies honestly!
  const opens = analyticsOverview.totalModuleOpens;
  const starts = analyticsOverview.totalStarts;
  const completes = analyticsOverview.totalCompletes;
  const rawStartOverOpen = opens > 0 ? Math.round((starts / opens) * 100) : null;
  const rawCompleteOverStart = starts > 0 ? Math.round((completes / starts) * 100) : null;
  const rawCompleteOverOpen = opens > 0 ? Math.round((completes / opens) * 100) : null;
  const funnelInconsistent = analyticsOverview.hasCompletionInconsistency;

  const primaryStudyFunnel: FunnelStepMetric[] = [
    {
      id: 'active_users',
      label: 'Usuários únicos ativos',
      count: analyticsOverview.activeUsers,
      conversionFromPreviousPct: null,
      conversionFromStartPct: analyticsOverview.activeUsers > 0 ? 100 : null,
      classification: 'REAL',
    },
    {
      id: 'module_opens',
      label: 'Aberturas de módulos (module_opened)',
      count: opens,
      conversionFromPreviousPct: null,
      conversionFromStartPct: opens > 0 ? 100 : null,
      classification: 'REAL',
    },
    {
      id: 'activity_starts',
      label: 'Atividades iniciadas (activity_started)',
      count: starts,
      conversionFromPreviousPct: rawStartOverOpen,
      conversionFromStartPct: rawStartOverOpen,
      classification: starts === 0 && completes > 0 ? 'INCONSISTENTE' : 'REAL',
      hasInconsistency: starts === 0 && completes > 0,
      note:
        starts === 0 && completes > 0
          ? 'Sem inícios registrados para conclusões existentes (eventos legados v1).'
          : undefined,
    },
    {
      id: 'activity_completes',
      label: 'Atividades concluídas (activity_completed)',
      count: completes,
      conversionFromPreviousPct: rawCompleteOverStart,
      conversionFromStartPct: rawCompleteOverOpen,
      classification: funnelInconsistent ? 'INCONSISTENTE' : 'REAL',
      hasInconsistency: funnelInconsistent,
      note: funnelInconsistent
        ? `Razão bruta ${rawCompleteOverStart !== null ? `${rawCompleteOverStart}%` : 'sem denominador'} (${completes} conclusões / ${starts} inícios; ${analyticsOverview.totalUnpairedCompletes} não pareada(s)). Não limitada artificialmente a 100%.`
        : analyticsOverview.pairedCompletionRatePct !== null
          ? `Pareamento v2 validado: ${analyticsOverview.totalPairedCompletes} conclusões pareadas.`
          : undefined,
    },
    {
      id: 'activity_abandons',
      label: 'Atividades abandonadas (activity_abandoned)',
      count: analyticsOverview.totalAbandons,
      conversionFromPreviousPct:
        starts > 0 ? Math.round((analyticsOverview.totalAbandons / starts) * 100) : null,
      conversionFromStartPct:
        opens > 0 ? Math.round((analyticsOverview.totalAbandons / opens) * 100) : null,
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

  const completionKpiClassification: DataClassification =
    analyticsOverview.totalStarts === 0 && analyticsOverview.totalCompletes === 0
      ? 'INDISPONIVEL'
      : analyticsOverview.hasCompletionInconsistency &&
          analyticsOverview.pairedCompletionRatePct === null
        ? 'INCONSISTENTE'
        : 'REAL';

  const completionKpiValueDisplay =
    analyticsOverview.pairedCompletionRatePct !== null
      ? `${analyticsOverview.pairedCompletionRatePct}% (pareado v2)`
      : analyticsOverview.rawCompletionRatePct !== null
        ? analyticsOverview.hasCompletionInconsistency
          ? `${analyticsOverview.rawCompletionRatePct}% (inconsistente)`
          : `${analyticsOverview.rawCompletionRatePct}%`
        : analyticsOverview.totalCompletes > 0
          ? 'Inconsistente (0 inícios)'
          : 'Dados insuficientes';

  const kpis: ExecutiveKpiIndicator[] = [
    {
      id: 'accounts_total',
      label: 'Contas registradas',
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
      label: 'Novos usuários',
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
        method: 'UIDs distintos com pelo menos 1 registro nos últimos 7 dias.',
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
        method: 'UIDs distintos com pelo menos 1 registro nos últimos 30 dias.',
      },
    },
    {
      id: 'recurring_users',
      label: 'Usuários recorrentes',
      valueDisplay: String(recurringUsersInPeriod),
      numericValue: recurringUsersInPeriod,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /analytics_user_daily',
        periodLabel,
        updatedAtIso: nowIso,
        method: 'UIDs distintos ativos em pelo menos 2 dias diferentes dentro do período selecionado.',
      },
    },
    {
      id: 'stickiness',
      label: 'Stickiness (DAU/MAU)',
      valueDisplay: stickinessDauMauPct !== null ? `${stickinessDauMauPct}%` : 'Dados insuficientes',
      numericValue: stickinessDauMauPct,
      deltaPercent: null,
      provenance: {
        classification: stickinessDauMauPct !== null ? 'REAL' : 'INDISPONIVEL',
        source: 'Firestore /analytics_user_daily',
        periodLabel: `Ref. ${referenceDateKey}`,
        updatedAtIso: nowIso,
        method: 'Fórmula (DAU / MAU) × 100.',
        limitation:
          stickinessDauMauPct === null
            ? 'Necessário MAU > 0 para calcular aderência.'
            : mau < MIN_SIGNIFICANT_COHORT_SAMPLE
              ? `Amostra reduzida (MAU = ${mau}; mínimo recomendado: ${MIN_SIGNIFICANT_COHORT_SAMPLE}).`
              : undefined,
      },
    },
    {
      id: 'retention_d1',
      label: 'Retenção D1',
      valueDisplay: retentionD1.displayValue,
      numericValue: retentionD1.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD1.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: retentionD1.periodObserved,
        updatedAtIso: nowIso,
        method: retentionD1.method,
        limitation: retentionD1.limitation,
      },
    },
    {
      id: 'retention_d7',
      label: 'Retenção D7',
      valueDisplay: retentionD7.displayValue,
      numericValue: retentionD7.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD7.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: retentionD7.periodObserved,
        updatedAtIso: nowIso,
        method: retentionD7.method,
        limitation: retentionD7.limitation,
      },
    },
    {
      id: 'retention_d30',
      label: 'Retenção D30',
      valueDisplay: retentionD30.displayValue,
      numericValue: retentionD30.ratePercent,
      deltaPercent: null,
      provenance: {
        classification: retentionD30.classification,
        source: 'Firestore /analytics_user_daily',
        periodLabel: retentionD30.periodObserved,
        updatedAtIso: nowIso,
        method: retentionD30.method,
        limitation: retentionD30.limitation,
      },
    },
    {
      id: 'reactivation',
      label: 'Reativações (14d+ inativo)',
      valueDisplay: reactivatedUsers !== null ? String(reactivatedUsers) : 'Dados insuficientes',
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
      label: 'Taxa real de conclusão',
      valueDisplay: completionKpiValueDisplay,
      numericValue:
        analyticsOverview.pairedCompletionRatePct ?? analyticsOverview.rawCompletionRatePct,
      deltaPercent: null,
      provenance: {
        classification: completionKpiClassification,
        source: 'Firestore /analytics_user_daily',
        periodLabel,
        updatedAtIso: nowIso,
        method:
          analyticsOverview.pairedCompletionRatePct !== null
            ? 'Pareamento v2: (Conclusões pareadas com activity_started / Inícios v2) × 100. Sem corte artificial em 100%.'
            : 'Razão bruta: (Atividades concluídas / Atividades iniciadas) × 100. Sem corte artificial em 100%.',
        limitation: analyticsOverview.hasCompletionInconsistency
          ? `Inconsistência detectada: ${analyticsOverview.totalCompletes} conclusões vs ${analyticsOverview.totalStarts} inícios (${analyticsOverview.totalUnpairedCompletes} conclusão(ões) sem início pareado).`
          : analyticsOverview.legacyComparisonWarning,
      },
    },
    {
      id: 'abandons_period',
      label: 'Abandonos de atividade',
      valueDisplay: String(analyticsOverview.totalAbandons),
      numericValue: analyticsOverview.totalAbandons,
      deltaPercent: null,
      provenance: {
        classification: 'REAL',
        source: 'Firestore /analytics_user_daily (activity_abandoned)',
        periodLabel,
        updatedAtIso: nowIso,
        method: 'Atividades iniciadas encerradas sem conclusão ao trocar de módulo ou encerrar o fluxo.',
      },
    },
    {
      id: 'xp_avg_ranking',
      label: 'XP médio (Ranking Top 100)',
      valueDisplay: averageLeaderboardXp !== null ? `${averageLeaderboardXp.toLocaleString('pt-BR')} XP` : 'Dados insuficientes',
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
    earliestObservedDateKey: earliestDateKey,
    dau,
    wau,
    mau,
    stickinessDauMauPct,
    recurringUsersInPeriod,
    abandonsInPeriod: analyticsOverview.totalAbandons,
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
    moduleRetention,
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

