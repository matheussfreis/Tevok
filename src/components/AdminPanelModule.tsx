import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  Bell,
  BookHeart,
  BookOpen,
  FileSpreadsheet,
  History,
  Languages,
  Layers,
  ListChecks,
  Lock,
  Menu,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import type { DocumentSnapshot } from 'firebase/firestore';
import { APP_VERSION_LABEL } from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import {
  ADMIN_ROLE_DEFINITIONS,
  AdminAccessState,
  AdminPermissionId,
  hasAdminPermission,
} from '../services/adminAccess';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  fetchAdminAuditLogs,
  getCachedPublicAppConfig,
  loadPublicAppConfig,
  PublicAppConfig,
  subscribePublicAppConfig,
} from '../services/adminConfigService';
import {
  AdminExportHistoryEntry,
  fetchAdminExportHistory,
  fetchLeaderboardPublicOverview,
  fetchPaginatedAdminUsers,
  fetchPersistentDiagnosticErrors,
  PersistentErrorLogEntry,
} from '../services/adminManagementService';
import { fetchAdminAnalyticsRows } from '../services/analyticsService';
import {
  listUserRecognitionsAdmin,
  type UserRecognitionRecord,
} from '../services/communityRecognitionService';
import {
  clearSessionLogs,
  getSessionLogs,
  RuntimeLogEntry,
  subscribeSessionLogs,
} from '../services/runtimeLogger';
import { TeolearnState } from '../types/teolearn';
import {
  aggregateAnalyticsByPeriod,
  AnalyticsPeriod,
  AnalyticsUserDailyDoc,
} from '../utils/analyticsAggregation';
import { AdminAnalyticsFullTab } from './admin/AdminAnalyticsFullTab';
import { AdminGamificationTab } from './admin/AdminGamificationTab';
import {
  AdminGlobalSearchModal,
  AdminSearchTarget,
} from './admin/AdminGlobalSearchModal';
import { AdminGovernanceTab } from './admin/AdminGovernanceTab';
import { AdminModulesTab } from './admin/AdminModulesTab';
import { AdminNotificationsDiagnosticsTab } from './admin/AdminNotificationsDiagnosticsTab';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminTasksCollectiblesTab } from './admin/AdminTasksCollectiblesTab';
import { AdminTranslationsContentTab } from './admin/AdminTranslationsContentTab';
import { AdminUsersTab } from './admin/AdminUsersTab';

export type AdminAreaId =
  | 'visao_geral'
  | 'usuarios'
  | 'analytics'
  | 'modulos'
  | 'conquistas_xp'
  | 'tarefas_jornadas'
  | 'colecionaveis'
  | 'traducoes'
  | 'conteudos'
  | 'notificacoes'
  | 'diagnosticos'
  | 'logs_auditoria'
  | 'configuracoes'
  | 'relatorios_exportacoes';

interface AdminPanelModuleProps {
  state: TeolearnState;
  pwa?: UsePwaResult;
  adminAccess: AdminAccessState;
  actorUid?: string | null;
  onBack: () => void;
}

