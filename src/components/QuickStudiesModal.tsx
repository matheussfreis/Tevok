import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildQuickStudyFiveSteps,
  getNextPendingQuickStudy,
  getQuickStudiesByTestament,
  getQuickStudyProgress,
  QUICK_STUDY_STEP_LABELS,
  QUICK_STUDY_TOTAL_STEPS,
  type QuickStudyItem,
  type QuickStudyTestament,
} from '../data/quickStudies';
import type { SavedContentItem, TranslationId } from '../types/teolearn';
import {
  clearLessonResumeStep,
  getLessonResumeStep,
  saveLessonResumeStep,
} from '../utils/lessonResume';
import type { SaveContentInput } from '../utils/savedItems';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

interface QuickStudiesModalProps {
  testament: QuickStudyTestament;
  completedMissionIds: readonly string[];
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  savedItems?: readonly SavedContentItem[];
  resumeScopeKey?: string;
  initialQuickStudyId?: string | null;
  onCompleteQuickStudy: (study: QuickStudyItem) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
  onClose: () => void;
}

/**
 * Clean, distraction-free 5-step Quick Studies player shared identically between
 * Escola Bíblica AT (50 estudos rápidos) and Escola Bíblica NT (50 estudos rápidos).
 *
 * Strictly presents ONE pedagogical step at a time:
 *   1. Introdução
 *   2. Explicação
 *   3. Texto de referência central
 *   4. Conexão bíblica
 *   5. Reflexão e conclusão
 *   + Confirmation screen with XP credited, testament progress & next study action.
 */
