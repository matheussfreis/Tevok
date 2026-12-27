/**
 * Tevok v0.4.8 — Clean, Customizable & Interest-Aware Multi-Module Daily Tasks Engine
 *
 * Pure, deterministic helpers that:
 * - Start new/unconfigured profiles with a calm 3-task essential routine:
 *   1. Oração do Dia (oracao)
 *   2. Provérbios do Dia (proverbios)
 *   3. Pergunta do Dia (quizzes)
 * - Expose an extensible registry covering all measurable Tevok modules (14 modules)
 * - Store optional student interests (`focusInterests`) used to tailor suggestions,
 *   "Estudo Essencial" and "Trilha da História" without overwriting user choices
 * - Update progress automatically from real recorded activities (partial & total)
 * - Persist 30-day compliance history per profile
 * - Enforce strict zero-duplicate-XP policy: Daily Tasks track real module activities
 *   whose XP is granted once by the source module via idempotent `rewardedActionIds`.
 */

import type {
  DailyGoalConfig,
  DailyTaskHistoryEntry,
  DailyTaskModulePreference,
  ModuleId,
  StudentInterestId,
  TeolearnState,
} from '../types/teolearn';

export type DailyTaskModuleId =
  | 'biblia'
  | 'escola_nt'
  | 'escola_at'
  | 'estudos_rapidos'
  | 'quizzes'
  | 'termos'
  | 'formacao_crista'
  | 'colecionaveis'
  | 'laboratorio'
  | 'proverbios'
  | 'oracao'
  | 'dons'
  | 'mundo'
  | 'livros';

export type DailyTaskActionTarget =
  | { type: 'bible' }
  | { type: 'tab'; tab: 'desafios' }
  | { type: 'module'; moduleId: ModuleId; targetId?: string };

export interface DailyTaskRegistryItem {
  id: DailyTaskModuleId;
  moduleId: ModuleId;
  label: string;
  shortLabel: string;
  activityLabel: string;
  unitLabel: string;
  category: 'Essencial' | 'Formação' | 'Exploração';
  defaultEnabled: boolean;
  defaultTarget: number;
  minTarget: number;
  maxTarget: number;
  actionTarget: DailyTaskActionTarget;
  /** Maps backward-compatibly to legacy v0.4.6 DailyGoalConfig field when applicable. */
  legacyField?:
    | 'chaptersPerDay'
    | 'studiesPerDay'
    | 'quickStudiesPerDay'
    | 'flashcardReviewsPerDay'
    | 'quizzesPerDay'
    | 'proverbsEnabled'
    | 'psalmPrayerEnabled';
}

export interface StudentInterestMeta {
  id: StudentInterestId;
  label: string;
  shortLabel: string;
  description: string;
  suggestedModules: DailyTaskModuleId[];
}

export const STUDENT_INTERESTS_META: readonly StudentInterestMeta[] = [
  {
    id: 'oracao_devocional',
    label: 'Vida devocional e oração',
    shortLabel: 'Oração e Sabedoria',
    description: 'Priorizar salmos diários, Provérbios, orações e meditação constante.',
    suggestedModules: ['oracao', 'proverbios', 'biblia', 'quizzes'],
  },
  {
    id: 'biblia_fundamentos',
    label: 'Fundamentos da Bíblia',
    shortLabel: 'Base Bíblica',
    description: 'Aprofundar leitura de capítulos e estudos essenciais de AT e NT.',
    suggestedModules: ['oracao', 'proverbios', 'quizzes', 'biblia', 'escola_nt'],
  },
  {
    id: 'historia_biblica',
    label: 'História e contexto bíblico',
    shortLabel: 'História Bíblica',
    description: 'Conectar narrativas históricas do AT, civilizações antigas e geografia.',
    suggestedModules: ['oracao', 'proverbios', 'quizzes', 'escola_at', 'mundo'],
  },
  {
    id: 'formacao_crista',
    label: 'Formação cristã e caráter',
    shortLabel: 'Formação Cristã',
    description: 'Aplicar valores bíblicos, hábitos e relacionamentos saudáveis no cotidiano.',
    suggestedModules: ['oracao', 'proverbios', 'quizzes', 'formacao_crista'],
  },
  {
    id: 'dons_ministerio',
    label: 'Dons espirituais e serviço',
    shortLabel: 'Dons e Serviço',
    description: 'Discernir capacitações bíblicas, mordomia e atuação na igreja local.',
    suggestedModules: ['oracao', 'proverbios', 'quizzes', 'dons', 'formacao_crista'],
  },
  {
    id: 'teologia_apologetica',
    label: 'Doutrina, termos e revisão',
    shortLabel: 'Doutrina e Termos',
    description: 'Consolidar vocabulário teológico, exegese e memorização com flashcards.',
    suggestedModules: ['oracao', 'proverbios', 'quizzes', 'termos', 'colecionaveis'],
  },
];

