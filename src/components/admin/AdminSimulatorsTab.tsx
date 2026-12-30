import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Calculator,
  DollarSign,
  Download,
  FlaskConical,
  Layers,
  Save,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  FIREBASE_PRICING_REFERENCE,
  getPresetFinancialScenarios,
  GrowthInfraAssumptions,
  MonetizationAssumptions,
  runGrowthInfraSimulation,
  runMonetizationSimulation,
  SavedAdminSimulation,
  ScenarioPresetId,
  SimulationKind,
} from '../../utils/adminSimulators';
import { triggerBrowserFileDownload } from '../../utils/adminExports';
import { AdminHorizontalBarChart } from './AdminCharts';

interface AdminSimulatorsTabProps {
  initialMode: SimulationKind;
  growthAssumptions: GrowthInfraAssumptions;
  onChangeGrowthAssumptions: (next: GrowthInfraAssumptions) => void;
  monetizationAssumptions: MonetizationAssumptions;
  onChangeMonetizationAssumptions: (next: MonetizationAssumptions) => void;
  savedSimulations: readonly SavedAdminSimulation[];
  realBaselineNote: string;
  onSaveSimulation: (payload: {
    name: string;
    kind: SimulationKind;
    scenarioPreset: ScenarioPresetId;
    notes: string;
    assumptions: unknown;
    summary: unknown;
    headlineMetric: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onDeleteSimulation: (sim: SavedAdminSimulation) => Promise<{ ok: boolean; error?: string }>;
}

function fmtBrl(v: number): string {
  return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const AdminSimulatorsTab: React.FC<AdminSimulatorsTabProps> = ({
  initialMode,
  growthAssumptions,
  onChangeGrowthAssumptions,
  monetizationAssumptions,
  onChangeMonetizationAssumptions,
  savedSimulations,
  realBaselineNote,
  onSaveSimulation,
  onDeleteSimulation,
}) => {
  const [activeMode, setActiveMode] = useState<SimulationKind>(initialMode);
  const [monthlyBudget, setMonthlyBudget] = useState(1200);
  const [monthlyHostingTools, setMonthlyHostingTools] = useState(150);
  const [monthlyMarketing, setMonthlyMarketing] = useState(400);
  const [monthlyLegalOps, setMonthlyLegalOps] = useState(200);
  const [oneTimeLaunch, setOneTimeLaunch] = useState(1500);
  const [hypotheticalConvPct, setHypotheticalConvPct] = useState(2.5);

  const [simName, setSimName] = useState('');
  const [simPreset, setSimPreset] = useState<ScenarioPresetId>('moderado');
  const [simNotes, setSimNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const growthResult = useMemo(
    () => runGrowthInfraSimulation(growthAssumptions),
    [growthAssumptions],
  );

  const financialScenarios = useMemo(
    () =>
      getPresetFinancialScenarios({
        preset: simPreset,
        monthlyBudgetBrl: monthlyBudget,
        monthlyHostingToolsBrl: monthlyHostingTools,
        monthlyMarketingBrl: monthlyMarketing,
        monthlyLegalOpsBrl: monthlyLegalOps,
        oneTimeLaunchInvestmentBrl: oneTimeLaunch,
        hypotheticalConversionPct: hypotheticalConvPct,
        growthAssumptions,
      }),
    [
      simPreset,
      monthlyBudget,
      monthlyHostingTools,
      monthlyMarketing,
      monthlyLegalOps,
      oneTimeLaunch,
      hypotheticalConvPct,
      growthAssumptions,
    ],
  );

  const monetizationResult = useMemo(
    () => runMonetizationSimulation(monetizationAssumptions),
    [monetizationAssumptions],
  );

  const handleSaveCurrent = async () => {
    const defaultName =
      activeMode === 'growth_infra'
        ? `Crescimento & Infra (${growthResult.horizons.m12.totalUsers} usuários M12)`
        : activeMode === 'financial'
          ? `Cenário Financeiro (${simPreset})`
          : `Monetização (${monetizationAssumptions.premiumConversionPct}% conv.)`;
    setSaving(true);
    setFeedback(null);

    const payload =
      activeMode === 'growth_infra'
        ? {
            name: simName.trim() || defaultName,
            kind: 'growth_infra' as const,
            scenarioPreset: simPreset,
            notes: simNotes,
            assumptions: growthAssumptions,
            summary: {
              m3: growthResult.horizons.m3,
              m6: growthResult.horizons.m6,
              m12: growthResult.horizons.m12,
              m24: growthResult.horizons.m24,
              firstBlazeMigrationMonth: growthResult.firstBlazeMigrationMonth,
            },
            headlineMetric: `M12: ${growthResult.horizons.m12.totalUsers} usuários · ${fmtBrl(growthResult.horizons.m12.totalMonthlyCostBrl)}/mês`,
          }
        : activeMode === 'financial'
          ? {
              name: simName.trim() || defaultName,
              kind: 'financial' as const,
              scenarioPreset: simPreset,
              notes: simNotes,
              assumptions: {
                monthlyBudget,
                monthlyHostingTools,
                monthlyMarketing,
                monthlyLegalOps,
                oneTimeLaunch,
                growthRatePct: growthAssumptions.monthlyGrowthRatePct,
              },
              summary: financialScenarios,
              headlineMetric: `Moderado M12 acumulado: ${fmtBrl(financialScenarios[1]?.m12CumulativeSpendBrl ?? 0)}`,
            }
          : {
              name: simName.trim() || defaultName,
              kind: 'monetization' as const,
              scenarioPreset: simPreset,
              notes: simNotes,
              assumptions: monetizationAssumptions,
              summary: {
                grossTotalRevenueBrl: monetizationResult.grossTotalRevenueBrl,
                netRevenueBrl: monetizationResult.netRevenueBrl,
                operatingResultBrl: monetizationResult.operatingResultBrl,
                breakEvenPayingUsers: monetizationResult.breakEvenPayingUsers,
                breakEvenTotalUsers: monetizationResult.breakEvenTotalUsers,
              },
              headlineMetric: `Líquida: ${fmtBrl(monetizationResult.netRevenueBrl)} · Break-even: ${monetizationResult.breakEvenPayingUsers ?? 'N/D'} pagantes`,
            };

    const res = await onSaveSimulation(payload);
    setSaving(false);
    if (res.ok) {
      setSimName('');
      setSimNotes('');
      setFeedback('Simulação salva em /admin_simulations (100% isolada de produção).');
    } else {
      setFeedback(res.error || 'Não foi possível salvar a simulação.');
    }
  };

  const handleExportCurrentJson = () => {
    const data =
      activeMode === 'growth_infra'
        ? growthResult
        : activeMode === 'financial'
          ? { classification: 'SIMULADO', scenarios: financialScenarios }
          : monetizationResult;
    triggerBrowserFileDownload(
      `tevok_simulacao_${activeMode}_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
      'application/json;charset=utf-8',
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#0C1829] via-[#132540] to-[#0C1829] text-white rounded-2xl p-5 sm:p-6 border border-[#C89E3C]/30 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/30">
                SIMULADO · AMBIENTE ISOLADO
              </span>
              <span className="text-[11px] text-[#DFB858] font-semibold">
                Zero impacto em dados reais
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold mt-2">
              Simuladores de Planejamento Futuro (Crescimento, Finanças e Monetização)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {realBaselineNote} Uso exclusivo para planejamento estratégico futuro (Conservador, Moderado e Otimista): não implementa pagamentos, assinaturas, gateways nem cobranças em produção.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCurrentJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar cenário (.json)
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
          {(
            [
              { id: 'growth_infra', label: '1. Crescimento & Infra Firebase', icon: TrendingUp },
              { id: 'financial', label: '2. Cenários Financeiros', icon: Layers },
              { id: 'monetization', label: '3. Monetização & Break-Even', icon: DollarSign },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMode(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#C89E3C] text-[#0C1829]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: Growth & Infra */}
      {activeMode === 'growth_infra' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#C89E3C]" />
              Premissas de Crescimento e Consumo Firestore (SIMULADO)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { key: 'initialUsers', label: 'Usuários iniciais', step: '1' },
                { key: 'monthlyGrowthRatePct', label: 'Crescimento mensal (%)', step: '1' },
                { key: 'activeUsersPct', label: 'Usuários ativos / mês (%)', step: '1' },
                { key: 'sessionsPerActiveUserPerMonth', label: 'Sessões / MAU / mês', step: '1' },
                { key: 'readsPerSession', label: 'Leituras Firestore / sessão', step: '1' },
                { key: 'writesPerSession', label: 'Escritas Firestore / sessão', step: '1' },
                { key: 'storageKbPerUser', label: 'Storage médio (KB / usuário)', step: '10' },
                { key: 'egressMbPerActiveUserPerMonth', label: 'Egress (MB / MAU / mês)', step: '0.5' },
                { key: 'usdToBrlRate', label: 'Câmbio USD/BRL', step: '0.1' },
                { key: 'fixedMonthlyOpsCostBrl', label: 'Custos fixos ops (R$/mês)', step: '10' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    step={field.step}
                    value={growthAssumptions[field.key as keyof GrowthInfraAssumptions]}
                    onChange={(e) =>
                      onChangeGrowthAssumptions({
                        ...growthAssumptions,
                        [field.key]: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-3">{FIREBASE_PRICING_REFERENCE.note}</p>
          </div>

          {/* 3 / 6 / 12 / 24 Months Horizon Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {([
              growthResult.horizons.m3,
              growthResult.horizons.m6,
              growthResult.horizons.m12,
              growthResult.horizons.m24,
            ]).map((h) => (
              <div
                key={h.month}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0C1829] dark:text-[#DFB858]">
                    Horizonte {h.month} meses
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                    SIMULADO
                  </span>
                </div>
                <p className="text-xl font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {h.totalUsers.toLocaleString('pt-BR')} usuários
                </p>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5 font-mono tabular-nums">
                  <p>MAU: {h.mau.toLocaleString('pt-BR')} · DAU est.: {h.estimatedDau.toLocaleString('pt-BR')}</p>
                  <p>Leituras/dia: {h.avgDailyReads.toLocaleString('pt-BR')}</p>
                  <p>Escritas/dia: {h.avgDailyWrites.toLocaleString('pt-BR')}</p>
                  <p>Storage: {h.storageGib} GiB · Egress: {h.monthlyEgressGib} GiB</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                    {fmtBrl(h.totalMonthlyCostBrl)} / mês
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Firebase: {fmtBrl(h.firebaseCostBrl)} (US$ {h.firebaseCostUsd.toFixed(2)}) · {h.recommendedTier}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {growthResult.criticalBottlenecksSummary.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold">
                  Pontos de atenção / migração Spark → Blaze previstos a partir do Mês {growthResult.firstBlazeMigrationMonth}:
                </p>
                <ul className="list-disc list-inside space-y-0.5">
                  {growthResult.criticalBottlenecksSummary.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Financial Scenarios */}
      {activeMode === 'financial' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Premissas de Despesas Operacionais & Orçamento (SIMULADO)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Orçamento mensal (R$)
                </label>
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Hospedagem & ferramentas (R$/mês)
                </label>
                <input
                  type="number"
                  value={monthlyHostingTools}
                  onChange={(e) => setMonthlyHostingTools(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Marketing / aquisição (R$/mês)
                </label>
                <input
                  type="number"
                  value={monthlyMarketing}
                  onChange={(e) => setMonthlyMarketing(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Jurídico / operacional (R$/mês)
                </label>
                <input
                  type="number"
                  value={monthlyLegalOps}
                  onChange={(e) => setMonthlyLegalOps(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Investimento inicial pontual (R$)
                </label>
                <input
                  type="number"
                  value={oneTimeLaunch}
                  onChange={(e) => setOneTimeLaunch(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Conversão futura hipotética (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="30"
                  value={hypotheticalConvPct}
                  onChange={(e) => setHypotheticalConvPct(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Comparativo de Cenários (Conservador · Moderado · Otimista · Personalizado)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Inclui estimativa de ponto de equilíbrio (mês) e capital necessário (investimento inicial + déficit operacional acumulado máximo em 24m).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Cenário</th>
                    <th className="py-2.5 px-3 font-semibold">Usuários M12</th>
                    <th className="py-2.5 px-3 font-semibold">Custo Mês 12</th>
                    <th className="py-2.5 px-3 font-semibold">Acumulado 12m</th>
                    <th className="py-2.5 px-3 font-semibold">Capital Necessário</th>
                    <th className="py-2.5 px-3 font-semibold">Break-Even</th>
                    <th className="py-2.5 px-3 font-semibold">Folga Orç. M12</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                  {financialScenarios.map((row) => (
                    <tr key={row.preset} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900 dark:text-white">
                        {row.label}
                      </td>
                      <td className="py-3 px-3">{row.m12TotalUsers.toLocaleString('pt-BR')}</td>
                      <td className="py-3 px-3">{fmtBrl(row.m12MonthlyCostBrl)}</td>
                      <td className="py-3 px-3 font-bold">{fmtBrl(row.m12CumulativeSpendBrl)}</td>
                      <td className="py-3 px-3 font-bold text-amber-700 dark:text-amber-300">
                        {fmtBrl(row.estimatedCapitalNeededBrl)}
                      </td>
                      <td className="py-3 px-3">
                        {row.breakEvenMonth ? `Mês ${row.breakEvenMonth}` : 'Além de 24m'}
                      </td>
                      <td
                        className={`py-3 px-3 font-bold ${
                          row.m12BudgetSurplusBrl >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {fmtBrl(row.m12BudgetSurplusBrl)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: Monetization */}
      {activeMode === 'monetization' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#C89E3C]" />
              Premissas de Monetização, Taxas e Break-Even (SIMULADO)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { key: 'totalActiveUsers', label: 'Base de usuários ativos', step: '50' },
                { key: 'monthlyUserGrowthPct', label: 'Crescimento mensal (%)', step: '1' },
                { key: 'premiumConversionPct', label: 'Conversão Premium (%)', step: '0.5' },
                { key: 'monthlyPlanPriceBrl', label: 'Plano Mensal (R$)', step: '1' },
                { key: 'annualPlanPriceBrl', label: 'Plano Anual (R$/ano)', step: '5' },
                { key: 'annualPlanSharePct', label: 'Share plano anual (%)', step: '5' },
                { key: 'monthlyChurnPct', label: 'Churn mensal (%)', step: '0.5' },
                { key: 'platformFeePct', label: 'Taxas loja/gateway (%)', step: '1' },
                { key: 'monthlyFixedExpensesBrl', label: 'Despesas fixas (R$/mês)', step: '20' },
                { key: 'monthlyInfraCostBrl', label: 'Infra base (R$/mês)', step: '20' },
                { key: 'futureInvestmentsBrl', label: 'Investimentos futuros (R$)', step: '100' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    step={field.step}
                    value={(monetizationAssumptions[field.key as keyof MonetizationAssumptions] as number | undefined) ?? 0}
                    onChange={(e) =>
                      onChangeMonetizationAssumptions({
                        ...monetizationAssumptions,
                        [field.key]: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              ))}
              <div className="sm:col-span-2 flex items-center gap-3 pt-4">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={monetizationAssumptions.enableEthicalAds}
                    onChange={(e) =>
                      onChangeMonetizationAssumptions({
                        ...monetizationAssumptions,
                        enableEthicalAds: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300"
                  />
                  Simular anúncios opcionais/éticos (não intrusivos)
                </label>
                {monetizationAssumptions.enableEthicalAds && (
                  <input
                    type="number"
                    step="0.05"
                    value={monetizationAssumptions.adRevenuePerFreeUserBrl}
                    onChange={(e) =>
                      onChangeMonetizationAssumptions({
                        ...monetizationAssumptions,
                        adRevenuePerFreeUserBrl: Number(e.target.value),
                      })
                    }
                    aria-label="Receita por usuário gratuito em reais"
                    className="w-24 px-2 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-semibold uppercase text-slate-500">Receita Bruta (M1)</span>
              <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-1.5">
                {fmtBrl(monetizationResult.grossTotalRevenueBrl)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {monetizationResult.payingUsersCurrent} pagantes · ARPU {fmtBrl(monetizationResult.blendedArpuPayingBrl)}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-semibold uppercase text-slate-500">Receita Líquida (após taxas)</span>
              <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-1.5">
                {fmtBrl(monetizationResult.netRevenueBrl)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Taxas ({monetizationAssumptions.platformFeePct}%): {fmtBrl(monetizationResult.platformFeesBrl)}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-semibold uppercase text-slate-500">Resultado Operacional Est.</span>
              <p
                className={`text-2xl font-mono tabular-nums font-bold mt-1.5 ${
                  monetizationResult.operatingResultBrl >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {fmtBrl(monetizationResult.operatingResultBrl)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Despesas: {fmtBrl(monetizationResult.totalMonthlyExpensesBrl)} · LTV est.: {monetizationResult.ltvEstimatedBrl ? fmtBrl(monetizationResult.ltvEstimatedBrl) : 'N/D'}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-semibold uppercase text-slate-500">Break-Even &amp; Capital Est.</span>
              <p className="text-xl font-mono tabular-nums font-bold text-[#0C1829] dark:text-[#DFB858] mt-1.5">
                {monetizationResult.breakEvenPayingUsers ?? 'N/D'} pagantes
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Base: {monetizationResult.breakEvenTotalUsers?.toLocaleString('pt-BR') ?? 'N/D'} MAU · Capital est.:{' '}
                <strong className="font-mono text-amber-700 dark:text-amber-300">
                  {fmtBrl(monetizationResult.estimatedCapitalNeededBrl)}
                </strong>
                {monetizationResult.breakEvenMonth ? ` (Mês ${monetizationResult.breakEvenMonth})` : ''}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Trajetória Simulada de Receita Líquida (12 meses · SIMULADO)
            </h3>
            <AdminHorizontalBarChart
              items={monetizationResult.projection12m.map((p) => ({
                id: `m-${p.month}`,
                label: `Mês ${p.month}`,
                value: Math.round(p.netRevenueBrl),
                secondary: `${p.payingUsers} pagantes · Res.: ${fmtBrl(p.operatingResultBrl)}`,
              }))}
              emptyText="Ajuste as premissas acima para visualizar a projeção."
            />
          </div>
        </div>
      )}

      {/* Save & Compare Saved Simulations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#C89E3C]" />
            Salvar Simulação Atual para Comparação e Pacote ChatGPT
          </h3>
          {feedback && (
            <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg">
              {feedback}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={simName}
              onChange={(e) => setSimName(e.target.value)}
              placeholder="Nome do cenário (ex.: Lançamento Q2 Moderado)"
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <select
              value={simPreset}
              onChange={(e) => setSimPreset(e.target.value as ScenarioPresetId)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="conservador">Cenário Conservador</option>
              <option value="moderado">Cenário Moderado</option>
              <option value="otimista">Cenário Otimista</option>
              <option value="personalizado">Cenário Personalizado</option>
            </select>
          </div>
          <input
            type="text"
            value={simNotes}
            onChange={(e) => setSimNotes(e.target.value)}
            placeholder="Premissas ou notas estratégicas deste cenário"
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={handleSaveCurrent}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0C1829] hover:bg-[#162947] text-[#DFB858] text-xs font-bold transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Salvando...' : 'Salvar cenário isolado'}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookmarkCheck className="w-4 h-4 text-[#C89E3C]" />
            Simulações Salvas ({savedSimulations.length})
          </h3>
          {savedSimulations.length === 0 ? (
            <p className="text-xs text-slate-500">
              Nenhuma simulação salva ainda. Cenários salvos ficam disponíveis para comparação e inclusão automática no Pacote para ChatGPT.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {savedSimulations.map((sim) => (
                <div
                  key={sim.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{sim.name}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                        {sim.kind} · {sim.scenarioPreset}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                      {sim.headlineMetric}
                    </p>
                    {sim.notes && <p className="text-[11px] text-slate-500 mt-0.5">{sim.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSimulation(sim)}
                    aria-label={`Excluir simulação ${sim.name}`}
                    className="text-rose-600 hover:text-rose-700 p-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
