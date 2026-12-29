import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  Languages,
  Layers,
  RotateCw,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ORIGINAL_WORDS } from '../data/advancedData';
import {
  BIBLICAL_ALPHABETS,
  countCompletedLanguageStages,
  LANGUAGE_GRAMMAR_CONCEPTS,
  LANGUAGE_TRACK_STAGES,
  ORIGINAL_LANGUAGES_QUIZ,
  TRANSLATION_COMPARISONS,
  type BiblicalLanguageKey,
  type LanguageTrackLevel,
  type LanguageTrackStage,
} from '../data/originalLanguagesCourse';
import { TranslationId } from '../types/teolearn';
import {
  buildOriginalWordStudyCheck,
  makeStudyActionKey,
  type StudyRewardRequest,
} from '../utils/studyXp';
import { InfoPopover } from './InfoPopover';
import { MinistryExercisesV040Panel } from './MinistryExercisesV040Panel';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { StudyVerificationBar } from './StudyVerificationBar';
import { buildProgressShareInput } from '../utils/shareBuilders';

interface LanguagesModuleProps {
  onBack: () => void;
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  rewardedActionIds?: string[];
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter: (chapterId: string) => void;
}

type LangTab = 'trilhas' | 'alfabetos' | 'lexico' | 'gramatica' | 'pratica';

