import React, { useEffect, useMemo, useState } from 'react';
import { MinistryExercisesV040Panel } from './MinistryExercisesV040Panel';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  GraduationCap,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Wind,
} from 'lucide-react';
import { ArrowCarousel } from './ArrowCarousel';
import { InlineDomainQuiz } from './InlineDomainQuiz';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { buildProgressShareInput } from '../utils/shareBuilders';
import { ORATORY_EXERCISES, ORATORY_LESSONS } from '../data/ministryData';
import {
  computeOratoryEvolution,
  ORATORY_COURSE_STAGES,
  type OratoryCourseStage,
} from '../data/oratoryCourseData';
import { getDomainQuizQuestions } from '../engine/megaQuizBank';
import { getLocalDateKey } from '../utils/localDate';
import { makeStudyActionKey, type StudyRewardRequest } from '../utils/studyXp';
import { ClassSimulation, QuizAttempt, QuizQuestion, TeolearnState } from '../types/teolearn';

interface OratoryModuleProps {
  state: TeolearnState;
  onBack: () => void;
  onSaveSimulation: (sim: ClassSimulation) => void;
  onCompleteDrill: (exerciseTitle: string, rubricAvg: number) => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteOratoryQuiz: (correctCount: number, totalCount: number) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenPreacher?: () => void;
}

