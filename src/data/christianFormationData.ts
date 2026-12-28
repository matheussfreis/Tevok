import {
  FORMATION_TOTAL_STEPS,
  type ChristianFormationProgress,
  type FormationCategoryId,
  type FormationCategoryMeta,
  type FormationJourney,
  type FormationTopic,
  type FormationTopicProgress,
  type FormationTopicStatus,
} from './christianFormationTypes';
export type {
  ChristianFormationProgress,
  FormationCategoryId,
  FormationCategoryMeta,
  FormationDiaryEntry,
  FormationJourney,
  FormationPersonalGoal,
  FormationSelfReflectionRecord,
  FormationTopic,
  FormationTopicProgress,
  FormationTopicStatus,
} from './christianFormationTypes';
import { FORMATION_TOPICS_PART_A } from './christianFormationDataA';
import { FORMATION_TOPICS_PART_B } from './christianFormationDataB';

export const FORMATION_CATEGORIES: readonly FormationCategoryMeta[] = [
  {
    id: 'carater_cristao',
    title: 'Caráter cristão',
    shortTitle: 'Caráter',
    subtitle: 'Virtudes do fruto do Espírito e retidão interior formadas à imagem de Cristo.',
    keyVerse: 'Gálatas 5:22-23',
  },
  {
    id: 'desenvolvimento_pessoal',
    title: 'Desenvolvimento pessoal',
    shortTitle: 'Desenvolvimento',
    subtitle: 'Disciplina, mordomia do tempo, organização e decisões sábias à luz das Escrituras.',
    keyVerse: '1 Timóteo 4:7-8',
  },
  {
    id: 'lideranca_crista',
    title: 'Liderança cristã',
    shortTitle: 'Liderança',
    subtitle: 'Autoridade servidora, comunicação graciosa, cooperação e prestação de contas.',
    keyVerse: 'Marcos 10:43-45',
  },
  {
    id: 'relacionamentos',
    title: 'Relacionamentos',
    shortTitle: 'Relacionamentos',
    subtitle: 'Perdão, empatia, escuta ativa, família e convivência saudável em comunidade.',
    keyVerse: 'Efésios 4:32',
  },
  {
    id: 'maturidade_espiritual',
    title: 'Maturidade espiritual',
    shortTitle: 'Maturidade',
    subtitle: 'Oração, obediência prática, discernimento bíblico, serviço e constância em Cristo.',
    keyVerse: 'João 15:5',
  },
  {
    id: 'conduta_sociedade',
    title: 'Conduta e sociedade',
    shortTitle: 'Sociedade',
    subtitle: 'Ética, justiça, generosidade, honestidade profissional e testemunho cristão.',
    keyVerse: 'Miqueias 6:8',
  },
] as const;

export const ALL_FORMATION_TOPICS: readonly FormationTopic[] = [
  ...FORMATION_TOPICS_PART_A,
  ...FORMATION_TOPICS_PART_B,
];

export const FORMATION_TOPIC_BY_ID = new Map<string, FormationTopic>(
  ALL_FORMATION_TOPICS.map((t) => [t.id, t]),
);

