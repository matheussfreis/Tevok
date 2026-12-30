import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Eye,
  Flame,
  GraduationCap,
  Heart,
  HelpCircle,
  Loader2,
  Lock,
  Moon,
  NotebookPen,
  Pencil,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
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
import { ALL_ACHIEVEMENTS, resolveFeaturedAchievements } from '../data/achievementsData';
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
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import {
  buildRecentProfileActivities,
  computeAgeFromBirthDate,
  formatCreationAgeLabel,
  formatProfileJoinedDate,
  RecentActivityKind,
  resolveProfileAvatar,
  resolveProfileCreationDateLabel,
} from '../utils/profileIdentity';
import {
  AcademicDepth,
  CompetencyKey,
  JournalEntry,
  MainTab,
  ModuleId,
  ReligiousPreference,
  SavedContentItem,
  TeolearnState,
} from '../types/teolearn';
import { APP_COPYRIGHT, APP_VERSION_LABEL } from '../config/appMeta';
import {
  formatReligiousPreferenceLabel,
  shouldShowReligiousUpdateInvite,
} from '../data/religiousTraditionsData';
import {
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
} from '../utils/profilePhoto';
import { EditProfileModal, type EditProfileModalExtras } from './EditProfileModal';
import { InfoPopover } from './InfoPopover';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileFrameCard } from './ProfileFrameCard';
import { RichBibleText } from './RichBibleText';
import { RankingMedalBadge } from './RankingMedalBadge';
import { RankIndividualCard, RankPill } from './RankEmblem';
import { SavedLibrarySection } from './SavedLibrarySection';
import { ShareStudyButton } from './ShareStudyModal';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import { globalLeaderboardLoader } from '../services/leaderboardService';
import {
  getRankingMedalById,
  getRankingMedalForPosition,
  makeLeaderboardEntryId,
  shouldShowCurrentMedalOnProfile,
  type PublicLeaderboardEntry,
} from '../utils/leaderboard';
import { buildProfileShareInput, buildProgressShareInput } from '../utils/shareBuilders';
import {
  getProfileFrameById,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from '../utils/profileFrames';
import { ProfileFramesStudioModal } from './ProfileFramesStudioModal';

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
  prayer: {
    icon: Heart,
    tone: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/20',
    label: 'Oração',
  },
};

export interface ProfileModuleProps {
  state: TeolearnState;
  activeAccountUid?: string | null;
  activeAccountPhotoUrl?: string | null;
  activeProfilePhotoUrl?: string | null;
  activeRankingThumbDataUrl?: string | null;
  activeProfileSlot?: ProfileSlot | null;
  activeProfileAvatarId?: string | null;
  activeProfileDisplayName?: string | null;
  initialEditSection?: 'general' | 'photo' | 'tradition' | null;
  onConsumeInitialEditSection?: () => void;
  onUpdateProfileIdentity?: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string,
    extras?: EditProfileModalExtras,
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateReligiousPreference?: (next: ReligiousPreference | null) => void;
  onSnoozeReligiousInvite?: () => void;
  onDismissReligiousInvite?: () => void;
  profileLoaded?: boolean;
  onOpenSettings?: () => void;
  onUpdateProfile: (partial: Partial<TeolearnState['profile']>) => void;
  onSaveProfileFrame?: (
    partial: Partial<TeolearnState['profile']>,
  ) => Promise<{ ok: boolean; error?: string }>;
  onToggleTheme: () => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteJournal: (id: string) => void;
  onImportState: (newState: TeolearnState) => void;
  onResetAll: () => void;
  onOpenConquistas?: () => void;
  onOpenRanks?: () => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenSavedItem?: (item: SavedContentItem) => void;
  onRemoveSavedItem?: (savedId: string) => void;
  onNavigateTarget?: (target: {
    tab?: MainTab;
    module?: ModuleId;
    action?: 'daily_question' | 'fixation';
  }) => void;
}