export const OratoryModule: React.FC<OratoryModuleProps> = ({
  state,
  onBack,
  onSaveSimulation,
  onCompleteDrill,
  onRecordAttempt,
  onCompleteOratoryQuiz,
  onCompleteStudyReward,
  onOpenBibleChapter,
  onOpenPreacher,
}) => {
  const [tab, setTab] = useState<'aulas' | 'exercicios' | 'simulador' | 'quiz'>('aulas');
  const [showMenu, setShowMenu] = useState(false);
  const [lessonIdx, setLessonIdx] = useState(0);
  const [activeStage, setActiveStage] = useState<OratoryCourseStage | null>(null);
  const [stageAnswer, setStageAnswer] = useState<number | null>(null);
  const [challengeDone, setChallengeDone] = useState(false);
  const [showQuickLessons, setShowQuickLessons] = useState(false);

  const [activeExId, setActiveExId] = useState(ORATORY_EXERCISES[0].id);
  const activeEx = ORATORY_EXERCISES.find((e) => e.id === activeExId) ?? ORATORY_EXERCISES[0];
  const [secondsLeft, setSecondsLeft] = useState(activeEx.durationSec);
  const [running, setRunning] = useState(false);
  const [drillRubric, setDrillRubric] = useState({ voz: 4, pausas: 3, clareza: 4, calma: 4 });
  const [drillSavedMsg, setDrillSavedMsg] = useState('');

  const [simTitle, setSimTitle] = useState('');
  const [simRef, setSimRef] = useState('');
  const [simObj, setSimObj] = useState('');
  const [simIntro, setSimIntro] = useState('');
  const [simDev, setSimDev] = useState('');
  const [simQ, setSimQ] = useState('');
  const [simConc, setSimConc] = useState('');
  const [evalScores, setEvalScores] = useState({ clareza: 4, estrutura: 4, objetividade: 3, fidelidade: 5 });
  const [simMsg, setSimMsg] = useState('');

  const oratoryQuestions = useMemo(() => getDomainQuizQuestions('oratoria'), []);
  const rewardedSet = useMemo(() => new Set(state.rewardedActionIds ?? []), [state.rewardedActionIds]);
  const evolution = useMemo(() => computeOratoryEvolution(state), [state]);

  const isStageDone = (stageId: string) =>
    rewardedSet.has(makeStudyActionKey('oratory_stage', stageId));

  const tryAwardStage = (stage: OratoryCourseStage, answerIdx: number | null, checked: boolean) => {
    if (answerIdx === stage.exercise.correctIndex && checked && onCompleteStudyReward) {
      onCompleteStudyReward({
        category: 'oratory_stage',
        itemId: stage.id,
        title: `Oratória: Etapa ${stage.stageNumber}`,
        subtitle: stage.title,
        verified: true,
      });
    }
  };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleFinishDrill = () => {
    setRunning(false);
    const avg = (drillRubric.voz + drillRubric.pausas + drillRubric.clareza + drillRubric.calma) / 4;
    onCompleteDrill(activeEx.title, avg);
    setDrillSavedMsg(`Treino registrado! Média: ${avg.toFixed(1)}/5 (+10 XP).`);
    setTimeout(() => setDrillSavedMsg(''), 4000);
  };

  const handleSaveSim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim()) return;
    onSaveSimulation({
      id: `sim-${Date.now()}`,
      title: simTitle.trim(),
      reference: simRef.trim() || 'João 4:24',
      objective: simObj.trim(),
      introduction: simIntro.trim(),
      development: simDev.trim(),
      questions: simQ.trim(),
      conclusion: simConc.trim(),
      selfEvaluation: evalScores,
      durationSeconds: activeEx.durationSec - secondsLeft,
      createdAt: getLocalDateKey(),
    });
    setSimTitle('');
    setSimRef('');
    setSimObj('');
    setSimIntro('');
    setSimDev('');
    setSimQ('');
    setSimConc('');
    setSimMsg('Plano de aula salvo localmente!');
    setTimeout(() => setSimMsg(''), 4000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">Oratória</h1>
          <InfoPopover
            title="Escola de Oratória"
            body={`Curso progressivo em ${ORATORY_COURSE_STAGES.length} etapas práticas, ${ORATORY_EXERCISES.length} treinos cronometrados, simulador de aula e ${oratoryQuestions.length} questões. Você concluiu ${evolution.completedStages}/${evolution.totalStages} etapas e ${evolution.drillsCompleted} treinos.`}
            align="left"
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'oratoria',
              moduleLabel: 'Oratória e Comunicação',
              kicker: evolution.stageLabel,
              title: 'Evolução na Escola de Oratória',
              summary: 'Treinamento prático de comunicação bíblica clara, natural e edificante no Tevok.',
              completedCount: evolution.completedStages,
              totalCount: evolution.totalStages,
              unitLabel: 'etapas concluídas',
              highlightNote: `${evolution.drillsCompleted} treino(s) cronometrado(s) e ${state.classSimulations.length} plano(s) de aula registrados.`,
              badgeIcon: 'graduation',
              extraMetrics:
                evolution.drillsCompleted > 0
                  ? [{ id: 'drills', label: 'Treinos', value: `${evolution.drillsCompleted}`, defaultEnabled: true }]
                  : undefined,
            })}
            variant="icon"
            label="Compartilhar progresso em Oratória"
            testId="oratory-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Alternar seção de oratória"
            title="Escolher seção"
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              showMenu
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="capitalize hidden sm:inline">
              {tab === 'aulas' ? 'Curso' : tab === 'exercicios' ? 'Treino' : tab === 'simulador' ? 'Simulador' : 'Quiz'}
            </span>
          </button>
        </div>
      </div>

      {showMenu && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-2 bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm animate-pop-in">
          {[
            { id: 'aulas' as const, label: `Curso (${evolution.completedStages}/${evolution.totalStages})` },
            { id: 'exercicios' as const, label: `Treinos (${ORATORY_EXERCISES.length})` },
            { id: 'simulador' as const, label: `Simulador (${state.classSimulations.length})` },
            { id: 'quiz' as const, label: `Quiz (${oratoryQuestions.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setShowMenu(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* PROGRESSIVE ORATORY COURSE + EVOLUTION TRACKING */}
      {tab === 'aulas' && (
        <div className="space-y-4" data-testid="oratory-course-panel">
          {!activeStage ? (
            <>
              {/* Evolution Summary Hero */}
              <div className="bg-[#0C1829] text-white border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-xl">
                    <div className="text-xs font-semibold text-[#DFB858] flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Formação Prática em Oratória · {evolution.stageLabel}</span>
                    </div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                      Comunicação clara, natural e progressiva
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Domine dicção, respiração, ritmo, postura, controle do nervosismo e organização de ideias em {ORATORY_COURSE_STAGES.length} etapas práticas, integradas aos treinos cronometrados e ao simulador.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-mono tabular-nums font-bold text-[#DFB858]">
                      {evolution.overallScore}%
                    </div>
                    <div className="text-[11px] text-slate-400">Evolução geral</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                    <div className="text-sm font-mono tabular-nums font-semibold text-white">
                      {evolution.completedStages}/{evolution.totalStages}
                    </div>
                    <div className="text-[11px] text-slate-400">Etapas</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                    <div className="text-sm font-mono tabular-nums font-semibold text-white">
                      {evolution.drillsCompleted}
                    </div>
                    <div className="text-[11px] text-slate-400">Treinos</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
                    <div className="text-sm font-mono tabular-nums font-semibold text-white">
                      {evolution.simulationsCount}
                    </div>
                    <div className="text-[11px] text-slate-400">Simulações</div>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#DFB858] transition-all duration-300"
                    style={{ width: `${evolution.overallScore}%` }}
                  />
                </div>
              </div>

              {/* 8 Progressive Stages List */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {ORATORY_COURSE_STAGES.map((stage) => {
                  const done = isStageDone(stage.id);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      data-testid={`oratory-stage-${stage.stageNumber}`}
                      onClick={() => {
                        setActiveStage(stage);
                        setStageAnswer(null);
                        setChallengeDone(done);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        done
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/50 hover:border-emerald-400'
                          : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-[11px] font-semibold">
                          <span className="font-mono text-gold-700 dark:text-gold-300">
                            Etapa {String(stage.stageNumber).padStart(2, '0')}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-slate-400 truncate">
                            {stage.focusArea}
                          </span>
                        </div>
                        <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white leading-snug">
                          {stage.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {stage.explanation}
                        </p>
                      </div>
                      <div className="shrink-0 mt-1">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Contextual Bridge to Preacher Module */}
              {onOpenPreacher && (
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-navy-900/10 dark:bg-gold-400/15 text-navy-900 dark:text-gold-300 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-navy-900 dark:text-white">
                        Quer aplicar sua comunicação na pregação bíblica?
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Use o módulo Pregador para estruturar sermões fiéis ao texto e aplicar técnicas de oratória no púlpito.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="oratory-open-preacher"
                    onClick={onOpenPreacher}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-400/70 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer shrink-0"
                  >
                    <span>Abrir Pregador</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Quick Calm Protocol + Collapsible Legacy Quick Lessons */}
              <div className="bg-[#0C1829] text-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-4 border border-gold-400/20">
                <div className="w-10 h-10 rounded-xl bg-gold-400/20 text-gold-300 flex items-center justify-center shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 basis-[200px] space-y-0.5">
                  <div className="text-xs font-semibold text-gold-300">Protocolo rápido contra nervosismo (4-4-4)</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Antes de falar: inspire por 4s pelo nariz expandindo o abdômen, segure 4s e solte devagar por 4s. Repita 3 vezes lembrando que seu papel é servir os ouvintes.
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowQuickLessons((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs font-semibold text-navy-900 dark:text-gold-300 hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                >
                  <span>Guias rápidos de consulta ({ORATORY_LESSONS.length} fichas práticas)</span>
                  {showQuickLessons ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showQuickLessons && (
                  <div className="p-4 pt-0">
                    <ArrowCarousel
                      items={ORATORY_LESSONS}
                      controlledIndex={lessonIdx}
                      onIndexChange={setLessonIdx}
                      ariaLabel="Fichas rápidas de oratória"
                      hideHeader
                      renderItem={(ol) => (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-3">
                          <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                            Ficha {lessonIdx + 1} de {ORATORY_LESSONS.length}
                          </div>
                          <h3 className="font-editorial text-xl font-semibold">{ol.title}</h3>
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            <RichBibleText
                              text={ol.description}
                              translation={state.preferences.defaultTranslation}
                              enableGlossary={state.preferences.glossaryPopovers}
                              enableScripture={state.preferences.scripturePopovers}
                              enableEntities
                              enableOriginalWords
                              onOpenBibleChapter={onOpenBibleChapter}
                            />
                          </p>
                          <div className="space-y-1.5">
                            {ol.checklist.map((c) => (
                              <div
                                key={c}
                                className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                              >
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                <span>{c}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            /* ACTIVE STAGE READER + VERIFICATION + CHALLENGE */
            <div className="max-w-3xl mx-auto space-y-4" data-testid="oratory-stage-reader">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStage(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Todas as etapas</span>
                </button>
                <span className="text-xs font-mono text-gold-700 dark:text-gold-300 font-semibold">
                  Etapa {activeStage.stageNumber} de {ORATORY_COURSE_STAGES.length} · ~{activeStage.durationMin} min
                </span>
              </div>

              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
                <header className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    {activeStage.focusArea}
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
                    {activeStage.title}
                  </h2>
                </header>

                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  <RichBibleText
                    text={activeStage.explanation}
                    translation={state.preferences.defaultTranslation}
                    enableGlossary={state.preferences.glossaryPopovers}
                    enableScripture={state.preferences.scripturePopovers}
                    enableEntities
                    enableOriginalWords
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>

                <section className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-900 dark:text-gold-300">
                    Passos práticos para aplicar agora
                  </h3>
                  <div className="space-y-2">
                    {activeStage.practicalSteps.map((step, i) => (
                      <div
                        key={step}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                      >
                        <span className="font-mono text-xs font-bold text-gold-700 dark:text-gold-300 shrink-0">
                          {i + 1}.
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Practical real-life challenge */}
                <section className="p-4 rounded-xl bg-gold-50/70 dark:bg-gold-500/[0.08] border border-gold-200/80 dark:border-gold-500/25 space-y-2.5">
                  <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                    Desafio prático da etapa
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeStage.realLifeChallenge}
                  </p>
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-navy-900 dark:text-white cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={challengeDone}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setChallengeDone(checked);
                        tryAwardStage(activeStage, stageAnswer, checked);
                      }}
                      className="w-4 h-4 rounded accent-gold-500 cursor-pointer"
                    />
                    <span>Pratiquei ou me comprometo a realizar o desafio prático desta etapa</span>
                  </label>
                </section>

                {/* Verification Exercise */}
                <section className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-navy-900 dark:text-gold-300">
                    Verificação de aprendizagem
                  </div>
                  <p className="text-sm font-semibold text-navy-900 dark:text-white">
                    {activeStage.exercise.prompt}
                  </p>
                  <div className="space-y-2">
                    {activeStage.exercise.options.map((opt, idx) => {
                      const selected = stageAnswer === idx;
                      const correct = idx === activeStage.exercise.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setStageAnswer(idx);
                            tryAwardStage(activeStage, idx, challengeDone);
                          }}
                          className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
                            selected
                              ? correct
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-900 dark:text-rose-200'
                              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 hover:border-gold-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {stageAnswer !== null && (
                    <div
                      className={`p-3 rounded-xl text-xs leading-relaxed ${
                        stageAnswer === activeStage.exercise.correctIndex
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                          : 'bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      {stageAnswer === activeStage.exercise.correctIndex
                        ? activeStage.exercise.feedback
                        : 'Revise o princípio desta etapa e tente novamente para fixar a técnica.'}
                    </div>
                  )}
                </section>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('exercicios')}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
                    >
                      Abrir treino cronometrado
                    </button>
                  </div>
                  {isStageDone(activeStage.id) ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Etapa concluída e registrada
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Acerte a verificação e marque o desafio para concluir (+18 XP)
                    </span>
                  )}
                </footer>
              </article>
            </div>
          )}
        </div>
      )}

      {/* EXERCÍCIOS CRONOMETRADOS + RUBRICA */}
      {tab === 'exercicios' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2">
            {ORATORY_EXERCISES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setActiveExId(ex.id);
                  setSecondsLeft(ex.durationSec);
                  setRunning(false);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  ex.id === activeEx.id
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-500/20 dark:border-gold-400'
                    : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="font-semibold text-sm">{ex.title}</div>
                <div className={`text-xs mt-1 ${ex.id === activeEx.id ? 'text-gold-300' : 'text-slate-500'}`}>
                  Tempo alvo: {formatTime(ex.durationSec)}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
            <h2 className="font-editorial text-2xl font-semibold">{activeEx.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md">
              <RichBibleText
                text={activeEx.instruction}
                translation={state.preferences.defaultTranslation}
                enableGlossary={state.preferences.glossaryPopovers}
                enableScripture={state.preferences.scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </p>
            <div className="font-mono text-5xl sm:text-6xl font-semibold tabular-nums text-navy-900 dark:text-gold-300">
              {formatTime(secondsLeft)}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer"
              >
                {running ? <><Pause className="w-4 h-4" /> Pausar</> : <><Play className="w-4 h-4" /> Iniciar treino</>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(activeEx.durationSec);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reiniciar
              </button>
            </div>

            {/* Autoavaliação (Rubrica) */}
            <div className="w-full pt-4 border-t border-slate-200 dark:border-slate-800 text-left space-y-3">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Rubrica de autoavaliação após falar (1 a 5)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {([
                  { key: 'voz', label: 'Voz/dicção' },
                  { key: 'pausas', label: 'Pausas/ritmo' },
                  { key: 'clareza', label: 'Clareza' },
                  { key: 'calma', label: 'Calma/postura' },
                ] as const).map((item) => (
                  <label key={item.key} className="text-xs block">
                    <span className="flex justify-between mb-1">
                      <span>{item.label}</span>
                      <span className="font-mono font-semibold">{drillRubric[item.key]}</span>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={drillRubric[item.key]}
                      onChange={(e) => setDrillRubric({ ...drillRubric, [item.key]: Number(e.target.value) })}
                      className="w-full accent-gold-500"
                    />
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {drillSavedMsg ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{drillSavedMsg}</span>
                ) : (
                  <span className="text-[11px] text-slate-500">Total concluídos: {state.oratoryDrillsCompleted ?? 0}</span>
                )}
                <button
                  type="button"
                  onClick={handleFinishDrill}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Concluir treino (+10 XP)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIMULADOR DE AULA */}
      {tab === 'simulador' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveSim} className="lg:col-span-7 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">Simulador de aula</h2>
            {simMsg && (
              <div className="text-sm text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-3 py-2">{simMsg}</div>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sim-title" className="block text-xs font-medium mb-1">Título da aula *</label>
                <input id="sim-title" required value={simTitle} onChange={(e) => setSimTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
              <div>
                <label htmlFor="sim-ref" className="block text-xs font-medium mb-1">Passagem bíblica</label>
                <input id="sim-ref" value={simRef} onChange={(e) => setSimRef(e.target.value)} placeholder="Ex.: João 4:1–26" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
            </div>
            <div>
              <label htmlFor="sim-obj" className="block text-xs font-medium mb-1">Objetivo de aprendizagem</label>
              <input id="sim-obj" value={simObj} onChange={(e) => setSimObj(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sim-intro" className="block text-xs font-medium mb-1">Introdução</label>
                <textarea id="sim-intro" rows={2} value={simIntro} onChange={(e) => setSimIntro(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
              <div>
                <label htmlFor="sim-dev" className="block text-xs font-medium mb-1">Desenvolvimento</label>
                <textarea id="sim-dev" rows={2} value={simDev} onChange={(e) => setSimDev(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sim-q" className="block text-xs font-medium mb-1">Perguntas para a turma</label>
                <textarea id="sim-q" rows={2} value={simQ} onChange={(e) => setSimQ(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
              <div>
                <label htmlFor="sim-conc" className="block text-xs font-medium mb-1">Conclusão prática</label>
                <textarea id="sim-conc" rows={2} value={simConc} onChange={(e) => setSimConc(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold">Autoavaliação objetiva (1 a 5)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['clareza', 'estrutura', 'objetividade', 'fidelidade'] as const).map((k) => (
                  <label key={k} className="text-xs block">
                    <span className="capitalize block mb-1">{k}: {evalScores[k]}</span>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={evalScores[k]}
                      onChange={(e) => setEvalScores({ ...evalScores, [k]: Number(e.target.value) })}
                      className="w-full accent-gold-500"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" className="px-6 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer">
              Salvar aula simulada
            </button>
          </form>

          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-editorial text-xl font-semibold">Aulas salvas ({state.classSimulations.length})</h3>
            {state.classSimulations.length === 0 ? (
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
                Preencha o formulário ao lado para registrar sua primeira simulação de aula.
              </div>
            ) : (
              state.classSimulations.map((sim) => (
                <div key={sim.id} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1.5">
                  <div className="text-xs text-slate-500">{sim.reference} · {sim.createdAt}</div>
                  <div className="font-semibold text-sm">{sim.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{sim.objective}</p>
                  <div className="text-[11px] font-mono text-gold-700 dark:text-gold-300 pt-1">
                    Clareza {sim.selfEvaluation.clareza}/5 · Estrutura {sim.selfEvaluation.estrutura}/5 · Fidelidade {sim.selfEvaluation.fidelidade}/5
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* QUIZ DE ORATÓRIA */}
      {tab === 'quiz' && (
        <InlineDomainQuiz
          title="Quiz de Oratória e Comunicação"
          subtitle="Voz, pausas, clareza, linguagem corporal e ensino participativo"
          questions={oratoryQuestions}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          soundEffects={state.preferences.soundEffects}
          completedCount={state.oratoryQuizzesCompleted ?? 0}
          onRecordAttempt={onRecordAttempt}
          onCompleteSession={onCompleteOratoryQuiz}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      )}
      <MinistryExercisesV040Panel kind="oratory" />
    </div>
  );
};
