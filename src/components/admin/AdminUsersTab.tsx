import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  Coins,
  Eye,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  Wrench,
  X,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../../data/achievementsData';
import { AdminUserDiagnosticRow } from '../../services/adminConfigService';
import {
  AdminUserFullInspection,
  AdminUserMutationSimulation,
  buildPublicUserHandle,
  executeAdminUserIntervention,
  inspectAdminUserDetail,
  simulateAdminUserIntervention,
} from '../../services/adminManagementService';
import {
  analyzeUserIntegrity,
  executeSafeIntegrityRepair,
  IntegrityIssue,
  IntegritySimulationPreview,
  simulateIntegrityRepair,
} from '../../utils/adminIntegrityRepair';
import { AdminSimulationModal } from './AdminSimulationModal';

interface AdminUsersTabProps {
  actorUid: string | null;
  users: AdminUserDiagnosticRow[];
  usersLoading: boolean;
  usersHasMore: boolean;
  leaderboardByUid: Record<string, number>;
  selectedUidHint?: string | null;
  canManageXp: boolean;
  canManageAchievements: boolean;
  canSuspend: boolean;
  canRepair: boolean;
  onLoadMore: () => void;
  onRefreshUsers: () => void;
  onAuditChanged: () => void;
}

type StatusFilter = 'todos' | 'active' | 'suspended' | 'admin';
type DetailSubTab = 'resumo' | 'progresso' | 'xp_conquistas' | 'tarefas_col' | 'historico';

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  actorUid,
  users,
  usersLoading,
  usersHasMore,
  leaderboardByUid,
  selectedUidHint,
  canManageXp,
  canManageAchievements,
  canSuspend,
  canRepair,
  onLoadMore,
  onRefreshUsers,
  onAuditChanged,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [selectedUid, setSelectedUid] = useState<string | null>(selectedUidHint ?? null);
  const [detailTab, setDetailTab] = useState<DetailSubTab>('resumo');

  const [inspection, setInspection] = useState<AdminUserFullInspection | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Visual intervention form states
  const [xpDeltaInput, setXpDeltaInput] = useState<number>(50);
  const [achSearch, setAchSearch] = useState('');
  const [selectedGrantAchId, setSelectedGrantAchId] = useState(ALL_ACHIEVEMENTS[0]?.id ?? '');
  const [selectedRevokeAchId, setSelectedRevokeAchId] = useState('');
  const [includeAchXp, setIncludeAchXp] = useState(true);

  // Dry-run modal state for user intervention
  const [pendingSim, setPendingSim] = useState<{
    action:
      | 'grant_achievement'
      | 'revoke_achievement'
      | 'adjust_xp'
      | 'suspend_account'
      | 'reactivate_account';
    achievementId?: string;
    xpDelta?: number;
    sim: AdminUserMutationSimulation;
  } | null>(null);
  const [mutating, setMutating] = useState(false);

  // Integrity repair state
  const [integrityIssues, setIntegrityIssues] = useState<IntegrityIssue[] | null>(null);
  const [selectedRepairIds, setSelectedRepairIds] = useState<string[]>([]);
  const [repairSim, setRepairSim] = useState<IntegritySimulationPreview | null>(null);
  const [repairBusy, setRepairBusy] = useState(false);

  useEffect(() => {
    if (selectedUidHint) {
      setSelectedUid(selectedUidHint);
    }
  }, [selectedUidHint]);

  const loadInspection = async (uid: string, slot?: string) => {
    setInspectLoading(true);
    setInspectError(null);
    setIntegrityIssues(null);
    setFeedback(null);
    const res = await inspectAdminUserDetail(uid, slot);
    setInspectLoading(false);
    if (!res.data) {
      setInspection(null);
      setInspectError(res.error ?? 'Falha ao carregar detalhes do usuário.');
      return;
    }
    setInspection(res.data);
    if (res.data.progress.unlockedAchievementIds.length > 0) {
      setSelectedRevokeAchId(res.data.progress.unlockedAchievementIds[0]);
    } else {
      setSelectedRevokeAchId('');
    }
  };

  useEffect(() => {
    if (!selectedUid) {
      setInspection(null);
      return;
    }
    void loadInspection(selectedUid);
  }, [selectedUid]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'active' && u.accountStatus === 'suspended') return false;
      if (statusFilter === 'suspended' && u.accountStatus !== 'suspended') return false;
      if (statusFilter === 'admin' && !u.isAdmin) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        buildPublicUserHandle(u.uid).toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  const achievementChoices = useMemo(() => {
    const q = achSearch.trim().toLowerCase();
    const list = q
      ? ALL_ACHIEVEMENTS.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            (a.category ?? '').toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q),
        )
      : ALL_ACHIEVEMENTS;
    return list.slice(0, 60);
  }, [achSearch]);

  const openSimulation = (
    action:
      | 'grant_achievement'
      | 'revoke_achievement'
      | 'adjust_xp'
      | 'suspend_account'
      | 'reactivate_account',
    extra?: { achievementId?: string; xpDelta?: number },
  ) => {
    if (!inspection) return;
    const sim = simulateAdminUserIntervention({
      inspection,
      action,
      achievementId: extra?.achievementId,
      xpDelta: extra?.xpDelta,
      includeAchievementXp: includeAchXp,
    });
    setPendingSim({
      action,
      achievementId: extra?.achievementId,
      xpDelta: extra?.xpDelta,
      sim,
    });
  };

  const handleConfirmSimulation = async (reason: string) => {
    if (!pendingSim || !inspection || !actorUid) return;
    setMutating(true);
    const res = await executeAdminUserIntervention({
      actorUid,
      inspection,
      action: pendingSim.action,
      reason,
      achievementId: pendingSim.achievementId,
      xpDelta: pendingSim.xpDelta,
      includeAchievementXp: includeAchXp,
    });
    setMutating(false);
    setPendingSim(null);
    setFeedback({
      ok: res.ok,
      text: res.ok ? res.message : res.error ?? res.message,
    });
    if (res.ok) {
      await loadInspection(inspection.uid, inspection.activeProfile?.slot);
      onRefreshUsers();
      onAuditChanged();
    }
  };

  const runIntegrityScan = () => {
    if (!inspection) return;
    const lbXp = leaderboardByUid[inspection.uid] ?? null;
    const found = analyzeUserIntegrity(inspection, lbXp);
    setIntegrityIssues(found);
    setSelectedRepairIds(found.filter((i) => i.autoRepairable).map((i) => i.id));
  };

  const openRepairSimulation = () => {
    if (!inspection || !integrityIssues) return;
    const sim = simulateIntegrityRepair(
      inspection,
      integrityIssues,
      selectedRepairIds,
    );
    setRepairSim(sim);
  };

  const handleConfirmRepair = async (reason: string) => {
    if (!inspection || !integrityIssues || !actorUid) return;
    setRepairBusy(true);
    const res = await executeSafeIntegrityRepair({
      actorUid,
      inspection,
      issues: integrityIssues,
      selectedIssueIds: selectedRepairIds,
      justification: reason,
    });
    setRepairBusy(false);
    setRepairSim(null);
    setFeedback({
      ok: res.ok,
      text: res.ok ? res.message : res.error ?? res.message,
    });
    if (res.ok) {
      await loadInspection(inspection.uid, inspection.activeProfile?.slot);
      onAuditChanged();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
            Gestão de Usuários &amp; Intervenções Auditadas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Seleção visual sem digitação manual de UID · Diários privados e e-mails PII permanecem ocultos por LGPD
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshUsers}
          disabled={usersLoading}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${usersLoading ? 'animate-spin' : ''}`} />
          <span>Atualizar lista</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar usuário por nome ou identificador TVK-..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['todos', 'Todos'],
              ['active', 'Ativos'],
              ['suspended', 'Suspensos'],
              ['admin', 'Admins'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStatusFilter(id)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer border ${
                statusFilter === id
                  ? 'bg-[#0C1829] text-[#DFB858] border-[#0C1829] dark:bg-[#C89E3C] dark:text-[#08101C]'
                  : 'bg-white dark:bg-[#0E1D33] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        {/* User List (Left / Top) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Contas ({filteredUsers.length})
            </span>
            <span className="text-[11px] text-slate-400">Clique para inspecionar</span>
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredUsers.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Nenhum usuário encontrado com os filtros atuais.
              </div>
            ) : (
              filteredUsers.map((u) => {
                const selected = selectedUid === u.uid;
                const lbXp = leaderboardByUid[u.uid];
                return (
                  <button
                    key={u.uid}
                    type="button"
                    onClick={() => setSelectedUid(u.uid)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#C89E3C]/12 border-l-4 border-[#C89E3C]'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {u.displayName}
                        </span>
                        {u.isAdmin && (
                          <span className="px-1.5 py-0.5 rounded bg-[#0C1829] text-[#DFB858] text-[9px] font-bold">
                            ADMIN
                          </span>
                        )}
                        {u.accountStatus === 'suspended' && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[9px] font-bold">
                            SUSPENSO
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {buildPublicUserHandle(u.uid)} · {u.activeProfileSlot || 'sem slot'}
                        {typeof lbXp === 'number' ? ` · ${lbXp.toLocaleString('pt-BR')} XP` : ''}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })
            )}
          </div>

          {usersHasMore && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={usersLoading}
                className="min-h-[38px] w-full rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                {usersLoading ? 'Carregando...' : 'Carregar mais usuários'}
              </button>
            </div>
          )}
        </div>

        {/* User Detail & Visual Action Panel (Right / Bottom) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-4">
          {!selectedUid ? (
            <div className="py-16 text-center space-y-2">
              <Eye className="w-8 h-8 mx-auto text-[#C89E3C]/60" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Selecione um usuário na lista ao lado
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Visualize perfis, XP, conquistas, colecionáveis e execute ações administrativas auditadas por botões e modo simulação.
              </p>
            </div>
          ) : inspectLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#C89E3C]" />
              <span>Carregando perfil e progresso seguro...</span>
            </div>
          ) : inspectError || !inspection ? (
            <div className="p-4 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-200">
              {inspectError ?? 'Usuário indisponível.'}
            </div>
          ) : (
            <>
              {/* User Banner */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                      {inspection.displayName}
                    </h3>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {inspection.publicHandle}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        inspection.accountStatus === 'suspended'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {inspection.accountStatus === 'suspended' ? 'Suspenso' : 'Ativo'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span>{inspection.privacyNotice}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUid(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  aria-label="Fechar detalhes do usuário"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    feedback.ok
                      ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {feedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Profile Slot Selector */}
              {inspection.profiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 mr-1">Perfil:</span>
                  {inspection.profiles.map((p) => (
                    <button
                      key={p.slot}
                      type="button"
                      onClick={() => void loadInspection(inspection.uid, p.slot)}
                      className={`px-2.5 py-1 rounded-lg border font-medium cursor-pointer ${
                        inspection.activeProfile?.slot === p.slot
                          ? 'bg-[#0C1829] text-[#DFB858] border-[#0C1829] dark:bg-[#C89E3C] dark:text-[#08101C]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {p.displayName} ({p.xp} XP)
                    </button>
                  ))}
                </div>
              )}

              {/* Detail Sub-tabs */}
              <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800 pb-2">
                {(
                  [
                    ['resumo', 'Resumo'],
                    ['progresso', 'Progresso & Módulos'],
                    ['xp_conquistas', 'XP & Conquistas'],
                    ['tarefas_col', 'Tarefas & Colecionáveis'],
                    ['historico', 'Histórico & Reparo'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDetailTab(id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      detailTab === id
                        ? 'bg-[#C89E3C]/15 text-[#8E6A18] dark:text-[#DFB858]'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Sub-tab Content */}
              {detailTab === 'resumo' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 block">XP atual</span>
                      <strong className="font-mono text-base tabular-nums text-slate-900 dark:text-white">
                        {(inspection.activeProfile?.xp ?? 0).toLocaleString('pt-BR')}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 block">Ofensiva</span>
                      <strong className="font-mono text-base tabular-nums text-slate-900 dark:text-white">
                        {inspection.activeProfile?.streakDays ?? 0}d
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 block">Conquistas</span>
                      <strong className="font-mono text-base tabular-nums text-slate-900 dark:text-white">
                        {inspection.progress.unlockedAchievementIds.length}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 block">Colecionáveis</span>
                      <strong className="font-mono text-base tabular-nums text-slate-900 dark:text-white">
                        {inspection.progress.collectiblesTotalUnlocked}
                      </strong>
                    </div>
                  </div>

                  {/* Account Status Toggle */}
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white block">
                        Controle de acesso da conta
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {inspection.accountStatus === 'suspended'
                          ? `Suspensa (${inspection.suspendedReason || 'sem motivo especificado'})`
                          : 'Conta ativa com acesso normal aos módulos.'}
                      </span>
                    </div>
                    {canSuspend && !inspection.isAdmin && (
                      inspection.accountStatus === 'suspended' ? (
                        <button
                          type="button"
                          onClick={() => openSimulation('reactivate_account')}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Reativar conta</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSimulation('suspend_account')}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Suspender acesso</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {detailTab === 'progresso' && (
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Estudos AT/NT concluídos</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.completedUnitIds.length}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Capítulos bíblicos lidos</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.readChapterIds.length}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Quizzes respondidos (acertos)</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.quizAttemptsCount} ({inspection.progress.quizCorrectCount} acertos)
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Livros, Personagens &amp; Termos</span>
                    <strong className="block font-mono text-sm mt-0.5">
                      {inspection.progress.studiedBookIds.length} livros · {inspection.progress.studiedCharacterIds.length} pers. · {inspection.progress.masteredTermIds.length} termos
                    </strong>
                  </div>
                </div>
              )}

              {detailTab === 'xp_conquistas' && (
                <div className="space-y-4 text-xs">
                  {/* Adjust XP visually */}
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-[#C89E3C]" />
                      Ajustar XP manualmente (com simulação prévia)
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {[-50, -25, 25, 50, 100, 250].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setXpDeltaInput(preset)}
                          className={`px-2.5 py-1 rounded-lg border font-mono cursor-pointer ${
                            xpDeltaInput === preset
                              ? 'bg-[#0C1829] text-[#DFB858] border-[#0C1829]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {preset > 0 ? `+${preset}` : preset}
                        </button>
                      ))}
                      <input
                        type="number"
                        value={xpDeltaInput}
                        onChange={(e) => setXpDeltaInput(Number(e.target.value))}
                        className="w-24 min-h-[34px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] font-mono"
                      />
                      <button
                        type="button"
                        disabled={!canManageXp || xpDeltaInput === 0}
                        onClick={() => openSimulation('adjust_xp', { xpDelta: xpDeltaInput })}
                        className="min-h-[36px] px-3 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        Simular ajuste XP
                      </button>
                    </div>
                  </div>

                  {/* Grant Achievement visually */}
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#C89E3C]" />
                      Conceder conquista do catálogo ({ALL_ACHIEVEMENTS.length})
                    </div>
                    <input
                      type="text"
                      value={achSearch}
                      onChange={(e) => setAchSearch(e.target.value)}
                      placeholder="Filtrar conquista por título ou categoria..."
                      className="w-full min-h-[36px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                    />
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={selectedGrantAchId}
                        onChange={(e) => setSelectedGrantAchId(e.target.value)}
                        className="flex-1 min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                      >
                        {achievementChoices.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.title} ({a.category ?? 'Geral'} · +{a.xpReward} XP)
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!canManageAchievements || !selectedGrantAchId}
                        onClick={() =>
                          openSimulation('grant_achievement', {
                            achievementId: selectedGrantAchId,
                          })
                        }
                        className="min-h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        Simular concessão
                      </button>
                    </div>
                    <label className="inline-flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={includeAchXp}
                        onChange={(e) => setIncludeAchXp(e.target.checked)}
                      />
                      Aplicar/reverter XP da conquista automaticamente
                    </label>
                  </div>

                  {/* Revoke unlocked achievement */}
                  {inspection.progress.unlockedAchievementIds.length > 0 && (
                    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <span className="font-semibold text-slate-900 dark:text-white block">
                        Corrigir / revogar conquista desbloqueada ({inspection.progress.unlockedAchievementIds.length})
                      </span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <select
                          value={selectedRevokeAchId}
                          onChange={(e) => setSelectedRevokeAchId(e.target.value)}
                          className="flex-1 min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                        >
                          {inspection.progress.unlockedAchievementIds.map((id) => {
                            const found = ALL_ACHIEVEMENTS.find((a) => a.id === id);
                            return (
                              <option key={id} value={id}>
                                {found ? `${found.title} (+${found.xpReward} XP)` : id}
                              </option>
                            );
                          })}
                        </select>
                        <button
                          type="button"
                          disabled={!canManageAchievements || !selectedRevokeAchId}
                          onClick={() =>
                            openSimulation('revoke_achievement', {
                              achievementId: selectedRevokeAchId,
                            })
                          }
                          className="min-h-[38px] px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          Simular revogação
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'tarefas_col' && (
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Dias com Tarefas Diárias concluídas</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.dailyTasksCompletedDays} ({inspection.progress.dailyTaskHistoryCount} dias registrados)
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Formação Cristã (agregado seguro)</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.christianFormationTopicsCompleted} temas · {inspection.progress.christianFormationJourneysCount} jornadas iniciadas
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Colecionáveis desbloqueados / salvos</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.collectiblesTotalUnlocked} / {inspection.progress.savedFlashcardIds.length} salvos
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Esboços / Reconciliações rápidas</span>
                    <strong className="block font-mono text-base mt-0.5">
                      {inspection.progress.sermonsCount} esboços · {inspection.progress.quickStudyReconciliationsCount} reconc.
                    </strong>
                  </div>
                </div>
              )}

              {detailTab === 'historico' && (
                <div className="space-y-4 text-xs">
                  {/* Guided Repair Scanner */}
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Wrench className="w-4 h-4 text-[#C89E3C]" />
                          Verificação &amp; Reparo Guiado de Integridade
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Detecta duplicidades, IDs órfãos, datas ausentes e inconsistência de XP sem tocar em diários.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={runIntegrityScan}
                        className="min-h-[36px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold hover:border-[#C89E3C] cursor-pointer"
                      >
                        Analisar perfil
                      </button>
                    </div>

                    {integrityIssues && (
                      integrityIssues.length === 0 ? (
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>Nenhuma inconsistência detectada neste perfil.</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {integrityIssues.map((issue) => (
                            <label
                              key={issue.id}
                              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                disabled={!issue.autoRepairable}
                                checked={selectedRepairIds.includes(issue.id)}
                                onChange={(e) =>
                                  setSelectedRepairIds((prev) =>
                                    e.target.checked
                                      ? [...prev, issue.id]
                                      : prev.filter((x) => x !== issue.id),
                                  )
                                }
                                className="mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-900 dark:text-white">
                                  {issue.title}
                                </div>
                                <p className="text-[11px] text-slate-500">{issue.impactDescription}</p>
                              </div>
                            </label>
                          ))}
                          {canRepair && selectedRepairIds.length > 0 && (
                            <button
                              type="button"
                              onClick={openRepairSimulation}
                              className="min-h-[38px] px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold cursor-pointer"
                            >
                              Simular reparo ({selectedRepairIds.length})
                            </button>
                          )}
                        </div>
                      )
                    )}
                  </div>

                  {/* Intervention history */}
                  <div className="space-y-2">
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      Intervenções administrativas anteriores ({inspection.intervention.history.length})
                    </span>
                    {inspection.intervention.history.length === 0 ? (
                      <p className="text-slate-500">Nenhuma intervenção registrada para esta conta.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-52 overflow-y-auto">
                        {inspection.intervention.history.map((h) => (
                          <div
                            key={h.id}
                            className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">
                                {h.detail}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {h.createdAtIso.slice(0, 16).replace('T', ' ')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Motivo: {h.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Simulation Modal for User Intervention */}
      {pendingSim && (
        <AdminSimulationModal
          open={Boolean(pendingSim)}
          title="Prévia de Intervenção em Usuário"
          actionLabel={pendingSim.sim.actionLabel}
          targetLabel={`${pendingSim.sim.targetName} (${buildPublicUserHandle(pendingSim.sim.targetUid)})`}
          affectedFields={pendingSim.sim.affectedFields}
          xpBefore={pendingSim.sim.xpBefore}
          xpAfter={pendingSim.sim.xpAfter}
          xpDelta={pendingSim.sim.xpDelta}
          warnings={pendingSim.sim.warnings}
          danger={pendingSim.action === 'suspend_account' || pendingSim.action === 'revoke_achievement'}
          busy={mutating}
          onClose={() => setPendingSim(null)}
          onConfirm={handleConfirmSimulation}
        />
      )}

      {/* Simulation Modal for Integrity Repair */}
      {repairSim && (
        <AdminSimulationModal
          open={Boolean(repairSim)}
          title="Prévia de Reparo Seguro de Integridade"
          actionLabel={`Corrigir ${repairSim.selectedIssueCount} inconsistência(s)`}
          targetLabel={`${repairSim.targetName} (${buildPublicUserHandle(repairSim.targetUid)})`}
          affectedFields={repairSim.affectedBuckets}
          xpBefore={repairSim.xpBefore}
          xpAfter={repairSim.xpAfter}
          xpDelta={repairSim.xpDelta}
          details={repairSim.plannedFixes}
          warnings={repairSim.risks}
          busy={repairBusy}
          confirmText="Executar reparo auditado"
          onClose={() => setRepairSim(null)}
          onConfirm={handleConfirmRepair}
        />
      )}
    </div>
  );
};
