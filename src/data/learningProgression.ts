import type { ModuleId, TeolearnState } from '../types/teolearn';

export interface ProgressionStageDef {
  stage: number; // 1..8
  code: string;
  title: string;
  focusSummary: string;
  suggestedModules: ModuleId[];
  recommendedTrack: string;
  evaluate: (state: TeolearnState, metrics: ProgressionSnapshotMetrics) => {
    completed: boolean;
    progressPercent: number;
    criteria: Array<{ label: string; current: number; target: number; done: boolean }>;
  };
}

export interface ProgressionSnapshotMetrics {
  chaptersRead: number;
  ntLessonsDone: number;
  otStudiesDone: number;
  booksStudied: number;
  termsMastered: number;
  charactersStudied: number;
  atlasVisited: number;
  perspectivesExplored: number;
  labCompleted: number;
  reviewsMastered: number;
  correctQuizzes: number;
  ministryActions: number;
}

export function extractProgressionMetrics(state: TeolearnState): ProgressionSnapshotMetrics {
  const completed = state.completedUnitIds ?? [];
  const ntLessonsDone = completed.filter((id) => id.startsWith('nt-')).length;
  const otStudiesDone = completed.filter((id) => id.startsWith('ot-')).length;
  const labCompleted = (state.rewardedActionIds ?? []).filter(
    (k) => k.startsWith('study:bible_lab:') || k.startsWith('lab-'),
  ).length;
  const uniqueCorrectQuestions = new Set(
    (state.attempts ?? []).filter((a) => a.outcome === 'correct').map((a) => a.questionId),
  ).size;
  const reviewsMastered = (state.reviews ?? []).filter((r) => r.mastered).length;
  const ministryActions =
    (state.sermons ?? []).filter((s) => !s.isSample).length +
    (state.classSimulations ?? []).length +
    (state.oratoryDrillsCompleted ?? 0);

  return {
    chaptersRead: (state.readChapterIds ?? []).length,
    ntLessonsDone,
    otStudiesDone,
    booksStudied: (state.studiedBookIds ?? []).length,
    termsMastered: (state.masteredTermIds ?? []).length,
    charactersStudied: (state.studiedCharacterIds ?? []).length,
    atlasVisited: (state.atlasVisitedPlaceIds ?? []).length,
    perspectivesExplored: (state.exploredPerspectiveIds ?? []).length,
    labCompleted,
    reviewsMastered,
    correctQuizzes: uniqueCorrectQuestions,
    ministryActions,
  };
}

function ratio(current: number, target: number): number {
  if (target <= 0) return 1;
  return Math.max(0, Math.min(1, current / target));
}

function makeStageEval(
  criteria: Array<{ label: string; current: number; target: number }>,
) {
  const mapped = criteria.map((c) => ({ ...c, done: c.current >= c.target }));
  const pct =
    mapped.length === 0
      ? 0
      : Math.round(
          (mapped.reduce((sum, c) => sum + ratio(c.current, c.target), 0) / mapped.length) * 100,
        );
  return {
    completed: mapped.every((c) => c.done),
    progressPercent: pct,
    criteria: mapped,
  };
}

/**
 * 8 Verifiable Competency Stages (coexist with the 8 inverted Ranks 8 -> 1 without replacing them).
 */
