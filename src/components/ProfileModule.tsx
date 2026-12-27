import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Flame,
  GraduationCap,
  HelpCircle,
  Loader2,
  Moon,
  NotebookPen,
  Pencil,
  Settings,
  SlidersHorizontal,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { SCHOOL_UNITS } from '../data/schoolData';
import {
  analyzeWeakPoints,
  COMPETENCY_LABELS,
  computeCompetencyScores,
  evaluateRankProgress,
} from '../engine/adaptiveEngine';
import { ProfileSlot } from '../services/tevokRepository';
import { buildRealProfileStats } from '../utils/profileStats';
import { getLocalDateKey } from '../utils/localDate';
import {
  buildRecentProfileActivities,
  formatProfileJoinedDate,
  normalizeProfileDisplayName,
  PROFILE_AVATAR_CATALOG,
  RecentActivityKind,
  resolveProfileAvatar,
} from '../utils/profileIdentity';
import {
  AcademicDepth,
  CompetencyKey,
  JournalEntry,
  MainTab,
  ModuleId,
  TeolearnState,
} from '../types/teolearn';
import { APP_COPYRIGHT, APP_VERSION_LABEL } from '../config/appMeta';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { RankingMedalBadge } from './RankingMedalBadge';
import { globalLeaderboardLoader } from '../services/leaderboardService';
import {
  getRankingMedalById,
  getRankingMedalForPosition,
  makeLeaderboardEntryId,
  shouldShowCurrentMedalOnProfile,
  type PublicLeaderboardEntry,
} from '../utils/leaderboard';

const TOTAL_BIBLE_CHAPTERS = 1189;

const AVATAR_SURFACE_CLASS: Record<string, string> = {
  'scroll-gold': 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  'crown-navy': 'bg-blue-500/20 border-blue-400/50 text-blue-200',
  'olive-emerald': 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
  'flame-amber': 'bg-orange-500/20 border-orange-400/50 text-orange-200',
  'anchor-slate': 'bg-slate-400/20 border-slate-300/40 text-slate-100',
  'compass-indigo': 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200',
  'legacy-fallback': 'bg-[#C89E3C]/20 border-[#C89E3C]/50 text-[#DFB858]',
};

const ACTIVITY_META: Record<
  RecentActivityKind,
  { icon: React.ComponentType<{ className?: string }>; tone: string; label: string }
> = {
  reading: {
    icon: BookOpen,
    tone: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/20',
    label: 'Leitura',
  },
  quiz: {
    icon: Target,
    tone: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/20',
    label: 'Quiz',
  },
  journal: {
    icon: NotebookPen,
    tone: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/20',
    label: 'Diário',
  },
};

export interface ProfileModuleProps {
  state: TeolearnState;
  activeAccountUid?: string | null;
  activeProfileSlot?: ProfileSlot | null;
  activeProfileAvatarId?: string | null;
  activeProfileDisplayName?: string | null;
  onUpdateProfileIdentity?: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onOpenSettings?: () => void;
  onUpdateProfile: (partial: Partial<TeolearnState['profile']>) => void;
  onToggleTheme: () => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteJournal: (id: string) => void;
  onImportState: (newState: TeolearnState) => void;
  onResetAll: () => void;
  onOpenConquistas?: () => void;
  onOpenRanks?: () => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onNavigateTarget?: (target: {
    tab?: MainTab;
    module?: ModuleId;
    action?: 'daily_question' | 'fixation';
  }) => void;
}

