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
  Circle,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GiftsStepQuiz } from './GiftsStepQuiz';
import { InlineDomainQuiz } from './InlineDomainQuiz';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { TraditionContextPanel } from './TraditionContextPanel';
import { buildProgressShareInput } from '../utils/shareBuilders';
import { PRACTICAL_SCENARIOS, SPIRIT_FRUIT } from '../data/giftsData';
import { STRUCTURED_GIFTS_LIBRARY } from '../data/giftsStructuredData';
import { GIFTS_JOURNEY_STAGES } from '../data/giftsJourneyData';
import {
  GIFT_CONCEPT_DISTINCTIONS,
  GIFT_STEP_TITLES,
  GIFT_STUDY_BY_ID,
  GIFT_THEMES,
  GIFT_THEME_BY_ID,
  TOTAL_GIFT_STEPS,
  completeGiftStudyProgress,
  getAdjacentGiftsInTheme,
  getGiftItemProgress,
  getGiftStudyStatus,
  getOverallGiftsSummary,
  getThemeGifts,
  getThemeJourneySummary,
  markThemeJourneyCompleted,
  markThemeQuizCompleted,
  normalizeGiftsProgress,
  saveGiftQuizAnswer,
  visitGiftStep,
  type GiftFullStudy,
  type GiftQuizQuestion,
  type GiftStudyStatus,
  type GiftThemeId,
  type GiftThemeJourney,
  type GiftsProgressState,
} from '../data/giftsThemesData';
import { getDomainQuizQuestions } from '../engine/megaQuizBank';
import { makeStudyActionKey, type StudyRewardRequest } from '../utils/studyXp';
import type { QuizAttempt, QuizQuestion, TeolearnState, TranslationId } from '../types/teolearn';

export interface GiftsProgressEventMeta {
  kind: 'started' | 'quiz' | 'completed' | 'theme_completed';
  giftId?: string;
  themeId?: GiftThemeId;
  title: string;
  step?: number;
}

interface GiftsModuleProps {
  state: TeolearnState;
  initialGiftId?: string | null;
  onBack: () => void;
  onUpdateGiftsProgress?: (next: GiftsProgressState, event?: GiftsProgressEventMeta) => void;
  onSaveGiftAnswer?: (id: string, value: number) => void;
  onOpenFormacaoAfinidades?: () => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteGiftsQuiz: (correctCount: number, totalCount: number) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
}

type GiftsView = 'overview' | 'theme' | 'gift';
type ExtrasDrawerTab = 'none' | 'distincoes' | 'fruto_mordomia' | 'cenarios' | 'quiz_geral';

const STATUS_META: Record<
  GiftStudyStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  not_started: {
    label: 'Não iniciado',
    dotClass: 'text-slate-400 dark:text-slate-500',
    textClass: 'text-slate-500 dark:text-slate-400',
  },
  in_progress: {
    label: 'Em andamento',
    dotClass: 'text-amber-500 dark:text-amber-400',
    textClass: 'text-amber-700 dark:text-amber-300',
  },
  completed: {
    label: 'Concluído',
    dotClass: 'text-emerald-600 dark:text-emerald-400',
    textClass: 'text-emerald-700 dark:text-emerald-300',
  },
};

