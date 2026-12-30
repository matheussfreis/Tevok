import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Medal,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  ALL_ACHIEVEMENTS,
  DEV_COMMUNITY_ACHIEVEMENT_IDS,
} from '../../data/achievementsData';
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
  saveUserRecognitionsAdmin,
  UserRecognitionRecord,
} from '../../services/communityRecognitionService';
import {
  COMMUNITY_PROFILE_FRAMES,
  COMMUNITY_RECOGNITION_CATEGORIES,
} from '../../utils/profileFrames';
import { AdminSimulationModal } from './AdminSimulationModal';

interface AdminGamificationTabProps {
  actorUid: string | null;
  users: AdminUserDiagnosticRow[];
  recognitions: UserRecognitionRecord[];
  leaderboardEntries: Array<{
    id: string;
    ownerUid: string;
    profileSlot: string;
    displayName: string;
    isAnonymous: boolean;
    xp: number;
    rankBadgeLabel: string;
    rankTitle: string;
    achievementsCount: number;
    completedLessons: number;
    readChapters: number;
    streakDays: number;
  }>;
  canManageXp: boolean;
  canManageAchievements: boolean;
  onRefreshRecognitions: () => void;
  onAuditChanged: () => void;
}

type GamificationSubTab = 'catalogo' | 'conceder_xp' | 'reconhecimentos' | 'ranking';

