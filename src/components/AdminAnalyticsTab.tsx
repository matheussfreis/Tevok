import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Layers,
  Loader2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { fetchAdminAnalyticsRows } from '../services/analyticsService';
import {
  aggregateAnalyticsByPeriod,
  sortAggregatedModules,
  type AggregatedModuleMetrics,
  type AnalyticsPeriod,
  type AnalyticsSortKey,
  type AnalyticsUserDailyDoc,
} from '../utils/analyticsAggregation';

const PERIOD_OPTIONS: Array<{ id: AnalyticsPeriod; label: string }> = [
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '90d', label: '90 dias' },
  { id: 'all', label: 'Todo o período' },
];

const SORT_OPTIONS: Array<{ id: AnalyticsSortKey; label: string }> = [
  { id: 'opens', label: 'Acessos' },
  { id: 'uniqueUsers', label: 'Usuários únicos' },
  { id: 'starts', label: 'Inícios' },
  { id: 'completes', label: 'Conclusões' },
  { id: 'completionRate', label: 'Taxa de conclusão' },
  { id: 'returnRate', label: 'Retorno' },
];

export const AdminAnalyticsTab: React.FC = () => {
  const todayStr = useLocalDateKey();
  const [rows, setRows] = useState<AnalyticsUserDailyDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [period, setPeriod] = useState<AnalyticsPeriod>('30d');
  const [sortBy, setSortBy] = useState<AnalyticsSortKey>('opens');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminAnalyticsRows(180, forceRefresh);
      setRows(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados agregados de analytics.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(false);
  }, [loadAnalytics]);

  const summary = useMemo(
    () => aggregateAnalyticsByPeriod(rows, period, todayStr),
    [rows, period, todayStr],
  );

  const rankedModules = useMemo(
    () => sortAggregatedModules(summary.modules, sortBy, 'desc'),
    [summary.modules, sortBy],
  );

  const maxOpens = useMemo(
    () => Math.max(1, ...rankedModules.map((m) => m.opens)),
    [rankedModules],
  );

  const selectedModule: AggregatedModuleMetrics | null = useMemo(() => {
    if (!selectedModuleId) return rankedModules[0] ?? null;
    return rankedModules.find((m) => m.moduleId === selectedModuleId) ?? rankedModules[0] ?? null;
  }, [rankedModules, selectedModuleId]);

  return (
    <div data-testid="admin-analytics-tab" className="space-y-4">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gold-600 dark:text-gold-300" />
            Analytics de Módulos
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Uso agregado e anônimo por módulo (sem textos de diário, reflexões ou dados pessoais).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-navy-950 rounded-xl p-1 border border-slate-200 dark:border-slate-800">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  period === opt.id
                    ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>
      </div>

      {/* Privacy & Interpretation Guardrail */}
      <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Privacidade preservada: apenas contadores agregados por módulo. Volume de acessos não equivale automaticamente a profundidade de aprendizagem.
        </span>
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {rows.length} resumo(s) diário(s) carregado(s)
        </span>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800 p-4 flex items-center gap-2.5 text-xs text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && rows.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-gold-500" />
          <span>Carregando métricas agregadas de uso...</span>
        </div>
      ) : (
        <>
          {/* Overview KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Usuários ativos
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">
                {summary.activeUsers}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Módulos ativos
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">
                {summary.modulesWithActivity}
                <span className="text-xs font-normal text-slate-400">
                  /{summary.availableModulesCount}
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Sessões / acessos
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">
                {summary.totalSessions}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Atividades iniciadas
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">
                {summary.totalStarts}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Taxa de conclusão
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {summary.overallCompletionRate}%
              </div>
            </div>
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Retorno (2+ dias)
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-gold-300">
                {summary.overallReturnRate}%
              </div>
            </div>
          </div>

          {summary.totalSessions === 0 && summary.totalCompletes === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-navy-900 dark:text-white">
                Nenhum evento agregado registrado neste período ainda
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                Conforme os usuários autenticados abrirem módulos e concluírem estudos, os resumos diários aparecerão automaticamente aqui (agrupados com debounce de 15s para eficiência no Firestore).
              </p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-4 items-start">
              {/* Sortable Module Ranking Table */}
              <div className="lg:col-span-2 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-navy-900 dark:text-white">
                    Ranking de Módulos
                  </h3>
                  <div className="flex flex-wrap items-center gap-1">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortBy(opt.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                          sortBy === opt.id
                            ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-navy-950/60 text-[11px] text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">Módulo</th>
                        <th className="px-2.5 py-2.5 font-semibold text-right">Acessos</th>
                        <th className="px-2.5 py-2.5 font-semibold text-right">Únicos</th>
                        <th className="px-2.5 py-2.5 font-semibold text-right">Conclusões</th>
                        <th className="px-2.5 py-2.5 font-semibold text-right">Taxa</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Retorno</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rankedModules.map((mod) => {
                        const isSelected = selectedModule?.moduleId === mod.moduleId;
                        const barWidth = Math.round((mod.opens / maxOpens) * 100);
                        return (
                          <tr
                            key={mod.moduleId}
                            onClick={() => setSelectedModuleId(mod.moduleId)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-gold-50/70 dark:bg-gold-500/10'
                                : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                            }`}
                          >
                            <td className="px-3.5 py-2.5">
                              <div className="font-semibold text-navy-900 dark:text-white">
                                {mod.label}
                              </div>
                              <div className="mt-1 h-1 w-28 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-gold-500 rounded-full"
                                  style={{ width: `${Math.max(mod.opens > 0 ? 6 : 0, barWidth)}%` }}
                                />
                              </div>
                            </td>
                            <td className="px-2.5 py-2.5 text-right font-mono tabular-nums font-semibold">
                              {mod.opens}
                            </td>
                            <td className="px-2.5 py-2.5 text-right font-mono tabular-nums">
                              {mod.uniqueUsers}
                            </td>
                            <td className="px-2.5 py-2.5 text-right font-mono tabular-nums">
                              {mod.completes}
                            </td>
                            <td className="px-2.5 py-2.5 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                              {mod.completionRate}%
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              {mod.returnRate}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Module Drill-Down Panel */}
              {selectedModule && (
                <aside className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                      Detalhamento do módulo · {selectedModule.category}
                    </div>
                    <h3 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                      {selectedModule.label}
                    </h3>
                    {selectedModule.opensDeltaPercent !== null && (
                      <div className="inline-flex items-center gap-1 text-xs font-mono tabular-nums">
                        {selectedModule.opensDeltaPercent >= 0 ? (
                          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        )}
                        <span
                          className={
                            selectedModule.opensDeltaPercent >= 0
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : 'text-rose-700 dark:text-rose-400 font-semibold'
                          }
                        >
                          {selectedModule.opensDeltaPercent > 0 ? '+' : ''}
                          {selectedModule.opensDeltaPercent}%
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-sans">
                          vs período anterior ({selectedModule.previousOpens} acessos)
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Usuários únicos</div>
                      <div className="font-mono text-base font-bold tabular-nums">
                        {selectedModule.uniqueUsers}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Acessos</div>
                      <div className="font-mono text-base font-bold tabular-nums">
                        {selectedModule.opens}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Inícios / Conclusões</div>
                      <div className="font-mono text-base font-bold tabular-nums">
                        {selectedModule.starts} / {selectedModule.completes}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Taxa de conclusão</div>
                      <div className="font-mono text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {selectedModule.completionRate}%
                      </div>
                    </div>
                  </div>

                  {/* Daily Evolution Mini Chart */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Evolução diária ({selectedModule.dailySeries.length} dia(s) com atividade)
                    </div>
                    {selectedModule.dailySeries.length === 0 ? (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Sem registros diários para este módulo no período selecionado.
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {selectedModule.dailySeries.slice(-10).map((pt) => {
                          const peak = Math.max(
                            1,
                            ...selectedModule.dailySeries.map((x) => Math.max(x.opens, x.completes)),
                          );
                          return (
                            <div key={pt.dateKey} className="flex items-center gap-2 text-[11px]">
                              <span className="w-12 font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                {pt.dateKey.slice(8, 10)}/{pt.dateKey.slice(5, 7)}
                              </span>
                              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-gold-500 rounded-full"
                                  style={{ width: `${Math.max(8, Math.round((pt.opens / peak) * 100))}%` }}
                                />
                              </div>
                              <span className="w-16 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                                {pt.opens}a · {pt.completes}c
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Internal Feature Breakdown */}
                  {selectedModule.featureCounts.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Funcionalidades internas mais usadas
                      </div>
                      <div className="space-y-1">
                        {selectedModule.featureCounts.map((f) => (
                          <div
                            key={f.key}
                            className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            <span className="font-mono truncate">{f.key}</span>
                            <span className="font-mono font-semibold tabular-nums">{f.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </aside>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
