import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  Database,
  Download,
  FileText,
  History,
  Languages,
  Layers,
  Loader2,
  Lock,
  Network,
  RefreshCw,
  ScrollText,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { playSoundCue } from '../engine/soundEffects';
import {
  APP_COPYRIGHT_FULL,
  APP_RELEASE_DATE,
  APP_VERSION_LABEL,
  PWA_CACHE_SCHEMA_VERSION,
} from '../config/appMeta';
import {
  APP_VERSION_COMPATIBILITY,
  STRUCTURED_CHANGELOG_ENTRIES,
} from '../config/versioning';
import { MANAGED_MODULES } from '../config/adminModules';
import {
  DUPLICATION_AUDIT_ENTRIES,
  MODULE_DETAILED_DOSSIER,
  REORGANIZATION_OPPORTUNITIES,
  REQUIRED_ENV_VAR_NAMES,
} from '../config/technicalDossierData';
import { UsePwaResult } from '../hooks/usePWA';
import { AdminAccessState } from '../services/adminAccess';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  fetchAdminAuditLogs,
  fetchUsersDiagnostics,
  getCachedPublicAppConfig,
  PublicAppConfig,
  savePublicAppConfig,
  subscribePublicAppConfig,
} from '../services/adminConfigService';
import { getCloudArchitectureSummary } from '../services/cloudArchitecture';
import {
  clearSessionLogs,
  getSessionLogs,
  RuntimeLogEntry,
  subscribeSessionLogs,
} from '../services/runtimeLogger';
import { buildAdminIntegrityReport } from '../utils/adminIntegrity';
import {
  buildTechnicalDossier,
  downloadAuditPdf,
} from '../utils/auditPdfGenerator';
import {
  createDefaultPwaSnapshot,
  getSwStatusLabel,
} from '../utils/pwaManager';
import { TeolearnState } from '../types/teolearn';
import { AdminPedagogyAuditTab } from './AdminPedagogyAuditTab';
import { AdminV040ExpansionTab } from './AdminV040ExpansionTab';

type AdminTabId =
  | 'visao_geral'
  | 'pedagogia'
  | 'expansao'
  | 'dossie'
  | 'logs'
  | 'modulos'
  | 'traducoes'
  | 'configuracoes'
  | 'historico'
  | 'usuarios';

interface AdminPanelModuleProps {
  state: TeolearnState;
  pwa?: UsePwaResult;
  adminAccess: AdminAccessState;
  actorUid?: string | null;
  onBack: () => void;
}

const ADMIN_TABS: Array<{ id: AdminTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'visao_geral', label: 'Visão geral', icon: Activity },
  { id: 'pedagogia', label: 'Pedagogia (66 livros)', icon: BookOpen },
  { id: 'expansao', label: 'Expansão v0.4.0', icon: Network },
  { id: 'dossie', label: 'Dossiê técnico', icon: FileText },
  { id: 'logs', label: 'Logs e diagnóstico', icon: Terminal },
  { id: 'modulos', label: 'Módulos', icon: Layers },
  { id: 'traducoes', label: 'Traduções', icon: Languages },
  { id: 'configuracoes', label: 'Configurações', icon: Settings2 },
  { id: 'historico', label: 'Histórico admin', icon: History },
  { id: 'usuarios', label: 'Usuários', icon: Users },
];

const TRANSLATION_CONSUMING_MODULES = [
  'Bíblia Sagrada (leitura principal e comparação)',
  'Laboratório Bíblico (atalho "Ler capítulo" e referências)',
  'Escola Bíblica AT/NT (popovers de versículos)',
  'Perspectivas Teológicas (referências bíblicas)',
  'Atlas Bíblico (citações geográficas)',
  'Bibliomancia, Provérbios e Orações',
];

const UnauthorizedAdminNotice: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div
    data-testid="admin-unauthorized"
    className="max-w-lg mx-auto py-12 px-4 text-center space-y-5"
  >
    <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
      <Lock className="w-6 h-6" />
    </div>
    <div className="space-y-2">
      <h1 className="font-editorial text-2xl font-semibold text-navy-900 dark:text-white">
        Acesso restrito
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Esta área é exclusiva para administradores autorizados do Tevok.
      </p>
    </div>
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>Voltar ao início</span>
    </button>
  </div>
);

export const AdminPanelModule: React.FC<AdminPanelModuleProps> = ({
  state,
  pwa,
  adminAccess,
  actorUid,
  onBack,
}) => {
  if (!adminAccess.isAdmin) {
    return <UnauthorizedAdminNotice onBack={onBack} />;
  }

  return (
    <AuthorizedAdminContent
      state={state}
      pwa={pwa}
      adminAccess={adminAccess}
      actorUid={actorUid}
      onBack={onBack}
    />
  );
};