export const ProfileModule: React.FC<ProfileModuleProps> = ({
  state,
  activeAccountUid = null,
  activeProfileSlot = null,
  activeProfileAvatarId = null,
  activeProfileDisplayName = null,
  onUpdateProfileIdentity,
  onOpenSettings,
  onUpdateProfile,
  onToggleTheme,
  onAddJournal,
  onDeleteJournal,
  onImportState,
  onResetAll,
  onOpenConquistas,
  onOpenRanks,
  onOpenBibleChapter,
}) => {
  // Progressive disclosure sections — collapsed by default for clean scanning
  const [showDetailedStats, setShowDetailedStats] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Edit profile modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAvatarId, setEditAvatarId] = useState<string>(PROFILE_AVATAR_CATALOG[0].id);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  // Journal form state
  const [jTitle, setJTitle] = useState('');
  const [jRef, setJRef] = useState('');
  const [jKind, setJKind] = useState<JournalEntry['kind']>('Reflexão');
  const [jContent, setJContent] = useState('');

  // Backup & destructive action state
  const [backupMsg, setBackupMsg] = useState('');
  const [backupIsError, setBackupIsError] = useState(false);
  const [confirmDeleteRedirect, setConfirmDeleteRedirect] = useState(false);

  // Read cached-only Top 100 position (0 Firestore reads on profile open!)
  const [cachedRankingEntry, setCachedRankingEntry] = useState<PublicLeaderboardEntry | null>(
    null,
  );
  useEffect(() => {
    let active = true;
    if (!activeAccountUid || !activeProfileSlot) {
      setCachedRankingEntry(null);
      return;
    }
    const viewerEntryId = makeLeaderboardEntryId(activeAccountUid, activeProfileSlot);
    void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((res) => {
      if (!active) return;
      setCachedRankingEntry(res?.currentUserEntry ?? null);
    });
    return () => {
      active = false;
    };
  }, [activeAccountUid, activeProfileSlot]);

  const showCurrentRankingMedal = shouldShowCurrentMedalOnProfile({
    hideRankingBadgeOnProfile: state.profile.hideRankingBadgeOnProfile,
    currentPosition: cachedRankingEntry?.position ?? null,
  });
  const bestHistoricalMedal = useMemo(() => {
    if (state.profile.hideRankingBadgeOnProfile) return null;
    const pos = state.profile.bestRankingPosition;
    if (typeof pos !== 'number' || pos < 1 || pos > 100) return null;
    if (showCurrentRankingMedal && cachedRankingEntry && pos >= cachedRankingEntry.position) {
      return null;
    }
    return (
      getRankingMedalById(state.profile.bestRankingMedalId) ?? getRankingMedalForPosition(pos)
    );
  }, [
    state.profile.hideRankingBadgeOnProfile,
    state.profile.bestRankingPosition,
    state.profile.bestRankingMedalId,
    showCurrentRankingMedal,
    cachedRankingEntry,
  ]);

  const displayName =
    activeProfileDisplayName?.trim() || state.profile.name?.trim() || 'Estudante Tevok';
  const resolvedAvatar = useMemo(
    () => resolveProfileAvatar(activeProfileAvatarId),
    [activeProfileAvatarId]
  );
  const avatarSurface = resolvedAvatar.isFallback
    ? AVATAR_SURFACE_CLASS['legacy-fallback']
    : AVATAR_SURFACE_CLASS[resolvedAvatar.id] ?? AVATAR_SURFACE_CLASS['legacy-fallback'];
  const joinedDateLabel = useMemo(
    () => formatProfileJoinedDate(state.profile.joinedAt),
    [state.profile.joinedAt]
  );

  const level = useMemo(() => evaluateRankProgress(state), [state]);
  const stats = useMemo(() => buildRealProfileStats(state), [state]);
  const recentActivities = useMemo(
    () => buildRecentProfileActivities(state, 5),
    [state.readingHistory, state.attempts, state.journal]
  );

  const learnedIdkCount = state.learnedIdkQuestionIds?.length ?? 0;
  const pendingIdkCount = state.reviews.filter((r) => !r.mastered && r.reason === 'idk').length;
  const termsAndCharactersCount =
    (state.masteredTermIds ?? []).length + (state.studiedCharacterIds ?? []).length;

  const competencies = useMemo(
    () =>
      computeCompetencyScores(
        state.attempts,
        state.completedUnitIds.length,
        state.sermons.filter((s) => !s.isSample).length,
        state.classSimulations.length
      ),
    [state.attempts, state.completedUnitIds.length, state.sermons, state.classSimulations.length]
  );

  const weakTopics = useMemo(() => analyzeWeakPoints(state, SCHOOL_UNITS), [state]);

  const strengthRows = useMemo(() => {
    const keys = Object.keys(COMPETENCY_LABELS) as CompetencyKey[];
    return keys
      .map((k) => ({
        id: k,
        label: COMPETENCY_LABELS[k].label,
        score: competencies[k].score,
        total: competencies[k].correct + competencies[k].wrong + competencies[k].idk,
        detail: `${competencies[k].correct} acertos · ${competencies[k].wrong} erros · ${competencies[k].idk} não sei`,
      }))
      .sort((a, b) => b.score - a.score);
  }, [competencies]);

  const xpBarPercent = Math.min(100, Math.max(0, Math.round(level.progressPercent)));
  const canEditAvatarInCloud = Boolean(activeProfileSlot && onUpdateProfileIdentity);

  useEffect(() => {
    if (!editOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !editSaving) {
        setEditOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editOpen, editSaving]);

  const openEditModal = () => {
    setEditName(displayName);
    setEditAvatarId(
      resolvedAvatar.isFallback ? PROFILE_AVATAR_CATALOG[0].id : resolvedAvatar.id
    );
    setEditError('');
    setEditOpen(true);
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeProfileDisplayName(editName);
    if (!normalized) {
      setEditError('Informe um nome válido para o perfil.');
      return;
    }

    if (canEditAvatarInCloud && activeProfileSlot && onUpdateProfileIdentity) {
      setEditSaving(true);
      setEditError('');
      try {
        const result = await onUpdateProfileIdentity(
          activeProfileSlot,
          normalized,
          editAvatarId
        );
        if (!result.ok) {
          setEditError(
            result.error || 'Não foi possível salvar as alterações na nuvem.'
          );
          return;
        }
        setEditOpen(false);
      } finally {
        setEditSaving(false);
      }
      return;
    }

    onUpdateProfile({ name: normalized });
    setEditOpen(false);
  };

  const handleExportBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tevok-backup-${getLocalDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupIsError(false);
      setBackupMsg('Backup exportado com sucesso.');
    } catch {
      setBackupIsError(true);
      setBackupMsg('Não foi possível exportar o arquivo.');
    }
    setTimeout(() => setBackupMsg(''), 4000);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TeolearnState;
        if (!parsed.profile || !parsed.preferences) throw new Error('inválido');
        onImportState(parsed);
        setBackupIsError(false);
        setBackupMsg('Dados restaurados com sucesso.');
      } catch {
        setBackupIsError(true);
        setBackupMsg('Arquivo de backup inválido.');
      }
      setTimeout(() => setBackupMsg(''), 4500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jContent.trim()) return;
    onAddJournal({
      title: jTitle.trim(),
      reference: jRef.trim() || undefined,
      kind: jKind,
      content: jContent.trim(),
    });
    setJTitle('');
    setJRef('');
    setJContent('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-4">
      {/* A. HERO — Identidade do Perfil Ativo */}
      <section
        aria-label="Identidade do perfil ativo"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1628] via-[#0F1E36] to-[#152844] border border-white/10 text-white p-5 sm:p-7 shadow-xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#C89E3C]/10 blur-3xl"
        />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            {/* Avatar exatamente escolhido pelo usuário (ou fallback neutro seguro para perfis legados) */}
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border flex items-center justify-center shrink-0 text-3xl sm:text-4xl shadow-inner ${avatarSurface}`}
              role="img"
              aria-label={`Ícone do perfil: ${resolvedAvatar.label}`}
              title={resolvedAvatar.label}
            >
              <span>{resolvedAvatar.symbol}</span>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  Perfil ativo
                </span>
                {resolvedAvatar.isFallback && (
                  <span className="text-[11px] text-slate-300/90">
                    Ícone padrão
                  </span>
                )}
                {showCurrentRankingMedal && cachedRankingEntry && (
                  <span
                    data-testid="profile-current-ranking-medal"
                    className="inline-flex items-center gap-1.5"
                    title="Posição atual no ranking global (atualizado em cache de até 4h)"
                  >
                    <RankingMedalBadge medal={cachedRankingEntry.currentMedal} size="xs" />
                    <span className="text-[11px] text-slate-300 tabular-nums">
                      ({cachedRankingEntry.position}º no Top 100)
                    </span>
                  </span>
                )}
              </div>

              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight break-words text-white">
                {displayName}
              </h1>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#E2C16B]">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {level.badgeLabel} · {level.fullTitle}
                  </span>
                </span>
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  Desde {joinedDateLabel}
                </span>
              </div>
              {bestHistoricalMedal && typeof state.profile.bestRankingPosition === 'number' && (
                <div
                  data-testid="profile-best-ranking-medal"
                  className="inline-flex items-center gap-2 pt-0.5 text-[11px] text-slate-300/90"
                >
                  <span>Melhor marca histórica:</span>
                  <RankingMedalBadge medal={bestHistoricalMedal} size="xs" />
                  <span className="tabular-nums text-slate-400">
                    ({state.profile.bestRankingPosition}º lugar)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 md:self-center">
            <button
              type="button"
              onClick={openEditModal}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C89E3C] text-[#0B1628] hover:brightness-105 text-xs sm:text-sm font-bold cursor-pointer transition whitespace-nowrap"
            >
              <Pencil className="w-4 h-4 shrink-0" />
              Editar perfil
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs sm:text-sm font-semibold text-white cursor-pointer transition whitespace-nowrap"
            >
              <Users className="w-4 h-4 shrink-0" />
              Trocar perfil
            </button>
          </div>
        </div>
      </section>

      {/* B. MEU PROGRESSO */}
      <section aria-labelledby="profile-progress-heading" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div>
            <h2
              id="profile-progress-heading"
              className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white"
            >
              Meu progresso
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Resumo real dos seus estudos neste perfil.
            </p>
          </div>
          <InfoPopover
            title="Indicadores reais"
            body="Todos os números abaixo refletem apenas capítulos lidos, lições concluídas, sequências e respostas registradas neste perfil. Nada é estimado ou inventado."
            align="right"
          />
        </div>

        {/* 4 indicadores principais — 2x2 mobile, 4-col desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <span>Leitura bíblica</span>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-navy-950 dark:text-white">
                {stats.chaptersRead}
                <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                  {stats.chaptersRead === 1 ? 'capítulo' : 'capítulos'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                {stats.booksExplored} {stats.booksExplored === 1 ? 'livro explorado' : 'livros explorados'} · de{' '}
                {TOTAL_BIBLE_CHAPTERS.toLocaleString('pt-BR')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <span>Estudos concluídos</span>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-navy-950 dark:text-white">
                {stats.lessonsCompleted}
                <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                  {stats.lessonsCompleted === 1 ? 'lição' : 'lições'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                {stats.missionsCompleted} {stats.missionsCompleted === 1 ? 'missão concluída' : 'missões concluídas'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4" />
              </span>
              <span>Continuidade</span>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-navy-950 dark:text-white">
                {stats.currentStreakDays}
                <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                  {stats.currentStreakDays === 1 ? 'dia seguido' : 'dias seguidos'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                Recorde: {stats.bestStreakDays}d · {stats.accumulatedStudyDays}{' '}
                {stats.accumulatedStudyDays === 1 ? 'dia ativo' : 'dias ativos'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4" />
              </span>
              <span>Quizzes e desafios</span>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-navy-950 dark:text-white leading-tight">
                {stats.quiz.answered > 0 ? (
                  <>
                    {stats.quiz.accuracyPercent}%
                    <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                      precisão
                    </span>
                  </>
                ) : (
                  <span className="font-sans text-base font-semibold text-slate-700 dark:text-slate-200">
                    Sem respostas
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                {stats.quiz.correct} {stats.quiz.correct === 1 ? 'acerto' : 'acertos'} ·{' '}
                {stats.challengesCompleted}{' '}
                {stats.challengesCompleted === 1 ? 'desafio' : 'desafios'}
              </p>
            </div>
          </div>
        </div>

        {/* Atalhos compactos: Ranks e Conquistas */}
        {(onOpenRanks || onOpenConquistas) && (
          <div className="grid sm:grid-cols-2 gap-3">
            {onOpenRanks && (
              <button
                type="button"
                onClick={onOpenRanks}
                className="text-left min-h-[76px] rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 hover:border-[#C89E3C]/60 p-4 flex flex-col gap-2.5 transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#9A7420] dark:text-[#DFB858] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      Ranks
                    </div>
                    <div className="text-sm font-semibold text-navy-950 dark:text-white break-words">
                      {level.badgeLabel} · {level.fullTitle}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B]"
                      style={{ width: `${xpBarPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {stats.totalXp.toLocaleString('pt-BR')} XP
                    </span>
                    <span>
                      {level.blockedByMastery
                        ? 'Falta requisito de domínio'
                        : `${xpBarPercent}% para ${level.nextSubLevelLabel || level.nextTitle}`}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {onOpenConquistas && (
              <button
                type="button"
                onClick={onOpenConquistas}
                className="text-left min-h-[76px] rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 hover:border-[#C89E3C]/60 p-4 flex items-center justify-between gap-3 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#C89E3C]/15 text-[#9A7420] dark:text-[#DFB858] flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#9A7420] dark:text-[#DFB858]">
                      Conquistas
                    </div>
                    <div className="text-sm font-semibold text-navy-950 dark:text-white break-words">
                      {stats.achievementsUnlocked} de {ALL_ACHIEVEMENTS.length} medalhas
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Ver conquistas obtidas e próximas metas
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )}
          </div>
        )}

        {/* Progressive disclosure: Estatísticas detalhadas (fechado por padrão) */}
        <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDetailedStats((v) => !v)}
            aria-expanded={showDetailedStats}
            className="w-full min-h-[52px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <BarChart3 className="w-4 h-4 text-[#9A7420] dark:text-[#DFB858] shrink-0" />
              <div className="min-w-0">
                <span className="text-sm font-semibold text-navy-950 dark:text-white block">
                  Ver estatísticas detalhadas
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Acertos, erros, “Não sei”, evolução real, XP e 5 competências
                </span>
              </div>
            </div>
            {showDetailedStats ? (
              <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
            )}
          </button>

          {showDetailedStats && (
            <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-5">
              {/* Resumo adicional: XP e vocabulário */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#C89E3C]" />
                    XP total acumulado
                  </div>
                  <div className="font-mono text-lg font-bold tabular-nums text-navy-950 dark:text-[#DFB858] mt-0.5">
                    {stats.totalXp.toLocaleString('pt-BR')} XP
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#C89E3C]" />
                    Termos e personagens
                  </div>
                  <div className="font-mono text-lg font-bold tabular-nums text-navy-950 dark:text-white mt-0.5">
                    {termsAndCharactersCount}
                  </div>
                </div>
              </div>

              {/* Detalhamento de Quizzes e Evolução */}
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-[#C89E3C]" />
                      Respostas em quizzes
                    </h3>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      {stats.quiz.totalAttempts}{' '}
                      {stats.quiz.totalAttempts === 1 ? 'registro' : 'registros'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 p-3 text-center">
                      <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {stats.quiz.correct}
                      </div>
                      <div className="text-[11px] text-emerald-800 dark:text-emerald-200">
                        Acertos
                      </div>
                    </div>
                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 p-3 text-center">
                      <div className="font-mono text-lg font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                        {stats.quiz.wrong}
                      </div>
                      <div className="text-[11px] text-rose-800 dark:text-rose-200">
                        Erros
                      </div>
                    </div>
                    <div className="rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 p-3 text-center">
                      <div className="font-mono text-lg font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                        {stats.quiz.idk}
                      </div>
                      <div className="text-[11px] text-amber-900 dark:text-amber-200">
                        Não sei
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex items-start gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>
                      A opção <strong>“Não sei”</strong> não conta como erro e agenda revisões
                      guiadas ({learnedIdkCount} aprendidas · {pendingIdkCount} em revisão).
                    </span>
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#C89E3C]" />
                      Evolução da precisão
                    </h3>
                    {stats.accuracyEvolution.hasEnoughHistory &&
                      stats.accuracyEvolution.deltaPercent !== null && (
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            stats.accuracyEvolution.deltaPercent > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : stats.accuracyEvolution.deltaPercent < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {stats.accuracyEvolution.deltaPercent > 0
                            ? `+${stats.accuracyEvolution.deltaPercent} p.p.`
                            : stats.accuracyEvolution.deltaPercent < 0
                            ? `${stats.accuracyEvolution.deltaPercent} p.p.`
                            : 'Estável'}
                        </span>
                      )}
                  </div>

                  {stats.accuracyEvolution.hasEnoughHistory ? (
                    <div className="space-y-2.5">
                      {stats.accuracyEvolution.buckets.map((bucket) => (
                        <div key={bucket.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-200">
                              {bucket.label}{' '}
                              <span className="text-[11px] text-slate-400">
                                ({bucket.total} resp.)
                              </span>
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-navy-950 dark:text-[#DFB858]">
                              {bucket.accuracy}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0C1829] to-[#C89E3C] dark:from-[#C89E3C] dark:to-[#E5C66B]"
                              style={{ width: `${Math.max(4, bucket.accuracy)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Baseado em {stats.accuracyEvolution.answeredCount} respostas reais (sem
                        incluir “Não sei”).
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-1">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Histórico em construção
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Responda pelo menos{' '}
                        <strong>{stats.accuracyEvolution.minRequiredAnswers} questões</strong> em
                        quizzes (atual: {stats.accuracyEvolution.answeredCount}) para acompanhar a
                        evolução real.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 5 Competências educacionais */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-navy-950 dark:text-white">
                    Competências de estudo (5 áreas)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Leitura, retenção, interpretação, aplicação e comunicação.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                  {strengthRows.map((row) => {
                    const hasData = row.total > 0 || row.score > 0;
                    const tag = !hasData
                      ? 'Sem dados'
                      : row.score >= 70
                      ? 'Forte'
                      : row.score >= 40
                      ? 'Em evolução'
                      : 'Reforçar';
                    return (
                      <div key={row.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-semibold text-navy-900 dark:text-slate-100">
                            {row.label}
                          </span>
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                            {row.score}% · {tag}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          {row.score > 0 && (
                            <div
                              className={`h-full rounded-full ${
                                row.score >= 70
                                  ? 'bg-emerald-500'
                                  : row.score >= 40
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${Math.max(4, row.score)}%` }}
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {row.detail}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {weakTopics.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Temas para reforçar:
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {weakTopics
                        .slice(0, 4)
                        .map((w) => `${w.category} (${w.masteryPercent}%)`)
                        .join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* C. MINHA ATIVIDADE */}
      <section aria-labelledby="profile-activity-heading" className="space-y-3.5">
        <div className="px-0.5">
          <h2
            id="profile-activity-heading"
            className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white"
          >
            Minha atividade
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Últimos registros reais de leitura, quizzes e diário.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
          {recentActivities.length === 0 ? (
            <div className="p-6 text-center space-y-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Nenhuma atividade registrada ainda
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Leia um capítulo, responda a um quiz ou salve uma nota no diário para vê-la aqui.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentActivities.map((activity) => {
                const meta = ACTIVITY_META[activity.kind];
                const Icon = meta.icon;
                const canOpenChapter = Boolean(activity.chapterId && onOpenBibleChapter);

                const content = (
                  <>
                    <span
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${meta.tone}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-sm font-medium text-navy-950 dark:text-slate-100 break-words">
                        {activity.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                        {meta.label} · {activity.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {activity.dateLabel && (
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {activity.dateLabel}
                        </span>
                      )}
                      {canOpenChapter && (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </>
                );

                return (
                  <li key={activity.id}>
                    {canOpenChapter ? (
                      <button
                        type="button"
                        onClick={() => onOpenBibleChapter?.(activity.chapterId!)}
                        className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
                      >
                        {content}
                      </button>
                    ) : (
                      <div className="min-h-[56px] px-4 py-3 flex items-center gap-3">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Diário de estudos preservado integralmente dentro de seção expansível */}
        <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowJournal((v) => !v)}
            aria-expanded={showJournal}
            className="w-full min-h-[52px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <NotebookPen className="w-4 h-4 text-[#9A7420] dark:text-[#DFB858] shrink-0" />
              <div className="min-w-0">
                <span className="text-sm font-semibold text-navy-950 dark:text-white block">
                  Diário de estudos ({state.journal.length})
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Registre reflexões, dúvidas, descobertas e aplicações pessoais
                </span>
              </div>
            </div>
            {showJournal ? (
              <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
            )}
          </button>

          {showJournal && (
            <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleAddJournalSubmit}
                className="lg:col-span-5 space-y-3"
              >
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-navy-950 dark:text-white">
                    Novo registro
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Anotações vinculadas exclusivamente a este perfil.
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={jTitle}
                    onChange={(e) => setJTitle(e.target.value)}
                    placeholder="Título *"
                    aria-label="Título do registro no diário"
                    className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091220] text-sm text-navy-950 dark:text-white"
                  />
                  <select
                    value={jKind}
                    onChange={(e) => setJKind(e.target.value as JournalEntry['kind'])}
                    aria-label="Tipo de registro"
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091220] text-sm text-navy-950 dark:text-white"
                  >
                    <option value="Reflexão">Reflexão</option>
                    <option value="Dúvida">Dúvida</option>
                    <option value="Descoberta">Descoberta</option>
                    <option value="Aplicação">Aplicação</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={jRef}
                  onChange={(e) => setJRef(e.target.value)}
                  placeholder="Referência bíblica opcional (ex.: João 4:24)"
                  aria-label="Referência bíblica opcional"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091220] text-sm text-navy-950 dark:text-white"
                />

                <textarea
                  rows={3}
                  value={jContent}
                  onChange={(e) => setJContent(e.target.value)}
                  placeholder="Escreva sua reflexão..."
                  aria-label="Conteúdo do registro no diário"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091220] text-sm text-navy-950 dark:text-white"
                />

                <button
                  type="submit"
                  className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#0B1628] text-xs font-bold cursor-pointer hover:brightness-105 transition"
                >
                  Registrar no diário
                </button>
              </form>

              <div className="lg:col-span-7 space-y-2.5">
                {state.journal.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Nenhum registro ainda. Anote seu primeiro aprendizado!
                  </div>
                ) : (
                  state.journal.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-slate-50 dark:bg-[#091220]/70 border border-slate-200 dark:border-slate-800 p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                          {entry.kind}
                          {entry.reference ? (
                            <>
                              {' · '}
                              <RichBibleText
                                text={entry.reference}
                                translation={state.preferences.defaultTranslation}
                                enableGlossary={false}
                                enableScripture={state.preferences.scripturePopovers}
                                onOpenBibleChapter={onOpenBibleChapter}
                              />
                            </>
                          ) : null}{' '}
                          · {formatProfileJoinedDate(entry.createdAt)}
                        </div>
                        <h4 className="font-semibold text-sm text-navy-950 dark:text-white break-words">
                          {entry.title}
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                          <RichBibleText
                            text={entry.content}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary={state.preferences.glossaryPopovers}
                            enableScripture={state.preferences.scripturePopovers}
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteJournal(entry.id)}
                        className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0 transition"
                        aria-label={`Excluir registro ${entry.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* D. GERENCIAMENTO DO PERFIL (claramente separado das métricas) */}
      <section aria-labelledby="profile-management-heading" className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="px-0.5">
          <h2
            id="profile-management-heading"
            className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white"
          >
            Gerenciamento do perfil
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Personalização, preferências de estudo, troca de perfil e backup.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {/* Row 1: Editar nome e ícone */}
          <button
            type="button"
            onClick={openEditModal}
            className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                <Pencil className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-navy-950 dark:text-white">
                  Editar nome e ícone
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                  Atual: {displayName} · {resolvedAvatar.label}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Row 2: Preferências de estudo (recolhido por padrão) */}
          <div>
            <button
              type="button"
              onClick={() => setShowPreferences((v) => !v)}
              aria-expanded={showPreferences}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy-950 dark:text-white">
                    Preferências de estudo
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {state.profile.preferredDepth} · {state.profile.dailyMinutes} min/dia · Tema{' '}
                    {state.preferences.theme === 'dark' ? 'escuro' : 'claro'}
                  </div>
                </div>
              </div>
              {showPreferences ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showPreferences && (
              <div className="px-4 sm:px-5 pb-4 pt-2 bg-slate-50/70 dark:bg-[#091220]/50 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="pf-depth"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Profundidade de estudo
                  </label>
                  <select
                    id="pf-depth"
                    value={state.profile.preferredDepth}
                    onChange={(e) =>
                      onUpdateProfile({ preferredDepth: e.target.value as AcademicDepth })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B2E] text-sm text-navy-950 dark:text-white"
                  >
                    {(['Essencial', 'Contextual', 'Analítico', 'Acadêmico'] as const).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pf-min"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Meta diária
                  </label>
                  <select
                    id="pf-min"
                    value={state.profile.dailyMinutes}
                    onChange={(e) =>
                      onUpdateProfile({ dailyMinutes: Number(e.target.value) })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B2E] text-sm text-navy-950 dark:text-white"
                  >
                    {[5, 10, 15, 25, 30, 40].map((m) => (
                      <option key={m} value={m}>
                        {m} minutos
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Aparência
                  </span>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B2E] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-sm font-medium text-navy-950 dark:text-white cursor-pointer transition"
                  >
                    {state.preferences.theme === 'dark' ? (
                      <>
                        <Sun className="w-4 h-4 text-[#DFB858]" />
                        Usar modo claro
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4 text-slate-600" />
                        Usar modo escuro
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Row 3: Configurações gerais do app (atalho opcional) */}
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy-950 dark:text-white">
                    Configurações do aplicativo
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tradução padrão, leitura, notificações e privacidade
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          )}

          {/* Row 4: Trocar de perfil */}
          <button
            type="button"
            onClick={onResetAll}
            className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-navy-950 dark:text-white">
                  Trocar de perfil
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Voltar ao seletor de perfis da sua conta
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Row 5: Opções avançadas e backup (recolhido por padrão) */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy-950 dark:text-white">
                    Opções avançadas e backup
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Exportar ou restaurar JSON e gerenciar exclusão do perfil
                  </div>
                </div>
              </div>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showAdvanced && (
              <div className="px-4 sm:px-5 pb-5 pt-3 bg-slate-50/70 dark:bg-[#091220]/50 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Seu progresso e anotações ficam sincronizados com segurança na nuvem. Você pode
                  exportar uma cópia em JSON para backup pessoal ou restaurar um arquivo válido.
                </p>

                {backupMsg && (
                  <p
                    role="status"
                    className={`text-xs font-medium ${
                      backupIsError
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {backupMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#0B1628] text-xs font-bold cursor-pointer hover:brightness-105 transition"
                  >
                    <Download className="w-4 h-4" />
                    Exportar backup JSON
                  </button>
                  <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B2E] text-xs font-semibold text-navy-950 dark:text-white cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.05] transition">
                    <Upload className="w-4 h-4" />
                    Restaurar backup
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportBackup}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  {!confirmDeleteRedirect ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteRedirect(true)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Gerenciar ou excluir este perfil
                    </button>
                  ) : (
                    <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 p-3.5 space-y-2.5">
                      <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                        Para proteger seu histórico na nuvem, a exclusão permanente de perfil é
                        feita na tela de Gerenciamento de Perfis com confirmação dupla.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteRedirect(false);
                            onResetAll();
                          }}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer transition"
                        >
                          Abrir gerenciamento de perfis
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRedirect(false)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F1B2E] text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="text-center text-xs text-slate-400 dark:text-slate-500 pt-1">
        Tevok · Versão {APP_VERSION_LABEL} · {APP_COPYRIGHT}
      </footer>

      {/* Modal: Editar perfil (nome e ícone) */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-modal-title"
          onClick={() => {
            if (!editSaving) setEditOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveIdentity}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0F1B2E] border border-white/15 text-white p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="edit-profile-modal-title"
                  className="font-editorial text-2xl font-semibold text-white"
                >
                  Editar perfil
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Personalize como este perfil aparece no Tevok.
                </p>
              </div>
              <button
                type="button"
                disabled={editSaving}
                onClick={() => setEditOpen(false)}
                aria-label="Fechar janela de edição"
                className="min-w-[36px] min-h-[36px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-slate-300 cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-profile-name" className="block text-xs font-semibold text-slate-200">
                Nome do perfil
              </label>
              <input
                id="edit-profile-name"
                type="text"
                maxLength={60}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Ex.: Lucas Almeida"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#091220] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C89E3C]"
                required
                autoFocus
              />
            </div>

            {canEditAvatarInCloud ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Ícone do perfil
                  </span>
                  {resolvedAvatar.isFallback && (
                    <span className="text-[11px] text-[#DFB858]">
                      Escolha um ícone para este perfil
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {PROFILE_AVATAR_CATALOG.map((av) => {
                    const selected = editAvatarId === av.id;
                    const surface =
                      AVATAR_SURFACE_CLASS[av.id] ?? AVATAR_SURFACE_CLASS['legacy-fallback'];
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setEditAvatarId(av.id)}
                        aria-pressed={selected}
                        className={`relative min-h-[76px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 cursor-pointer transition ${
                          selected
                            ? `${surface} ring-2 ring-[#C89E3C]`
                            : 'bg-[#091220] border-white/10 hover:border-white/25 text-slate-300'
                        }`}
                      >
                        {selected && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#DFB858] absolute top-1.5 right-1.5" />
                        )}
                        <span className="text-2xl leading-none" aria-hidden="true">
                          {av.symbol}
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-center">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                A escolha de ícone é salva diretamente nos perfis vinculados à nuvem.
              </p>
            )}

            {editError && (
              <p role="alert" className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-2">
                {editError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={editSaving}
                onClick={() => setEditOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/[0.06] cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={editSaving || !editName.trim()}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-bold hover:brightness-105 cursor-pointer disabled:opacity-50"
              >
                {editSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editSaving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