export const FORMATION_JOURNEYS: readonly FormationJourney[] = [
  {
    id: 'fj-humildade',
    title: 'Jornada da Humildade',
    subtitle: 'Aprender com Cristo a servir sem orgulho nem rivalidade.',
    objective:
      'Desenvolver uma postura ensinável, mansidão nas respostas e serviço voluntário livre da busca por aplauso.',
    anchorReference: 'Filipenses 2:3-8',
    topicIds: ['fc-humildade', 'fc-mansidao', 'fc-escuta', 'fc-servico'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-disciplina',
    title: 'Jornada da Disciplina',
    subtitle: 'Transformar boas intenções em rotina espiritual e pessoal sustentável.',
    objective:
      'Construir organização simples, boa administração do tempo e constância prática nos hábitos que edificam.',
    anchorReference: '1 Timóteo 4:7-8',
    topicIds: ['fc-disciplina', 'fc-organizacao', 'fc-administracao-tempo', 'fc-constancia'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-paciencia',
    title: 'Jornada da Paciência',
    subtitle: 'Permanecer firme e sereno nos processos que exigem espera.',
    objective:
      'Fortalecer a longanimidade diante de atrasos, pessoas difíceis e estações prolongadas de espera em Deus.',
    anchorReference: 'Tiago 5:7-8',
    topicIds: ['fc-paciencia', 'fc-paz', 'fc-perseveranca', 'fc-alegria'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-integridade',
    title: 'Jornada da Integridade',
    subtitle: 'Alinhar convicções públicas e escolhas privadas em uma vida indivisível.',
    objective:
      'Consolidar transparência nas palavras, ética nas decisões e coerência profissional sob o temor do Senhor.',
    anchorReference: 'Salmos 15:1-4',
    topicIds: ['fc-integridade', 'fc-honestidade', 'fc-etica', 'fc-honestidade-profissional'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-lideranca-servidora',
    title: 'Jornada da Liderança Servidora',
    subtitle: 'Liderar pelo exemplo, clareza, cooperação e responsabilidade diante de Deus.',
    objective:
      'Capacitar o estudante a influenciar positivamente sua casa, equipe e ministério segundo o modelo de Jesus.',
    anchorReference: 'Marcos 10:42-45',
    topicIds: [
      'fc-lideranca-servidora',
      'fc-comunicacao',
      'fc-trabalho-equipe',
      'fc-delegacao',
      'fc-responsabilidade-lideranca',
    ],
    estimatedDays: 5,
    completionXpBonus: 45,
  },
  {
    id: 'fj-dominio-proprio',
    title: 'Jornada do Domínio Próprio',
    subtitle: 'Governar impulsos, emoções e escolhas com lucidez pelo Espírito.',
    objective:
      'Substituir reações impulsivas por sobriedade emocional, limites saudáveis e decisões sábias.',
    anchorReference: '1 Coríntios 9:25-27',
    topicIds: ['fc-dominio-proprio', 'fc-autocontrole', 'fc-tomada-decisoes', 'fc-maturidade'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-perdao',
    title: 'Jornada do Perdão',
    subtitle: 'Vencer a amargura e restaurar a paz com graça e discernimento.',
    objective:
      'Praticar perdão enraizado no evangelho, empatia sincera e diálogo pacificador na resolução de conflitos.',
    anchorReference: 'Efésios 4:31-32',
    topicIds: ['fc-perdao', 'fc-empatia', 'fc-resolucao-conflitos', 'fc-amor'],
    estimatedDays: 4,
    completionXpBonus: 35,
  },
  {
    id: 'fj-responsabilidade',
    title: 'Jornada da Responsabilidade',
    subtitle: 'Assumir compromissos com fidelidade, justiça e cuidado pelo bem comum.',
    objective:
      'Viver como mordomo fiel nas obrigações cotidianas, na generosidade e no compromisso social cristão.',
    anchorReference: 'Colossenses 3:23-24',
    topicIds: ['fc-responsabilidade', 'fc-fidelidade', 'fc-justica', 'fc-generosidade', 'fc-responsabilidade-social'],
    estimatedDays: 5,
    completionXpBonus: 45,
  },
  {
    id: 'fj-maturidade-espiritual',
    title: 'Jornada da Maturidade Espiritual',
    subtitle: 'Enraizar a caminhada em oração, obediência, discernimento e constância.',
    objective:
      'Aprofundar a permanência diária em Cristo integrando devoção pessoal, discernimento bíblico e testemunho.',
    anchorReference: 'João 15:4-5',
    topicIds: [
      'fc-oracao',
      'fc-obediencia',
      'fc-discernimento',
      'fc-fidelidade-deus',
      'fc-compromisso-deus',
      'fc-constancia-espiritual',
    ],
    estimatedDays: 6,
    completionXpBonus: 50,
  },
  {
    id: 'fj-relacionamentos-saudaveis',
    title: 'Jornada dos Relacionamentos Saudáveis',
    subtitle: 'Refletir o amor de Cristo na família, nas amizades e na convivência diária.',
    objective:
      'Fortalecer honra mútua, acolhimento, amizade fiel e cuidado prático dentro e fora de casa.',
    anchorReference: 'Romanos 12:10',
    topicIds: [
      'fc-respeito',
      'fc-amizade',
      'fc-familia',
      'fc-convivencia',
      'fc-tratamento-pessoas',
      'fc-testemunho-cristao',
    ],
    estimatedDays: 6,
    completionXpBonus: 50,
  },
] as const;

export const FORMATION_JOURNEY_BY_ID = new Map<string, FormationJourney>(
  FORMATION_JOURNEYS.map((j) => [j.id, j]),
);

export function createEmptyChristianFormationProgress(): ChristianFormationProgress {
  return {
    completedTopicIds: [],
    startedJourneyIds: [],
    completedJourneyIds: [],
    completedChallengeIds: [],
    selfReflections: [],
    personalGoals: [],
    topicStates: {},
  };
}

export function normalizeFormationProgress(
  input?: Partial<ChristianFormationProgress> | null,
): ChristianFormationProgress {
  const validTopicIds = new Set(ALL_FORMATION_TOPICS.map((t) => t.id));
  const validJourneyIds = new Set(FORMATION_JOURNEYS.map((j) => j.id));
  const validChallengeIds = new Set(ALL_FORMATION_TOPICS.map((t) => t.practicalExercise.challengeId));

  const dedupStrings = (arr: unknown, allow?: Set<string>, max = 150): string[] => {
    if (!Array.isArray(arr)) return [];
    const out: string[] = [];
    const seen = new Set<string>();
    for (const item of arr) {
      if (typeof item !== 'string') continue;
      if (allow && !allow.has(item)) continue;
      if (seen.has(item)) continue;
      seen.add(item);
      out.push(item);
      if (out.length >= max) break;
    }
    return out;
  };

  const completedTopicIds = dedupStrings(input?.completedTopicIds, validTopicIds, 120);
  const completedTopicSet = new Set(completedTopicIds);

  // Derive completed journeys truthfully from completed topics OR previously recorded completedJourneyIds
  const completedJourneySet = new Set<string>(dedupStrings(input?.completedJourneyIds, validJourneyIds, 20));
  for (const j of FORMATION_JOURNEYS) {
    if (j.topicIds.every((tid) => completedTopicSet.has(tid))) {
      completedJourneySet.add(j.id);
    }
  }

  const startedJourneySet = new Set<string>(dedupStrings(input?.startedJourneyIds, validJourneyIds, 20));
  for (const j of FORMATION_JOURNEYS) {
    if (j.topicIds.some((tid) => completedTopicSet.has(tid)) || completedJourneySet.has(j.id)) {
      startedJourneySet.add(j.id);
    }
  }

  const selfReflections = Array.isArray(input?.selfReflections)
    ? input.selfReflections
        .filter(
          (r): r is ChristianFormationProgress['selfReflections'][number] =>
            Boolean(r) &&
            typeof r === 'object' &&
            typeof r.topicId === 'string' &&
            validTopicIds.has(r.topicId) &&
            (r.practiceStage === 1 || r.practiceStage === 2 || r.practiceStage === 3) &&
            typeof r.date === 'string',
        )
        .slice(-120)
    : [];

  const personalGoals = Array.isArray(input?.personalGoals)
    ? input.personalGoals
        .filter(
          (g): g is ChristianFormationProgress['personalGoals'][number] =>
            Boolean(g) &&
            typeof g === 'object' &&
            typeof g.id === 'string' &&
            typeof g.title === 'string' &&
            g.title.trim().length > 0,
        )
        .slice(-30)
    : [];

  const rawTopicStates =
    input?.topicStates && typeof input.topicStates === 'object' && !Array.isArray(input.topicStates)
      ? input.topicStates
      : {};
  const topicStates: Record<string, FormationTopicProgress> = {};
  const nowFallback = new Date().toISOString();

  for (const [tid, raw] of Object.entries(rawTopicStates)) {
    if (!validTopicIds.has(tid) || !raw || typeof raw !== 'object') continue;
    if (Object.keys(topicStates).length >= 120) break;
    const totalSteps = FORMATION_TOTAL_STEPS;
    const currentStep =
      typeof raw.currentStep === 'number' && Number.isFinite(raw.currentStep)
        ? Math.max(0, Math.min(totalSteps - 1, Math.round(raw.currentStep)))
        : 0;
    const lastCompletedStep =
      typeof raw.lastCompletedStep === 'number' && Number.isFinite(raw.lastCompletedStep)
        ? Math.max(-1, Math.min(totalSteps - 1, Math.round(raw.lastCompletedStep)))
        : currentStep - 1;
    const isCompleted = completedTopicSet.has(tid);
    const status: FormationTopicStatus = isCompleted
      ? 'completed'
      : raw.status === 'paused' || raw.status === 'in_progress'
        ? raw.status
        : 'in_progress';
    const progressPercent = isCompleted
      ? 100
      : Math.max(
          10,
          Math.min(
            95,
            typeof raw.progressPercent === 'number' && Number.isFinite(raw.progressPercent)
              ? Math.round(raw.progressPercent)
              : Math.round(((currentStep + 1) / totalSteps) * 100),
          ),
        );
    const journeyId =
      typeof raw.journeyId === 'string' && validJourneyIds.has(raw.journeyId)
        ? raw.journeyId
        : undefined;
    const startedAtIso =
      typeof raw.startedAtIso === 'string' && raw.startedAtIso ? raw.startedAtIso.slice(0, 40) : nowFallback;
    const updatedAtIso =
      typeof raw.updatedAtIso === 'string' && raw.updatedAtIso ? raw.updatedAtIso.slice(0, 40) : startedAtIso;
    const entry: FormationTopicProgress = {
      status,
      currentStep: isCompleted ? totalSteps - 1 : currentStep,
      lastCompletedStep: isCompleted ? totalSteps - 1 : lastCompletedStep,
      totalSteps,
      progressPercent,
      startedAtIso,
      updatedAtIso,
      ...(journeyId ? { journeyId } : {}),
      ...(isCompleted
        ? {
            completedAtIso:
              typeof raw.completedAtIso === 'string' && raw.completedAtIso
                ? raw.completedAtIso.slice(0, 40)
                : updatedAtIso,
          }
        : {}),
    };
    topicStates[tid] = entry;
  }

  for (const tid of completedTopicIds) {
    if (!topicStates[tid] && Object.keys(topicStates).length < 120) {
      topicStates[tid] = {
        status: 'completed',
        currentStep: FORMATION_TOTAL_STEPS - 1,
        lastCompletedStep: FORMATION_TOTAL_STEPS - 1,
        totalSteps: FORMATION_TOTAL_STEPS,
        progressPercent: 100,
        startedAtIso: nowFallback,
        updatedAtIso: nowFallback,
        completedAtIso: nowFallback,
      };
    }
  }

  return {
    completedTopicIds,
    startedJourneyIds: Array.from(startedJourneySet),
    completedJourneyIds: Array.from(completedJourneySet),
    completedChallengeIds: dedupStrings(input?.completedChallengeIds, validChallengeIds, 150),
    selfReflections,
    personalGoals,
    topicStates,
    lastVisitedTopicId:
      typeof input?.lastVisitedTopicId === 'string' && validTopicIds.has(input.lastVisitedTopicId)
        ? input.lastVisitedTopicId
        : undefined,
    lastVisitedJourneyId:
      typeof input?.lastVisitedJourneyId === 'string' && validJourneyIds.has(input.lastVisitedJourneyId)
        ? input.lastVisitedJourneyId
        : undefined,
  };
}

export interface JourneyProgressSummary {
  journey: FormationJourney;
  completedCount: number;
  totalCount: number;
  percent: number;
  isStarted: boolean;
  isCompleted: boolean;
  nextTopic: FormationTopic | null;
}

export function getJourneyProgress(
  journey: FormationJourney,
  progress: ChristianFormationProgress,
): JourneyProgressSummary {
  const done = new Set(progress.completedTopicIds);
  const completedCount = journey.topicIds.filter((id) => done.has(id)).length;
  const totalCount = journey.topicIds.length;
  const isCompleted = completedCount >= totalCount && totalCount > 0;
  const isStarted = completedCount > 0 || progress.startedJourneyIds.includes(journey.id);
  const nextTopicId = journey.topicIds.find((id) => !done.has(id)) ?? null;
  return {
    journey,
    completedCount,
    totalCount,
    percent: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
    isStarted,
    isCompleted,
    nextTopic: nextTopicId ? FORMATION_TOPIC_BY_ID.get(nextTopicId) ?? null : null,
  };
}

export function filterFormationTopics(opts: {
  categoryId?: FormationCategoryId | 'all';
  query?: string;
  onlyPending?: boolean;
  completedTopicIds?: readonly string[];
}): FormationTopic[] {
  const q = (opts.query ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const doneSet = new Set(opts.completedTopicIds ?? []);

  return ALL_FORMATION_TOPICS.filter((topic) => {
    if (opts.categoryId && opts.categoryId !== 'all' && topic.categoryId !== opts.categoryId) {
      return false;
    }
    if (opts.onlyPending && doneSet.has(topic.id)) {
      return false;
    }
    if (!q) return true;
    const hay = [
      topic.title,
      topic.shortSummary,
      topic.understand.definition,
      ...topic.biblicalFoundation.references.map((r) => r.reference),
    ]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return hay.includes(q);
  });
}

export interface FormationNextRecommendation {
  topic: FormationTopic;
  journey?: FormationJourney;
  reason: string;
}

/**
 * Recommends the next Formation topic considering started journeys first,
 * then user's personal goals/categories, then unexplored categories.
 * Never locks or forces the student into a single journey.
 */
export function getRecommendedFormationStep(
  progress: ChristianFormationProgress,
): FormationNextRecommendation {
  const done = new Set(progress.completedTopicIds);

  // 1. Continue an active started journey first
  for (const jid of progress.startedJourneyIds) {
    const journey = FORMATION_JOURNEY_BY_ID.get(jid);
    if (!journey) continue;
    const nextId = journey.topicIds.find((tid) => !done.has(tid));
    if (nextId) {
      const topic = FORMATION_TOPIC_BY_ID.get(nextId);
      if (topic) {
        return {
          topic,
          journey,
          reason: `Continuação sugerida na ${journey.title}`,
        };
      }
    }
  }

  // 2. Align with active personal goals if any
  const activeGoal = progress.personalGoals.find((g) => !g.completed);
  if (activeGoal) {
    const goalTopic = ALL_FORMATION_TOPICS.find(
      (t) => t.categoryId === activeGoal.categoryId && !done.has(t.id),
    );
    if (goalTopic) {
      return {
        topic: goalTopic,
        reason: `Relacionado ao seu objetivo pessoal "${activeGoal.title}"`,
      };
    }
  }

  // 3. Pick first pending topic from a category not yet explored
  const exploredCats = new Set(
    progress.completedTopicIds
      .map((id) => FORMATION_TOPIC_BY_ID.get(id)?.categoryId)
      .filter(Boolean),
  );
  for (const cat of FORMATION_CATEGORIES) {
    if (!exploredCats.has(cat.id)) {
      const first = ALL_FORMATION_TOPICS.find((t) => t.categoryId === cat.id && !done.has(t.id));
      if (first) {
        return {
          topic: first,
          journey: FORMATION_JOURNEYS.find((j) => j.topicIds.includes(first.id)),
          reason: `Novo tema sugerido em ${cat.title}`,
        };
      }
    }
  }

  // 4. Fallback to first uncompleted topic or first topic overall
  const fallback = ALL_FORMATION_TOPICS.find((t) => !done.has(t.id)) ?? ALL_FORMATION_TOPICS[0];
  return {
    topic: fallback,
    journey: FORMATION_JOURNEYS.find((j) => j.topicIds.includes(fallback.id)),
    reason: 'Próximo passo recomendado na sua Formação Cristã',
  };
}

export function getExploredFormationCategoriesCount(progress: ChristianFormationProgress): number {
  const cats = new Set<FormationCategoryId>();
  for (const tid of progress.completedTopicIds) {
    const topic = FORMATION_TOPIC_BY_ID.get(tid);
    if (topic) cats.add(topic.categoryId);
  }
  return cats.size;
}