interface AdminNavItem {
  id: AdminAreaId;
  label: string;
  group: 'Operação' | 'Conteúdo' | 'Governança';
  icon: React.ComponentType<{ className?: string }>;
  requiredPermissions: AdminPermissionId[];
}

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { id: 'visao_geral', label: 'Visão Geral', group: 'Operação', icon: Activity, requiredPermissions: ['overview:view'] },
  { id: 'usuarios', label: 'Usuários', group: 'Operação', icon: Users, requiredPermissions: ['users:view'] },
  { id: 'analytics', label: 'Analytics', group: 'Operação', icon: BarChart3, requiredPermissions: ['analytics:view'] },
  { id: 'modulos', label: 'Módulos', group: 'Operação', icon: Layers, requiredPermissions: ['modules:manage'] },
  {
    id: 'conquistas_xp',
    label: 'Conquistas e XP',
    group: 'Conteúdo',
    icon: Award,
    requiredPermissions: ['users:manage_achievements', 'users:manage_xp', 'users:view'],
  },
  { id: 'tarefas_jornadas', label: 'Tarefas e Jornadas', group: 'Conteúdo', icon: ListChecks, requiredPermissions: ['tasks_collectibles:view'] },
  { id: 'colecionaveis', label: 'Colecionáveis', group: 'Conteúdo', icon: BookHeart, requiredPermissions: ['tasks_collectibles:view'] },
  { id: 'traducoes', label: 'Traduções', group: 'Conteúdo', icon: Languages, requiredPermissions: ['translations:manage'] },
  { id: 'conteudos', label: 'Conteúdos', group: 'Conteúdo', icon: BookOpen, requiredPermissions: ['content:manage'] },
  { id: 'notificacoes', label: 'Notificações', group: 'Governança', icon: Bell, requiredPermissions: ['notifications:manage'] },
  { id: 'diagnosticos', label: 'Diagnósticos', group: 'Governança', icon: Terminal, requiredPermissions: ['diagnostics:view'] },
  { id: 'logs_auditoria', label: 'Logs e Auditoria', group: 'Governança', icon: History, requiredPermissions: ['logs:view'] },
  { id: 'configuracoes', label: 'Configurações', group: 'Governança', icon: Settings2, requiredPermissions: ['settings:manage', 'permissions:manage', 'overview:view'] },
  { id: 'relatorios_exportacoes', label: 'Relatórios e Exportações', group: 'Governança', icon: FileSpreadsheet, requiredPermissions: ['exports:generate'] },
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
    <AuthorizedAdminCommandCenter
      state={state}
      pwa={pwa}
      adminAccess={adminAccess}
      actorUid={actorUid ?? null}
      onBack={onBack}
    />
  );
};

