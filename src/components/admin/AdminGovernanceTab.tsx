import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Download,
  FileSpreadsheet,
  FileText,
  FolderDown,
  History,
  Lock,
  Package,
  RefreshCw,
  RotateCcw,
  Settings2,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  APP_VERSION_LABEL,
  PWA_CACHE_SCHEMA_VERSION,
} from '../../config/appMeta';
import {
  APP_VERSION_COMPATIBILITY,
  STRUCTURED_CHANGELOG_ENTRIES,
} from '../../config/versioning';
import { UsePwaResult } from '../../hooks/usePWA';
import {
  ADMIN_ROLE_DEFINITIONS,
  AdminAccessState,
  AdminOperatorRecord,
  AdminRoleId,
  listAdminOperators,
  revokeAdminOperator,
  saveAdminOperatorRole,
} from '../../services/adminAccess';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  PublicAppConfig,
  savePublicAppConfig,
} from '../../services/adminConfigService';
import {
  AdminExportHistoryEntry,
  buildPublicUserHandle,
  PersistentErrorLogEntry,
  recordAdminExportHistory,
  revertAuditLogAction,
} from '../../services/adminManagementService';
import { getCloudArchitectureSummary } from '../../services/cloudArchitecture';
import { RuntimeLogEntry } from '../../services/runtimeLogger';
import { TeolearnState } from '../../types/teolearn';
import {
  ADMIN_REPORT_CATALOG,
  AdminExportFormat,
  AdminReportDetailLevel,
  AdminReportTypeId,
  buildAdminReportDataset,
  buildReportCsvString,
  buildReportJsonString,
  buildReportPdfBytes,
  buildReportXlsxBytes,
  triggerBrowserFileDownload,
} from '../../utils/adminExports';
import {
  AnalyticsOverviewSummary,
  AnalyticsPeriod,
  ExecutiveAnalyticsSnapshot,
} from '../../utils/analyticsAggregation';
import { TechnicalHealthSnapshot } from '../../utils/adminIntelligence';
import { DataReliabilitySummary } from '../../utils/adminDataReliability';
import {
  AdminExpenseItem,
  FinanceSummarySnapshot,
} from '../../utils/adminFinance';
import {
  GrowthInfraSimulationResult,
  MonetizationSimulationResult,
  SavedAdminSimulation,
} from '../../utils/adminSimulators';
import {
  AdminRoadmapTask,
  RoadmapSummarySnapshot,
} from '../../utils/adminRoadmap';
import {
  buildChatGptAnalysisPackage,
  ChatGptPackageBundle,
} from '../../utils/chatgptExportPackage';
import { downloadAuditPdf } from '../../utils/auditPdfGenerator';
import {
  createDefaultPwaSnapshot,
  getSwStatusLabel,
} from '../../utils/pwaManager';
import { AdminSimulationModal } from './AdminSimulationModal';

interface AdminGovernanceTabProps {
  mode: 'logs_auditoria' | 'configuracoes' | 'relatorios_exportacoes';
  state: TeolearnState;
  pwa?: UsePwaResult;
  adminAccess: AdminAccessState;
  actorUid: string | null;
  appConfig: PublicAppConfig;
  auditLogs: AdminAuditLogEntry[];
  auditLoading: boolean;
  analyticsSummary: AnalyticsOverviewSummary | null;
  analyticsPeriod: AnalyticsPeriod;
  periodLabelOverride?: string;
  executiveSnapshot?: ExecutiveAnalyticsSnapshot | null;
  technicalHealth?: TechnicalHealthSnapshot | null;
  dataReliability?: DataReliabilitySummary | null;
  financeSummary?: FinanceSummarySnapshot | null;
  expenses?: readonly AdminExpenseItem[];
  growthSimulation?: GrowthInfraSimulationResult | null;
  monetizationSimulation?: MonetizationSimulationResult | null;
  savedSimulations?: readonly SavedAdminSimulation[];
  roadmapTasks?: readonly AdminRoadmapTask[];
  roadmapSummary?: RoadmapSummarySnapshot | null;
  planningLoading?: boolean;
  users: AdminUserDiagnosticRow[];
  leaderboardEntries: Array<{
    displayName: string;
    xp: number;
    rankBadgeLabel: string;
    rankTitle: string;
    achievementsCount: number;
    completedLessons: number;
    readChapters: number;
    streakDays: number;
  }>;
  sessionLogs: RuntimeLogEntry[];
  persistentErrors: PersistentErrorLogEntry[];
  exportHistory: AdminExportHistoryEntry[];
  exportHistoryLoading: boolean;
  canRevertLogs: boolean;
  canManageSettings: boolean;
  canManagePermissions: boolean;
  canGenerateExports: boolean;
  onConfigSaved: (next: PublicAppConfig) => void;
  onRefreshAudit: () => void;
  onRefreshExportHistory: () => void;
}