const VALID_INTEREST_IDS = new Set<string>(STUDENT_INTERESTS_META.map((m) => m.id));

export const DAILY_TASK_MODULE_REGISTRY: readonly DailyTaskRegistryItem[] = [
  {
    id: 'oracao',
    moduleId: 'oracao',
    label: 'Oração do Dia',
    shortLabel: 'Oração do Dia',
    activityLabel: 'Oração e Salmo do dia registrados',
    unitLabel: 'oração/dia',
    category: 'Essencial',
    defaultEnabled: true,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'oracao', targetId: 'daily-psalm' },
    legacyField: 'psalmPrayerEnabled',
  },
  {
    id: 'proverbios',
    moduleId: 'proverbios',
    label: 'Provérbios do Dia',
    shortLabel: 'Provérbios do Dia',
    activityLabel: 'Leitura e reflexão em Provérbios',
    unitLabel: 'dia',
    category: 'Essencial',
    defaultEnabled: true,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 1,
    actionTarget: { type: 'module', moduleId: 'proverbios' },
    legacyField: 'proverbsEnabled',
  },
  {
    id: 'quizzes',
    moduleId: 'quizzes',
    label: 'Pergunta do Dia e Quizzes',
    shortLabel: 'Pergunta do Dia',
    activityLabel: 'Pergunta diária ou questões respondidas',
    unitLabel: 'questão(ões)/dia',
    category: 'Essencial',
    defaultEnabled: true,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 20,
    actionTarget: { type: 'tab', tab: 'desafios' },
    legacyField: 'quizzesPerDay',
  },
  {
    id: 'biblia',
    moduleId: 'biblia',
    label: 'Leitura Bíblica',
    shortLabel: 'Bíblia',
    activityLabel: 'Capítulos lidos',
    unitLabel: 'cap./dia',
    category: 'Essencial',
    defaultEnabled: false,
    defaultTarget: 2,
    minTarget: 1,
    maxTarget: 10,
    actionTarget: { type: 'bible' },
    legacyField: 'chaptersPerDay',
  },
  {
    id: 'escola_nt',
    moduleId: 'escola_nt',
    label: 'Escola do Novo Testamento',
    shortLabel: 'Escola NT',
    activityLabel: 'Estudos concluídos',
    unitLabel: 'estudo(s)/dia',
    category: 'Essencial',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 10,
    actionTarget: { type: 'module', moduleId: 'escola_nt' },
    legacyField: 'studiesPerDay',
  },
  {
    id: 'escola_at',
    moduleId: 'escola_at',
    label: 'Escola do Antigo Testamento',
    shortLabel: 'Escola AT',
    activityLabel: 'Estudos AT concluídos',
    unitLabel: 'estudo(s)/dia',
    category: 'Essencial',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 10,
    actionTarget: { type: 'module', moduleId: 'escola_at' },
  },
  {
    id: 'estudos_rapidos',
    moduleId: 'escola_at',
    label: 'Estudos Rápidos',
    shortLabel: 'Estudos Rápidos',
    activityLabel: 'Estudos rápidos concluídos',
    unitLabel: 'estudo(s)/dia',
    category: 'Essencial',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 10,
    actionTarget: { type: 'module', moduleId: 'escola_at' },
    legacyField: 'quickStudiesPerDay',
  },
  {
    id: 'formacao_crista',
    moduleId: 'formacao_crista',
    label: 'Formação Cristã',
    shortLabel: 'Formação Cristã',
    activityLabel: 'Tópicos ou exercícios práticos',
    unitLabel: 'etapa(s)/dia',
    category: 'Formação',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'formacao_crista' },
  },
  {
    id: 'colecionaveis',
    moduleId: 'colecionaveis',
    label: 'Colecionáveis e Flashcards',
    shortLabel: 'Colecionáveis',
    activityLabel: 'Cartões revisados ou coletados',
    unitLabel: 'cartão(ões)/dia',
    category: 'Formação',
    defaultEnabled: false,
    defaultTarget: 3,
    minTarget: 1,
    maxTarget: 30,
    actionTarget: { type: 'module', moduleId: 'colecionaveis' },
    legacyField: 'flashcardReviewsPerDay',
  },
  {
    id: 'termos',
    moduleId: 'termos',
    label: 'Glossário Teológico',
    shortLabel: 'Termos',
    activityLabel: 'Termos estudados',
    unitLabel: 'termo(s)/dia',
    category: 'Formação',
    defaultEnabled: false,
    defaultTarget: 2,
    minTarget: 1,
    maxTarget: 15,
    actionTarget: { type: 'module', moduleId: 'termos' },
  },
  {
    id: 'dons',
    moduleId: 'dons',
    label: 'Dons Espirituais',
    shortLabel: 'Dons',
    activityLabel: 'Estudos ou questões de dons',
    unitLabel: 'atividade(s)/dia',
    category: 'Formação',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'dons' },
  },
  {
    id: 'laboratorio',
    moduleId: 'laboratorio',
    label: 'Laboratório Bíblico',
    shortLabel: 'Laboratório',
    activityLabel: 'Descobertas ou análises',
    unitLabel: 'análise(s)/dia',
    category: 'Exploração',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'laboratorio' },
  },
  {
    id: 'mundo',
    moduleId: 'mundo',
    label: 'Mundo Bíblico e Atlas',
    shortLabel: 'Mundo/Atlas',
    activityLabel: 'Locais ou contextos explorados',
    unitLabel: 'local(is)/dia',
    category: 'Exploração',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'mundo' },
  },
  {
    id: 'livros',
    moduleId: 'livros',
    label: 'Panorama dos 66 Livros',
    shortLabel: '66 Livros',
    activityLabel: 'Panoramas consultados',
    unitLabel: 'livro(s)/dia',
    category: 'Exploração',
    defaultEnabled: false,
    defaultTarget: 1,
    minTarget: 1,
    maxTarget: 5,
    actionTarget: { type: 'module', moduleId: 'livros' },
  },
];

