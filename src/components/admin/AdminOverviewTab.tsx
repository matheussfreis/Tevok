import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  Info,
  Languages,
  Layers,
  Package,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { MANAGED_MODULES } from '../../config/adminModules';
import { ALL_ACHIEVEMENTS } from '../../data/achievementsData';
import { ALL_COLLECTIBLES } from '../../data/collectiblesRegistry';
import { FORMATION_JOURNEYS, ALL_FORMATION_TOPICS } from '../../data/christianFormationData';
import { DAILY_TASK_MODULE_REGISTRY } from '../../engine/dailyGoals';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  getModuleGovernanceState,
  PublicAppConfig,
} from '../../services/adminConfigService';
import { PersistentErrorLogEntry } from '../../services/adminManagementService';
import {
  AnalyticsCustomRange,
  AnalyticsOverviewSummary,
  AnalyticsPeriod,
  DataClassification,
  ExecutiveAnalyticsSnapshot,
} from '../../utils/analyticsAggregation';
import { TechnicalHealthSnapshot } from '../../utils/adminIntelligence';
import { DataReliabilitySummary } from '../../utils/adminDataReliability';
import { FinanceSummarySnapshot } from '../../utils/adminFinance';
import { RoadmapSummarySnapshot } from '../../utils/adminRoadmap';
import { AdminHorizontalBarChart, AdminTrendChart } from './AdminCharts';

interface AdminOverviewTabProps {
  period: AnalyticsPeriod;
  onChangePeriod: (p: AnalyticsPeriod) => void;
  customRange: AnalyticsCustomRange;
  onChangeCustomRange: (r: AnalyticsCustomRange) => void;
  analyticsSummary: AnalyticsOverviewSummary | null;
  executiveSnapshot: ExecutiveAnalyticsSnapshot;
  technicalHealth: TechnicalHealthSnapshot;
  dataReliability?: DataReliabilitySummary | null;
  financeSummary: FinanceSummarySnapshot | null;
  roadmapSummary: RoadmapSummarySnapshot | null;
  analyticsLoading: boolean;
  users: AdminUserDiagnosticRow[];
  leaderboardCount: number;
  appConfig: PublicAppConfig;
  persistentErrors: PersistentErrorLogEntry[];
  auditLogs: AdminAuditLogEntry[];
  lastUpdatedIso: string | null;
  onRefresh: () => void;
  onNavigateTab: (tabId: string) => void;
}

const PERIOD_OPTIONS: Array<{ id: AnalyticsPeriod; label: string }> = [
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
  { id: '90d', label: '90d' },
  { id: '12m', label: '12m' },
  { id: 'all', label: 'Tudo' },
  { id: 'custom', label: 'Custom' },
];

