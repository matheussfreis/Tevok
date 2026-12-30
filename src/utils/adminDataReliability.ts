/**
 * TEVOK v0.6.2 — Motor de Confiabilidade de Dados (Seção 4 da Atualização Estratégica)
 *
 * Avalia objetivamente 7 dimensões críticas de qualidade e integridade dos dados
 * exibidos na Central Administrativa, nunca mascarando limitações ou inconsistências:
 * 1. Integridade de eventos (pareamento activity_started -> activity_completed e esquema v1/v2)
 * 2. Consistência de indicadores (detecção de taxas > 100%, conclusões sem início, amostra)
 * 3. Cobertura histórica (dias reais observados para D1, D7, D30 e reativação)
 * 4. Atualização e frescor dos dados (idade do documento mais recente em /analytics_user_daily)
 * 5. Disponibilidade de integrações (App Check, Cloud Functions, Monitoring, Billing)
 * 6. Quantidade de registros inconsistentes (linhas/módulos com completes > starts ou não pareados)
 * 7. Quantidade de indicadores sem amostra suficiente (coortes com amostra < 5 ou 0 elegíveis)
 *
 * Estados padronizados: 'confiavel' | 'limitado' | 'inconsistente' | 'indisponivel'
 */

import {
  type AnalyticsOverviewSummary,
  type AnalyticsUserDailyDoc,
  type ExecutiveAnalyticsSnapshot,
  MIN_SIGNIFICANT_COHORT_SAMPLE,
  type ReliabilityStatus,
} from './analyticsAggregation';

export type ReliabilityDimensionId =
  | 'event_integrity'
  | 'metric_consistency'
  | 'historical_coverage'
  | 'data_freshness'
  | 'integration_availability'
  | 'inconsistent_records'
  | 'insufficient_sample_indicators';

export interface DataReliabilityDimension {
  id: ReliabilityDimensionId;
  title: string;
  status: ReliabilityStatus;
  statusLabel: string;
  metricSummary: string;
  cause: string;
  suggestedFix: string;
  affectedCount?: number;
}

export interface DataReliabilitySummary {
  generatedAtIso: string;
  overallStatus: ReliabilityStatus;
  overallLabel: string;
  overallSummary: string;
  countsByStatus: Record<ReliabilityStatus, number>;
  inconsistentRecordsCount: number;
  inconsistentModulesCount: number;
  insufficientSampleIndicatorsCount: number;
  legacyRowsCount: number;
  v2RowsCount: number;
  latestAnalyticsDateKey: string | null;
  latestAnalyticsAgeHours: number | null;
  dimensions: DataReliabilityDimension[];
}

export const RELIABILITY_STATUS_LABELS: Record<ReliabilityStatus, string> = {
  confiavel: 'Confiável',
  limitado: 'Limitado',
  inconsistente: 'Inconsistente',
  indisponivel: 'Indisponível',
};

export interface DataReliabilityInput {
  rows: readonly AnalyticsUserDailyDoc[];
  analyticsOverview: AnalyticsOverviewSummary;
  executiveSnapshot: ExecutiveAnalyticsSnapshot;
  appCheckConfigured: boolean;
  cloudFunctionsDeployed?: boolean;
  cloudBillingConnected?: boolean;
  cloudMonitoringConnected?: boolean;
  nowIso?: string;
}

function getLatestIsoAndDateKey(rows: readonly AnalyticsUserDailyDoc[]): {
  latestDateKey: string | null;
  latestIso: string | null;
} {
  let latestDateKey: string | null = null;
  let latestIso: string | null = null;
  for (const r of rows) {
    if (r.dateKey && (!latestDateKey || r.dateKey > latestDateKey)) {
      latestDateKey = r.dateKey;
    }
    if (r.updatedAtIso && (!latestIso || r.updatedAtIso > latestIso)) {
      latestIso = r.updatedAtIso;
    }
  }
  return { latestDateKey, latestIso };
}

