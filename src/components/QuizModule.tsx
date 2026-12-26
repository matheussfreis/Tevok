import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  RotateCcw,
  Scale,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import { InfoPopover } from './InfoPopover';
import { QuizResultModal, QuizSessionItem } from './QuizResultModal';
import { RichBibleText } from './RichBibleText';
import { FLASHCARDS, TRUTH_OR_MYTH } from '../data/quizData';
import {
  buildFixationTest,
  buildTargetedReviewQuestions,
  calculateQuizXp,
  getStartingDifficulty,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import { FULL_BIBLE_BOOKS } from '../engine/bibleLibrary';
import {
  buildAutoAdaptiveSession,
  CHALLENGE_THEME_GROUPS,
  ChallengeActivityType,
  ChallengeBookScope,
  ChallengeFilterConfig,
  ChallengeStudyScope,
  DEFAULT_CHALLENGE_FILTERS,
  extractStudiedContext,
  filterChallengeQuestions,
  filterFlashcardItems,
  filterTruthOrMythItems,
  reconcileChallengeFilters,
  selectChallengeSessionQuestions,
} from '../engine/challengeEngine';
import {
  getDailyAdaptiveQuestion,
  getMegaQuizBank,
  getMegaQuizStats,
  pickMegaAdaptiveQuestions,
} from '../engine/megaQuizBank';
import { getTodayDateStr } from '../engine/storage';
import { playSoundCue } from '../engine/soundEffects';
import { parseBibleReference } from '../engine/scriptureParser';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import {
  AnswerOutcome,
  Difficulty,
  ModuleId,
  QuizAttempt,
  QuizQuestion,
  TeolearnState,
} from '../types/teolearn';

interface QuizModuleProps {
  state: TeolearnState;
  initialSubView?: 'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards';
  initialCategory?: string;
  autoStartFixationCategory?: string | null;
  autoStartReviewQuestionId?: string | null;
  onClearFixationPreset?: () => void;
  onClearReviewQuestionPreset?: () => void;
  onBackHome?: () => void;
  onPinDailyQuestion?: (dateStr: string, questionId: string) => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteFixationTest: (correctCount: number, totalCount: number) => void;
  onAnswerTruthMyth: (id: string, choice: 'verdade' | 'mito' | 'idk') => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenModule: (mod: ModuleId, targetId?: string) => void;
}

const FORMAT_LABELS: Record<QuizQuestion['format'], string> = {
  multiple_choice: 'Múltipla escolha',
  true_false: 'Verdadeiro ou falso',
  complete: 'Complete a passagem',
  who_am_i: 'Quem sou eu?',
  identify_book: 'Identifique o livro',
  find_error: 'Encontre o erro',
  interpret: 'Interprete o texto',
  order: 'Organize acontecimentos',
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const QuizModule: React.FC<QuizModuleProps> = ({
  state,
  initialSubView = 'hub',
  initialCategory = 'Todas',
  autoStartFixationCategory,
  autoStartReviewQuestionId,
  onClearFixationPreset,
  onClearReviewQuestionPreset,
  onBackHome,
  onPinDailyQuestion,
  onRecordAttempt,
  onCompleteFixationTest,
  onAnswerTruthMyth,
  onOpenBibleChapter,
  onOpenModule,
}) => {
  const megaBank = useMemo(() => getMegaQuizBank(), []);
  const megaStats = useMemo(() => getMegaQuizStats(), []);
  const studiedCtx = useMemo(() => extractStudiedContext(state), [state]);

  const hasAutoReview = Boolean(autoStartReviewQuestionId);
  const hasAutoFixation = autoStartFixationCategory !== undefined && autoStartFixationCategory !== null;

  const [view, setView] = useState<'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards'>(
    hasAutoReview || hasAutoFixation ? 'play' : initialSubView
  );

  // Conflict-free customization filters
  const [filters, setFilters] = useState<ChallengeFilterConfig>(() =>
    reconcileChallengeFilters(DEFAULT_CHALLENGE_FILTERS, {
      theme: initialCategory && initialCategory !== 'Todas' ? initialCategory : 'Todos',
    })
  );
  const [showQuizStats, setShowQuizStats] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(true);
  const [sessionTitle, setSessionTitle] = useState('Desafio Bíblico');
  const [sessionBannerNote, setSessionBannerNote] = useState<string | null>(null);
  const [adaptiveMode, setAdaptiveMode] = useState(false);
  const [adaptiveTargetCount, setAdaptiveTargetCount] = useState(8);

  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(() => {
    if (autoStartReviewQuestionId) {
      return buildTargetedReviewQuestions(megaBank, state, { questionId: autoStartReviewQuestionId });
    }
    if (hasAutoFixation) {
      const targeted = buildTargetedReviewQuestions(megaBank, state, {
        category: autoStartFixationCategory || undefined,
      });
      if (targeted.length > 0) return targeted;
      return buildFixationTest(megaBank, state, autoStartFixationCategory || undefined, 5);
    }
    return [];
  });

  const [qIdx, setQIdx] = useState(0);
  const [sourceMode, setSourceMode] = useState<QuizAttempt['source']>(() => {
    if (hasAutoReview) return 'review';
    if (hasAutoFixation) return 'fixation';
    if (initialSubView === 'daily') return 'daily';
    return 'quiz';
  });
  const [remediationPhase, setRemediationPhase] = useState<'explain' | 'answer'>(() =>
    hasAutoReview ? 'explain' : 'answer'
  );
  const [sessionItems, setSessionItems] = useState<QuizSessionItem[]>([]);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [currentDiff, setCurrentDiff] = useState<Difficulty>('Fácil');
  const [diffTrend, setDiffTrend] = useState<'up' | 'down' | 'same'>('same');
  const [feedback, setFeedback] = useState<{ outcome: AnswerOutcome; selected: number | null } | null>(null);
  const [sessionDone, setSessionDone] = useState(false);
  const [presentationSeed, setPresentationSeed] = useState(0);

  // Truth/Myth local filters
  const [tmTestament, setTmTestament] = useState<'ALL' | 'AT' | 'NT'>('ALL');
  const [tmTheme, setTmTheme] = useState<string>('Todos');

  // Flashcards local filters & mastery tracking
  const [fcTestament, setFcTestament] = useState<'ALL' | 'AT' | 'NT'>('ALL');
  const [fcCategory, setFcCategory] = useState<string>('Todas');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [masteredCardIds, setMasteredCardIds] = useState<string[]>([]);
  const [reviewLaterCardIds, setReviewLaterCardIds] = useState<string[]>([]);
  const [cardOrderSeed, setCardOrderSeed] = useState(0);

  const updateFilters = (patch: Partial<ChallengeFilterConfig>) => {
    setFilters((prev) => reconcileChallengeFilters(prev, patch));
  };

  const stats = useMemo(() => summarizeOutcomes(state.attempts), [state.attempts]);
  const pendingReviewQuestions = useMemo(
    () => state.reviews.filter((r) => !r.mastered && r.itemType === 'question'),
    [state.reviews]
  );

  const recentIds = useMemo(() => state.attempts.slice(0, 60).map((a) => a.questionId), [state.attempts]);
  const weakCats = useMemo(() => pendingReviewQuestions.map((r) => r.category), [pendingReviewQuestions]);

  const selectedBookMeta = useMemo(
    () => (filters.bookName !== 'Todos' ? FULL_BIBLE_BOOKS.find((b) => b.name === filters.bookName) ?? null : null),
    [filters.bookName]
  );

  const visibleBooks = useMemo(() => {
    if (filters.testament === 'ALL') return FULL_BIBLE_BOOKS;
    return FULL_BIBLE_BOOKS.filter((b) => b.testament === filters.testament);
  }, [filters.testament]);

  // Live preview of filtered question pool
  const filterPreview = useMemo(() => {
    if (filters.activityType === 'truth_myth') {
      const items = filterTruthOrMythItems(TRUTH_OR_MYTH, {
        testament: filters.testament,
        bookName: filters.bookName,
      });
      return {
        count: items.length,
        fallbackToBookUsed: false,
        emptyReason: items.length === 0 ? 'Nenhum item de Verdadeiro ou Mito encontrado para este livro/filtro.' : undefined,
      };
    }
    if (filters.activityType === 'flashcards') {
      const items = filterFlashcardItems(FLASHCARDS, {
        testament: filters.testament,
        bookName: filters.bookName,
      });
      return {
        count: items.length,
        fallbackToBookUsed: false,
        emptyReason: items.length === 0 ? 'Nenhum flashcard encontrado para este livro/filtro.' : undefined,
      };
    }
    const effectiveFilters: ChallengeFilterConfig =
      filters.activityType === 'review_errors'
        ? { ...filters, studyScope: 'errors_idk' }
        : filters.activityType === 'review_studied'
        ? { ...filters, studyScope: 'studied_only' }
        : filters;

    const res = filterChallengeQuestions(megaBank, effectiveFilters, state);
    return {
      count: res.matches.length,
      fallbackToBookUsed: res.fallbackToBookUsed,
      emptyReason: res.emptyReason,
    };
  }, [filters, megaBank, state]);

  // Truth/Myth filtered items
  const tmThemes = useMemo(
    () => ['Todos', ...Array.from(new Set(TRUTH_OR_MYTH.map((i) => i.theme)))],
    []
  );
  const filteredTruthMyth = useMemo(
    () => filterTruthOrMythItems(TRUTH_OR_MYTH, { testament: tmTestament, theme: tmTheme }),
    [tmTestament, tmTheme]
  );
  const tmStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let idk = 0;
    for (const item of TRUTH_OR_MYTH) {
      const ch = state.truthMythAnswers[item.id];
      if (!ch) continue;
      answered++;
      if (ch === 'idk') idk++;
      else if (ch === item.answer) correct++;
    }
    return { answered, correct, idk };
  }, [state.truthMythAnswers]);

  // Flashcards filtered & optionally shuffled
  const fcCategories = useMemo(
    () => ['Todas', ...Array.from(new Set(FLASHCARDS.map((c) => c.category)))],
    []
  );
  const filteredFlashcards = useMemo(() => {
    const base = filterFlashcardItems(FLASHCARDS, { testament: fcTestament, category: fcCategory });
    if (cardOrderSeed === 0) return base;
    return [...base].sort((a, b) => {
      const ha = Math.sin((a.id.charCodeAt(3) || 7) * 19.3 + cardOrderSeed * 11.7);
      const hb = Math.sin((b.id.charCodeAt(3) || 13) * 19.3 + cardOrderSeed * 11.7);
      return ha - hb;
    });
  }, [fcTestament, fcCategory, cardOrderSeed]);

  useEffect(() => {
    if (cardIdx >= filteredFlashcards.length) {
      setCardIdx(0);
      setCardFlipped(false);
    }
  }, [filteredFlashcards.length, cardIdx]);

  // Launch helpers
  const launchSession = (
    questions: QuizQuestion[],
    opts: {
      source: QuizAttempt['source'];
      title: string;
      note?: string | null;
      adaptive?: boolean;
      targetCount?: number;
    }
  ) => {
    if (questions.length === 0) return;
    setAdaptiveMode(Boolean(opts.adaptive));
    setAdaptiveTargetCount(opts.targetCount ?? questions.length);
    setActiveQuestions(questions);
    setSessionTitle(opts.title);
    setSessionBannerNote(opts.note ?? null);
    setCurrentDiff(questions[0].difficulty);
    setDiffTrend('same');
    setQIdx(0);
    setSessionItems([]);
    setSessionXp(0);
    setSessionStreak(0);
    setSourceMode(opts.source);
    setRemediationPhase(opts.source === 'review' ? 'explain' : 'answer');
    setFeedback(null);
    setSessionDone(false);
    setPresentationSeed((s) => s + 1);
    setView('play');
  };

  const startAutoAdaptiveFromHistory = (limit: number = 8) => {
    const plan = buildAutoAdaptiveSession(megaBank, state, limit, Date.now());
    launchSession(plan.questions, {
      source: 'quiz',
      title: 'Quiz Automático Adaptativo',
      note: plan.summaryText,
      adaptive: false,
      targetCount: plan.questions.length,
    });
  };

  const startProgressiveAdaptive = (
    testament: 'ALL' | 'NT' | 'AT' = filters.testament,
    customBook?: string,
    customCount: number = 8
  ) => {
    const startDiff =
      studiedCtx.totalAnsweredQuestions >= 6
        ? studiedCtx.recommendedDifficulty
        : getStartingDifficulty(state.profile.selfKnowledge, state.profile.readingDuration);
    const firstBatch = pickMegaAdaptiveQuestions({
      testament,
      bookName: customBook && customBook !== 'Todos' ? customBook : undefined,
      limit: 1,
      recentQuestionIds: recentIds,
      weakCategories: weakCats,
      targetDifficulty: startDiff,
    });
    const first = firstBatch[0];
    if (!first) return;
    launchSession([first], {
      source: 'quiz',
      title:
        testament === 'NT'
          ? 'Desafio Adaptativo · Novo Testamento'
          : testament === 'AT'
          ? 'Desafio Adaptativo · Antigo Testamento'
          : 'Desafio Adaptativo Progressivo',
      note: `Começando no nível ${first.difficulty}: cada acerto sobe a dificuldade; erros ou “Não sei” ajustam o ritmo.`,
      adaptive: true,
      targetCount: customCount,
    });
  };

  const startCustomChallenge = () => {
    if (filters.activityType === 'truth_myth') {
      setTmTestament(filters.testament);
      setTmTheme('Todos');
      setView('truth');
      return;
    }
    if (filters.activityType === 'flashcards') {
      setFcTestament(filters.testament);
      setFcCategory('Todas');
      setCardIdx(0);
      setCardFlipped(false);
      setView('flashcards');
      return;
    }
    if (filters.activityType === 'adaptive') {
      startProgressiveAdaptive(
        filters.testament,
        filters.bookName !== 'Todos' ? filters.bookName : undefined,
        filters.questionCount
      );
      return;
    }

    const effectiveFilters: ChallengeFilterConfig =
      filters.activityType === 'review_errors'
        ? { ...filters, studyScope: 'errors_idk' }
        : filters.activityType === 'review_studied'
        ? { ...filters, studyScope: 'studied_only' }
        : filters;

    const selected = selectChallengeSessionQuestions(megaBank, effectiveFilters, state, Date.now());
    if (selected.questions.length === 0) return;

    const scopeLabel =
      effectiveFilters.bookName !== 'Todos'
        ? effectiveFilters.bookScope === 'chapter'
          ? `${effectiveFilters.bookName} ${effectiveFilters.chapterStart}`
          : effectiveFilters.bookScope === 'range'
          ? `${effectiveFilters.bookName} ${effectiveFilters.chapterStart}–${effectiveFilters.chapterEnd}`
          : effectiveFilters.bookName
        : effectiveFilters.theme !== 'Todos'
        ? effectiveFilters.theme
        : effectiveFilters.testament === 'NT'
        ? 'Novo Testamento'
        : effectiveFilters.testament === 'AT'
        ? 'Antigo Testamento'
        : 'Desafio Personalizado';

    const note = selected.fallbackToBookUsed
      ? `Sem questões isoladas suficientes para o trecho exato — incluímos questões de ${effectiveFilters.bookName}.`
      : effectiveFilters.studyScope === 'studied_only'
      ? 'Baseado exclusivamente nos capítulos, livros e lições que você já estudou.'
      : effectiveFilters.studyScope === 'errors_idk'
      ? 'Foco nos seus erros anteriores e marcações “Não sei”.'
      : null;

    launchSession(selected.questions, {
      source: effectiveFilters.studyScope === 'errors_idk' ? 'review' : 'quiz',
      title: `Desafio · ${scopeLabel}`,
      note,
      adaptive: false,
    });
  };

  const startSingleRemediation = (question: QuizQuestion) => {
    launchSession([question], {
      source: 'review',
      title: 'Correção Guiada',
      note: 'Entenda a referência bíblica primeiro e depois confirme seu aprendizado.',
      adaptive: false,
    });
  };

  const handleSelectOption = (question: QuizQuestion, outcome: AnswerOutcome, selected: number | null) => {
    if (feedback) return;
    const effectiveSource: QuizAttempt['source'] = view === 'daily' ? 'daily' : sourceMode;
    setFeedback({ outcome, selected });
    playSoundCue(outcome, state.preferences.soundEffects);
    setSessionItems((prev) => [...prev, { question, outcome }]);
    setSessionXp((prev) => prev + calculateQuizXp(outcome, effectiveSource));
    setSessionStreak((prev) => (outcome === 'correct' ? prev + 1 : 0));
    onRecordAttempt(
      {
        questionId: question.id,
        category: question.category,
        competency: question.competency,
        outcome,
        selectedIndex: selected,
        source: effectiveSource,
      },
      question
    );
  };

  const handleAdvance = () => {
    if (adaptiveMode) {
      if (activeQuestions.length >= adaptiveTargetCount || !feedback) {
        playSoundCue('lesson_complete', state.preferences.soundEffects);
        setSessionDone(true);
        return;
      }
      const order: Difficulty[] = ['Fácil', 'Intermediário', 'Avançado', 'Especialista'];
      const curIdx = order.indexOf(currentDiff);
      const nextDiff: Difficulty =
        feedback.outcome === 'correct'
          ? order[Math.min(3, curIdx + 1)]
          : order[Math.max(0, curIdx - 1)];

      const nextList = pickMegaAdaptiveQuestions({
        testament: selectedBookMeta ? selectedBookMeta.testament : filters.testament,
        bookName: filters.bookName !== 'Todos' ? filters.bookName : undefined,
        limit: 1,
        recentQuestionIds: [...recentIds, ...activeQuestions.map((q) => q.id)],
        weakCategories: weakCats,
        targetDifficulty: nextDiff,
      });
      const next = nextList[0];
      if (!next) {
        setSessionDone(true);
        return;
      }
      setDiffTrend(
        order.indexOf(next.difficulty) > curIdx
          ? 'up'
          : order.indexOf(next.difficulty) < curIdx
          ? 'down'
          : 'same'
      );
      setCurrentDiff(next.difficulty);
      setActiveQuestions((prev) => [...prev, next]);
      setQIdx((prev) => prev + 1);
      setPresentationSeed((s) => s + 1);
      setFeedback(null);
      return;
    }

    if (qIdx + 1 < activeQuestions.length) {
      playSoundCue('step', state.preferences.soundEffects);
      setQIdx((prev) => prev + 1);
      setPresentationSeed((s) => s + 1);
      setFeedback(null);
      if (sourceMode === 'review') setRemediationPhase('explain');
    } else {
      const correctCount = sessionItems.filter((i) => i.outcome === 'correct').length;
      if (sourceMode === 'fixation') {
        onCompleteFixationTest(correctCount, sessionItems.length);
        onClearFixationPreset?.();
      } else if (sourceMode === 'review') {
        onClearReviewQuestionPreset?.();
        onClearFixationPreset?.();
      }
      playSoundCue('lesson_complete', state.preferences.soundEffects);
      setSessionDone(true);
    }
  };

  const todayStr = getTodayDateStr();
  const [dailyQuestion] = useState<QuizQuestion>(() => {
    const pinnedId = state.dailyAssignedQuestionIds?.[todayStr];
    if (pinnedId) {
      const found = megaBank.find((q) => q.id === pinnedId);
      if (found) return found;
    }
    return getDailyAdaptiveQuestion({
      dateStr: todayStr,
      recentQuestionIds: recentIds,
      weakCategories: weakCats,
      preferredDifficulty: getStartingDifficulty(state.profile.selfKnowledge, state.profile.readingDuration),
    });
  });

  useEffect(() => {
    if (dailyQuestion?.id && !state.dailyAssignedQuestionIds?.[todayStr]) {
      onPinDailyQuestion?.(todayStr, dailyQuestion.id);
    }
  }, [dailyQuestion?.id, todayStr, state.dailyAssignedQuestionIds, onPinDailyQuestion]);

  const currentQuestion = view === 'daily' ? dailyQuestion : activeQuestions[qIdx];

  const shuffledPresentation = useMemo(() => {
    if (!currentQuestion) return null;
    return shuffleQuestionOptions(currentQuestion.options, currentQuestion.correctIndex);
  }, [currentQuestion, presentationSeed, view, qIdx]);

  const totalPlayCount = adaptiveMode ? adaptiveTargetCount : Math.max(1, activeQuestions.length);
  const progressPct = Math.min(100, Math.round(((qIdx + (feedback ? 1 : 0)) / totalPlayCount) * 100));

  return (
    <div className="space-y-4">
      {/* Compact Top Header + Sub-nav */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Central de Desafios
          </h1>
          <InfoPopover
            title="Central de Desafios · Personalizável e Adaptativa"
            body={`Mais de ${megaStats.total.toLocaleString('pt-BR')} questões bíblicas, ${TRUTH_OR_MYTH.length} itens de Verdadeiro ou Mito e ${FLASHCARDS.length} flashcards. Combine livro, capítulo, intervalo, tema e dificuldade ou use o Quiz Automático baseado no seu histórico real.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-0.5 p-1 bg-slate-200/70 dark:bg-white/10 rounded-xl overflow-x-auto min-w-0 flex-1 sm:flex-initial">
            {[
              { id: 'hub' as const, label: 'Central' },
              { id: 'review' as const, label: `Revisão (${pendingReviewQuestions.length})` },
              { id: 'truth' as const, label: `V/Mito` },
              { id: 'flashcards' as const, label: 'Cards' },
              { id: 'daily' as const, label: 'Dia' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setView(tab.id);
                  setFeedback(null);
                  setSessionDone(false);
                  if (tab.id === 'daily') setSourceMode('daily');
                }}
                className={`px-2 sm:px-2.5 py-1.5 min-h-[36px] rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  view === tab.id || (view === 'play' && tab.id === 'hub')
                    ? 'bg-white dark:bg-navy-900 shadow-sm text-navy-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowQuizStats((v) => !v)}
            aria-expanded={showQuizStats}
            aria-label="Alternar placar de desempenho"
            title="Ver placar de desempenho"
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-mono tabular-nums cursor-pointer transition-colors ${
              showQuizStats
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-600 dark:text-slate-300'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
            <span>{stats.correct}</span>
            {showQuizStats ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Honest Stats Strip */}
      {showQuizStats && (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 py-3 animate-teolearn-fade">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Corretas</div>
            <div className="text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{stats.correct}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Erradas</div>
            <div className="text-lg font-semibold tabular-nums text-rose-700 dark:text-rose-400">{stats.wrong}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Não sei (separado)</div>
            <div className="text-lg font-semibold tabular-nums text-gold-700 dark:text-gold-300">{stats.idk}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Não sei aprendidos</div>
            <div className="text-lg font-semibold tabular-nums text-sky-700 dark:text-sky-300">
              {(state.learnedIdkQuestionIds ?? []).length}
            </div>
          </div>
        </div>
      )}

      {/* ==================== HUB VIEW ==================== */}
      {view === 'hub' && (
        <div className="space-y-4">
          {/* Primary Compact Hero: Quiz Automático Inteligente */}
          <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 border border-gold-400/20">
            <div className="grid lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-2.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gold-300 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Quiz Automático e Adaptativo
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    Nível atual: {studiedCtx.recommendedDifficulty}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {studiedCtx.totalReadChapters} cap. lidos · {pendingReviewQuestions.length} pend.
                  </span>
                </div>

                <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight">
                  Pratique no seu ritmo com base no seu histórico real
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {studiedCtx.hasAnyStudiedContent
                    ? 'Prioriza erros e “Não sei” pendentes, reforça livros e capítulos que você já estudou e acrescenta novas questões no seu nível.'
                    : 'Você ainda não concluiu capítulos ou questões anteriores — começaremos pelo nível inicial e cada resposta calibrará os próximos desafios.'}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startAutoAdaptiveFromHistory(8)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Iniciar Quiz Automático
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startProgressiveAdaptive('NT', undefined, 8)}
                    className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-gold-300/35 hover:bg-white/10 text-gold-200 text-xs font-semibold cursor-pointer"
                  >
                    Só NT
                  </button>
                  <button
                    type="button"
                    onClick={() => startProgressiveAdaptive('AT', undefined, 8)}
                    className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-white/25 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    Só AT
                  </button>
                  {pendingReviewQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const qs = buildTargetedReviewQuestions(megaBank, state);
                        if (qs.length > 0) {
                          launchSession(qs, {
                            source: 'review',
                            title: 'Revisão de Erros e “Não sei”',
                            note: 'Explicação bíblica antes de responder cada item pendente.',
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-gold-400/50 bg-gold-400/10 hover:bg-gold-400/20 text-gold-200 text-xs font-semibold cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Revisar pendências ({pendingReviewQuestions.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Quick Modes Grid */}
              <div className="lg:col-span-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setView('truth')}
                  className="text-left p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-gold-300 mb-1">
                    <Scale className="w-4 h-4" />
                    <span className="text-[11px] font-mono tabular-nums">{TRUTH_OR_MYTH.length}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">Verdadeiro ou Mito</div>
                  <div className="text-[11px] text-slate-300 truncate">Texto vs. tradição</div>
                </button>

                <button
                  type="button"
                  onClick={() => setView('flashcards')}
                  className="text-left p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-gold-300 mb-1">
                    <Layers className="w-4 h-4" />
                    <span className="text-[11px] font-mono tabular-nums">{FLASHCARDS.length}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">Flashcards</div>
                  <div className="text-[11px] text-slate-300 truncate">Termos e contextos</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateFilters({ activityType: 'review_studied', studyScope: 'studied_only' });
                    setCustomizerOpen(true);
                  }}
                  className="text-left p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-gold-300 mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-[11px] font-mono tabular-nums">{studiedCtx.totalReadChapters}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">Já estudados</div>
                  <div className="text-[11px] text-slate-300 truncate">Seus livros lidos</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('daily');
                    setView('daily');
                  }}
                  className="text-left p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-gold-300 mb-1">
                    <Target className="w-4 h-4" />
                    <span className="text-[11px] font-mono">
                      {state.dailyQuestionDate === todayStr ? 'Feita' : 'Hoje'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white">Pergunta do Dia</div>
                  <div className="text-[11px] text-slate-300 truncate">Desafio diário</div>
                </button>
              </div>
            </div>
          </section>

          {/* Complete Conflict-Free Customizer */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setCustomizerOpen((v) => !v)}
              aria-expanded={customizerOpen}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <SlidersHorizontal className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                <div className="min-w-0">
                  <h2 className="font-editorial text-lg font-semibold leading-tight">
                    Monte seu desafio personalizado
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Combine livro, capítulo, intervalo, testamento, tema, dificuldade e escopo sem conflitos.
                  </p>
                </div>
              </div>
              {customizerOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {customizerOpen && (
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
                {/* Activity Type Selector */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Modalidade
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
                    {(
                      [
                        { id: 'quiz', label: 'Quiz variado' },
                        { id: 'adaptive', label: 'Adaptativo' },
                        { id: 'truth_myth', label: 'Verdade / Mito' },
                        { id: 'flashcards', label: 'Flashcards' },
                        { id: 'review_errors', label: 'Revisar erros' },
                        { id: 'review_studied', label: 'Já estudados' },
                      ] as Array<{ id: ChallengeActivityType; label: string }>
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          updateFilters({
                            activityType: mode.id,
                            studyScope:
                              mode.id === 'review_errors'
                                ? 'errors_idk'
                                : mode.id === 'review_studied'
                                ? 'studied_only'
                                : filters.studyScope === 'errors_idk' || filters.studyScope === 'studied_only'
                                ? 'all'
                                : filters.studyScope,
                          })
                        }
                        className={`px-2.5 py-2 min-h-[40px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          filters.activityType === mode.id
                            ? 'border-navy-900 bg-navy-900 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-white/[0.03] text-slate-700 dark:text-slate-200 hover:border-gold-400/60'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Filter Grid: Testament, Book, Book Scope, Chapters */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="ch-testament" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Testamento
                    </label>
                    <select
                      id="ch-testament"
                      value={filters.testament}
                      onChange={(e) => updateFilters({ testament: e.target.value as 'ALL' | 'NT' | 'AT' })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                    >
                      <option value="ALL">Antigo + Novo Testamento</option>
                      <option value="NT">Novo Testamento ({megaStats.ntCount})</option>
                      <option value="AT">Antigo Testamento ({megaStats.atCount})</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ch-book" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Livro bíblico
                    </label>
                    <select
                      id="ch-book"
                      value={filters.bookName}
                      onChange={(e) => updateFilters({ bookName: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                    >
                      <option value="Todos">Todos os livros</option>
                      {filters.testament !== 'AT' && (
                        <optgroup label="Novo Testamento">
                          {visibleBooks
                            .filter((b) => b.testament === 'NT')
                            .map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name} ({b.chaptersCount} cap.)
                              </option>
                            ))}
                        </optgroup>
                      )}
                      {filters.testament !== 'NT' && (
                        <optgroup label="Antigo Testamento">
                          {visibleBooks
                            .filter((b) => b.testament === 'AT')
                            .map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name} ({b.chaptersCount} cap.)
                              </option>
                            ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ch-scope" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Escopo do livro
                    </label>
                    <select
                      id="ch-scope"
                      disabled={!selectedBookMeta}
                      value={filters.bookScope}
                      onChange={(e) => updateFilters({ bookScope: e.target.value as ChallengeBookScope })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs disabled:opacity-50"
                    >
                      {!selectedBookMeta ? (
                        <option value="all">Escolha um livro primeiro</option>
                      ) : (
                        <>
                          <option value="book">Livro inteiro ({selectedBookMeta.chaptersCount} cap.)</option>
                          <option value="chapter">Capítulo isolado</option>
                          {selectedBookMeta.chaptersCount > 1 && (
                            <option value="range">Intervalo de capítulos</option>
                          )}
                        </>
                      )}
                    </select>
                  </div>

                  {/* Dynamic Chapter / Range Controls */}
                  {selectedBookMeta && filters.bookScope === 'chapter' ? (
                    <div>
                      <label htmlFor="ch-single" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Capítulo
                      </label>
                      <select
                        id="ch-single"
                        value={filters.chapterStart}
                        onChange={(e) => updateFilters({ chapterStart: Number(e.target.value) })}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                      >
                        {Array.from({ length: selectedBookMeta.chaptersCount }, (_, i) => i + 1).map((c) => (
                          <option key={c} value={c}>
                            Capítulo {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : selectedBookMeta && filters.bookScope === 'range' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="ch-start" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                          Do cap.
                        </label>
                        <select
                          id="ch-start"
                          value={filters.chapterStart}
                          onChange={(e) => updateFilters({ chapterStart: Number(e.target.value) })}
                          className="w-full h-10 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                        >
                          {Array.from({ length: selectedBookMeta.chaptersCount }, (_, i) => i + 1).map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="ch-end" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                          Até cap.
                        </label>
                        <select
                          id="ch-end"
                          value={filters.chapterEnd}
                          onChange={(e) => updateFilters({ chapterEnd: Number(e.target.value) })}
                          className="w-full h-10 px-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                        >
                          {Array.from({ length: selectedBookMeta.chaptersCount }, (_, i) => i + 1).map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="ch-theme" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Tema ou assunto
                      </label>
                      <select
                        id="ch-theme"
                        value={filters.theme}
                        onChange={(e) => updateFilters({ theme: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                      >
                        {CHALLENGE_THEME_GROUPS.map((g) => (
                          <option key={g.id} value={g.id}>{g.label}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Secondary Filter Grid: Theme (if book chapter/range active), Difficulty, Count, Study Scope */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {selectedBookMeta && (filters.bookScope === 'chapter' || filters.bookScope === 'range') && (
                    <div>
                      <label htmlFor="ch-theme-2" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Tema ou assunto
                      </label>
                      <select
                        id="ch-theme-2"
                        value={filters.theme}
                        onChange={(e) => updateFilters({ theme: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
                      >
                        {CHALLENGE_THEME_GROUPS.map((g) => (
                          <option key={g.id} value={g.id}>{g.label}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="ch-diff" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Dificuldade
                    </label>
                    <select
                      id="ch-diff"
                      disabled={filters.activityType === 'truth_myth' || filters.activityType === 'flashcards'}
                      value={filters.difficulty}
                      onChange={(e) => updateFilters({ difficulty: e.target.value as 'Todas' | Difficulty })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs disabled:opacity-50"
                    >
                      {(['Todas', 'Fácil', 'Intermediário', 'Avançado', 'Especialista'] as const).map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ch-count" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Quantidade
                    </label>
                    <select
                      id="ch-count"
                      disabled={filters.activityType === 'truth_myth' || filters.activityType === 'flashcards'}
                      value={filters.questionCount}
                      onChange={(e) => updateFilters({ questionCount: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs disabled:opacity-50"
                    >
                      {[5, 8, 10, 12, 15].map((n) => (
                        <option key={n} value={n}>{n} perguntas</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ch-history" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Histórico de estudo
                    </label>
                    <select
                      id="ch-history"
                      disabled={filters.activityType === 'truth_myth' || filters.activityType === 'flashcards'}
                      value={filters.studyScope}
                      onChange={(e) => updateFilters({ studyScope: e.target.value as ChallengeStudyScope })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs disabled:opacity-50"
                    >
                      <option value="all">Todos os conteúdos</option>
                      <option value="not_reviewed">Ainda não respondidos</option>
                      <option value="studied_only">Apenas conteúdos já estudados</option>
                      <option value="errors_idk">Somente erros e “Não sei”</option>
                    </select>
                  </div>
                </div>

                {/* Live Availability & Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="min-w-0 flex-1 text-xs">
                    {filterPreview.count > 0 ? (
                      <div className="space-y-0.5">
                        <span className="font-semibold text-navy-900 dark:text-gold-300 tabular-nums">
                          {filterPreview.count.toLocaleString('pt-BR')}{' '}
                          {filters.activityType === 'flashcards'
                            ? 'flashcard(s)'
                            : filters.activityType === 'truth_myth'
                            ? 'afirmação(ões)'
                            : 'questão(ões)'}{' '}
                          disponível(is) neste filtro
                        </span>
                        {filterPreview.fallbackToBookUsed && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300">
                            Trecho com poucas questões isoladas — o desafio usará o livro completo ({filters.bookName}).
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{filterPreview.emptyReason}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_CHALLENGE_FILTERS)}
                      className="px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                    >
                      Limpar
                    </button>
                    <button
                      type="button"
                      disabled={filterPreview.count === 0}
                      onClick={startCustomChallenge}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Iniciar desafio
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Compact Thematic Shortcuts Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                title: 'Personagens Bíblicos',
                sub: 'Vida, fé e contexto',
                theme: 'Personagens',
              },
              {
                title: 'Geografia e História',
                sub: 'Cidades, rotas e impérios',
                theme: 'Geografia e História',
              },
              {
                title: 'Contexto e Interpretação',
                sub: 'Leitura fiel ao texto',
                theme: 'Contexto e Interpretação',
              },
              {
                title: 'Doutrina e Dons',
                sub: 'Fundamentos e serviço',
                theme: 'Doutrina e Dons',
              },
            ].map((card) => (
              <button
                key={card.theme}
                type="button"
                onClick={() => {
                  const cfg = reconcileChallengeFilters(DEFAULT_CHALLENGE_FILTERS, {
                    theme: card.theme,
                    questionCount: 8,
                  });
                  const picked = selectChallengeSessionQuestions(megaBank, cfg, state, Date.now());
                  if (picked.questions.length > 0) {
                    launchSession(picked.questions, {
                      source: 'quiz',
                      title: `Desafio Temático · ${card.title}`,
                    });
                  }
                }}
                className="text-left p-4 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400/70 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-navy-900 dark:text-white group-hover:text-gold-700 dark:group-hover:text-gold-300">
                    {card.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-gold-500 transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{card.sub}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ==================== PLAY & DAILY VIEW ==================== */}
      {(view === 'play' || view === 'daily') && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
            {sessionDone ? (
              <div className="text-center space-y-4 py-6">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {sourceMode === 'review'
                    ? 'Correção concluída!'
                    : sourceMode === 'fixation'
                    ? 'Fixação concluída!'
                    : 'Sessão concluída!'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Você acertou <strong>{sessionItems.filter((i) => i.outcome === 'correct').length} de {sessionItems.length}</strong>. Confira as recomendações no resumo.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => startAutoAdaptiveFromHistory(8)}
                    className="px-5 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs sm:text-sm cursor-pointer"
                  >
                    Novo Quiz Automático
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSessionDone(false);
                      setView('hub');
                    }}
                    className="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    Voltar para a Central
                  </button>
                </div>
              </div>
            ) : currentQuestion ? (
              <>
                {/* Top session bar + progress */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setView('hub')}
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-gold-300 font-medium cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Sair
                      </button>
                      <span>·</span>
                      <span className="truncate font-medium text-navy-900 dark:text-slate-200">
                        {view === 'daily' ? 'Pergunta do Dia' : sessionTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {sessionStreak >= 2 && (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-gold-300 font-semibold tabular-nums">
                          <Flame className="w-3.5 h-3.5" />
                          {sessionStreak}×
                        </span>
                      )}
                      {view === 'play' && (
                        <span className="font-mono tabular-nums font-semibold text-navy-900 dark:text-white">
                          {qIdx + 1} / {totalPlayCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {view === 'play' && (
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gold-500 dark:bg-gold-400 transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}

                  {sessionBannerNote && qIdx === 0 && !feedback && view === 'play' && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2">
                      {sessionBannerNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{FORMAT_LABELS[currentQuestion.format]}</span>
                    <span>·</span>
                    <span>{currentQuestion.category}</span>
                    <span>·</span>
                    <strong className="text-navy-800 dark:text-gold-300">{currentQuestion.difficulty}</strong>
                    {adaptiveMode && diffTrend === 'up' && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-medium">
                        <TrendingUp className="w-3.5 h-3.5" /> subiu
                      </span>
                    )}
                    {adaptiveMode && diffTrend === 'down' && (
                      <span className="inline-flex items-center gap-0.5 text-gold-700 dark:text-gold-300 font-medium">
                        <TrendingDown className="w-3.5 h-3.5" /> ajustou
                      </span>
                    )}
                  </div>
                </div>

                {view === 'daily' && state.dailyQuestionDate === todayStr && !feedback ? (
                  <div className="space-y-4 animate-teolearn-fade">
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 p-4 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div className="space-y-1 text-xs">
                        <div className="font-semibold text-emerald-900 dark:text-emerald-200">
                          Pergunta do dia já concluída hoje!
                        </div>
                        <p className="text-emerald-800/85 dark:text-emerald-300/90 leading-relaxed">
                          Sua resposta e recompensa de hoje já estão registradas. Amanhã haverá uma nova pergunta adaptativa.
                        </p>
                      </div>
                    </div>
                    <h2 className="font-editorial text-xl font-medium leading-snug">
                      <RichBibleText
                        text={currentQuestion.prompt}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary
                        enableScripture
                        enableEntities
                        enableOriginalWords
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </h2>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                        Resposta correta: {currentQuestion.options[currentQuestion.correctIndex]}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <RichBibleText
                          text={currentQuestion.explanation}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary
                          enableScripture
                          enableEntities
                          enableOriginalWords
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {onBackHome && (
                        <button
                          type="button"
                          onClick={onBackHome}
                          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs cursor-pointer"
                        >
                          Voltar para Início
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startAutoAdaptiveFromHistory(8)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                      >
                        Praticar Quiz Automático
                      </button>
                    </div>
                  </div>
                ) : view === 'play' && sourceMode === 'review' && remediationPhase === 'explain' && !feedback ? (
                  <div className="space-y-4 animate-teolearn-fade">
                    <div className="rounded-xl bg-gold-50/90 dark:bg-gold-500/10 border border-gold-300/70 dark:border-gold-500/30 p-4 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-800 dark:text-gold-300">
                        <Sparkles className="w-4 h-4" />
                        Passo 1 de 2 · Relembre o contexto bíblico
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        Leia a explicação abaixo e depois responda novamente esta questão para consolidar o aprendizado.
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                        Referência:{' '}
                        <RichBibleText
                          text={currentQuestion.reference}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={false}
                          enableScripture
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                        <strong>Explicação:</strong>{' '}
                        <RichBibleText
                          text={currentQuestion.explanation}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary
                          enableScripture
                          enableEntities
                          enableOriginalWords
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <strong>Contexto:</strong>{' '}
                        <RichBibleText
                          text={currentQuestion.contextualization}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary
                          enableScripture
                          enableEntities
                          enableOriginalWords
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {(() => {
                        const parsed = parseBibleReference(currentQuestion.reference);
                        return parsed && onOpenBibleChapter ? (
                          <button
                            type="button"
                            onClick={() => onOpenBibleChapter(`${parsed.bookId}-${parsed.chapter}`)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            Abrir capítulo na Bíblia
                          </button>
                        ) : (
                          <span />
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => {
                          playSoundCue('step', state.preferences.soundEffects);
                          setRemediationPhase('answer');
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs sm:text-sm cursor-pointer"
                      >
                        Entendi · Responder agora
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="font-editorial text-lg sm:text-2xl font-medium leading-snug animate-teolearn-fade">
                      <RichBibleText
                        text={currentQuestion.prompt}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary
                        enableScripture
                        enableEntities
                        enableOriginalWords
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </h2>

                    <div className="space-y-2.5">
                      {(shuffledPresentation?.options ?? []).map((item, displayIdx) => {
                        const selected = feedback?.selected === item.originalIndex;
                        const correct = item.isCorrect;
                        let cls =
                          'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 hover:border-gold-400/60';
                        if (feedback) {
                          if (correct)
                            cls =
                              'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 animate-pop-in';
                          else if (selected && !correct)
                            cls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                          else cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                        }
                        return (
                          <div
                            key={`${currentQuestion.id}-opt-${item.originalIndex}`}
                            role="button"
                            tabIndex={feedback ? -1 : 0}
                            aria-disabled={Boolean(feedback)}
                            onClick={() => {
                              if (!feedback) {
                                handleSelectOption(
                                  currentQuestion,
                                  item.isCorrect ? 'correct' : 'wrong',
                                  item.originalIndex
                                );
                              }
                            }}
                            onKeyDown={(e) => {
                              if (!feedback && (e.key === 'Enter' || e.key === ' ')) {
                                e.preventDefault();
                                handleSelectOption(
                                  currentQuestion,
                                  item.isCorrect ? 'correct' : 'wrong',
                                  item.originalIndex
                                );
                              }
                            }}
                            className={`w-full text-left px-3.5 py-3 rounded-xl border text-sm min-h-[48px] flex items-center gap-3 transition-all duration-200 ${
                              feedback ? 'cursor-default' : 'cursor-pointer'
                            } ${cls}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                              {OPTION_LETTERS[displayIdx] ?? displayIdx + 1}
                            </span>
                            <span className="flex-1 min-w-0 leading-snug">
                              <RichBibleText
                                text={item.text}
                                translation={state.preferences.defaultTranslation}
                                enableGlossary
                                enableScripture
                                enableEntities
                                enableOriginalWords
                                onOpenBibleChapter={onOpenBibleChapter}
                              />
                            </span>
                            {feedback && correct && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {feedback && selected && !correct && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </div>
                        );
                      })}

                      {/* Mandatory "NÃO SEI" option separated from wrong answers */}
                      <button
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => handleSelectOption(currentQuestion, 'idk', null)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium min-h-[48px] flex items-center gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${
                          feedback?.outcome === 'idk'
                            ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15 text-gold-900 dark:text-gold-200'
                            : 'border-dashed border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <HelpCircle className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                        <span>NÃO SEI</span>
                        <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                          Não conta como erro
                        </span>
                      </button>
                    </div>

                    {feedback && (
                      <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 space-y-2.5 animate-teolearn-fade">
                        <div className="text-sm font-semibold">
                          {feedback.outcome === 'correct' && (
                            <span className="text-emerald-700 dark:text-emerald-400">Acertou — resposta fundamentada</span>
                          )}
                          {feedback.outcome === 'wrong' && (
                            <span className="text-rose-700 dark:text-rose-400">Resposta incorreta — revisão agendada</span>
                          )}
                          {feedback.outcome === 'idk' && (
                            <span className="text-gold-700 dark:text-gold-300">Registrado como “Não sei” — revisão agendada</span>
                          )}
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            {' · '}
                            <RichBibleText
                              text={currentQuestion.reference}
                              translation={state.preferences.defaultTranslation}
                              enableGlossary={false}
                              enableScripture
                              onOpenBibleChapter={onOpenBibleChapter}
                            />
                          </span>
                        </div>
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                          <strong>Explicação:</strong>{' '}
                          <RichBibleText
                            text={currentQuestion.explanation}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary
                            enableScripture
                            enableEntities
                            enableOriginalWords
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          <strong>Contexto:</strong>{' '}
                          <RichBibleText
                            text={currentQuestion.contextualization}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary
                            enableScripture
                            enableEntities
                            enableOriginalWords
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <div className="flex flex-wrap items-center gap-3">
                            {(() => {
                              const parsed = parseBibleReference(currentQuestion.reference);
                              return parsed && onOpenBibleChapter ? (
                                <button
                                  type="button"
                                  onClick={() => onOpenBibleChapter(`${parsed.bookId}-${parsed.chapter}`)}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                  Ler passagem
                                </button>
                              ) : null;
                            })()}
                            {currentQuestion.relatedUnitId && (
                              <button
                                type="button"
                                onClick={() => onOpenModule('escola', currentQuestion.relatedUnitId)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
                              >
                                <GraduationCap className="w-4 h-4" />
                                Aula recomendada
                              </button>
                            )}
                          </div>

                          {view === 'play' ? (
                            <button
                              type="button"
                              onClick={handleAdvance}
                              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer"
                            >
                              {(adaptiveMode ? activeQuestions.length < adaptiveTargetCount : qIdx + 1 < activeQuestions.length)
                                ? 'Próxima questão'
                                : 'Ver resultado'}
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : view === 'daily' && onBackHome ? (
                            <button
                              type="button"
                              onClick={onBackHome}
                              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer"
                            >
                              Voltar para Início
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ==================== REVIEW VIEW ==================== */}
      {view === 'review' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold">Revisão de Erros e “Não sei”</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Cada questão pendente traz a explicação bíblica antes da nova tentativa.
              </p>
            </div>
            {pendingReviewQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const qs = buildTargetedReviewQuestions(megaBank, state);
                  if (qs.length > 0) {
                    launchSession(qs, {
                      source: 'review',
                      title: 'Revisão Guiada de Pendências',
                    });
                  }
                }}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Corrigir todas ({pendingReviewQuestions.length}) →
              </button>
            )}
          </div>

          {pendingReviewQuestions.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Nenhuma questão pendente de revisão no momento.
              </p>
              <button
                type="button"
                onClick={() => startAutoAdaptiveFromHistory(8)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Fazer Quiz Automático
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              {pendingReviewQuestions.map((r) => (
                <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span
                        className={
                          r.reason === 'idk'
                            ? 'text-gold-700 dark:text-gold-300 font-semibold'
                            : 'text-rose-700 dark:text-rose-400 font-semibold'
                        }
                      >
                        {r.reason === 'idk' ? 'Não sei' : 'Erro para reforço'}
                      </span>
                      {' · '}{r.category}{' · '}Domínio: {r.consecutiveCorrect}/2
                    </div>
                    <div className="text-sm font-medium leading-snug">{r.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const q = megaBank.find((item) => item.id === r.refId);
                      if (q) startSingleRemediation(q);
                    }}
                    className="px-3.5 py-2 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Corrigir →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TRUTH OR MYTH VIEW ==================== */}
      {view === 'truth' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-editorial text-lg sm:text-xl font-semibold">
                Verdadeiro ou Mito ({filteredTruthMyth.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Separe fatos bíblicos verificáveis de tradições populares · {tmStats.answered}/{TRUTH_OR_MYTH.length} respondidos ({tmStats.correct} acertos · {tmStats.idk} “Não sei”)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filtrar Verdadeiro ou Mito por Testamento"
                value={tmTestament}
                onChange={(e) => setTmTestament(e.target.value as 'ALL' | 'AT' | 'NT')}
                className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                <option value="ALL">AT + NT</option>
                <option value="AT">Antigo Testamento</option>
                <option value="NT">Novo Testamento</option>
              </select>
              <select
                aria-label="Filtrar Verdadeiro ou Mito por Tema"
                value={tmTheme}
                onChange={(e) => setTmTheme(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                {tmThemes.map((t) => (
                  <option key={t} value={t}>{t === 'Todos' ? 'Todos os temas' : t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3.5">
            {filteredTruthMyth.map((item) => {
              const chosen = state.truthMythAnswers[item.id];
              const isCorrect = chosen && chosen !== 'idk' && chosen === item.answer;
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-gold-700 dark:text-gold-300">{item.classification}</span>
                      <span>{item.theme}</span>
                    </div>
                    <h3 className="font-editorial text-base sm:text-lg font-medium leading-snug">
                      <RichBibleText
                        text={item.statement}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary
                        enableScripture
                        enableEntities
                        enableOriginalWords
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </h3>
                  </div>

                  {!chosen ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onAnswerTruthMyth(item.id, 'verdade')}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 cursor-pointer"
                      >
                        Verdade
                      </button>
                      <button
                        type="button"
                        onClick={() => onAnswerTruthMyth(item.id, 'mito')}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        Mito
                      </button>
                      <button
                        type="button"
                        onClick={() => onAnswerTruthMyth(item.id, 'idk')}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Não sei
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        chosen === 'idk'
                          ? 'bg-gold-50/70 dark:bg-gold-500/10 border-gold-200 dark:border-gold-500/30'
                          : isCorrect
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
                          : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70'
                      }`}
                    >
                      <div className="font-semibold flex flex-wrap items-center justify-between gap-1">
                        <span>
                          {chosen === 'idk'
                            ? 'Marcado como “Não sei” · '
                            : isCorrect
                            ? 'Acertou · '
                            : 'Atenção · '}
                          Resposta: {item.answer === 'verdade' ? 'Verdade' : 'Mito'}
                        </span>
                        <span className="font-mono text-[11px] font-normal">
                          <RichBibleText
                            text={item.reference}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary={false}
                            enableScripture={state.preferences.scripturePopovers}
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={item.explanation}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={state.preferences.glossaryPopovers}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== FLASHCARDS VIEW ==================== */}
      {view === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-lg font-semibold">
                Flashcards Bíblicos ({filteredFlashcards.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dominados nesta sessão: {masteredCardIds.length} · Para revisar: {reviewLaterCardIds.length}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filtrar Flashcards por Testamento"
                value={fcTestament}
                onChange={(e) => {
                  setFcTestament(e.target.value as 'ALL' | 'AT' | 'NT');
                  setCardIdx(0);
                  setCardFlipped(false);
                }}
                className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                <option value="ALL">AT + NT</option>
                <option value="AT">Antigo Testamento</option>
                <option value="NT">Novo Testamento</option>
              </select>
              <select
                aria-label="Filtrar Flashcards por Categoria"
                value={fcCategory}
                onChange={(e) => {
                  setFcCategory(e.target.value);
                  setCardIdx(0);
                  setCardFlipped(false);
                }}
                className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs"
              >
                {fcCategories.map((c) => (
                  <option key={c} value={c}>{c === 'Todas' ? 'Todas as categorias' : c}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setCardOrderSeed((s) => s + 1);
                  setCardIdx(0);
                  setCardFlipped(false);
                }}
                title="Embaralhar baralho"
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Embaralhar
              </button>
            </div>
          </div>

          {filteredFlashcards.length > 0 && filteredFlashcards[cardIdx] ? (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>
                  Cartão {cardIdx + 1} de {filteredFlashcards.length} · <strong>{filteredFlashcards[cardIdx].category}</strong>
                </span>
                <span className="font-mono text-[11px]">{filteredFlashcards[cardIdx].testament}</span>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((f) => !f)}
                className={`w-full min-h-[250px] p-6 sm:p-8 rounded-2xl border transition-all flex flex-col items-center justify-center text-center space-y-3 cursor-pointer ${
                  cardFlipped
                    ? 'bg-[#0C1829] text-white border-gold-400/50'
                    : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                }`}
              >
                <span className={`text-xs font-medium ${cardFlipped ? 'text-gold-300' : 'text-gold-700 dark:text-gold-300'}`}>
                  {cardFlipped ? 'Explicação e referência bíblica' : 'Toque para virar o cartão'}
                </span>
                <div className={`font-editorial leading-snug ${cardFlipped ? 'text-base sm:text-lg font-normal text-slate-100' : 'text-2xl sm:text-3xl font-semibold'}`}>
                  {cardFlipped ? filteredFlashcards[cardIdx].back : filteredFlashcards[cardIdx].front}
                </div>
                {cardFlipped && (
                  <div
                    className="font-mono text-xs text-gold-300 pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <RichBibleText
                      text={filteredFlashcards[cardIdx].reference}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={false}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </div>
                )}
              </button>

              {cardFlipped && (
                <div className="grid grid-cols-2 gap-2.5 animate-teolearn-fade">
                  <button
                    type="button"
                    onClick={() => {
                      const id = filteredFlashcards[cardIdx].id;
                      setReviewLaterCardIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
                      setMasteredCardIds((prev) => prev.filter((x) => x !== id));
                      setCardIdx((i) => (i + 1) % filteredFlashcards.length);
                      setCardFlipped(false);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-gold-400/60 text-gold-800 dark:text-gold-300 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold cursor-pointer"
                  >
                    Revisar depois
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = filteredFlashcards[cardIdx].id;
                      setMasteredCardIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
                      setReviewLaterCardIds((prev) => prev.filter((x) => x !== id));
                      setCardIdx((i) => (i + 1) % filteredFlashcards.length);
                      setCardFlipped(false);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    Dominei este cartão ✓
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i - 1 + filteredFlashcards.length) % filteredFlashcards.length);
                    setCardFlipped(false);
                  }}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => setCardFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-medium text-navy-700 dark:text-gold-300 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Virar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % filteredFlashcards.length);
                    setCardFlipped(false);
                  }}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                >
                  Próximo →
                </button>
              </div>
            </>
          ) : (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
              Nenhum flashcard corresponde a este filtro.
            </div>
          )}
        </div>
      )}

      <QuizResultModal
        open={sessionDone && view === 'play'}
        title={sessionTitle}
        items={sessionItems}
        xpEarned={sessionXp}
        translation={state.preferences.defaultTranslation}
        enableGlossary={state.preferences.glossaryPopovers}
        enableScripture={state.preferences.scripturePopovers}
        onOpenBibleChapter={onOpenBibleChapter}
        onClose={() => setSessionDone(false)}
        onNewQuiz={() => startAutoAdaptiveFromHistory(8)}
        onReviewErrors={() => {
          setSessionDone(false);
          setView('hub');
        }}
        onGoWeakPoints={() => {
          setSessionDone(false);
          onOpenModule('revisao');
        }}
      />
    </div>
  );
};
