import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardCopy,
  Code2,
  FileCode2,
  Info,
  Megaphone,
  RefreshCw,
  ShieldAlert,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import { APP_VERSION_LABEL } from '../../config/appMeta';
import { NOTIFICATION_CATEGORY_META } from '../../engine/notificationPrefs';
import {
  AdminUserDiagnosticRow,
  PublicAppConfig,
  savePublicAppConfig,
} from '../../services/adminConfigService';
import {
  AdminUserFullInspection,
  buildPublicUserHandle,
  inspectAdminUserDetail,
  PersistentErrorLogEntry,
  updateDiagnosticErrorStatus,
} from '../../services/adminManagementService';
import { RuntimeLogEntry } from '../../services/runtimeLogger';
import { TeolearnState } from '../../types/teolearn';
import { buildAdminIntegrityReport } from '../../utils/adminIntegrity';
import {
  analyzeUserIntegrity,
  executeSafeIntegrityRepair,
  IntegrityIssue,
  IntegritySimulationPreview,
  simulateIntegrityRepair,
} from '../../utils/adminIntegrityRepair';
import { AdminSimulationModal } from './AdminSimulationModal';

interface AdminNotificationsDiagnosticsTabProps {
  mode: 'notificacoes' | 'diagnosticos';
  state: TeolearnState;
  actorUid: string | null;
  appConfig: PublicAppConfig;
  users: AdminUserDiagnosticRow[];
  sessionLogs: RuntimeLogEntry[];
  persistentErrors: PersistentErrorLogEntry[];
  persistentErrorsLoading: boolean;
  canManageNotifications: boolean;
  canRepair: boolean;
  onConfigSaved: (next: PublicAppConfig) => void;
  onAuditChanged: () => void;
  onRefreshPersistentErrors: () => void;
  onClearSessionLogs: () => void;
}

export const AdminNotificationsDiagnosticsTab: React.FC<
  AdminNotificationsDiagnosticsTabProps
