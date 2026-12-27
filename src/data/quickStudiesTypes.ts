export type QuickStudyTestament = 'AT' | 'NT';

export type QuickStudyCategory =
  | 'Curiosidade Bíblica'
  | 'Conexão Canônica'
  | 'Contexto Histórico'
  | 'Personagem'
  | 'Tema Teológico'
  | 'Palavra-Chave';

export interface QuickStudyFiveSteps {
  /** Etapa 1: Introdução — o que é o tema e o que será aprendido */
  intro: {
    heading: string;
    summary: string;
    learningObjective: string;
  };
  /** Etapa 2: Explicação — desenvolvimento principal do assunto */
  explanation: {
    heading: string;
    body: string;
    keyInsight: string;
  };
  /** Etapa 3: Texto de referência central — passagem-chave contextualizada */
  centralReference: {
    heading: string;
    reference: string;
    chapterId: string;
    contextNote: string;
  };
  /** Etapa 4: Conexão bíblica — relação com passagens, personagens, eventos ou ensinos */
  biblicalConnection: {
    heading: string;
    connectionText: string;
    bridgeHighlight: string;
  };
  /** Etapa 5: Reflexão e conclusão — síntese, aplicação prática e pergunta */
  reflection: {
    heading: string;
    synthesis: string;
    practicalApplication: string;
    reflectionQuestion: string;
  };
}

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