export const ProfileModule: React.FC<ProfileModuleProps> = ({
  state,
  activeAccountUid = null,
  activeAccountPhotoUrl = null,
  activeProfilePhotoUrl = null,
  activeRankingThumbDataUrl = null,
  activeProfileSlot = null,
  activeProfileAvatarId = null,
  activeProfileDisplayName = null,
  initialEditSection = null,
  onConsumeInitialEditSection,
  onUpdateProfileIdentity,
  onUpdateReligiousPreference,
  onSnoozeReligiousInvite,
  onDismissReligiousInvite,
  profileLoaded = true,
  onOpenSettings,
  onUpdateProfile,
  onSaveProfileFrame,
  onToggleTheme,
  onAddJournal,
  onDeleteJournal,
  onImportState,
  onResetAll,
  onOpenConquistas,
  onOpenRanks,
  onOpenBibleChapter,
  onOpenSavedItem,
  onRemoveSavedItem,
}) => {
  // Progressive disclosure sections — collapsed by default for clean scanning
  const [showDetailedStats, setShowDetailedStats] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Edit profile modal & Frames Studio state
  const [editOpen, setEditOpen] = useState(false);
  const [framesStudioOpen, setFramesStudioOpen] = useState(false);
  const [editInitialSection, setEditInitialSection] = useState<'general' | 'photo' | 'tradition'>(
    'general',
  );

  useEffect(() => {
    if (!initialEditSection) return;
    setEditInitialSection(initialEditSection);
    setEditOpen(true);
    onConsumeInitialEditSection?.();
  }, [initialEditSection, onConsumeInitialEditSection]);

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
  const [cachedRankingFetchedAtMs, setCachedRankingFetchedAtMs] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    if (!activeAccountUid || !activeProfileSlot) {
      setCachedRankingEntry(null);
      setCachedRankingFetchedAtMs(null);
      return;
    }
    const viewerEntryId = makeLeaderboardEntryId(activeAccountUid, activeProfileSlot);
    const refreshCachedEntry = () => {
      void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((res) => {
        if (!active) return;
        setCachedRankingEntry(res?.currentUserEntry ?? null);
        setCachedRankingFetchedAtMs(res?.fetchedAtMs ?? null);
      });
    };
    refreshCachedEntry();
    const unsub = globalLeaderboardLoader.subscribe(refreshCachedEntry);
    return () => {
      active = false;
      unsub();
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

  const todayLocalKey = useLocalDateKey();
  const displayName =
    activeProfileDisplayName?.trim() || state.profile.name?.trim() || 'Estudante Tevok';
  const photoMeta = useMemo(
    () => normalizeProfilePhotoMeta(state.profile.photoMeta),
    [state.profile.photoMeta],
  );
  const effectivePhoto = useMemo(
    () =>
      resolveEffectiveProfilePhoto({
        photoMeta,
        customPhotoDataUrl: activeProfilePhotoUrl,
        accountGooglePhotoUrl: activeAccountPhotoUrl,
      }),
    [photoMeta, activeProfilePhotoUrl, activeAccountPhotoUrl],
  );
  const religiousLabel = useMemo(
    () => formatReligiousPreferenceLabel(state.religiousPreference),
    [state.religiousPreference],
  );
  const showReligiousInvite = useMemo(
    () =>
      profileLoaded !== false &&
      shouldShowReligiousUpdateInvite(
        state.religiousPreference,
        state.religiousPromptState,
      ),
    [profileLoaded, state.religiousPreference, state.religiousPromptState],
  );
  const joinedDateLabel = useMemo(
    () => resolveProfileCreationDateLabel(state.profile),
    [state.profile.createdLocalDate, state.profile.joinedAt]
  );
  const accountAgeLabel = useMemo(
    () => formatCreationAgeLabel(state.profile),
    [state.profile.createdLocalDate, state.profile.joinedAt, todayLocalKey]
  );
  const featuredAchievements = useMemo(
    () =>
      resolveFeaturedAchievements(
        state.featuredAchievementIds,
        state.unlockedAchievementIds,
      ),
    [state.featuredAchievementIds, state.unlockedAchievementIds],
  );
  const computedAge = useMemo(
    () => computeAgeFromBirthDate(state.profile.birthDate),
    [state.profile.birthDate, todayLocalKey]
  );

  const level = useMemo(() => evaluateRankProgress(state), [state]);
  const stats = useMemo(() => buildRealProfileStats(state), [state]);
  const frameInventory = useMemo(
    () =>
      resolveProfileFrameInventory({
        xp: state.xp,
        unlockedAchievementIds: state.unlockedAchievementIds,
        specialRecognitionIds: state.specialRecognitionIds,
        persistedUnlockedFrameIds: state.unlockedFrameIds,
        currentRankingPosition: cachedRankingEntry?.position ?? null,
        isActiveSubscriber: false,
      }),
    [
      state.xp,
      state.unlockedAchievementIds,
      state.specialRecognitionIds,
      state.unlockedFrameIds,
      cachedRankingEntry?.position,
    ],
  );
  const rankingStatusResolved = cachedRankingFetchedAtMs !== null;

  const effectiveFrame = useMemo(
    () =>
      resolveEffectiveProfileFrame({
        equippedFrameId: state.profile.equippedFrameId ?? null,
        fallbackPermanentFrameId: state.profile.fallbackPermanentFrameId ?? null,
        inventory: frameInventory,
        currentRankingPosition: cachedRankingEntry?.position ?? null,
        hideRankingBadge: Boolean(state.profile.hideRankingBadgeOnProfile),
        rankingStatusResolved,
      }),
    [
      state.profile.equippedFrameId,
      state.profile.fallbackPermanentFrameId,
      state.profile.hideRankingBadgeOnProfile,
      frameInventory,
      cachedRankingEntry?.position,
      rankingStatusResolved,
    ],
  );

  // Auto-deactivate expired dynamic ranking frame ONLY after a real ranking snapshot has resolved
  useEffect(() => {
    if (!rankingStatusResolved || !effectiveFrame.dynamicFrameExpired) return;
    onUpdateProfile({
      equippedFrameId: effectiveFrame.activeFrameId,
    });
  }, [
    rankingStatusResolved,
    effectiveFrame.dynamicFrameExpired,
    effectiveFrame.activeFrameId,
    onUpdateProfile,
  ]);

  const handleApplyFrame = async (
    nextFrameId: string | null,
  ): Promise<{ ok: boolean; error?: string }> => {
    let partial: Partial<TeolearnState['profile']>;
    if (nextFrameId === null) {
      partial = {
        equippedFrameId: null,
        fallbackPermanentFrameId: null,
      };
    } else {
      const def = getProfileFrameById(nextFrameId);
      if (!def) {
        return { ok: false, error: 'Moldura selecionada não encontrada no catálogo.' };
      }
      const isUnlocked = frameInventory.unlockedFrameIds.includes(def.id);
      if (!isUnlocked) {
        return { ok: false, error: 'Esta moldura ainda não está desbloqueada na sua conta.' };
      }
      partial = {
        equippedFrameId: def.id,
        ...(def.isPermanent ? { fallbackPermanentFrameId: def.id } : {}),
      };
    }
    if (onSaveProfileFrame) {
      return onSaveProfileFrame(partial);
    }
    onUpdateProfile(partial);
    return { ok: true };
  };
  const profileShareInput = useMemo(
    () =>
      buildProfileShareInput({
        state,
        displayName,
        avatarId: activeProfileAvatarId,
        avatarPhotoUrl: effectivePhoto.url,
        rankingEntry: cachedRankingEntry,
        rankingFetchedAtMs: cachedRankingFetchedAtMs,
      }),
    [
      state,
      displayName,
      activeProfileAvatarId,
      effectivePhoto.url,
      cachedRankingEntry,
      cachedRankingFetchedAtMs,
    ],
  );
  const progressShareInput = useMemo(
    () =>
      buildProgressShareInput({
        origin: 'progresso',
        moduleLabel: 'Progresso de Estudos',
        kicker: level.fullTitle,
        title: `Jornada bíblica de ${displayName}`,
        summary: `Leitura bíblica, lições concluídas e constância registradas no Tevok.`,
        completedCount: stats.chaptersRead,
        totalCount: TOTAL_BIBLE_CHAPTERS,
        unitLabel: 'capítulos lidos',
        highlightNote: `${stats.booksExplored} livro(s) explorado(s), ${stats.lessonsCompleted} lição(ões) concluída(s) e ${state.unlockedAchievementIds.length} conquista(s) desbloqueada(s).`,
        badgeIcon: 'book',
        extraMetrics: [
          {
            id: 'xp',
            label: 'Experiência',
            value: `${state.xp.toLocaleString('pt-BR')} XP`,
            defaultEnabled: true,
          },
          {
            id: 'streak',
            label: 'Sequência',
            value: `${stats.currentStreakDays}d`,
            defaultEnabled: stats.currentStreakDays > 0,
          },
        ],
      }),
    [state, displayName, level, stats],
  );
  const recentActivities = useMemo(
    () => buildRecentProfileActivities(state, 5),
    [state.readingHistory, state.attempts, state.journal, state.dailyPsalmPrayedDates]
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

  const openEditModal = (section: 'general' | 'photo' | 'tradition' = 'general') => {
    setEditInitialSection(section);
    setEditOpen(true);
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
      {/* A. HERO — Identidade do Perfil Ativo com Moldura Ornamental Completa */}
      <ProfileFrameCard
        frame={effectiveFrame.activeFrame}
        rankingPosition={cachedRankingEntry?.position ?? null}
        showRankingBadge={false}
        radius="3xl"
        data-testid="profile-hero-frame-card"
        innerClassName={
          effectiveFrame.activeFrame
            ? 'relative overflow-hidden bg-gradient-to-br from-[#0B1628] via-[#0F1E36] to-[#152844] text-white p-5 sm:p-7'
            : ''
        }
      >
      <section
        aria-label="Identidade do perfil ativo"
        className={
          effectiveFrame.activeFrame
            ? 'relative'
            : 'relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1628] via-[#0F1E36] to-[#152844] border border-white/10 text-white p-5 sm:p-7 shadow-xl'
        }
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#C89E3C]/10 blur-3xl"
        />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            {/* Foto real do perfil ou avatar neutro com iniciais */}
            <InteractiveIconButton
              label="Alterar foto de perfil"
              description="Carregar, recortar ou usar foto da conta"
              tooltipPlacement="bottom"
              onClick={() => openEditModal('photo')}
              className="relative group shrink-0 rounded-full focus:outline-none focus:ring-2 focus:ring-[#DFB858] cursor-pointer"
            >
              <ProfileAvatar
                photoUrl={effectivePhoto.url}
                displayName={displayName}
                size="xl"
                shape="circle"
                frameId={effectiveFrame.activeFrameId}
                subtleRingOnly={Boolean(effectiveFrame.activeFrame)}
                rankingPosition={cachedRankingEntry?.position ?? null}
                showRankingBadge={showCurrentRankingMedal}
                ring
              />
            </InteractiveIconButton>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  Perfil ativo
                </span>
                {religiousLabel && (
                  <button
                    type="button"
                    data-testid="profile-religious-tradition-badge"
                    onClick={() => openEditModal('tradition')}
                    title={
                      state.religiousPreference?.visibility === 'public'
                        ? 'Tradição cristã informada (visível no perfil) — clique para editar ou remover'
                        : 'Tradição cristã informada (privada, visível apenas para você) — clique para editar ou remover'
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-[11px] font-medium text-slate-200 transition-colors cursor-pointer"
                  >
                    {state.religiousPreference?.visibility === 'public' ? (
                      <Eye className="w-3 h-3 text-[#DFB858] shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-slate-300 shrink-0" />
                    )}
                    <span className="truncate max-w-[200px]">{religiousLabel}</span>
                  </button>
                )}
                {showCurrentRankingMedal && cachedRankingEntry && (
                  <span
                    data-testid="profile-current-ranking-medal"
                    className="inline-flex items-center gap-1.5"
                    title="Posição atual no ranking global (sincronizada em fila com a nuvem)"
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

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-300">
                <RankPill rankTitle={level.fullTitle} compact />
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-slate-300" data-testid="profile-creation-date">
                  <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span>
                    Desde {joinedDateLabel} · {accountAgeLabel}
                  </span>
                </span>
                {computedAge !== null && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span
                      data-testid="profile-computed-age"
                      className="inline-flex items-center gap-1 text-slate-200 font-medium tabular-nums"
                      title="Idade calculada localmente a partir da sua data de nascimento privada"
                    >
                      {computedAge} {computedAge === 1 ? 'ano' : 'anos'}
                    </span>
                  </>
                )}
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

              {/* Up to 4 Public Featured Achievements */}
              {(featuredAchievements.length > 0 || onOpenConquistas) && (
                <div
                  data-testid="profile-featured-achievements"
                  className="pt-2 flex flex-wrap items-center gap-1.5"
                >
                  {featuredAchievements.map((ach) => (
                    <span
                      key={ach.id}
                      title={`${ach.title} — ${ach.description}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#C89E3C]/20 border border-[#C89E3C]/45 text-[11px] font-semibold text-[#F0CF77]"
                    >
                      <Star className="w-3 h-3 fill-current shrink-0" />
                      <span className="truncate max-w-[170px]">{ach.title}</span>
                    </span>
                  ))}
                  {onOpenConquistas && (
                    <button
                      type="button"
                      onClick={onOpenConquistas}
                      className="text-[11px] font-medium text-slate-300 hover:text-[#F0CF77] underline-offset-2 hover:underline cursor-pointer"
                    >
                      {featuredAchievements.length > 0
                        ? `Editar destaques (${featuredAchievements.length}/4)`
                        : 'Destacar conquistas (até 4)'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div
            data-testid="profile-hero-actions"
            className="flex items-center gap-2.5 shrink-0 md:self-center"
          >
            <InteractiveIconButton
              data-testid="profile-frames-studio-btn"
              label="Molduras do perfil"
              description={`${frameInventory.totalUnlocked} desbloqueadas · Personalize sua foto`}
              badgeCount={frameInventory.totalUnlocked}
              tooltipPlacement="top"
              onClick={() => setFramesStudioOpen(true)}
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-[#C89E3C]/50 text-[#F5DC8E] cursor-pointer shadow-sm"
            >
              <Sparkles className="w-[18px] h-[18px]" />
            </InteractiveIconButton>

            <ShareStudyButton
              input={profileShareInput}
              variant="icon"
              label="Compartilhar perfil"
              testId="profile-share-btn"
              className="!w-11 !h-11 !min-w-[44px] !min-h-[44px] !rounded-xl !bg-white/[0.08] hover:!bg-white/[0.15] !border !border-white/15 !text-white"
            />

            <InteractiveIconButton
              data-testid="profile-edit-btn"
              label="Editar perfil"
              description="Alterar nome, foto, tradição cristã e privacidade"
              tooltipPlacement="top"
              onClick={() => openEditModal('general')}
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-[#C89E3C] text-[#0B1628] hover:brightness-105 cursor-pointer shadow-sm"
            >
              <Pencil className="w-[18px] h-[18px]" />
            </InteractiveIconButton>

            <InteractiveIconButton
              data-testid="profile-switch-btn"
              label="Trocar perfil"
              description="Alternar entre os perfis desta conta"
              tooltipPlacement="top"
              onClick={onResetAll}
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-white cursor-pointer shadow-sm"
            >
              <Users className="w-[18px] h-[18px]" />
            </InteractiveIconButton>
          </div>
        </div>
      </section>
      </ProfileFrameCard>

      {/* Convite discreto e opcional para atualizar tradição cristã (usuários existentes) */}
      {showReligiousInvite && (
        <section
          data-testid="profile-religious-invite-banner"
          aria-label="Personalizar tradição cristã no perfil"
          className="rounded-2xl bg-amber-50/70 dark:bg-[#111E34] border border-[#C89E3C]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#C89E3C]/15 text-[#9A7420] dark:text-[#DFB858] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-sm font-semibold text-navy-950 dark:text-white">
                Deseja informar sua tradição cristã? (Opcional)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Opcional e privado (LGPD). Ajuda o Tevok a destacar notas contextuais respeitosas
                quando surgirem temas com diferentes tradições — sem alterar a doutrina central.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="profile-religious-invite-accept"
              onClick={() => openEditModal('tradition')}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#C89E3C] hover:brightness-105 text-[#0B1628] text-xs font-bold cursor-pointer"
            >
              Informar tradição
            </button>
            {onSnoozeReligiousInvite && (
              <button
                type="button"
                onClick={onSnoozeReligiousInvite}
                className="min-h-[38px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                Depois
              </button>
            )}
            {onDismissReligiousInvite && (
              <button
                type="button"
                aria-label="Dispensar convite de tradição cristã"
                onClick={onDismissReligiousInvite}
                className="min-h-[38px] px-2.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                Não perguntar
              </button>
            )}
          </div>
        </section>
      )}

      {/* B. MEU PROGRESSO */}
      <section aria-labelledby="profile-progress-heading" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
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
          <div className="flex items-center gap-2">
            <ShareStudyButton
              input={progressShareInput}
              variant="outline"
              label="Compartilhar"
              testId="profile-progress-share-btn"
              className="!min-h-[36px] !px-2.5"
            />
            <InfoPopover
              title="Indicadores reais"
              body="Todos os números abaixo refletem apenas capítulos lidos, lições concluídas, sequências e respostas registradas neste perfil. Nada é estimado ou inventado."
              align="right"
            />
          </div>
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

        {/* Destaque separado: Rank Individual vs Ranking Geral / Conquistas */}
        {(onOpenRanks || onOpenConquistas) && (
          <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 items-stretch">
            {onOpenRanks && (
              <RankIndividualCard
                title={level.title}
                divisionRoman={level.divisionRoman}
                fullTitle={level.fullTitle}
                xp={stats.totalXp}
                progressPercent={xpBarPercent}
                xpRemainingToNext={level.xpRemainingToNext}
                nextSubLevelLabel={level.nextSubLevelLabel}
                isMaxed={level.nextSubLevelLabel === 'Patamar máximo'}
                onClick={onOpenRanks}
                testId="profile-rank-individual-card"
              />
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {onOpenRanks && (
                <button
                  type="button"
                  onClick={onOpenRanks}
                  data-testid="profile-global-ranking-card"
                  className="text-left min-h-[72px] rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 hover:border-[#C89E3C]/60 p-4 flex items-center justify-between gap-3 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/12 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Ranking geral
                      </div>
                      <div className="text-sm font-semibold text-navy-950 dark:text-white break-words">
                        {showCurrentRankingMedal && cachedRankingEntry
                          ? `${cachedRankingEntry.position}º lugar no Top 100`
                          : 'Ver pódio e Top 100'}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Posição entre participantes por XP
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              )}

              {onOpenConquistas && (
                <button
                  type="button"
                  onClick={onOpenConquistas}
                  className="text-left min-h-[72px] rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 hover:border-[#C89E3C]/60 p-4 flex items-center justify-between gap-3 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#C89E3C]/15 text-[#9A7420] dark:text-[#DFB858] flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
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

      {/* B2. MEUS SALVOS */}
      <SavedLibrarySection
        state={state}
        onOpenItem={onOpenSavedItem}
        onRemoveItem={onRemoveSavedItem}
      />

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
          {/* Row 1: Editar perfil, foto e tradição */}
          <button
            type="button"
            onClick={() => openEditModal('general')}
            className="w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                <Pencil className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-navy-950 dark:text-white">
                  Editar perfil, foto e tradição
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                  {displayName} ·{' '}
                  {effectivePhoto.url ? 'Foto de perfil configurada' : 'Avatar padrão com iniciais'}
                  {religiousLabel ? ` · ${religiousLabel}` : ''}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Row 1b: Visibilidade independente da foto no ranking */}
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-navy-950 dark:text-white">
                  Exibir minha foto no ranking
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {state.profile.rankingVisibility === 'anonymous'
                    ? 'Oculta enquanto o modo anônimo no ranking estiver ativo.'
                    : photoMeta.showPhotoInRanking
                    ? 'Sua foto aparece no Top 100. Desative a qualquer momento sem apagar sua foto.'
                    : 'No ranking aparece apenas o avatar neutro. Sua foto privada permanece intacta aqui.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              data-testid="profile-ranking-photo-toggle"
              aria-checked={photoMeta.showPhotoInRanking}
              aria-label="Exibir minha foto no ranking"
              onClick={() =>
                onUpdateProfile({
                  photoMeta: {
                    ...photoMeta,
                    showPhotoInRanking: !photoMeta.showPhotoInRanking,
                  },
                })
              }
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                photoMeta.showPhotoInRanking
                  ? 'bg-navy-900 dark:bg-[#C89E3C]'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                  photoMeta.showPhotoInRanking ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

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

      {/* Modal compartilhado: Editar perfil (nome, foto, tradição cristã e nascimento) */}
      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        profile={state.profile}
        religiousPreference={state.religiousPreference}
        activeProfileSlot={activeProfileSlot}
        activeProfileDisplayName={activeProfileDisplayName}
        activeProfileAvatarId={activeProfileAvatarId}
        activeProfilePhotoUrl={activeProfilePhotoUrl}
        activeRankingThumbDataUrl={activeRankingThumbDataUrl}
        accountGooglePhotoUrl={activeAccountPhotoUrl}
        equippedFrameId={effectiveFrame.activeFrameId}
        initialSection={editInitialSection}
        onUpdateProfileIdentity={onUpdateProfileIdentity}
        onUpdateProfile={onUpdateProfile}
        onUpdateReligiousPreference={onUpdateReligiousPreference}
      />

      <ProfileFramesStudioModal
        open={framesStudioOpen}
        displayName={displayName}
        photoUrl={effectivePhoto.url}
        inventory={frameInventory}
        equippedFrameId={effectiveFrame.activeFrameId}
        currentRankingPosition={cachedRankingEntry?.position ?? null}
        hideRankingBadgeOnProfile={Boolean(state.profile.hideRankingBadgeOnProfile)}
        onApplyFrame={handleApplyFrame}
        onClose={() => setFramesStudioOpen(false)}
      />
    </div>
  );
};
