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
  Compass,
  Download,
  GraduationCap,
  MapPin,
  Mic2,
  Plus,
  Scale,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { ArrowCarousel } from './ArrowCarousel';
import { InlineDomainQuiz } from './InlineDomainQuiz';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { buildProgressShareInput } from '../utils/shareBuilders';
import { PREACHER_LESSONS, SAMPLE_SERMONS, SERMON_TYPES } from '../data/ministryData';
import {
  countCompletedPreacherStages,
  evaluateSermonDraft,
  PREACHER_COURSE_STAGES,
  type PreacherCourseStage,
} from '../data/preacherCourseData';
import { findPlaceInText } from '../engine/bibleLocationMap';
import { getDomainQuizQuestions } from '../engine/megaQuizBank';
import { parseBibleReference } from '../engine/scriptureParser';
import { getLocalDateKey } from '../utils/localDate';
import { makeStudyActionKey, type StudyRewardRequest } from '../utils/studyXp';
import { QuizAttempt, QuizQuestion, SermonOutline, TeolearnState } from '../types/teolearn';

interface PreacherModuleProps {
  state: TeolearnState;
  draftPreset?: { baseText: string; theme: string } | null;
  onBack: () => void;
  onSaveSermon: (sermon: SermonOutline) => void;
  onDeleteSermon: (id: string) => void;
  onClearPreset: () => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompletePreachingQuiz: (correctCount: number, totalCount: number) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenPerspectives?: () => void;
  onOpenOratory?: () => void;
}

const emptySermon = (baseText = '', theme = ''): SermonOutline => ({
  id: `sermon-${Date.now()}`,
  title: '',
  type: 'Expositivo',
  theme,
  baseText,
  objective: '',
  introduction: '',
  context: '',
  topics: [{ title: '', subtopics: '' }],
  crossRefs: '',
  illustrations: '',
  applications: '',
  conclusion: '',
  updatedAt: getLocalDateKey(),
});

const PERSPECTIVE_PREACHING_GUIDE = [
  {
    id: 'pp-1',
    title: '1. Respeite o sentido primário antes de abrir ângulos',
    body: 'Antes de apresentar aplicações criativas, estabeleça claramente o que o autor inspirado disse aos primeiros leitores (exegese).',
    ref: 'Neemias 8:8; 2 Timóteo 2:15',
  },
  {
    id: 'pp-2',
    title: '2. Observe os personagens e vozes do mesmo texto',
    body: 'Em João 13:1–17, por exemplo, há o ângulo do cuidado sacrificial de Cristo, o desconforto de Pedro em receber graça e o chamado ao serviço mútuo.',
    ref: 'João 13:1–17',
  },
  {
    id: 'pp-3',
    title: '3. Evite eisegese e alegorias inventadas',
    body: 'Nunca force significados secretos sobre números, cores ou objetos sem apoio explícito do contexto ou de outra passagem clara.',
    ref: '1 Coríntios 4:6; Atos 17:11',
  },
  {
    id: 'pp-4',
    title: '4. Conecte à Nova Aliança e a Cristo',
    body: 'Mostre com honestidade como promessas, leis e narrativas do AT apontam para Jesus e se iluminam no Novo Testamento.',
    ref: 'Lucas 24:27; Mateus 5:17',
  },
];