export const AdminGovernanceTab: React.FC<AdminGovernanceTabProps> = ({
  mode,
  state,
  pwa,
  adminAccess,
  actorUid,
  appConfig,
  auditLogs,
  auditLoading,
  analyticsSummary,
  analyticsPeriod,
  periodLabelOverride,
  executiveSnapshot,
  technicalHealth,
  dataReliability,
  financeSummary,
  expenses = [],
  growthSimulation,
  monetizationSimulation,
  savedSimulations = [],
  roadmapTasks = [],
  roadmapSummary,
  planningLoading = false,
  users,
  leaderboardEntries,
  sessionLogs,
  persistentErrors,
  exportHistory,
  exportHistoryLoading,
  canRevertLogs,
  canManageSettings,
  canManagePermissions,
  canGenerateExports,
  onConfigSaved,
  onRefreshAudit,
  onRefreshExportHistory,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Audit log filters + revert modal
  const [auditCatFilter, setAuditCatFilter] = useState('todas');
  const [auditOnlyReversible, setAuditOnlyReversible] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [revertTarget, setRevertTarget] = useState<AdminAuditLogEntry | null>(null);
  const [reverting, setReverting] = useState(false);

  // Settings drafts
  const [maintenanceDraft, setMaintenanceDraft] = useState(appConfig.maintenanceMessage);
  const [xpMultDraft, setXpMultDraft] = useState(appConfig.platformSettings.xpMultiplierPercent);
  const [maxExportDraft, setMaxExportDraft] = useState(appConfig.platformSettings.maxExportRows);
  const [savingSettings, setSavingSettings] = useState(false);
  const [generatingDossierPdf, setGeneratingDossierPdf] = useState(false);

  // RBAC Operators
  const [operators, setOperators] = useState<AdminOperatorRecord[]>([]);
  const [operatorsLoading, setOperatorsLoading] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState('');
  const [selectedRole, setSelectedRole] = useState<AdminRoleId>('support_admin');
  const [roleNote, setRoleNote] = useState('');
  const [savingRole, setSavingRole] = useState(false);

  // Export center states
  const [reportType, setReportType] = useState<AdminReportTypeId>('geral');
  const [exportPeriod, setExportPeriod] = useState<AnalyticsPeriod>(analyticsPeriod);
  const [detailLevel, setDetailLevel] = useState<AdminReportDetailLevel>('padrao');
  const [exportingFmt, setExportingFmt] = useState<AdminExportFormat | null>(null);

  // ChatGPT synchronized package states
  const [excludedSimIds, setExcludedSimIds] = useState<Record<string, boolean>>({});
  const [generatingChatGptZip, setGeneratingChatGptZip] = useState(false);
  const [lastChatGptBundle, setLastChatGptBundle] = useState<ChatGptPackageBundle | null>(null);
  const [showIndividualFiles, setShowIndividualFiles] = useState(false);

  useEffect(() => {
    setExportPeriod(analyticsPeriod);
  }, [analyticsPeriod]);

  const cloudSummary = getCloudArchitectureSummary();
  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();

  const loadOperators = async () => {
    if (!canManagePermissions) return;
    setOperatorsLoading(true);
    const res = await listAdminOperators(50);
    setOperators(res.operators);
    setOperatorsLoading(false);
  };

  useEffect(() => {
    if (mode === 'configuracoes' && canManagePermissions) {
      void loadOperators();
    }
  }, [mode, canManagePermissions]);

  useEffect(() => {
    setMaintenanceDraft(appConfig.maintenanceMessage);
    setXpMultDraft(appConfig.platformSettings.xpMultiplierPercent);
    setMaxExportDraft(appConfig.platformSettings.maxExportRows);
  }, [appConfig]);

  // ==================== 1. LOGS & AUDITORIA ====================
  if (mode === 'logs_auditoria') {
    const categories = ['todas', ...Array.from(new Set(auditLogs.map((l) => l.category)))];
    const q = auditSearch.trim().toLowerCase();
    const filteredLogs = auditLogs.filter((l) => {
      if (auditCatFilter !== 'todas' && l.category !== auditCatFilter) return false;
      if (auditOnlyReversible && !l.reversible) return false;
      if (
        q &&
        !l.summary.toLowerCase().includes(q) &&
        !l.action.toLowerCase().includes(q) &&
        !l.module.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-[#C89E3C]" />
              Logs Administrativos &amp; Reversão Segura ({filteredLogs.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trilha imutável em <code className="font-mono">/admin_logs</code> com estado anterior, justificativa e botão de reversão mantendo histórico original.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshAudit}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${auditLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>

        {feedback && (
          <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.ok
              ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
          }`}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={auditSearch}
            onChange={(e) => setAuditSearch(e.target.value)}
            placeholder="Buscar ação, módulo ou resumo..."
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          />
          <select
            value={auditCatFilter}
            onChange={(e) => setAuditCatFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          >
            {categories.map((c) => (
              <option key={c} value={c}>Categoria: {c}</option>
            ))}
          </select>
          <label className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={auditOnlyReversible}
              onChange={(e) => setAuditOnlyReversible(e.target.checked)}
            />
            <span>Apenas ações reversíveis</span>
          </label>
        </div>

        <div className="space-y-2.5">
          {filteredLogs.length === 0 ? (
            <div className="p-6 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] text-xs text-slate-500">
              Nenhum registro administrativo encontrado.
            </div>
          ) : (
            filteredLogs.map((entry) => (
              <div
                key={entry.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-[#0C1829] text-[#DFB858] font-mono text-[10px] font-semibold">
                      {entry.category}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{entry.action}</span>
                    <span className="text-[11px] font-mono text-slate-400">
                      · {buildPublicUserHandle(entry.actorUid)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400">
                      {entry.createdAtIso.replace('T', ' ').slice(0, 16)}
                    </span>
                    {entry.reversible && canRevertLogs && (
                      <button
                        type="button"
                        onClick={() => setRevertTarget(entry)}
                        className="min-h-[30px] inline-flex items-center gap-1 px-2.5 rounded-lg border border-amber-400/60 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[11px] font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reverter</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-200">{entry.summary}</p>
                {(entry.previousValue || entry.nextValue) && (
                  <div className="text-[11px] font-mono text-slate-500 flex flex-wrap gap-3">
                    {entry.previousValue && <span>Antes: {entry.previousValue}</span>}
                    {entry.nextValue && <span>Depois: {entry.nextValue}</span>}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <AdminSimulationModal
          open={Boolean(revertTarget)}
          title="Reverter Ação Administrativa"
          actionLabel={revertTarget ? `Reverter: ${revertTarget.action}` : ''}
          targetLabel={revertTarget?.settingKey ?? revertTarget?.resourceId ?? 'Configuração/Perfil'}
          affectedFields={[revertTarget?.module ?? 'admin', 'admin_logs']}
          details={
            revertTarget
              ? [
                  `Estado original será restaurado a partir do snapshot seguro do log ${revertTarget.id.slice(0, 8)}.`,
                  'O log original nunca é apagado; um novo registro de reversão será adicionado em /admin_logs.',
                ]
              : []
          }
          danger
          busy={reverting}
          confirmText="Confirmar reversão"
          onClose={() => setRevertTarget(null)}
          onConfirm={async (reason) => {
            if (!actorUid || !revertTarget) return;
            setReverting(true);
            const res = await revertAuditLogAction({
              actorUid,
              entry: revertTarget,
              reason,
            });
            setReverting(false);
            setRevertTarget(null);
            setFeedback({ ok: res.ok, text: res.ok ? res.message : res.error ?? res.message });
            if (res.ok) onRefreshAudit();
          }}
        />
      </div>
    );
  }

  // ==================== 2. CONFIGURAÇÕES & RBAC ====================
  if (mode === 'configuracoes') {
    const toggleMaintenance = async (enable: boolean) => {
      if (!actorUid || !canManageSettings) return;
      setSavingSettings(true);
      const res = await savePublicAppConfig({
        actorUid,
        nextPartial: {
          maintenanceMode: enable,
          maintenanceMessage: maintenanceDraft.trim() || appConfig.maintenanceMessage,
        },
        auditMeta: {
          action: 'toggle_maintenance_mode',
          settingKey: 'maintenanceMode',
          previousValue: String(appConfig.maintenanceMode),
          nextValue: String(enable),
          category: 'settings',
          module: 'configuracoes',
          summary: `${enable ? 'Ativou' : 'Desativou'} Modo Manutenção global.`,
        },
      });
      setSavingSettings(false);
      if (res.ok) {
        onConfigSaved(res.config);
        onRefreshAudit();
        setFeedback({ ok: true, text: `Modo manutenção ${enable ? 'ativado' : 'desativado'}.` });
      } else {
        setFeedback({ ok: false, text: res.error ?? 'Erro ao salvar manutenção.' });
      }
    };

    const saveOperationalParams = async () => {
      if (!actorUid || !canManageSettings) return;
      setSavingSettings(true);
      const res = await savePublicAppConfig({
        actorUid,
        nextPartial: {
          platformSettings: {
            ...appConfig.platformSettings,
            xpMultiplierPercent: Math.max(50, Math.min(200, Math.round(xpMultDraft))),
            maxExportRows: Math.max(50, Math.min(5000, Math.round(maxExportDraft))),
          },
        },
        auditMeta: {
          action: 'update_platform_settings',
          settingKey: 'platformSettings',
          previousValue: `${appConfig.platformSettings.xpMultiplierPercent}%`,
          nextValue: `${xpMultDraft}%`,
          category: 'settings',
          module: 'configuracoes',
          summary: `Atualizou parâmetros operacionais (Multiplicador XP: ${xpMultDraft}%, Linhas exportação: ${maxExportDraft}).`,
        },
      });
      setSavingSettings(false);
      if (res.ok) {
        onConfigSaved(res.config);
        onRefreshAudit();
        setFeedback({ ok: true, text: 'Parâmetros operacionais salvos.' });
      }
    };

    const togglePlatformBool = async (
      key: keyof PublicAppConfig['platformSettings'],
      label: string,
    ) => {
      if (!actorUid || !canManageSettings) return;
      const prevVal = Boolean(appConfig.platformSettings[key]);
      setSavingSettings(true);
      const res = await savePublicAppConfig({
        actorUid,
        nextPartial: {
          platformSettings: {
            ...appConfig.platformSettings,
            [key]: !prevVal,
          },
        },
        auditMeta: {
          action: `toggle_${String(key)}`,
          settingKey: `platformSettings.${String(key)}`,
          previousValue: String(prevVal),
          nextValue: String(!prevVal),
          category: 'settings',
          module: 'configuracoes',
          summary: `${!prevVal ? 'Ativou' : 'Pausou'} "${label}".`,
        },
      });
      setSavingSettings(false);
      if (res.ok) {
        onConfigSaved(res.config);
        onRefreshAudit();
      }
    };

    const handleAssignRole = async () => {
      if (!actorUid || !canManagePermissions || !selectedUserForRole) return;
      const targetUser = users.find((u) => u.uid === selectedUserForRole);
      const existingOp = operators.find((o) => o.uid === selectedUserForRole);
      setSavingRole(true);
      const res = await saveAdminOperatorRole({
        actorUid,
        targetUid: selectedUserForRole,
        displayName: targetUser?.displayName ?? existingOp?.displayName ?? 'Operador Tevok',
        role: selectedRole,
        note: roleNote,
        previousRole: existingOp?.role,
      });
      setSavingRole(false);
      if (res.ok) {
        setFeedback({ ok: true, text: `Papel "${ADMIN_ROLE_DEFINITIONS[selectedRole].label}" salvo.` });
        setRoleNote('');
        void loadOperators();
        onRefreshAudit();
      } else {
        setFeedback({ ok: false, text: res.error ?? 'Erro ao salvar permissão.' });
      }
    };

    const handleRevokeOperator = async (op: AdminOperatorRecord) => {
      if (!actorUid || !canManagePermissions) return;
      const superCount = operators.filter((o) => o.role === 'super_admin').length;
      setSavingRole(true);
      const res = await revokeAdminOperator({
        actorUid,
        targetUid: op.uid,
        displayName: op.displayName,
        note: 'Revogação administrativa pela aba Configurações RBAC',
        currentOperatorsCount: superCount,
        targetRole: op.role,
      });
      setSavingRole(false);
      if (res.ok) {
        setFeedback({ ok: true, text: `Acesso de ${op.displayName} revogado.` });
        void loadOperators();
        onRefreshAudit();
      } else {
        setFeedback({ ok: false, text: res.error ?? 'Erro ao revogar acesso.' });
      }
    };

    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-[#C89E3C]" />
            Configurações da Plataforma, RBAC &amp; Dossiê Técnico
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manutenção global, multiplicadores operacionais, permissões granulares por papel administrativo e exportação do Dossiê Técnico Oficial.
          </p>
        </div>

        {feedback && (
          <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.ok
              ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
          }`}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Maintenance Mode */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Modo de Manutenção Global</h3>
              <p className="text-xs text-slate-500">Bloqueia acesso estudantil preservando acesso administrativo e todos os dados salvos.</p>
            </div>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
              appConfig.maintenanceMode
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}>
              {appConfig.maintenanceMode ? 'MANUTENÇÃO ATIVA' : 'Operação normal'}
            </span>
          </div>

          <textarea
            rows={2}
            value={maintenanceDraft}
            onChange={(e) => setMaintenanceDraft(e.target.value)}
            maxLength={400}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] px-3 py-2 text-xs"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!canManageSettings || savingSettings}
              onClick={() => void toggleMaintenance(!appConfig.maintenanceMode)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                appConfig.maintenanceMode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {appConfig.maintenanceMode ? 'Encerrar manutenção agora' : 'Ativar manutenção global'}
            </button>
          </div>
        </section>

        {/* Platform Operational Params */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Parâmetros Operacionais
          </h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-1.5">
              <label className="font-semibold block">Multiplicador global de XP (50% a 200%)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={50}
                  max={200}
                  step={10}
                  value={xpMultDraft}
                  onChange={(e) => setXpMultDraft(Number(e.target.value))}
                  className="w-28 min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C] font-mono"
                />
                <span className="text-slate-500">Atual: {appConfig.platformSettings.xpMultiplierPercent}%</span>
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-1.5">
              <label className="font-semibold block">Limite máximo de linhas por exportação (50–5000)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={50}
                  max={5000}
                  step={50}
                  value={maxExportDraft}
                  onChange={(e) => setMaxExportDraft(Number(e.target.value))}
                  className="w-28 min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C] font-mono"
                />
                <button
                  type="button"
                  disabled={!canManageSettings || savingSettings}
                  onClick={() => void saveOperationalParams()}
                  className="min-h-[36px] px-3 rounded-lg bg-[#0C1829] text-[#DFB858] font-semibold cursor-pointer"
                >
                  Salvar números
                </button>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            {[
              { key: 'analyticsCaptureEnabled' as const, label: 'Captura de Analytics' },
              { key: 'persistErrorLogsEnabled' as const, label: 'Persistir Erros no Firestore' },
              { key: 'leaderboardEnabled' as const, label: 'Ranking Público Top 100' },
              { key: 'requireExtraConfirmForHighImpact' as const, label: 'Confirmação Extra Crítica' },
            ].map((item) => {
              const on = Boolean(appConfig.platformSettings[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={!canManageSettings || savingSettings}
                  onClick={() => void togglePlatformBool(item.key, item.label)}
                  className={`min-h-[40px] px-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer ${
                    on
                      ? 'border-emerald-300 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <span className="font-medium text-left">{item.label}</span>
                  <span className="font-bold text-[10px]">{on ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* RBAC Permissions (Super Admin only) */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C89E3C]" />
                Permissões Administrativas &amp; Papéis (RBAC)
              </h3>
              <p className="text-xs text-slate-500">
                Seu papel atual: <strong>{ADMIN_ROLE_DEFINITIONS[adminAccess.role ?? 'super_admin'].label}</strong>
              </p>
            </div>
          </div>

          {!canManagePermissions ? (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>A gestão de operadores e papéis administrativos é exclusiva para Super Administradores.</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-3 text-xs">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-[#C89E3C]" />
                  Atribuir ou atualizar papel de operador (sem digitar UID manualmente)
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <select
                    value={selectedUserForRole}
                    onChange={(e) => setSelectedUserForRole(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C]"
                  >
                    <option value="">Escolha um usuário cadastrado...</option>
                    {users.map((u) => (
                      <option key={u.uid} value={u.uid}>
                        {u.displayName} ({buildPublicUserHandle(u.uid)})
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as AdminRoleId)}
                    className="min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C]"
                  >
                    {(Object.keys(ADMIN_ROLE_DEFINITIONS) as AdminRoleId[]).map((r) => (
                      <option key={r} value={r}>
                        {ADMIN_ROLE_DEFINITIONS[r].label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-500">
                  {ADMIN_ROLE_DEFINITIONS[selectedRole].description}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={roleNote}
                    onChange={(e) => setRoleNote(e.target.value)}
                    maxLength={240}
                    placeholder="Justificativa da atribuição (mín. 4 caracteres)..."
                    className="flex-1 min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C]"
                  />
                  <button
                    type="button"
                    disabled={savingRole || !selectedUserForRole || roleNote.trim().length < 4}
                    onClick={() => void handleAssignRole()}
                    className="min-h-[38px] px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Salvar operador
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Operadores registrados em /admins ({operators.length})
                  </span>
                  {operatorsLoading && <span className="text-[11px] text-slate-400">Carregando...</span>}
                </div>
                {operators.map((op) => (
                  <div
                    key={op.uid}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {op.displayName} <span className="font-mono text-[10px] text-slate-400">({buildPublicUserHandle(op.uid)})</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ADMIN_ROLE_DEFINITIONS[op.role].label} · {op.permissions.length} permissões
                      </div>
                    </div>
                    {op.uid !== actorUid && (
                      <button
                        type="button"
                        disabled={savingRole}
                        onClick={() => void handleRevokeOperator(op)}
                        className="min-h-[32px] px-3 rounded-lg border border-rose-300 text-rose-600 dark:text-rose-400 text-[11px] font-semibold cursor-pointer"
                      >
                        Revogar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Cloud / PWA / Technical Dossier PDF */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#C89E3C]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Arquitetura Cloud, PWA &amp; Dossiê Técnico Oficial (v{APP_VERSION_LABEL})
                </h3>
                <p className="text-[11px] text-slate-500">
                  SW: {getSwStatusLabel(pwaSnapshot.swStatus)} · Cache {PWA_CACHE_SCHEMA_VERSION} · App Check: {cloudSummary.appCheckStatus} · {APP_VERSION_COMPATIBILITY.slice(0, 90)}...
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={generatingDossierPdf}
              onClick={async () => {
                setGeneratingDossierPdf(true);
                await new Promise((r) => setTimeout(r, 80));
                const name = downloadAuditPdf(state, pwaSnapshot);
                setGeneratingDossierPdf(false);
                setFeedback({ ok: true, text: `Dossiê PDF baixado: ${name}` });
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{generatingDossierPdf ? 'Gerando...' : 'Baixar Dossiê Técnico PDF'}</span>
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {STRUCTURED_CHANGELOG_ENTRIES.slice(0, 4).map((c, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                <div className="font-mono text-[10px] text-[#8E6A18] dark:text-[#DFB858] font-semibold">
                  v{c.version} · {c.category} · {c.module}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                  {c.description}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ==================== 3. CENTRAL DE RELATÓRIOS E EXPORTAÇÕES ====================
  const dataset = useMemo(
    () =>
      buildAdminReportDataset({
        reportType,
        period: exportPeriod,
        periodLabelOverride: exportPeriod === analyticsPeriod ? periodLabelOverride : undefined,
        detailLevel,
        analyticsSummary,
        executiveSnapshot,
        technicalHealth,
        dataReliability,
        financeSummary,
        expenses,
        growthSimulation,
        monetizationSimulation,
        savedSimulations,
        roadmapTasks,
        roadmapSummary,
        users,
        leaderboardEntries,
        appConfig,
        sessionLogs,
        persistentErrors,
        auditLogs,
      }),
    [
      reportType,
      exportPeriod,
      analyticsPeriod,
      periodLabelOverride,
      detailLevel,
      analyticsSummary,
      executiveSnapshot,
      technicalHealth,
      dataReliability,
      financeSummary,
      expenses,
      growthSimulation,
      monetizationSimulation,
      savedSimulations,
      roadmapTasks,
      roadmapSummary,
      users,
      leaderboardEntries,
      appConfig,
      sessionLogs,
      persistentErrors,
      auditLogs,
    ],
  );

  const selectedSimulationsForPackage = useMemo(
    () => savedSimulations.filter((sim) => !excludedSimIds[sim.id]),
    [savedSimulations, excludedSimIds],
  );

  const canBuildChatGptPackage = Boolean(
    canGenerateExports &&
      executiveSnapshot &&
      technicalHealth &&
      financeSummary &&
      growthSimulation &&
      monetizationSimulation &&
      roadmapSummary,
  );

  const handleExportChatGptPackage = async () => {
    if (
      !canBuildChatGptPackage ||
      !executiveSnapshot ||
      !technicalHealth ||
      !financeSummary ||
      !growthSimulation ||
      !monetizationSimulation ||
      !roadmapSummary
    ) {
      return;
    }
    setGeneratingChatGptZip(true);
    try {
      const bundle = buildChatGptAnalysisPackage({
        periodLabel: periodLabelOverride || executiveSnapshot.periodLabel,
        analyticsSummary,
        executiveSnapshot,
        technicalHealth,
        dataReliability,
        financeSummary,
        expenses,
        growthSimulation,
        monetizationSimulation,
        selectedSimulations: selectedSimulationsForPackage,
        roadmapTasks,
        roadmapSummary,
      });
      setLastChatGptBundle(bundle);
      setShowIndividualFiles(true);
      triggerBrowserFileDownload(bundle.zipFilename, bundle.zipBytes, 'application/zip');

      if (actorUid) {
        await recordAdminExportHistory({
          actorUid,
          reportType: 'pacote_chatgpt',
          format: 'zip',
          period: exportPeriod,
          recordCount: bundle.files.length,
          detailLevel: 'completo',
          summary: `Exportou Pacote ChatGPT (.zip) com ${bundle.files.length} arquivos sincronizados (${selectedSimulationsForPackage.length} simulações).`,
        });
        onRefreshExportHistory();
        onRefreshAudit();
      }
      setFeedback({
        ok: true,
        text: `Pacote ChatGPT gerado (${bundle.zipFilename} · ${bundle.files.length} arquivos sincronizados). Você também pode baixar qualquer arquivo individual abaixo.`,
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: `Erro ao montar Pacote ChatGPT: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setGeneratingChatGptZip(false);
    }
  };

  const handleDownload = async (format: AdminExportFormat) => {
    if (!canGenerateExports) return;
    setExportingFmt(format);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const baseName = `tevok-${reportType}-${exportPeriod}-${dateSlug}`;

    try {
      if (format === 'pdf') {
        const bytes = buildReportPdfBytes(dataset);
        triggerBrowserFileDownload(`${baseName}.pdf`, bytes, 'application/pdf');
      } else if (format === 'xlsx') {
        const bytes = buildReportXlsxBytes(dataset);
        triggerBrowserFileDownload(
          `${baseName}.xlsx`,
          bytes,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        );
      } else if (format === 'csv') {
        const csv = buildReportCsvString(dataset);
        triggerBrowserFileDownload(`${baseName}.csv`, csv, 'text/csv;charset=utf-8;');
      } else {
        const json = buildReportJsonString(dataset);
        triggerBrowserFileDownload(`${baseName}.json`, json, 'application/json;charset=utf-8;');
      }

      if (actorUid) {
        await recordAdminExportHistory({
          actorUid,
          reportType,
          format,
          period: exportPeriod,
          recordCount: dataset.rows.length,
          detailLevel,
          summary: `Exportou "${dataset.title}" em ${format.toUpperCase()} (${dataset.rows.length} registros).`,
        });
        onRefreshExportHistory();
        onRefreshAudit();
      }
      setFeedback({ ok: true, text: `Relatório ${format.toUpperCase()} gerado (${dataset.rows.length} registros).` });
    } catch (err) {
      setFeedback({
        ok: false,
        text: `Erro ao gerar ${format.toUpperCase()}: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setExportingFmt(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-[#C89E3C]" />
          Central de Relatórios ({ADMIN_REPORT_CATALOG.length} Relatórios) &amp; Pacote ChatGPT
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Gere {ADMIN_REPORT_CATALOG.length} relatórios oficiais (PDF, Excel .xlsx, CSV UTF-8, JSON) ou exporte o pacote sincronizado completo em .zip pronto para análise estratégica no ChatGPT — zero PII sensível.
        </p>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
          feedback.ok
            ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
            : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* EXPORTAR PACOTE PARA ANÁLISE COM CHATGPT (.zip + arquivos individuais) */}
      <section className="rounded-2xl border border-[#C89E3C]/50 bg-gradient-to-br from-[#0C1829] via-[#132540] to-[#0C1829] text-white p-5 space-y-4 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C89E3C]/20 border border-[#C89E3C]/50 text-[#DFB858] text-[10px] font-bold uppercase tracking-wider">
                <Package className="w-3 h-3" />
                Snapshot Único Sincronizado
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                <ShieldCheck className="w-3 h-3" />
                LGPD-Safe · Sem PII/Diários/Senhas
              </span>
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
              Exportar Pacote para Análise com ChatGPT (.zip)
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Empacota em um único arquivo <code className="font-mono text-[#DFB858]">.zip</code> todos os dados do mesmo período ({periodLabelOverride || executiveSnapshot?.periodLabel || exportPeriod}): Dossiê Executivo PDF, Planilha Excel (.xlsx) multi-abas, JSON estruturado, 6 CSVs, Metodologia &amp; Fórmulas, Fontes &amp; Limitações, Simulações selecionadas, Resumo de Infra/Roadmap e o guia pronto <code className="font-mono text-[#DFB858]">00_LEIA_ME_PROMPT_CHATGPT.md</code>.
            </p>
          </div>

          <button
            type="button"
            disabled={!canBuildChatGptPackage || generatingChatGptZip || planningLoading}
            onClick={() => void handleExportChatGptPackage()}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08101C] text-xs font-extrabold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50 shrink-0 shadow-sm"
          >
            <FolderDown className="w-4 h-4" />
            <span>
              {generatingChatGptZip
                ? 'Empacotando .zip...'
                : planningLoading
                  ? 'Carregando base...'
                  : 'Exportar Pacote ChatGPT (.zip)'}
            </span>
          </button>
        </div>

        {/* 8 Deliverables Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] text-slate-200">
          {[
            '00. Prompt & guia de leitura (.md)',
            '01. Dossiê Executivo completo (.pdf)',
            '02. Planilha multi-abas (.xlsx)',
            '03. Dados estruturados (.json)',
            '04. 6 tabelas essenciais (.csv)',
            '05. Metodologia e fórmulas (.md)',
            '06. Fontes e limitações (.md)',
            '07/08. Simulações + Infra/Roadmap',
          ].map((item) => (
            <div
              key={item}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span className="truncate">{item}</span>
            </div>
          ))}
        </div>

        {/* Optional saved simulations selector */}
        {savedSimulations.length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-2">
            <span className="text-[11px] font-semibold text-slate-300 block">
              Simulações salvas incluídas em <code className="font-mono">07_simulacoes_selecionadas.json</code> ({selectedSimulationsForPackage.length}/{savedSimulations.length}):
            </span>
            <div className="flex flex-wrap gap-2">
              {savedSimulations.map((sim) => {
                const checked = !excludedSimIds[sim.id];
                return (
                  <label
                    key={sim.id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                      checked
                        ? 'bg-[#C89E3C]/20 border-[#C89E3C]/60 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setExcludedSimIds((prev) => ({
                          ...prev,
                          [sim.id]: !e.target.checked,
                        }))
                      }
                    />
                    <span className="truncate max-w-[200px]">{sim.name}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Individual file downloads from the exact same generated snapshot */}
        {lastChatGptBundle && (
          <div className="pt-3 border-t border-white/10 space-y-2">
            <button
              type="button"
              onClick={() => setShowIndividualFiles((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFB858] hover:underline cursor-pointer"
            >
              {showIndividualFiles ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>
                Baixar arquivos individuais deste mesmo snapshot ({lastChatGptBundle.files.length} arquivos · {lastChatGptBundle.generatedAtIso.slice(11, 19)} UTC)
              </span>
            </button>
            {showIndividualFiles && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {lastChatGptBundle.files.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() =>
                      triggerBrowserFileDownload(
                        f.path.replace(/\//g, '_'),
                        f.bytes,
                        f.mimeType,
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left flex items-center justify-between gap-2 text-[11px] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-white block truncate">{f.label}</span>
                      <span className="font-mono text-[10px] text-slate-300 truncate block">
                        {f.path} · {(f.bytes.byteLength / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <Download className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Individual 22-Report Builder */}
      <div className="grid sm:grid-cols-3 gap-2.5">
        <select
          aria-label="Tipo de relatório"
          value={reportType}
          onChange={(e) => setReportType(e.target.value as AdminReportTypeId)}
          className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-medium"
        >
          {ADMIN_REPORT_CATALOG.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Período do relatório"
          value={exportPeriod}
          onChange={(e) => setExportPeriod(e.target.value as AnalyticsPeriod)}
          className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="24h">Últimas 24h</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
          <option value="90d">Últimos 90 dias</option>
          <option value="12m">Últimos 12 meses</option>
          <option value="all">Todo o período</option>
          <option value="custom">Período personalizado</option>
        </select>

        <select
          aria-label="Nível de detalhe"
          value={detailLevel}
          onChange={(e) => setDetailLevel(e.target.value as AdminReportDetailLevel)}
          className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="resumido">Detalhamento: Resumido (até 15)</option>
          <option value="padrao">Detalhamento: Padrão (até 100)</option>
          <option value="completo">Detalhamento: Completo (até {appConfig.platformSettings.maxExportRows})</option>
        </select>
      </div>

      {/* Download Buttons */}
      <div className="rounded-2xl border border-[#C89E3C]/40 bg-[#0C1829] text-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#DFB858]">{dataset.title}</h3>
          <p className="text-xs text-slate-300">{dataset.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { fmt: 'pdf' as const, label: 'Baixar PDF', icon: FileText },
              { fmt: 'xlsx' as const, label: 'Excel (.xlsx)', icon: FileSpreadsheet },
              { fmt: 'csv' as const, label: 'CSV (UTF-8)', icon: Download },
              { fmt: 'json' as const, label: 'JSON', icon: Download },
            ] as const
          ).map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.fmt}
                type="button"
                disabled={!canGenerateExports || exportingFmt === btn.fmt}
                onClick={() => void handleDownload(btn.fmt)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08101C] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{exportingFmt === btn.fmt ? 'Gerando...' : btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Preview */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-white">
            Pré-visualização ({dataset.rows.length} registro(s))
          </span>
          <span className="text-slate-500">{dataset.periodLabel}</span>
        </div>

        <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-slate-100 dark:border-slate-800">
          {dataset.summaryKpis.map((k) => (
            <div key={k.label} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] text-xs">
              <span className="text-[10px] text-slate-400 block">{k.label}</span>
              <strong className="font-mono text-slate-900 dark:text-white">{k.value}</strong>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0A1424] text-slate-500 uppercase text-[10px]">
              <tr>
                {dataset.columns.map((col) => (
                  <th key={col.key} className="py-2.5 px-3 whitespace-nowrap">{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {dataset.rows.slice(0, 20).map((row, idx) => (
                <tr key={idx}>
                  {dataset.columns.map((col) => (
                    <td key={col.key} className="py-2 px-3 text-slate-700 dark:text-slate-200 whitespace-nowrap max-w-[240px] truncate">
                      {String(row[col.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
              {dataset.rows.length === 0 && (
                <tr>
                  <td colSpan={Math.max(1, dataset.columns.length)} className="py-6 text-center text-slate-400">
                    Nenhum registro disponível neste filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Export History */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Histórico de Exportações (/admin_reports)
          </h3>
          {exportHistoryLoading && <span className="text-slate-400">Carregando...</span>}
        </div>
        {exportHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhuma exportação registrada ainda.</p>
        ) : (
          <div className="space-y-1.5 text-xs">
            {exportHistory.slice(0, 12).map((h) => (
              <div key={h.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-800 dark:text-slate-100">{h.summary}</span>
                <span className="font-mono text-[10px] text-slate-400">
                  {h.format.toUpperCase()} · {h.createdAtIso.slice(0, 16).replace('T', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
