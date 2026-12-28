/**
 * TEVOK — Módulo Formação Cristã (Tipos & Estruturas Pedagógicas)
 *
 * Conecta princípios bíblicos verificáveis à transformação do caráter,
 * hábitos, decisões, relacionamentos e testemunho cristão cotidiano.
 *
 * Princípios obrigatórios:
 * - 5 etapas individuais apresentadas progressivamente (uma por vez).
 * - Fundamentação bíblica obrigatória com livro, capítulo e versículo reais,
 *   distinguindo claramente texto/contexto bíblico da explicação pedagógica.
 * - Diário de evolução estritamente privado (sem exposição pública ou admin).
 * - Autoavaliações reflexivas sem rótulos psicológicos ou diagnósticos espirituais.
 */

export type FormationCategoryId =
  | 'carater_cristao'
  | 'desenvolvimento_pessoal'
  | 'lideranca_crista'
  | 'relacionamentos'
  | 'maturidade_espiritual'
  | 'conduta_sociedade';

export interface FormationCategoryMeta {
  id: FormationCategoryId;
  title: string;
  shortTitle: string;
  subtitle: string;
  keyVerse: string;
}

export interface FormationBiblicalRef {
  /** Referência bíblica válida (ex.: "Filipenses 2:3-8") */
  reference: string;
  /** Síntese fiel do texto e contexto imediato para evitar leituras isoladas */
  biblicalContext: string;
  /** Explicação pedagógica separada do texto bíblico */
  pedagogicalConnection: string;
}

export interface FormationPracticalScenario {
  situation: string;
  biblicalResponse: string;
}

export interface FormationTopic {
  id: string;
  categoryId: FormationCategoryId;
  title: string;
  shortSummary: string;
  estimatedMin: number;
  xpReward: number;
  /** Etapa 1 — Compreender */
  understand: {
    definition: string;
    whyItMatters: string;
    dailyApplication: string;
  };
  /** Etapa 2 — Fundamentação bíblica (obrigatória, >= 2 referências) */
  biblicalFoundation: {
    anchorTextNote: string;
    references: FormationBiblicalRef[];
    theologicalGuardrail: string;
  };
  /** Etapa 3 — Reconhecer na prática */
  recognizeInPractice: {
    intro: string;
    scenarios: FormationPracticalScenario[];
    warningSigns: string[];
  };
  /** Etapa 4 — Exercício prático */
  practicalExercise: {
    challengeId: string;
    title: string;
    instruction: string;
    durationHint: string;
    observableStep: string;
  };
  /** Etapa 5 — Reflexão final (não diagnóstica) */
  finalReflection: {
    questions: string[];
    consolidationPrompt: string;
    prayerFocus: string;
  };
}

export interface FormationJourney {
  id: string;
  title: string;
  subtitle: string;
  objective: string;
  anchorReference: string;
  topicIds: string[];
  estimatedDays: number;
  completionXpBonus: number;
}

export interface FormationDiaryEntry {
  id: string;
  date: string;
  topicId?: string;
  journeyId?: string;
  title: string;
  content: string;
  createdAtIso: string;
}

export interface FormationPersonalGoal {
  id: string;
  title: string;
  categoryId: FormationCategoryId;
  completed: boolean;
  createdAtIso: string;
  completedAtIso?: string;
}

export interface FormationSelfReflectionRecord {
  topicId: string;
  date: string;
  /** Escala reflexiva pessoal (1 = Começando a praticar, 2 = Em construção, 3 = Praticando com constância). Nunca diagnóstica. */
  practiceStage: 1 | 2 | 3;
  personalCommitment: string;
}

export type FormationTopicStatus = 'not_started' | 'in_progress' | 'paused' | 'completed';

export interface FormationTopicProgress {
  status: FormationTopicStatus;
  currentStep: number; // 0 .. FORMATION_TOTAL_STEPS - 1
  lastCompletedStep: number; // -1 .. FORMATION_TOTAL_STEPS - 1
  totalSteps: number; // 5
  progressPercent: number; // 0 .. 100
  journeyId?: string;
  startedAtIso: string;
  updatedAtIso: string;
  completedAtIso?: string;
}

export interface ChristianFormationProgress {
  completedTopicIds: string[];
  startedJourneyIds: string[];
  completedJourneyIds: string[];
  completedChallengeIds: string[];
  selfReflections: FormationSelfReflectionRecord[];
  personalGoals: FormationPersonalGoal[];
  lastVisitedTopicId?: string;
  lastVisitedJourneyId?: string;
  topicStates?: Record<string, FormationTopicProgress>;
}

export const FORMATION_STEP_LABELS = [
  '1. Compreender',
  '2. Fundamentação bíblica',
  '3. Reconhecer na prática',
  '4. Exercício prático',
  '5. Reflexão final',
] as const;

export const FORMATION_TOTAL_STEPS = 5;
