import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  HelpCircle,
  Lightbulb,
  MapPin,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import type { OTStudy } from '../data/otStudiesTypes';
import type { TranslationId } from '../types/teolearn';
import { ALL_TRANSLATIONS, loadBibleTranslation } from '../engine/bibleLibrary';
import { parseBibleReference, resolveVerseSnippet } from '../engine/scriptureParser';
import { playSoundCue } from '../engine/soundEffects';
import {
  getAtlasPlace,
  resolveAtlasPlaceId,
  resolveCharacterById,
  resolveRelatedTerms,
} from '../utils/bibleCrossRefs';
import {
  clearLessonResumeStep,
  getLessonResumeStep,
  saveLessonResumeStep,
} from '../utils/lessonResume';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import {
  CollapsibleDepthDrawer,
  LessonPlayerShell,
  LessonStepFooter,
} from './pedagogy/LessonPlayerShell';

type OTStepKind = 'intro' | 'verse' | 'context' | 'idea' | 'theology' | 'quiz' | 'apply' | 'done';

interface OTStudyReaderModalProps {
  study: OTStudy;
  bookStudies: OTStudy[];
  isCompleted: boolean;
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  soundEffects?: boolean;
  resumeScopeKey?: string;
  initialStepIdx?: number;
  bookProgressLabel?: string;
  schoolProgressLabel?: string;
  onToggleSound?: () => void;
  onClose: () => void;
  onSelectStudy: (next: OTStudy) => void;
  onCompleteStudy: (study: OTStudy) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenTerm?: (termIdOrName: string) => void;
}

const STEP_LABELS: Record<Exclude<OTStepKind, 'done'>, string> = {
  intro: 'Objetivo',
  verse: 'Texto bíblico',
  context: 'Contexto',
  idea: 'Estudo',
  theology: 'Teologia',
  quiz: 'Verificação',
  apply: 'Aplicação',
};