export const DAILY_TASK_XP_POLICY = 'module_only' as const;
export const MAX_DAILY_HISTORY_DAYS = 30;

export function buildDefaultModuleTasks(): Record<DailyTaskModuleId, DailyTaskModulePreference> {
  const out = {} as Record<DailyTaskModuleId, DailyTaskModulePreference>;
  for (const item of DAILY_TASK_MODULE_REGISTRY) {
    out[item.id] = {
      enabled: item.defaultEnabled,
      target: item.defaultTarget,
    };
  }
  return out;
}

export const DEFAULT_DAILY_GOAL_CONFIG: DailyGoalConfig = {
  chaptersPerDay: 0,
  studiesPerDay: 0,
  quickStudiesPerDay: 0,
  flashcardReviewsPerDay: 0,
  quizzesPerDay: 1,
  proverbsEnabled: true,
  psalmPrayerEnabled: true,
  autoRecommend: true,
  moduleTasks: buildDefaultModuleTasks(),
  focusInterests: [],
  personalizedByUser: false,
  showRecommendations: true,
};

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeFocusInterests(raw: unknown): StudentInterestId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<StudentInterestId>();
  const out: StudentInterestId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_INTEREST_IDS.has(item) && !seen.has(item as StudentInterestId)) {
      seen.add(item as StudentInterestId);
      out.push(item as StudentInterestId);
      if (out.length >= 5) break;
    }
  }
  return out;
}

