import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  HeartHandshake,
  Lock,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  ALL_FORMATION_TOPICS,
  filterFormationTopics,
  FORMATION_CATEGORIES,
  FORMATION_JOURNEYS,
  FORMATION_TOPIC_BY_ID,
  getJourneyProgress,
  getRecommendedFormationStep,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import {
  FORMATION_STEP_LABELS,
  FORMATION_TOTAL_STEPS,
  type FormationCategoryId,
  type FormationDiaryEntry,
  type FormationJourney,
  type FormationPersonalGoal,
  type FormationSelfReflectionRecord,
  type FormationTopic,
} from '../data/christianFormationTypes';
import type { TeolearnState } from '../types/teolearn';
import { getLocalDateKey } from '../utils/localDate';
import {
  clearLessonResumeStep,
  getLessonResumeStep,
  saveLessonResumeStep,
} from '../utils/lessonResume';
import { canCompleteProgressiveStepStudy } from '../utils/studyProgressReconciliation';
import { GIFT_SELF_ASSESSMENT } from '../data/giftsData';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { buildProgressShareInput } from '../utils/shareBuilders';

export interface ActiveFormationStudyContext {
  topicId: string;
  title: string;
  stepIdx: number;
  journeyId?: string;
}

export interface ChristianFormationModuleProps {
  state: TeolearnState;
  resumeScopeKey?: string;
  initialTopicId?: string | null;
  initialStepIdx?: number | null;
  initialJourneyId?: string | null;
  onBack: () => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onStartJourney?: (journeyId: string) => void;
  onUpdateTopicProgress?: (
    topic: FormationTopic,
    payload: {
      stepIdx: number;
      journeyId?: string;
      status: 'in_progress' | 'paused';
    },
  ) => void;
  onActiveStudyContextChange?: (ctx: ActiveFormationStudyContext | null) => void;
  onCompleteTopic: (
    topic: FormationTopic,
    payload: {
      stepIdx: number;
      journeyId?: string;
      challengeCompleted: boolean;
      reflection?: FormationSelfReflectionRecord;
      diaryNote?: { title: string; content: string };
    },
  ) => void;
  onToggleChallenge: (challengeId: string, topicId: string) => void;
  onAddDiaryEntry: (entry: Omit<FormationDiaryEntry, 'id' | 'createdAtIso'>) => void;
  onDeleteDiaryEntry: (entryId: string) => void;
  onAddPersonalGoal: (goal: Omit<FormationPersonalGoal, 'id' | 'createdAtIso' | 'completed'>) => void;
  onTogglePersonalGoal: (goalId: string) => void;
  onDeletePersonalGoal: (goalId: string) => void;
  onSaveGiftAnswer?: (id: string, value: number) => void;
  onTrackAnalytics?: (action: 'activity_start' | 'activity_complete' | 'activity_return' | 'feature_use', detail: string) => void;
}

type FormationTab = 'jornadas' | 'biblioteca' | 'afinidades' | 'diario';