export const OTStudyReaderModal: React.FC<OTStudyReaderModalProps> = ({
  study,
  bookStudies,
  isCompleted,
  translation,
  glossaryPopovers,
  scripturePopovers,
  soundEffects = false,
  resumeScopeKey,
  initialStepIdx,
  bookProgressLabel,
  schoolProgressLabel,
  onToggleSound,
  onClose,
  onSelectStudy,
  onCompleteStudy,
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenCharacter,
  onOpenTerm,
}) => {
  const quiz = study.quickQuiz;
  const steps: OTStepKind[] = useMemo(() => {
    const base: OTStepKind[] = ['intro', 'verse', 'context', 'idea', 'theology'];
    if (quiz) base.push('quiz');
    base.push('apply', 'done');
    return base;
  }, [quiz]);

  const computeInitialStep = () => {
    if (typeof initialStepIdx === 'number') {
      return Math.min(Math.max(0, initialStepIdx), steps.length - 2);
    }
    if (resumeScopeKey && !isCompleted) {
      const saved = getLessonResumeStep(resumeScopeKey, study.id);
      if (saved > 0 && saved < steps.length - 1) return saved;
    }
    return 0;
  };

  const [stepIdx, setStepIdx] = useState<number>(computeInitialStep);
  const [quizChoice, setQuizChoice] = useState<number | 'idk' | null>(null);
  const [verseText, setVerseText] = useState('');
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [savedCompletion, setSavedCompletion] = useState(false);
  const [wasCompletedBeforeOpen, setWasCompletedBeforeOpen] = useState(isCompleted);

  const currentStep = steps[stepIdx] ?? steps[0];
  const activeStepCount = steps.length - 1;
  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);
  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];

  const idx = bookStudies.findIndex((s) => s.id === study.id);
  const nextStudy = idx >= 0 && idx < bookStudies.length - 1 ? bookStudies[idx + 1] : null;
  const relatedTerms = useMemo(() => resolveRelatedTerms(study.relatedTermIds), [study.relatedTermIds]);

  const shuffledQuiz = useMemo(() => {
    if (!quiz) return null;
    return shuffleQuestionOptions(quiz.options, quiz.correctIndex);
  }, [study.id, quiz]);

  // Reset state ONLY when switching to a different study (never when isCompleted flips on finish!)
  useEffect(() => {
    const nextStart =
      typeof initialStepIdx === 'number'
        ? Math.min(Math.max(0, initialStepIdx), steps.length - 2)
        : resumeScopeKey && !isCompleted
        ? Math.min(getLessonResumeStep(resumeScopeKey, study.id), Math.max(0, steps.length - 2))
        : 0;
    setStepIdx(nextStart);
    setQuizChoice(null);
    setSavedCompletion(false);
    setWasCompletedBeforeOpen(isCompleted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study.id, initialStepIdx, resumeScopeKey, steps.length]);

  // Persist current step for seamless resume
  useEffect(() => {
    if (!resumeScopeKey || currentStep === 'done') return;
    if (stepIdx > 0) {
      saveLessonResumeStep(resumeScopeKey, study.id, stepIdx);
    }
  }, [resumeScopeKey, study.id, stepIdx, currentStep]);

  // Lock body scroll & Escape key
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

  // Load key passage in user's preferred translation
  useEffect(() => {
    let alive = true;
    const firstRef = study.keyRef.split(';')[0].trim();
    const parsed = parseBibleReference(firstRef);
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
  }, [study.keyRef, translation]);

  const openChapter = (cid: string) => {
    if (!onOpenBibleChapter) return;
    onClose();
    onOpenBibleChapter(cid);
  };

  const handleQuizPick = (choice: number | 'idk') => {
    if (quizChoice !== null || !quiz) return;
    setQuizChoice(choice);
    if (choice === 'idk') playSoundCue('idk', soundEffects);
    else if (choice === quiz.correctIndex) playSoundCue('correct', soundEffects);
    else playSoundCue('wrong', soundEffects);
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
        onCompleteStudy(study);
        playSoundCue('lesson_complete', soundEffects);
      }
      if (resumeScopeKey) clearLessonResumeStep(resumeScopeKey, study.id);
    } else if (nextIdx < steps.length) {
      playSoundCue('step', soundEffects);
    }
    if (nextIdx < steps.length) {
      setStepIdx(nextIdx);
    }
  };

  const canContinue = currentStep !== 'quiz' || quizChoice !== null;
  const paragraphs = study.deepDevelopment.split(/\n{2,}/).filter(Boolean);

  return (
    <LessonPlayerShell
      testId="ot-step-lesson-player"
      progressPct={progressPct}
      stepCounterLabel={currentStep === 'done' ? 'Fim' : `${stepIdx + 1}/${activeStepCount}`}
      closeAriaLabel="Sair do estudo"
      soundEffects={soundEffects}
      onToggleSound={onToggleSound ? () => { playSoundCue('toggle', true); onToggleSound(); } : undefined}
      onClose={() => {
        playSoundCue('tap', soundEffects);
        onClose();
      }}
      stageKey={`${study.id}-${currentStep}`}
      footer={
        currentStep === 'done' ? (
          <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <ShareStudyButton
              variant="outline"
              label="Compartilhar estudo"
              className="min-h-[48px] !rounded-2xl justify-center"
              input={{
                origin: 'estudos',
                moduleLabel: 'Escola do Antigo Testamento',
                kicker: `${study.bookName} · ${study.group}`,
                title: study.title,
                quote: verseText || study.description,
                reference: study.keyRef,
                reflection: study.theologicalExplanation || study.description,
                reflectionLabel: 'Síntese teológica',
                extraText: study.practicalApplication,
                extraLabel: 'Aplicação prática',
              }}
            />
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap', soundEffects);
                setStepIdx(0);
                setQuizChoice(null);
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
                nextStudy
                  ? 'border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                  : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
              }`}
            >
              Concluir estudo e voltar
            </button>
            {nextStudy && (
              <button
                type="button"
                onClick={() => {
                  playSoundCue('step', soundEffects);
                  onSelectStudy(nextStudy);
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
                ? isCompleted
                  ? 'Finalizar revisão'
                  : 'Concluir estudo'
                : currentStep === 'quiz' && quizChoice === null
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
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
          <span className="font-semibold text-navy-900 dark:text-slate-200 truncate">
            {study.bookName} · {study.orderInBook}/{bookStudies.length} · {STEP_LABELS[currentStep]}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-medium text-gold-700 dark:text-gold-300 inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {study.estimatedMin} min
            </span>
            <ShareStudyButton
              variant="icon"
              label={`Compartilhar ${study.title}`}
              className="!w-8 !h-8"
              input={{
                origin: 'estudos',
                moduleLabel: 'Escola do Antigo Testamento',
                kicker: `${study.bookName} · ${study.group}`,
                title: study.title,
                quote: verseText || study.description,
                reference: study.keyRef,
                reflection: study.theologicalExplanation || study.description,
                reflectionLabel: 'Síntese teológica',
                extraText: study.practicalApplication,
                extraLabel: 'Aplicação prática',
              }}
            />
          </div>
        </div>
      )}

      {/* 1. INTRO & OBJECTIVE */}
      {currentStep === 'intro' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
              {study.group} · {study.difficulty} · AT
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight text-navy-950 dark:text-white">
              {study.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{study.keyRef}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0C1829] text-white space-y-1.5">
            <div className="text-[11px] font-semibold text-gold-300 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Objetivo de aprendizagem
            </div>
            <p className="text-sm leading-relaxed text-slate-100">{study.learningObjective}</p>
          </div>
          {isCompleted && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Você já concluiu este estudo — pode revisar no seu ritmo.
            </div>
          )}
        </section>
      )}

      {/* 2. KEY SCRIPTURE */}
      {currentStep === 'verse' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
              <BookOpen className="w-4 h-4" />
              Passagem-base ({transMeta.short})
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              <RichBibleText
                text={study.keyRef}
                translation={translation}
                enableGlossary={false}
                enableScripture={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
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
                onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
              />
            ) : (
              `Leia ${study.keyRef} na tradução ${transMeta.short}.`
            )}
          </blockquote>

          {onOpenBibleChapter && (
            <button
              type="button"
              onClick={() => openChapter(study.chapterId)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
            >
              Abrir capítulo completo na Bíblia →
            </button>
          )}
        </section>
      )}

      {/* 3. HISTORICAL CONTEXT + COLLAPSIBLE CULTURAL/GEO/ATLAS */}
      {currentStep === 'context' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
            Contextualização histórica
          </p>
          <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
            <RichBibleText
              text={study.historicalContext}
              translation={translation}
              enableGlossary={glossaryPopovers}
              enableScripture={scripturePopovers}
              onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
            />
          </p>

          <CollapsibleDepthDrawer
            title="Aprofundar: cultura, geografia e Atlas"
            subtitle="Toque para ver cenário cultural e lugares relacionados"
          >
            <p className="flex items-start gap-2">
              <Compass className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
              <span>{study.culturalGeoContext}</span>
            </p>
            {study.atlasPlaceIds && study.atlasPlaceIds.length > 0 && onOpenAtlasPlace && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {study.atlasPlaceIds.map((rawId) => {
                  const placeId = resolveAtlasPlaceId(rawId);
                  const place = getAtlasPlace(rawId);
                  if (!placeId || !place) return null;
                  return (
                    <button
                      key={rawId}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAtlasPlace(placeId);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gold-300/70 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-[11px] font-semibold text-navy-900 dark:text-gold-200 cursor-pointer hover:opacity-90"
                    >
                      <MapPin className="w-3 h-3 text-gold-600 dark:text-gold-300" />
                      Atlas: {place.name}
                    </button>
                  );
                })}
              </div>
            )}
          </CollapsibleDepthDrawer>
        </section>
      )}

      {/* 4. CORE STUDY DEVELOPMENT + COLLAPSIBLE CHARACTERS & TERMS */}
      {currentStep === 'idea' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
            Desenvolvimento do estudo
          </p>
          <div className="space-y-3.5 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-100">
            {paragraphs.map((para, i) => (
              <p key={i}>
                <RichBibleText
                  text={para}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
                />
              </p>
            ))}
          </div>

          {(study.charactersInvolved.length > 0 || relatedTerms.length > 0) && (
            <CollapsibleDepthDrawer
              title="Personagens e termos teológicos"
              subtitle="Expandir fichas e conceitos conectados a este estudo"
            >
              {study.charactersInvolved.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-gold-500" />
                    Personagens envolvidos
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {study.charactersInvolved.map((ch) => {
                      const resolved = ch.characterId ? resolveCharacterById(ch.characterId) : undefined;
                      return (
                        <div
                          key={`${ch.name}-${ch.characterId ?? ''}`}
                          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-navy-950 dark:text-white">{ch.name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{ch.role}</div>
                          </div>
                          {resolved && onOpenCharacter && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenCharacter(resolved.id);
                              }}
                              className="text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline shrink-0 cursor-pointer"
                            >
                              Ficha →
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {relatedTerms.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Termos teológicos
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {relatedTerms.map((term) => (
                      <button
                        key={term.id ?? term.term}
                        type="button"
                        onClick={() => {
                          if (onOpenTerm) {
                            onClose();
                            onOpenTerm(term.id ?? term.term);
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                      >
                        {term.term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CollapsibleDepthDrawer>
          )}
        </section>
      )}

      {/* 5. THEOLOGY + COLLAPSIBLE CROSS-REFERENCES */}
      {currentStep === 'theology' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="text-xs font-semibold text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Explicação teológica
          </div>
          <p className="text-base leading-relaxed text-slate-800 dark:text-slate-100">
            <RichBibleText
              text={study.theologicalExplanation}
              translation={translation}
              enableGlossary={glossaryPopovers}
              enableScripture={scripturePopovers}
              onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
            />
          </p>

          {study.crossReferences.length > 0 && (
            <CollapsibleDepthDrawer
              title={`Relações com outras passagens (${study.crossReferences.length})`}
              subtitle="Veja conexões canônicas no AT e NT"
            >
              <div className="space-y-2">
                {study.crossReferences.map((cr) => (
                  <div
                    key={cr.ref}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] text-xs space-y-0.5"
                  >
                    <div className="font-semibold text-gold-700 dark:text-gold-300">
                      <RichBibleText
                        text={cr.ref}
                        translation={translation}
                        enableGlossary={false}
                        enableScripture={scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter ? openChapter : undefined}
                      />
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{cr.reason}</p>
                  </div>
                ))}
              </div>
            </CollapsibleDepthDrawer>
          )}
        </section>
      )}

      {/* 6. QUICK CHECK QUIZ (WITH "NÃO SEI") */}
      {currentStep === 'quiz' && quiz && shuffledQuiz && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
            Checagem rápida
          </p>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-snug text-navy-950 dark:text-white">
            {quiz.prompt}
          </h2>

          <div className="space-y-2.5">
            {shuffledQuiz.options.map((item, displayIdx) => {
              const isPicked = quizChoice === item.originalIndex;
              let cls =
                'border-slate-200 dark:border-slate-700 hover:border-navy-400 dark:hover:border-gold-400/60 bg-white dark:bg-white/[0.02] cursor-pointer';
              if (quizChoice !== null) {
                if (item.isCorrect) {
                  cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                } else if (isPicked) {
                  cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-100';
                } else {
                  cls = 'border-slate-200 dark:border-slate-800 opacity-55';
                }
              }
              return (
                <button
                  key={`${study.id}-opt-${item.originalIndex}`}
                  type="button"
                  disabled={quizChoice !== null}
                  onClick={() => handleQuizPick(item.originalIndex)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-medium transition-all min-h-[52px] flex items-start gap-2.5 ${cls}`}
                >
                  <span className="font-mono text-xs text-slate-400 shrink-0 pt-0.5">
                    {String.fromCharCode(65 + displayIdx)}
                  </span>
                  <span className="flex-1 min-w-0 leading-snug">{item.text}</span>
                </button>
              );
            })}

            {quizChoice === null && (
              <button
                type="button"
                onClick={() => handleQuizPick('idk')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-gold-400/80 text-gold-800 dark:text-gold-300 text-sm font-medium hover:bg-gold-50 dark:hover:bg-gold-500/10 transition-colors min-h-[48px] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                Não sei
              </button>
            )}
          </div>

          {quizChoice !== null && (
            <div
              className={`p-4 rounded-2xl text-sm leading-relaxed space-y-1 animate-pop-in ${
                quizChoice === quiz.correctIndex
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                  : quizChoice === 'idk'
                  ? 'bg-gold-50 dark:bg-gold-500/15 text-slate-800 dark:text-gold-100'
                  : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-100'
              }`}
            >
              <div className="font-semibold text-xs">
                {quizChoice === quiz.correctIndex
                  ? 'Excelente! Você fixou a ideia central.'
                  : quizChoice === 'idk'
                  ? 'Ótima honestidade! Registrado como “Não sei” (separado dos erros):'
                  : 'Boa tentativa — vale revisar esta ideia:'}
              </div>
              <p>{quiz.explanation}</p>
            </div>
          )}
        </section>
      )}

      {/* 7. APPLICATION + COLLAPSIBLE REFLECTION & SUMMARY */}
      {currentStep === 'apply' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" />
            Aplicação prática
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight text-navy-950 dark:text-white">
            Viva o que você aprendeu
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-slate-800 dark:text-slate-100">
            {study.practicalApplication}
          </p>

          {(study.reflectionQuestions.length > 0 || study.learningSummary.length > 0) && (
            <CollapsibleDepthDrawer
              title="Perguntas para reflexão e resumo"
              subtitle="Pause e consolide os principais aprendizados"
            >
              {study.reflectionQuestions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-gold-500" />
                    Reflexão
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    {study.reflectionQuestions.map((q, i) => (
                      <li key={i} className="pl-3 border-l-2 border-gold-400/70">
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {study.learningSummary.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-navy-900 dark:text-gold-300">
                    Resumo dos aprendizados
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm">
                    {study.learningSummary.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-1 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CollapsibleDepthDrawer>
          )}
        </section>
      )}

      {/* 8. DONE */}
      {currentStep === 'done' && (
        <section
          data-testid="ot-lesson-done-card"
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
              {study.bookName} — estudo concluído!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              “{study.title}” foi registrado no seu histórico da Escola Bíblica do Antigo Testamento.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            {wasCompletedBeforeOpen ? 'Revisão concluída · XP já recebido' : '+8 XP registrados'}
          </div>
          {(bookProgressLabel || schoolProgressLabel) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto pt-1">
              {bookProgressLabel && (
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Progresso em {study.bookName}</div>
                  <div className="text-sm font-mono font-semibold text-navy-900 dark:text-white mt-0.5">
                    {bookProgressLabel}
                  </div>
                </div>
              )}
              {schoolProgressLabel && (
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Escola Bíblica AT</div>
                  <div className="text-sm font-mono font-semibold text-navy-900 dark:text-white mt-0.5">
                    {schoolProgressLabel}
                  </div>
                </div>
              )}
            </div>
          )}
          {nextStudy && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Próximo estudo recomendado: <strong>{nextStudy.title}</strong>
            </p>
          )}
        </section>
      )}
    </LessonPlayerShell>
  );
};
