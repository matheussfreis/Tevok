import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  Award,
  BarChart3,
  Download,
  RefreshCw,
  Search,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  AnalyticsCustomRange,
  AnalyticsOverviewSummary,
  AnalyticsPeriod,
  AnalyticsSortKey,
  DataClassification,
  ExecutiveAnalyticsSnapshot,
} from '../../utils/analyticsAggregation';
import {
  AdminCategoryBreakdownChart,
  AdminFunnelChart,
  AdminHorizontalBarChart,
  AdminTrendChart,
} from './AdminCharts';

interface AdminAnalyticsFullTabProps {
  period: AnalyticsPeriod;
  onChangePeriod: (p: AnalyticsPeriod) => void;
  customRange: AnalyticsCustomRange;
  onChangeCustomRange: (r: AnalyticsCustomRange) => void;
  summary: AnalyticsOverviewSummary | null;
  executiveSnapshot: ExecutiveAnalyticsSnapshot;
  loading: boolean;
  onRefresh: () => void;
  onOpenExports: () => void;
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

function badgeStyle(c: DataClassification): string {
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

export const AdminAnalyticsFullTab: React.FC<AdminAnalyticsFullTabProps> = ({
  period,
  onChangePeriod,
  customRange,
  onChangeCustomRange,
  summary,
  executiveSnapshot,
  loading,
  onRefresh,
  onOpenExports,
}) => {
  const [sortKey, setSortKey] = useState<AnalyticsSortKey>('opens');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(['Todas']);
    for (const m of summary?.modules ?? []) set.add(m.category);
    return Array.from(set);
  }, [summary]);

