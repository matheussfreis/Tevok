import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  GraduationCap,
  Heart,
  Play,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import {
  FORMATION_TOPIC_BY_ID,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import { shouldShowReligiousUpdateInvite } from '../data/religiousTraditionsData';
import {
  computeRetentionProfile,
  evaluateRankProgress,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import {
  buildDefaultModuleTasks,
  computeAdaptiveDailyGoalSuggestions,
  DAILY_TASK_MODULE_REGISTRY,
  type DailyGoalProgressItem,
  evaluateDailyGoalsProgress,
  getRecommendedNextDailyTask,
  sanitizeDailyGoalConfig,
  STUDENT_INTERESTS_META,
  summarizeDailyTaskHistory,
} from '../engine/dailyGoals';
import { getDailyReadingPlan } from '../engine/dailyReadingPlan';
import { getMegaQuizStats } from '../engine/megaQuizBank';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import {
  DailyGoalConfig,
  MainTab,
  ModuleId,
  StudentInterestId,
  TeolearnState,
} from '../types/teolearn';
import { useUiPref } from '../engine/uiPrefs';
import { computeAccumulatedStudyDays } from '../utils/profileStats';
import { recommendEssentialStudy } from '../utils/schoolRecommendations';
import { InfoPopover } from './InfoPopover';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileFrameCard } from './ProfileFrameCard';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import { globalLeaderboardLoader } from '../services/leaderboardService';
import { makeLeaderboardEntryId } from '../utils/leaderboard';
import {
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
} from '../utils/profilePhoto';
import {
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from '../utils/profileFrames';

interface DashboardProps {
  state: TeolearnState;
  activeProfilePhotoUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  activeAccountUid?: string | null;
  activeProfileSlot?: string | null;
  onNavigateTab: (tab: MainTab) => void;
  onOpenModule: (mod: ModuleId, targetId?: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onStartDailyQuestion: () => void;
  onStartFixationTest: (category?: string) => void;
  onCompleteMission?: (missionId: string, xpReward: number) => void;
  onToggleATInterest?: (groupId: string) => void;
  onMarkDailyPsalmPrayed?: (psalmNumber: number, chapterId: string) => void;
  onUpdateDailyGoalConfig?: (config: DailyGoalConfig) => void;
  onOpenTutorial?: () => void;
  onOpenReligiousPreference?: () => void;
  onSnoozeReligiousInvite?: () => void;
  onDismissReligiousInvite?: () => void;
  profileLoaded?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  state,
  activeProfilePhotoUrl = null,
  accountGooglePhotoUrl = null,
  activeAccountUid = null,
  activeProfileSlot = null,
  onNavigateTab,
  onOpenModule,
  onOpenBibleChapter,
  onStartDailyQuestion,
  onUpdateDailyGoalConfig,
  onOpenReligiousPreference,
  onSnoozeReligiousInvite,
  onDismissReligiousInvite,
  profileLoaded = true,
}) => {
  const [showIdentityDetails, setShowIdentityDetails] = useUiPref('dash:identity', false);
  const [showEssential, setShowEssential] = useUiPref('dash:essential', true);
  const [showDailyTasks, setShowDailyTasks] = useUiPref('dash:daily', true);
  const [showShortcuts, setShowShortcuts] = useUiPref('dash:shortcuts', true);
  const [showStatsStrip, setShowStatsStrip] = useUiPref('dash:stats', false);

  // Calm daily tasks secondary disclosure + step-by-step personalization flow
  const [showRoutineDetails, setShowRoutineDetails] = useState(false);
  const [editingDailyGoals, setEditingDailyGoals] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  const levelInfo = evaluateRankProgress(state);
  const outcomes = summarizeOutcomes(state.attempts);
  const quizStats = useMemo(() => getMegaQuizStats(), []);
  const retention = computeRetentionProfile(
    state.attempts,
    state.reviews,
    state.preferences.lessonPace,
  );
  const normalizedUnits = useMemo(
    () => normalizeCompletedUnitIds(state.completedUnitIds),
    [state.completedUnitIds],
  );
  const completedNTCount = NT_CURRICULUM.filter((l) =>
    normalizedUnits.includes(l.id),
  ).length;
  const pendingWeak = state.reviews.filter((r) => !r.mastered).length;
  const transMeta =
    ALL_TRANSLATIONS.find((t) => t.id === state.preferences.defaultTranslation) ??
    ALL_TRANSLATIONS[0];

  const greetingName = state.profile.name?.trim() || 'Estudante';
  const displayRank = levelInfo.fullTitle;
  const displayRankBadge = levelInfo.badgeLabel;
  const todayStr = useLocalDateKey();

  const effectivePhoto = useMemo(
    () =>
      resolveEffectiveProfilePhoto({
        photoMeta: normalizeProfilePhotoMeta(state.profile.photoMeta),
        customPhotoDataUrl: activeProfilePhotoUrl,
        accountGooglePhotoUrl,
      }),
    [state.profile.photoMeta, activeProfilePhotoUrl, accountGooglePhotoUrl],
  );

  // Cached-only global ranking position (0 Firestore reads on Home open)
  const [cachedRankingPos, setCachedRankingPos] = useState<number | null>(null);
  const [rankingResolved, setRankingResolved] = useState(false);
  useEffect(() => {
    let active = true;
    if (!activeAccountUid || !activeProfileSlot) {
      setCachedRankingPos(null);
      setRankingResolved(false);
      return;
    }
    const viewerEntryId = makeLeaderboardEntryId(activeAccountUid, activeProfileSlot);
    const refresh = () => {
      void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((res) => {
        if (!active) return;
        setCachedRankingPos(res?.currentUserEntry?.position ?? null);
        setRankingResolved(res?.fetchedAtMs != null);
      });
    };
    refresh();
    const unsub = globalLeaderboardLoader.subscribe(refresh);
    return () => {
      active = false;
      unsub();
    };
  }, [activeAccountUid, activeProfileSlot]);

  const effectiveFrame = useMemo(() => {
    const inventory = resolveProfileFrameInventory({
      xp: state.xp,
      unlockedAchievementIds: state.unlockedAchievementIds,
      specialRecognitionIds: state.specialRecognitionIds,
      persistedUnlockedFrameIds: state.unlockedFrameIds,
      currentRankingPosition: cachedRankingPos,
    });
    return resolveEffectiveProfileFrame({
      equippedFrameId: state.profile.equippedFrameId,
      fallbackPermanentFrameId: state.profile.fallbackPermanentFrameId,
      inventory,
      currentRankingPosition: cachedRankingPos,
      hideRankingBadge: Boolean(state.profile.hideRankingBadgeOnProfile),
      rankingStatusResolved: rankingResolved,
    });
  }, [
    state.xp,
    state.unlockedAchievementIds,
    state.specialRecognitionIds,
    state.unlockedFrameIds,
    state.profile.equippedFrameId,
    state.profile.fallbackPermanentFrameId,
    state.profile.hideRankingBadgeOnProfile,
    cachedRankingPos,
    rankingResolved,
  ]);

  const dailyPlan = useMemo(() => getDailyReadingPlan(state, todayStr), [state, todayStr]);
  const dailyGoals = useMemo(
    () => evaluateDailyGoalsProgress(state, todayStr),
    [state, todayStr],
  );
  const nextDailyTask = useMemo(
    () => getRecommendedNextDailyTask(dailyGoals),
    [dailyGoals],
  );
  const historySummary = useMemo(
    () => summarizeDailyTaskHistory(state.dailyTaskHistory, 7),
    [state.dailyTaskHistory],
  );

  const [draftGoals, setDraftGoals] = useState<DailyGoalConfig>(() => dailyGoals.config);
  const adaptiveSuggestion = useMemo(
    () => computeAdaptiveDailyGoalSuggestions(state, draftGoals.focusInterests),
    [state, draftGoals.focusInterests],
  );

  const essentialRec = useMemo(() => recommendEssentialStudy(state), [state]);
  const showReligiousInvite = useMemo(
    () =>
      profileLoaded !== false &&
      Boolean(onOpenReligiousPreference) &&
      shouldShowReligiousUpdateInvite(
        state.religiousPreference,
        state.religiousPromptState,
      ),
    [profileLoaded, onOpenReligiousPreference, state.religiousPreference, state.religiousPromptState],
  );
  const activeFormationTopic = useMemo(() => {
    const cf = normalizeFormationProgress(state.christianFormationProgress);
    const done = new Set(cf.completedTopicIds);
    let best: { topicId: string; title: string; step: number; total: number; updatedAtIso: string } | null = null;
    for (const [tid, ts] of Object.entries(cf.topicStates ?? {})) {
      if (done.has(tid) || (ts.status !== 'in_progress' && ts.status !== 'paused')) continue;
      const t = FORMATION_TOPIC_BY_ID.get(tid);
      if (!t) continue;
      if (!best || ts.updatedAtIso > best.updatedAtIso) {
        best = {
          topicId: tid,
          title: t.title,
          step: ts.currentStep + 1,
          total: ts.totalSteps,
          updatedAtIso: ts.updatedAtIso,
        };
      }
    }
    return best;
  }, [state.christianFormationProgress]);
  const psalmItem = dailyPlan.items.find((i) => i.kind === 'psalm');
  const psalmPrayedToday = (state.dailyPsalmPrayedDates ?? []).includes(todayStr);

  const openGoalEditor = () => {
    setDraftGoals(sanitizeDailyGoalConfig(dailyGoals.config));
    setWizardStep(1);
    setEditingDailyGoals((prev) => !prev);
  };

  const toggleDraftInterest = (interestId: StudentInterestId) => {
    setDraftGoals((prev) => {
      const cur = prev.focusInterests ?? [];
      const exists = cur.includes(interestId);
      const next = exists
        ? cur.filter((id) => id !== interestId)
        : cur.length >= 4
          ? [...cur.slice(1), interestId]
          : [...cur, interestId];
      return sanitizeDailyGoalConfig({
        ...prev,
        focusInterests: next,
      });
    });
  };

  const toggleDraftModuleTask = (taskId: string) => {
    setDraftGoals((prev) => {
      const currentMap: Record<string, { enabled: boolean; target: number }> = {
        ...buildDefaultModuleTasks(),
        ...(prev.moduleTasks ?? {}),
      };
      const existing = currentMap[taskId] ?? { enabled: false, target: 1 };
      currentMap[taskId] = { ...existing, enabled: !existing.enabled };
      return sanitizeDailyGoalConfig({
        ...prev,
        autoRecommend: false,
        moduleTasks: currentMap,
      });
    });
  };

  const adjustDraftModuleTarget = (taskId: string, delta: number, min: number, max: number) => {
    setDraftGoals((prev) => {
      const currentMap: Record<string, { enabled: boolean; target: number }> = {
        ...buildDefaultModuleTasks(),
        ...(prev.moduleTasks ?? {}),
      };
      const existing = currentMap[taskId] ?? { enabled: true, target: min };
      const nextTarget = Math.max(min, Math.min(max, existing.target + delta));
      currentMap[taskId] = { ...existing, enabled: true, target: nextTarget };
      return sanitizeDailyGoalConfig({
        ...prev,
        autoRecommend: false,
        moduleTasks: currentMap,
      });
    });
  };

  const handleSaveGoals = () => {
    const clean = sanitizeDailyGoalConfig({
      ...draftGoals,
      personalizedByUser: true,
      updatedAtIso: new Date().toISOString(),
    });
    onUpdateDailyGoalConfig?.(clean);
    setEditingDailyGoals(false);
  };

  const handleApplyAdaptiveGoals = () => {
    const clean = sanitizeDailyGoalConfig({
      ...adaptiveSuggestion.config,
      focusInterests: draftGoals.focusInterests,
      showRecommendations: draftGoals.showRecommendations,
      personalizedByUser: true,
      autoRecommend: true,
      updatedAtIso: new Date().toISOString(),
    });
    setDraftGoals(clean);
    onUpdateDailyGoalConfig?.(clean);
    setEditingDailyGoals(false);
  };

  const triggerDailyTaskAction = (goal: DailyGoalProgressItem) => {
    if (goal.id === 'quizzes') {
      onStartDailyQuestion();
      return;
    }
    if (goal.actionTarget.type === 'bible') {
      onOpenBibleChapter(state.lastBibleChapterId || 'jhn-1');
    } else if (goal.actionTarget.type === 'tab') {
      onNavigateTab(goal.actionTarget.tab);
    } else {
      onOpenModule(goal.actionTarget.moduleId, goal.actionTarget.targetId);
    }
  };

  const primaryActions: Array<{
    label: string;
    detail: string;
    icon: React.FC<{ className?: string }>;
    action: () => void;
  }> = [
    {
      label: 'Bíblia',
      detail: `Continuar leitura · ${transMeta.short}`,
      icon: BookOpen,
      action: () => onOpenBibleChapter(state.lastBibleChapterId || 'jhn-1'),
    },
    {
      label: 'Quizzes',
      detail: `${quizStats.total.toLocaleString('pt-BR')} questões`,
      icon: Zap,
      action: () => onNavigateTab('desafios'),
    },
    {
      label: 'Oração',
      detail: psalmPrayedToday
        ? 'Salmo orado hoje'
        : `${PRAYERS_LIBRARY.length} orações · ${psalmItem?.reference ?? 'Salmo'}`,
      icon: Heart,
      action: () => onOpenModule('oracao'),
    },
    {
      label: 'Escola Bíblica',
      detail: `${completedNTCount}/${NT_CURRICULUM.length} lições NT`,
      icon: GraduationCap,
      action: () => onOpenModule('escola'),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-3 sm:space-y-3.5">
      {/* NÍVEL 0: Card do Usuário — Moldura Ornamental Completa, Nome, Rank, Dias de Estudo e XP */}
      <ProfileFrameCard
        frame={effectiveFrame.activeFrame}
        rankingPosition={cachedRankingPos}
        showRankingBadge={false}
        radius="2xl"
        data-testid="dashboard-user-card-frame"
        innerClassName={
          effectiveFrame.activeFrame
            ? 'bg-[#0C1829] text-white p-4 sm:p-5 space-y-3.5'
            : ''
        }
      >
      <header
        data-testid="dashboard-user-card"
        className={
          effectiveFrame.activeFrame
            ? 'space-y-3.5'
            : 'bg-[#0C1829] text-white border border-white/10 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5'
        }
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <InteractiveIconButton
              label="Abrir seu perfil"
              description="Ver estatísticas, conquistas e molduras"
              tooltipPlacement="bottom"
              onClick={() => onNavigateTab('perfil')}
              data-testid="dashboard-profile-avatar-btn"
              className="shrink-0 rounded-full cursor-pointer"
            >
              <ProfileAvatar
                photoUrl={effectivePhoto.url}
                displayName={greetingName}
                size="lg"
                shape="circle"
                frameId={effectiveFrame.activeFrameId}
                subtleRingOnly={Boolean(effectiveFrame.activeFrame)}
                rankingPosition={cachedRankingPos}
                showRankingBadge={
                  !state.profile.hideRankingBadgeOnProfile &&
                  typeof cachedRankingPos === 'number' &&
                  cachedRankingPos >= 1 &&
                  cachedRankingPos <= 100
                }
                ring
              />
            </InteractiveIconButton>
            <div className="min-w-0 space-y-1">
              <h1 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight text-white break-words">
                Paz, {greetingName}
              </h1>
              <button
                type="button"
                onClick={() => onOpenModule('gamificacao')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#DFB858] hover:text-[#F0CF77] transition-colors cursor-pointer text-left"
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>{displayRank}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 self-start pt-0.5">
            <InfoPopover
              title="Como funciona seu rank?"
              body={`${state.profile.algorithmRankReason} As 8 categorias evoluem de Ferro V até Mestre I: Ferro a Líder possuem 5 divisões (V → I) e Mestre possui 3 divisões (III → II → I), com base no seu XP acumulado em estudos reais.`}
              footer={`Ritmo: ${retention.label} · Tradução padrão: ${transMeta.short}`}
              align="right"
            />
            <InteractiveIconButton
              label={showIdentityDetails ? 'Ocultar detalhes da jornada' : 'Ver detalhes da jornada'}
              description="Sequência atual e tradução bíblica"
              tooltipPlacement="bottom"
              onClick={() => setShowIdentityDetails((v) => !v)}
              aria-expanded={showIdentityDetails}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {showIdentityDetails ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </InteractiveIconButton>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-white/10">
          <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span>Dias de estudo</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white leading-tight">
                {computeAccumulatedStudyDays(state)}
              </span>
              <span className="text-[11px] text-slate-300">
                {computeAccumulatedStudyDays(state) === 1 ? 'dia acumulado' : 'dias acumulados'}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span>XP acumulada</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-[#DFB858] leading-tight">
                {state.xp.toLocaleString('pt-BR')}
              </span>
              <span className="text-[11px] text-slate-300">XP</span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <span className="truncate">
              {levelInfo.nextSubLevelLabel !== 'Patamar máximo'
                ? `Próximo nível: ${levelInfo.nextSubLevelLabel}`
                : 'Rank máximo educacional alcançado'}
            </span>
            <span className="font-mono tabular-nums text-[#DFB858] shrink-0">
              {levelInfo.progressPercent}%
            </span>
          </div>
          <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
              style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
            />
          </div>
        </div>

        {showIdentityDetails && (
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 animate-teolearn-fade">
            <span>
              Sequência atual: <strong className="text-white tabular-nums">{state.streakDays}d</strong> · Tradução:{' '}
              <strong className="font-mono text-white">{transMeta.short}</strong>
            </span>
            <button
              type="button"
              onClick={() => onOpenModule('gamificacao')}
              className="text-[#DFB858] font-semibold hover:underline cursor-pointer"
            >
              Ver todos os ranks →
            </button>
          </div>
        )}
      </header>
      </ProfileFrameCard>

      {showReligiousInvite && (
        <section
          data-testid="dashboard-religious-invite"
          aria-label="Atualizar tradição cristã no perfil"
          className="bg-amber-50/70 dark:bg-[#111E34] border border-[#C89E3C]/35 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#C89E3C]/15 text-[#9A7420] dark:text-[#DFB858] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-navy-950 dark:text-white">
                Informe sua tradição cristã no perfil (opcional)
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Privado (LGPD). Destaca contextualizações respeitosas em temas com diferentes tradições, sem alterar a doutrina central.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="dashboard-religious-invite-open"
              onClick={onOpenReligiousPreference}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#C89E3C] hover:brightness-105 text-[#0B1628] text-xs font-bold cursor-pointer"
            >
              Informar agora
            </button>
            {onSnoozeReligiousInvite && (
              <button
                type="button"
                onClick={onSnoozeReligiousInvite}
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                Depois
              </button>
            )}
            {onDismissReligiousInvite && (
              <button
                type="button"
                aria-label="Dispensar convite de tradição cristã"
                onClick={onDismissReligiousInvite}
                className="w-8 h-8 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>
      )}

      {activeFormationTopic && (
        <section
          data-testid="dashboard-continue-formation"
          className="bg-white dark:bg-[#111C30] border border-gold-300/70 dark:border-gold-500/35 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
              Continue sua formação · Etapa {activeFormationTopic.step} de {activeFormationTopic.total}
            </div>
            <div className="font-editorial text-base font-semibold text-navy-900 dark:text-white truncate">
              {activeFormationTopic.title}
            </div>
          </div>
          <button
            type="button"
            data-testid="dashboard-resume-formation-btn"
            onClick={() => onOpenModule('formacao_crista', activeFormationTopic.topicId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0 hover:opacity-95"
          >
            <span>Retomar estudo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* NÍVEL 1: Estudo Essencial Agora (Adaptado aos Interesses e Continuidade Pedagógica) */}
      <section aria-label="Ação principal de estudo" className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowEssential((v) => !v)}
          aria-expanded={showEssential}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-semibold flex items-center gap-2 min-w-0">
            <Play className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
            <span className="truncate">Estudo Essencial agora</span>
            <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              · {essentialRec.title}
            </span>
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            <span>{essentialRec.progressLabel}</span>
            {showEssential ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showEssential && (
          <div className="px-3 pb-3 pt-0.5 animate-teolearn-fade">
            <div className="bg-[#0C1829] text-white rounded-xl p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="space-y-1.5 min-w-0">
                <div className="text-[11px] font-medium text-gold-300 leading-snug">
                  {essentialRec.eyebrow}
                </div>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight">
                  {essentialRec.title}
                </h2>
                <p className="text-xs text-slate-300 leading-snug max-w-xl">
                  {essentialRec.subtitle}
                </p>
                <div className="pt-0.5 flex items-center gap-2 max-w-[240px]">
                  <div className="h-1.5 flex-1 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold-400 rounded-full"
                      style={{ width: `${Math.max(4, essentialRec.progressPercent)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-300">
                    {essentialRec.progressLabel}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 sm:min-w-[150px]">
                <button
                  type="button"
                  onClick={() => onOpenModule(essentialRec.targetModule, essentialRec.targetId)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-semibold text-xs transition-colors cursor-pointer shadow"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {essentialRec.ctaLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* NÍVEL 2: Tarefas Diárias — Visão Calma, Clara e Personalizável em Etapas */}
      <section
        data-testid="daily-tasks-section"
        className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
      >
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowDailyTasks((v) => !v)}
            aria-expanded={showDailyTasks}
            className="flex-1 flex items-center justify-between gap-2 text-left cursor-pointer min-w-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-semibold truncate">
                  Tarefas Diárias · Dia {dailyPlan.dayOfMonth}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-mono font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                {dailyGoals.completedCount}/{dailyGoals.totalCount}
              </span>
              <div className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${Math.max(dailyGoals.completedCount > 0 ? 12 : 0, dailyGoals.progressPercent)}%` }}
                />
              </div>
              {showDailyTasks ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </div>
          </button>

          {onUpdateDailyGoalConfig && showDailyTasks && (
            <button
              type="button"
              data-testid="customize-daily-goals-btn"
              onClick={openGoalEditor}
              className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-navy-900 dark:text-gold-300 hover:border-gold-400 transition-colors cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{editingDailyGoals ? 'Fechar' : 'Personalizar'}</span>
            </button>
          )}
        </div>

        {showDailyTasks && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-teolearn-fade">
            {/* Step-by-Step Personalization Flow */}
            {editingDailyGoals ? (
              <div
                data-testid="daily-goals-editor"
                className="rounded-xl border border-gold-300/70 dark:border-gold-500/30 bg-slate-50/90 dark:bg-navy-950/60 p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono font-semibold text-gold-700 dark:text-gold-300">
                      Etapa {wizardStep} de 3
                    </div>
                    <h3 className="text-sm font-semibold text-navy-900 dark:text-white">
                      {wizardStep === 1
                        ? 'Quais são seus interesses de estudo?'
                        : wizardStep === 2
                          ? 'Escolha sua rotina e quantidades'
                          : 'Recomendações e revisão'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {([1, 2, 3] as const).map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setWizardStep(step)}
                        className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                          wizardStep === step
                            ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                            : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        {step}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wizard Step 1: Student Interests */}
                {wizardStep === 1 && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Opcional: selecione até 4 focos para adaptar seu Estudo Essencial, Trilhas e sugestões diárias.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {STUDENT_INTERESTS_META.map((interest) => {
                        const active = (draftGoals.focusInterests ?? []).includes(interest.id);
                        return (
                          <button
                            key={interest.id}
                            type="button"
                            data-testid={`interest-option-${interest.id}`}
                            onClick={() => toggleDraftInterest(interest.id)}
                            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                              active
                                ? 'border-gold-500 bg-gold-50/70 dark:bg-gold-500/15'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] hover:border-gold-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-navy-900 dark:text-white">
                                {interest.label}
                              </span>
                              {active && (
                                <CheckCircle2 className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {interest.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Wizard Step 2: Modules & Targets */}
                {wizardStep === 2 && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ative somente o que faz sentido para sua rotina atual. O padrão inicial traz apenas 3 passos essenciais.
                    </p>
                    {(['Essencial', 'Formação', 'Exploração'] as const).map((groupName) => {
                      const groupItems = DAILY_TASK_MODULE_REGISTRY.filter((r) => r.category === groupName);
                      return (
                        <div key={groupName} className="space-y-1.5">
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {groupName}
                          </div>
                          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {groupItems.map((reg) => {
                              const pref = draftGoals.moduleTasks?.[reg.id] ?? {
                                enabled: reg.defaultEnabled,
                                target: reg.defaultTarget,
                              };
                              return (
                                <div
                                  key={reg.id}
                                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
                                    pref.enabled
                                      ? 'bg-white dark:bg-[#111C30] border-gold-300/70 dark:border-gold-500/40'
                                      : 'bg-slate-100/70 dark:bg-white/[0.02] border-slate-200 dark:border-slate-800 opacity-75'
                                  }`}
                                >
                                  <label className="min-w-0 flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={pref.enabled}
                                      onChange={() => toggleDraftModuleTask(reg.id)}
                                      className="rounded accent-gold-500 shrink-0"
                                    />
                                    <span className="min-w-0">
                                      <span className="block text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                                        {reg.shortLabel}
                                      </span>
                                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                        {reg.unitLabel}
                                      </span>
                                    </span>
                                  </label>
                                  {reg.maxTarget > 1 ? (
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        disabled={!pref.enabled || pref.target <= reg.minTarget}
                                        onClick={() =>
                                          adjustDraftModuleTarget(reg.id, -1, reg.minTarget, reg.maxTarget)
                                        }
                                        aria-label={`Diminuir meta de ${reg.label}`}
                                        className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-gold-400 disabled:opacity-40 cursor-pointer"
                                      >
                                        -
                                      </button>
                                      <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                                        {pref.target}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={!pref.enabled || pref.target >= reg.maxTarget}
                                        onClick={() =>
                                          adjustDraftModuleTarget(reg.id, 1, reg.minTarget, reg.maxTarget)
                                        }
                                        aria-label={`Aumentar meta de ${reg.label}`}
                                        className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-gold-400 disabled:opacity-40 cursor-pointer"
                                      >
                                        +
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                      1/dia
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Wizard Step 3: Optional Recommendations & Save */}
                {wizardStep === 3 && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-navy-900 dark:text-white">
                            Sugestão opcional: {adaptiveSuggestion.paceLabel}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {adaptiveSuggestion.rationale}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyAdaptiveGoals}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-500/15 text-gold-800 dark:text-gold-200 text-[11px] font-semibold hover:bg-gold-500/25 cursor-pointer shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Aplicar sugestão
                        </button>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftGoals.showRecommendations ?? true}
                        onChange={(e) =>
                          setDraftGoals((prev) =>
                            sanitizeDailyGoalConfig({
                              ...prev,
                              showRecommendations: e.target.checked,
                            }),
                          )
                        }
                        className="mt-0.5 rounded accent-gold-500"
                      />
                      <span className="text-xs text-slate-700 dark:text-slate-200">
                        Exibir recomendações leves alinhadas aos meus interesses (em Estudo Essencial e Trilhas).
                      </span>
                    </label>
                  </div>
                )}

                {/* Wizard Footer */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      wizardStep > 1
                        ? setWizardStep((s) => (s === 3 ? 2 : 1))
                        : setEditingDailyGoals(false)
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                  >
                    {wizardStep > 1 && <ChevronLeft className="w-3.5 h-3.5" />}
                    {wizardStep > 1 ? 'Voltar' : 'Cancelar'}
                  </button>

                  {wizardStep < 3 ? (
                    <button
                      type="button"
                      onClick={() => setWizardStep((s) => (s === 1 ? 2 : 3))}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      <span>Próxima etapa</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="save-daily-goals-btn"
                      onClick={handleSaveGoals}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Salvar rotina
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Recommended Next Step Focus Strip */}
                {nextDailyTask ? (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">
                        Próximo passo de hoje
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-navy-900 dark:text-white truncate">
                        {nextDailyTask.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {nextDailyTask.activityLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerDailyTaskAction(nextDailyTask)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <span>Fazer agora</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-300/70 dark:border-emerald-800 p-3 flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Rotina de hoje concluída com constância ({dailyGoals.completedCount}/{dailyGoals.totalCount}).
                    </span>
                  </div>
                )}

                {/* Calm Active Task List (Default: 3 tasks — Oração, Provérbios, Pergunta do Dia) */}
                <div className="grid sm:grid-cols-3 gap-2">
                  {dailyGoals.enabledItems.map((goal) => (
                    <button
                      key={goal.id}
                      type="button"
                      data-testid={`daily-task-card-${goal.id}`}
                      onClick={() => triggerDailyTaskAction(goal)}
                      className={`text-left rounded-xl p-3 border transition-colors cursor-pointer space-y-1.5 ${
                        goal.completed
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800'
                          : goal.partial
                            ? 'bg-gold-50/40 dark:bg-gold-500/10 border-gold-300/70 dark:border-gold-500/35'
                            : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200/80 dark:border-slate-800 hover:border-gold-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold truncate ${
                            goal.completed
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-navy-900 dark:text-white'
                          }`}
                        >
                          {goal.shortLabel}
                        </span>
                        {goal.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {goal.current}/{goal.target}
                          </span>
                        )}
                      </div>
                      <div className="h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            goal.completed ? 'bg-emerald-500' : 'bg-gold-500'
                          }`}
                          style={{ width: `${Math.max(goal.current > 0 ? 12 : 0, goal.percent)}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Collapsible Secondary Routine Details (7-day history + contextual reading) */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRoutineDetails((v) => !v)}
                    aria-expanded={showRoutineDetails}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>
                      {showRoutineDetails ? 'Ocultar detalhes da rotina' : 'Mais detalhes da rotina e leitura sugerida'}
                    </span>
                    {showRoutineDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showRoutineDetails && (
                    <div className="mt-2.5 space-y-2.5 animate-teolearn-fade">
                      {historySummary.entries.length > 0 && (
                        <div className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-3 space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span>Últimos {historySummary.entries.length} dias registrados</span>
                            <span className="font-mono tabular-nums">
                              {historySummary.daysFullyCompleted} completo(s) · média {historySummary.averagePercent}%
                            </span>
                          </div>
                          <div className="grid grid-cols-7 gap-1.5">
                            {historySummary.entries.map((entry) => (
                              <div
                                key={entry.date}
                                className="rounded-md bg-white dark:bg-[#111C30] border border-slate-200/70 dark:border-slate-800 px-1.5 py-1 text-center"
                              >
                                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                  {entry.date.slice(8, 10)}/{entry.date.slice(5, 7)}
                                </div>
                                <div
                                  className={`text-[11px] font-mono font-semibold tabular-nums ${
                                    entry.percent >= 100
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : entry.percent > 0
                                        ? 'text-gold-700 dark:text-gold-300'
                                        : 'text-slate-400'
                                  }`}
                                >
                                  {entry.percent}%
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {dailyPlan.items
                          .filter((it) => (it.kind === 'psalm' || it.kind === 'nt' || it.kind === 'proverb') && Boolean(it.chapterId))
                          .map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onOpenBibleChapter(item.chapterId)}
                              className="text-left p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.02] hover:border-gold-400 transition-colors cursor-pointer space-y-0.5"
                            >
                              <div className="text-[10px] font-semibold text-gold-700 dark:text-gold-300">
                                {item.label}
                              </div>
                              <div className="font-editorial text-sm font-semibold">
                                {item.reference}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                {item.reason}
                              </p>
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* NÍVEL 3: 4 Atalhos Diretos */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowShortcuts((v) => !v)}
          aria-expanded={showShortcuts}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            Atalhos principais
          </span>
          <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="text-[11px]">Bíblia · Quizzes · Oração · Escola</span>
            {showShortcuts ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showShortcuts && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-2 animate-teolearn-fade">
            {primaryActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 hover:border-gold-400 rounded-xl p-3 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200/70 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-navy-900 dark:text-gold-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold leading-snug">{item.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug truncate">
                      {item.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* NÍVEL 4: Resumo Rápido de Progresso */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStatsStrip((v) => !v)}
          aria-expanded={showStatsStrip}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Target className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            <span>Resumo rápido de progresso</span>
          </span>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>{outcomes.correct} acertos · {state.minutesStudiedToday}m hoje</span>
            {showStatsStrip ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showStatsStrip && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-teolearn-fade">
            <button
              type="button"
              onClick={() => onOpenModule('escola')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Lições NT</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums">
                {completedNTCount}/{NT_CURRICULUM.length}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('revisao')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Revisar</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums text-gold-700 dark:text-gold-300">
                {pendingWeak}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('desafios')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Acertos</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {outcomes.correct}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('gamificacao')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Meta hoje</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums">
                {state.minutesStudiedToday}/{state.profile.dailyMinutes}m
              </div>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