function getLegacyPreferenceForRegistryItem(
  item: DailyTaskRegistryItem,
  input: Partial<DailyGoalConfig>,
): DailyTaskModulePreference | null {
  switch (item.legacyField) {
    case 'chaptersPerDay':
      if (typeof input.chaptersPerDay === 'number') {
        return {
          enabled: input.chaptersPerDay > 0,
          target: clampInt(input.chaptersPerDay || item.defaultTarget, item.defaultTarget, item.minTarget, item.maxTarget),
        };
      }
      return null;
    case 'studiesPerDay':
      if (typeof input.studiesPerDay === 'number') {
        return {
          enabled: input.studiesPerDay > 0,
          target: clampInt(input.studiesPerDay || item.defaultTarget, item.defaultTarget, item.minTarget, item.maxTarget),
        };
      }
      return null;
    case 'quickStudiesPerDay':
      if (typeof input.quickStudiesPerDay === 'number') {
        return {
          enabled: input.quickStudiesPerDay > 0,
          target: clampInt(input.quickStudiesPerDay || item.defaultTarget, item.defaultTarget, item.minTarget, item.maxTarget),
        };
      }
      return null;
    case 'flashcardReviewsPerDay':
      if (typeof input.flashcardReviewsPerDay === 'number') {
        return {
          enabled: input.flashcardReviewsPerDay > 0,
          target: clampInt(
            input.flashcardReviewsPerDay || item.defaultTarget,
            item.defaultTarget,
            item.minTarget,
            item.maxTarget,
          ),
        };
      }
      return null;
    case 'quizzesPerDay':
      if (typeof input.quizzesPerDay === 'number') {
        return {
          enabled: input.quizzesPerDay > 0,
          target: clampInt(input.quizzesPerDay || item.defaultTarget, item.defaultTarget, item.minTarget, item.maxTarget),
        };
      }
      return null;
    case 'proverbsEnabled':
      if (typeof input.proverbsEnabled === 'boolean') {
        return { enabled: input.proverbsEnabled, target: 1 };
      }
      return null;
    case 'psalmPrayerEnabled':
      if (typeof input.psalmPrayerEnabled === 'boolean') {
        return { enabled: input.psalmPrayerEnabled, target: 1 };
      }
      return null;
    default:
      return null;
  }
}

export function sanitizeDailyGoalConfig(
  input?: Partial<DailyGoalConfig> | null,
): DailyGoalConfig {
  const defaults = buildDefaultModuleTasks();
  if (!input || typeof input !== 'object') {
    return {
      ...DEFAULT_DAILY_GOAL_CONFIG,
      moduleTasks: defaults,
    };
  }

  const rawModuleTasks =
    input.moduleTasks && typeof input.moduleTasks === 'object' ? input.moduleTasks : undefined;

  const moduleTasks: Record<string, DailyTaskModulePreference> = {};
  for (const item of DAILY_TASK_MODULE_REGISTRY) {
    const explicit = rawModuleTasks?.[item.id];
    if (explicit && typeof explicit === 'object') {
      moduleTasks[item.id] = {
        enabled: Boolean(explicit.enabled),
        target: clampInt(explicit.target, item.defaultTarget, item.minTarget, item.maxTarget),
      };
    } else {
      const legacyPref = getLegacyPreferenceForRegistryItem(item, input);
      moduleTasks[item.id] = legacyPref ?? { ...defaults[item.id] };
    }
  }

  return {
    chaptersPerDay: moduleTasks.biblia.enabled ? moduleTasks.biblia.target : 0,
    studiesPerDay: moduleTasks.escola_nt.enabled ? moduleTasks.escola_nt.target : 0,
    quickStudiesPerDay: moduleTasks.estudos_rapidos.enabled ? moduleTasks.estudos_rapidos.target : 0,
    flashcardReviewsPerDay: moduleTasks.colecionaveis.enabled ? moduleTasks.colecionaveis.target : 0,
    quizzesPerDay: moduleTasks.quizzes.enabled ? moduleTasks.quizzes.target : 0,
    proverbsEnabled: moduleTasks.proverbios.enabled,
    psalmPrayerEnabled: moduleTasks.oracao.enabled,
    autoRecommend:
      typeof input.autoRecommend === 'boolean'
        ? input.autoRecommend
        : DEFAULT_DAILY_GOAL_CONFIG.autoRecommend,
    moduleTasks,
    focusInterests: sanitizeFocusInterests(input.focusInterests),
    personalizedByUser: Boolean(input.personalizedByUser),
    showRecommendations:
      typeof input.showRecommendations === 'boolean' ? input.showRecommendations : true,
    updatedAtIso:
      typeof input.updatedAtIso === 'string' && input.updatedAtIso.trim()
        ? input.updatedAtIso.trim().slice(0, 40)
        : undefined,
  };
}

