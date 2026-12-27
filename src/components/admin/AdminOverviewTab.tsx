import React from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  Languages,
  Layers,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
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
  AnalyticsOverviewSummary,
  AnalyticsPeriod,
} from '../../utils/analyticsAggregation';
import { AdminHorizontalBarChart, AdminTrendChart } from './AdminCharts';

interface AdminOverviewTabProps {
  period: AnalyticsPeriod;
  onChangePeriod: (p: AnalyticsPeriod) => void;
  analyticsSummary: AnalyticsOverviewSummary | null;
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
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '90d', label: '90 dias' },
  { id: 'all', label: 'Todo período' },
];

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  period,
  onChangePeriod,
  analyticsSummary,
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
            Visão Geral da Plataforma
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dados agregados em tempo real do Firestore e catálogos oficiais · Privacidade LGPD garantida
            {lastUpdatedIso ? ` · Atualizado às ${new Date(lastUpdatedIso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePeriod(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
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
            onClick={onRefresh}
            disabled={analyticsLoading}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#C89E3C] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${analyticsLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('usuarios')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Contas carregadas</span>
            <Users className="w-4 h-4 text-[#C89E3C]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {users.length}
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
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Usuários ativos ({period})</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {analyticsSummary?.activeUsers ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {userDeltaPct === null
              ? `${analyticsSummary?.totalSessions ?? 0} sessões no período`
              : `${userDeltaPct >= 0 ? `+${userDeltaPct}%` : `${userDeltaPct}%`} vs período anterior`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('conquistas_xp')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Conclusões &amp; Catálogo</span>
            <Award className="w-4 h-4 text-[#C89E3C]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {analyticsSummary?.totalCompletes ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Taxa: {analyticsSummary?.overallCompletionRate ?? 0}% · {ALL_ACHIEVEMENTS.length} conquistas
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('diagnosticos')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 hover:border-[#C89E3C] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
            <span>Saúde &amp; Governança</span>
            {openErrorsCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {openErrorsCount}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {openErrorsCount === 1 ? 'erro aberto' : 'erros abertos'} · {pausedOrMaintenanceModules} mód. pausados
          </div>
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
      <div className="grid md:grid-cols-3 gap-4">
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
            Manutenção global: <strong>{appConfig.maintenanceMode ? 'ATIVA' : 'Desligada'}</strong> ·
            Multiplicador XP: <strong>{appConfig.platformSettings.xpMultiplierPercent}%</strong>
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
              Tarefas, Formação &amp; Acervo
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            {DAILY_TASK_MODULE_REGISTRY.length} módulos em Tarefas Diárias · {FORMATION_JOURNEYS.length} jornadas /{' '}
            {ALL_FORMATION_TOPICS.length} temas · {ALL_COLLECTIBLES.length} Colecionáveis.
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
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Privacidade LGPD Ativa
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Diários privados, anotações pessoais e e-mails PII permanecem bloqueados nas regras do Firestore e ausentes de qualquer painel ou relatório.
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