  const sortedModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...(summary?.modules ?? [])]
      .filter((m) => {
        if (categoryFilter !== 'Todas' && m.category !== categoryFilter) return false;
        if (!q) return true;
        return m.label.toLowerCase().includes(q) || m.moduleId.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const diff = b[sortKey] - a[sortKey];
        return diff !== 0 ? diff : b.opens - a.opens;
      });
  }, [summary, sortKey, categoryFilter, query]);

  const topBars = sortedModules.slice(0, 8).map((m) => ({
    id: m.moduleId,
    label: m.label,
    value: m.opens,
    secondary: `${m.completionRate}% concl.`,
  }));

  const rankBars = executiveSnapshot.rankDistribution.map((r) => ({
    id: r.category,
    label: r.category,
    value: r.count,
    secondary: `${r.sharePct}%`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#C89E3C]" />
            Analytics Completo &amp; Retenção
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {executiveSnapshot.periodLabel} · DAU/WAU/MAU, coortes D1/D7/D30, reativação, funis e módulos (zero dados fabricados)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePeriod(opt.id)}
                className={`px-2 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  period === opt.id
                    ? 'bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={onOpenExports}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar / ChatGPT</span>
          </button>
        </div>
      </div>

      {period === 'custom' && (
        <div className="rounded-2xl border border-[#C89E3C]/40 bg-white dark:bg-[#0E1D33] p-3.5 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">Período personalizado:</span>
          <input
            type="date"
            value={customRange.startDateKey}
            onChange={(e) => onChangeCustomRange({ ...customRange, startDateKey: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] font-mono text-xs"
          />
          <span className="text-slate-400">até</span>
          <input
            type="date"
            value={customRange.endDateKey}
            onChange={(e) => onChangeCustomRange({ ...customRange, endDateKey: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] font-mono text-xs"
          />
        </div>
      )}

      {/* Legacy v1 / Inconsistency Warning Banners */}
      {summary?.legacyComparisonWarning && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Histórico legado v1 preservado sem mutação</strong>
            <p className="mt-0.5">{summary.legacyComparisonWarning}</p>
          </div>
        </div>
      )}

      {summary?.hasCompletionInconsistency && (
        <div className="rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 p-3.5 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">
              Inconsistência real detectada na relação Inícios × Conclusões (sem corte artificial em 100%)
            </strong>
            <p className="mt-0.5">
              Foram observados {summary.totalStarts} início(s) e {summary.totalCompletes} conclusão(ões) no período
              ({summary.totalPairedCompletes} pareada(s) v2 · {summary.totalUnpairedCompletes} sem início pareado · razão bruta{' '}
              {summary.rawCompletionRatePct !== null ? `${summary.rawCompletionRatePct}%` : 'sem denominador'}).
              {summary.pairedCompletionRatePct !== null
                ? ` Taxa pareada v2 válida: ${summary.pairedCompletionRatePct}%.`
                : ' Novos registros pós-v0.6.2 passam a exigir pareamento determinístico por activityId.'}
            </p>
          </div>
        </div>
      )}

      {/* Separated Telemetry Volume Strip (Events vs Users vs Real Sessions vs Starts/Completes/Abandons) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Eventos totais</span>
          <strong className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
            {summary?.totalEventsRegistered ?? 0}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Usuários únicos</span>
          <strong className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
            {summary?.activeUsers ?? 0}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Sessões reais (v2)</span>
          <strong className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
            {summary?.realSessionsStarted ?? 0}
          </strong>
          <span className="text-[9px] text-slate-400 block">Abert. mód.: {summary?.totalModuleOpens ?? 0}</span>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Inícios</span>
          <strong className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
            {summary?.totalStarts ?? 0}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Conclusões</span>
          <strong className="font-mono text-sm tabular-nums text-emerald-600 dark:text-emerald-400">
            {summary?.totalCompletes ?? 0}
          </strong>
          <span className="text-[9px] text-slate-400 block">
            Par.: {summary?.totalPairedCompletes ?? 0} · S/ par: {summary?.totalUnpairedCompletes ?? 0}
          </span>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Abandonos</span>
          <strong className="font-mono text-sm tabular-nums text-amber-600 dark:text-amber-400">
            {summary?.totalAbandons ?? 0}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Recorrentes (2+d)</span>
          <strong className="font-mono text-sm tabular-nums text-[#9E781E] dark:text-[#DFB858]">
            {executiveSnapshot.recurringUsersInPeriod}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[10px] text-slate-500 block">Docs v2 / v1</span>
          <strong className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
            {summary?.v2RowsCount ?? 0} / {summary?.legacyRowsCount ?? 0}
          </strong>
        </div>
      </div>

      {/* Executive Cohort & Engagement KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-slate-500">DAU / WAU / MAU</span>
            <span className={`px-1 py-0.5 rounded border text-[9px] font-bold ${badgeStyle('REAL')}`}>REAL</span>
          </div>
          <strong className="font-mono text-base sm:text-lg tabular-nums mt-1.5 block">
            {executiveSnapshot.dau}/{executiveSnapshot.wau}/{executiveSnapshot.mau}
          </strong>
          <span className="text-[10px] text-slate-400">
            Stickiness: {executiveSnapshot.stickinessDauMauPct !== null ? `${executiveSnapshot.stickinessDauMauPct}%` : 'INDISP.'}
          </span>
        </div>

        {([executiveSnapshot.retentionD1, executiveSnapshot.retentionD7, executiveSnapshot.retentionD30]).map(
          (ret) => (
            <div
              key={ret.label}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-slate-500">{ret.label}</span>
                <span className={`px-1 py-0.5 rounded border text-[9px] font-bold ${badgeStyle(ret.classification)}`}>
                  {ret.classification === 'INDISPONIVEL' ? 'INDISP.' : ret.classification}
                </span>
              </div>
              <strong className="font-mono text-sm sm:text-base tabular-nums mt-1.5 block leading-snug">
                {ret.displayValue}
              </strong>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {ret.eligibleUsers > 0
                  ? `Amostra: ${ret.retainedUsers}/${ret.eligibleUsers} elegíveis · ${ret.periodObserved}`
                  : `Dados insuficientes · ${ret.periodObserved}`}
              </span>
            </div>
          ),
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-slate-500">Reativação (14d)</span>
            <span className={`px-1 py-0.5 rounded border text-[9px] font-bold ${badgeStyle(executiveSnapshot.reactivationClassification)}`}>
              {executiveSnapshot.reactivationClassification === 'INDISPONIVEL' ? 'INDISP.' : 'REAL'}
            </span>
          </div>
          <strong className="font-mono text-lg tabular-nums mt-1.5 block">
            {executiveSnapshot.reactivatedUsers !== null ? executiveSnapshot.reactivatedUsers : 'Dados insuficientes'}
          </strong>
          <span className="text-[10px] text-slate-400">
            Histórico: {executiveSnapshot.historySpanDays} dia(s)
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-slate-500">Taxa conclusão</span>
            <span
              className={`px-1 py-0.5 rounded border text-[9px] font-bold ${badgeStyle(
                summary?.hasCompletionInconsistency ? 'INCONSISTENTE' : 'REAL',
              )}`}
            >
              {summary?.hasCompletionInconsistency ? 'INCONSIST.' : 'REAL'}
            </span>
          </div>
          <strong className="font-mono text-lg tabular-nums mt-1.5 block text-[#9E781E] dark:text-[#DFB858]">
            {summary?.pairedCompletionRatePct !== null && summary?.pairedCompletionRatePct !== undefined
              ? `${summary.pairedCompletionRatePct}% (v2)`
              : summary?.rawCompletionRatePct !== null && summary?.rawCompletionRatePct !== undefined
                ? `${summary.rawCompletionRatePct}%`
                : 'Dados insuficientes'}
          </strong>
          <span className="text-[10px] text-slate-400">
            Retorno: {summary?.overallReturnRate ?? 0}% ({executiveSnapshot.recurringUsersInPeriod} recorrentes)
          </span>
        </div>
      </div>

      {/* Pedagogical Spotlight Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[11px] text-slate-500 block">Formação Cristã</span>
          <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
            {executiveSnapshot.christianFormationOpens} abert. · {executiveSnapshot.christianFormationCompletes} concl.
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[11px] text-slate-500 block">Tarefas Diárias</span>
          <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
            {executiveSnapshot.dailyTasksOpens} abert. · {executiveSnapshot.dailyTasksCompletes} concl.
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[11px] text-slate-500 block">Quizzes &amp; Escolas</span>
          <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
            {executiveSnapshot.quizzesCompletes} quizzes · {executiveSnapshot.schoolsCompletes} aulas
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3">
          <span className="text-[11px] text-slate-500 block">Colecionáveis</span>
          <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
            {executiveSnapshot.collectiblesOpens} acessos
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3 col-span-2 sm:col-span-1">
          <span className="text-[11px] text-slate-500 block">XP Médio (Ranking)</span>
          <strong className="font-mono tabular-nums text-[#9E781E] dark:text-[#DFB858]">
            {executiveSnapshot.averageLeaderboardXp !== null
              ? `${executiveSnapshot.averageLeaderboardXp.toLocaleString('pt-BR')} XP`
              : 'INDISPONÍVEL'}
          </strong>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#C89E3C]" />
            Linha temporal diária
          </h3>
          <AdminTrendChart data={summary?.dailyTimeline ?? []} />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Funil de execução (Abertura → Conclusão)
          </h3>
          <AdminFunnelChart
            opens={summary?.totalSessions ?? 0}
            starts={summary?.totalStarts ?? 0}
            completes={summary?.totalCompletes ?? 0}
            abandons={summary?.totalAbandons ?? 0}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Top módulos por volume de acessos
          </h3>
          <AdminHorizontalBarChart items={topBars} />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-[#C89E3C]" />
            Distribuição por categoria pedagógica &amp; Ranks
          </h3>
          <AdminCategoryBreakdownChart categories={summary?.categoryDistribution ?? []} />
          {rankBars.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-semibold text-slate-500 mb-2">
                Distribuição de Ranks no Ranking Público ({executiveSnapshot.leaderboardSampleCount} perfis)
              </p>
              <AdminHorizontalBarChart items={rankBars} />
            </div>
          )}
        </div>
      </div>

      {/* Filters & Module Breakdown */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar módulo..."
                className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1424] text-xs"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1424] text-xs"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Categoria: {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <ArrowDownUp className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as AnalyticsSortKey)}
              className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1424] text-xs font-medium"
            >
              <option value="opens">Ordenar: Aberturas</option>
              <option value="uniqueUsers">Ordenar: Usuários únicos</option>
              <option value="starts">Ordenar: Inícios</option>
              <option value="completes">Ordenar: Conclusões</option>
              <option value="completionRate">Ordenar: Taxa conclusão</option>
              <option value="returnRate">Ordenar: Taxa retorno</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-[#0A1424] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Módulo</th>
                <th className="py-2.5 px-3 font-semibold">Categoria</th>
                <th className="py-2.5 px-3 font-semibold text-right">Aberturas</th>
                <th className="py-2.5 px-3 font-semibold text-right">Usuários</th>
                <th className="py-2.5 px-3 font-semibold text-right">Inícios</th>
                <th className="py-2.5 px-3 font-semibold text-right">Conclusões</th>
                <th className="py-2.5 px-3 font-semibold text-right">Abandonos</th>
                <th className="py-2.5 px-3 font-semibold text-right">Conclusão %</th>
                <th className="py-2.5 px-3 font-semibold text-right">Retorno %</th>
                <th className="py-2.5 px-4 font-semibold text-right">Tendência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {sortedModules.map((m) => (
                <tr key={m.moduleId} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>{m.label}</span>
                      {m.hasCompletionInconsistency && (
                        <span
                          title={m.inconsistencyReason}
                          className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
                        >
                          INCONSIST.
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{m.category}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.opens}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.uniqueUsers}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.starts}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {m.completes}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                    {m.abandons}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {m.rawCompletionRatePct !== null ? `${m.rawCompletionRatePct}%` : m.completes > 0 ? 'S/ início' : '—'}
                    {m.pairedCompletionRatePct !== null && (
                      <span className="block text-[9px] text-slate-400">v2: {m.pairedCompletionRatePct}%</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.returnRate}%</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {m.opensDeltaPercent === null
                      ? '—'
                      : `${m.opensDeltaPercent >= 0 ? `+${m.opensDeltaPercent}%` : `${m.opensDeltaPercent}%`}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {sortedModules.map((m) => (
            <div key={m.moduleId} className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <strong className="text-slate-900 dark:text-white">{m.label}</strong>
                  {m.hasCompletionInconsistency && (
                    <span className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
                      INCONSIST.
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">{m.category}</span>
              </div>
              <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
                <div>Abert.: {m.opens}</div>
                <div>Usuár.: {m.uniqueUsers}</div>
                <div>Iníc./Concl.: {m.starts}/{m.completes}</div>
                <div>Aband.: {m.abandons}</div>
                <div>
                  Taxa: {m.rawCompletionRatePct !== null ? `${m.rawCompletionRatePct}%` : m.completes > 0 ? 'S/ início' : '—'}
                </div>
                <div>Retorno: {m.returnRate}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Module Retention Breakdown (with explicit sample size guard) */}
      {executiveSnapshot.moduleRetention.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Retenção por Módulo (Usuários Recorrentes em 2+ dias · Amostra explícita)
            </h3>
            <span className="text-[11px] text-slate-500">
              Amostra mínima recomendada: 5 usuários únicos por módulo
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {executiveSnapshot.moduleRetention.slice(0, 9).map((mr) => (
              <div
                key={mr.moduleId}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0A1424] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <strong className="text-slate-900 dark:text-white block truncate">{mr.label}</strong>
                  <span className="text-[10px] text-slate-500">
                    {mr.returningUsers}/{mr.uniqueUsers} recorrentes
                  </span>
                </div>
                <span className="font-mono text-[11px] font-bold text-slate-800 dark:text-slate-200 shrink-0">
                  {mr.displayValue}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