/**
 * Pure immutable helper to increment a real module activity counter for today.
 * Keeps at most MAX_DAILY_HISTORY_DAYS (30) date keys so Firestore payloads remain tiny.
 */
export function recordDailyModuleActivity(
  currentCounts: Record<string, Record<string, number>> | undefined,
  todayStr: string,
  taskId: DailyTaskModuleId,
  delta = 1,
): Record<string, Record<string, number>> {
  const safeDelta = Number.isFinite(delta) ? Math.max(0, Math.min(50, Math.round(delta))) : 0;
  const base: Record<string, Record<string, number>> = { ...(currentCounts ?? {}) };
  if (safeDelta <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(todayStr)) return base;

  const todayMap = { ...(base[todayStr] ?? {}) };
  const prev = typeof todayMap[taskId] === 'number' && Number.isFinite(todayMap[taskId]) ? todayMap[taskId] : 0;
  todayMap[taskId] = Math.min(200, prev + safeDelta);
  base[todayStr] = todayMap;

  const sortedDates = Object.keys(base)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .slice(-MAX_DAILY_HISTORY_DAYS);

  const pruned: Record<string, Record<string, number>> = {};
  for (const date of sortedDates) {
    pruned[date] = base[date];
  }
  return pruned;
}

/**
 * Pure immutable helper to record/update today's compliance snapshot in dailyTaskHistory.
 * Keeps at most 30 days sorted chronologically.
 */
export function upsertDailyTaskHistory(
  currentHistory: DailyTaskHistoryEntry[] | undefined,
  evaluation: DailyGoalsEvaluation,
  todayStr: string,
): DailyTaskHistoryEntry[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayStr)) {
    return Array.isArray(currentHistory) ? currentHistory.slice(-MAX_DAILY_HISTORY_DAYS) : [];
  }
  const existing = Array.isArray(currentHistory) ? currentHistory : [];
  const filtered = existing.filter((e) => e && e.date !== todayStr && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
  const entry: DailyTaskHistoryEntry = {
    date: todayStr,
    completedCount: evaluation.completedCount,
    totalCount: evaluation.totalCount,
    percent: evaluation.progressPercent,
    completedTaskIds: evaluation.enabledItems.filter((i) => i.completed).map((i) => i.id),
  };
  return [...filtered, entry]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_DAILY_HISTORY_DAYS);
}

export interface AdaptiveDailyGoalSuggestion {
  config: DailyGoalConfig;
  paceLabel: 'Ritmo Leve' | 'Ritmo Constante' | 'Ritmo Intensivo';
  rationale: string;
  recommendedModuleIds: DailyTaskModuleId[];
  leastExploredModuleIds: DailyTaskModuleId[];
}

/**
 * Generates an adaptive, non-intrusive daily goal recommendation grounded in:
 * - selected student interests (when provided)
 * - declared daily minutes & consistency streak
 * - most-used vs least-explored modules
 * - real profile history
 * IMPORTANT: Never automatically overwrites a user's saved configuration or initial 3-task routine.
 */
