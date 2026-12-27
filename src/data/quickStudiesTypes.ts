export type QuickStudyTestament = 'AT' | 'NT';

export type QuickStudyCategory =
  | 'Curiosidade Bíblica'
  | 'Conexão Canônica'
  | 'Contexto Histórico'
  | 'Personagem'
  | 'Tema Teológico'
  | 'Palavra-Chave';

export interface QuickStudyItem {
  id: string; // 'qs-at-01'..'qs-at-50' | 'qs-nt-01'..'qs-nt-50'
  testament: QuickStudyTestament;
  number: number; // 1..50
  title: string;
  brief: string;
  category: QuickStudyCategory;
  bookId: string;
  bookName: string;
  keyRef: string;
  chapterId: string;
  content: string;
  connectionNote: string;
  estimatedMin: number;
  xpReward: number;
}