const AuthorizedAdminContent: React.FC<AdminPanelModuleProps> = ({
  state,
  pwa,
  adminAccess,
  actorUid,
  onBack,
}) => {
  const cloudSummary = getCloudArchitectureSummary();
  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();
  const dossier = useMemo(() => buildTechnicalDossier(state, pwaSnapshot), [state, pwaSnapshot]);
  const integrity = useMemo(() => buildAdminIntegrityReport(state), [state]);

  const [activeTab, setActiveTab] = useState<AdminTabId>('visao_geral');
  const [appConfig, setAppConfig] = useState<PublicAppConfig>(() => getCachedPublicAppConfig());
  const [sessionLogs, setSessionLogs] = useState<RuntimeLogEntry[]>(() => getSessionLogs());
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [auditError, setAuditError] = useState<string>('');
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [usersList, setUsersList] = useState<AdminUserDiagnosticRow[]>([]);
  const [usersError, setUsersError] = useState<string>('');
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [lastPdfGeneratedAt, setLastPdfGeneratedAt] = useState<string>('');
  const [notice, setNotice] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  // Dossier accordion state
  const [openDossierKeys, setOpenDossierKeys] = useState<Record<string, boolean>>({
    visao: true,
    modulos: false,
    duplicacoes: false,
    reorg: false,
    changelog: false,
  });

  // Log filters
  const [logCategoryFilter, setLogCategoryFilter] = useState('todas');
  const [logSeverityFilter, setLogSeverityFilter] = useState('todas');
  const [logModuleFilter, setLogModuleFilter] = useState('');
  const [logPeriodFilter, setLogPeriodFilter] = useState<'todos' | '1h' | '24h'>('todos');

  // Editable config drafts
  const [maintenanceDraft, setMaintenanceDraft] = useState(appConfig.maintenanceMessage);
  const [bannerDraft, setBannerDraft] = useState(appConfig.globalBannerMessage);
  const [translationReasonDraft, setTranslationReasonDraft] = useState(appConfig.translationBlockReason);
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  useEffect(() => subscribePublicAppConfig((cfg) => setAppConfig(cfg)), []);
  useEffect(() => subscribeSessionLogs(() => setSessionLogs(getSessionLogs())), []);

  useEffect(() => {
    setMaintenanceDraft(appConfig.maintenanceMessage);
    setBannerDraft(appConfig.globalBannerMessage);
    setTranslationReasonDraft(appConfig.translationBlockReason);
  }, [appConfig.maintenanceMessage, appConfig.globalBannerMessage, appConfig.translationBlockReason]);

  const loadAuditHistory = async () => {
    setLoadingAudit(true);
    setAuditError('');
    const res = await fetchAdminAuditLogs(60);
    setAuditLogs(res.entries);
    if (res.error) setAuditError(res.error);
    setLoadingAudit(false);
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    setUsersError('');
    const res = await fetchUsersDiagnostics(50);
    setUsersList(res.users);
    if (res.error) setUsersError(res.error);
    setLoadingUsers(false);
  };

  useEffect(() => {
    if ((activeTab === 'historico' || activeTab === 'logs' || activeTab === 'visao_geral') && auditLogs.length === 0 && !auditError) {
      void loadAuditHistory();
    }
    if (activeTab === 'usuarios' && usersList.length === 0 && !usersError) {
      void loadUsers();
    }
  }, [activeTab]);

  const showNotice = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setNotice({ text, kind });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const applyConfigUpdate = async (
    nextPartial: Partial<PublicAppConfig>,
    auditMeta: {
      action: string;
      settingKey: string;
      previousValue: string;
      nextValue: string;
      summary: string;
      category?: string;
      module?: string;
    },
  ) => {
    if (!actorUid) {
      showNotice('Sessão administrativa necessária para salvar alterações no Firestore.', 'err');
      return;
    }
    setIsSavingConfig(true);
    const res = await savePublicAppConfig({ actorUid, nextPartial, auditMeta });
    setIsSavingConfig(false);
    if (res.ok) {
      setAppConfig(res.config);
      showNotice('Configuração salva e registrada no histórico.');
      void loadAuditHistory();
    } else {
      showNotice(`Falha ao salvar: ${res.error ?? 'verifique permissões do Firestore.'}`, 'err');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      playSoundCue('tap', state.preferences.soundEffects);
      await new Promise((resolve) => setTimeout(resolve, 120));
      const fileName = downloadAuditPdf(state, pwaSnapshot);
      const nowLabel = new Date().toLocaleString('pt-BR');
      setLastPdfGeneratedAt(nowLabel);
      playSoundCue('lesson_complete', state.preferences.soundEffects);
      showNotice(`PDF baixado: ${fileName}`);
    } catch {
      showNotice('Erro ao gerar o PDF completo.', 'err');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const sourceLabel =
    adminAccess.source === 'firestore_users'
      ? '/users/{uid}.isAdmin'
      : adminAccess.source === 'firestore_admins'
        ? '/admins/{uid}.isAdmin'
        : adminAccess.source === 'custom_claim'
          ? 'Firebase Custom Claim'
          : adminAccess.source === 'both'
            ? 'Custom Claim + /admins/{uid}'
            : adminAccess.source === 'multiple'
              ? 'Múltiplas fontes verificadas'
              : 'Verificado';

  const filteredSessionLogs = useMemo(() => {
    const nowMs = Date.now();
    return sessionLogs.filter((l) => {
      if (logCategoryFilter !== 'todas' && l.category !== logCategoryFilter) return false;
      if (logSeverityFilter !== 'todas' && l.severity !== logSeverityFilter) return false;
      if (logModuleFilter.trim() && !l.module.toLowerCase().includes(logModuleFilter.trim().toLowerCase())) {
        return false;
      }
      if (logPeriodFilter !== 'todos') {
        const ts = Date.parse(l.timestampIso);
        if (Number.isFinite(ts)) {
          const maxAge = logPeriodFilter === '1h' ? 3_600_000 : 86_400_000;
          if (nowMs - ts > maxAge) return false;
        }
      }
      return true;
    });
  }, [sessionLogs, logCategoryFilter, logSeverityFilter, logModuleFilter, logPeriodFilter]);

  const translationLogs = useMemo(
    () => sessionLogs.filter((l) => l.category === 'translation'),
    [sessionLogs],
  );

  const toggleDossierKey = (key: string) =>
    setOpenDossierKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const activeModulesCount = MANAGED_MODULES.filter((m) => !appConfig.disabledModules.includes(m.id)).length;
  const disabledModulesCount = appConfig.disabledModules.length;
  const recentErrorsCount = sessionLogs.filter((l) => l.severity === 'error').length;

  return (
    <div data-testid="admin-panel" className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
              Central Administrativa
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gold-500/15 border border-gold-400/40 text-gold-700 dark:text-gold-300 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>v{APP_VERSION_LABEL}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Governança, dossiê técnico, logs reais, controle de traduções e diagnóstico operacional · Fonte: {sourceLabel}
          </p>
        </div>
        {notice && (
          <div
            className={`text-xs font-semibold px-3 py-2 rounded-xl border ${
              notice.kind === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {notice.text}
          </div>
        )}
      </header>

      {/* Responsive Tab Navigation */}
      <nav
        aria-label="Áreas da Central Administrativa"
        className="flex gap-1.5 overflow-x-auto md:flex-wrap md:overflow-visible pb-1.5 -mx-1 px-1"
      >
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                  : 'bg-white dark:bg-[#111C30] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-gold-400/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Inline confirmation banner for critical actions */}
      {pendingConfirm && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 space-y-2.5">
          <div className="text-sm font-semibold text-amber-950 dark:text-amber-100">
            {pendingConfirm.title}
          </div>
          <p className="text-xs text-amber-900/90 dark:text-amber-200 leading-relaxed">
            {pendingConfirm.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isSavingConfig}
              onClick={async () => {
                const fn = pendingConfirm.onConfirm;
                setPendingConfirm(null);
                await fn();
              }}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              Confirmar alteração
            </button>
            <button
              type="button"
              onClick={() => setPendingConfirm(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* ==================== 1. VISÃO GERAL ==================== */}
      {activeTab === 'visao_geral' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {[
              { label: 'Versão oficial', value: `v${APP_VERSION_LABEL}`, sub: APP_RELEASE_DATE },
              { label: 'Módulos ativos', value: `${activeModulesCount} / ${MANAGED_MODULES.length}`, sub: `${disabledModulesCount} desativado(s)` },
              { label: 'Traduções remotas', value: appConfig.translationsEnabled ? 'Ativas' : 'Bloqueadas', sub: `${ALL_TRANSLATIONS.length} traduções` },
              { label: 'Erros na sessão', value: String(recentErrorsCount), sub: `${sessionLogs.length} eventos` },
              { label: 'Modo manutenção', value: appConfig.maintenanceMode ? 'Ativo' : 'Desativado', sub: 'Acesso global' },
              { label: 'Firestore', value: pwaSnapshot.isOnline ? 'Conectado' : 'Sem rede', sub: 'Sonda real' },
              { label: 'App Check', value: cloudSummary.appCheckStatus === 'active' ? 'Ativo' : 'Aguardando chave', sub: 'reCAPTCHA v3' },
              { label: 'Integridade', value: integrity.healthy ? 'Saudável' : 'Atenção', sub: `${integrity.counts.achievements}/${integrity.counts.firestoreAchievementCap} conq.` },
            ].map((card) => (
              <div
                key={card.label}
                className="p-3 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-0.5"
              >
                <span className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold block">
                  {card.label}
                </span>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white block">
                  {card.value}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                  {card.sub}
                </span>
              </div>
            ))}
          </div>

          <section
            data-testid="admin-content-integrity-section"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  integrity.healthy
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                }`}>
                  {integrity.healthy ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="font-editorial text-lg font-semibold leading-tight">
                    Auditoria de Conteúdo &amp; Integridade
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Contagens reais AT/NT, Estudos Rápidos, conquistas, equilíbrio pedagógico, migração e limites do Firestore
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(integrity.summaryText);
                    showNotice('Log de auditoria copiado.');
                  } catch {
                    showNotice('Não foi possível copiar o log.', 'err');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                <span>Copiar log de auditoria</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                {
                  label: 'Escola AT',
                  value: `${integrity.counts.otBooks} livros · ${integrity.counts.otStudies} estudos`,
                  sub: `Faixa ${integrity.schoolsAudit.atDistributionRange} · Concl.: ${integrity.userProgressSnapshot.atLessonsCompleted}/${integrity.counts.otStudies}`,
                },
                {
                  label: 'Escola NT',
                  value: `${integrity.counts.ntBooks} livros · ${integrity.counts.ntStudies} estudos`,
                  sub: `Faixa ${integrity.schoolsAudit.ntDistributionRange} · Concl.: ${integrity.userProgressSnapshot.ntLessonsCompleted}/${integrity.counts.ntStudies}`,
                },
                {
                  label: 'Estudos Rápidos AT',
                  value: `${integrity.userProgressSnapshot.atQuickCompleted} / ${integrity.counts.otQuickStudies}`,
                  sub: `${integrity.userProgressSnapshot.atQuickPending} pendentes · +10 XP cada`,
                },
                {
                  label: 'Estudos Rápidos NT',
                  value: `${integrity.userProgressSnapshot.ntQuickCompleted} / ${integrity.counts.ntQuickStudies}`,
                  sub: `${integrity.userProgressSnapshot.ntQuickPending} pendentes · +10 XP cada`,
                },
                {
                  label: 'Conquistas Est. Rápidos',
                  value: `${integrity.userProgressSnapshot.quickAchievementsUnlocked} / ${integrity.userProgressSnapshot.quickAchievementsTotal}`,
                  sub: `${integrity.counts.quickStudyAchievements} cadastradas (5 AT + 5 NT)`,
                },
                {
                  label: 'Equilíbrio Pedagógico',
                  value: `${integrity.schoolsAudit.outOfRangeBooksCount} fora da faixa`,
                  sub: `NT uniforme: ${integrity.schoolsAudit.ntUniformDistributionDetected ? 'Sim' : 'Não'} · Refs inv.: ${integrity.schoolsAudit.invalidRefsTotal}`,
                },
                {
                  label: 'Integridade & Migração',
                  value: `${integrity.schoolsAudit.duplicateIdsTotal} dup. IDs · ${integrity.schoolsAudit.duplicateTitlesTotal} tít.`,
                  sub: `Migração NT: ${integrity.schoolsAudit.legacyMigrationKeysCount} chaves (${integrity.schoolsAudit.brokenLegacyTargetsCount} quebr.)`,
                },
                {
                  label: 'Estudos / Limite Cloud',
                  value: `${integrity.counts.totalSchoolStudies} / ${integrity.counts.firestoreUnitsCap}`,
                  sub: `${integrity.counts.books} livros · ${integrity.schoolsAudit.brokenBookLinksCount} vínculos quebr.`,
                },
                {
                  label: 'Conquistas / Limite',
                  value: `${integrity.counts.achievements} / ${integrity.counts.firestoreAchievementCap}`,
                  sub: `Personagens ${integrity.counts.characters} · Termos ${integrity.counts.terms}`,
                },
                {
                  label: 'Atlas (locais/rotas)',
                  value: `${integrity.counts.atlasLocations} / ${integrity.counts.atlasRoutes}`,
                  sub: `Perspectivas ${integrity.counts.comparativePerspectives} · Lab ${integrity.counts.labStudies}`,
                },
                {
                  label: 'Estudos Rápidos Total',
                  value: `${integrity.counts.totalQuickStudies} cadastrados`,
                  sub: `${integrity.userProgressSnapshot.atQuickCompleted + integrity.userProgressSnapshot.ntQuickCompleted} concl. · ${integrity.userProgressSnapshot.atQuickPending + integrity.userProgressSnapshot.ntQuickPending} pend.`,
                },
                {
                  label: 'Chaves de XP',
                  value: `${integrity.xpCheck.rewardedKeysCount} (${integrity.xpCheck.duplicateRewardKeys} dup.)`,
                  sub: `XP atual: ${integrity.xpCheck.currentXp.toLocaleString('pt-BR')}`,
                },
              ].map((stat) => (
                <div key={stat.label} className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">{stat.label}</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-100 block">{stat.value}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-snug">{stat.sub}</span>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 text-xs">
              {integrity.issues.map((issue, idx) => (
                <li
                  key={`${issue.area}-${idx}`}
                  className={`px-3 py-2 rounded-xl border flex items-start gap-2 ${
                    issue.severity === 'error'
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      : issue.severity === 'warn'
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  }`}
                >
                  <span className="font-semibold shrink-0">{issue.area}:</span>
                  <span>{issue.message}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                <h2 className="font-editorial text-base font-semibold">Conectividade, PWA &amp; Integrações</h2>
              </div>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                pwaSnapshot.isOnline
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}>
                {pwaSnapshot.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span>{pwaSnapshot.isOnline ? 'Conectado' : 'Sem conexão'}</span>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Autenticação &amp; Banco</span>
                <span className="text-slate-700 dark:text-slate-200 block mt-0.5">{cloudSummary.activePersistence}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Service Worker / Cache</span>
                <span className="text-slate-700 dark:text-slate-200 block mt-0.5">
                  {getSwStatusLabel(pwaSnapshot.swStatus)} · Esquema {PWA_CACHE_SCHEMA_VERSION}
                </span>
              </div>
            </div>
            {pwa && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pwa.isCheckingConnectivity}
                  onClick={async () => {
                    const ok = await pwa.recheckConnectivity();
                    showNotice(ok ? 'Conexão confirmada.' : 'Sem conexão ativa.', ok ? 'ok' : 'err');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                  <span>{pwa.isCheckingConnectivity ? 'Testando...' : 'Testar conectividade'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void pwa.checkForUpdates()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                  <span>Checar build / SW</span>
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== 2. DOSSIÊ TÉCNICO ==================== */}
      {activeTab === 'dossie' && (
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#111C30] border border-gold-300/80 dark:border-gold-500/40 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-lg font-semibold">
                  Dossiê Técnico e Funcional Completo
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Versão {dossier.appVersion} ({APP_RELEASE_DATE}) · {APP_VERSION_COMPATIBILITY}
                </p>
                {lastPdfGeneratedAt && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">
                    Última geração de PDF nesta sessão: {lastPdfGeneratedAt}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-400 dark:hover:bg-gold-500 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {isGeneratingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>{isGeneratingPdf ? 'Gerando PDF...' : 'Baixar dossiê completo em PDF'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Documento fonte completo também versionado na raiz do repositório em <code className="font-mono">DOSSIE_TECNICO_TEVOK.md</code> e <code className="font-mono">CHANGELOG.md</code>.
            </p>
          </section>

          {/* Accordion 1: Seções Gerais & Variáveis de Ambiente */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleDossierKey('visao')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]"
            >
              <span className="font-semibold text-sm">Visão geral, arquitetura, segurança e variáveis de ambiente</span>
              {openDossierKeys.visao ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openDossierKeys.visao && (
              <div className="px-5 pb-5 space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                {dossier.sections.map((s) => (
                  <div key={s.number} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{s.number}. {s.title}</h3>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                      {s.bullets.map((b) => (
                        <li key={b.label}>
                          <strong className="text-navy-900 dark:text-gold-200">{b.label}:</strong> {b.value}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800">
                  <strong className="text-navy-900 dark:text-gold-200 block mb-1">Variáveis de ambiente necessárias (somente nomes):</strong>
                  <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 flex flex-wrap gap-1.5">
                    {REQUIRED_ENV_VAR_NAMES.map((v) => (
                      <span key={v} className="px-2 py-0.5 rounded bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700">{v}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Accordion 2: Dossiê Individual dos Módulos */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleDossierKey('modulos')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]"
            >
              <span className="font-semibold text-sm">Módulos documentados individualmente ({MODULE_DETAILED_DOSSIER.length})</span>
              {openDossierKeys.modulos ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openDossierKeys.modulos && (
              <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {MODULE_DETAILED_DOSSIER.map((mod) => (
                  <div key={mod.name} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <strong className="text-slate-900 dark:text-white">{mod.name}</strong>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 shrink-0">
                        {mod.status}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{mod.features}</p>
                    <p className="text-[11px] text-slate-500"><strong>Arquivos:</strong> <code className="font-mono">{mod.files}</code></p>
                    <p className="text-[11px] text-slate-500"><strong>Persistência:</strong> {mod.persistence}</p>
                    <p className="text-[11px] text-slate-500"><strong>Integrações:</strong> {mod.integrations}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Accordion 3: Mapeamento de Duplicações */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleDossierKey('duplicacoes')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]"
            >
              <span className="font-semibold text-sm">Mapeamento de funcionalidades repetidas ({DUPLICATION_AUDIT_ENTRIES.length})</span>
              {openDossierKeys.duplicacoes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openDossierKeys.duplicacoes && (
              <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
                {DUPLICATION_AUDIT_ENTRIES.map((d) => (
                  <div key={d.area} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 dark:text-white">{d.area}</strong>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                        Risco {d.risk}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{d.diagnosis}</p>
                    <p className="text-[11px] text-slate-500"><strong>Arquivos:</strong> {d.files}</p>
                    <p className="text-[11px] text-gold-700 dark:text-gold-300"><strong>Recomendação:</strong> {d.recommendation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Accordion 4: Oportunidades de Reorganização */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleDossierKey('reorg')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]"
            >
              <span className="font-semibold text-sm">Oportunidades de reorganização (somente propostas)</span>
              {openDossierKeys.reorg ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openDossierKeys.reorg && (
              <ul className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1.5 text-xs list-disc list-inside text-slate-600 dark:text-slate-300">
                {REORGANIZATION_OPPORTUNITIES.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Accordion 5: Changelog estruturado */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleDossierKey('changelog')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02]"
            >
              <span className="font-semibold text-sm">Changelog estruturado (v{APP_VERSION_LABEL}) e histórico de versões</span>
              {openDossierKeys.changelog ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openDossierKeys.changelog && (
              <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
                {STRUCTURED_CHANGELOG_ENTRIES.map((c, idx) => (
                  <div key={`${c.version}-${idx}`} className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">{c.category}</span>
                      <span className="text-[11px] text-slate-500">· {c.module} · Impacto {c.impact}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-200">{c.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. LOGS E DIAGNÓSTICO ==================== */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg font-semibold">Logs da Sessão Atual (em memória)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Captura real de erros de execução, Firestore e traduções desta sessão. Tokens, chaves e e-mails são ocultados automaticamente.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(JSON.stringify(filteredSessionLogs, null, 2));
                      showNotice('Logs copiados.');
                    } catch {
                      showNotice('Não foi possível copiar.', 'err');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar log</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(filteredSessionLogs, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `tevok-logs-sessao-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearSessionLogs();
                    showNotice('Logs locais da sessão limpos.');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Limpar sessão
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={logCategoryFilter}
                onChange={(e) => setLogCategoryFilter(e.target.value)}
                aria-label="Filtrar por categoria"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
              >
                <option value="todas">Todas categorias</option>
                {['runtime', 'load', 'auth', 'firestore', 'translation', 'integration', 'navigation', 'component', 'admin', 'config'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={logSeverityFilter}
                onChange={(e) => setLogSeverityFilter(e.target.value)}
                aria-label="Filtrar por gravidade"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
              >
                <option value="todas">Todas gravidades</option>
                <option value="info">Info</option>
                <option value="warn">Aviso</option>
                <option value="error">Erro</option>
              </select>
              <select
                value={logPeriodFilter}
                onChange={(e) => setLogPeriodFilter(e.target.value as 'todos' | '1h' | '24h')}
                aria-label="Filtrar por período"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
              >
                <option value="todos">Todo o período</option>
                <option value="1h">Última hora</option>
                <option value="24h">Últimas 24h</option>
              </select>
              <input
                value={logModuleFilter}
                onChange={(e) => setLogModuleFilter(e.target.value)}
                placeholder="Filtrar módulo..."
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
              />
            </div>

            {filteredSessionLogs.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                Nenhum evento real registrado nesta sessão com os filtros atuais.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto">
                {filteredSessionLogs.map((l) => (
                  <div
                    key={l.id}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      l.severity === 'error'
                        ? 'bg-rose-50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800'
                        : l.severity === 'warn'
                          ? 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800'
                          : 'bg-slate-50 dark:bg-navy-950/60 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase">
                        [{l.severity}] {l.category} · {l.module}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {new Date(l.timestampIso).toLocaleString('pt-BR')} · {l.id}
                      </span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200">{l.message}</p>
                    {l.technicalDetails && (
                      <p className="font-mono text-[11px] text-slate-500 break-all">{l.technicalDetails}</p>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(JSON.stringify(l, null, 2));
                          showNotice('Detalhes do evento copiados.');
                        } catch {
                          showNotice('Não foi possível copiar.', 'err');
                        }
                      }}
                      className="text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                    >
                      Copiar detalhes
                    </button>
                  </div>
                ))}
              </div>
            )}

            {(logCategoryFilter !== 'todas' || logSeverityFilter !== 'todas' || logModuleFilter || logPeriodFilter !== 'todos') && (
              <button
                type="button"
                onClick={() => {
                  setLogCategoryFilter('todas');
                  setLogSeverityFilter('todas');
                  setLogModuleFilter('');
                  setLogPeriodFilter('todos');
                }}
                className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </section>
        </div>
      )}

      {/* ==================== 4. GERENCIAMENTO DE MÓDULOS ==================== */}
      {activeTab === 'modulos' && (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            Módulos essenciais (Início, Perfil, Configurações e Central Administrativa) ficam protegidos contra desativação acidental. Os demais módulos respeitam <code className="font-mono">/public_meta/app_config.disabledModules</code> e exibem tela informativa caso um usuário tente acessá-los diretamente.
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MANAGED_MODULES.map((m) => {
              const disabled = appConfig.disabledModules.includes(m.id);
              return (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{m.name}</h3>
                        <span className="text-[11px] text-slate-500">{m.category} · <code className="font-mono">{m.id}</code></span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold shrink-0 ${
                        m.essential
                          ? 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                          : disabled
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {m.essential ? 'Essencial' : disabled ? 'Desativado' : 'Ativo'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{m.description}</p>
                    <p className="text-[11px] text-slate-500"><strong>Dependências:</strong> {m.dependencies.join(', ')}</p>
                    <p className="text-[11px] text-slate-500"><strong>Arquivos:</strong> <code className="font-mono">{m.mainFiles.join(', ')}</code></p>
                  </div>
                  {!m.essential && (
                    <button
                      type="button"
                      disabled={isSavingConfig}
                      onClick={() => {
                        const nextList = disabled
                          ? appConfig.disabledModules.filter((id) => id !== m.id)
                          : [...appConfig.disabledModules, m.id];
                        setPendingConfirm({
                          title: disabled ? `Reativar módulo "${m.name}"?` : `Desativar módulo "${m.name}"?`,
                          description: disabled
                            ? 'O módulo voltará a ficar acessível imediatamente para os usuários.'
                            : 'Enquanto desativado, o acesso direto ao módulo exibirá um aviso de indisponibilidade temporária.',
                          onConfirm: () =>
                            applyConfigUpdate(
                              { disabledModules: nextList },
                              {
                                action: disabled ? 'enable_module' : 'disable_module',
                                settingKey: `module:${m.id}`,
                                previousValue: disabled ? 'disabled' : 'enabled',
                                nextValue: disabled ? 'enabled' : 'disabled',
                                summary: `${disabled ? 'Reativou' : 'Desativou'} o módulo ${m.name} (${m.id}).`,
                                category: 'config',
                                module: m.id,
                              },
                            ),
                        });
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer disabled:opacity-60 ${
                        disabled
                          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                          : 'border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                      }`}
                    >
                      {disabled ? 'Reativar módulo' : 'Desativar módulo'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 5. CONTROLE DE TRADUÇÕES ==================== */}
      {activeTab === 'traducoes' && (
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-lg font-semibold">Controle Global de Traduções Bíblicas</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  O Tevok utiliza o serviço central <code className="font-mono">bibleLibrary.ts</code> para baixar sob demanda as {ALL_TRANSLATIONS.length} traduções bíblicas em português (jsDelivr / GitHub Raw → IndexedDB). Não há API de tradução paga.
                </p>
              </div>
              <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                appConfig.translationsEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}>
                {appConfig.translationsEnabled ? 'Downloads liberados' : 'Bloqueio ativo'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                Mensagem exibida quando novos downloads estiverem bloqueados
              </label>
              <textarea
                rows={2}
                value={translationReasonDraft}
                onChange={(e) => setTranslationReasonDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isSavingConfig}
                onClick={() => {
                  const nextVal = !appConfig.translationsEnabled;
                  setPendingConfirm({
                    title: nextVal ? 'Liberar downloads de traduções?' : 'Bloquear novos downloads de traduções?',
                    description: nextVal
                      ? 'Novas traduções voltarão a ser baixadas normalmente sob demanda.'
                      : 'Novos fetch() externos em bibleLibrary.ts serão interrompidos imediatamente. Traduções já salvas em IndexedDB NÃO serão apagadas.',
                    onConfirm: () =>
                      applyConfigUpdate(
                        {
                          translationsEnabled: nextVal,
                          translationBlockReason: translationReasonDraft.trim(),
                        },
                        {
                          action: nextVal ? 'enable_translations' : 'disable_translations',
                          settingKey: 'translationsEnabled',
                          previousValue: String(appConfig.translationsEnabled),
                          nextValue: String(nextVal),
                          summary: nextVal
                            ? 'Liberou novos downloads de traduções bíblicas.'
                            : 'Bloqueou temporariamente novos downloads de traduções bíblicas.',
                          category: 'translation',
                          module: 'bibleLibrary',
                        },
                      ),
                  });
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                  appConfig.translationsEnabled
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {appConfig.translationsEnabled ? 'Desativar traduções' : 'Ativar traduções'}
              </button>
              {appConfig.updatedAtIso && (
                <span className="text-[11px] text-slate-500">
                  Última atualização global: {new Date(appConfig.updatedAtIso).toLocaleString('pt-BR')}
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              <strong className="text-slate-900 dark:text-white block">Módulos que utilizam o sistema de traduções:</strong>
              <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-300">
                {TRANSLATION_CONSUMING_MODULES.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 text-xs">
              <strong className="text-slate-900 dark:text-white block">Eventos de tradução nesta sessão ({translationLogs.length})</strong>
              {translationLogs.length === 0 ? (
                <p className="text-slate-500">Nenhum erro ou bloqueio de tradução registrado nesta sessão.</p>
              ) : (
                <ul className="space-y-1">
                  {translationLogs.map((l) => (
                    <li key={l.id} className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800">
                      <span className="font-mono text-[10px]">{new Date(l.timestampIso).toLocaleTimeString('pt-BR')}</span> — {l.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== 6. CONFIGURAÇÕES GLOBAIS ==================== */}
      {activeTab === 'configuracoes' && (
        <div className="space-y-3">
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Modo de manutenção</h3>
                <p className="text-slate-500">Bloqueia temporariamente o uso comum exibindo aviso amigável. Administradores mantêm acesso.</p>
              </div>
              <span className={`px-2 py-0.5 rounded font-semibold ${appConfig.maintenanceMode ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'}`}>
                {appConfig.maintenanceMode ? 'Ativo' : 'Desativado'}
              </span>
            </div>
            <textarea
              rows={2}
              value={maintenanceDraft}
              onChange={(e) => setMaintenanceDraft(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
            />
            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() => {
                const nextVal = !appConfig.maintenanceMode;
                setPendingConfirm({
                  title: nextVal ? 'Ativar modo de manutenção?' : 'Desativar modo de manutenção?',
                  description: nextVal
                    ? 'Usuários não administradores verão a tela de manutenção até que seja desativado.'
                    : 'O aplicativo voltará a ficar disponível para todos os usuários.',
                  onConfirm: () =>
                    applyConfigUpdate(
                      { maintenanceMode: nextVal, maintenanceMessage: maintenanceDraft.trim() },
                      {
                        action: nextVal ? 'enable_maintenance' : 'disable_maintenance',
                        settingKey: 'maintenanceMode',
                        previousValue: String(appConfig.maintenanceMode),
                        nextValue: String(nextVal),
                        summary: nextVal ? 'Ativou modo de manutenção.' : 'Desativou modo de manutenção.',
                      },
                    ),
                });
              }}
              className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold cursor-pointer disabled:opacity-60"
            >
              {appConfig.maintenanceMode ? 'Desativar manutenção' : 'Ativar manutenção'}
            </button>
          </section>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Mensagem global de aviso</h3>
                <p className="text-slate-500">Exibe uma faixa discreta no topo do aplicativo para todos os usuários autenticados.</p>
              </div>
              <span className="font-mono text-[11px]">{appConfig.globalBannerEnabled ? 'Visível' : 'Oculto'}</span>
            </div>
            <input
              value={bannerDraft}
              onChange={(e) => setBannerDraft(e.target.value)}
              placeholder="Ex.: Nova atualização bíblica disponível nesta semana..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isSavingConfig}
                onClick={() =>
                  void applyConfigUpdate(
                    { globalBannerEnabled: true, globalBannerMessage: bannerDraft.trim() },
                    {
                      action: 'show_global_banner',
                      settingKey: 'globalBannerMessage',
                      previousValue: appConfig.globalBannerMessage,
                      nextValue: bannerDraft.trim(),
                      summary: 'Publicou mensagem global de aviso.',
                    },
                  )
                }
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold cursor-pointer disabled:opacity-60"
              >
                Publicar aviso
              </button>
              {appConfig.globalBannerEnabled && (
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() =>
                    void applyConfigUpdate(
                      { globalBannerEnabled: false },
                      {
                        action: 'hide_global_banner',
                        settingKey: 'globalBannerEnabled',
                        previousValue: 'true',
                        nextValue: 'false',
                        summary: 'Ocultou mensagem global de aviso.',
                      },
                    )
                  }
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  Ocultar aviso
                </button>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                key: 'experimentalFeaturesEnabled' as const,
                title: 'Funcionalidades experimentais',
                desc: 'Sinalizador global para recursos em validação controlada.',
                value: appConfig.experimentalFeaturesEnabled,
              },
              {
                key: 'changelogHighlightVisible' as const,
                title: 'Destaque de novidades',
                desc: 'Controla se o aviso da versão atual fica habilitado.',
                value: appConfig.changelogHighlightVisible,
              },
            ].map((item) => (
              <div key={item.key} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-slate-500 mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() =>
                    void applyConfigUpdate(
                      { [item.key]: !item.value },
                      {
                        action: `toggle_${item.key}`,
                        settingKey: item.key,
                        previousValue: String(item.value),
                        nextValue: String(!item.value),
                        summary: `${!item.value ? 'Ativou' : 'Desativou'} ${item.title}.`,
                      },
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                    item.value
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {item.value ? 'Ativo' : 'Inativo'}
                </button>
              </div>
            ))}
          </div>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Nível de diagnóstico</h3>
              <p className="text-slate-500">Define o nível de detalhe dos diagnósticos registrados em sessão.</p>
            </div>
            <div className="flex gap-2">
              {(['basic', 'detailed'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() =>
                    void applyConfigUpdate(
                      { diagnosticsLevel: lvl },
                      {
                        action: 'set_diagnostics_level',
                        settingKey: 'diagnosticsLevel',
                        previousValue: appConfig.diagnosticsLevel,
                        nextValue: lvl,
                        summary: `Alterou nível de diagnóstico para ${lvl}.`,
                      },
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                    appConfig.diagnosticsLevel === lvl
                      ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {lvl === 'basic' ? 'Básico' : 'Detalhado'}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== 7. HISTÓRICO ADMIN ==================== */}
      {activeTab === 'historico' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-lg font-semibold">Histórico de Atividades Administrativas</h2>
              <p className="text-xs text-slate-500">Registros persistidos e imutáveis na coleção <code className="font-mono">/admin_logs</code>.</p>
            </div>
            <button
              type="button"
              onClick={() => void loadAuditHistory()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
          {auditError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200">
              Não foi possível carregar /admin_logs: {auditError}
            </div>
          )}
          {auditLogs.length === 0 && !loadingAudit && !auditError ? (
            <p className="text-xs text-slate-500">Nenhuma atividade administrativa registrada ainda.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {auditLogs.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {a.summary || a.action}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {a.createdAtIso ? new Date(a.createdAtIso).toLocaleString('pt-BR') : 'sem data'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span><strong>Admin UID:</strong> <code className="font-mono">{a.actorUid.slice(0, 12)}…</code></span>
                    {a.settingKey && <span><strong>Chave:</strong> <code className="font-mono">{a.settingKey}</code></span>}
                    {a.previousValue !== undefined && <span><strong>Antes:</strong> {a.previousValue || '—'}</span>}
                    {a.nextValue !== undefined && <span><strong>Depois:</strong> {a.nextValue || '—'}</span>}
                    <span><strong>Resultado:</strong> {a.result}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== 8. USUÁRIOS (SEM PII) ==================== */}
      {activeTab === 'usuarios' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-lg font-semibold">Diagnóstico Geral de Usuários (sem PII)</h2>
              <p className="text-xs text-slate-500">
                Consulta limitada aos primeiros 50 documentos de <code className="font-mono">/users</code>. E-mails, tokens e conteúdos privados nunca são expostos aqui. Nenhuma ação destrutiva está disponível nesta área.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
          {usersError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200">
              Não foi possível listar /users: {usersError}
            </div>
          )}
          {usersList.length === 0 && !loadingUsers && !usersError ? (
            <p className="text-xs text-slate-500">Nenhum documento retornado nesta sessão.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">UID</th>
                    <th className="py-2 pr-3 font-semibold">Nome exibido</th>
                    <th className="py-2 pr-3 font-semibold">Slot ativo</th>
                    <th className="py-2 pr-3 font-semibold">Schema</th>
                    <th className="py-2 pr-3 font-semibold">Admin</th>
                    <th className="py-2 font-semibold">Cadastro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {usersList.map((u) => (
                    <tr key={u.uid}>
                      <td className="py-2 pr-3 font-mono text-[11px]">{u.uid}</td>
                      <td className="py-2 pr-3">{u.displayName}</td>
                      <td className="py-2 pr-3 font-mono text-[11px]">{u.activeProfileSlot || '—'}</td>
                      <td className="py-2 pr-3 font-mono">v{u.schemaVersion}</td>
                      <td className="py-2 pr-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${u.isAdmin ? 'bg-gold-500/20 text-gold-700 dark:text-gold-300' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'}`}>
                          {u.isAdmin ? 'Sim' : 'Não'}
                        </span>
                      </td>
                      <td className="py-2 text-[11px] text-slate-500">
                        {u.createdAtIso ? new Date(u.createdAtIso).toLocaleDateString('pt-BR') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'pedagogia' && <AdminPedagogyAuditTab />}
      {activeTab === 'expansao' && <AdminV040ExpansionTab />}

      <footer className="text-center text-[11px] text-slate-400 pt-2">
        <ScrollText className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
        {APP_COPYRIGHT_FULL}
      </footer>
    </div>
  );
};