export const QuickStudiesModal: React.FC<QuickStudiesModalProps> = ({
  testament,
  completedMissionIds,
  translation,
  glossaryPopovers,
  scripturePopovers,
  savedItems = [],
  resumeScopeKey,
  initialQuickStudyId,
  onCompleteQuickStudy,
  onToggleSaveContent,
  onOpenBibleChapter,
  onClose,
}) => {
  const studies = useMemo(() => getQuickStudiesByTestament(testament), [testament]);
  const doneSet = useMemo(() => new Set(completedMissionIds ?? []), [completedMissionIds]);
  const progress = useMemo(
    () => getQuickStudyProgress(testament, completedMissionIds),
    [testament, completedMissionIds],
  );

  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    if (initialQuickStudyId) {
      const targetIdx = studies.findIndex((s) => s.id === initialQuickStudyId);
      if (targetIdx >= 0) return targetIdx;
    }
    const nextPending = getNextPendingQuickStudy(testament, completedMissionIds);
    const idx = studies.findIndex((s) => s.id === nextPending.id);
    return idx >= 0 ? idx : 0;
  });

  const active = studies[currentIdx] ?? studies[0];

  const [stepIdx, setStepIdx] = useState<number>(() => {
    if (!active) return 0;
    const saved = getLessonResumeStep(resumeScopeKey, `qs:${active.id}`);
    return Math.min(QUICK_STUDY_TOTAL_STEPS - 1, Math.max(0, saved));
  });
  const [showCompletionScreen, setShowCompletionScreen] = useState<boolean>(false);
  const [creditedXpOnComplete, setCreditedXpOnComplete] = useState<number>(0);

  // Sync resumed step when switching between Quick Studies
  useEffect(() => {
    if (!active) return;
    const resumed = getLessonResumeStep(resumeScopeKey, `qs:${active.id}`);
    setStepIdx(Math.min(QUICK_STUDY_TOTAL_STEPS - 1, Math.max(0, resumed)));
    setShowCompletionScreen(false);
    setCreditedXpOnComplete(0);
  }, [active?.id, resumeScopeKey]);

  // Persist current step for seamless resumption if student pauses midway
  useEffect(() => {
    if (!active || showCompletionScreen) return;
    saveLessonResumeStep(resumeScopeKey, `qs:${active.id}`, stepIdx);
  }, [active, stepIdx, showCompletionScreen, resumeScopeKey]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && !showCompletionScreen) {
        setStepIdx((s) => Math.min(QUICK_STUDY_TOTAL_STEPS - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && !showCompletionScreen) {
        setStepIdx((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, showCompletionScreen]);

  const fiveSteps = useMemo(() => (active ? buildQuickStudyFiveSteps(active) : null), [active]);

  if (!active || !fiveSteps) return null;

  const isCompleted = doneSet.has(active.id);
  const testamentLabel = testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';
  const nextPending = getNextPendingQuickStudy(testament, completedMissionIds);
  const nextPendingIdx = studies.findIndex((s) => s.id === nextPending.id);
  const showJumpToPending = progress.pending > 0 && isCompleted && nextPendingIdx !== currentIdx;
  const isSaved = savedItems.some((item) => item.category === 'estudo' && item.sourceId === active.id);
  const isLastStep = stepIdx >= QUICK_STUDY_TOTAL_STEPS - 1;
  const currentStepLabel = QUICK_STUDY_STEP_LABELS[stepIdx] ?? QUICK_STUDY_STEP_LABELS[0];

  const handleComplete = () => {
    const xpGain = isCompleted ? 0 : Math.min(active.xpReward, 12);
    if (!isCompleted) {
      onCompleteQuickStudy(active);
    }
    clearLessonResumeStep(resumeScopeKey, `qs:${active.id}`);
    setCreditedXpOnComplete(xpGain);
    setShowCompletionScreen(true);
  };

  const handleToggleSave = () => {
    if (!onToggleSaveContent) return;
    onToggleSaveContent({
      category: 'estudo',
      sourceId: active.id,
      title: `Estudo Rápido ${active.testament} #${active.number}: ${active.title}`,
      subtitle: `${active.category} · ${active.bookName}`,
      reference: active.keyRef,
      excerpt: active.brief,
      moduleId: active.testament === 'AT' ? 'escola_at' : 'escola_nt',
      targetId: active.id,
      chapterId: active.chapterId,
    });
  };

  const goToStudyIndex = (idx: number) => {
    setShowCompletionScreen(false);
    setCurrentIdx(Math.max(0, Math.min(studies.length - 1, idx)));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Estudos rápidos do ${testamentLabel}`}
      data-testid="quick-studies-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-xs p-2.5 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-10 bg-[#0C1829] text-white px-4 sm:px-5 py-3.5 border-b border-white/10 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-gold-300 tracking-wide">
                Estudo Rápido #{active.number}/{studies.length} · {testamentLabel}
              </div>
              <h2 className="font-editorial text-base sm:text-lg font-semibold leading-snug line-clamp-2">
                {active.title}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {onToggleSaveContent && (
                <button
                  type="button"
                  onClick={handleToggleSave}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? 'Remover dos salvos' : 'Salvar estudo rápido'}
                  title={isSaved ? 'Salvo em Meus Salvos' : 'Salvar estudo rápido'}
                  data-testid="quick-study-save-btn"
                  className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-gold-400/20 text-gold-300 border border-gold-400/40'
                      : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              )}
              <ShareStudyButton
                variant="icon"
                label="Compartilhar estudo rápido"
                className="!w-9 !h-9 bg-white/10 hover:bg-white/15 text-amber-200 hover:text-amber-100"
                input={{
                  origin: 'estudos',
                  moduleLabel: 'Estudos Rápidos',
                  kicker: `${testamentLabel} · ${active.category}`,
                  title: active.title,
                  quote: fiveSteps.intro.summary,
                  reference: active.keyRef,
                  reflection: fiveSteps.reflection.synthesis,
                  reflectionLabel: 'Resumo do estudo',
                  extraText: fiveSteps.reflection.practicalApplication,
                  extraLabel: 'Aplicação prática',
                }}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar estudos rápidos"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 5-step progress indicator */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span data-testid="quick-study-step-indicator" className="font-medium text-gold-200">
                {showCompletionScreen
                  ? 'Concluído · 5 de 5 etapas'
                  : `Etapa ${stepIdx + 1} de ${QUICK_STUDY_TOTAL_STEPS} · ${currentStepLabel}`}
              </span>
              <span className="font-mono tabular-nums text-[10px]">
                {progress.completed}/{progress.total} no {testament}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {QUICK_STUDY_STEP_LABELS.map((label, idx) => {
                const activeBar = showCompletionScreen || idx <= stepIdx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setShowCompletionScreen(false);
                      setStepIdx(idx);
                    }}
                    title={`Ir para etapa ${idx + 1}: ${label}`}
                    aria-label={`Etapa ${idx + 1}: ${label}`}
                    className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                      activeBar ? 'bg-gold-400' : 'bg-white/20 hover:bg-white/35'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </header>

        {/* Study Switcher Bar (compact, calm) */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToStudyIndex(currentIdx - 1)}
              disabled={currentIdx === 0}
              aria-label="Estudo rápido anterior"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-[11px] font-semibold disabled:opacity-40 hover:border-gold-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Estudo anterior
            </button>
            <button
              type="button"
              onClick={() => goToStudyIndex(currentIdx + 1)}
              disabled={currentIdx >= studies.length - 1}
              aria-label="Próximo estudo rápido"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-[11px] font-semibold disabled:opacity-40 hover:border-gold-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              Próximo estudo
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span
              data-testid="quick-study-status"
              className={`inline-flex items-center gap-1 font-semibold ${
                isCompleted
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                </>
              ) : (
                `${active.bookName} · ${active.estimatedMin} min`
              )}
            </span>
            {showJumpToPending && (
              <button
                type="button"
                onClick={() => goToStudyIndex(nextPendingIdx)}
                className="font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Pendente #{nextPending.number} →
              </button>
            )}
          </div>
        </div>

        {/* Focused ONE-STEP-AT-A-TIME Content Area */}
        <article className="p-5 sm:p-6 min-h-[260px] flex-1 flex flex-col justify-between gap-5">
          {showCompletionScreen ? (
            <div
              data-testid="quick-study-completion-screen"
              className="my-auto py-4 text-center space-y-4 animate-teolearn-fade"
            >
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-300/70 dark:border-emerald-700/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white">
                  Estudo rápido concluído!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {creditedXpOnComplete > 0
                    ? `+${creditedXpOnComplete} XP adicionados ao seu perfil. Progresso no ${testamentLabel}: ${progress.completed}/${progress.total} (${progress.percent}%).`
                    : `Estudo revisado com sucesso. Progresso no ${testamentLabel}: ${progress.completed}/${progress.total} (${progress.percent}%).`}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {currentIdx < studies.length - 1 && (
                  <button
                    type="button"
                    data-testid="quick-study-next-after-complete"
                    onClick={() => goToStudyIndex(currentIdx + 1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Próximo estudo rápido
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowCompletionScreen(false);
                    setStepIdx(0);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  Rever etapas
                </button>
                <ShareStudyButton
                  variant="outline"
                  label="Compartilhar"
                  input={{
                    origin: 'estudos',
                    moduleLabel: 'Estudos Rápidos',
                    kicker: `${testamentLabel} · ${active.category}`,
                    title: active.title,
                    quote: fiveSteps.intro.summary,
                    reference: active.keyRef,
                    reflection: fiveSteps.reflection.synthesis,
                    reflectionLabel: 'Resumo do estudo',
                    extraText: fiveSteps.reflection.practicalApplication,
                    extraLabel: 'Aplicação prática',
                  }}
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#0C1829] dark:bg-white/10 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  Voltar à escola
                </button>
              </div>
            </div>
          ) : (
            <div data-testid={`quick-study-step-${stepIdx + 1}`} className="space-y-4 animate-teolearn-fade">
              {/* Step 1: Introdução */}
              {stepIdx === 0 && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    1. {fiveSteps.intro.heading} · {active.category}
                  </div>
                  <p className="font-editorial text-lg sm:text-xl text-navy-950 dark:text-white leading-relaxed">
                    {fiveSteps.intro.summary}
                  </p>
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                    <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                      O que você vai aprender neste estudo
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichBibleText
                        text={fiveSteps.intro.learningObjective}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                </div>
              )}

              {/* Step 2: Explicação */}
              {stepIdx === 1 && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    2. {fiveSteps.explanation.heading}
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                    <RichBibleText
                      text={fiveSteps.explanation.body}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                  <div className="rounded-xl bg-navy-50/70 dark:bg-white/[0.03] border border-navy-200/60 dark:border-slate-800 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {fiveSteps.explanation.keyInsight}
                  </div>
                </div>
              )}

              {/* Step 3: Texto de referência central */}
              {stepIdx === 2 && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    3. {fiveSteps.centralReference.heading}
                  </div>
                  <div className="rounded-xl bg-[#0C1829] text-white p-4 sm:p-5 space-y-3 border border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm sm:text-base font-editorial font-semibold text-gold-300">
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <RichBibleText
                          text={fiveSteps.centralReference.reference}
                          translation={translation}
                          enableGlossary={false}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </span>
                      {onOpenBibleChapter && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenBibleChapter(fiveSteps.centralReference.chapterId);
                          }}
                          className="text-xs font-semibold text-gold-300 hover:underline cursor-pointer"
                        >
                          Abrir capítulo na Bíblia →
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Toque na referência acima para consultar o texto bíblico imediatamente sem perder o andamento deste estudo.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                    <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                      Contexto da passagem
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichBibleText
                        text={fiveSteps.centralReference.contextNote}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                </div>
              )}

              {/* Step 4: Conexão bíblica */}
              {stepIdx === 3 && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                    <Compass className="w-4 h-4" />
                    4. {fiveSteps.biblicalConnection.heading}
                  </div>
                  <div className="rounded-xl border border-gold-300/50 bg-gold-50/70 dark:bg-gold-500/10 p-4 sm:p-5 space-y-2.5">
                    <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                      <RichBibleText
                        text={fiveSteps.biblicalConnection.connectionText}
                        translation={translation}
                        enableGlossary={glossaryPopovers}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-gold-300/30">
                      {fiveSteps.biblicalConnection.bridgeHighlight}
                    </p>
                  </div>
                </div>
              )}

              {/* Step 5: Reflexão e conclusão */}
              {stepIdx === 4 && (
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    5. {fiveSteps.reflection.heading}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichBibleText
                      text={fiveSteps.reflection.synthesis}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 p-4 space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      Aplicação prática
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {fiveSteps.reflection.practicalApplication}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1">
                    <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                      Pergunta para meditar
                    </div>
                    <p className="font-editorial text-sm sm:text-base text-navy-950 dark:text-white leading-relaxed">
                      {fiveSteps.reflection.reflectionQuestion}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </article>

        {/* Bottom Step Navigation Footer */}
        {!showCompletionScreen && (
          <footer className="px-4 sm:px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/50 dark:bg-white/[0.02]">
            {stepIdx > 0 ? (
              <button
                type="button"
                data-testid="quick-study-prev-step"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Etapa anterior
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
              >
                Voltar à escola
              </button>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {!isLastStep ? (
                <button
                  type="button"
                  data-testid="quick-study-next-step"
                  onClick={() => setStepIdx((s) => Math.min(QUICK_STUDY_TOTAL_STEPS - 1, s + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0C1829] dark:bg-gold-400 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity"
                >
                  Próxima etapa ({stepIdx + 2}/{QUICK_STUDY_TOTAL_STEPS})
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="complete-quick-study-btn"
                  onClick={handleComplete}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C1829] dark:bg-gold-400 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted
                    ? 'Finalizar revisão'
                    : `Concluir estudo rápido (+${Math.min(active.xpReward, 12)} XP)`}
                </button>
              )}
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};