export const PreacherModule: React.FC<PreacherModuleProps> = ({
  state,
  draftPreset,
  onBack,
  onSaveSermon,
  onDeleteSermon,
  onClearPreset,
  onRecordAttempt,
  onCompletePreachingQuiz,
  onCompleteStudyReward,
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenPerspectives,
  onOpenOratory,
}) => {
  const [tab, setTab] = useState<'trilha' | 'modelos' | 'construtor' | 'biblioteca' | 'tipos' | 'quiz'>(
    draftPreset ? 'construtor' : 'trilha'
  );
  const [showMenu, setShowMenu] = useState(false);
  const [draft, setDraft] = useState<SermonOutline>(() =>
    emptySermon(draftPreset?.baseText ?? '', draftPreset?.theme ?? '')
  );
  const [savedMsg, setSavedMsg] = useState('');
  const [formErr, setFormErr] = useState('');
  const [lessonIdx, setLessonIdx] = useState(0);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeStage, setActiveStage] = useState<PreacherCourseStage | null>(null);
  const [stageAnswer, setStageAnswer] = useState<number | null>(null);
  const [activityChecked, setActivityChecked] = useState(false);
  const [showLegacyGuide, setShowLegacyGuide] = useState(false);

  const preachingQuestions = useMemo(() => getDomainQuizQuestions('pregacao'), []);
  const rewardedSet = useMemo(() => new Set(state.rewardedActionIds ?? []), [state.rewardedActionIds]);
  const courseStats = useMemo(
    () => countCompletedPreacherStages(state.rewardedActionIds),
    [state.rewardedActionIds],
  );
  const draftRubric = useMemo(() => evaluateSermonDraft(draft), [draft]);
  const userSermonsCount = useMemo(
    () => state.sermons.filter((s) => !s.isSample).length,
    [state.sermons],
  );

  const isStageDone = (stageId: string) =>
    rewardedSet.has(makeStudyActionKey('preacher_stage', stageId));

  const tryAwardStage = (stage: PreacherCourseStage, answerIdx: number | null, checked: boolean) => {
    if (answerIdx === stage.exercise.correctIndex && checked && onCompleteStudyReward) {
      onCompleteStudyReward({
        category: 'preacher_stage',
        itemId: stage.id,
        title: `Escola do Pregador: Etapa ${stage.stageNumber}`,
        subtitle: stage.title,
        verified: true,
      });
    }
  };

  useEffect(() => {
    if (draftPreset) {
      setDraft(emptySermon(draftPreset.baseText, draftPreset.theme));
      setTab('construtor');
      onClearPreset();
    }
  }, [draftPreset, onClearPreset]);

  const linkedChapterId = useMemo(() => {
    const parsed = parseBibleReference(draft.baseText);
    return parsed ? `${parsed.bookId}-${parsed.chapter}` : null;
  }, [draft.baseText]);

  const linkedAtlasPlace = useMemo(
    () => findPlaceInText(`${draft.title} ${draft.baseText} ${draft.context}`),
    [draft.title, draft.baseText, draft.context]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.baseText.trim()) {
      setFormErr('Preencha pelo menos o título e o texto-base do sermão.');
      return;
    }
    setFormErr('');
    const saved: SermonOutline = {
      ...draft,
      title: draft.title.trim(),
      baseText: draft.baseText.trim(),
      updatedAt: getLocalDateKey(),
      isSample: false,
    };
    onSaveSermon(saved);
    setSavedMsg('Esboço salvo na sua Biblioteca em nuvem.');
    setTimeout(() => setSavedMsg(''), 4000);
  };

  const handleExportTxt = (s: SermonOutline) => {
    const content = [
      `Tevok — ESBOÇO DE SERMÃO (${s.type})`,
      `Título: ${s.title}`,
      `Texto-base: ${s.baseText}`,
      `Tema: ${s.theme}`,
      `Objetivo: ${s.objective}`,
      '',
      `INTRODUÇÃO:\n${s.introduction}`,
      '',
      `CONTEXTO:\n${s.context}`,
      '',
      'TÓPICOS:',
      ...s.topics.map((t, i) => `${i + 1}. ${t.title}\n   ${t.subtopics}`),
      '',
      `REFERÊNCIAS CRUZADAS: ${s.crossRefs}`,
      `ILUSTRAÇÕES: ${s.illustrations}`,
      `APLICAÇÕES: ${s.applications}`,
      `CONCLUSÃO: ${s.conclusion}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${s.title.toLowerCase().replace(/\s+/g, '-') || 'sermao'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const rich = (text: string, enableGloss = state.preferences.glossaryPopovers) => (
    <RichBibleText
      text={text}
      translation={state.preferences.defaultTranslation}
      enableGlossary={enableGloss}
      enableScripture={state.preferences.scripturePopovers}
      enableEntities
      enableOriginalWords
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">Escola do Pregador</h1>
          <InfoPopover
            title="Homilética e Sermões"
            body={`${PREACHER_LESSONS.length} passos práticos, ${SAMPLE_SERMONS.length} modelos comentados, ${SERMON_TYPES.length} tipos de sermão, construtor de esboços e ${preachingQuestions.length} questões.`}
            align="left"
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'pregador',
              moduleLabel: 'Escola do Pregador',
              kicker: 'Homilética e Exposição Bíblica',
              title: 'Jornada na Escola do Pregador',
              summary: 'Progresso real no curso de homilética bíblica, preparação de sermões e exposição fiel das Escrituras no Tevok.',
              completedCount: courseStats.completed,
              totalCount: courseStats.total,
              unitLabel: 'etapas concluídas',
              highlightNote:
                userSermonsCount > 0
                  ? `${userSermonsCount} esboço(s) de sermão criado(s) no construtor do Tevok.`
                  : undefined,
              badgeIcon: 'graduation',
              extraMetrics:
                userSermonsCount > 0
                  ? [{ id: 'sermons', label: 'Esboços', value: `${userSermonsCount}`, defaultEnabled: true }]
                  : undefined,
            })}
            variant="icon"
            label="Compartilhar progresso na Escola do Pregador"
            testId="preacher-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Alternar seção do pregador"
            title="Escolher seção"
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              showMenu
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
            }`}
          >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="capitalize hidden sm:inline">{tab}</span>
        </button>
        </div>
      </div>

      {showMenu && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-2 bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm animate-pop-in">
          {[
            { id: 'trilha' as const, label: `Curso (${courseStats.completed}/10)` },
            { id: 'construtor' as const, label: 'Construtor & Estúdio' },
            { id: 'modelos' as const, label: `Modelos (${SAMPLE_SERMONS.length})` },
            { id: 'biblioteca' as const, label: `Biblioteca (${state.sermons.length})` },
            { id: 'tipos' as const, label: `Tipos (${SERMON_TYPES.length})` },
            { id: 'quiz' as const, label: `Quiz (${preachingQuestions.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setActiveStage(null);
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

      {/* CURSO PROGRESSIVO DE 10 ETAPAS DO PREGADOR */}
      {tab === 'trilha' && (
        <div className="space-y-4" data-testid="preacher-10-stage-course">
          {activeStage ? (
            <article
              data-testid="preacher-stage-reader"
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveStage(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar às 10 etapas
                </button>
                <span className="font-mono text-xs text-slate-500">
                  Etapa {activeStage.stageNumber} de 10 · ~{activeStage.durationMin} min
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white">
                    {activeStage.stageNumber}. {activeStage.title}
                  </h2>
                  {isStageDone(activeStage.id) && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-medium text-gold-700 dark:text-gold-300">
                  {activeStage.subtitle}
                </p>
              </div>

              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {rich(activeStage.explanation)}
              </div>

              {/* Biblical Foundation */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                    Fundamentação Bíblica
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {rich(activeStage.biblicalFoundation.references.join(' · '), false)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {rich(activeStage.biblicalFoundation.summary)}
                </p>
              </div>

              {/* Concrete Examples */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Exemplos Práticos
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {activeStage.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1626] p-3.5 space-y-1"
                    >
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-200">
                        {ex.label}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rich(ex.detail)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Exercise + Completion Activity */}
              <div className="rounded-2xl border border-gold-300/60 dark:border-gold-500/30 bg-gold-50/40 dark:bg-gold-500/[0.06] p-4 space-y-3.5">
                <div className="text-xs font-semibold text-navy-950 dark:text-gold-200 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                  Exercício de fixação e atividade de conclusão
                </div>
                <p className="text-sm font-medium text-navy-950 dark:text-white">
                  {activeStage.exercise.prompt}
                </p>
                <div className="space-y-2">
                  {activeStage.exercise.options.map((opt, idx) => {
                    const picked = stageAnswer === idx;
                    const right = idx === activeStage.exercise.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] hover:border-gold-400';
                    if (stageAnswer !== null) {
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
                        onClick={() => {
                          setStageAnswer(idx);
                          tryAwardStage(activeStage, idx, activityChecked);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {stageAnswer !== null && (
                  <div className="rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-200">
                    {stageAnswer === activeStage.exercise.correctIndex
                      ? activeStage.exercise.feedback
                      : `${activeStage.exercise.feedback} Selecione a alternativa correta para liberar a conclusão.`}
                  </div>
                )}

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activityChecked || isStageDone(activeStage.id)}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setActivityChecked(next);
                      tryAwardStage(activeStage, stageAnswer, next);
                    }}
                    className="mt-0.5 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                  />
                  <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong>Atividade prática:</strong> {activeStage.completionActivity}
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-500">
                    {isStageDone(activeStage.id)
                      ? 'Etapa concluída e registrada (+14 XP).'
                      : 'Acerte o exercício e marque a atividade prática para concluir esta etapa.'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('construtor')}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Praticar no Construtor
                    </button>
                    {activeStage.stageNumber < 10 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextStage = PREACHER_COURSE_STAGES[activeStage.stageNumber];
                          if (nextStage) {
                            setActiveStage(nextStage);
                            setStageAnswer(null);
                            setActivityChecked(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Próxima etapa
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <>
              {/* Hero 10-Stage Course Overview */}
              <section className="rounded-2xl bg-[#0D192B] border border-white/10 text-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-xl">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C56E]">
                      Curso Progressivo de Formação de Pregadores
                    </div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                      10 etapas da exegese bíblica à entrega do sermão
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Cada etapa une fundamento bíblico, exemplos reais, exercício de verificação e
                      prática guiada no Estúdio de Sermões.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setTab('construtor')}
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-semibold hover:brightness-105 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      Estúdio de Sermões ({userSermonsCount})
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Progresso do curso</span>
                    <span className="font-mono font-semibold text-[#E6C56E] tabular-nums">
                      {courseStats.completed}/10 etapas ({courseStats.percent}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#C89E3C] rounded-full transition-all"
                      style={{ width: `${Math.max(4, courseStats.percent)}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* 10 Progressive Stages Grid */}
              <div className="grid sm:grid-cols-2 gap-3">
                {PREACHER_COURSE_STAGES.map((stage) => {
                  const done = isStageDone(stage.id);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      data-testid={`preacher-stage-${stage.stageNumber}`}
                      onClick={() => {
                        setActiveStage(stage);
                        setStageAnswer(null);
                        setActivityChecked(false);
                      }}
                      className={`text-left rounded-2xl border p-4 space-y-2 transition-colors cursor-pointer group ${
                        done
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-400/50'
                          : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">
                          Etapa {stage.stageNumber} de 10
                        </span>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <span className="font-mono text-slate-400">~{stage.durationMin} min</span>
                        )}
                      </div>
                      <h3 className="font-editorial text-base font-semibold text-navy-950 dark:text-white leading-snug">
                        {stage.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {stage.subtitle}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-xs font-semibold text-navy-900 dark:text-gold-300">
                        <span>{done ? 'Revisar etapa' : 'Iniciar etapa'}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Contextual Bridge to Oratory (Zero duplication!) */}
              {onOpenOratory && (
                <section
                  data-testid="preacher-to-oratory-bridge"
                  className="rounded-2xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-navy-900 dark:bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
                      <Mic2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-navy-950 dark:text-white">
                        Quer treinar dicção, respiração, pausas e postura?
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        A técnica vocal e corporal fica dedicada no módulo Oratória para complementar sua preparação.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenOratory}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl border border-gold-400/60 bg-white dark:bg-[#111C30] text-xs font-semibold text-navy-950 dark:text-gold-300 hover:border-gold-400 cursor-pointer shrink-0"
                  >
                    Abrir módulo Oratória
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </section>
              )}

              {/* Collapsible Legacy Homiletics Carousel + Perspectives Guide */}
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showLegacyGuide}
                  onClick={() => setShowLegacyGuide((v) => !v)}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Scale className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-navy-950 dark:text-white">
                        Guia Complementar de Homilética e Perspectivas ({PREACHER_LESSONS.length} fichas)
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Referência rápida para consultar ângulos bíblicos sem cair em eisegese
                      </div>
                    </div>
                  </div>
                  {showLegacyGuide ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {showLegacyGuide && (
                  <div className="px-4 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <ArrowCarousel
                      items={PREACHER_LESSONS}
                      controlledIndex={lessonIdx}
                      onIndexChange={setLessonIdx}
                      ariaLabel="Fichas complementares de homilética"
                      hideHeader
                      renderItem={(pl) => (
                        <div className="bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                          <div className="text-xs text-gold-700 dark:text-gold-300 font-semibold">
                            Ficha {lessonIdx + 1} de {PREACHER_LESSONS.length}
                          </div>
                          <h3 className="font-editorial text-xl font-semibold">{pl.title}</h3>
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {rich(pl.summary)}
                          </p>
                          <div className="space-y-1.5">
                            {pl.points.map((pt) => (
                              <div key={pt} className="text-xs text-slate-600 dark:text-slate-300">
                                · {rich(pt)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    />
                    <div className="grid sm:grid-cols-2 gap-3">
                      {PERSPECTIVE_PREACHING_GUIDE.map((g) => (
                        <div
                          key={g.id}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-1"
                        >
                          <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                            {rich(g.ref, false)}
                          </div>
                          <h4 className="text-xs sm:text-sm font-semibold">{g.title}</h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {rich(g.body)}
                          </p>
                        </div>
                      ))}
                    </div>
                    {onOpenPerspectives && (
                      <button
                        type="button"
                        onClick={onOpenPerspectives}
                        className="px-3.5 py-2 rounded-xl border border-gold-400/50 bg-gold-50 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 cursor-pointer"
                      >
                        Abrir módulo Perspectivas Teológicas →
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* EXEMPLOS REAIS DE SERMÕES */}
      {tab === 'modelos' && (
        <ArrowCarousel
          items={SAMPLE_SERMONS}
          controlledIndex={sampleIdx}
          onIndexChange={setSampleIdx}
          ariaLabel="Exemplos reais de sermões"
          title="Sermões-modelo analisados"
          subtitle="Arraste para estudar cada estrutura expositiva e devocional"
          renderItem={(s) => {
            const ch = parseBibleReference(s.baseText);
            const loc = findPlaceInText(`${s.title} ${s.baseText} ${s.context}`);
            return (
              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                      {s.type} · {rich(s.baseText, false)}
                    </div>
                    <h2 className="font-editorial text-2xl font-semibold mt-0.5">{s.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.theme}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ch && onOpenBibleChapter && (
                      <button
                        type="button"
                        onClick={() => onOpenBibleChapter(`${ch.bookId}-${ch.chapter}`)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-gold-500" />
                        Ler passagem
                      </button>
                    )}
                    {loc && onOpenAtlasPlace && (
                      <button
                        type="button"
                        onClick={() => onOpenAtlasPlace(loc.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gold-500" />
                        Atlas: {loc.name}
                      </button>
                    )}
                  </div>
                </header>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800">
                    <div className="font-semibold mb-1">Introdução</div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rich(s.introduction)}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800">
                    <div className="font-semibold mb-1">Contexto histórico</div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rich(s.context)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold">Estrutura de tópicos</div>
                  {s.topics.map((t, i) => (
                    <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                      <div className="font-semibold">{t.title}</div>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">{t.subtopics}</p>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-300 mb-0.5">Aplicações</div>
                    <p className="text-slate-700 dark:text-slate-200">{rich(s.applications)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700">
                    <div className="font-semibold text-navy-900 dark:text-gold-300 mb-0.5">Conclusão</div>
                    <p className="text-slate-700 dark:text-slate-200">{rich(s.conclusion)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500">
                    Referências: {rich(s.crossRefs, false)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({ ...s, id: `sermon-${Date.now()}`, isSample: false });
                      setTab('construtor');
                    }}
                    className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    Usar como base no Construtor
                  </button>
                </div>
              </article>
            );
          }}
        />
      )}

      {/* CONSTRUTOR DE SERMÕES INTEGRADO */}
      {tab === 'construtor' && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">Construtor de sermões</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Conectado à Bíblia, ao Atlas e às Perspectivas para preparar mensagens sólidas com sincronização na nuvem.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {linkedChapterId && onOpenBibleChapter && (
                <button
                  type="button"
                  onClick={() => onOpenBibleChapter(linkedChapterId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-gold-500" />
                  Abrir passagem
                </button>
              )}
              {linkedAtlasPlace && onOpenAtlasPlace && (
                <button
                  type="button"
                  onClick={() => onOpenAtlasPlace(linkedAtlasPlace.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-gold-500" />
                  Atlas: {linkedAtlasPlace.name}
                </button>
              )}
              {onOpenPerspectives && (
                <button
                  type="button"
                  onClick={onOpenPerspectives}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 text-gold-500" />
                  Perspectivas
                </button>
              )}
              <button
                type="button"
                onClick={() => setDraft(emptySermon())}
                className="text-xs font-medium text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Novo em branco
              </button>
            </div>
          </div>

          {formErr && (
            <div role="alert" className="text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-2.5">
              {formErr}
            </div>
          )}
          {savedMsg && (
            <div className="text-sm text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg px-4 py-2.5">
              {savedMsg}
            </div>
          )}

          {/* Guided Structural Feedback Rubric */}
          <div
            data-testid="sermon-rubric-panel"
            className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-navy-950 dark:text-gold-200">
                Orientação estrutural · {draftRubric.readinessLabel}
              </span>
              <span className="font-mono font-semibold tabular-nums text-gold-700 dark:text-gold-300">
                {draftRubric.metCount}/{draftRubric.totalChecks} critérios ({draftRubric.scorePercent}%)
              </span>
            </div>
            <div className="h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  draftRubric.scorePercent >= 75 ? 'bg-emerald-500' : 'bg-gold-500'
                }`}
                style={{ width: `${Math.max(4, draftRubric.scorePercent)}%` }}
              />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-1.5 text-[11px]">
              {draftRubric.checks.map((ck) => (
                <div
                  key={ck.key}
                  title={ck.tip}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${
                    ck.met
                      ? 'border-emerald-300/60 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${ck.met ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`}
                  />
                  <span className="truncate">{ck.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label htmlFor="sm-title" className="block text-xs font-medium mb-1">Título do sermão *</label>
              <input id="sm-title" type="text" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Ex.: A Água Viva em Sicar" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-base" className="block text-xs font-medium mb-1">Texto-base *</label>
              <input id="sm-base" type="text" value={draft.baseText} onChange={(e) => setDraft({ ...draft, baseText: e.target.value })} placeholder="Ex.: João 4:1–26" className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-type" className="block text-xs font-medium mb-1">Tipo</label>
              <select id="sm-type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as SermonOutline['type'] })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm">
                {SERMON_TYPES.map((st) => <option key={st.type} value={st.type}>{st.type}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sm-theme" className="block text-xs font-medium mb-1">Tema central</label>
              <input id="sm-theme" type="text" value={draft.theme} onChange={(e) => setDraft({ ...draft, theme: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-obj" className="block text-xs font-medium mb-1">Objetivo pastoral</label>
              <input id="sm-obj" type="text" value={draft.objective} onChange={(e) => setDraft({ ...draft, objective: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sm-intro" className="block text-xs font-medium mb-1">Introdução</label>
              <textarea id="sm-intro" rows={3} value={draft.introduction} onChange={(e) => setDraft({ ...draft, introduction: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-ctx" className="block text-xs font-medium mb-1">Contexto histórico e literário</label>
              <textarea id="sm-ctx" rows={3} value={draft.context} onChange={(e) => setDraft({ ...draft, context: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Tópicos e subtópicos</span>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, topics: [...draft.topics, { title: '', subtopics: '' }] })}
                className="inline-flex items-center gap-1 text-xs font-medium text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar tópico
              </button>
            </div>
            {draft.topics.map((topic, i) => (
              <div key={i} className="grid sm:grid-cols-12 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  value={topic.title}
                  onChange={(e) => {
                    const next = [...draft.topics];
                    next[i] = { ...next[i], title: e.target.value };
                    setDraft({ ...draft, topics: next });
                  }}
                  placeholder={`Tópico ${i + 1}`}
                  className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                />
                <input
                  type="text"
                  value={topic.subtopics}
                  onChange={(e) => {
                    const next = [...draft.topics];
                    next[i] = { ...next[i], subtopics: e.target.value };
                    setDraft({ ...draft, topics: next });
                  }}
                  placeholder="Subtópicos e observações do texto"
                  className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                />
                {draft.topics.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, topics: draft.topics.filter((_, idx) => idx !== i) })}
                    className="sm:col-span-1 flex items-center justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label={`Remover tópico ${i + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sm-cross" className="block text-xs font-medium mb-1">Referências cruzadas</label>
              <input id="sm-cross" type="text" value={draft.crossRefs} onChange={(e) => setDraft({ ...draft, crossRefs: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-ill" className="block text-xs font-medium mb-1">Ilustrações</label>
              <input id="sm-ill" type="text" value={draft.illustrations} onChange={(e) => setDraft({ ...draft, illustrations: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sm-app" className="block text-xs font-medium mb-1">Aplicações práticas</label>
              <textarea id="sm-app" rows={2} value={draft.applications} onChange={(e) => setDraft({ ...draft, applications: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
            <div>
              <label htmlFor="sm-conc" className="block text-xs font-medium mb-1">Conclusão</label>
              <textarea id="sm-conc" rows={2} value={draft.conclusion} onChange={(e) => setDraft({ ...draft, conclusion: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm" />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleExportTxt(draft)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Exportar .txt
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer"
            >
              Salvar esboço
            </button>
          </div>
        </form>
      )}

      {/* BIBLIOTECA */}
      {tab === 'biblioteca' && (
        state.sermons.length === 0 ? (
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
            <h3 className="font-editorial text-xl font-semibold">Nenhum esboço criado ainda</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Seu espaço de esboços começa limpo para você escrever suas próprias pregações ou partir de um modelo de estudo.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTab('construtor')}
                className="px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Criar primeiro esboço
              </button>
              <button
                type="button"
                onClick={() => setTab('modelos')}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Ver modelos de referência
              </button>
            </div>
          </div>
        ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {state.sermons.map((s) => (
            <div key={s.id} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {s.type} · {rich(s.baseText, false)} · {s.isSample ? 'Modelo de estudo' : 'Autoral'}
                </div>
                <h3 className="font-editorial text-xl font-semibold">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{s.theme}</p>
                <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                  {s.topics.map((t, i) => (
                    <li key={i}>· {t.title}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setDraft({ ...s });
                    setTab('construtor');
                  }}
                  className="text-xs font-semibold text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  Abrir / Editar no Construtor
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleExportTxt(s)}
                    className="text-xs text-slate-500 hover:text-navy-900 dark:hover:text-white cursor-pointer"
                  >
                    Exportar
                  </button>
                  {!s.isSample && (
                    <button
                      type="button"
                      onClick={() => onDeleteSermon(s.id)}
                      className="text-xs text-rose-600 hover:underline cursor-pointer"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        )
      )}

      {/* TIPOS DE SERMÃO */}
      {tab === 'tipos' && (
        <div className="grid md:grid-cols-2 gap-4">
          {SERMON_TYPES.map((st) => (
            <div key={st.type} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
              <h3 className="font-editorial text-xl font-semibold">{st.type}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{st.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* QUIZ DE PREGAÇÃO */}
      {tab === 'quiz' && (
        <InlineDomainQuiz
          title="Quiz de Pregação e Homilética"
          subtitle="Exegese vs. eisegese, exposição, estrutura e aplicações fiéis"
          questions={preachingQuestions}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          soundEffects={state.preferences.soundEffects}
          completedCount={state.preachingQuizzesCompleted ?? 0}
          onRecordAttempt={onRecordAttempt}
          onCompleteSession={onCompletePreachingQuiz}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      )}
      <MinistryExercisesV040Panel kind="preaching" />
    </div>
  );
};
