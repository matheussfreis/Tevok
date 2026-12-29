import type { CompetencyKey, Difficulty, QuizQuestion } from '../types/teolearn';

export type GiftThemeId =
  | 'tema-manifestacao'
  | 'tema-servico'
  | 'tema-ministeriais'
  | 'tema-outros';

export type GiftStudyStatus = 'not_started' | 'in_progress' | 'completed';

export type GiftQuizFocus = 'interpretacao' | 'aplicacao' | 'discernimento';

export interface GiftQuizQuestion {
  id: string;
  focus: GiftQuizFocus;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  reference: string;
  explanation: string;
  contextualization: string;
  competency: CompetencyKey;
}

export interface GiftBiblicalExample {
  reference: string;
  summary: string;
}

export interface GiftFullStudy {
  id: string;
  themeId: GiftThemeId;
  name: string;
  shortReference: string;
  subtitle: string;
  /** Etapa 1 — Conhecendo o dom */
  step1Knowing: {
    whatIs: string;
    purpose: string;
    churchImportance: string;
    distinctionsVsSimilar: string;
  };
  /** Etapa 2 — Fundamentação bíblica */
  step2Biblical: {
    references: string[];
    passageContext: string;
    occurrencesExplanation: string;
    biblicalExamples: GiftBiblicalExample[];
  };
  /** Etapa 3 — Funcionamento e aplicação */
  step3Application: {
    howItAppearsInScripture: string;
    edificationPurpose: string;
    responsibleExercise: string;
    cautionsAndLimits: string;
  };
  /** Etapa 4 — Discernimento (nunca diagnóstico automático) */
  step4Discernment: {
    howToStudy: string;
    principlesOfLoveAndOrder: string;
    reflectiveQuestions: string[];
    matureCounselGuidance: string;
  };
  /** Etapa 5 — Desenvolvimento e maturidade */
  step5Maturity: {
    deepeningUnderstanding: string;
    preparationPractices: string[];
    avoidingExcesses: string;
    servingOthers: string;
    theologicalGuardrail: string;
  };
  /** Etapa 6 — Quiz e avaliação contextual (3 questões: interpretação, aplicação, discernimento) */
  step6Quiz: [GiftQuizQuestion, GiftQuizQuestion, GiftQuizQuestion];
  /** Etapa 7 — Conclusão */
  step7Conclusion: {
    synthesis: string;
    finalReflection: string;
    furtherStudyReferences: string[];
  };
}

export interface GiftThemeComparison {
  pairTitle: string;
  similarity: string;
  keyDifference: string;
  biblicalAnchor: string;
}

export interface GiftThemeDiscernmentExercise {
  title: string;
  scenario: string;
  guidingQuestion: string;
  options: Array<{
    label: string;
    isBiblical: boolean;
    feedback: string;
  }>;
  biblicalReference: string;
}

export interface GiftThemeJourney {
  id: GiftThemeId;
  order: number;
  title: string;
  shortTitle: string;
  biblicalAnchor: string;
  subtitle: string;
  introduction: string;
  biblicalFoundation: {
    keyPassages: string[];
    contextOverview: string;
    theologicalFocus: string;
  };
  giftIds: string[];
  crossThemeNote?: string;
  comparisons: GiftThemeComparison[];
  discernmentExercise: GiftThemeDiscernmentExercise;
  themeQuiz: GiftQuizQuestion[];
  conclusionSummary: string;
  conclusionTakeaways: string[];
}

export interface GiftConceptDistinction {
  id: 'dons-espirituais' | 'dons-ministeriais' | 'habilidades-naturais' | 'fruto-espirito' | 'virtudes-cristas';
  title: string;
  biblicalReference: string;
  essence: string;
  whoReceives: string;
  purpose: string;
  commonConfusion: string;
}

export interface GiftItemProgress {
  status: GiftStudyStatus;
  /** 0..6 representing Etapas 1..7 */
  currentStep: number;
  visitedSteps: number[];
  /** QuestionId -> selected option index (0..3) or 'idk' ("Não sei") */
  quizAnswers: Record<string, number | 'idk'>;
  quizCompleted: boolean;
  startedAtIso?: string;
  completedAtIso?: string;
  updatedAtIso: string;
}

export interface GiftsProgressState {
  byGiftId: Record<string, GiftItemProgress>;
  completedThemeIds: GiftThemeId[];
  completedThemeQuizIds: GiftThemeId[];
  lastVisitedThemeId?: GiftThemeId;
  lastVisitedGiftId?: string;
}

export const GIFT_STEP_TITLES = [
  'Conhecendo o dom',
  'Fundamentação bíblica',
  'Funcionamento e aplicação',
  'Discernimento',
  'Desenvolvimento e maturidade',
  'Quiz e avaliação',
  'Conclusão',
] as const;

export const TOTAL_GIFT_STEPS = 7;

export function toCanonicalGiftQuizQuestion(
  giftName: string,
  q: GiftQuizQuestion,
): QuizQuestion {
  return {
    id: q.id,
    category: `Dons Espirituais · ${giftName}`,
    testament: 'NT',
    format: q.focus === 'interpretacao' ? 'interpret' : 'multiple_choice',
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: [...q.options],
    correctIndex: q.correctIndex,
    reference: q.reference,
    explanation: q.explanation,
    contextualization: q.contextualization,
    competency: q.competency,
  };
}
