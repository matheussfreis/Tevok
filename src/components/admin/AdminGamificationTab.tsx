import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Medal,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  DONOR_TIERS,
  formatBrlFromCents,
  parseBrlInputToCents,
} from '../../config/donorTiers';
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
  listDonationsAdmin,
  recordVerifiedDonationAdmin,
  refundOrRevokeDonationAdmin,
  type DonationVerificationRecord,
} from '../../services/donorRecognitionService';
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

  // Admin-verified donations (/donations + /user_recognitions) — zero user-side checkout/simulation
  const [donorTargetUid, setDonorTargetUid] = useState(users[0]?.uid ?? '');
  const [donorAmountBrl, setDonorAmountBrl] = useState('');
  const [donorRef, setDonorRef] = useState('');
  const [donorNotes, setDonorNotes] = useState('');
  const [donorBusy, setDonorBusy] = useState(false);
  const [donationsList, setDonationsList] = useState<DonationVerificationRecord[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(false);
  const [refundTarget, setRefundTarget] = useState<DonationVerificationRecord | null>(null);
  const [refundStatus, setRefundStatus] = useState<'refunded' | 'revoked'>('refunded');
  const [refundReason, setRefundReason] = useState('');
  const [refundBusy, setRefundBusy] = useState(false);

  const loadDonationsLedger = async () => {
    setDonationsLoading(true);
    try {
      const rows = await listDonationsAdmin(80);
      setDonationsList(rows);
    } catch {
      setDonationsList([]);
    } finally {
      setDonationsLoading(false);
    }
  };

  useEffect(() => {
    if (subTab === 'reconhecimentos') {
      void loadDonationsLedger();
    }
  }, [subTab]);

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

  const handleRecordVerifiedDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actorUid || !donorTargetUid || !donorRef.trim()) return;
    const amountCents = parseBrlInputToCents(donorAmountBrl);
    if (!amountCents) {
      setFeedback({
        ok: false,
        text: 'Informe um valor válido em reais (ex.: 20, 50, 19,99 ou 1.000,00).',
      });
      return;
    }
    setDonorBusy(true);
    setFeedback(null);
    try {
      const { record, summary } = await recordVerifiedDonationAdmin({
        targetUid: donorTargetUid,
        adminUid: actorUid,
        amountCents,
        providerRef: donorRef,
        notes: donorNotes || undefined,
      });
      setFeedback({
        ok: true,
        text: `Doação verificada de ${formatBrlFromCents(record.amountCents)} registrada para ${buildPublicUserHandle(donorTargetUid)}. Total acumulado: ${summary.totalVerifiedFormatted} (${summary.currentTier?.label ?? 'Doador I'} — ${summary.unlockedAchievementIds.length} conquista(s) de doador).`,
      });
      setDonorAmountBrl('');
      setDonorRef('');
      setDonorNotes('');
      void loadDonationsLedger();
      onRefreshRecognitions();
      onAuditChanged();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Erro ao registrar doação verificada.',
      });
    } finally {
      setDonorBusy(false);
    }
  };

  const handleConfirmRefundOrRevoke = async () => {
    if (!actorUid || !refundTarget) return;
    setRefundBusy(true);
    setFeedback(null);
    try {
      const summary = await refundOrRevokeDonationAdmin({
        donationId: refundTarget.donationId,
        targetUid: refundTarget.uid,
        adminUid: actorUid,
        newStatus: refundStatus,
        reason: refundReason,
      });
      setFeedback({
        ok: true,
        text: `Registro ${refundTarget.providerRef} marcado como ${refundStatus === 'refunded' ? 'estornado' : 'revogado'}. Novo total verificado de ${buildPublicUserHandle(refundTarget.uid)}: ${summary.totalVerifiedFormatted} (${summary.currentTier?.label ?? 'sem nível'}).`,
      });
      setRefundTarget(null);
      setRefundReason('');
      void loadDonationsLedger();
      onRefreshRecognitions();
      onAuditChanged();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Erro ao atualizar status da doação.',
      });
    } finally {
      setRefundBusy(false);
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

          {/* Admin-only Verified Donation Confirmation (/donations) — 10 Progressive Levels */}
          <div className="lg:col-span-2 rounded-2xl border border-[#E6B964]/40 bg-white dark:bg-[#0E1D33] p-5 space-y-5">
            <form onSubmit={(e) => void handleRecordVerifiedDonation(e)} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#E6B964]" />
                  Confirmar Doação Verificada (/donations) — 10 Níveis Progressivos de Doador
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sem checkout, cobrança ou simulação no app. Apenas administradores verificados (ou futuro webhook confiável) podem registrar confirmações em <code>/donations</code> em centavos BRL, com deduplicação por referência e desbloqueio em cascata de <strong>Doador I</strong> até <strong>Doador X</strong> (sem conceder vantagem em XP).
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DONOR_TIERS.map((tier) => (
                  <span
                    key={tier.tierKey}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E6B964]/10 border border-[#E6B964]/30 text-[10px] text-slate-700 dark:text-[#F8ECD0]"
                    title={`${tier.frameName} · Conquista: ${tier.achievementTitle}`}
                  >
                    <strong>{tier.label}</strong>
                    <span className="opacity-75">{tier.minAmountBrlLabel}</span>
                  </span>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold block">Usuário</label>
                  <select
                    value={donorTargetUid}
                    onChange={(e) => setDonorTargetUid(e.target.value)}
                    className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                  >
                    {users.map((u) => (
                      <option key={u.uid} value={u.uid}>
                        {u.displayName} ({buildPublicUserHandle(u.uid)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold block">Valor confirmado (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={donorAmountBrl}
                    onChange={(e) => setDonorAmountBrl(e.target.value)}
                    placeholder="Ex.: 50,00"
                    required
                    className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold block">Referência única</label>
                  <input
                    type="text"
                    value={donorRef}
                    onChange={(e) => setDonorRef(e.target.value)}
                    placeholder="Ex.: COMPROVANTE-2026-001"
                    required
                    className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold block">Observação auditável</label>
                  <input
                    type="text"
                    value={donorNotes}
                    onChange={(e) => setDonorNotes(e.target.value)}
                    placeholder="Ex.: Doação voluntária confirmada"
                    className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={
                  !canManageAchievements ||
                  donorBusy ||
                  !donorTargetUid ||
                  !donorRef.trim() ||
                  !donorAmountBrl.trim()
                }
                className="min-h-[40px] px-4 rounded-xl bg-[#0C1829] text-[#F5DC8E] dark:bg-[#E6B964] dark:text-[#08101C] font-semibold disabled:opacity-50 cursor-pointer"
              >
                {donorBusy ? 'Registrando...' : 'Registrar doação verificada'}
              </button>
            </form>

            {/* Verified Donations Ledger + Refund / Revoke */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                  Histórico de Doações Registradas ({donationsList.length})
                </h4>
                <button
                  type="button"
                  onClick={() => void loadDonationsLedger()}
                  className="text-[11px] font-semibold text-[#9E781E] dark:text-[#DFB858] hover:underline cursor-pointer"
                >
                  {donationsLoading ? 'Atualizando...' : 'Atualizar'}
                </button>
              </div>

              {refundTarget && (
                <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 space-y-2.5">
                  <div className="font-semibold text-rose-900 dark:text-rose-200">
                    Alterar status de {refundTarget.providerRef} ({formatBrlFromCents(refundTarget.amountCents)}) —{' '}
                    {buildPublicUserHandle(refundTarget.uid)}
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <select
                      value={refundStatus}
                      onChange={(e) => setRefundStatus(e.target.value as 'refunded' | 'revoked')}
                      className="min-h-[36px] px-2.5 rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-[#0A1424]"
                    >
                      <option value="refunded">Estornada / Reembolsada</option>
                      <option value="revoked">Revogada pela administração</option>
                    </select>
                    <input
                      type="text"
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      placeholder="Motivo auditável obrigatório"
                      className="sm:col-span-2 min-h-[36px] px-2.5 rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-[#0A1424]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={refundBusy || !canManageAchievements}
                      onClick={() => void handleConfirmRefundOrRevoke()}
                      className="min-h-[34px] px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      {refundBusy ? 'Processando...' : 'Confirmar e recalcular nível'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRefundTarget(null);
                        setRefundReason('');
                      }}
                      className="min-h-[34px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {donationsList.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  {donationsLoading
                    ? 'Carregando histórico...'
                    : 'Nenhuma doação verificada registrada ainda.'}
                </p>
              ) : (
                <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-50 dark:bg-[#0A1424] text-slate-500 sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Usuário</th>
                        <th className="py-2 px-2">Valor</th>
                        <th className="py-2 px-2">Referência</th>
                        <th className="py-2 px-2">Status</th>
                        <th className="py-2 px-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {donationsList.map((d) => (
                        <tr key={d.donationId}>
                          <td className="py-2 px-3 font-mono">{buildPublicUserHandle(d.uid)}</td>
                          <td className="py-2 px-2 font-mono font-semibold">
                            {formatBrlFromCents(d.amountCents)}
                          </td>
                          <td className="py-2 px-2 font-mono truncate max-w-[160px]" title={d.providerRef}>
                            {d.providerRef}
                          </td>
                          <td className="py-2 px-2">
                            <span
                              className={`px-1.5 py-0.5 rounded font-semibold ${
                                d.status === 'verified'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : d.status === 'refunded' || d.status === 'revoked'
                                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {d.status === 'verified'
                                ? 'Verificada'
                                : d.status === 'refunded'
                                  ? 'Estornada'
                                  : d.status === 'revoked'
                                    ? 'Revogada'
                                    : 'Pendente'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right">
                            {d.status === 'verified' && canManageAchievements ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setRefundTarget(d);
                                  setRefundStatus('refunded');
                                  setRefundReason('');
                                }}
                                className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Estornar/Revogar</span>
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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