export const ChristianFormationModule: React.FC<ChristianFormationModuleProps> = ({
  state,
  resumeScopeKey,
  initialTopicId,
  initialStepIdx,
  initialJourneyId,
  onBack,
  onOpenBibleChapter,
  onStartJourney,
  onUpdateTopicProgress,
  onActiveStudyContextChange,
  onCompleteTopic,
  onToggleChallenge,
  onAddDiaryEntry,
  onDeleteDiaryEntry,
  onAddPersonalGoal,
  onTogglePersonalGoal,
  onDeletePersonalGoal,
  onSaveGiftAnswer,
  onTrackAnalytics,
}) => {
  const progress = useMemo(
    () => normalizeFormationProgress(state.christianFormationProgress),
    [state.christianFormationProgress],
  );
  const diaryEntries = state.christianFormationDiary ?? [];
  const doneTopicsSet = useMemo(() => new Set(progress.completedTopicIds), [progress.completedTopicIds]);
  const doneChallengesSet = useMemo(
    () => new Set(progress.completedChallengeIds),
    [progress.completedChallengeIds],
  );

  const resolveSavedStepForTopic = (topicId: string, explicitStep?: number | null): number => {
    if (typeof explicitStep === 'number' && Number.isFinite(explicitStep)) {
      return Math.min(FORMATION_TOTAL_STEPS - 1, Math.max(0, Math.round(explicitStep)));
    }
    const cloudEntry = progress.topicStates?.[topicId];
    const localStep = getLessonResumeStep(resumeScopeKey, `fc:${topicId}`);
    if (doneTopicsSet.has(topicId) && cloudEntry?.status === 'completed') {
      return Math.min(FORMATION_TOTAL_STEPS - 1, Math.max(0, localStep));
    }
    const cloudStep = cloudEntry ? cloudEntry.currentStep : 0;
    return Math.min(FORMATION_TOTAL_STEPS - 1, Math.max(0, cloudStep, localStep));
  };

  const resolveJourneyForTopic = (
    topicId: string,
    explicitJourneyId?: string | null,
  ): FormationJourney | null => {
    const jid = explicitJourneyId ?? progress.topicStates?.[topicId]?.journeyId;
    if (jid) {
      const found = FORMATION_JOURNEYS.find((j) => j.id === jid);
      if (found) return found;
    }
    return null;
  };

  const [activeTab, setActiveTab] = useState<FormationTab>(() =>
    initialTopicId === 'tab:afinidades' ? 'afinidades' : 'jornadas',
  );
  const [selectedCategory, setSelectedCategory] = useState<FormationCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPending, setOnlyPending] = useState(false);

  // Journey expansion (clean progressive disclosure)
  const [expandedJourneyId, setExpandedJourneyId] = useState<string | null>(null);

  // Active 5-step study player (hydrated without resetting saved step to 0)
  const [activeTopic, setActiveTopic] = useState<FormationTopic | null>(() => {
    if (initialTopicId && initialTopicId !== 'tab:afinidades') {
      return FORMATION_TOPIC_BY_ID.get(initialTopicId) ?? null;
    }
    return null;
  });
  const [activeJourneyContext, setActiveJourneyContext] = useState<FormationJourney | null>(() => {
    if (initialTopicId && initialTopicId !== 'tab:afinidades') {
      return resolveJourneyForTopic(initialTopicId, initialJourneyId);
    }
    return null;
  });
  const [stepIdx, setStepIdx] = useState<number>(() => {
    if (initialTopicId && initialTopicId !== 'tab:afinidades') {
      return resolveSavedStepForTopic(initialTopicId, initialStepIdx);
    }
    return 0;
  });
  const [stepChallengeChecked, setStepChallengeChecked] = useState<boolean>(() => {
    if (initialTopicId && initialTopicId !== 'tab:afinidades') {
      const matched = FORMATION_TOPIC_BY_ID.get(initialTopicId);
      if (matched) return doneChallengesSet.has(matched.practicalExercise.challengeId);
    }
    return false;
  });
  const [practiceStage, setPracticeStage] = useState<1 | 2 | 3>(2);
  const [personalCommitment, setPersonalCommitment] = useState<string>('');
  const [showCompletionCard, setShowCompletionCard] = useState<boolean>(false);
  const [showWarningSignals, setShowWarningSignals] = useState<boolean>(false);

  // Private diary & goals composer state
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryContent, setDiaryContent] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState<FormationCategoryId>('carater_cristao');
  const [showDiaryForm, setShowDiaryForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);

  const recommended = useMemo(() => getRecommendedFormationStep(progress), [progress]);

  // All concurrently started/paused topics so starting a new one never hides others
  const activeInProgressTopics = useMemo(() => {
    const entries: Array<{
      topic: FormationTopic;
      progressEntry: NonNullable<typeof progress.topicStates>[string];
      journey: FormationJourney | null;
    }> = [];
    for (const [tid, ts] of Object.entries(progress.topicStates ?? {})) {
      if (doneTopicsSet.has(tid) || ts.status === 'completed') continue;
      if (ts.status !== 'in_progress' && ts.status !== 'paused') continue;
      const topic = FORMATION_TOPIC_BY_ID.get(tid);
      if (!topic) continue;
      const journey = ts.journeyId
        ? FORMATION_JOURNEYS.find((j) => j.id === ts.journeyId) ?? null
        : null;
      entries.push({ topic, progressEntry: ts, journey });
    }
    return entries.sort((a, b) =>
      b.progressEntry.updatedAtIso.localeCompare(a.progressEntry.updatedAtIso),
    );
  }, [progress.topicStates, doneTopicsSet]);

  const filteredTopics = useMemo(
    () =>
      filterFormationTopics({
        categoryId: selectedCategory,
        query: searchQuery,
        onlyPending,
        completedTopicIds: progress.completedTopicIds,
      }),
    [selectedCategory, searchQuery, onlyPending, progress.completedTopicIds],
  );

  const openTopicPlayer = (
    topic: FormationTopic,
    journey?: FormationJourney | null,
    explicitStep?: number | null,
  ) => {
    const resolvedJourney = journey ?? resolveJourneyForTopic(topic.id, null);
    const clampedStep = resolveSavedStepForTopic(topic.id, explicitStep);
    setActiveTopic(topic);
    setActiveJourneyContext(resolvedJourney);
    setStepIdx(clampedStep);
    setShowCompletionCard(false);
    setShowWarningSignals(false);
    setStepChallengeChecked(doneChallengesSet.has(topic.practicalExercise.challengeId));
    const existingRef = progress.selfReflections.find((r) => r.topicId === topic.id);
    setPracticeStage(existingRef?.practiceStage ?? 2);
    setPersonalCommitment(existingRef?.personalCommitment ?? '');
    if (resolvedJourney) {
      onStartJourney?.(resolvedJourney.id);
    }
    onUpdateTopicProgress?.(topic, {
      stepIdx: clampedStep,
      journeyId: resolvedJourney?.id,
      status: 'in_progress',
    });
    onActiveStudyContextChange?.({
      topicId: topic.id,
      title: topic.title,
      stepIdx: clampedStep,
      journeyId: resolvedJourney?.id,
    });
    onTrackAnalytics?.(clampedStep > 0 ? 'activity_return' : 'activity_start', topic.id);
  };

  useEffect(() => {
    if (!activeTopic || showCompletionCard) return;
    saveLessonResumeStep(resumeScopeKey, `fc:${activeTopic.id}`, stepIdx);
    onActiveStudyContextChange?.({
      topicId: activeTopic.id,
      title: activeTopic.title,
      stepIdx,
      journeyId: activeJourneyContext?.id,
    });
  }, [activeTopic, stepIdx, resumeScopeKey, showCompletionCard, activeJourneyContext?.id, onActiveStudyContextChange]);

  useEffect(() => {
    if (!initialTopicId) return;
    if (initialTopicId === 'tab:afinidades') {
      setActiveTopic(null);
      setShowCompletionCard(false);
      setActiveTab('afinidades');
      onActiveStudyContextChange?.(null);
      return;
    }
    const matched = FORMATION_TOPIC_BY_ID.get(initialTopicId);
    if (matched) {
      const targetJourney = resolveJourneyForTopic(matched.id, initialJourneyId);
      const targetStep = resolveSavedStepForTopic(matched.id, initialStepIdx);
      setActiveTopic(matched);
      setActiveJourneyContext(targetJourney);
      setStepIdx(targetStep);
      setShowCompletionCard(false);
      setStepChallengeChecked(doneChallengesSet.has(matched.practicalExercise.challengeId));
      const existingRef = progress.selfReflections.find((r) => r.topicId === matched.id);
      setPracticeStage(existingRef?.practiceStage ?? 2);
      setPersonalCommitment(existingRef?.personalCommitment ?? '');
      onUpdateTopicProgress?.(matched, {
        stepIdx: targetStep,
        journeyId: targetJourney?.id,
        status: 'in_progress',
      });
      onActiveStudyContextChange?.({
        topicId: matched.id,
        title: matched.title,
        stepIdx: targetStep,
        journeyId: targetJourney?.id,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopicId, initialStepIdx, initialJourneyId]);

  const serviceAffinityTendencies = useMemo(
    () =>
      GIFT_SELF_ASSESSMENT.map((q) => ({
        area: q.area,
        score: state.giftAssessmentAnswers?.[q.id] ?? 0,
      }))
        .filter((t) => t.score > 0)
        .sort((a, b) => b.score - a.score),
    [state.giftAssessmentAnswers],
  );

  const handleStepNavigation = (nextStep: number) => {
    if (!activeTopic) return;
    const clamped = Math.min(FORMATION_TOTAL_STEPS - 1, Math.max(0, nextStep));
    setStepIdx(clamped);
    saveLessonResumeStep(resumeScopeKey, `fc:${activeTopic.id}`, clamped);
    onUpdateTopicProgress?.(activeTopic, {
      stepIdx: clamped,
      journeyId: activeJourneyContext?.id,
      status: 'in_progress',
    });
  };

  const handlePauseAndReturnToHub = () => {
    if (activeTopic && !showCompletionCard) {
      saveLessonResumeStep(resumeScopeKey, `fc:${activeTopic.id}`, stepIdx);
      onUpdateTopicProgress?.(activeTopic, {
        stepIdx,
        journeyId: activeJourneyContext?.id,
        status: 'paused',
      });
    }
    setActiveTopic(null);
    setShowCompletionCard(false);
    onActiveStudyContextChange?.(null);
  };

  const handleFinishTopic = () => {
    if (!activeTopic) return;
    const check = canCompleteProgressiveStepStudy(stepIdx, FORMATION_TOTAL_STEPS);
    if (!check.allowed) {
      return;
    }
    const today = getLocalDateKey();
    const trimmedCommitment = personalCommitment.trim().slice(0, 400);
    onCompleteTopic(activeTopic, {
      stepIdx,
      journeyId: activeJourneyContext?.id,
      challengeCompleted: stepChallengeChecked,
      reflection: {
        topicId: activeTopic.id,
        date: today,
        practiceStage,
        personalCommitment: trimmedCommitment,
      },
      diaryNote:
        trimmedCommitment.length >= 4
          ? {
              title: `Reflexão: ${activeTopic.title}`,
              content: trimmedCommitment,
            }
          : undefined,
    });
    clearLessonResumeStep(resumeScopeKey, `fc:${activeTopic.id}`);
    setShowCompletionCard(true);
    onActiveStudyContextChange?.(null);
    onTrackAnalytics?.('activity_complete', activeTopic.id);
  };

  const handleSaveDiaryEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const title = diaryTitle.trim().slice(0, 120);
    const content = diaryContent.trim().slice(0, 1200);
    if (!title || !content) return;
    onAddDiaryEntry({
      date: getLocalDateKey(),
      title,
      content,
    });
    setDiaryTitle('');
    setDiaryContent('');
    setShowDiaryForm(false);
    onTrackAnalytics?.('feature_use', 'diary_entry');
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const title = goalTitle.trim().slice(0, 120);
    if (!title) return;
    onAddPersonalGoal({
      title,
      categoryId: goalCategory,
    });
    setGoalTitle('');
    setShowGoalForm(false);
    onTrackAnalytics?.('feature_use', 'personal_goal');
  };

  // ==================== 5-STEP FOCUSED STUDY PLAYER ====================
  if (activeTopic) {
    const categoryMeta = FORMATION_CATEGORIES.find((c) => c.id === activeTopic.categoryId);
    const alreadyCompleted = doneTopicsSet.has(activeTopic.id);
    const nextInJourney = activeJourneyContext
      ? (() => {
          const idx = activeJourneyContext.topicIds.indexOf(activeTopic.id);
          const nextId = idx >= 0 ? activeJourneyContext.topicIds[idx + 1] : undefined;
          return nextId ? FORMATION_TOPIC_BY_ID.get(nextId) ?? null : null;
        })()
      : null;

    return (
      <div
        data-testid="formation-topic-player"
        className="max-w-3xl mx-auto space-y-4 animate-teolearn-fade"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePauseAndReturnToHub}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à Formação</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="text-right min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {categoryMeta?.title}
                {activeJourneyContext ? ` · ${activeJourneyContext.title}` : ''}
              </div>
              <div className="text-xs font-mono tabular-nums text-gold-700 dark:text-gold-300 font-semibold">
                {showCompletionCard
                  ? 'Concluído'
                  : `Etapa ${stepIdx + 1} de ${FORMATION_TOTAL_STEPS}`}
              </div>
            </div>
            <ShareStudyButton
              variant="icon"
              label={`Compartilhar estudo ${activeTopic.title}`}
              input={{
                origin: 'formacao_crista',
                kicker: categoryMeta?.title || 'Formação Cristã',
                title: activeTopic.title,
                quote: activeTopic.shortSummary,
                reference: activeTopic.biblicalFoundation.references[0]?.reference,
                reflection: activeTopic.understand.dailyApplication,
                reflectionLabel: 'Aplicação prática',
                extraText: activeTopic.biblicalFoundation.anchorTextNote,
                extraLabel: 'Fundamento bíblico',
              }}
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-navy-900 dark:text-white truncate">
              {activeTopic.title}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
              {showCompletionCard ? 'Estudo finalizado' : FORMATION_STEP_LABELS[stepIdx]}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gold-500 dark:bg-gold-400 transition-all duration-300"
              style={{
                width: `${showCompletionCard ? 100 : Math.round(((stepIdx + 1) / FORMATION_TOTAL_STEPS) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Completion View */}
        {showCompletionCard ? (
          <section
            data-testid="formation-completion-card"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                {activeTopic.title} — estudo concluído
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                Seu progresso foi salvo no perfil. O conhecimento bíblico cresce quando ganha forma em atitudes diárias.
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-3 font-mono tabular-nums">
              <span>{alreadyCompleted ? 'Revisão concluída' : `+${activeTopic.xpReward} XP creditado`}</span>
              <span aria-hidden="true">·</span>
              <span>
                {stepChallengeChecked ? 'Exercício prático registrado' : 'Exercício salvo para praticar'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCompletionCard(false);
                  setStepIdx(0);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
              >
                Revisar etapas
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTopic(null);
                  setShowCompletionCard(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
              >
                Voltar à Formação
              </button>
              <ShareStudyButton
                variant="outline"
                label="Compartilhar estudo"
                input={{
                  origin: 'formacao_crista',
                  kicker: categoryMeta?.title || 'Formação Cristã',
                  title: activeTopic.title,
                  quote: activeTopic.shortSummary,
                  reference: activeTopic.biblicalFoundation.references[0]?.reference,
                  reflection: activeTopic.understand.dailyApplication,
                  reflectionLabel: 'Aplicação prática',
                  extraText: activeTopic.biblicalFoundation.anchorTextNote,
                  extraLabel: 'Fundamento bíblico',
                }}
              />
              {nextInJourney && (
                <button
                  type="button"
                  onClick={() => openTopicPlayer(nextInJourney, activeJourneyContext)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-95"
                >
                  <span>Próximo: {nextInJourney.title}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </section>
        ) : (
          /* Single-Stage Content Card */
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            {/* ETAPA 1 — COMPREENDER */}
            {stepIdx === 0 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Etapa 1 — Compreender
                  </div>
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-900 dark:text-white">
                    {activeTopic.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {activeTopic.shortSummary}
                  </p>
                </div>

                <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Significado cristão
                    </h3>
                    <RichBibleText
                      text={activeTopic.understand.definition}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={state.preferences.glossaryPopovers}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Por que importa na vida cristã
                    </h3>
                    <p>{activeTopic.understand.whyItMatters}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Aplicação cotidiana
                    </h3>
                    <p>{activeTopic.understand.dailyApplication}</p>
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA 2 — FUNDAMENTAÇÃO BÍBLICA */}
            {stepIdx === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Etapa 2 — Fundamentação bíblica
                  </div>
                  <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                    Raízes nas Escrituras
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichBibleText
                      text={activeTopic.biblicalFoundation.anchorTextNote}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={state.preferences.glossaryPopovers}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>

                <div className="space-y-3">
                  {activeTopic.biblicalFoundation.references.map((ref) => (
                    <div
                      key={ref.reference}
                      className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-navy-900 dark:text-gold-300">
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <RichBibleText
                          text={ref.reference}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={false}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Texto e contexto bíblico:{' '}
                        </span>
                        {ref.biblicalContext}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <span className="font-semibold text-navy-900 dark:text-gold-300">
                          Explicação pedagógica:{' '}
                        </span>
                        {ref.pedagogicalConnection}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-amber-50/70 dark:bg-gold-500/10 border border-amber-200/80 dark:border-gold-500/25 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-navy-900 dark:text-gold-300">
                    Equilíbrio bíblico:{' '}
                  </span>
                  {activeTopic.biblicalFoundation.theologicalGuardrail}
                </div>
              </div>
            )}

            {/* ETAPA 3 — RECONHECER NA PRÁTICA */}
            {stepIdx === 2 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Etapa 3 — Reconhecer na prática
                  </div>
                  <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                    Situações do dia a dia
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {activeTopic.recognizeInPractice.intro}
                  </p>
                </div>

                <div className="space-y-3">
                  {activeTopic.recognizeInPractice.scenarios.map((sc, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
                    >
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Cenário {i + 1}
                      </div>
                      <p className="text-sm font-medium text-navy-900 dark:text-white">
                        {sc.situation}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Resposta cristã:{' '}
                        </span>
                        {sc.biblicalResponse}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Collapsible secondary warning signs */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={showWarningSignals}
                    onClick={() => setShowWarningSignals((v) => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                  >
                    <span>Sinais de alerta para observar com sinceridade</span>
                    {showWarningSignals ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  {showWarningSignals && (
                    <ul className="px-4 pb-3.5 space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-8">
                      {activeTopic.recognizeInPractice.warningSigns.map((sign, idx) => (
                        <li key={idx}>{sign}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* ETAPA 4 — EXERCÍCIO PRÁTICO */}
            {stepIdx === 3 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Etapa 4 — Exercício prático
                  </div>
                  <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                    {activeTopic.practicalExercise.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sugestão de prática · {activeTopic.practicalExercise.durationHint}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
                  <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                    {activeTopic.practicalExercise.instruction}
                  </p>
                  <div className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="font-semibold text-navy-900 dark:text-gold-300">
                      Passo observável:{' '}
                    </span>
                    {activeTopic.practicalExercise.observableStep}
                  </div>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={stepChallengeChecked}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setStepChallengeChecked(next);
                      onToggleChallenge(activeTopic.practicalExercise.challengeId, activeTopic.id);
                    }}
                    className="mt-0.5 h-4 w-4 rounded accent-amber-500 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
                    Já iniciei ou concluí este exercício prático na minha rotina (você também pode marcar depois).
                  </span>
                </label>
              </div>
            )}

            {/* ETAPA 5 — REFLEXÃO FINAL */}
            {stepIdx === 4 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Etapa 5 — Reflexão final
                  </div>
                  <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                    Autoavaliação reflexiva
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Espaço pessoal de revisão diante de Deus — sem rótulos, notas ou diagnósticos automáticos.
                  </p>
                </div>

                <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-decimal pl-5">
                  {activeTopic.finalReflection.questions.map((q, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {q}
                    </li>
                  ))}
                </ol>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Como você percebe sua caminhada pessoal neste princípio hoje?
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {([
                      [1, 'Começando a praticar'],
                      [2, 'Em construção'],
                      [3, 'Praticando com constância'],
                    ] as const).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPracticeStage(val)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          practiceStage === val
                            ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                            : 'bg-slate-50 dark:bg-[#0C1829] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-gold-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="formation-commitment-input"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <Lock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                    <span>{activeTopic.finalReflection.consolidationPrompt} (salvo no seu diário privado)</span>
                  </label>
                  <textarea
                    id="formation-commitment-input"
                    value={personalCommitment}
                    onChange={(e) => setPersonalCommitment(e.target.value)}
                    maxLength={400}
                    rows={3}
                    placeholder="Opcional: registre seu compromisso pessoal. Somente sua conta pode ler este diário."
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-navy-900 dark:text-gold-300">
                    Direção de oração:{' '}
                  </span>
                  {activeTopic.finalReflection.prayerFocus}
                </div>
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => handleStepNavigation(stepIdx - 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              {stepIdx < FORMATION_TOTAL_STEPS - 1 ? (
                <button
                  type="button"
                  data-testid="formation-next-step"
                  onClick={() => handleStepNavigation(stepIdx + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-95"
                >
                  <span>Próxima etapa</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="formation-complete-topic"
                  onClick={handleFinishTopic}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Concluir estudo</span>
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ==================== MAIN MODULE HUB (JORNADAS · BIBLIOTECA · DIÁRIO) ====================
  return (
    <div data-testid="christian-formation-module" className="max-w-5xl mx-auto space-y-5 animate-teolearn-fade">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-gold-400 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-900 dark:text-white truncate">
              Formação Cristã
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {progress.completedTopicIds.length}/{ALL_FORMATION_TOPICS.length} conteúdos concluídos ·{' '}
              {progress.completedJourneyIds.length}/{FORMATION_JOURNEYS.length} jornadas ·{' '}
              {progress.completedChallengeIds.length} exercícios práticos
            </p>
          </div>
        </div>

        {/* Clean 4-tab segmented switcher + discreet progress share */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'formacao_crista',
              moduleLabel: 'Formação Cristã',
              kicker: 'Caráter, Maturidade & Vida Prática',
              title: 'Minha Jornada de Formação Cristã',
              summary: 'Crescimento em caráter cristão, sabedoria prática e maturidade espiritual fundamentados nas Escrituras no Tevok.',
              completedCount: progress.completedTopicIds.length,
              totalCount: ALL_FORMATION_TOPICS.length,
              unitLabel: 'conteúdos concluídos',
              highlightNote: `${progress.completedJourneyIds.length} de ${FORMATION_JOURNEYS.length} jornadas concluídas e ${progress.completedChallengeIds.length} exercício(s) prático(s).`,
              badgeIcon: 'shield',
              extraMetrics: [
                {
                  id: 'journeys',
                  label: 'Jornadas',
                  value: `${progress.completedJourneyIds.length}/${FORMATION_JOURNEYS.length}`,
                  defaultEnabled: true,
                },
              ],
            })}
            variant="icon"
            label="Compartilhar progresso em Formação Cristã"
            testId="formation-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
          <div
            role="tablist"
            aria-label="Seções de Formação Cristã"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/10 overflow-x-auto max-w-full"
          >
          {([
            ['jornadas', 'Jornadas'],
            ['biblioteca', 'Biblioteca'],
            ['afinidades', 'Afinidades de Serviço'],
            ['diario', 'Diário e Metas'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              data-testid={`formation-tab-${id}`}
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === id
                  ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
          </div>
        </div>
      </div>

      {/* Active In-Progress / Paused Studies ("Continue sua formação") */}
      {activeInProgressTopics.length > 0 && (
        <section
          data-testid="formation-continue-section"
          className="bg-white dark:bg-[#111C30] border border-gold-300/70 dark:border-gold-500/35 rounded-2xl p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="font-editorial text-base sm:text-lg font-semibold text-navy-900 dark:text-white">
                Continue sua formação
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Retome de onde parou sem perder nenhuma etapa ou progresso.
              </p>
            </div>
            <span className="font-mono text-[11px] font-semibold text-gold-700 dark:text-gold-300 tabular-nums">
              {activeInProgressTopics.length} em andamento
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeInProgressTopics.map(({ topic, progressEntry, journey }) => {
              const cat = FORMATION_CATEGORIES.find((c) => c.id === topic.categoryId);
              return (
                <div
                  key={topic.id}
                  data-testid={`formation-continue-card-${topic.id}`}
                  className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-gold-700 dark:text-gold-300 truncate">
                        {cat?.shortTitle ?? 'Formação'}
                        {journey ? ` · ${journey.title}` : ''}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        Etapa {progressEntry.currentStep + 1} de {progressEntry.totalSteps}
                      </span>
                    </div>
                    <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white leading-snug">
                      {topic.title}
                    </h3>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gold-500 dark:bg-gold-400 transition-all"
                        style={{ width: `${progressEntry.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {progressEntry.progressPercent}% ·{' '}
                      {progressEntry.status === 'paused' ? 'Pausado' : 'Em andamento'}
                    </span>
                    <button
                      type="button"
                      data-testid={`formation-resume-${topic.id}`}
                      onClick={() => openTopicPlayer(topic, journey, progressEntry.currentStep)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-95"
                    >
                      <span>Retomar estudo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Single Recommended Next Step Banner */}
      <section className="bg-[#0C1829] text-white border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-xs text-[#DFB858] font-medium flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{recommended.reason}</span>
          </div>
          <h2 className="font-editorial text-lg sm:text-xl font-semibold text-white">
            {recommended.topic.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            {recommended.topic.shortSummary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTopicPlayer(recommended.topic, recommended.journey)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DFB858] hover:bg-[#e6c46d] text-[#0C1829] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>
            {progress.topicStates?.[recommended.topic.id]?.status === 'in_progress' ||
            progress.topicStates?.[recommended.topic.id]?.status === 'paused'
              ? 'Continuar estudo'
              : 'Estudar agora'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* ==================== TAB 1: JORNADAS PROGRESSIVAS (10) ==================== */}
      {activeTab === 'jornadas' && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-base sm:text-lg font-semibold text-navy-900 dark:text-white">
              Jornadas de Formação ({FORMATION_JOURNEYS.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Explore qualquer jornada livremente, sem travas obrigatórias.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FORMATION_JOURNEYS.map((journey) => {
              const summary = getJourneyProgress(journey, progress);
              const isExpanded = expandedJourneyId === journey.id;
              return (
                <article
                  key={journey.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white">
                          {journey.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {journey.subtitle}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-gold-700 dark:text-gold-300 shrink-0">
                        {summary.completedCount}/{summary.totalCount}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {journey.objective}
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>Base: {journey.anchorReference}</span>
                      <span aria-hidden="true">·</span>
                      <span>~{journey.estimatedDays} dias</span>
                      {summary.isCompleted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            Concluída
                          </span>
                        </>
                      )}
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gold-500 dark:bg-gold-400 transition-all"
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Progressive disclosure of journey topics */}
                  {isExpanded && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      {journey.topicIds.map((tid, idx) => {
                        const t = FORMATION_TOPIC_BY_ID.get(tid);
                        if (!t) return null;
                        const done = doneTopicsSet.has(tid);
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => openTopicPlayer(t, journey)}
                            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] text-slate-400 w-4">
                                {idx + 1}.
                              </span>
                              <span
                                className={`truncate font-medium ${
                                  done
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                {t.title}
                              </span>
                            </span>
                            {done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedJourneyId(isExpanded ? null : journey.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white cursor-pointer"
                    >
                      <span>{isExpanded ? 'Ocultar etapas' : `Ver ${summary.totalCount} etapas`}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const target =
                          summary.nextTopic ??
                          FORMATION_TOPIC_BY_ID.get(journey.topicIds[0]);
                        if (target) openTopicPlayer(target, journey);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-95"
                    >
                      <span>
                        {summary.isCompleted
                          ? 'Revisar'
                          : summary.isStarted
                            ? 'Continuar'
                            : 'Iniciar jornada'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 2: BIBLIOTECA LIVRE (6 CATEGORIAS · 49 TEMAS) ==================== */}
      {activeTab === 'biblioteca' && (
        <section className="space-y-4">
          {/* Search + Pending Toggle */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar tema, virtude ou referência bíblica (ex.: perdão, Filipenses)..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-gold-400"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyPending((v) => !v)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                onlyPending
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {onlyPending ? 'Mostrando pendentes' : 'Filtrar pendentes'}
            </button>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'bg-slate-100 dark:bg-[#111C30] text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              Todas ({ALL_FORMATION_TOPICS.length})
            </button>
            {FORMATION_CATEGORIES.map((cat) => {
              const count = ALL_FORMATION_TOPICS.filter((t) => t.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-[#111C30] text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                  }`}
                >
                  {cat.shortTitle} ({count})
                </button>
              );
            })}
          </div>

          {/* Topics Grid */}
          {filteredTopics.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-medium text-navy-900 dark:text-white">
                Nenhum tema encontrado para esse filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setOnlyPending(false);
                }}
                className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredTopics.map((topic) => {
                const done = doneTopicsSet.has(topic.id);
                const topicState = progress.topicStates?.[topic.id];
                const isInProgress = !done && (topicState?.status === 'in_progress' || topicState?.status === 'paused');
                const cat = FORMATION_CATEGORIES.find((c) => c.id === topic.categoryId);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    data-testid={`formation-topic-card-${topic.id}`}
                    onClick={() => openTopicPlayer(topic, null)}
                    className="text-left p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{cat?.shortTitle} · {topic.estimatedMin} min</span>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isInProgress && topicState ? (
                          <span className="font-mono text-[10px] font-semibold text-gold-700 dark:text-gold-300 shrink-0">
                            Etapa {topicState.currentStep + 1}/{topicState.totalSteps}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white">
                        {topic.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {topic.shortSummary}
                      </p>
                    </div>
                    <div className="text-[11px] text-gold-700 dark:text-gold-300 font-medium flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="truncate">
                        {isInProgress
                          ? 'Continuar de onde parou'
                          : topic.biblicalFoundation.references[0]?.reference}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB 3: DIÁRIO PRIVADO & OBJETIVOS PESSOAIS ==================== */}
      {activeTab === 'diario' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Private Evolution Diary */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                  <span>Diário de Evolução Privado</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Apenas o seu perfil autenticado acessa estes registros — sem exposição pública nem acesso administrativo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDiaryForm((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo registro</span>
              </button>
            </div>

            {showDiaryForm && (
              <form onSubmit={handleSaveDiaryEntry} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={diaryTitle}
                  onChange={(e) => setDiaryTitle(e.target.value)}
                  placeholder="Título da reflexão (ex.: Exercício de paciência hoje)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <textarea
                  required
                  maxLength={1200}
                  rows={3}
                  value={diaryContent}
                  onChange={(e) => setDiaryContent(e.target.value)}
                  placeholder="O que Deus ensinou hoje e qual atitude prática você deseja cultivar?"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDiaryForm(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    Salvar no diário
                  </button>
                </div>
              </form>
            )}

            {diaryEntries.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                Seu diário está pronto para registrar aprendizados, desafios praticados e orações respondidas.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {diaryEntries.slice(0, 30).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-navy-900 dark:text-white">
                          {entry.title}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {entry.date}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Excluir registro ${entry.title}`}
                        onClick={() => onDeleteDiaryEntry(entry.id)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {entry.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personal Formation Goals & Active Challenges */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                  <span>Objetivos Pessoais</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Defina intenções práticas que orientam suas recomendações de estudo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGoalForm((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo objetivo</span>
              </button>
            </div>

            {showGoalForm && (
              <form onSubmit={handleSaveGoal} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="Ex.: Praticar escuta atenta em casa sem interrupções"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <select
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value as FormationCategoryId)}
                  aria-label="Categoria do objetivo"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                >
                  {FORMATION_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGoalForm(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-500 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    Adicionar objetivo
                  </button>
                </div>
              </form>
            )}

            {progress.personalGoals.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                Adicione até 30 objetivos pessoais de caráter, hábitos ou relacionamentos para acompanhar aqui.
              </div>
            ) : (
              <div className="space-y-2">
                {progress.personalGoals.map((goal) => {
                  const cat = FORMATION_CATEGORIES.find((c) => c.id === goal.categoryId);
                  return (
                    <div
                      key={goal.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800"
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={goal.completed}
                          onChange={() => onTogglePersonalGoal(goal.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-amber-500 cursor-pointer"
                        />
                        <span className="min-w-0">
                          <span
                            className={`block text-xs font-semibold ${
                              goal.completed
                                ? 'line-through text-slate-400'
                                : 'text-navy-900 dark:text-white'
                            }`}
                          >
                            {goal.title}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {cat?.title}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        aria-label={`Remover objetivo ${goal.title}`}
                        onClick={() => onDeletePersonalGoal(goal.id)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Summary Strip of Active Challenges */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                <span>Desafios práticos concluídos</span>
              </span>
              <span className="font-mono tabular-nums font-semibold text-navy-900 dark:text-white">
                {progress.completedChallengeIds.length}/{ALL_FORMATION_TOPICS.length}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== TAB 4: AFINIDADES DE SERVIÇO (MIGRADA DE DONS) ==================== */}
      {activeTab === 'afinidades' && (
        <section data-testid="formation-afinidades-tab" className="space-y-4">
          <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100 space-y-1">
            <div className="font-semibold">
              Distinção bíblica importante: Afinidades ≠ Dons Espirituais
            </div>
            <p className="leading-relaxed">
              Este mapeamento reflete inclinações, habilidades naturais e interesses de serviço no Corpo de Cristo — nunca substitui a soberania do Espírito Santo na distribuição dos dons (1 Co 12:11) nem equivale ao fruto do Espírito ou a virtudes cristãs.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-navy-900 dark:text-white">
                  Mapeamento de Afinidades de Serviço ({GIFT_SELF_ASSESSMENT.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Avalie com sinceridade de 1 (raramente) a 5 (com frequência). Suas respostas são pessoais e usadas apenas para orientar oportunidades de serviço.
                </p>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {GIFT_SELF_ASSESSMENT.map((q) => {
                  const val = state.giftAssessmentAnswers?.[q.id] ?? 0;
                  return (
                    <div key={q.id} className="py-4 space-y-2.5">
                      <div className="text-sm text-slate-800 dark:text-slate-100">
                        <span className="font-semibold text-gold-700 dark:text-gold-300">{q.area}:</span>{' '}
                        {q.prompt}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => {
                              onSaveGiftAnswer?.(q.id, n);
                              onTrackAnalytics?.('feature_use', 'afinidades_answer');
                            }}
                            className={`w-10 h-10 rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                              val === n
                                ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                          1 = raramente · 5 = muito
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                  Mapa visual de afinidades
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {Object.keys(state.giftAssessmentAnswers ?? {}).length}/{GIFT_SELF_ASSESSMENT.length}
                </span>
              </div>
              {serviceAffinityTendencies.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Responda às afirmações ao lado para visualizar as áreas em que você naturalmente se alegra em servir.
                </p>
              ) : (
                <div className="space-y-3">
                  {serviceAffinityTendencies.map((t, i) => (
                    <div key={t.area} className="space-y-1">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          {i === 0 && <Sparkles className="w-3.5 h-3.5 text-gold-500 shrink-0" />}
                          {t.area}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {t.score * 20}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            i === 0 ? 'bg-gold-500' : 'bg-navy-700 dark:bg-gold-400/70'
                          }`}
                          style={{ width: `${(t.score / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-800 leading-relaxed">
                Converse com sua liderança local, sirva com humildade e observe ao longo do tempo onde Deus frutifica sua dedicação.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