export function computeAdaptiveDailyGoalSuggestions(
  state: TeolearnState,
  overrideInterests?: readonly StudentInterestId[],
): AdaptiveDailyGoalSuggestion {
  const dailyMinutes = state.profile?.dailyMinutes ?? 15;
  const streak = state.streakDays ?? 0;
  const completedLessons = (state.completedUnitIds ?? []).length;
  const readChapters = (state.readChapterIds ?? []).length;
  const totalAttempts = (state.attempts ?? []).length;
  const activeDays = Math.max(1, (state.activeStudyDates ?? []).length);
  const avgXpPerDay = (state.xp ?? 0) / activeDays;
  const interests = sanitizeFocusInterests(overrideInterests ?? state.dailyGoalConfig?.focusInterests);

  const explorationScores: Array<{ id: DailyTaskModuleId; score: number }> = [
    { id: 'formacao_crista', score: (state.christianFormationProgress?.completedTopicIds ?? []).length },
    { id: 'colecionaveis', score: (state.collectiblesData?.unlockedIds ?? state.collectedFlashcardIds ?? []).length },
    { id: 'escola_at', score: (state.completedUnitIds ?? []).filter((u) => u.startsWith('at-')).length },
    { id: 'laboratorio', score: (state.savedDiscoveries ?? []).length },
    { id: 'mundo', score: (state.atlasVisitedPlaceIds ?? []).length },
    { id: 'livros', score: (state.studiedBookIds ?? []).length },
  ];
  const leastExploredModuleIds = explorationScores
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((x) => x.id);

  const moduleTasks = buildDefaultModuleTasks();
  // Always retain the 3 foundational daily tasks
  moduleTasks.oracao = { enabled: true, target: 1 };
  moduleTasks.proverbios = { enabled: true, target: 1 };
  moduleTasks.quizzes = { enabled: true, target: 1 };

  const interestModules = new Set<DailyTaskModuleId>(['oracao', 'proverbios', 'quizzes']);
  for (const intId of interests) {
    const meta = STUDENT_INTERESTS_META.find((m) => m.id === intId);
    if (meta) {
      meta.suggestedModules.forEach((m) => interestModules.add(m));
    }
  }

  let paceLabel: AdaptiveDailyGoalSuggestion['paceLabel'] = 'Ritmo Constante';
  let rationale =
    'Rotina equilibrada combinando sua base diária (Oração, Provérbios e Pergunta do Dia) com leitura e prática.';

  if (dailyMinutes <= 10 || (completedLessons < 3 && readChapters < 3 && streak < 3)) {
    paceLabel = 'Ritmo Leve';
    moduleTasks.biblia = { enabled: true, target: 1 };
    moduleTasks.escola_nt = { enabled: true, target: 1 };
    if (interestModules.has('formacao_crista')) {
      moduleTasks.formacao_crista = { enabled: true, target: 1 };
    }
    if (interests.length > 0) {
      rationale = 'Rotina leve (~10 min/dia) ajustada aos seus interesses atuais sem sobrecarga.';
    } else {
      rationale = 'Sugestão leve (~10 min/dia) para construir constância diária com tranquilidade.';
    }
  } else if (dailyMinutes >= 30 || (streak >= 14 && avgXpPerDay >= 60) || totalAttempts >= 120) {
    paceLabel = 'Ritmo Intensivo';
    moduleTasks.biblia = { enabled: true, target: 2 };
    moduleTasks.escola_nt = { enabled: true, target: 1 };
    moduleTasks.escola_at = { enabled: true, target: 1 };
    moduleTasks.formacao_crista = { enabled: true, target: 1 };
    moduleTasks.colecionaveis = { enabled: true, target: 3 };
    moduleTasks.quizzes = { enabled: true, target: 3 };
    rationale =
      interests.length > 0
        ? 'Ritmo aprofundado combinando sua constância real com seus interesses escolhidos.'
        : 'Seu histórico mostra ritmo sólido; metas combinam Bíblia, AT/NT, Formação Cristã e Colecionáveis.';
  } else {
    paceLabel = 'Ritmo Constante';
    moduleTasks.biblia = { enabled: true, target: 1 };
    moduleTasks.escola_nt = { enabled: true, target: 1 };
    moduleTasks.formacao_crista = { enabled: true, target: 1 };
    moduleTasks.quizzes = { enabled: true, target: 2 };
    if (interests.length > 0) {
      rationale = 'Metas alinhadas aos seus interesses mantendo uma rotina calma e sustentável.';
    }
  }

  for (const modId of interestModules) {
    const reg = DAILY_TASK_MODULE_REGISTRY.find((r) => r.id === modId);
    if (reg && !moduleTasks[modId].enabled) {
      moduleTasks[modId] = { enabled: true, target: reg.defaultTarget };
    }
  }

  const recommendedModuleIds = DAILY_TASK_MODULE_REGISTRY.filter(
    (r) => moduleTasks[r.id]?.enabled,
  ).map((r) => r.id);

  return {
    paceLabel,
    rationale,
    recommendedModuleIds,
    leastExploredModuleIds,
    config: sanitizeDailyGoalConfig({
      autoRecommend: true,
      focusInterests: interests,
      personalizedByUser: state.dailyGoalConfig?.personalizedByUser ?? false,
      showRecommendations: state.dailyGoalConfig?.showRecommendations ?? true,
      moduleTasks,
    }),
  };
}

