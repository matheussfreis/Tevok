import type { QuickStudyCategory, QuickStudyFiveSteps, QuickStudyItem } from './quickStudiesTypes';

const OBJECTIVE_BY_CATEGORY: Record<QuickStudyCategory, (item: QuickStudyItem) => string> = {
  'Curiosidade Bíblica': (item) =>
    `Compreender o detalhe bíblico em ${item.keyRef} e perceber como esse elemento ilumina a mensagem de ${item.bookName}.`,
  'Conexão Canônica': (item) =>
    `Enxergar como ${item.keyRef} em ${item.bookName} se conecta ao grande plano redentor entre Antigo e Novo Testamento.`,
  'Contexto Histórico': (item) =>
    `Situar ${item.keyRef} no cenário histórico e cultural de ${item.bookName} para ler o texto sem distorções modernas.`,
  Personagem: (item) =>
    `Observar o papel histórico e espiritual desse personagem em ${item.bookName} (${item.keyRef}) e o que sua trajetória ensina hoje.`,
  'Tema Teológico': (item) =>
    `Aprofundar o ensino central apresentado em ${item.keyRef} e sua importância para a fé cristã no livro de ${item.bookName}.`,
  'Palavra-Chave': (item) =>
    `Entender o sentido bíblico da expressão usada em ${item.keyRef} e como ela enriquece a leitura de ${item.bookName}.`,
};

const CONTEXT_GUIDE_BY_CATEGORY: Record<QuickStudyCategory, (item: QuickStudyItem) => string> = {
  'Curiosidade Bíblica': (item) =>
    `Ao ler ${item.keyRef} em ${item.bookName}, observe os versículos imediatamente anteriores e posteriores: detalhes narrativos e culturais na Bíblia nunca são adornos vazios, mas pistas intencionais do autor inspirado.`,
  'Conexão Canônica': (item) =>
    `Leia ${item.keyRef} como parte da história contínua das Escrituras. Em ${item.bookName}, essa passagem prepara ou cumpre promessas que atravessam toda a revelação bíblica.`,
  'Contexto Histórico': (item) =>
    `Para interpretar ${item.keyRef} com fidelidade, leve em conta os costumes, a geografia e os desafios vividos pelos ouvintes originais de ${item.bookName}.`,
  Personagem: (item) =>
    `Observe em ${item.keyRef} as escolhas, virtudes e fragilidades retratadas em ${item.bookName}. A Escritura apresenta pessoas reais para destacar a fidelidade e a graça de Deus.`,
  'Tema Teológico': (item) =>
    `Em ${item.keyRef}, o livro de ${item.bookName} concentra uma verdade doutrinária essencial. Leia o trecho devagar, notando o que ele revela sobre o caráter de Deus e a resposta humana.`,
  'Palavra-Chave': (item) =>
    `No texto de ${item.keyRef}, a escolha vocabular em ${item.bookName} carrega peso teológico preciso. Relacione o termo ao restante do capítulo para captar toda a sua riqueza.`,
};

const APPLICATION_BY_CATEGORY: Record<QuickStudyCategory, (item: QuickStudyItem) => string> = {
  'Curiosidade Bíblica': (item) =>
    `Ao reler ${item.bookName}, desacelere diante de detalhes aparentemente pequenos em ${item.keyRef}: muitas vezes é ali que o texto revela profundidade e beleza pastoral.`,
  'Conexão Canônica': (item) =>
    `Cultive o hábito de ler Antigo e Novo Testamento juntos: a ligação entre ${item.keyRef} e o restante da Escritura fortalece a confiança na unidade do plano de Deus.`,
  'Contexto Histórico': (item) =>
    `Antes de aplicar um versículo de ${item.bookName}, pergunte primeiro o que ele significou no contexto original de ${item.keyRef}; isso protege sua fé contra leituras apressadas.`,
  Personagem: (item) =>
    `Identifique um passo concreto de obediência, humildade ou vigilância inspirado no relato de ${item.keyRef} e pratique-o em suas relações nesta semana.`,
  'Tema Teológico': (item) =>
    `Transforme a verdade de ${item.keyRef} em oração e prática diária: boa teologia em ${item.bookName} sempre conduz a adoração sincera e caráter transformado.`,
  'Palavra-Chave': (item) =>
    `Sempre que encontrar essa ideia em sua leitura de ${item.bookName} ou em outros livros bíblicos, recorde o sentido autêntico de ${item.keyRef} para meditar com mais clareza.`,
};