> = ({
  mode,
  state,
  actorUid,
  appConfig,
  users,
  sessionLogs,
  persistentErrors,
  persistentErrorsLoading,
  canManageNotifications,
  canRepair,
  onConfigSaved,
  onAuditChanged,
  onRefreshPersistentErrors,
  onClearSessionLogs,
}) => {
  const [bannerDraft, setBannerDraft] = useState(appConfig.globalBannerMessage);
  const [savingNotif, setSavingNotif] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Diagnostics filters
  const [severityFilter, setSeverityFilter] = useState<'todas' | 'error' | 'warn' | 'info'>('todas');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'open' | 'analyzing' | 'resolved'>('todos');
  const [moduleFilter, setModuleFilter] = useState('');
  const [adminNoteDrafts, setAdminNoteDrafts] = useState<Record<string, string>>({});
  const [updatingErrorId, setUpdatingErrorId] = useState<string | null>(null);

  // Guided Integrity Repair state
  const [repairTargetUid, setRepairTargetUid] = useState('');
  const [repairInspection, setRepairInspection] = useState<AdminUserFullInspection | null>(null);
  const [repairIssues, setRepairIssues] = useState<IntegrityIssue[] | null>(null);
  const [selectedRepairIds, setSelectedRepairIds] = useState<string[]>([]);
  const [repairLoading, setRepairLoading] = useState(false);
  const [repairSim, setRepairSim] = useState<IntegritySimulationPreview | null>(null);
  const [repairBusy, setRepairBusy] = useState(false);

  const systemIntegrity = useMemo(() => buildAdminIntegrityReport(state), [state]);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(`${label} copiado para a área de transferência.`);
    } catch {
      setFeedback('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  if (mode === 'notificacoes') {
    const toggleCategory = async (catId: string, catLabel: string) => {
      if (!actorUid || !canManageNotifications) return;
      const disabledSet = new Set(appConfig.disabledNotificationCategories ?? []);
      const wasDisabled = disabledSet.has(catId);
      if (wasDisabled) disabledSet.delete(catId);
      else disabledSet.add(catId);

      setSavingNotif(true);
      const res = await savePublicAppConfig({
        actorUid,
        nextPartial: { disabledNotificationCategories: Array.from(disabledSet) },
        auditMeta: {
          action: 'toggle_notification_category',
          settingKey: `disabledNotificationCategories.${catId}`,
          previousValue: wasDisabled ? 'disabled' : 'enabled',
          nextValue: wasDisabled ? 'enabled' : 'disabled',
          category: 'notifications',
          module: 'notificacoes',
          summary: `${wasDisabled ? 'Reativou' : 'Silenciou'} categoria de notificação interna "${catLabel}".`,
        },
      });
      setSavingNotif(false);
      if (res.ok) {
        onConfigSaved(res.config);
        onAuditChanged();
        setFeedback(`Categoria "${catLabel}" atualizada globalmente.`);
      }
    };

    const saveBanner = async (enabled: boolean) => {
      if (!actorUid || !canManageNotifications) return;
      setSavingNotif(true);
      const res = await savePublicAppConfig({
        actorUid,
        nextPartial: {
          globalBannerEnabled: enabled,
          globalBannerMessage: bannerDraft.trim().slice(0, 300),
        },
        auditMeta: {
          action: 'update_global_banner',
          settingKey: 'globalBanner',
          previousValue: `${appConfig.globalBannerEnabled}`,
          nextValue: `${enabled}`,
          category: 'notifications',
          module: 'notificacoes',
          summary: `${enabled ? 'Publicou' : 'Desativou'} aviso global na Central Interna.`,
        },
      });
      setSavingNotif(false);
      if (res.ok) {
        onConfigSaved(res.config);
        onAuditChanged();
        setFeedback(enabled ? 'Aviso global publicado.' : 'Aviso global desativado.');
      }
    };

    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#C89E3C]" />
            Central de Notificações &amp; Avisos Globais
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controle das categorias da Central Interna de Notificações e publicação de comunicados oficiais para todos os usuários.
          </p>
        </div>

        <div className="rounded-2xl border border-sky-300/60 dark:border-sky-700/50 bg-sky-50/70 dark:bg-sky-950/20 p-3.5 flex items-start gap-2.5 text-xs text-sky-900 dark:text-sky-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
          <div>
            <strong>Escopo real de entrega:</strong> O Tevok utiliza a <strong>Central Interna de Notificações</strong> dentro do aplicativo (sincronizada via <code className="font-mono">/public_meta/app_config</code> e motor local). Não há servidor externo de Push Notifications (FCM), portanto nenhuma configuração promete envio em segundo plano fora do app.
          </div>
        </div>

        {feedback && (
          <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Global Banner Publisher */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#C89E3C]" />
              Aviso Global no Topo do Aplicativo
            </h3>
            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
              appConfig.globalBannerEnabled
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
            }`}>
              {appConfig.globalBannerEnabled ? 'Visível agora' : 'Oculto'}
            </span>
          </div>

          <textarea
            rows={2}
            value={bannerDraft}
            onChange={(e) => setBannerDraft(e.target.value)}
            maxLength={300}
            placeholder="Digite um aviso claro para os estudantes (ex.: Novos estudos disponíveis ou aviso de manutenção programada)..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] px-3 py-2 text-xs"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!canManageNotifications || savingNotif || !bannerDraft.trim()}
              onClick={() => void saveBanner(true)}
              className="min-h-[38px] px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Publicar / atualizar aviso
            </button>
            <button
              type="button"
              disabled={!canManageNotifications || savingNotif || !appConfig.globalBannerEnabled}
              onClick={() => void saveBanner(false)}
              className="min-h-[38px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Desativar aviso
            </button>
          </div>
        </section>

        {/* Global Notification Categories */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Categorias da Central Interna ({NOTIFICATION_CATEGORY_META.length})
          </h3>
          <p className="text-xs text-slate-500">
            Categorias silenciadas globalmente deixam de exibir lembretes na Central Interna dos usuários sem alterar suas preferências individuais salvas.
          </p>
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
            {NOTIFICATION_CATEGORY_META.map((cat) => {
              const disabled = (appConfig.disabledNotificationCategories ?? []).includes(cat.id);
              return (
                <div
                  key={cat.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white">{cat.label}</div>
                    <div className="text-[11px] text-slate-500">{cat.description}</div>
                  </div>
                  <button
                    type="button"
                    disabled={!canManageNotifications || savingNotif}
                    onClick={() => void toggleCategory(cat.id, cat.label)}
                    className={`min-h-[34px] px-3 rounded-lg border text-[11px] font-semibold shrink-0 cursor-pointer disabled:opacity-50 ${
                      disabled
                        ? 'border-rose-300 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : 'border-emerald-300 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {disabled ? 'Silenciada' : 'Ativa'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ==================== DIAGNÓSTICOS ====================
  const filteredPersistent = persistentErrors.filter((e) => {
    if (severityFilter !== 'todas' && e.severity !== severityFilter) return false;
    if (statusFilter !== 'todos' && e.status !== statusFilter) return false;
    if (
      moduleFilter.trim() &&
      !e.module.toLowerCase().includes(moduleFilter.trim().toLowerCase()) &&
      !e.message.toLowerCase().includes(moduleFilter.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredSession = sessionLogs.filter((l) => {
    if (severityFilter !== 'todas' && l.severity !== severityFilter) return false;
    if (
      moduleFilter.trim() &&
      !l.module.toLowerCase().includes(moduleFilter.trim().toLowerCase()) &&
      !l.message.toLowerCase().includes(moduleFilter.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const buildDiagnosticPayloadForItem = (item: {
    timestampIso: string;
    severity: string;
    category: string;
    module: string;
    message: string;
    errorCode?: string;
    technicalDetails?: string;
    status?: string;
    appVersion?: string;
  }) => {
    const detailsText = [
      `TEVOK — Detalhes do Diagnóstico (v${item.appVersion || APP_VERSION_LABEL})`,
      `Data/Hora: ${item.timestampIso}`,
      `Severidade: ${item.severity.toUpperCase()} | Categoria: ${item.category} | Módulo: ${item.module}`,
      item.errorCode ? `Código: ${item.errorCode}` : null,
      item.status ? `Estado: ${item.status}` : null,
      `Mensagem: ${item.message}`,
      item.technicalDetails ? `Detalhes técnicos: ${item.technicalDetails}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const codeBlock = JSON.stringify(
      {
        app: 'Tevok',
        version: item.appVersion || APP_VERSION_LABEL,
        ts: item.timestampIso,
        severity: item.severity,
        category: item.category,
        module: item.module,
        code: item.errorCode ?? 'NONE',
        status: item.status ?? 'session',
        message: item.message,
        details: item.technicalDetails ?? '',
      },
      null,
      2,
    );

    const summaryText = `[Tevok v${item.appVersion || APP_VERSION_LABEL}] [${item.severity.toUpperCase()}] (${item.module}${item.errorCode ? `/${item.errorCode}` : ''}): ${item.message}`;
    return { detailsText, codeBlock, summaryText };
  };

  const handleUpdateErrorStatus = async (
    errId: string,
    status: 'open' | 'analyzing' | 'resolved',
  ) => {
    if (!actorUid || !canRepair) return;
    setUpdatingErrorId(errId);
    const note = adminNoteDrafts[errId] ?? '';
    const res = await updateDiagnosticErrorStatus({
      errorId: errId,
      status,
      adminNote: note,
      actorUid,
    });
    setUpdatingErrorId(null);
    if (res.ok) {
      setFeedback(`Ocorrência atualizada para "${status}".`);
      onRefreshPersistentErrors();
    } else {
      setFeedback(`Falha ao atualizar ocorrência: ${res.error}`);
    }
  };

  const handleAnalyzeSelectedUser = async (uid: string) => {
    setRepairTargetUid(uid);
    if (!uid) {
      setRepairInspection(null);
      setRepairIssues(null);
      return;
    }
    setRepairLoading(true);
    const res = await inspectAdminUserDetail(uid);
    setRepairLoading(false);
    if (res.data) {
      setRepairInspection(res.data);
      const issues = analyzeUserIntegrity(res.data);
      setRepairIssues(issues);
      setSelectedRepairIds(issues.filter((i) => i.autoRepairable).map((i) => i.id));
    } else {
      setFeedback(`Erro ao inspecionar usuário: ${res.error ?? 'indisponível'}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#C89E3C]" />
            Diagnósticos, Erros Sanitizados &amp; Reparo Guiado
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitoramento de erros persistentes em <code className="font-mono">/admin_error_logs</code>, logs locais da sessão, auditoria de integridade e reparo seguro por usuário.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshPersistentErrors}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-[#C89E3C]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${persistentErrorsLoading ? 'animate-spin' : ''}`} />
          <span>Atualizar ocorrências</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* System Integrity Card + Global Diagnostic Copy Buttons */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {systemIntegrity.healthy ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-amber-500" />
            )}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Saúde Estrutural dos Catálogos: {systemIntegrity.healthy ? 'Íntegra' : 'Atenção'}
              </h3>
              <span className="text-[11px] text-slate-500">
                {systemIntegrity.counts.totalSchoolStudies} estudos AT/NT · {systemIntegrity.counts.achievements}/{systemIntegrity.counts.firestoreAchievementCap} conquistas · {systemIntegrity.counts.formationTopics} temas Formação · {systemIntegrity.counts.collectiblesTotal} colecionáveis
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => void copyToClipboard(systemIntegrity.summaryText, 'Detalhes técnicos')}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
            >
              <ClipboardCopy className="w-3.5 h-3.5 text-[#C89E3C]" />
              <span>Copiar detalhes</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void copyToClipboard(
                  JSON.stringify(
                    {
                      version: APP_VERSION_LABEL,
                      healthy: systemIntegrity.healthy,
                      counts: systemIntegrity.counts,
                      schoolsAudit: systemIntegrity.schoolsAudit,
                      openPersistentErrors: persistentErrors.filter((e) => e.status !== 'resolved').length,
                      sessionErrors: sessionLogs.filter((l) => l.severity === 'error').length,
                    },
                    null,
                    2,
                  ),
                  'Código de diagnóstico',
                )
              }
              className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-[#C89E3C]" />
              <span>Copiar código de diagnóstico</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void copyToClipboard(
                  `[Tevok v${APP_VERSION_LABEL}] Saúde: ${systemIntegrity.healthy ? 'OK' : 'Atenção'} | Erros abertos: ${persistentErrors.filter((e) => e.status !== 'resolved').length} | Sessão: ${sessionLogs.filter((l) => l.severity === 'error').length} erro(s)`,
                  'Resumo técnico',
                )
              }
              className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#C89E3C]" />
              <span>Copiar resumo técnico</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="grid sm:grid-cols-3 gap-2.5">
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as 'todas' | 'error' | 'warn' | 'info')}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="todas">Severidade: Todas</option>
          <option value="error">Apenas Erros</option>
          <option value="warn">Apenas Alertas</option>
          <option value="info">Informativos</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'todos' | 'open' | 'analyzing' | 'resolved')}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="todos">Estado: Todos</option>
          <option value="open">Abertos</option>
          <option value="analyzing">Em análise</option>
          <option value="resolved">Resolvidos</option>
        </select>
        <input
          type="text"
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          placeholder="Filtrar por módulo ou mensagem..."
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        />
      </div>

      {/* Persistent Error Logs */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Erros Persistentes no Firestore ({filteredPersistent.length})
        </h3>
        {filteredPersistent.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhuma ocorrência persistente encontrada para estes filtros.</p>
        ) : (
          <div className="space-y-3">
            {filteredPersistent.map((err) => {
              const copyPayloads = buildDiagnosticPayloadForItem(err);
              return (
                <div
                  key={err.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        err.severity === 'error'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}>
                        {err.severity}
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                        {err.module}
                      </span>
                      {err.errorCode && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px]">
                          {err.errorCode}
                        </span>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      err.status === 'resolved'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : err.status === 'analyzing'
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}>
                      {err.status === 'resolved' ? 'Resolvido' : err.status === 'analyzing' ? 'Em análise' : 'Aberto'}
                    </span>
                  </div>

                  <p className="text-slate-800 dark:text-slate-100 font-medium">{err.message}</p>
                  {err.technicalDetails && (
                    <pre className="text-[11px] font-mono bg-white dark:bg-[#08101C] border border-slate-200 dark:border-slate-800 rounded-lg p-2 overflow-x-auto text-slate-600 dark:text-slate-300">
                      {err.technicalDetails}
                    </pre>
                  )}

                  {/* 3 Required Copy Buttons per incident */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void copyToClipboard(copyPayloads.detailsText, 'Detalhes')}
                      className="min-h-[30px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      Copiar detalhes
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyToClipboard(copyPayloads.codeBlock, 'Código de diagnóstico')}
                      className="min-h-[30px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      Copiar código de diagnóstico
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyToClipboard(copyPayloads.summaryText, 'Resumo técnico')}
                      className="min-h-[30px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium cursor-pointer"
                    >
                      Copiar resumo técnico
                    </button>
                  </div>

                  {canRepair && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={adminNoteDrafts[err.id] ?? err.adminNote ?? ''}
                        onChange={(e) =>
                          setAdminNoteDrafts((prev) => ({ ...prev, [err.id]: e.target.value }))
                        }
                        placeholder="Nota técnica interna (opcional)..."
                        className="flex-1 min-h-[34px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#08101C] text-[11px]"
                      />
                      <div className="flex gap-1.5">
                        {(['open', 'analyzing', 'resolved'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={updatingErrorId === err.id}
                            onClick={() => void handleUpdateErrorStatus(err.id, st)}
                            className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                              err.status === st
                                ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#8E6A18] dark:text-[#DFB858]'
                                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {st === 'open' ? 'Aberto' : st === 'analyzing' ? 'Analisar' : 'Resolver'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Local Session Logs */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Logs em Memória desta Sessão ({filteredSession.length})
          </h3>
          <button
            type="button"
            onClick={onClearSessionLogs}
            className="min-h-[32px] inline-flex items-center gap-1 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpar sessão</span>
          </button>
        </div>
        {filteredSession.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhum evento de sessão para os filtros aplicados.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1 text-xs">
            {filteredSession.slice(0, 40).map((log) => {
              const p = buildDiagnosticPayloadForItem(log);
              return (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                      <span className={log.severity === 'error' ? 'text-rose-500 font-bold' : ''}>
                        {log.severity.toUpperCase()}
                      </span>
                      <span>{log.module}</span>
                      <span>{log.timestampIso.slice(11, 19)}</span>
                    </div>
                    <div className="text-slate-800 dark:text-slate-100 truncate">{log.message}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(p.codeBlock, 'Código do evento')}
                    className="min-h-[30px] px-2 rounded-lg border border-slate-300 dark:border-slate-700 text-[10px] font-semibold cursor-pointer"
                  >
                    Copiar código
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Guided User Integrity Repair */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Wrench className="w-4 h-4 text-[#C89E3C]" />
          Verificação e Reparo Guiado por Usuário
        </h3>
        <p className="text-xs text-slate-500">
          Selecione visualmente um estudante para verificar duplicidades de conquistas/colecionáveis, IDs legados ou piso de XP, com simulação obrigatória antes de gravar.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={repairTargetUid}
            onChange={(e) => void handleAnalyzeSelectedUser(e.target.value)}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
          >
            <option value="">Selecione um usuário para auditar...</option>
            {users.map((u) => (
              <option key={u.uid} value={u.uid}>
                {u.displayName} ({buildPublicUserHandle(u.uid)})
              </option>
            ))}
          </select>
        </div>

        {repairLoading && <p className="text-xs text-slate-500">Auditando estrutura do perfil...</p>}

        {repairInspection && repairIssues && (
          <div className="space-y-2.5 pt-2">
            {repairIssues.length === 0 ? (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Nenhuma inconsistência encontrada no perfil de {repairInspection.displayName}.</span>
              </div>
            ) : (
              <>
                {repairIssues.map((issue) => (
                  <label
                    key={issue.id}
                    className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={!issue.autoRepairable || !canRepair}
                      checked={selectedRepairIds.includes(issue.id)}
                      onChange={(e) => {
                        setSelectedRepairIds((prev) =>
                          e.target.checked ? [...prev, issue.id] : prev.filter((x) => x !== issue.id),
                        );
                      }}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-slate-900 dark:text-white">{issue.title}</strong>
                        <span className="text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-300">
                          {issue.autoRepairable ? 'Reparável' : 'Informativo'}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{issue.impactDescription}</p>
                      <p className="text-[11px] text-slate-400">Causa provável: {issue.probableCause}</p>
                    </div>
                  </label>
                ))}

                {canRepair && selectedRepairIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRepairSim(
                        simulateIntegrityRepair(repairInspection, repairIssues, selectedRepairIds),
                      )
                    }
                    className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] text-xs font-semibold cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Simular reparo seguro ({selectedRepairIds.length})</span>
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </section>

      <AdminSimulationModal
        open={Boolean(repairSim)}
        title="Simulação de Reparo Seguro de Integridade"
        actionLabel="Corrigir inconsistências selecionadas"
        targetLabel={repairSim ? `${repairSim.targetName} (${buildPublicUserHandle(repairSim.targetUid)})` : ''}
        affectedFields={repairSim?.affectedBuckets ?? []}
        xpBefore={repairSim?.xpBefore}
        xpAfter={repairSim?.xpAfter}
        xpDelta={repairSim?.xpDelta}
        details={repairSim?.plannedFixes ?? []}
        warnings={repairSim?.risks ?? []}
        busy={repairBusy}
        confirmText="Executar reparo auditado"
        onClose={() => setRepairSim(null)}
        onConfirm={async (reason) => {
          if (!actorUid || !repairInspection || !repairIssues) return;
          setRepairBusy(true);
          const res = await executeSafeIntegrityRepair({
            actorUid,
            inspection: repairInspection,
            issues: repairIssues,
            selectedIssueIds: selectedRepairIds,
            justification: reason,
          });
          setRepairBusy(false);
          setRepairSim(null);
          setFeedback(res.ok ? res.message : res.error ?? 'Erro ao reparar.');
          if (res.ok) {
            onAuditChanged();
            void handleAnalyzeSelectedUser(repairInspection.uid);
          }
        }}
      />
    </div>
  );
};