export function evaluateDataReliability(input: DataReliabilityInput): DataReliabilitySummary {
  const nowIso = input.nowIso ?? new Date().toISOString();
  const nowMs = Date.parse(nowIso) || Date.now();
  const { rows, analyticsOverview, executiveSnapshot } = input;
  const { latestDateKey, latestIso } = getLatestIsoAndDateKey(rows);

  const latestAnalyticsAgeHours = latestIso
    ? Math.max(0, Math.round(((nowMs - Date.parse(latestIso)) / 3_600_000) * 10) / 10)
    : null;

  // 1. Event integrity (pairing & schema v1 vs v2)
  let eventIntegrityStatus: ReliabilityStatus;
  let eventIntegrityCause: string;
  let eventIntegrityFix: string;

  if (rows.length === 0) {
    eventIntegrityStatus = 'indisponivel';
    eventIntegrityCause = 'Nenhum documento encontrado em /analytics_user_daily para o escopo carregado.';
    eventIntegrityFix = 'Navegar por módulos com conta autenticada para gerar os primeiros registros v2.';
  } else if (analyticsOverview.hasCompletionInconsistency && analyticsOverview.v2RowsCount === 0) {
    eventIntegrityStatus = 'inconsistente';
    eventIntegrityCause = `Histórico contém ${analyticsOverview.legacyRowsCount} registro(s) legado(s) v1 com ${analyticsOverview.totalCompletes} conclusões vs ${analyticsOverview.totalStarts} inícios (${analyticsOverview.totalUnpairedCompletes} não pareada(s)).`;
    eventIntegrityFix = 'Manter registros legados preservados sem mutação; aguardar novos registros v2 (v0.6.2+) com pareamento activity_started → activity_completed e filtrar períodos pós-v0.6.2.';
  } else if (analyticsOverview.hasCompletionInconsistency) {
    eventIntegrityStatus = 'inconsistente';
    eventIntegrityCause = `Existem ${analyticsOverview.totalUnpairedCompletes} conclusão(ões) sem activity_started pareado (${analyticsOverview.legacyRowsCount} v1 / ${analyticsOverview.v2RowsCount} v2).`;
    eventIntegrityFix = 'Auditar módulos sinalizados na tabela de Analytics e separar período legado v1 do período padronizado v2.';
  } else if (analyticsOverview.hasLegacyData) {
    eventIntegrityStatus = 'limitado';
    eventIntegrityCause = `Período mistura ${analyticsOverview.legacyRowsCount} registro(s) legado(s) v1 com ${analyticsOverview.v2RowsCount} registro(s) v2.`;
    eventIntegrityFix = 'Comparar períodos exclusivamente v2 para análises de tendência de taxa de conclusão.';
  } else {
    eventIntegrityStatus = 'confiavel';
    eventIntegrityCause = `Todos os ${analyticsOverview.v2RowsCount} registro(s) seguem o esquema canônico v2 com pareamento validado.`;
    eventIntegrityFix = 'Nenhuma correção pendente; manter testes unitários de telemetria a cada nova funcionalidade.';
  }

  // 2. Metric consistency (unclamped rates, funnel integrity)
  const inconsistentFunnelSteps = executiveSnapshot.primaryStudyFunnel.filter(
    (s) => s.hasInconsistency,
  ).length;
  let metricConsistencyStatus: ReliabilityStatus;
  let metricConsistencyCause: string;
  let metricConsistencyFix: string;

  if (analyticsOverview.totalModuleOpens === 0 && analyticsOverview.totalCompletes === 0) {
    metricConsistencyStatus = 'indisponivel';
    metricConsistencyCause = 'Sem eventos de uso no período para validar consistência entre funil e taxas.';
    metricConsistencyFix = 'Selecionar um período com atividade registrada ou aguardar uso real.';
  } else if (analyticsOverview.hasCompletionInconsistency || inconsistentFunnelSteps > 0) {
    metricConsistencyStatus = 'inconsistente';
    metricConsistencyCause = `${analyticsOverview.inconsistentModulesCount} módulo(s) apresentam conclusões > inícios ou sem pareamento (razão bruta ${analyticsOverview.rawCompletionRatePct !== null ? `${analyticsOverview.rawCompletionRatePct}%` : 'sem denominador'} — não cortada em 100%).`;
    metricConsistencyFix = 'Usar a taxa pareada v2 quando disponível e não comparar diretamente o período legado v1 com novos períodos v2.';
  } else {
    metricConsistencyStatus = 'confiavel';
    metricConsistencyCause = 'Funil, taxa de conclusão e métricas de sessões estão matematicamente consistentes sem anomalias.';
    metricConsistencyFix = 'Manter bloqueio de clamping artificial (sem Math.min(100, ...)) em futuras revisões.';
  }

  // 3. Historical coverage (D1, D7, D30, reactivation windows)
  const spanDays = executiveSnapshot.historySpanDays;
  let historicalStatus: ReliabilityStatus;
  let historicalCause: string;
  let historicalFix: string;

  if (spanDays === 0) {
    historicalStatus = 'indisponivel';
    historicalCause = '0 dias de histórico observado em /analytics_user_daily.';
    historicalFix = 'Acumular uso contínuo com contas reais para formar série temporal.';
  } else if (spanDays < 30) {
    historicalStatus = 'limitado';
    historicalCause = `Histórico observado cobre apenas ${spanDays} dia(s) (${executiveSnapshot.earliestObservedDateKey ?? '—'} até ${executiveSnapshot.periodEnd}); insuficiente para D30 completo${spanDays < 15 ? ' e janela de reativação 14d+' : ''}.`;
    historicalFix = 'Aguardar acúmulo natural de >= 30 dias de operação contínua sem fabricar histórico retroativo.';
  } else {
    historicalStatus = 'confiavel';
    historicalCause = `Série histórica cobre ${spanDays} dias contínuos (suficiente para D1, D7, D30 e reativação).`;
    historicalFix = 'Preservar política de retenção sem apagar snapshots antigos.';
  }

  // 4. Data freshness
  let freshnessStatus: ReliabilityStatus;
  let freshnessCause: string;
  let freshnessFix: string;

  if (latestAnalyticsAgeHours === null) {
    freshnessStatus = 'indisponivel';
    freshnessCause = 'Não há carimbo updatedAtIso recente nos registros de analytics.';
    freshnessFix = 'Confirmar se a captura de analytics está ativada em Configurações da Plataforma.';
  } else if (latestAnalyticsAgeHours <= 24) {
    freshnessStatus = 'confiavel';
    freshnessCause = `Último registro atualizado há ${latestAnalyticsAgeHours}h (data-chave ${latestDateKey}).`;
    freshnessFix = 'Atualização em dia; usar botão Atualizar Dados quando precisar forçar leitura sem cache de 5 min.';
  } else if (latestAnalyticsAgeHours <= 72) {
    freshnessStatus = 'limitado';
    freshnessCause = `Último evento gravado há ${latestAnalyticsAgeHours}h (data-chave ${latestDateKey}).`;
    freshnessFix = 'Verificar se houve baixo tráfego recente ou bloqueio de escrita nas regras do Firestore.';
  } else {
    freshnessStatus = 'inconsistente';
    freshnessCause = `Telemetria sem atualização há ${latestAnalyticsAgeHours}h (última data ${latestDateKey}).`;
    freshnessFix = 'Auditar captura no cliente, flag analyticsCaptureEnabled e erros de permissão em /admin_error_logs.';
  }

  // 5. External & platform integrations availability
  const activeOptionalIntegrations = [
    input.appCheckConfigured,
    Boolean(input.cloudFunctionsDeployed),
    Boolean(input.cloudMonitoringConnected),
    Boolean(input.cloudBillingConnected),
  ].filter(Boolean).length;

  const missingIntegrations: string[] = [];
  if (!input.appCheckConfigured) missingIntegrations.push('App Check Web (reCAPTCHA v3)');
  if (!input.cloudFunctionsDeployed) missingIntegrations.push('Cloud Functions v2 (agregação server-side)');
  if (!input.cloudMonitoringConnected) missingIntegrations.push('Cloud Monitoring');
  if (!input.cloudBillingConnected) missingIntegrations.push('Cloud Billing API');

  const integrationStatus: ReliabilityStatus =
    activeOptionalIntegrations === 4 ? 'confiavel' : 'limitado';
  const integrationCause =
    missingIntegrations.length === 0
      ? 'Todas as integrações opcionais de segurança, observabilidade e faturamento estão conectadas.'
      : `Operação no plano gratuito (Spark) com ${missingIntegrations.length} integração(ões) não ativa(s): ${missingIntegrations.join(', ')}.`;
  const integrationFix = !input.appCheckConfigured
    ? 'Prioridade P0 gratuita: configurar VITE_FIREBASE_APPCHECK_SITE_KEY (reCAPTCHA v3). Manter Cloud Functions/Billing adiados até haver demanda real.'
    : 'Manter serviços pagos adiados enquanto a base estiver no estágio inicial; usar entradas manuais auditáveis para custos.';

  // 6. Count of inconsistent records
  const inconsistentRecordsCount = analyticsOverview.inconsistentRecordsCount;
  const inconsistentStatus: ReliabilityStatus =
    rows.length === 0
      ? 'indisponivel'
      : inconsistentRecordsCount > 0
        ? 'inconsistente'
        : 'confiavel';
  const inconsistentCause =
    rows.length === 0
      ? 'Sem registros carregados para verificação.'
      : inconsistentRecordsCount > 0
        ? `${inconsistentRecordsCount} registro(s) diário(s) em ${analyticsOverview.inconsistentModulesCount} módulo(s) possuem conclusões excedendo inícios ou sem pareamento v2.`
        : '0 registros inconsistentes detectados no período analisado.';
  const inconsistentFix =
    inconsistentRecordsCount > 0
      ? 'Não reescrever histórico legado; inspecionar apenas métricas v2 para decisões de funil e monitorar se novos registros pós-v0.6.2 zeram inconsistências.'
      : 'Manter validação automática de pareamento no analyticsService.';

  // 7. Count of indicators without sufficient sample
  const insufficientIndicators: string[] = [];
  if (executiveSnapshot.retentionD1.eligibleUsers < MIN_SIGNIFICANT_COHORT_SAMPLE) {
    insufficientIndicators.push(
      `Retenção D1 (${executiveSnapshot.retentionD1.eligibleUsers} elegível(is))`,
    );
  }
  if (executiveSnapshot.retentionD7.eligibleUsers < MIN_SIGNIFICANT_COHORT_SAMPLE) {
    insufficientIndicators.push(
      `Retenção D7 (${executiveSnapshot.retentionD7.eligibleUsers} elegível(is))`,
    );
  }
  if (executiveSnapshot.retentionD30.eligibleUsers < MIN_SIGNIFICANT_COHORT_SAMPLE) {
    insufficientIndicators.push(
      `Retenção D30 (${executiveSnapshot.retentionD30.eligibleUsers} elegível(is))`,
    );
  }
  if (executiveSnapshot.mau < MIN_SIGNIFICANT_COHORT_SAMPLE) {
    insufficientIndicators.push(`Stickiness DAU/MAU (MAU=${executiveSnapshot.mau})`);
  }
  if (executiveSnapshot.reactivatedUsers === null) {
    insufficientIndicators.push('Reativações 14d+ (histórico < 15d)');
  }
  if (executiveSnapshot.leaderboardSampleCount < MIN_SIGNIFICANT_COHORT_SAMPLE) {
    insufficientIndicators.push(
      `XP médio ranking (${executiveSnapshot.leaderboardSampleCount} participante(s))`,
    );
  }

  const insufficientSampleCount = insufficientIndicators.length;
  const sampleStatus: ReliabilityStatus =
    insufficientSampleCount === 0
      ? 'confiavel'
      : rows.length === 0
        ? 'indisponivel'
        : 'limitado';
  const sampleCause =
    insufficientSampleCount === 0
      ? `Todos os indicadores principais atingiram amostra mínima recomendada (>= ${MIN_SIGNIFICANT_COHORT_SAMPLE} usuários elegíveis).`
      : `${insufficientSampleCount} indicador(es) abaixo da amostra mínima recomendada (${MIN_SIGNIFICANT_COHORT_SAMPLE}): ${insufficientIndicators.join('; ')}.`;
  const sampleFix =
    insufficientSampleCount > 0
      ? 'Interpretar percentuais como leitura preliminar com tamanho de amostra explícito até ampliar a base de testes reais.'
      : 'Amostra estatística saudável para comparações entre períodos.';

  const dimensions: DataReliabilityDimension[] = [
    {
      id: 'event_integrity',
      title: '1. Integridade de eventos',
      status: eventIntegrityStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[eventIntegrityStatus],
      metricSummary: `v2: ${analyticsOverview.v2RowsCount} · legado v1: ${analyticsOverview.legacyRowsCount} · pareados: ${analyticsOverview.totalPairedCompletes}`,
      cause: eventIntegrityCause,
      suggestedFix: eventIntegrityFix,
      affectedCount: analyticsOverview.totalUnpairedCompletes,
    },
    {
      id: 'metric_consistency',
      title: '2. Consistência de indicadores',
      status: metricConsistencyStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[metricConsistencyStatus],
      metricSummary: `Inícios: ${analyticsOverview.totalStarts} · Conclusões: ${analyticsOverview.totalCompletes} · Taxa bruta: ${analyticsOverview.rawCompletionRatePct !== null ? `${analyticsOverview.rawCompletionRatePct}%` : '—'}`,
      cause: metricConsistencyCause,
      suggestedFix: metricConsistencyFix,
      affectedCount: analyticsOverview.inconsistentModulesCount,
    },
    {
      id: 'historical_coverage',
      title: '3. Cobertura histórica',
      status: historicalStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[historicalStatus],
      metricSummary: `${spanDays} dia(s) observado(s) (meta >= 30d)`,
      cause: historicalCause,
      suggestedFix: historicalFix,
      affectedCount: Math.max(0, 30 - spanDays),
    },
    {
      id: 'data_freshness',
      title: '4. Atualização dos dados',
      status: freshnessStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[freshnessStatus],
      metricSummary:
        latestAnalyticsAgeHours !== null
          ? `Último registro há ${latestAnalyticsAgeHours}h (${latestDateKey})`
          : 'Sem timestamp recente',
      cause: freshnessCause,
      suggestedFix: freshnessFix,
    },
    {
      id: 'integration_availability',
      title: '5. Disponibilidade de integrações',
      status: integrationStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[integrationStatus],
      metricSummary: `${activeOptionalIntegrations}/4 integrações opcionais ativas`,
      cause: integrationCause,
      suggestedFix: integrationFix,
      affectedCount: missingIntegrations.length,
    },
    {
      id: 'inconsistent_records',
      title: '6. Registros inconsistentes',
      status: inconsistentStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[inconsistentStatus],
      metricSummary: `${inconsistentRecordsCount} registro(s) / ${analyticsOverview.inconsistentModulesCount} módulo(s)`,
      cause: inconsistentCause,
      suggestedFix: inconsistentFix,
      affectedCount: inconsistentRecordsCount,
    },
    {
      id: 'insufficient_sample_indicators',
      title: '7. Indicadores sem amostra suficiente',
      status: sampleStatus,
      statusLabel: RELIABILITY_STATUS_LABELS[sampleStatus],
      metricSummary: `${insufficientSampleCount} indicador(es) abaixo de n=${MIN_SIGNIFICANT_COHORT_SAMPLE}`,
      cause: sampleCause,
      suggestedFix: sampleFix,
      affectedCount: insufficientSampleCount,
    },
  ];

  const countsByStatus: Record<ReliabilityStatus, number> = {
    confiavel: 0,
    limitado: 0,
    inconsistente: 0,
    indisponivel: 0,
  };
  for (const d of dimensions) {
    countsByStatus[d.status] += 1;
  }

  let overallStatus: ReliabilityStatus = 'confiavel';
  if (countsByStatus.inconsistente > 0) {
    overallStatus = 'inconsistente';
  } else if (countsByStatus.indisponivel >= 3) {
    overallStatus = 'indisponivel';
  } else if (countsByStatus.limitado > 0 || countsByStatus.indisponivel > 0) {
    overallStatus = 'limitado';
  }

  const overallSummary =
    overallStatus === 'confiavel'
      ? 'Base analítica íntegra, atualizada e com amostra suficiente nas 7 dimensões avaliadas.'
      : overallStatus === 'inconsistente'
        ? `${countsByStatus.inconsistente} dimensão(ões) apresentam inconsistências reais (ex.: registros legados v1 com conclusões > inícios). Os valores foram preservados sem maquiagem.`
        : overallStatus === 'indisponivel'
          ? 'Volume de telemetria insuficiente para consolidar a maioria das dimensões.'
          : `${countsByStatus.limitado} dimensão(ões) operam com limitações de amostra, cobertura histórica ou integrações adiadas por orçamento zero.`;

  return {
    generatedAtIso: nowIso,
    overallStatus,
    overallLabel: RELIABILITY_STATUS_LABELS[overallStatus],
    overallSummary,
    countsByStatus,
    inconsistentRecordsCount,
    inconsistentModulesCount: analyticsOverview.inconsistentModulesCount,
    insufficientSampleIndicatorsCount: insufficientSampleCount,
    legacyRowsCount: analyticsOverview.legacyRowsCount,
    v2RowsCount: analyticsOverview.v2RowsCount,
    latestAnalyticsDateKey: latestDateKey,
    latestAnalyticsAgeHours,
    dimensions,
  };
}