export const LanguagesModule: React.FC<LanguagesModuleProps> = ({
  onBack,
  translation,
  glossaryPopovers,
  scripturePopovers,
  rewardedActionIds = [],
  onCompleteStudyReward,
  onOpenBibleChapter,
}) => {
  const [tab, setTab] = useState<LangTab>('trilhas');
  const [trackLevel, setTrackLevel] = useState<LanguageTrackLevel>('iniciante');
  const [activeStage, setActiveStage] = useState<LanguageTrackStage | null>(null);
  const [stageAnswer, setStageAnswer] = useState<number | null>(null);

  // Alphabet tab
  const [selectedAlphabet, setSelectedAlphabet] = useState<BiblicalLanguageKey>('hebraico');

  // Lexicon tab
  const [langFilter, setLangFilter] = useState<string>('Todos');
  const [lexiconQuery, setLexiconQuery] = useState('');
  const [showLexiconFilter, setShowLexiconFilter] = useState(false);

  // Grammar tab
  const [grammarFilter, setGrammarFilter] = useState<string>('Todos');

  // Practice tab (Flashcards + Quiz)
  const [practiceMode, setPracticeMode] = useState<'flashcards' | 'quiz' | 'exercicios'>('flashcards');
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const rewardedSet = useMemo(() => new Set(rewardedActionIds), [rewardedActionIds]);
  const stageStats = useMemo(
    () => countCompletedLanguageStages(rewardedActionIds),
    [rewardedActionIds],
  );

  const trackStages = useMemo(
    () => LANGUAGE_TRACK_STAGES.filter((s) => s.track === trackLevel),
    [trackLevel],
  );

  const studiedWordsCount = useMemo(
    () =>
      ORIGINAL_WORDS.filter((w) =>
        rewardedSet.has(makeStudyActionKey('original_word', w.id)),
      ).length,
    [rewardedSet],
  );

  const filteredWords = useMemo(() => {
    const q = lexiconQuery.trim().toLowerCase();
    return ORIGINAL_WORDS.filter((w) => {
      if (langFilter !== 'Todos' && w.language !== langFilter) return false;
      if (!q) return true;
      return (
        w.transliteration.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.original.toLowerCase().includes(q) ||
        w.grammar.toLowerCase().includes(q) ||
        w.comparison.toLowerCase().includes(q)
      );
    });
  }, [langFilter, lexiconQuery]);

  const filteredGrammar = useMemo(() => {
    if (grammarFilter === 'Todos') return LANGUAGE_GRAMMAR_CONCEPTS;
    return LANGUAGE_GRAMMAR_CONCEPTS.filter((g) => g.language === grammarFilter);
  }, [grammarFilter]);

  const alphabetGuide = BIBLICAL_ALPHABETS[selectedAlphabet];
  const activeFlashcard = ORIGINAL_WORDS[fcIdx % ORIGINAL_WORDS.length];
  const currentQuiz = ORIGINAL_LANGUAGES_QUIZ[quizIdx % ORIGINAL_LANGUAGES_QUIZ.length];

  const isStageCompleted = (stageId: string) =>
    rewardedSet.has(makeStudyActionKey('language_stage', stageId));

  const handleOpenStage = (stage: LanguageTrackStage) => {
    setActiveStage(stage);
    setStageAnswer(null);
  };

  const handleConfirmStageAnswer = (idx: number) => {
    if (!activeStage) return;
    setStageAnswer(idx);
    if (idx === activeStage.exercise.correctIndex && onCompleteStudyReward) {
      onCompleteStudyReward({
        category: 'language_stage',
        itemId: activeStage.id,
        title: `Idiomas Originais: ${activeStage.title}`,
        subtitle: `Trilha ${activeStage.track === 'iniciante' ? 'Iniciante' : 'Avançada'} · Etapa ${activeStage.order}`,
        verified: true,
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="languages-module">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">
                Idiomas Originais
              </h1>
              <InfoPopover
                title="Hebraico, Aramaico e Grego Koiné"
                body="Estudo progressivo dos idiomas bíblicos com alfabetos, pronúncia, raízes, gramática exegética, comparações de tradução e prática ativa — sempre priorizando o contexto bíblico sem falácias etimológicas."
                align="left"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stageStats.total}/{stageStats.totalAvailable} etapas concluídas · {studiedWordsCount}/
              {ORIGINAL_WORDS.length} termos estudados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'idiomas',
              moduleLabel: 'Idiomas Originais',
              kicker: 'Hebraico, Aramaico e Grego Koiné',
              title: 'Progresso em Idiomas Bíblicos',
              summary: 'Estudo progressivo das línguas originais das Escrituras com rigor lexical e contexto bíblico no Tevok.',
              completedCount: stageStats.total,
              totalCount: stageStats.totalAvailable,
              unitLabel: 'etapas concluídas',
              highlightNote: `${studiedWordsCount} de ${ORIGINAL_WORDS.length} palavras originais estudadas no léxico.`,
              badgeIcon: 'book',
              extraMetrics: [
                {
                  id: 'words',
                  label: 'Léxico',
                  value: `${studiedWordsCount}/${ORIGINAL_WORDS.length}`,
                  defaultEnabled: true,
                },
              ],
            })}
            variant="icon"
            label="Compartilhar progresso em Idiomas Originais"
            testId="languages-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
          {(
            [
              { id: 'trilhas', label: 'Trilhas' },
              { id: 'alfabetos', label: 'Alfabetos' },
              { id: 'lexico', label: 'Léxico' },
              { id: 'gramatica', label: 'Gramática' },
              { id: 'pratica', label: 'Prática' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`lang-tab-${t.id}`}
              onClick={() => {
                setTab(t.id);
                setActiveStage(null);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: TRILHAS PROGRESSIVAS (INICIANTE & AVANÇADO) */}
      {tab === 'trilhas' && (
        <div className="space-y-4">
          {activeStage ? (
            <article
              data-testid="language-stage-reader"
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveStage(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar à trilha {activeStage.track === 'iniciante' ? 'Iniciante' : 'Avançada'}
                </button>
                <span className="text-xs font-mono text-slate-500">
                  {activeStage.language} · Etapa {activeStage.order} de 6 · ~{activeStage.durationMin} min
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white">
                    {activeStage.title}
                  </h2>
                  {isStageCompleted(activeStage.id) && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-medium text-gold-700 dark:text-gold-300">
                  Objetivo: {activeStage.objective}
                </p>
              </div>

              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichBibleText
                  text={activeStage.explanation}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  Base bíblica da etapa
                </div>
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <RichBibleText
                    text={activeStage.biblicalFoundation}
                    translation={translation}
                    enableGlossary={false}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
              </div>

              {activeStage.examples.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-navy-950 dark:text-white">
                    Exemplos bíblicos contextualizados
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {activeStage.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1626] p-3 space-y-1"
                      >
                        <div className="font-editorial text-lg font-semibold text-navy-950 dark:text-gold-200">
                          {ex.original}
                        </div>
                        <div className="text-xs font-mono text-gold-700 dark:text-gold-300">
                          {ex.transliteration}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {ex.meaning}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">{ex.ref}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stage Verification Exercise */}
              <div className="rounded-2xl border border-gold-300/60 dark:border-gold-500/30 bg-gold-50/40 dark:bg-gold-500/[0.06] p-4 space-y-3">
                <div className="text-xs font-semibold text-navy-950 dark:text-gold-200 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                  Atividade de verificação e conclusão da etapa
                </div>
                <p className="text-sm font-medium text-navy-950 dark:text-white">
                  {activeStage.exercise.prompt}
                </p>
                <div className="space-y-2">
                  {activeStage.exercise.options.map((opt, idx) => {
                    const picked = stageAnswer === idx;
                    const isRight = idx === activeStage.exercise.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] hover:border-gold-400';
                    if (stageAnswer !== null) {
                      if (isRight) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                      } else if (picked) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleConfirmStageAnswer(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {stageAnswer !== null && (
                  <div className="rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {stageAnswer === activeStage.exercise.correctIndex
                      ? `Correto! ${activeStage.exercise.feedback}`
                      : `Quase lá! ${activeStage.exercise.feedback} Tente selecionar a alternativa correta para registrar a conclusão.`}
                  </div>
                )}
              </div>
            </article>
          ) : (
            <>
              {/* Hero Track Selector */}
              <section className="rounded-2xl bg-[#0D192B] border border-white/10 text-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-xl">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C56E]">
                      Formação Linguística Bíblica
                    </div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                      Estude Hebraico, Aramaico e Grego com método e contexto
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Escolha sua trilha progressiva abaixo. Cada etapa traz explicação clara,
                      base bíblica, exemplos reais e exercício prático com registro automático.
                    </p>
                  </div>
                  <div className="inline-flex bg-white/10 rounded-xl p-1 shrink-0">
                    <button
                      type="button"
                      data-testid="lang-track-iniciante"
                      onClick={() => setTrackLevel('iniciante')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        trackLevel === 'iniciante'
                          ? 'bg-[#C89E3C] text-[#0B1628]'
                          : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      Iniciante ({stageStats.iniciante}/6)
                    </button>
                    <button
                      type="button"
                      data-testid="lang-track-avancado"
                      onClick={() => setTrackLevel('avancado')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        trackLevel === 'avancado'
                          ? 'bg-[#C89E3C] text-[#0B1628]'
                          : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      Avançado ({stageStats.avancado}/6)
                    </button>
                  </div>
                </div>
              </section>

              <div className="grid sm:grid-cols-2 gap-3">
                {trackStages.map((stage) => {
                  const done = isStageCompleted(stage.id);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleOpenStage(stage)}
                      className={`text-left rounded-2xl border p-4 space-y-2.5 transition-colors cursor-pointer group ${
                        done
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-400/50'
                          : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">
                          Etapa {stage.order} · {stage.language}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <span className="font-mono">~{stage.durationMin} min</span>
                          )}
                        </span>
                      </div>
                      <h3 className="font-editorial text-base font-semibold text-navy-950 dark:text-white leading-snug">
                        {stage.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {stage.objective}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-xs font-semibold text-navy-900 dark:text-gold-300">
                        <span>{done ? 'Revisar etapa' : 'Estudar etapa'}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: ALFABETOS, ESCRITA E PRONÚNCIA */}
      {tab === 'alfabetos' && (
        <div className="space-y-4" data-testid="languages-alphabets-panel">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'hebraico', label: 'Hebraico Bíblico (22)' },
                { id: 'aramaico', label: 'Aramaico Bíblico' },
                { id: 'grego', label: 'Grego Koiné (24)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedAlphabet(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  selectedAlphabet === opt.id
                    ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                    : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-navy-950 dark:text-white">
                  {alphabetGuide.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Escopo canônico: {alphabetGuide.canonicalScope}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-gold-700 dark:text-gold-300">
                Direção: {alphabetGuide.directionLabel}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {alphabetGuide.scriptNote}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {alphabetGuide.letters.map((letter) => (
                <div
                  key={letter.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1626] p-3 space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span
                      dir={alphabetGuide.direction === 'RTL' ? 'rtl' : 'ltr'}
                      className="font-editorial text-2xl font-bold text-navy-950 dark:text-gold-200"
                    >
                      {letter.glyph}
                      {letter.finalForm ? (
                        <span className="text-base text-slate-400 ml-1">({letter.finalForm})</span>
                      ) : null}
                    </span>
                    <span className="font-mono text-xs font-semibold text-gold-700 dark:text-gold-300">
                      {letter.transliteration}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-navy-900 dark:text-white">
                    {letter.name}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {letter.pronunciation}
                  </div>
                  {letter.note && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-0.5 leading-snug">
                      {letter.note}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-gold-50/60 dark:bg-gold-500/[0.06] border border-gold-300/50 dark:border-gold-500/20 p-3.5 space-y-1.5">
              <div className="text-xs font-semibold text-navy-950 dark:text-gold-200">
                Dicas práticas de leitura e pronúncia
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {alphabetGuide.readingTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: LÉXICO BÍBLICO (PRESERVA TODOS OS ORIGINAL_WORDS + XP IDEMPOTENTE) */}
      {tab === 'lexico' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['Todos', 'Grego koiné', 'Hebraico bíblico', 'Aramaico'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLangFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    langFilter === f
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowLexiconFilter((v) => !v)}
              aria-label="Buscar no léxico"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                showLexiconFilter || lexiconQuery
                  ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {showLexiconFilter && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lexiconQuery}
                onChange={(e) => setLexiconQuery(e.target.value)}
                placeholder="Buscar palavra, transliteração ou sentido..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] text-xs sm:text-sm focus:outline-none focus:border-gold-400"
              />
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {filteredWords.map((w) => {
              const isRewarded = rewardedSet.has(makeStudyActionKey('original_word', w.id));
              return (
                <article
                  key={w.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                        {w.language}
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold mt-0.5 text-navy-950 dark:text-white">
                        {w.original}
                      </h2>
                      <div className="text-xs font-mono text-slate-500">
                        {w.transliteration} · pronúncia: {w.pronunciation}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-slate-500 shrink-0">
                      {w.occurrences}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-navy-900 dark:text-slate-100">
                    {w.meaning}
                  </p>
                  <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
                    <RichBibleText
                      text={w.grammar}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400">{w.comparison}</p>
                  </div>
                  <div className="text-xs text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-2.5">
                    Exemplo bíblico:{' '}
                    <RichBibleText
                      text={w.example}
                      translation={translation}
                      enableGlossary={false}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </div>
                  {onCompleteStudyReward && (
                    <StudyVerificationBar
                      category="original_word"
                      itemId={w.id}
                      title={`${w.transliteration} (${w.original})`}
                      check={buildOriginalWordStudyCheck(w)}
                      isCompleted={isRewarded}
                      xpAmount={6}
                      onConfirmStudy={() =>
                        onCompleteStudyReward({
                          category: 'original_word',
                          itemId: w.id,
                          title: `Estudou: ${w.transliteration} (${w.original})`,
                          subtitle: `${w.language} · Léxico bíblico`,
                          verified: true,
                        })
                      }
                    />
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: RAÍZES, GRAMÁTICA E COMPARAÇÃO DE TRADUÇÕES */}
      {tab === 'gramatica' && (
        <div className="space-y-5" data-testid="languages-grammar-panel">
          <div className="flex flex-wrap gap-1.5">
            {['Todos', 'Hebraico', 'Grego Koiné', 'Aramaico', 'Metodologia'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setGrammarFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  grammarFilter === f
                    ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredGrammar.map((g) => (
              <article
                key={g.id}
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                  {g.language}
                </div>
                <h2 className="font-editorial text-lg font-semibold text-navy-950 dark:text-white">
                  {g.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {g.howItWorks}
                </p>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-navy-900 dark:text-gold-200">
                      Exemplo bíblico
                    </span>
                    <span className="font-mono text-slate-500">{g.biblicalExample.reference}</span>
                  </div>
                  <div className="font-editorial text-base font-semibold text-navy-950 dark:text-white">
                    {g.biblicalExample.original}{' '}
                    <span className="text-xs font-mono font-normal text-gold-700 dark:text-gold-300">
                      ({g.biblicalExample.transliteration})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {g.biblicalExample.insight}
                  </p>
                </div>
                <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 rounded-xl px-3 py-2 leading-relaxed">
                  {g.cautionNote}
                </div>
              </article>
            ))}
          </div>

          {/* Translation Comparisons */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-gold-600 dark:text-gold-300" />
              <div>
                <h2 className="font-editorial text-lg font-semibold text-navy-950 dark:text-white">
                  Comparações de Tradução com Valor Exegético
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Entenda por que traduções fiéis escolhem palavras diferentes em português para um mesmo termo original.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {TRANSLATION_COMPARISONS.map((tc) => (
                <div
                  key={tc.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1626] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial text-base font-semibold text-navy-950 dark:text-gold-200">
                      {tc.term}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{tc.reference}</span>
                  </div>
                  <div className="space-y-1">
                    {tc.versions.map((v) => (
                      <div key={v.version} className="text-xs text-slate-700 dark:text-slate-300">
                        <strong className="font-mono text-navy-900 dark:text-gold-300">
                          {v.version}:
                        </strong>{' '}
                        {v.rendering}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    {tc.pedagogicalNote}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: PRÁTICA INTERATIVA (FLASHCARDS + QUIZ + EXERCÍCIOS V040) */}
      {tab === 'pratica' && (
        <div className="space-y-4" data-testid="languages-practice-panel">
          <div className="inline-flex bg-slate-200/70 dark:bg-white/10 rounded-xl p-1">
            {(
              [
                { id: 'flashcards', label: 'Flashcards do Léxico' },
                { id: 'quiz', label: 'Quiz Linguístico' },
                { id: 'exercicios', label: 'Exercícios Aplicados' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPracticeMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  practiceMode === m.id
                    ? 'bg-white dark:bg-navy-900 text-navy-950 dark:text-gold-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {practiceMode === 'flashcards' && activeFlashcard && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-gold-700 dark:text-gold-300">
                  <Layers className="w-4 h-4" />
                  Flashcard {(fcIdx % ORIGINAL_WORDS.length) + 1} de {ORIGINAL_WORDS.length}
                </span>
                <span>{activeFlashcard.language}</span>
              </div>

              <button
                type="button"
                onClick={() => setFcFlipped((f) => !f)}
                className="w-full min-h-[190px] rounded-2xl bg-gradient-to-br from-navy-950 to-navy-900 text-white p-6 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer border border-white/10 hover:border-gold-400/60"
              >
                <span className="text-[11px] uppercase tracking-wider text-gold-300 font-semibold">
                  {fcFlipped ? 'Significado e contexto' : 'Toque para revelar sentido'}
                </span>
                {!fcFlipped ? (
                  <>
                    <div className="font-editorial text-3xl font-bold">{activeFlashcard.original}</div>
                    <div className="font-mono text-sm text-gold-200">
                      {activeFlashcard.transliteration} · {activeFlashcard.pronunciation}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-300 pt-1">
                      <RotateCw className="w-3.5 h-3.5" /> Virar cartão
                    </span>
                  </>
                ) : (
                  <>
                    <div className="text-base sm:text-lg font-semibold max-w-xl">
                      {activeFlashcard.meaning}
                    </div>
                    <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                      {activeFlashcard.grammar}
                    </p>
                    <div className="text-xs font-mono text-gold-200">
                      {activeFlashcard.example}
                    </div>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFcIdx((i) => (i - 1 + ORIGINAL_WORDS.length) % ORIGINAL_WORDS.length);
                    setFcFlipped(false);
                  }}
                  className="px-3.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFcIdx((i) => (i + 1) % ORIGINAL_WORDS.length);
                    setFcFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                >
                  Próximo cartão
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {practiceMode === 'quiz' && currentQuiz && (
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-gold-700 dark:text-gold-300">
                  Questão {(quizIdx % ORIGINAL_LANGUAGES_QUIZ.length) + 1} de{' '}
                  {ORIGINAL_LANGUAGES_QUIZ.length} · {currentQuiz.language}
                </span>
                <span className="font-mono tabular-nums">Acertos: {quizScore}</span>
              </div>
              <h3 className="font-editorial text-lg font-semibold text-navy-950 dark:text-white leading-snug">
                {currentQuiz.prompt}
              </h3>
              <div className="space-y-2">
                {currentQuiz.options.map((opt, idx) => {
                  const answered = quizSelected !== null;
                  const right = idx === currentQuiz.correctIndex;
                  const picked = quizSelected === idx;
                  let cls =
                    'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D1626] hover:border-gold-400';
                  if (answered) {
                    if (right) {
                      cls =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                    } else if (picked) {
                      cls =
                        'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setQuizSelected(idx);
                        if (idx === currentQuiz.correctIndex) {
                          setQuizScore((s) => s + 1);
                        }
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentQuiz.explanation}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-mono text-slate-500">
                      {currentQuiz.reference}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIdx((i) => (i + 1) % ORIGINAL_LANGUAGES_QUIZ.length);
                        setQuizSelected(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      Próxima questão
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {practiceMode === 'exercicios' && (
            <MinistryExercisesV040Panel kind="languages" />
          )}
        </div>
      )}
    </div>
  );
};