const AuthorizedAdminCommandCenter: React.FC<{
  state: TeolearnState;
  pwa?: UsePwaResult;
  adminAccess: AdminAccessState;
  actorUid: string | null;
  onBack: () => void;
}> = ({ state, pwa, adminAccess, actorUid, onBack }) => {
  const todayStr = useLocalDateKey();

  const visibleNavItems = useMemo(
    () =>
      ADMIN_NAV_ITEMS.filter((item) =>
        item.requiredPermissions.some((p) => hasAdminPermission(adminAccess, p)),
      ),
    [adminAccess],
  );

  const [activeArea, setActiveArea] = useState<AdminAreaId>(
    () => visibleNavItems[0]?.id ?? 'visao_geral',
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Global App Config & Session Logs
  const [appConfig, setAppConfig] = useState<PublicAppConfig>(() => getCachedPublicAppConfig());
  const [sessionLogs, setSessionLogs] = useState<RuntimeLogEntry[]>(() => getSessionLogs());

  // Users pagination
  const [users, setUsers] = useState<AdminUserDiagnosticRow[]>([]);
  const [usersCursor, setUsersCursor] = useState<DocumentSnapshot | null>(null);
  const [usersHasMore, setUsersHasMore] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUserHint, setSelectedUserHint] = useState<string | null>(null);

  // Analytics
  const [analyticsPeriod, setAnalyticsPeriod] = useState<AnalyticsPeriod>('30d');
  const [analyticsRows, setAnalyticsRows] = useState<AnalyticsUserDailyDoc[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [lastUpdatedIso, setLastUpdatedIso] = useState<string | null>(null);

  // Leaderboard, Recognitions, Errors, Audit, Exports
  const [leaderboardEntries, setLeaderboardEntries] = useState<
    Awaited<ReturnType<typeof fetchLeaderboardPublicOverview>>['entries']
  >([]);
  const [recognitions, setRecognitions] = useState<UserRecognitionRecord[]>([]);
  const [persistentErrors, setPersistentErrors] = useState<PersistentErrorLogEntry[]>([]);
  const [persistentErrorsLoading, setPersistentErrorsLoading] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [exportHistory, setExportHistory] = useState<AdminExportHistoryEntry[]>([]);
  const [exportHistoryLoading, setExportHistoryLoading] = useState(false);

  useEffect(() => subscribePublicAppConfig(setAppConfig), []);
  useEffect(() => subscribeSessionLogs(() => setSessionLogs(getSessionLogs())), []);

  // Keyboard shortcut Cmd/Ctrl+K for global admin search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadAnalytics = useCallback(async (forceRefresh = false) => {
    setAnalyticsLoading(true);
    try {
      const rows = await fetchAdminAnalyticsRows(180, forceRefresh);
      setAnalyticsRows(rows);
      setLastUpdatedIso(new Date().toISOString());
    } catch {
      // fail-silent
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const loadUsersFirstPage = useCallback(async () => {
    setUsersLoading(true);
    const res = await fetchPaginatedAdminUsers({ pageSize: 25 });
    setUsers(res.users);
    setUsersCursor(res.lastDoc);
    setUsersHasMore(res.hasMore);
    setUsersLoading(false);
  }, []);

  const loadMoreUsers = useCallback(async () => {
    if (!usersCursor || usersLoading) return;
    setUsersLoading(true);
    const res = await fetchPaginatedAdminUsers({ pageSize: 25, cursor: usersCursor });
    setUsers((prev) => {
      const seen = new Set(prev.map((u) => u.uid));
      const added = res.users.filter((u) => !seen.has(u.uid));
      return [...prev, ...added];
    });
    setUsersCursor(res.lastDoc);
    setUsersHasMore(res.hasMore);
    setUsersLoading(false);
  }, [usersCursor, usersLoading]);

  const loadAudit = useCallback(async () => {
    setAuditLoading(true);
    const res = await fetchAdminAuditLogs(80);
    setAuditLogs(res.entries);
    setAuditLoading(false);
  }, []);

  const loadPersistentErrors = useCallback(async () => {
    setPersistentErrorsLoading(true);
    const res = await fetchPersistentDiagnosticErrors(50);
    setPersistentErrors(res.errors);
    setPersistentErrorsLoading(false);
  }, []);

  const loadLeaderboardAndRecognitions = useCallback(async () => {
    const [lbRes, recList] = await Promise.all([
      fetchLeaderboardPublicOverview(100),
      listUserRecognitionsAdmin(50).catch(() => []),
    ]);
    setLeaderboardEntries(lbRes.entries);
    setRecognitions(recList);
  }, []);

  const loadExportHistory = useCallback(async () => {
    setExportHistoryLoading(true);
    const res = await fetchAdminExportHistory(30);
    setExportHistory(res.entries);
    setExportHistoryLoading(false);
  }, []);

  // Initial load on Command Center open (bounded, quota-respecting)
  useEffect(() => {
    void loadPublicAppConfig();
    void loadAnalytics(false);
    void loadUsersFirstPage();
    void loadAudit();
    void loadPersistentErrors();
    void loadLeaderboardAndRecognitions();
  }, [
    loadAnalytics,
    loadUsersFirstPage,
    loadAudit,
    loadPersistentErrors,
    loadLeaderboardAndRecognitions,
  ]);

  useEffect(() => {
    if (activeArea === 'relatorios_exportacoes' && exportHistory.length === 0) {
      void loadExportHistory();
    }
  }, [activeArea, exportHistory.length, loadExportHistory]);

  const analyticsSummary = useMemo(
    () => aggregateAnalyticsByPeriod(analyticsRows, analyticsPeriod, todayStr),
    [analyticsRows, analyticsPeriod, todayStr],
  );

  const leaderboardByUid = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of leaderboardEntries) {
      if (e.ownerUid) {
        map[e.ownerUid] = Math.max(map[e.ownerUid] ?? 0, e.xp);
      }
    }
    return map;
  }, [leaderboardEntries]);

  const roleLabel =
    ADMIN_ROLE_DEFINITIONS[adminAccess.role ?? 'super_admin']?.label ?? 'Administrador';
  const currentAreaMeta =
    ADMIN_NAV_ITEMS.find((i) => i.id === activeArea) ?? ADMIN_NAV_ITEMS[0];

  const handleGlobalSearchSelect = (target: AdminSearchTarget) => {
    const nextTab = target.tabId as AdminAreaId;
    if (visibleNavItems.some((item) => item.id === nextTab)) {
      setActiveArea(nextTab);
    }
    if (target.selectUserUid) {
      setSelectedUserHint(target.selectUserUid);
    }
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <div data-testid="admin-panel" className="min-h-[82vh] pb-12">
      {/* Top Command Bar */}
      <header className="rounded-2xl bg-[#0C1829] text-white border border-[#C89E3C]/30 p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Sair do Admin</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-base sm:text-lg font-bold text-white truncate">
                Central Administrativa Tevok
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#C89E3C]/20 border border-[#C89E3C]/50 text-[#DFB858] text-[10px] font-bold shrink-0">
                v{APP_VERSION_LABEL}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span>{roleLabel} · {currentAreaMeta.label}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex-1 sm:flex-initial min-h-[38px] inline-flex items-center gap-2 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-slate-200 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#DFB858]" />
            <span>Busca global (Ctrl+K)...</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void loadAnalytics(true);
              void loadUsersFirstPage();
              void loadAudit();
              void loadPersistentErrors();
            }}
            aria-label="Sincronizar dados do painel"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-[#DFB858] ${analyticsLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Abrir navegação administrativa"
            className="lg:hidden min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-[#C89E3C] text-[#08101C] text-xs font-bold cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Áreas ({visibleNavItems.length})</span>
          </button>
        </div>
      </header>

      {/* Main Responsive Workspace: Desktop Sidebar + Main Content */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Mobile Collapsible Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navegação Mobile da Central Administrativa"
            className="lg:hidden w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5"
          >
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeArea === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveArea(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold text-left cursor-pointer ${
                    active
                      ? 'bg-[#0C1829] text-[#DFB858]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3 space-y-4 sticky top-4">
          {(['Operação', 'Conteúdo', 'Governança'] as const).map((groupName) => {
            const items = visibleNavItems.filter((i) => i.group === groupName);
            if (items.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1">
                <span className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {groupName}
                </span>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeArea === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveArea(item.id)}
                      className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0C1829] text-[#DFB858] shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#DFB858]' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        {/* Active Area Canvas */}
        <main className="flex-1 min-w-0 w-full">
          {activeArea === 'visao_geral' && (
            <AdminOverviewTab
              period={analyticsPeriod}
              onChangePeriod={setAnalyticsPeriod}
              analyticsSummary={analyticsSummary}
              analyticsLoading={analyticsLoading}
              users={users}
              leaderboardCount={leaderboardEntries.length}
              appConfig={appConfig}
              persistentErrors={persistentErrors}
              auditLogs={auditLogs}
              lastUpdatedIso={lastUpdatedIso}
              onRefresh={() => {
                void loadAnalytics(true);
                void loadAudit();
                void loadPersistentErrors();
              }}
              onNavigateTab={(tabId) => setActiveArea(tabId as AdminAreaId)}
            />
          )}

          {activeArea === 'usuarios' && (
            <AdminUsersTab
              actorUid={actorUid}
              users={users}
              usersLoading={usersLoading}
              usersHasMore={usersHasMore}
              leaderboardByUid={leaderboardByUid}
              selectedUidHint={selectedUserHint}
              canManageXp={hasAdminPermission(adminAccess, 'users:manage_xp')}
              canManageAchievements={hasAdminPermission(adminAccess, 'users:manage_achievements')}
              canSuspend={hasAdminPermission(adminAccess, 'users:suspend')}
              canRepair={hasAdminPermission(adminAccess, 'diagnostics:repair')}
              onLoadMore={() => void loadMoreUsers()}
              onRefreshUsers={() => void loadUsersFirstPage()}
              onAuditChanged={() => void loadAudit()}
            />
          )}

          {activeArea === 'analytics' && (
            <AdminAnalyticsFullTab
              period={analyticsPeriod}
              onChangePeriod={setAnalyticsPeriod}
              summary={analyticsSummary}
              loading={analyticsLoading}
              onRefresh={() => void loadAnalytics(true)}
              onOpenExports={() => setActiveArea('relatorios_exportacoes')}
            />
          )}

          {activeArea === 'modulos' && (
            <AdminModulesTab
              actorUid={actorUid}
              appConfig={appConfig}
              analyticsSummary={analyticsSummary}
              canManageModules={hasAdminPermission(adminAccess, 'modules:manage')}
              onConfigSaved={setAppConfig}
              onAuditChanged={() => void loadAudit()}
            />
          )}

          {activeArea === 'conquistas_xp' && (
            <AdminGamificationTab
              actorUid={actorUid}
              users={users}
              recognitions={recognitions}
              leaderboardEntries={leaderboardEntries}
              canManageXp={hasAdminPermission(adminAccess, 'users:manage_xp')}
              canManageAchievements={hasAdminPermission(adminAccess, 'users:manage_achievements')}
              onRefreshRecognitions={() => void loadLeaderboardAndRecognitions()}
              onAuditChanged={() => void loadAudit()}
            />
          )}

          {(activeArea === 'tarefas_jornadas' || activeArea === 'colecionaveis') && (
            <AdminTasksCollectiblesTab
              mode={activeArea}
              actorUid={actorUid}
              appConfig={appConfig}
              analyticsSummary={analyticsSummary}
              canManageContent={hasAdminPermission(adminAccess, 'content:manage')}
              onConfigSaved={setAppConfig}
              onAuditChanged={() => void loadAudit()}
            />
          )}

          {(activeArea === 'traducoes' || activeArea === 'conteudos') && (
            <AdminTranslationsContentTab
              mode={activeArea}
              actorUid={actorUid}
              appConfig={appConfig}
              sessionLogs={sessionLogs}
              canManageTranslations={hasAdminPermission(adminAccess, 'translations:manage')}
              canManageContent={hasAdminPermission(adminAccess, 'content:manage')}
              onConfigSaved={setAppConfig}
              onAuditChanged={() => void loadAudit()}
            />
          )}

          {(activeArea === 'notificacoes' || activeArea === 'diagnosticos') && (
            <AdminNotificationsDiagnosticsTab
              mode={activeArea}
              state={state}
              actorUid={actorUid}
              appConfig={appConfig}
              users={users}
              sessionLogs={sessionLogs}
              persistentErrors={persistentErrors}
              persistentErrorsLoading={persistentErrorsLoading}
              canManageNotifications={hasAdminPermission(adminAccess, 'notifications:manage')}
              canRepair={hasAdminPermission(adminAccess, 'diagnostics:repair')}
              onConfigSaved={setAppConfig}
              onAuditChanged={() => void loadAudit()}
              onRefreshPersistentErrors={() => void loadPersistentErrors()}
              onClearSessionLogs={() => clearSessionLogs()}
            />
          )}

          {(activeArea === 'logs_auditoria' ||
            activeArea === 'configuracoes' ||
            activeArea === 'relatorios_exportacoes') && (
            <AdminGovernanceTab
              mode={activeArea}
              state={state}
              pwa={pwa}
              adminAccess={adminAccess}
              actorUid={actorUid}
              appConfig={appConfig}
              auditLogs={auditLogs}
              auditLoading={auditLoading}
              analyticsSummary={analyticsSummary}
              analyticsPeriod={analyticsPeriod}
              users={users}
              leaderboardEntries={leaderboardEntries}
              sessionLogs={sessionLogs}
              persistentErrors={persistentErrors}
              exportHistory={exportHistory}
              exportHistoryLoading={exportHistoryLoading}
              canRevertLogs={hasAdminPermission(adminAccess, 'logs:revert')}
              canManageSettings={hasAdminPermission(adminAccess, 'settings:manage')}
              canManagePermissions={hasAdminPermission(adminAccess, 'permissions:manage')}
              canGenerateExports={hasAdminPermission(adminAccess, 'exports:generate')}
              onConfigSaved={setAppConfig}
              onRefreshAudit={() => void loadAudit()}
              onRefreshExportHistory={() => void loadExportHistory()}
            />
          )}
        </main>
      </div>

      <AdminGlobalSearchModal
        open={searchOpen}
        users={users}
        auditLogs={auditLogs}
        onClose={() => setSearchOpen(false)}
        onSelectTarget={handleGlobalSearchSelect}
      />
    </div>
  );
};
