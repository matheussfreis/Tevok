import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BOOKS_INFO } from '../data/booksData';
import { NTLesson } from '../data/ntCurriculumData';
import { ALL_TRANSLATIONS, loadBibleTranslation } from '../engine/bibleLibrary';
import { parseBibleReference, resolveVerseSnippet } from '../engine/scriptureParser';
import { playSoundCue } from '../engine/soundEffects';
import {
  clearLessonResumeStep,
  getLessonResumeStep,
  saveLessonResumeStep,
} from '../utils/lessonResume';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import { getCrossTestamentConnections } from '../utils/schoolProgress';
import { AnswerOutcome, TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import {
  CollapsibleDepthDrawer,
  LessonPlayerShell,
  LessonStepFooter,
} from './pedagogy/LessonPlayerShell';

type StepKind = 'intro' | 'verse' | 'idea' | 'context' | 'quiz' | 'apply' | 'done';

interface StepLessonPlayerProps {
  lesson: NTLesson;
  mode: 'micro' | 'completa';
  initialStepIdx?: number;
  resumeScopeKey?: string;
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  soundEffects: boolean;
  isCompleted?: boolean;
  bookProgressLabel?: string;
  schoolProgressLabel?: string;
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
  resumeScopeKey,
  translation,
  glossaryPopovers,
  scripturePopovers,
  soundEffects,
  isCompleted = false,
  bookProgressLabel,
  schoolProgressLabel,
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

  const computeStartIdx = () => {
    if (typeof initialStepIdx === 'number') {
      return Math.min(Math.max(0, initialStepIdx), steps.length - 1);
    }
    if (resumeScopeKey && !isCompleted) {
      const saved = getLessonResumeStep(resumeScopeKey, lesson.id);
      if (saved > 0 && saved < steps.length - 1) return saved;
    }
    return 0;
  };

  const [stepIdx, setStepIdx] = useState(computeStartIdx);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [quizOutcome, setQuizOutcome] = useState<AnswerOutcome | null>(null);
  const [verseText, setVerseText] = useState<string>('');
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [savedCompletion, setSavedCompletion] = useState(false);
  const [wasCompletedBeforeOpen, setWasCompletedBeforeOpen] = useState(isCompleted);

  const currentStep = steps[stepIdx] ?? steps[0];
  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);
  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];
  const bookInfo = useMemo(
    () => BOOKS_INFO.find((b) => b.id === lesson.bookId),
    [lesson.bookId],
  );
  const atConnections = useMemo(
    () => getCrossTestamentConnections(lesson.bookId),
    [lesson.bookId],
  );

  const shuffledQuickQuiz = useMemo(
    () => shuffleQuestionOptions(lesson.quickQuiz.options, lesson.quickQuiz.correctIndex),
    [lesson.id, mode]
  );

  // Lock body scroll while full-screen player is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Reset or restore step when lesson/mode/initialStepIdx changes (never on isCompleted flip)
  useEffect(() => {
    const clamped =
      typeof initialStepIdx === 'number'
        ? Math.min(Math.max(0, initialStepIdx), steps.length - 1)
        : resumeScopeKey && !isCompleted
        ? Math.min(getLessonResumeStep(resumeScopeKey, lesson.id), Math.max(0, steps.length - 2))
        : 0;
    setStepIdx(clamped);
    setSelectedIdx(null);
    setQuizOutcome(null);
    setSavedCompletion(false);
    setWasCompletedBeforeOpen(isCompleted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, mode, initialStepIdx, resumeScopeKey, steps.length]);

  // Persist current step locally so students can resume seamlessly
  useEffect(() => {
    if (!resumeScopeKey || currentStep === 'done') return;
    if (stepIdx > 0) {
      saveLessonResumeStep(resumeScopeKey, lesson.id, stepIdx);
    }
  }, [resumeScopeKey, lesson.id, stepIdx, currentStep]);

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
    if (steps[nextIdx] === 'done') {
      if (!savedCompletion) {
        setSavedCompletion(true);
        onComplete(lesson, quizOutcome ?? 'idk');
        playSoundCue('lesson_complete', soundEffects);
      }
      if (resumeScopeKey) clearLessonResumeStep(resumeScopeKey, lesson.id);
    } else if (nextIdx < steps.length) {
      playSoundCue('step', soundEffects);
    }
    if (nextIdx < steps.length) {
      setStepIdx(nextIdx);
    }
  };

  const canContinue = currentStep !== 'quiz' || quizOutcome !== null;
  const activeStepCount = steps.length - 1;

  return (
    <LessonPlayerShell
      testId="step-lesson-player"
      progressPct={progressPct}
      stepCounterLabel={currentStep === 'done' ? 'Fim' : `${stepIdx + 1}/${activeStepCount}`}
      closeAriaLabel="Sair da lição"
      soundEffects={soundEffects}
      onToggleSound={() => {
        playSoundCue('toggle', true);
        onToggleSound();
      }}
      onClose={() => {
        playSoundCue('tap', soundEffects);
        onClose();
      }}
      stageKey={`${lesson.id}-${currentStep}`}
      footer={
        currentStep === 'done' ? (
          <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <ShareStudyButton
              variant="outline"
              label="Compartilhar estudo"
              className="min-h-[48px] !rounded-2xl justify-center"
              input={{
                origin: 'estudos',
                moduleLabel: 'Escola do Novo Testamento',
                kicker: `${lesson.bookName} · ${lesson.group}`,
                title: lesson.title,
                quote: verseText || lesson.coreIdea,
                reference: lesson.keyRef,
                reflection: lesson.whyItMatters,
                reflectionLabel: 'Resumo do estudo',
                extraText: lesson.application,
                extraLabel: 'Aplicação prática',
              }}
            />
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap', soundEffects);
                setStepIdx(0);
                setSelectedIdx(null);
                setQuizOutcome(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold min-h-[48px] cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5"
            >
              <RotateCcw className="w-4 h-4" />
              Revisar estudo
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap', soundEffects);
                onClose();
              }}
              className={`flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-semibold min-h-[48px] cursor-pointer ${
                onNextLesson
                  ? 'border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                  : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
              }`}
            >
              Concluir estudo e voltar
            </button>
            {onNextLesson && (
              <button
                type="button"
                onClick={() => {
                  playSoundCue('step', soundEffects);
                  onNextLesson();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold min-h-[48px] cursor-pointer"
              >
                Próximo estudo
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <LessonStepFooter
            canGoBack={stepIdx > 0}
            canContinue={canContinue}
            continueLabel={
              currentStep === 'apply'
                ? wasCompletedBeforeOpen
                  ? 'Finalizar revisão'
                  : 'Concluir estudo'
                : currentStep === 'quiz' && quizOutcome === null
                ? 'Escolha uma opção ou “Não sei”'
                : 'Continuar'
            }
            onBack={handleBackStep}
            onContinue={handleNext}
          />
        )
      }
    >
      {currentStep !== 'done' && (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span className="font-semibold text-navy-900 dark:text-slate-200 truncate">
            {lesson.bookName} · {lesson.keyRef}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-medium text-gold-700 dark:text-gold-300">
              {mode === 'micro' ? 'Micro' : 'Completa'}
            </span>
            <ShareStudyButton
              variant="icon"
              label={`Compartilhar ${lesson.title}`}
              className="!w-8 !h-8"
              input={{
                origin: 'estudos',
                moduleLabel: 'Escola do Novo Testamento',
                kicker: `${lesson.bookName} · ${lesson.group}`,
                title: lesson.title,
                quote: verseText || lesson.coreIdea,
                reference: lesson.keyRef,
                reflection: lesson.whyItMatters,
                reflectionLabel: 'Resumo do estudo',
                extraText: lesson.application,
                extraLabel: 'Aplicação prática',
              }}
            />
          </div>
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

              {(bookInfo || atConnections.length > 0) && (
                <CollapsibleDepthDrawer
                  title="Aprofundar: cenário histórico e pontes com o AT"
                  subtitle="Autoria, propósito e conexões canônicas do livro"
                >
                  {bookInfo && (
                    <div className="space-y-2">
                      <p>
                        <strong>Autoria e data:</strong> {bookInfo.author} ({bookInfo.dateWritten}) · {bookInfo.audience}
                      </p>
                      {bookInfo.historicalContext && <p>{bookInfo.historicalContext}</p>}
                      {bookInfo.otConnection && (
                        <p>
                          <strong>Raízes no Antigo Testamento:</strong> {bookInfo.otConnection}
                        </p>
                      )}
                    </div>
                  )}
                  {atConnections.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">
                        Pontes com a Escola AT
                      </div>
                      {atConnections.map((conn, i) => (
                        <p key={i} className="text-xs">
                          <strong>{conn.targetLabel}:</strong> {conn.relation}
                        </p>
                      ))}
                    </div>
                  )}
                </CollapsibleDepthDrawer>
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
              <CollapsibleDepthDrawer
                title="Pausa para reflexão e conexão teológica"
                subtitle="Consolide a mensagem central do livro"
              >
                {bookInfo?.christInBook && (
                  <p>
                    <strong>Cristo em {lesson.bookName}:</strong> {bookInfo.christInBook}
                  </p>
                )}
                <p className="pl-3 border-l-2 border-gold-400/70">
                  Qual atitude concreta desta lição de <strong>{lesson.bookName}</strong> você deseja
                  praticar ainda hoje — e quem poderia ser encorajado se você compartilhasse este
                  aprendizado?
                </p>
              </CollapsibleDepthDrawer>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clique em concluir para registrar sua lição de <strong>{lesson.bookName}</strong> e ganhar XP.
              </p>
            </section>
          )}

          {/* STEP: DONE CELEBRATION */}
          {currentStep === 'done' && (
            <section
              data-testid="nt-lesson-done-card"
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center shadow-sm space-y-5 animate-pop-in"
            >
              <div className="w-16 h-16 rounded-2xl bg-gold-100 dark:bg-gold-500/20 text-gold-600 dark:text-gold-300 flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Conclusão registrada
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {lesson.bookName} — estudo concluído!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {quizOutcome === 'correct'
                    ? `“${lesson.title}” foi concluído e registrado no seu progresso do Novo Testamento.`
                    : `“${lesson.title}” foi concluído e o algoritmo programou uma revisão leve para fortalecer este tema.`}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                {wasCompletedBeforeOpen
                  ? 'Revisão concluída · XP já recebido'
                  : `+${quizOutcome === 'correct' ? 15 : 10} XP conquistados`}
              </div>
              {(bookProgressLabel || schoolProgressLabel) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto pt-1">
                  {bookProgressLabel && (
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Progresso em {lesson.bookName}</div>
                      <div className="text-sm font-mono font-semibold text-navy-900 dark:text-white mt-0.5">
                        {bookProgressLabel}
                      </div>
                    </div>
                  )}
                  {schoolProgressLabel && (
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Escola Bíblica NT</div>
                      <div className="text-sm font-mono font-semibold text-navy-900 dark:text-white mt-0.5">
                        {schoolProgressLabel}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {nextLessonTitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Próximo estudo recomendado: <strong>{nextLessonTitle}</strong>
                </p>
              )}
            </section>
          )}
    </LessonPlayerShell>
  );
};