export const AdminGamificationTab: React.FC<AdminGamificationTabProps> = ({
  actorUid,
  users,
  recognitions,
  leaderboardEntries,
  canManageXp,
  canManageAchievements,
  onRefreshRecognitions,
  onAuditChanged,
}) => {
  const [subTab, setSubTab] = useState<GamificationSubTab>('catalogo');
  const [achSearch, setAchSearch] = useState('');
  const [achCategory, setAchCategory] = useState<string>('Todas');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Visual Wizard State (Conceder conquista / XP sem digitar UID)
  const [targetUserUid, setTargetUserUid] = useState(users[0]?.uid ?? '');
  const [selectedAchId, setSelectedAchId] = useState(ALL_ACHIEVEMENTS[0]?.id ?? '');
  const [wizardAction, setWizardAction] = useState<'grant_achievement' | 'adjust_xp'>(
    'grant_achievement',
  );
  const [xpDelta, setXpDelta] = useState(50);
  const [simState, setSimState] = useState<{
    inspection: AdminUserFullInspection;
    sim: AdminUserMutationSimulation;
  } | null>(null);
  const [wizardBusy, setWizardBusy] = useState(false);

  // Community Recognitions (/user_recognitions) with visual user selector
  const [recTargetUid, setRecTargetUid] = useState(users[0]?.uid ?? '');
  const [recAwardIds, setRecAwardIds] = useState<string[]>([]);
  const [recReason, setRecReason] = useState('');
  const [recBusy, setRecBusy] = useState(false);

  const devAchievements = useMemo(
    () => ALL_ACHIEVEMENTS.filter((a) => DEV_COMMUNITY_ACHIEVEMENT_IDS.includes(a.id)),
    [],
  );

  const filteredCatalog = useMemo(() => {
    const q = achSearch.trim().toLowerCase();
    return ALL_ACHIEVEMENTS.filter((a) => {
      if (achCategory !== 'Todas' && (a.category ?? 'Geral') !== achCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [achSearch, achCategory]);

  const handlePreviewWizard = async () => {
    if (!targetUserUid) {
      setFeedback({ ok: false, text: 'Selecione um usuário na lista visual.' });
      return;
    }
    setWizardBusy(true);
    setFeedback(null);
    const { data, error } = await inspectAdminUserDetail(targetUserUid);
    setWizardBusy(false);
    if (!data) {
      setFeedback({ ok: false, text: error ?? 'Usuário não encontrado.' });
      return;
    }
    const sim = simulateAdminUserIntervention({
      inspection: data,
      action: wizardAction,
      achievementId: wizardAction === 'grant_achievement' ? selectedAchId : undefined,
      xpDelta: wizardAction === 'adjust_xp' ? xpDelta : undefined,
      includeAchievementXp: true,
    });
    setSimState({ inspection: data, sim });
  };

  const handleConfirmWizard = async (reason: string) => {
    if (!simState || !actorUid) return;
    setWizardBusy(true);
    const res = await executeAdminUserIntervention({
      actorUid,
      inspection: simState.inspection,
      action: wizardAction,
      reason,
      achievementId: wizardAction === 'grant_achievement' ? selectedAchId : undefined,
      xpDelta: wizardAction === 'adjust_xp' ? xpDelta : undefined,
      includeAchievementXp: true,
    });
    setWizardBusy(false);
    setSimState(null);
    setFeedback({
      ok: res.ok,
      text: res.ok ? res.message : res.error ?? res.message,
    });
    if (res.ok) onAuditChanged();
  };

  const handleSaveRecognition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actorUid || !recTargetUid) return;
    setRecBusy(true);
    setFeedback(null);
    try {
      await saveUserRecognitionsAdmin({
        targetUid: recTargetUid,
        awardIds: recAwardIds,
        adminUid: actorUid,
        reason: recReason || 'Elegibilidade verificada pela administração',
      });
      setFeedback({
        ok: true,
        text: `Reconhecimentos especiais atualizados para ${buildPublicUserHandle(recTargetUid)}.`,
      });
      onRefreshRecognitions();
      onAuditChanged();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Erro ao salvar reconhecimentos.',
      });
    } finally {
      setRecBusy(false);
    }
  };

  const totalLeaderboardXp = leaderboardEntries.reduce((s, e) => s + e.xp, 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#C89E3C]" />
          Conquistas, XP &amp; Ranking
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Catálogo de {ALL_ACHIEVEMENTS.length} conquistas, concessão visual auditada, reconhecimentos especiais e auditoria do Top 100
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        {(
          [
            ['catalogo', `Catálogo (${ALL_ACHIEVEMENTS.length})`],
            ['conceder_xp', 'Conceder Conquista / XP'],
            ['reconhecimentos', 'Reconhecimentos Especiais'],
            ['ranking', `Ranking Top 100 (${leaderboardEntries.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === id
                ? 'bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C]'
                : 'bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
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

      {subTab === 'catalogo' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={achSearch}
                onChange={(e) => setAchSearch(e.target.value)}
                placeholder="Buscar conquista por nome, critério ou ID..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
              />
            </div>
            <select
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
            >
              <option value="Todas">Todas categorias ({ALL_ACHIEVEMENTS.length})</option>
              {ACHIEVEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCatalog.slice(0, 60).map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 flex flex-col justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-[#9E781E] dark:text-[#DFB858]">
                      {a.category ?? 'Geral'} · {a.rarity ?? 'Comum'}
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      +{a.xpReward} XP
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white mt-1">{a.title}</h4>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">{a.description}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono">{a.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAchId(a.id);
                      setWizardAction('grant_achievement');
                      setSubTab('conceder_xp');
                    }}
                    className="text-[11px] font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
                  >
                    Conceder →
                  </button>
                </div>
              </div>
            ))}
          </div>
          {filteredCatalog.length > 60 && (
            <p className="text-[11px] text-slate-500 text-center">
              Exibindo 60 de {filteredCatalog.length} resultados. Refine a busca para localizar um item específico.
            </p>
          )}
        </div>
      )}

      {subTab === 'conceder_xp' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-4 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWizardAction('grant_achievement')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl font-semibold cursor-pointer ${
                wizardAction === 'grant_achievement'
                  ? 'bg-[#0C1829] text-[#DFB858]'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Conceder Conquista</span>
            </button>
            <button
              type="button"
              onClick={() => setWizardAction('adjust_xp')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl font-semibold cursor-pointer ${
                wizardAction === 'adjust_xp'
                  ? 'bg-[#0C1829] text-[#DFB858]'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>Ajustar XP Manualmente</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                1. Selecionar Usuário (lista visual)
              </label>
              <select
                value={targetUserUid}
                onChange={(e) => setTargetUserUid(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
              >
                {users.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.displayName} ({buildPublicUserHandle(u.uid)})
                  </option>
                ))}
              </select>
            </div>

            {wizardAction === 'grant_achievement' ? (
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                  2. Selecionar Conquista
                </label>
                <select
                  value={selectedAchId}
                  onChange={(e) => setSelectedAchId(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                >
                  {ALL_ACHIEVEMENTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} (+{a.xpReward} XP)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                  2. Quantidade de XP (positivo concede, negativo corrige)
                </label>
                <input
                  type="number"
                  value={xpDelta}
                  onChange={(e) => setXpDelta(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] font-mono"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={
              wizardBusy ||
              !targetUserUid ||
              (wizardAction === 'grant_achievement' ? !canManageAchievements : !canManageXp)
            }
            onClick={() => void handlePreviewWizard()}
            className="min-h-[42px] px-5 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold disabled:opacity-50 cursor-pointer"
          >
            {wizardBusy ? 'Calculando prévia...' : 'Visualizar impacto (Dry-Run)'}
          </button>
        </div>
      )}

      {subTab === 'reconhecimentos' && (
        <div className="grid lg:grid-cols-2 gap-4 text-xs">
          <form
            onSubmit={(e) => void handleSaveRecognition(e)}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C89E3C]" />
              Atribuir Conquistas Especiais (/user_recognitions)
            </h3>

            <div className="space-y-1.5">
              <label className="font-semibold block">Usuário</label>
              <select
                value={recTargetUid}
                onChange={(e) => {
                  const uid = e.target.value;
                  setRecTargetUid(uid);
                  const existing = recognitions.find((r) => r.uid === uid);
                  setRecAwardIds(existing?.awardIds ?? []);
                  setRecReason(existing?.reason ?? '');
                }}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
              >
                {users.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.displayName} ({buildPublicUserHandle(u.uid)})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="font-semibold block">
                Selos de reconhecimento &amp; molduras permanentes vinculadas
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Reconhecimentos cosméticos verificados (Alpha, Beta, Colaborador, Apoiador de Fase Especial e Pioneiro) desbloqueiam molduras ornamentais permanentes sem conceder vantagem indevida em XP ou ranking.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COMMUNITY_RECOGNITION_CATEGORIES.map((cat) => {
                  const frame = COMMUNITY_PROFILE_FRAMES.find((f) => f.id === cat.frameId);
                  return (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300"
                    >
                      <Sparkles className="w-3 h-3 text-[#C89E3C]" />
                      <span>{cat.label}</span>
                      {frame && <span className="text-slate-400">→ {frame.shortLabel}</span>}
                    </span>
                  );
                })}
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {devAchievements.map((a) => {
                  const checked = recAwardIds.includes(a.id);
                  const linkedFrame = COMMUNITY_PROFILE_FRAMES.find((f) =>
                    f.requiredRecognitionIds?.includes(a.id),
                  );
                  return (
                    <label
                      key={a.id}
                      className={`p-2.5 rounded-xl border flex items-start gap-2 cursor-pointer ${
                        checked
                          ? 'border-[#C89E3C] bg-[#C89E3C]/10'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setRecAwardIds((prev) =>
                            e.target.checked
                              ? [...prev, a.id]
                              : prev.filter((x) => x !== a.id),
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        <strong className="block">{a.title}</strong>
                        <span className="text-[10px] text-slate-500 block">
                          {linkedFrame
                            ? `Desbloqueia moldura: ${linkedFrame.name}`
                            : 'Reconhecimento verificado'}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold block">Motivo auditável</label>
              <input
                type="text"
                value={recReason}
                onChange={(e) => setRecReason(e.target.value)}
                placeholder="Ex.: Participação verificada na fase Alpha..."
                className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
              />
            </div>

            <button
              type="submit"
              disabled={!canManageAchievements || recBusy || !recTargetUid}
              className="min-h-[40px] px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold disabled:opacity-50 cursor-pointer"
            >
              {recBusy ? 'Salvando...' : 'Salvar reconhecimentos'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Medal className="w-4 h-4 text-[#C89E3C]" />
              Registros Ativos ({recognitions.length})
            </h3>
            {recognitions.length === 0 ? (
              <p className="text-slate-500">Nenhum reconhecimento especial atribuído.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {recognitions.map((r) => (
                  <div
                    key={r.uid}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">
                        {buildPublicUserHandle(r.uid)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {r.awardIds.length} selo(s)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{r.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'ranking' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden text-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              Ranking Público Top 100 · XP agregado: {totalLeaderboardXp.toLocaleString('pt-BR')} XP
            </span>
            <span className="text-[11px] text-slate-500">
              Entrada máxima: {leaderboardEntries[0]?.xp.toLocaleString('pt-BR') ?? 0} XP
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-[#0A1424] text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">#</th>
                  <th className="py-2.5 px-3">Estudante</th>
                  <th className="py-2.5 px-3">Rank</th>
                  <th className="py-2.5 px-3 text-right">XP</th>
                  <th className="py-2.5 px-3 text-right">Conquistas</th>
                  <th className="py-2.5 px-4 text-right">Ofensiva</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leaderboardEntries.map((e, i) => (
                  <tr key={e.id}>
                    <td className="py-2.5 px-4 font-mono">{i + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                      {e.displayName}{' '}
                      {e.isAnonymous && (
                        <span className="text-[10px] text-slate-400">(anônimo)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">{e.rankBadgeLabel} · {e.rankTitle}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">
                      {e.xp.toLocaleString('pt-BR')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">{e.achievementsCount}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{e.streakDays}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {simState && (
        <AdminSimulationModal
          open={Boolean(simState)}
          title="Prévia de Alteração de Gamificação"
          actionLabel={simState.sim.actionLabel}
          targetLabel={`${simState.sim.targetName} (${buildPublicUserHandle(simState.sim.targetUid)})`}
          affectedFields={simState.sim.affectedFields}
          xpBefore={simState.sim.xpBefore}
          xpAfter={simState.sim.xpAfter}
          xpDelta={simState.sim.xpDelta}
          warnings={simState.sim.warnings}
          busy={wizardBusy}
          onClose={() => setSimState(null)}
          onConfirm={handleConfirmWizard}
        />
      )}
    </div>
  );
};
