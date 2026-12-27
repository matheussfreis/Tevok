export type OTStudyDifficulty = 'Iniciante' | 'Intermediário' | 'Avançado';

export type OTGroup =
  | 'Pentateuco'
  | 'Livros Históricos'
  | 'Poéticos e Sapienciais'
  | 'Profetas Maiores'
  | 'Profetas Menores';

export const OT_GROUPS: OTGroup[] = [
  'Pentateuco',
  'Livros Históricos',
  'Poéticos e Sapienciais',
  'Profetas Maiores',
  'Profetas Menores',
];

export interface OTStudyCrossRef {
  ref: string;
  reason: string;
}

export interface OTStudyQuickQuiz {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface OTStudy {
  id: string;
  contentType: 'estudo_biblico';
  testament: 'AT';
  group: OTGroup;
  bookId: string;
  bookName: string;
  orderInBook: number;
  globalOrder: number;
  title: string;
  description: string;
  keyRef: string;
  chapterId: string;
  learningObjective: string;
  historicalContext: string;
  deepDevelopment: string;
  theologicalExplanation: string;
  charactersInvolved: Array<{ name: string; role: string; characterId?: string }>;
  culturalGeoContext: string;
  atlasPlaceIds?: string[];
  crossReferences: OTStudyCrossRef[];
  practicalApplication: string;
  reflectionQuestions: string[];
  learningSummary: string[];
  relatedCharacterIds: string[];
  relatedTermIds: string[];
  relatedStudyIds?: string[];
  tags: string[];
  difficulty: OTStudyDifficulty;
  estimatedMin: number;
  xpReward: number;
  updatedAt: string;
  quickQuiz: OTStudyQuickQuiz;
}

export interface OTStudySeed {
  id: string;
  bookId: string;
  bookName: string;
  group: OTGroup;
  orderInBook: number;
  title: string;
  description: string;
  keyRef: string;
  chapterId: string;
  learningObjective: string;
  historicalContext: string;
  deepDevelopment: string;
  theologicalExplanation: string;
  charactersInvolved: Array<{ name: string; role: string; characterId?: string }>;
  culturalGeoContext: string;
  atlasPlaceIds?: string[];
  crossReferences: OTStudyCrossRef[];
  practicalApplication: string;
  reflectionQuestions: string[];
  learningSummary: string[];
  relatedCharacterIds: string[];
  relatedTermIds: string[];
  relatedStudyIds?: string[];
  tags: string[];
  difficulty: OTStudyDifficulty;
  estimatedMin: number;
  quickQuiz: OTStudyQuickQuiz;
}

export const OT_CONTENT_UPDATED_AT = '2026-12-27';

export function hydrateOTStudies(seeds: OTStudySeed[], startOrder = 1): OTStudy[] {
  return seeds.map((s, idx) => ({
    ...s,
    contentType: 'estudo_biblico',
    testament: 'AT',
    globalOrder: startOrder + idx,
    xpReward: s.difficulty === 'Avançado' ? 20 : s.difficulty === 'Intermediário' ? 18 : 15,
    updatedAt: OT_CONTENT_UPDATED_AT,
  }));
}
