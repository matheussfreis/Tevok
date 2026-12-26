import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NTLesson } from '../data/ntCurriculumData';
import { ALL_TRANSLATIONS, loadBibleTranslation } from '../engine/bibleLibrary';
import { parseBibleReference, resolveVerseSnippet } from '../engine/scriptureParser';
import { playSoundCue } from '../engine/soundEffects';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import { AnswerOutcome, TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';

type StepKind = 'intro' | 'verse' | 'idea' | 'context' | 'quiz' | 'apply' | 'done';

interface StepLessonPlayerProps {
  lesson: NTLesson;
  mode: 'micro' | 'completa';
  initialStepIdx?: number;
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  soundEffects: boolean;
  nextLessonTitle?: string;
  onToggleSound: () => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenBibleChapterFromLesson?: (chapterId: string, lessonId: string, stepIdx: number) => void;
  onComplete: (lesson: NTLesson, quizOutcome: AnswerOutcome) => void;
  onNextLesson?: () => void;
  onClose: () => void;
}

export const StepLessonPlayer: React.FC<StepLessonPlayerProps> = ({
  lesson,
  mode,
  initialStepIdx,
  translation,
  glossaryPopovers,
  scripturePopovers,
  soundEffects,
  nextLessonTitle,
  onToggleSound,
  onOpenBibleChapter,
  onOpenBibleChapterFromLesson,
  onComplete,
  onNextLesson,
  onClose,
}) => {
  const steps: StepKind[] = useMemo(() => {
    if (mode === 'micro') {
      return ['verse', 'idea', 'quiz', 'apply', 'done'];
    }
    return ['intro', 'verse', 'idea', 'context', 'quiz', 'apply', 'done'];
  }, [mode]);

  const [stepIdx, setStepIdx] = useState(initialStepIdx ?? 0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [quizOutcome, setQuizOutcome] = useState<AnswerOutcome | null>(null);
  const [verseText, setVerseText] = useState<string>('');
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [savedCompletion, setSavedCompletion] = useState(false);

  const currentStep = steps[stepIdx] ?? steps[0];
  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);
  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];

  const shuffledQuickQuiz = useMemo(
    () => shuffleQuestionOptions(lesson.quickQuiz.options, lesson.quickQuiz.correctIndex),
    [lesson.id, mode]
  );

  // Lock body scroll while full-screen player is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Reset or restore step when lesson/mode/initialStepIdx changes
  useEffect(() => {
    const clamped =
      typeof initialStepIdx === 'number'
        ? Math.min(Math.max(0, initialStepIdx), steps.length - 1)
        : 0;
    setStepIdx(clamped);
    setSelectedIdx(null);
    setQuizOutcome(null);
    setSavedCompletion(false);
  }, [lesson.id, mode, initialStepIdx, steps.length]);

  // Load key verse directly in user's preferred translation
  useEffect(() => {
    let alive = true;
    const parsed = parseBibleReference(lesson.keyRef);
    if (!parsed) {
      setVerseText('');
      return;
    }
    setLoadingVerse(true);
    loadBibleTranslation(translation)
      .then((data) => {
        if (!alive) return;
        const snippet = resolveVerseSnippet(data, parsed, 3);
        if (snippet) {
          setVerseText(snippet.verses.map((v) => `${v.number} ${v.text}`).join(' '));
        } else {
          setVerseText('');
        }
      })
      .catch(() => {
        if (alive) setVerseText('');
      })
      .finally(() => {
        if (alive) setLoadingVerse(false);
      });
    return () => {
      alive = false;
    };
  }, [lesson.keyRef, translation]);

  const handleAnswer = (outcome: AnswerOutcome, idx: number | null) => {
    if (quizOutcome) return;
    setSelectedIdx(idx);
    setQuizOutcome(outcome);
    playSoundCue(outcome, soundEffects);
  };

  const handleBackStep = () => {
    if (stepIdx <= 0) return;
    playSoundCue('tap', soundEffects);
    setStepIdx((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    const nextIdx = stepIdx + 1;
    if (steps[nextIdx] === 'done' && !savedCompletion) {
      setSavedCompletion(true);
      onComplete(lesson, quizOutcome ?? 'idk');
      playSoundCue('lesson_complete', soundEffects);
    } else if (nextIdx < steps.length) {
      playSoundCue('step', soundEffects);
    }
    if (nextIdx < steps.length) {
      setStepIdx(nextIdx);
    }
  };

  const canContinue = currentStep !== 'quiz' || quizOutcome !== null;
  const activeStepCount = steps.length - 1;

  const content = (
    <div
      data-testid="step-lesson-player"
      className="fixed inset-0 z-40 h-[100dvh] w-screen bg-[#F7F8FB] dark:bg-[#08101E] text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
    >
      {/* Compact Top Progress Header */}
      <header className="h-14 px-4 sm:px-6 flex items-center gap-3 max-w-2xl w-full mx-auto shrink-0 border-b border-slate-200/70 dark:border-white/5">
        <button
          type="button"
          onClick={() => {
            playSoundCue('tap', soundEffects);
            onClose();
          }}
          aria-label="Sair da lição"
          className="w-9 h-9 -ml-1 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center gap-2.5 min-w-0">
          <div className="flex-1 h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-500 dark:bg-gold-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            {currentStep === 'done' ? 'Fim' : `${stepIdx + 1}/${activeStepCount}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playSoundCue('toggle', true);
            onToggleSound();
          }}
          aria-label={soundEffects ? 'Silenciar efeitos sonoros' : 'Ativar efeitos sonoros'}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10 shrink-0 cursor-pointer"
        >
          {soundEffects ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Centered Single-Card Stage */}
      <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-5 pb-28">
        <div
          key={`${lesson.id}-${currentStep}`}
          className="max-w-xl w-full mx-auto space-y-4 animate-teolearn-fade"
        >
          {currentStep !== 'done' && (
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="font-semibold text-navy-900 dark:text-slate-200 truncate">
                {lesson.bookName} · {lesson.keyRef}
              </span>
              <span className="font-medium text-gold-700 dark:text-gold-300 shrink-0">
                {mode === 'micro' ? 'Micro' : 'Completa'}
              </span>
            </div>
          )}

          {/* STEP: INTRO */}
          {currentStep === 'intro' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                  {lesson.group} · Livro {lesson.order} do NT
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
                  {lesson.title}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">{lesson.subtitle}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Por que esta lição importa
                </div>
                <p className="text-sm sm:text-base leading-relaxed">
                  <RichBibleText
                    text={lesson.whyItMatters}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    enableEntities
                    enableOriginalWords
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>
              </div>
            </section>
          )}

          {/* STEP: KEY VERSE */}
          {currentStep === 'verse' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
                  <BookOpen className="w-4 h-4" />
                  Versículo-chave ({transMeta.short})
                </span>
                <span className="text-xs font-mono text-slate-500">
                  <RichBibleText
                    text={lesson.keyRef}
                    translation={translation}
                    enableGlossary={false}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </span>
              </div>

              <blockquote className="font-editorial text-xl sm:text-2xl leading-relaxed text-navy-950 dark:text-white border-l-4 border-gold-400 pl-4 py-1">
                {loadingVerse ? (
                  <span className="text-base text-slate-400">Carregando texto bíblico...</span>
                ) : verseText ? (
                  <RichBibleText
                    text={`“${verseText}”`}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={false}
                    enableEntities
                    enableOriginalWords
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                ) : (
                  `Leia ${lesson.keyRef} na tradução ${transMeta.short}.`
                )}
              </blockquote>

              <button
                type="button"
                onClick={() => {
                  playSoundCue('tap', soundEffects);
                  if (onOpenBibleChapterFromLesson) {
                    onOpenBibleChapterFromLesson(lesson.chapterId, lesson.id, stepIdx);
                  } else {
                    onClose();
                    onOpenBibleChapter(lesson.chapterId);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Abrir capítulo completo na Bíblia →
              </button>
            </section>
          )}

          {/* STEP: CORE IDEA */}
          {currentStep === 'idea' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                Ideia central
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
                {lesson.title}
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-slate-800 dark:text-slate-100">
                <RichBibleText
                  text={lesson.coreIdea}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  enableEntities
                  enableOriginalWords
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
              <div className="p-4 rounded-2xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25">
                <div className="text-xs font-semibold text-gold-800 dark:text-gold-300">
                  Palavra para guardar:{' '}
                  <RichBibleText
                    text={lesson.keyTerm.word}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={false}
                    enableEntities
                    enableOriginalWords
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                  <RichBibleText
                    text={lesson.keyTerm.meaning}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    enableEntities
                    enableOriginalWords
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>
              </div>
            </section>
          )}

          {/* STEP: CONTEXT & PERSPECTIVE */}
          {currentStep === 'context' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                Contexto e perspectiva
              </p>
              <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
                <RichBibleText
                  text={lesson.contextBrief}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  enableEntities
                  enableOriginalWords
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
              {lesson.perspectiveNote && (
                <div className="p-4 rounded-2xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/70 dark:border-slate-700 space-y-1">
                  <div className="text-xs font-semibold text-navy-800 dark:text-gold-300">
                    Perspectiva teológica
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichBibleText
                      text={lesson.perspectiveNote}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      enableEntities
                      enableOriginalWords
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              )}
            </section>
          )}

          {/* STEP: QUICK CHECK QUIZ (clickable rich text inside options!) */}
          {currentStep === 'quiz' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                Checagem rápida
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-snug">
                <RichBibleText
                  text={lesson.quickQuiz.prompt}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  enableEntities
                  enableOriginalWords
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </h2>

              <div className="space-y-2.5">
                {shuffledQuickQuiz.options.map((item, displayIdx) => {
                  const isCorrect = item.isCorrect;
                  const isPicked = selectedIdx === item.originalIndex;
                  let cls =
                    'border-slate-200 dark:border-slate-700 hover:border-navy-400 dark:hover:border-gold-400/60 bg-white dark:bg-white/[0.02] cursor-pointer';
                  if (quizOutcome) {
                    if (isCorrect) {
                      cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                    } else if (isPicked) {
                      cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-100';
                    } else {
                      cls = 'border-slate-200 dark:border-slate-800 opacity-55';
                    }
                  }
                  return (
                    <div
                      key={`${lesson.id}-opt-${item.originalIndex}`}
                      role="button"
                      tabIndex={quizOutcome ? -1 : 0}
                      aria-disabled={quizOutcome !== null}
                      onClick={() => handleAnswer(isCorrect ? 'correct' : 'wrong', item.originalIndex)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleAnswer(isCorrect ? 'correct' : 'wrong', item.originalIndex);
                        }
                      }}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-medium transition-all min-h-[52px] flex items-start gap-2.5 ${cls}`}
                    >
                      <span className="font-mono text-xs text-slate-400 shrink-0 pt-0.5">
                        {String.fromCharCode(65 + displayIdx)}
                      </span>
                      <span className="flex-1 min-w-0 leading-snug">
                        <RichBibleText
                          text={item.text}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          enableEntities
                          enableOriginalWords
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </span>
                    </div>
                  );
                })}

                {quizOutcome === null && (
                  <button
                    type="button"
                    onClick={() => handleAnswer('idk', null)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-gold-400/80 text-gold-800 dark:text-gold-300 text-sm font-medium hover:bg-gold-50 dark:hover:bg-gold-500/10 transition-colors min-h-[48px] cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Não sei
                  </button>
                )}
              </div>

              {quizOutcome && (
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed space-y-1 animate-pop-in ${
                    quizOutcome === 'correct'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                      : quizOutcome === 'idk'
                      ? 'bg-gold-50 dark:bg-gold-500/15 text-slate-800 dark:text-gold-100'
                      : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-100'
                  }`}
                >
                  <div className="font-semibold text-xs">
                    {quizOutcome === 'correct'
                      ? 'Excelente! Você fixou a ideia central.'
                      : quizOutcome === 'idk'
                      ? 'Ótima honestidade! Veja a resposta abaixo:'
                      : 'Boa tentativa — vale reforçar esta ideia:'}
                  </div>
                  <p>
                    <RichBibleText
                      text={lesson.quickQuiz.explanation}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      enableEntities
                      enableOriginalWords
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              )}
            </section>
          )}

          {/* STEP: PRACTICAL APPLICATION */}
          {currentStep === 'apply' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                Passo prático para hoje
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
                Viva o que você aprendeu
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-slate-800 dark:text-slate-100">
                <RichBibleText
                  text={lesson.application}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  enableEntities
                  enableOriginalWords
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clique em concluir para registrar sua lição de <strong>{lesson.bookName}</strong> e ganhar XP.
              </p>
            </section>
          )}

          {/* STEP: DONE CELEBRATION */}
          {currentStep === 'done' && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm space-y-5 animate-pop-in">
              <div className="w-16 h-16 rounded-2xl bg-gold-100 dark:bg-gold-500/20 text-gold-600 dark:text-gold-300 flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {lesson.bookName} concluído!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {quizOutcome === 'correct'
                    ? 'Você respondeu com firmeza e concluiu mais uma lição do Novo Testamento.'
                    : 'Você estudou com honestidade — o algoritmo programou reforço leve quando precisar.'}
                </p>
              </div>
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                +{quizOutcome === 'correct' ? 15 : 10} XP conquistados
              </div>
              {nextLessonTitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Próxima lição: <strong>{nextLessonTitle}</strong>
                </p>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Bottom Action Bar (kept inside full-viewport flex column — never overlaps content!) */}
      <footer className="shrink-0 bg-white/95 dark:bg-[#0C1829]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-xl mx-auto flex items-center gap-2.5">
          {currentStep === 'done' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  playSoundCue('tap', soundEffects);
                  onClose();
                }}
                className="flex-1 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold min-h-[48px] cursor-pointer"
              >
                Voltar
              </button>
              {onNextLesson && (
                <button
                  type="button"
                  onClick={() => {
                    playSoundCue('step', soundEffects);
                    onNextLesson();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-sm font-semibold min-h-[48px] cursor-pointer"
                >
                  Próxima lição
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <>
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={handleBackStep}
                  aria-label="Passo anterior"
                  className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                disabled={!canContinue}
                onClick={handleNext}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all min-h-[48px] cursor-pointer ${
                  canContinue
                    ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 shadow-sm hover:opacity-95'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                {currentStep === 'apply'
                  ? 'Concluir lição'
                  : currentStep === 'quiz' && quizOutcome === null
                  ? 'Escolha uma opção ou “Não sei”'
                  : 'Continuar'}
                {canContinue && <ArrowRight className="w-4 h-4" />}
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
};
