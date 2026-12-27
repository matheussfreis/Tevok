import type { CompetencyKey, Difficulty } from '../../types/teolearn';

export type LessonAuditClassification =
  | 'ADEQUADO'
  | 'INCOMPLETO'
  | 'SUPERFICIAL'
  | 'REPETIDO'
  | 'DESCONTEXTUALIZADO'
  | 'PRECISA_SER_DIVIDIDO'
  | 'PRECISA_SER_REESTRUTURADO'
  | 'PRECISA_SER_CRIADO';

export type EditorialValidationStatus =
  | 'IMPLEMENTADO'
  | 'PARCIALMENTE_IMPLEMENTADO'
  | 'EM_DESENVOLVIMENTO'
  | 'PENDENTE'
  | 'NAO_VALIDADO';

export type PedagogicalStageKey =
  | 'conhecer'
  | 'compreender'
  | 'interpretar'
  | 'relacionar'
  | 'aplicar'
  | 'ensinar';

export const TEVOK_PEDAGOGICAL_STAGES: ReadonlyArray<{
  key: PedagogicalStageKey;
  order: number;
  label: string;
  description: string;
}> = [
  { key: 'conhecer', order: 1, label: 'Conhecer', description: 'Identificar o livro, texto, contexto e objetivos da aula.' },
  { key: 'compreender', order: 2, label: 'Compreender', description: 'Acompanhar o desenvolvimento progressivo da passagem.' },
  { key: 'interpretar', order: 3, label: 'Interpretar', description: 'Analisar conceitos-chave, termos originais e sentido teológico.' },
  { key: 'relacionar', order: 4, label: 'Relacionar', description: 'Conectar AT/NT, tipologia bíblica, profecias e passagens paralelas.' },
  { key: 'aplicar', order: 5, label: 'Aplicar', description: 'Traduzir a verdade bíblica para a vida cristã concreta.' },
  { key: 'ensinar', order: 6, label: 'Ensinar', description: 'Revisar, responder avaliação com "Não sei" e explicar com clareza.' },
];

export interface BookCoverageBreakdown {
  essentialThemesPercent: number;
  keyPassagesPercent: number;
  historicalContextPercent: number;
  theologicalPercent: number;
  overallPercent: number;
}

/**
 * 21-field individual curricular matrix entry for each of the 66 biblical books.
 */
export interface BookCurriculumMatrixEntry {
  bookId: string;
  name: string;
  testament: 'AT' | 'NT';
  literaryCategory: string;
  chaptersCount: number;
  historicalContext: string;
  authorship: string;
  datePeriod: string;
  geographicContext: string;
  literaryStructure: string;
  coreThemes: string[];
  keyCharacters: string[];
  essentialEvents: string[];
  keyPassages: string[];
  doctrinesAndTheology: string[];
  crossBookRelations: string[];
  practicalApplications: string[];
  existingLessonCount: number;
  recommendedRange: { min: number; max: number };
  identifiedGaps: string[];
  lessonsToFix: string[];
  lessonsToSplit: string[];
  duplicateMerges: string[];
  coverage: BookCoverageBreakdown;
  editorialStatus: EditorialValidationStatus;
  balanceNote: string;
}

export interface PedagogicalLessonMeta {
  id: string;
  bookId: string;
  bookName: string;
  testament: 'AT' | 'NT';
  chaptersCovered: string;
  theme: string;
  objectives: string[];
  competencies: CompetencyKey[];
  difficulty: Difficulty;
  keyRef: string;
  prerequisites: string[];
  relatedLessonIds: string[];
  categories: string[];
  estimatedMin: number;
  editorialState: LessonAuditClassification;
}

export interface ContentValidationIssue {
  id: string;
  severity: 'error' | 'warn' | 'info';
  code:
    | 'MISSING_REF'
    | 'INVALID_REF'
    | 'MISSING_OBJECTIVE'
    | 'DUPLICATE_ID'
    | 'DUPLICATE_TITLE'
    | 'LOW_COVERAGE'
    | 'FLAT_DISTRIBUTION'
    | 'BROKEN_PREREQ'
    | 'QUIZ_NO_ANSWER'
    | 'NO_CONNECTION';
  scope: 'AT' | 'NT' | 'BOOK' | 'GERAL';
  bookId?: string;
  lessonId?: string;
  message: string;
}

export interface ContentValidationReport {
  generatedAtIso: string;
  totalBooks: number;
  otBooksCount: number;
  ntBooksCount: number;
  totalLessons: number;
  otLessonsCount: number;
  ntLessonsCount: number;
  validRefsCount: number;
  invalidRefsCount: number;
  duplicateIdsCount: number;
  duplicateTitlesCount: number;
  missingObjectivesCount: number;
  quizIssuesCount: number;
  booksBelow75Coverage: number;
  editorialCounts: Record<EditorialValidationStatus, number>;
  lessonStatusCounts: Record<LessonAuditClassification, number>;
  issues: ContentValidationIssue[];
  averageCoveragePercent: number;
}