function badgeClass(c: DataClassification): string {
  switch (c) {
    case 'REAL':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800';
    case 'ESTIMADO':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
    case 'SIMULADO':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800';
    case 'INCONSISTENTE':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  period,
  onChangePeriod,
  customRange,
  onChangeCustomRange,
  analyticsSummary,
  executiveSnapshot,
  technicalHealth,
  dataReliability,
  financeSummary,
  roadmapSummary,
  analyticsLoading,
  users,
  leaderboardCount,
  appConfig,
  persistentErrors,
  auditLogs,
  lastUpdatedIso,
  onRefresh,
  onNavigateTab,
}) => {
  const [showProvenance, setShowProvenance] = useState(false);

  const pausedOrMaintenanceModules = MANAGED_MODULES.filter(
    (m) => getModuleGovernanceState(m.id, appConfig) !== 'active',
  ).length;
  const openErrorsCount = persistentErrors.filter((e) => e.status !== 'resolved').length;
  const suspendedCount = users.filter((u) => u.accountStatus === 'suspended').length;

  const topModules = (analyticsSummary?.modules ?? [])
    .slice(0, 6)
    .map((m) => ({
      id: m.moduleId,
      label: m.label,
      value: m.opens,
      secondary: `${m.completes} concl.`,
    }));

  const userDeltaPct =
    analyticsSummary && analyticsSummary.previousActiveUsers > 0
      ? Math.round(
          ((analyticsSummary.activeUsers - analyticsSummary.previousActiveUsers) /
            analyticsSummary.previousActiveUsers) *
            100,
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Header + Period Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
            Visão Executiva da Plataforma
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {executiveSnapshot.periodLabel} · Classificação explícita (REAL / ESTIMADO / SIMULADO / INDISPONÍVEL) · Privacidade LGPD ativa
            {lastUpdatedIso
              ? ` · Atualizado às ${new Date(lastUpdatedIso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePeriod(opt.id)}
                className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  period === opt.id
                    ? 'bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowProvenance((v) => !v)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#C89E3C] cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-[#C89E3C]" />
            <span>{showProvenance ? 'Ocultar fontes' : 'Fontes & método'}</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={analyticsLoading}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#C89E3C] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${analyticsLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Custom Date Range Selector */}
      {period === 'custom' && (
        <div className="rounded-2xl border border-[#C89E3C]/40 bg-white dark:bg-[#0E1D33] p-3.5 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Intervalo personalizado:
          </span>
          <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span>De</span>
            <input
              type="date"
              value={customRange.startDateKey}
              onChange={(e) =>
                onChangeCustomRange({ ...customRange, startDateKey: e.target.value })
              }
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] font-mono text-xs"
            />
          </label>
          <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span>Até</span>
            <input
              type="date"
              value={customRange.endDateKey}
              onChange={(e) =>
                onChangeCustomRange({ ...customRange, endDateKey: e.target.value })
              }
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] font-mono text-xs"
            />
          </label>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('usuarios')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs gap-1">
            <span>Contas &amp; Novos cadastros</span>
            <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${badgeClass('REAL')}`}>
              REAL
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white flex items-baseline gap-2">
            <span>{users.length}</span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              +{executiveSnapshot.newSignupsInPeriod} novos
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {suspendedCount > 0 ? `${suspendedCount} suspensa(s)` : `${leaderboardCount} no Ranking público`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('analytics')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs gap-1">
            <span>DAU / WAU / MAU</span>
            <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${badgeClass('REAL')}`}>
              REAL
            </span>
          </div>
          <div className="mt-2 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {executiveSnapshot.dau} / {executiveSnapshot.wau} / {executiveSnapshot.mau}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {executiveSnapshot.stickinessDauMauPct !== null
              ? `Stickiness DAU/MAU: ${executiveSnapshot.stickinessDauMauPct}%`
              : userDeltaPct !== null
                ? `${userDeltaPct >= 0 ? `+${userDeltaPct}%` : `${userDeltaPct}%`} vs período anterior`
                : `${analyticsSummary?.totalSessions ?? 0} sessões no período`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('analytics')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs gap-1">
            <span>Retenção D1 / D7 / D30</span>
            <span
              className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${badgeClass(
                executiveSnapshot.retentionD1.classification,
              )}`}
            >
              {executiveSnapshot.retentionD1.classification}
            </span>
          </div>
          <div className="mt-2 font-mono text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-white leading-snug">
            {executiveSnapshot.retentionD1.eligibleUsers > 0
              ? `${executiveSnapshot.retentionD1.ratePercent}% (n=${executiveSnapshot.retentionD1.eligibleUsers})`
              : 'Insuf.'}{' '}
            ·{' '}
            {executiveSnapshot.retentionD7.eligibleUsers > 0
              ? `${executiveSnapshot.retentionD7.ratePercent}% (n=${executiveSnapshot.retentionD7.eligibleUsers})`
              : 'Insuf.'}{' '}
            ·{' '}
            {executiveSnapshot.retentionD30.eligibleUsers > 0
              ? `${executiveSnapshot.retentionD30.ratePercent}% (n=${executiveSnapshot.retentionD30.eligibleUsers})`
              : 'Insuf.'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Recorrentes: {executiveSnapshot.recurringUsersInPeriod} · Reativação 14d:{' '}
            {executiveSnapshot.reactivatedUsers !== null
              ? `${executiveSnapshot.reactivatedUsers}`
              : 'Insuf.'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('confiabilidade')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs gap-1">
            <span>Confiabilidade &amp; Erros</span>
            {openErrorsCount > 0 || dataReliability?.overallStatus === 'inconsistente' ? (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <div className="mt-2 font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {dataReliability ? dataReliability.overallLabel : `${openErrorsCount} erro(s)`}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {openErrorsCount} erro(s) · {dataReliability?.inconsistentRecordsCount ?? 0} reg. inconsist. · {pausedOrMaintenanceModules} mód. pausados
          </div>
        </button>
      </div>

      {/* Provenance Panel (On-demand Transparency) */}
      {showProvenance && (
        <div className="rounded-2xl border border-[#C89E3C]/35 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E781E] dark:text-[#DFB858]">
              Matriz de Confiabilidade e Proveniência dos Indicadores ({executiveSnapshot.kpis.length})
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Snapshot {executiveSnapshot.generatedAtIso.slice(0, 16).replace('T', ' ')}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {executiveSnapshot.kpis.map((kpi) => (
              <div
                key={kpi.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 text-[11px] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-slate-900 dark:text-white truncate">{kpi.label}</strong>
                  <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${badgeClass(kpi.provenance.classification)}`}>
                    {kpi.provenance.classification}
                  </span>
                </div>
                <p className="font-mono text-xs font-bold text-[#0C1829] dark:text-[#DFB858]">
                  {kpi.valueDisplay}
                </p>
                <p className="text-slate-500">Fonte: {kpi.provenance.source}</p>
                <p className="text-slate-500">{kpi.provenance.method}</p>
                {kpi.provenance.limitation && (
                  <p className="text-amber-700 dark:text-amber-300">Obs.: {kpi.provenance.limitation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strategic Modules Quick Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('saude_firebase')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-[#C89E3C]" />
              Saúde &amp; Firebase
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {technicalHealth.sessionTelemetry.reads}R/{technicalHealth.sessionTelemetry.writes}W
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Telemetria real de sessão, cotas Spark/Blaze e prontidão Android.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('financeiro')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
            <span className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#C89E3C]" />
              Central Financeira
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {financeSummary
                ? `R$ ${financeSummary.paidCurrentMonthBrl.toFixed(0)}/mês`
                : 'Sob demanda'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Despesas manuais (BRL/USD), orçamento vs realizado e custo/MAU.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('simuladores')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
            <span className="flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-[#C89E3C]" />
              Simuladores &amp; Monetização
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
              ISOLADO
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Crescimento 3/6/12/24m, cenários financeiros e break-even sem alterar produção.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('relatorios_exportacoes')}
          className="text-left rounded-2xl border border-[#C89E3C]/50 bg-[#0C1829] text-white p-4 hover:border-[#DFB858] transition-colors cursor-pointer space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#DFB858]">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4" />
              Pacote ChatGPT (.zip)
            </span>
            <span className="text-[10px] font-mono text-slate-300">24 rel.</span>
          </div>
          <p className="text-[11px] text-slate-300">
            PDF + XLSX auditável + JSON + CSVs + confiabilidade + prompt sincronizados.
          </p>
        </button>
      </div>

      {/* Main Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C89E3C]" />
              Tendência de engajamento diário
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
            >
              Ver Analytics completo →
            </button>
          </div>
          <AdminTrendChart data={analyticsSummary?.dailyTimeline ?? []} />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Módulos mais acessados
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('modulos')}
              className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
            >
              Gerenciar →
            </button>
          </div>
          <AdminHorizontalBarChart
            items={topModules}
            emptyText="Nenhuma abertura registrada no período."
          />
        </div>
      </div>

      {/* Sub-domain Quick Cards + Recent Audit */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#C89E3C]" />
              Traduções &amp; Operação
            </span>
            <span
              className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                appConfig.translationMode === 'active' && appConfig.translationsEnabled
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              {appConfig.translationMode === 'active' && appConfig.translationsEnabled
                ? 'Ativas'
                : appConfig.translationMode === 'paused'
                  ? 'Pausadas'
                  : 'Bloqueadas'}
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Manutenção: <strong>{appConfig.maintenanceMode ? 'ATIVA' : 'Desligada'}</strong> ·
            XP: <strong>{appConfig.platformSettings.xpMultiplierPercent}%</strong>
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('traducoes')}
            className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
          >
            Configurar traduções →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#C89E3C]" />
              Formação &amp; Acervo
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            {DAILY_TASK_MODULE_REGISTRY.length} módulos de Tarefas · {FORMATION_JOURNEYS.length} jornadas /{' '}
            {ALL_FORMATION_TOPICS.length} temas · {ALL_COLLECTIBLES.length} Colecionáveis · {ALL_ACHIEVEMENTS.length} conquistas.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('tarefas_jornadas')}
            className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
          >
            Explorar métricas →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C89E3C]" />
              Roadmap Estratégico
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            {roadmapSummary
              ? `${roadmapSummary.completedCount}/${roadmapSummary.totalTasks} concluídas (${roadmapSummary.completionPercent}%) · ${roadmapSummary.blockedCount} bloqueio(s).`
              : '9 frentes estratégicas (Firebase, Android, LGPD, Monetização e Lançamento).'}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('roadmap')}
            className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
          >
            Abrir roadmap →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Privacidade LGPD Ativa
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Diários privados, anotações pessoais, e-mails e preferência religiosa sensível ficam bloqueados e fora de relatórios.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('logs_auditoria')}
            className="text-xs font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
          >
            Ver auditoria ({auditLogs.length}) →
          </button>
        </div>
      </div>
    </div>
  );
};