export type DailyGoalMetricId = DailyTaskModuleId;

export interface DailyGoalProgressItem {
  id: DailyTaskModuleId;
  moduleId: ModuleId;
  label: string;
  shortLabel: string;
  activityLabel: string;
  unitLabel: string;
  category: 'Essencial' | 'Formação' | 'Exploração';
  current: number;
  target: number;
  enabled: boolean;
  completed: boolean;
  partial: boolean;
  percent: number;
  actionTarget: DailyTaskActionTarget;
}

export interface DailyGoalsEvaluation {
  config: DailyGoalConfig;
  items: DailyGoalProgressItem[];
  enabledItems: DailyGoalProgressItem[];
  completedCount: number;
  partialCount: number;
  totalCount: number;
  progressPercent: number;
  isCustomized: boolean;
  xpPolicy: typeof DAILY_TASK_XP_POLICY;
}

/**
 * Returns the active DailyGoalConfig.
 * IMPORTANT: New/unconfigured profiles start cleanly with ONLY the 3 core tasks:
 * 1. Oração do Dia
 * 2. Provérbios do Dia
 * 3. Pergunta do Dia
 */
export function getEffectiveDailyGoalConfig(state: TeolearnState): DailyGoalConfig {
  if (state.dailyGoalConfig) {
    return sanitizeDailyGoalConfig(state.dailyGoalConfig);
  }
  return sanitizeDailyGoalConfig(DEFAULT_DAILY_GOAL_CONFIG);
}

function getTodayCount(
  state: TeolearnState,
  todayStr: string,
  taskId: DailyTaskModuleId,
): number {
  const recorded = state.dailyActivityCounts?.[todayStr]?.[taskId] ?? 0;

  switch (taskId) {
    case 'biblia': {
      const doneTodayChapters = new Set<string>(state.dailyReadingDone?.[todayStr] ?? []);
      for (const entry of state.readingHistory ?? []) {
        if (
          entry.visitedAt?.slice(0, 10) === todayStr &&
          (state.readChapterIds ?? []).includes(entry.chapterId)
        ) {
          doneTodayChapters.add(entry.chapterId);
        }
      }
      return Math.max(recorded, doneTodayChapters.size);
    }
    case 'quizzes': {
      const attemptsToday = (state.attempts ?? []).filter(
        (a) => typeof a.timestamp === 'string' && a.timestamp.slice(0, 10) === todayStr,
      ).length;
      const dailyQuestionDone =
        state.dailyQuestionDate === todayStr && Boolean(state.dailyQuestionOutcome);
      return Math.max(recorded, attemptsToday, dailyQuestionDone ? 1 : 0);
    }
    case 'proverbios': {
      const proverbDone = (state.proverbsCompletedDates ?? []).includes(todayStr) ? 1 : 0;
      return Math.max(recorded, proverbDone);
    }
    case 'oracao': {
      const psalmDone = (state.dailyPsalmPrayedDates ?? []).includes(todayStr) ? 1 : 0;
      return Math.max(recorded, psalmDone);
    }
    case 'formacao_crista': {
      const reflectionsToday = (state.christianFormationProgress?.selfReflections ?? []).filter(
        (r) => r.date === todayStr,
      ).length;
      return Math.max(recorded, reflectionsToday);
    }
    case 'colecionaveis': {
      const recentToday = (state.collectiblesData?.recentUnlocks ?? []).filter(
        (u) => u.unlockedAt?.slice(0, 10) === todayStr,
      ).length;
      return Math.max(recorded, recentToday);
    }
    case 'escola_nt': {
      const eventsToday = (state.learningEvents ?? []).filter(
        (e) => e.date === todayStr && e.origin === 'escola_nt' && e.kind === 'lesson_completed',
      ).length;
      return Math.max(recorded, eventsToday);
    }
    case 'escola_at': {
      const eventsToday = (state.learningEvents ?? []).filter(
        (e) => e.date === todayStr && e.origin === 'escola_at' && e.kind === 'lesson_completed',
      ).length;
      return Math.max(recorded, eventsToday);
    }
    default:
      return Math.max(0, recorded);
  }
}