export const GiftsModule: React.FC<GiftsModuleProps> = ({
  state,
  initialGiftId,
  onBack,
  onUpdateGiftsProgress,
  onOpenFormacaoAfinidades,
  onRecordAttempt,
  onCompleteGiftsQuiz,
  onCompleteStudyReward,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onOpenBibleChapter,
}) => {
  const progress = useMemo(
    () => normalizeGiftsProgress(state.giftsProgress, state.rewardedActionIds),
    [state.giftsProgress, state.rewardedActionIds],
  );
  const overall = useMemo(() => getOverallGiftsSummary(progress), [progress]);

  const [view, setView] = useState<GiftsView>(() => {
    if (initialGiftId && GIFT_STUDY_BY_ID.has(initialGiftId)) return 'gift';
    if (initialGiftId && GIFT_THEME_BY_ID.has(initialGiftId as GiftThemeId)) return 'theme';
    return 'overview';
  });
  const [selectedThemeId, setSelectedThemeId] = useState<GiftThemeId>(() => {
    if (initialGiftId && GIFT_STUDY_BY_ID.has(initialGiftId)) {
      return GIFT_STUDY_BY_ID.get(initialGiftId)!.themeId;
    }
    if (initialGiftId && GIFT_THEME_BY_ID.has(initialGiftId as GiftThemeId)) {
      return initialGiftId as GiftThemeId;
    }
    return progress.lastVisitedThemeId ?? 'tema-manifestacao';
  });
  const [selectedGiftId, setSelectedGiftId] = useState<string>(() => {
    if (initialGiftId && GIFT_STUDY_BY_ID.has(initialGiftId)) return initialGiftId;
    return progress.lastVisitedGiftId ?? 'g-sabedoria';
  });

  // Current step (0..6) inside the individual gift view
  const [stepIdx, setStepIdx] = useState<number>(() => {
    if (initialGiftId && GIFT_STUDY_BY_ID.has(initialGiftId)) {
      return getGiftItemProgress(progress, initialGiftId)?.currentStep ?? 0;
    }
    return 0;
  });

  // Collapsible drawers (keeping screens calm and uncluttered)
  const [extrasTab, setExtrasTab] = useState<ExtrasDrawerTab>('none');
  const [showFoundation, setShowFoundation] = useState<boolean>(false);
  const [showComparisons, setShowComparisons] = useState<boolean>(false);
  const [showThemePractice, setShowThemePractice] = useState<boolean>(false);
  const [showDistinctionDetail, setShowDistinctionDetail] = useState<boolean>(false);
  const [themeExerciseChoice, setThemeExerciseChoice] = useState<Record<string, number>>({});
  const [themeQuizAnswers, setThemeQuizAnswers] = useState<Record<string, Record<string, number | 'idk'>>>({});
  const [localQuizResetIds, setLocalQuizResetIds] = useState<Record<string, boolean>>({});
  const [justCompletedMsg, setJustCompletedMsg] = useState<string | null>(null);

  // React to deep-link navigation (e.g., from Adaptive Review -> specific gift or theme)
  useEffect(() => {
    if (!initialGiftId) return;
    if (GIFT_STUDY_BY_ID.has(initialGiftId)) {
      const g = GIFT_STUDY_BY_ID.get(initialGiftId)!;
      setSelectedThemeId(g.themeId);
      setSelectedGiftId(g.id);
      setStepIdx(getGiftItemProgress(progress, g.id)?.currentStep ?? 0);
      setView('gift');
    } else if (GIFT_THEME_BY_ID.has(initialGiftId as GiftThemeId)) {
      setSelectedThemeId(initialGiftId as GiftThemeId);
      setView('theme');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialGiftId]);

  const activeTheme: GiftThemeJourney =
    GIFT_THEME_BY_ID.get(selectedThemeId) ?? GIFT_THEMES[0];
  const activeGift: GiftFullStudy =
    GIFT_STUDY_BY_ID.get(selectedGiftId) ?? GIFT_STUDY_BY_ID.get('g-sabedoria')!;

  const mordomiaItems = useMemo(
    () => STRUCTURED_GIFTS_LIBRARY.filter((i) => i.categoryId === 'mordomia'),
    [],
  );
  const generalGiftQuestions = useMemo(() => getDomainQuizQuestions('dons').slice(0, 12), []);

  const openTheme = (themeId: GiftThemeId) => {
    setSelectedThemeId(themeId);
    setShowFoundation(false);
    setShowComparisons(false);
    setShowThemePractice(false);
    setJustCompletedMsg(null);
    setView('theme');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGift = (giftId: string, forcedStep?: number) => {
    const gift = GIFT_STUDY_BY_ID.get(giftId);
    if (!gift) return;
    const saved = getGiftItemProgress(progress, giftId);
    const targetStep =
      typeof forcedStep === 'number'
        ? forcedStep
        : saved?.status === 'in_progress'
        ? saved.currentStep
        : 0;

    setSelectedThemeId(gift.themeId);
    setSelectedGiftId(gift.id);
    setStepIdx(targetStep);
    setShowDistinctionDetail(false);
    setJustCompletedMsg(null);
    setView('gift');

    const { next, isFirstStart } = visitGiftStep(progress, gift.id, targetStep);
    onUpdateGiftsProgress?.(
      next,
      isFirstStart
        ? { kind: 'started', giftId: gift.id, themeId: gift.themeId, title: gift.name, step: targetStep + 1 }
        : undefined,
    );
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToGiftStep = (nextStep: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_GIFT_STEPS - 1, nextStep));
    setStepIdx(clamped);
    setShowDistinctionDetail(false);
    const { next } = visitGiftStep(progress, activeGift.id, clamped);
    onUpdateGiftsProgress?.(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGiftQuizAnswer = (
    question: GiftQuizQuestion,
    answer: number | 'idk',
    canonicalQuestion: QuizQuestion,
    attempt: Omit<QuizAttempt, 'id' | 'timestamp'>,
  ) => {
    onRecordAttempt(attempt, canonicalQuestion);
    const { next, quizJustCompleted, correctCount } = saveGiftQuizAnswer(
      progress,
      activeGift.id,
      question.id,
      answer,
    );
    setLocalQuizResetIds((prev) => ({ ...prev, [activeGift.id]: false }));
    onUpdateGiftsProgress?.(
      next,
      quizJustCompleted
        ? { kind: 'quiz', giftId: activeGift.id, themeId: activeGift.themeId, title: activeGift.name }
        : undefined,
    );
    if (quizJustCompleted) {
      onCompleteGiftsQuiz(correctCount, activeGift.step6Quiz.length);
    }
  };

  const handleCompleteCurrentGift = () => {
    const { next, wasAlreadyCompleted, themeJustCompleted } = completeGiftStudyProgress(
      progress,
      activeGift.id,
    );
    onUpdateGiftsProgress?.(
      next,
      !wasAlreadyCompleted
        ? { kind: 'completed', giftId: activeGift.id, themeId: activeGift.themeId, title: activeGift.name }
        : undefined,
    );

    const giftKey = makeStudyActionKey('gift_study', activeGift.id);
    const alreadyRewarded = (state.rewardedActionIds ?? []).includes(giftKey);
    if (!alreadyRewarded) {
      onCompleteStudyReward?.({
        category: 'gift_study',
        itemId: activeGift.id,
        title: `Dom concluído: ${activeGift.name}`,
        subtitle: `${activeTheme.shortTitle} · 7 etapas concluídas`,
        verified: true,
      });
    }

    if (themeJustCompleted) {
      const themeKey = makeStudyActionKey('gift_theme', activeTheme.id);
      if (!(state.rewardedActionIds ?? []).includes(themeKey)) {
        onCompleteStudyReward?.({
          category: 'gift_theme',
          itemId: activeTheme.id,
          title: `Jornada concluída: ${activeTheme.shortTitle}`,
          subtitle: 'Todos os dons do tema foram concluídos',
          verified: true,
        });
      }
      setJustCompletedMsg(
        `Estudo de ${activeGift.name} concluído e jornada "${activeTheme.shortTitle}" completa!`,
      );
    } else if (wasAlreadyCompleted) {
      setJustCompletedMsg(
        `Revisão de ${activeGift.name} registrada. Como este dom já foi concluído anteriormente, nenhum XP duplicado foi concedido.`,
      );
    } else {
      setJustCompletedMsg(`Estudo de ${activeGift.name} concluído e registrado no seu progresso!`);
    }
  };

  const handleThemeQuizAnswer = (
    theme: GiftThemeJourney,
    question: GiftQuizQuestion,
    answer: number | 'idk',
    canonicalQuestion: QuizQuestion,
    attempt: Omit<QuizAttempt, 'id' | 'timestamp'>,
  ) => {
    onRecordAttempt(attempt, canonicalQuestion);
    const prevAnswers = themeQuizAnswers[theme.id] ?? {};
    const updated = { ...prevAnswers, [question.id]: answer };
    setThemeQuizAnswers((curr) => ({ ...curr, [theme.id]: updated }));

    const allDone = theme.themeQuiz.every((q) => updated[q.id] !== undefined);
    if (allDone) {
      const correctCount = theme.themeQuiz.filter((q) => updated[q.id] === q.correctIndex).length;
      const { next, wasAlreadyCompleted } = markThemeQuizCompleted(progress, theme.id);
      if (!wasAlreadyCompleted) {
        onUpdateGiftsProgress?.(next, {
          kind: 'quiz',
          themeId: theme.id,
          title: `Quiz da jornada: ${theme.shortTitle}`,
        });
        onCompleteGiftsQuiz(correctCount, theme.themeQuiz.length);
      }
    }
  };

  const handleCompleteThemeJourney = (theme: GiftThemeJourney) => {
    const { next, wasAlreadyCompleted } = markThemeJourneyCompleted(progress, theme.id);
    onUpdateGiftsProgress?.(
      next,
      !wasAlreadyCompleted
        ? { kind: 'theme_completed', themeId: theme.id, title: theme.title }
        : undefined,
    );
    const themeKey = makeStudyActionKey('gift_theme', theme.id);
    if (!(state.rewardedActionIds ?? []).includes(themeKey)) {
      onCompleteStudyReward?.({
        category: 'gift_theme',
        itemId: theme.id,
        title: `Jornada concluída: ${theme.shortTitle}`,
        subtitle: `${theme.biblicalAnchor} · Revisão e conclusão registradas`,
        verified: true,
      });
    }
    setJustCompletedMsg(
      wasAlreadyCompleted
        ? `Jornada "${theme.shortTitle}" já concluída anteriormente — disponível para revisão sempre que desejar.`
        : `Jornada "${theme.shortTitle}" concluída e registrada com sucesso!`,
    );
  };

  // ===========================================================================
  // VIEW 3: INDIVIDUAL GIFT DEDICATED STUDY PAGE (STRICTLY 7 STEPS, 1 AT A TIME)
  // ===========================================================================
  if (view === 'gift') {
    const giftProgress = getGiftItemProgress(progress, activeGift.id);
    const giftStatus: GiftStudyStatus = giftProgress?.status ?? 'in_progress';
    const visitedSet = new Set<number>(giftProgress?.visitedSteps ?? [stepIdx]);
    const adjacent = getAdjacentGiftsInTheme(activeGift.id);
    const effectiveQuizAnswers = localQuizResetIds[activeGift.id]
      ? {}
      : giftProgress?.quizAnswers ?? {};

    const stepPercent = Math.round(((stepIdx + 1) / TOTAL_GIFT_STEPS) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-5 pb-12" data-testid="gifts-individual-view">
        {/* Top contextual breadcrumb & gift switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openTheme(activeTheme.id)}
            data-testid="gift-back-to-theme"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-[230px] sm:max-w-none">{activeTheme.shortTitle}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!adjacent.prevGift}
              onClick={() => adjacent.prevGift && openGift(adjacent.prevGift.id)}
              aria-label="Dom anterior da jornada"
              title={adjacent.prevGift ? `Anterior: ${adjacent.prevGift.name}` : 'Primeiro dom da jornada'}
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D32] text-slate-700 dark:text-slate-200 disabled:opacity-35 hover:border-gold-400 transition inline-flex items-center gap-1 text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Anterior</span>
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 px-1">
              {adjacent.index + 1}/{adjacent.total}
            </span>
            <button
              type="button"
              disabled={!adjacent.nextGift}
              onClick={() => adjacent.nextGift && openGift(adjacent.nextGift.id)}
              aria-label="Próximo dom da jornada"
              title={adjacent.nextGift ? `Próximo: ${adjacent.nextGift.name}` : 'Último dom da jornada'}
              className="min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D32] text-slate-700 dark:text-slate-200 disabled:opacity-35 hover:border-gold-400 transition inline-flex items-center gap-1 text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">Próximo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <ShareStudyButton
              variant="icon"
              label={`Compartilhar estudo de ${activeGift.name}`}
              input={{
                origin: 'dons',
                moduleLabel: 'Dons Espirituais',
                kicker: `${activeTheme.shortTitle} · ${activeGift.shortReference}`,
                title: activeGift.name,
                quote: activeGift.step1Knowing.whatIs,
                reference: activeGift.shortReference,
                reflection: activeGift.step7Conclusion.synthesis,
                reflectionLabel: 'Síntese bíblica',
              }}
            />
          </div>
        </div>

        {/* Gift Header + Discreet 7-step progress bar */}
        <header className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4 shadow-sm">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-gold-700 dark:text-gold-300">
                {activeGift.shortReference}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeTheme.title}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${STATUS_META[giftStatus].textClass}`}>
                {STATUS_META[giftStatus].label}
              </span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white leading-tight">
              {activeGift.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeGift.subtitle}
            </p>
          </div>

          {/* 7-step discreet progress bar & clickable step buttons */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                data-testid="gift-step-indicator"
                className="font-semibold text-navy-900 dark:text-gold-200"
              >
                Etapa {stepIdx + 1} de {TOTAL_GIFT_STEPS} · {GIFT_STEP_TITLES[stepIdx]}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {stepPercent}%
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="Etapas do estudo do dom">
              {GIFT_STEP_TITLES.map((title, idx) => {
                const isCurrent = idx === stepIdx;
                const isVisited = visitedSet.has(idx);
                return (
                  <button
                    key={title}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Etapa ${idx + 1}: ${title}`}
                    title={`Etapa ${idx + 1}: ${title}`}
                    data-testid={`gift-step-tab-${idx + 1}`}
                    onClick={() => goToGiftStep(idx)}
                    className={`min-h-[36px] rounded-lg border text-xs font-bold tabular-nums transition cursor-pointer flex items-center justify-center ${
                      isCurrent
                        ? 'bg-navy-900 dark:bg-gold-400 border-navy-900 dark:border-gold-400 text-white dark:text-navy-950'
                        : isVisited
                        ? 'bg-gold-50 dark:bg-gold-400/15 border-gold-300 dark:border-gold-500/40 text-gold-800 dark:text-gold-200 hover:border-gold-500'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Focused Single Step Body */}
        <section
          key={`${activeGift.id}-step-${stepIdx}`}
          data-testid={`gift-step-panel-${stepIdx + 1}`}
          className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-sm animate-teolearn-fade"
        >
          {/* ETAPA 1 — Conhecendo o dom */}
          {stepIdx === 0 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 1 · Conhecendo o dom
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  O que é e por que importa para a igreja
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    O que é este dom
                  </h3>
                  <p>
                    <RichBibleText
                      text={activeGift.step1Knowing.whatIs}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                      Propósito bíblico
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeGift.step1Knowing.purpose}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-navy-800 dark:text-sky-300">
                      Importância para a igreja
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeGift.step1Knowing.churchImportance}
                    </p>
                  </div>
                </div>

                {/* Collapsible distinction panel to keep reading light */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowDistinctionDetail((v) => !v)}
                    aria-expanded={showDistinctionDetail}
                    className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-semibold text-navy-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Scale className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                      <span>Diferenças em relação a conceitos próximos</span>
                    </span>
                    {showDistinctionDetail ? (
                      <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {showDistinctionDetail && (
                    <div className="px-4 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80">
                      <RichBibleText
                        text={activeGift.step1Knowing.distinctionsVsSimilar}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ETAPA 2 — Fundamentação bíblica */}
          {stepIdx === 1 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 2 · Fundamentação bíblica
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Passagens, contexto e exemplos nas Escrituras
                </h2>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Referências principais (toque para ler)
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm font-medium text-navy-900 dark:text-gold-200">
                  {activeGift.step2Biblical.references.map((ref, idx) => (
                    <span key={ref} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true" className="text-slate-400">·</span>}
                      <RichBibleText
                        text={ref}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Contexto das passagens
                  </h3>
                  <p>
                    <RichBibleText
                      text={activeGift.step2Biblical.passageContext}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    O que o texto bíblico esclarece
                  </h3>
                  <p>
                    <RichBibleText
                      text={activeGift.step2Biblical.occurrencesExplanation}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Exemplos bíblicos
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeGift.step2Biblical.biblicalExamples.map((ex) => (
                    <div
                      key={ex.reference}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1729] p-4 space-y-1.5"
                    >
                      <div className="text-xs font-bold text-gold-700 dark:text-gold-300">
                        <RichBibleText
                          text={ex.reference}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {ex.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ETAPA 3 — Funcionamento e aplicação */}
          {stepIdx === 2 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 3 · Funcionamento e aplicação
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Exercício responsável, edificação e limites bíblicos
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Como aparece nas Escrituras
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeGift.step3Application.howItAppearsInScripture}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Propósito de edificação
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeGift.step3Application.edificationPurpose}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Como exercer com responsabilidade
                </h3>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeGift.step3Application.responsibleExercise}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-4 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  Cuidados, limites e interpretações equivocadas
                </h3>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeGift.step3Application.cautionsAndLimits}
                </p>
              </div>
            </div>
          )}

          {/* ETAPA 4 — Discernimento (STRICTLY NON-DIAGNOSTIC) */}
          {stepIdx === 3 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 4 · Discernimento
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Estudo bíblico, amor, ordem e conselho maduro
                </h2>
              </div>

              <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                <p>
                  <RichBibleText
                    text={activeGift.step4Discernment.howToStudy}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                    Princípios de amor e ordem
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <RichBibleText
                      text={activeGift.step4Discernment.principlesOfLoveAndOrder}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Perguntas para reflexão pessoal (sem diagnóstico automático)
                </h3>
                <ul className="space-y-2">
                  {activeGift.step4Discernment.reflectiveQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1729] px-4 py-3 text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2.5"
                    >
                      <span className="font-mono text-xs font-bold text-gold-700 dark:text-gold-400 mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="leading-relaxed">{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 p-4 space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-300">
                  Caminhada com cristãos maduros e liderança
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeGift.step4Discernment.matureCounselGuidance}
                </p>
              </div>
            </div>
          )}

          {/* ETAPA 5 — Desenvolvimento e maturidade */}
          {stepIdx === 4 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 5 · Desenvolvimento e maturidade
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Maturidade bíblica, equilíbrio e serviço ao próximo
                </h2>
              </div>

              <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeGift.step5Maturity.deepeningUnderstanding}
              </p>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Práticas saudáveis de preparo e maturidade
                </h3>
                <ul className="space-y-2">
                  {activeGift.step5Maturity.preparationPractices.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Evitando excessos
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeGift.step5Maturity.avoidingExcesses}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Servindo às pessoas
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeGift.step5Maturity.servingOthers}
                  </p>
                </div>
              </div>

              {/* Explicit theological guardrail */}
              <div
                data-testid="gift-theological-guardrail"
                className="rounded-xl border border-gold-300/70 dark:border-gold-500/35 bg-gold-50/70 dark:bg-gold-500/10 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-800 dark:text-gold-300">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Princípio bíblico fundamental</span>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeGift.step5Maturity.theologicalGuardrail}
                </p>
              </div>
            </div>
          )}

          {/* ETAPA 6 — Quiz e avaliação */}
          {stepIdx === 5 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 6 · Quiz e avaliação
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Verifique sua compreensão sobre {activeGift.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Responda com honestidade. Se tiver dúvida, use “Não sei” para aprender na hora e revisar depois.
                </p>
              </div>

              <GiftsStepQuiz
                contextTitle={activeGift.name}
                questions={[...activeGift.step6Quiz]}
                savedAnswers={effectiveQuizAnswers}
                onSelectAnswer={handleGiftQuizAnswer}
                onResetAnswers={() =>
                  setLocalQuizResetIds((prev) => ({ ...prev, [activeGift.id]: true }))
                }
                translation={translation}
                glossaryPopovers={glossaryPopovers}
                scripturePopovers={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </div>
          )}

          {/* ETAPA 7 — Conclusão */}
          {stepIdx === 6 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Etapa 7 · Conclusão
                </div>
                <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
                  Síntese e próximos passos
                </h2>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Síntese do aprendizado
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeGift.step7Conclusion.synthesis}
                </p>
              </div>

              <div className="rounded-xl border border-gold-300/60 dark:border-gold-500/35 bg-gold-50/50 dark:bg-gold-500/10 p-4 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gold-800 dark:text-gold-300">
                  Reflexão final
                </h3>
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeGift.step7Conclusion.finalReflection}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Referências para aprofundamento
                </h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-navy-900 dark:text-gold-200 font-medium">
                  {activeGift.step7Conclusion.furtherStudyReferences.map((ref, idx) => (
                    <span key={ref} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true" className="text-slate-400">·</span>}
                      <RichBibleText
                        text={ref}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </span>
                  ))}
                </div>
              </div>

              {justCompletedMsg && (
                <div
                  role="status"
                  data-testid="gift-completed-banner"
                  className="rounded-xl border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{justCompletedMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCompleteCurrentGift}
                  data-testid="gift-complete-btn"
                  className="min-h-[48px] flex-1 px-5 py-3 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-bold text-sm hover:opacity-95 transition inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {giftStatus === 'completed'
                      ? 'Estudo concluído (revisão salva)'
                      : 'Concluir estudo deste dom'}
                  </span>
                </button>

                {adjacent.nextGift ? (
                  <button
                    type="button"
                    onClick={() => openGift(adjacent.nextGift!.id)}
                    data-testid="gift-next-in-theme-btn"
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#152540] text-navy-900 dark:text-white font-semibold text-sm hover:border-gold-400 transition inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="truncate max-w-[200px]">
                      Próximo: {adjacent.nextGift.name}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      openTheme(activeTheme.id);
                      setShowThemePractice(true);
                    }}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#152540] text-navy-900 dark:text-white font-semibold text-sm hover:border-gold-400 transition inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Concluir jornada {activeTheme.shortTitle}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step navigation footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => goToGiftStep(stepIdx - 1)}
              data-testid="gift-step-prev"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-35 transition inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Etapa anterior</span>
            </button>

            {stepIdx < TOTAL_GIFT_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => goToGiftStep(stepIdx + 1)}
                data-testid="gift-step-next"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-sm font-bold hover:opacity-95 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Próxima etapa</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openTheme(activeTheme.id)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ver lista da jornada</span>
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: THEMATIC JOURNEY PRESENTATION PAGE
  // ===========================================================================
  if (view === 'theme') {
    const themeSummary = getThemeJourneySummary(progress, activeTheme.id);
    const themeGifts = getThemeGifts(activeTheme.id);
    const continueGift = themeSummary.continueGiftId
      ? GIFT_STUDY_BY_ID.get(themeSummary.continueGiftId)
      : themeGifts[0];
    const exChoice = themeExerciseChoice[activeTheme.id];
    const savedThemeQuiz = themeQuizAnswers[activeTheme.id] ?? {};

    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12" data-testid="gifts-theme-view">
        {/* Back to Themes Overview */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setJustCompletedMsg(null);
              setView('overview');
            }}
            data-testid="theme-back-to-overview"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Todos os temas de Dons Espirituais</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Jornada {activeTheme.order} de {GIFT_THEMES.length} · {activeTheme.biblicalAnchor}
            </span>
            <ShareStudyButton
              input={buildProgressShareInput({
                origin: 'dons',
                moduleLabel: 'Dons Espirituais',
                kicker: activeTheme.biblicalAnchor,
                title: activeTheme.title,
                summary: activeTheme.introduction,
                completedCount: themeSummary.completedGifts,
                totalCount: themeSummary.totalGifts,
                unitLabel: 'dons concluídos',
                badgeIcon: 'sparkles',
              })}
              variant="icon"
              label={`Compartilhar progresso em ${activeTheme.shortTitle}`}
              testId="gifts-theme-share-progress-btn"
              className="!w-8 !h-8 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
            />
          </div>
        </div>

        {/* Theme Hero Header */}
        <header className="rounded-2xl bg-gradient-to-br from-[#0F2038] to-[#173054] text-white border border-white/10 p-5 sm:p-7 space-y-4 shadow-lg">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              {activeTheme.biblicalAnchor}
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold leading-tight">
              {activeTheme.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-200/95 leading-relaxed max-w-2xl">
              {activeTheme.introduction}
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {themeSummary.completedGifts} de {themeSummary.totalGifts} dons concluídos
                {themeSummary.inProgressGifts > 0
                  ? ` · ${themeSummary.inProgressGifts} em andamento`
                  : ''}
              </span>
              <span className="font-mono tabular-nums text-gold-300 font-semibold">
                {themeSummary.percent}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gold-400 transition-all duration-300"
                style={{ width: `${themeSummary.percent}%` }}
              />
            </div>
          </div>

          {continueGift && (
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openGift(continueGift.id)}
                data-testid="theme-primary-cta"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold text-sm transition inline-flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {themeSummary.completedGifts === 0 && themeSummary.inProgressGifts === 0
                    ? `Começar: ${continueGift.name}`
                    : `Continuar: ${continueGift.name}`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </header>

        {/* Collapsible Biblical Foundation */}
        <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFoundation((v) => !v)}
            aria-expanded={showFoundation}
            className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-navy-900 dark:text-white">
                  Fundamentação bíblica deste tema
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {activeTheme.biblicalFoundation.keyPassages.join(' · ')}
                </div>
              </div>
            </div>
            {showFoundation ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>
          {showFoundation && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <p>
                <RichBibleText
                  text={activeTheme.biblicalFoundation.contextOverview}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                <strong className="text-navy-900 dark:text-gold-200">Eixo teológico: </strong>
                <RichBibleText
                  text={activeTheme.biblicalFoundation.theologicalFocus}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
              {activeTheme.crossThemeNote && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <RichBibleText
                    text={activeTheme.crossThemeNote}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
              )}
            </div>
          )}
        </section>

        {/* Ordered Individual Gifts of this Theme */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-xl font-bold text-navy-900 dark:text-white">
              Dons desta jornada ({themeGifts.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Cada dom abre em página própria com 7 etapas guiadas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {themeGifts.map((gift, idx) => {
              const itemProg = getGiftItemProgress(progress, gift.id);
              const status: GiftStudyStatus = getGiftStudyStatus(progress, gift.id);
              const meta = STATUS_META[status];
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => openGift(gift.id)}
                  data-testid={`theme-gift-card-${gift.id}`}
                  className="w-full text-left rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 hover:border-gold-500 dark:hover:border-gold-400/70 p-4 transition shadow-xs flex flex-col justify-between gap-3 cursor-pointer group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {String(idx + 1).padStart(2, '0')} · {gift.shortReference}
                      </span>
                      <span className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}>
                        {status === 'completed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : status === 'in_progress' ? (
                          <Clock className="w-3.5 h-3.5" />
                        ) : (
                          <Circle className="w-3 h-3" />
                        )}
                        <span>
                          {status === 'in_progress' && itemProg
                            ? `Etapa ${itemProg.currentStep + 1}/7`
                            : meta.label}
                        </span>
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-navy-900 dark:text-white group-hover:text-gold-700 dark:group-hover:text-gold-300 transition-colors">
                      {gift.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {gift.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-navy-800 dark:text-gold-300 pt-1 border-t border-slate-100 dark:border-slate-800/70">
                    <span>
                      {status === 'completed'
                        ? 'Revisar estudo'
                        : status === 'in_progress'
                        ? 'Continuar de onde parou'
                        : 'Iniciar estudo (7 etapas)'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Collapsible Comparisons between Gifts in this Theme */}
        <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowComparisons((v) => !v)}
            aria-expanded={showComparisons}
            className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Scale className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-navy-900 dark:text-white">
                  Comparação entre dons deste tema
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeTheme.comparisons.length} pares explicados para evitar confusões comuns
                </div>
              </div>
            </div>
            {showComparisons ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>
          {showComparisons && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              {activeTheme.comparisons.map((cmp) => (
                <div
                  key={cmp.pairTitle}
                  className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                      {cmp.pairTitle}
                    </h3>
                    <span className="text-xs font-medium text-gold-700 dark:text-gold-300">
                      {cmp.biblicalAnchor}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-100">Semelhança: </strong>
                    {cmp.similarity}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <strong className="text-navy-900 dark:text-gold-200">Diferença-chave: </strong>
                    {cmp.keyDifference}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Collapsible Discernment Exercise, Theme Quiz & Conclusion */}
        <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowThemePractice((v) => !v)}
            aria-expanded={showThemePractice}
            data-testid="theme-practice-toggle"
            className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Compass className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-navy-900 dark:text-white">
                  Exercício de discernimento, Quiz e Conclusão da jornada
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {themeSummary.themeQuizCompleted ? 'Quiz da jornada concluído' : 'Prática guiada + avaliação do tema'}
                </div>
              </div>
            </div>
            {showThemePractice ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {showThemePractice && (
            <div className="px-5 pb-6 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-6">
              {/* Discernment Exercise */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  {activeTheme.discernmentExercise.title}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-[#0D1729] rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                  {activeTheme.discernmentExercise.scenario}
                </p>
                <p className="text-sm font-semibold text-navy-900 dark:text-white">
                  {activeTheme.discernmentExercise.guidingQuestion}
                </p>
                <div className="space-y-2">
                  {activeTheme.discernmentExercise.options.map((opt, idx) => {
                    const picked = exChoice === idx;
                    return (
                      <div key={idx} className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setThemeExerciseChoice((prev) => ({ ...prev, [activeTheme.id]: idx }))
                          }
                          className={`w-full min-h-[46px] text-left px-4 py-3 rounded-xl border text-sm transition cursor-pointer ${
                            picked
                              ? opt.isBiblical
                                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-medium'
                                : 'bg-amber-50 dark:bg-amber-950/35 border-amber-500 text-amber-950 dark:text-amber-100 font-medium'
                              : 'bg-white dark:bg-[#111D32] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                        {picked && (
                          <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0D1729] text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {opt.feedback} ({activeTheme.discernmentExercise.biblicalReference})
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Theme Quiz */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-editorial text-lg font-bold text-navy-900 dark:text-white">
                  Quiz da jornada: {activeTheme.shortTitle}
                </h3>
                <GiftsStepQuiz
                  contextTitle={activeTheme.shortTitle}
                  questions={activeTheme.themeQuiz}
                  savedAnswers={savedThemeQuiz}
                  onSelectAnswer={(q, ans, cq, att) =>
                    handleThemeQuizAnswer(activeTheme, q, ans, cq, att)
                  }
                  onResetAnswers={() =>
                    setThemeQuizAnswers((prev) => ({ ...prev, [activeTheme.id]: {} }))
                  }
                  translation={translation}
                  glossaryPopovers={glossaryPopovers}
                  scripturePopovers={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </div>

              {/* Theme Review & Conclusion */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-editorial text-lg font-bold text-navy-900 dark:text-white">
                  Revisão e conclusão da jornada
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeTheme.conclusionSummary}
                </p>
                <ul className="space-y-1.5">
                  {activeTheme.conclusionTakeaways.map((t, i) => (
                    <li
                      key={i}
                      className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>

                {justCompletedMsg && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200"
                  >
                    {justCompletedMsg}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleCompleteThemeJourney(activeTheme)}
                  data-testid="theme-complete-btn"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-bold text-sm hover:opacity-95 transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {themeSummary.themeCompleted
                      ? 'Jornada concluída'
                      : 'Registrar conclusão desta jornada'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="space-y-3">
          {activeTheme.id === 'tema-manifestacao' ? (
            <>
              <TraditionContextPanel
                topicId="manifestacoes_espirituais"
                religiousPreference={state.religiousPreference}
              />
              <TraditionContextPanel
                topicId="batismo_espirito"
                religiousPreference={state.religiousPreference}
              />
            </>
          ) : (
            <TraditionContextPanel
              topicId="dons_espirituais"
              religiousPreference={state.religiousPreference}
            />
          )}
        </div>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 1: THEMATIC OVERVIEW (HOME OF DONS ESPIRITUAIS — ZERO LONG LIST DUMP)
  // ===========================================================================
  const resumeGift = overall.resumeGiftId ? GIFT_STUDY_BY_ID.get(overall.resumeGiftId) : null;
  const resumeGiftProg = resumeGift ? getGiftItemProgress(progress, resumeGift.id) : null;
  const resumeTheme = resumeGift ? GIFT_THEME_BY_ID.get(resumeGift.themeId) : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12" data-testid="gifts-overview">
      {/* Back + quiet breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Voltar para Aprender</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {overall.completedGifts}/{overall.totalGifts} dons concluídos · {overall.completedThemes}/
            {overall.totalThemes} jornadas
          </div>
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'dons',
              moduleLabel: 'Dons Espirituais',
              kicker: 'Estudo bíblico por jornadas temáticas',
              title: 'Jornada de Dons Espirituais',
              summary: 'Estudo bíblico dos dons do Espírito com discernimento, serviço e edificação da igreja no Tevok.',
              completedCount: overall.completedGifts,
              totalCount: overall.totalGifts,
              unitLabel: 'dons concluídos',
              highlightNote: `${overall.completedThemes} de ${overall.totalThemes} jornadas concluídas · ${overall.completedQuizzes} quiz(zes) concluído(s).`,
              badgeIcon: 'sparkles',
            })}
            variant="icon"
            label="Compartilhar progresso em Dons Espirituais"
            testId="gifts-overview-share-progress-btn"
            className="!w-8 !h-8 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
        </div>
      </div>

      {/* Editorial Hero */}
      <header className="rounded-2xl bg-gradient-to-br from-[#0F2038] via-[#152B49] to-[#1A355B] text-white border border-white/10 p-5 sm:p-7 space-y-4 shadow-lg">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-300">
            Estudo bíblico por jornadas temáticas
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold leading-tight">
            Dons Espirituais nas Escrituras
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-200/95 leading-relaxed">
            Escolha um tema bíblico e estude cada dom individualmente em 7 etapas progressivas — com
            fundamentação nas Escrituras, discernimento responsável, maturidade e avaliação sem
            diagnósticos automáticos.
          </p>
        </div>

        {/* Clean overall progress bar */}
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>
              Progresso geral · {overall.startedGifts} iniciados · {overall.completedQuizzes} quizzes
            </span>
            <span className="font-mono tabular-nums font-semibold text-gold-300">
              {overall.percent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gold-400 transition-all duration-300"
              style={{ width: `${overall.percent}%` }}
            />
          </div>
        </div>

        {/* Resume where left off banner (only shown when a gift is in progress) */}
        {resumeGift && resumeGiftProg && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => openGift(resumeGift.id)}
              data-testid="gifts-resume-btn"
              className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold text-sm transition inline-flex items-center justify-between sm:justify-start gap-3 cursor-pointer"
            >
              <span className="text-left">
                Continuar: {resumeGift.name}{' '}
                <span className="font-medium opacity-85">
                  ({resumeTheme?.shortTitle} · Etapa {resumeGiftProg.currentStep + 1}/7)
                </span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </header>

      {/* 4 Biblical Thematic Journeys */}
      <section className="space-y-3" aria-labelledby="gifts-themes-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="gifts-themes-heading"
            className="font-editorial text-xl font-bold text-navy-900 dark:text-white"
          >
            Escolha uma jornada temática
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            4 blocos bíblicos · 24 estudos individuais
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GIFT_THEMES.map((theme) => {
            const summary = getThemeJourneySummary(progress, theme.id);
            const statusText = summary.themeCompleted
              ? 'Jornada concluída'
              : summary.completedGifts > 0 || summary.inProgressGifts > 0
              ? `${summary.completedGifts}/${summary.totalGifts} concluídos`
              : `${summary.totalGifts} dons para estudar`;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => openTheme(theme.id)}
                data-testid={`gift-theme-card-${theme.id}`}
                className="w-full text-left rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 hover:border-gold-500 dark:hover:border-gold-400/70 p-5 transition shadow-xs flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-gold-700 dark:text-gold-300">
                      {theme.biblicalAnchor}
                    </span>
                    <span
                      className={`font-semibold ${
                        summary.themeCompleted
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : summary.inProgressGifts > 0
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>

                  <h3 className="font-editorial text-lg sm:text-xl font-bold text-navy-900 dark:text-white group-hover:text-gold-700 dark:group-hover:text-gold-300 transition-colors leading-snug">
                    {theme.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {theme.subtitle}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gold-500 dark:bg-gold-400 transition-all duration-300"
                      style={{ width: `${summary.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-navy-900 dark:text-gold-300">
                    <span>
                      {summary.completedGifts > 0 || summary.inProgressGifts > 0
                        ? 'Continuar jornada'
                        : 'Explorar jornada'}
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Essential Conceptual Distinctions & Preserved Reference Resources (Collapsible, Uncluttered) */}
      <section className="rounded-2xl bg-white dark:bg-[#101C30] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-lg font-bold text-navy-900 dark:text-white">
            Distinções essenciais e aprofundamento
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Consulte quando quiser — mantidos separados dos dons espirituais para preservar clareza bíblica.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {(
            [
              {
                id: 'distincoes',
                label: '5 Distinções Bíblicas',
                sub: 'Dons × Fruto × Habilidades',
                icon: Scale,
              },
              {
                id: 'fruto_mordomia',
                label: 'Fruto & Mordomia',
                sub: 'Caráter para todo cristão',
                icon: Sparkles,
              },
              {
                id: 'cenarios',
                label: 'Cenários & Fundamentos',
                sub: '10 casos práticos + base',
                icon: Layers,
              },
              {
                id: 'quiz_geral',
                label: 'Quiz Geral de Dons',
                sub: 'Avaliação abrangente',
                icon: HelpCircle,
              },
            ] as const
          ).map((btn) => {
            const Icon = btn.icon;
            const active = extrasTab === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-expanded={active}
                data-testid={`gifts-extra-${btn.id}`}
                onClick={() => setExtrasTab(active ? 'none' : btn.id)}
                className={`min-h-[52px] text-left px-3.5 py-2.5 rounded-xl border transition flex items-center gap-2.5 cursor-pointer ${
                  active
                    ? 'bg-navy-900 dark:bg-gold-400 border-navy-900 dark:border-gold-400 text-white dark:text-navy-950'
                    : 'bg-slate-50 dark:bg-[#0D1729] border-slate-200 dark:border-slate-800 text-navy-900 dark:text-white hover:border-gold-400'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{btn.label}</div>
                  <div
                    className={`text-[11px] truncate ${
                      active
                        ? 'text-slate-200 dark:text-navy-900/80'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {btn.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Drawer: 5 Conceptual Distinctions */}
        {extrasTab === 'distincoes' && (
          <div
            data-testid="gifts-distinctions-panel"
            className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GIFT_CONCEPT_DISTINCTIONS.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">{d.title}</h3>
                    <span className="text-xs font-medium text-gold-700 dark:text-gold-300">
                      {d.biblicalReference}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {d.essence}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Quem recebe:</strong> {d.whoReceives}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    <strong>Atenção:</strong> {d.commonConfusion}
                  </p>
                </div>
              ))}
            </div>
            {onOpenFormacaoAfinidades && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenFormacaoAfinidades}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-navy-900 dark:text-gold-300 hover:border-gold-400 transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Explorar Afinidades e Caráter na Formação Cristã</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Drawer: Fruit of the Spirit & Biblical Stewardship (Clearly separated from gifts!) */}
        {extrasTab === 'fruto_mordomia' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-5">
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
              <strong>Nota bíblica importante:</strong> O Fruto do Espírito (Gl 5:22–23) e a
              Mordomia Cristã <strong>não são dons funcionais distribuídos apenas a alguns</strong>;
              são marcas de caráter e fidelidade esperadas de todo cristão.
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                Fruto do Espírito — Gálatas 5:22–23
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SPIRIT_FRUIT.map((fruit) => (
                  <div
                    key={fruit.name}
                    className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-3 space-y-1"
                  >
                    <div className="text-sm font-bold text-navy-900 dark:text-gold-200">
                      {fruit.name}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {fruit.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                Mordomia Bíblica ({mordomiaItems.length} estudos preservados)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mordomiaItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy-900 dark:text-white">
                        {item.name}
                      </span>
                      <span className="text-xs text-gold-700 dark:text-gold-300">
                        {item.reference}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.definitionAndIntro}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Drawer: Practical Scenarios & Legacy 6-stage Foundation Summary */}
        {extrasTab === 'cenarios' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                Cenários práticos de discernimento ({PRACTICAL_SCENARIOS.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PRACTICAL_SCENARIOS.map((sc) => (
                  <div
                    key={sc.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0D1729] border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                  >
                    <h4 className="text-sm font-bold text-navy-900 dark:text-white">{sc.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Situação:</strong> {sc.situation}
                    </p>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                      <strong>Resposta bíblica:</strong> {sc.responsibleResponse}
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                      <strong>Cuidado:</strong> {sc.warning}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                Fundamentos bíblicos preservados ({GIFTS_JOURNEY_STAGES.length} pilares)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GIFTS_JOURNEY_STAGES.map((st) => (
                  <div
                    key={st.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
                  >
                    <div className="text-xs font-bold text-gold-700 dark:text-gold-300">
                      Pilar {st.stageNumber} · {st.passages[0]}
                    </div>
                    <div className="text-sm font-bold text-navy-900 dark:text-white">
                      {st.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {st.subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Drawer: General Spiritual Gifts Quiz */}
        {extrasTab === 'quiz_geral' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <InlineDomainQuiz
              title="Quiz Geral de Dons Espirituais"
              subtitle="Avaliação contextualizada sobre todos os blocos bíblicos de dons"
              questions={generalGiftQuestions}
              translation={translation ?? 'nvi'}
              glossaryPopovers={Boolean(glossaryPopovers)}
              scripturePopovers={Boolean(scripturePopovers)}
              soundEffects={false}
              onRecordAttempt={onRecordAttempt}
              onCompleteSession={onCompleteGiftsQuiz}
            />
          </div>
        )}
      </section>

      <TraditionContextPanel
        topicId="dons_espirituais"
        religiousPreference={state.religiousPreference}
      />
    </div>
  );
};