const QUESTION_BY_CATEGORY: Record<QuickStudyCategory, (item: QuickStudyItem) => string> = {
  'Curiosidade Bíblica': (item) =>
    `Como esse detalhe observado em ${item.keyRef} amplia a maneira como você lê ${item.bookName}?`,
  'Conexão Canônica': (item) =>
    `O que a conexão entre ${item.keyRef} e o restante da Bíblia revela sobre a fidelidade de Deus ao longo da história?`,
  'Contexto Histórico': (item) =>
    `Que diferença faz conhecer o contexto histórico de ${item.keyRef} ao aplicar essa passagem à sua vida hoje?`,
  Personagem: (item) =>
    `Qual atitude ou lição presente nesse episódio de ${item.keyRef} desafia você a crescer na caminhada com Cristo?`,
  'Tema Teológico': (item) =>
    `Como a verdade central de ${item.keyRef} pode moldar suas decisões, orações e confiança em Deus nesta semana?`,
  'Palavra-Chave': (item) =>
    `De que maneira compreender melhor o sentido dessa palavra em ${item.keyRef} aprofunda sua adoração e entendimento da Palavra?`,
};

export const QUICK_STUDY_STEP_LABELS = [
  'Introdução',
  'Explicação',
  'Texto de referência central',
  'Conexão bíblica',
  'Reflexão e conclusão',
] as const;

export const QUICK_STUDY_TOTAL_STEPS = QUICK_STUDY_STEP_LABELS.length; // 5

/**
 * Deterministically builds the mandatory 5-step pedagogical flow for any of the
 * 100 Quick Studies (50 AT + 50 NT), preserving 100% of existing IDs and content
 * while presenting ONE focused stage per screen.
 */
export function buildQuickStudyFiveSteps(item: QuickStudyItem): QuickStudyFiveSteps {
  const testamentName = item.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';
  const bridgeTarget =
    item.testament === 'AT'
      ? 'Ponte com o cumprimento em Cristo e o conjunto do cânon bíblico'
      : 'Raiz nas Escrituras do Antigo Testamento e unidade da mensagem apostólica';

  return {
    intro: {
      heading: 'Introdução',
      summary: item.brief,
      learningObjective: OBJECTIVE_BY_CATEGORY[item.category](item),
    },
    explanation: {
      heading: 'Explicação',
      body: item.content,
      keyInsight: `Estudo rápido #${item.number} do ${testamentName} · Categoria: ${item.category} (${item.bookName}).`,
    },
    centralReference: {
      heading: 'Texto de referência central',
      reference: item.keyRef,
      chapterId: item.chapterId,
      contextNote: CONTEXT_GUIDE_BY_CATEGORY[item.category](item),
    },
    biblicalConnection: {
      heading: 'Conexão bíblica',
      connectionText: item.connectionNote,
      bridgeHighlight: bridgeTarget,
    },
    reflection: {
      heading: 'Reflexão e conclusão',
      synthesis: `${item.brief} Em ${item.keyRef}, ${item.bookName} nos lembra que cada detalhe da Escritura serve para edificar uma fé lúcida e obediente.`,
      practicalApplication: APPLICATION_BY_CATEGORY[item.category](item),
      reflectionQuestion: QUESTION_BY_CATEGORY[item.category](item),
    },
  };
}