export const LEARNING_PROGRESSION_STAGES: ReadonlyArray<ProgressionStageDef> = [
  {
    stage: 1,
    code: 'ETAPA 1',
    title: 'Descoberta das Escrituras',
    focusSummary: 'Iniciar leitura constante e conhecer a mensagem central dos Evangelhos.',
    suggestedModules: ['biblia', 'escola_nt', 'proverbios'],
    recommendedTrack: 'Evangelhos e leitura diária',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Capítulos lidos', current: m.chaptersRead, target: 5 },
        { label: 'Aulas do NT concluídas', current: m.ntLessonsDone, target: 3 },
        { label: 'Questões certas únicas', current: m.correctQuizzes, target: 8 },
      ]),
  },
  {
    stage: 2,
    code: 'ETAPA 2',
    title: 'Conhecimento dos livros',
    focusSummary: 'Avançar nos panoramas e lições estruturadas do Antigo e Novo Testamento.',
    suggestedModules: ['livros', 'escola_at', 'escola_nt'],
    recommendedTrack: 'Panorama dos 66 livros',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Livros explorados', current: m.booksStudied, target: 6 },
        { label: 'Estudos do AT concluídos', current: m.otStudiesDone, target: 4 },
        { label: 'Aulas do NT concluídas', current: m.ntLessonsDone, target: 12 },
      ]),
  },
  {
    stage: 3,
    code: 'ETAPA 3',
    title: 'Compreensão do contexto',
    focusSummary: 'Situar acontecimentos na geografia, história, cultura e personagens bíblicos.',
    suggestedModules: ['atlas', 'personagens', 'mundo'],
    recommendedTrack: 'Geografia e história bíblica',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Personagens estudados', current: m.charactersStudied, target: 10 },
        { label: 'Locais do Atlas estudados', current: m.atlasVisited, target: 8 },
        { label: 'Capítulos lidos', current: m.chaptersRead, target: 20 },
      ]),
  },
  {
    stage: 4,
    code: 'ETAPA 4',
    title: 'Interpretação bíblica',
    focusSummary: 'Ler passagens em contexto, dominar vocabulário e consolidar revisões.',
    suggestedModules: ['laboratorio', 'idiomas', 'revisao'],
    recommendedTrack: 'Hermenêutica e fixação',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Estudos no Laboratório', current: m.labCompleted, target: 5 },
        { label: 'Revisões dominadas', current: m.reviewsMastered, target: 10 },
        { label: 'Termos dominados', current: m.termsMastered, target: 15 },
      ]),
  },
  {
    stage: 5,
    code: 'ETAPA 5',
    title: 'Domínio teológico',
    focusSummary: 'Compreender doutrinas centrais e comparar tradições com honestidade bíblica.',
    suggestedModules: ['teologia', 'termos', 'escola_nt'],
    recommendedTrack: 'Teologia sistemática e comparada',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Perspectivas comparadas', current: m.perspectivesExplored, target: 8 },
        { label: 'Termos dominados', current: m.termsMastered, target: 35 },
        { label: 'Questões certas únicas', current: m.correctQuizzes, target: 80 },
      ]),
  },
  {
    stage: 6,
    code: 'ETAPA 6',
    title: 'Relacionamento entre passagens',
    focusSummary: 'Integrar Antigo e Novo Testamento por temas, alianças, profecias e tipologia.',
    suggestedModules: ['escola_at', 'escola_nt', 'laboratorio'],
    recommendedTrack: 'Teologia bíblica AT + NT',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Estudos do AT concluídos', current: m.otStudiesDone, target: 25 },
        { label: 'Aulas do NT concluídas', current: m.ntLessonsDone, target: 40 },
        { label: 'Livros explorados', current: m.booksStudied, target: 20 },
      ]),
  },
  {
    stage: 7,
    code: 'ETAPA 7',
    title: 'Investigação e aprofundamento',
    focusSummary: 'Aprofundar livros complexos, revisão de retenção e síntese temática.',
    suggestedModules: ['laboratorio', 'atlas', 'teologia'],
    recommendedTrack: 'Investigação exegética avançada',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Capítulos lidos', current: m.chaptersRead, target: 120 },
        { label: 'Estudos no Laboratório', current: m.labCompleted, target: 15 },
        { label: 'Perspectivas comparadas', current: m.perspectivesExplored, target: 20 },
      ]),
  },
  {
    stage: 8,
    code: 'ETAPA 8',
    title: 'Formação bíblica e ministerial',
    focusSummary: 'Compartilhar a Palavra com fidelidade bíblica, clareza homilética e serviço cristão.',
    suggestedModules: ['pregador', 'oratoria', 'dons'],
    recommendedTrack: 'Ensino, pregação e serviço',
    evaluate: (_s, m) =>
      makeStageEval([
        { label: 'Práticas ministeriais', current: m.ministryActions, target: 5 },
        { label: 'Livros explorados', current: m.booksStudied, target: 40 },
        { label: 'Revisões dominadas', current: m.reviewsMastered, target: 40 },
      ]),
  },
];

export interface StudentProgressionReport {
  currentStage: number;
  completedStagesCount: number;
  metrics: ProgressionSnapshotMetrics;
  stages: Array<{
    stage: number;
    code: string;
    title: string;
    focusSummary: string;
    recommendedTrack: string;
    suggestedModules: ModuleId[];
    completed: boolean;
    progressPercent: number;
    criteria: Array<{ label: string; current: number; target: number; done: boolean }>;
  }>;
  nextRecommendedModules: ModuleId[];
  whereStartedLabel: string;
}

export function evaluateStudentProgression(state: TeolearnState): StudentProgressionReport {
  const metrics = extractProgressionMetrics(state);
  const stages = LEARNING_PROGRESSION_STAGES.map((def) => {
    const res = def.evaluate(state, metrics);
    return {
      stage: def.stage,
      code: def.code,
      title: def.title,
      focusSummary: def.focusSummary,
      recommendedTrack: def.recommendedTrack,
      suggestedModules: def.suggestedModules,
      completed: res.completed,
      progressPercent: res.progressPercent,
      criteria: res.criteria,
    };
  });

  const firstIncomplete = stages.find((s) => !s.completed);
  const currentStage = firstIncomplete ? firstIncomplete.stage : 8;
  const completedStagesCount = stages.filter((s) => s.completed).length;

  return {
    currentStage,
    completedStagesCount,
    metrics,
    stages,
    nextRecommendedModules: firstIncomplete
      ? firstIncomplete.suggestedModules
      : ['pregador', 'laboratorio', 'escola_at'],
    whereStartedLabel: state.profile.joinedAt
      ? `Início registrado em ${state.profile.joinedAt.slice(0, 10)}`
      : 'Jornada inicial em andamento',
  };
}