export function evaluateDailyGoalsProgress(
  state: TeolearnState,
  todayStr: string,
): DailyGoalsEvaluation {
  const config = getEffectiveDailyGoalConfig(state);
  const isCustomized = Boolean(state.dailyGoalConfig?.personalizedByUser || state.dailyGoalConfig);
  const moduleTasks = config.moduleTasks ?? buildDefaultModuleTasks();

  const items: DailyGoalProgressItem[] = DAILY_TASK_MODULE_REGISTRY.map((reg) => {
    const pref = moduleTasks[reg.id] ?? {
      enabled: reg.defaultEnabled,
      target: reg.defaultTarget,
    };
    const current = getTodayCount(state, todayStr, reg.id);
    const target = clampInt(pref.target, reg.defaultTarget, reg.minTarget, reg.maxTarget);
    const enabled = Boolean(pref.enabled);
    const completed = enabled && current >= target;
    const partial = enabled && current > 0 && current < target;
    const percent = enabled && target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

    return {
      id: reg.id,
      moduleId: reg.moduleId,
      label: reg.label,
      shortLabel: reg.shortLabel,
      activityLabel: reg.activityLabel,
      unitLabel: reg.unitLabel,
      category: reg.category,
      current,
      target,
      enabled,
      completed,
      partial,
      percent,
      actionTarget: reg.actionTarget,
    };
  });

  const enabledItems = items.filter((item) => item.enabled);
  const completedCount = enabledItems.filter((item) => item.completed).length;
  const partialCount = enabledItems.filter((item) => item.partial).length;
  const totalCount = enabledItems.length;
  const progressPercent =
    totalCount > 0
      ? Math.round(enabledItems.reduce((sum, item) => sum + item.percent, 0) / totalCount)
      : 0;

  return {
    config,
    items,
    enabledItems,
    completedCount,
    partialCount,
    totalCount,
    progressPercent,
    isCustomized,
    xpPolicy: DAILY_TASK_XP_POLICY,
  };
}

export function getRecommendedNextDailyTask(
  evaluation: DailyGoalsEvaluation,
): DailyGoalProgressItem | null {
  const inProgress = evaluation.enabledItems.find((i) => !i.completed && i.partial);
  if (inProgress) return inProgress;
  return evaluation.enabledItems.find((i) => !i.completed) ?? null;
}

export function summarizeDailyTaskHistory(
  history: DailyTaskHistoryEntry[] | undefined,
  days = 7,
): {
  entries: DailyTaskHistoryEntry[];
  daysWithAnyProgress: number;
  daysFullyCompleted: number;
  averagePercent: number;
} {
  const list = (Array.isArray(history) ? history : []).slice(-days);
  if (list.length === 0) {
    return {
      entries: [],
      daysWithAnyProgress: 0,
      daysFullyCompleted: 0,
      averagePercent: 0,
    };
  }
  const daysWithAnyProgress = list.filter((e) => e.percent > 0).length;
  const daysFullyCompleted = list.filter((e) => e.totalCount > 0 && e.completedCount >= e.totalCount).length;
  const averagePercent = Math.round(
    list.reduce((sum, e) => sum + e.percent, 0) / list.length,
  );
  return {
    entries: list,
    daysWithAnyProgress,
    daysFullyCompleted,
    averagePercent,
  };
}
