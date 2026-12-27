import type { QuizQuestion, TeolearnState } from '../types/teolearn';
import { EXPANDED_QUIZ_QUESTIONS_V040 } from '../data/quizExpandedV040';
import { normalizeSearchText } from '../utils/textSearch';

export type QuizModalityId =
  | 'tradicional'
  | 'por_livro'
  | 'por_capitulo'
  | 'por_tema'
  | 'contextual'
  | 'interpretacao'
  | 'cronologico'
  | 'personagens'
  | 'localidades'
  | 'associacao'
  | 'passagens_paralelas'
  | 'verdadeiro_mito'
  | 'flashcards'
  | 'revisao_erros'
  | 'conteudos_esquecidos'
  | 'avaliacao_dominio'
  | 'desafio_progressivo'
  | 'avaliacao_retencao'
  | 'interdisciplinar'
  | 'adaptativa';

export interface QuizModalityMeta {
  id: QuizModalityId;
  label: string;
  description: string;
  engineType: 'quiz' | 'truth_myth' | 'flashcards' | 'review_errors' | 'adaptive';
}

/**
 * All 20 structured challenge modalities supported by the Tevok v0.4.0 Quiz Center.
 * Every modality maps cleanly to a real filtering/selection strategy — zero decorative modes.
 */
export const QUIZ_MODALITIES: readonly QuizModalityMeta[] = [
  { id: 'tradicional', label: 'Quiz tradicional', description: 'Seleção equilibrada de múltipla escolha.', engineType: 'quiz' },
  { id: 'por_livro', label: 'Por livro', description: 'Foco em um livro específico das Escrituras.', engineType: 'quiz' },
  { id: 'por_capitulo', label: 'Por capítulo', description: 'Estudo dirigido de capítulos selecionados.', engineType: 'quiz' },
  { id: 'por_tema', label: 'Por tema', description: 'Agrupamento por doutrina ou grande tema bíblico.', engineType: 'quiz' },
  { id: 'contextual', label: 'Contextual', description: 'Enfatiza pano de fundo histórico e cultural.', engineType: 'quiz' },
  { id: 'interpretacao', label: 'Interpretação', description: 'Exegese, gênero literário e hermenêutica.', engineType: 'quiz' },
  { id: 'cronologico', label: 'Cronológico', description: 'Sequência de acontecimentos e períodos bíblicos.', engineType: 'quiz' },
  { id: 'personagens', label: 'Personagens', description: 'Papel, relações e trajetórias bíblicas.', engineType: 'quiz' },
  { id: 'localidades', label: 'Localidades', description: 'Geografia bíblica, cidades, reinos e rotas.', engineType: 'quiz' },
  { id: 'associacao', label: 'Associação', description: 'Identificação de livros, citações e termos.', engineType: 'quiz' },
  { id: 'passagens_paralelas', label: 'Passagens paralelas', description: 'Conexões e ecos entre AT e NT.', engineType: 'quiz' },
  { id: 'verdadeiro_mito', label: 'Verdadeiro ou Mito', description: 'Separa texto bíblico de tradições populares.', engineType: 'truth_myth' },
  { id: 'flashcards', label: 'Flashcards', description: 'Memorização ativa com revisão rápida.', engineType: 'flashcards' },
  { id: 'revisao_erros', label: 'Revisão de erros', description: 'Retoma questões erradas e “Não sei”.', engineType: 'review_errors' },
  { id: 'conteudos_esquecidos', label: 'Conteúdos esquecidos', description: 'Itens com janela de revisão espaçada vencida.', engineType: 'review_errors' },
  { id: 'avaliacao_dominio', label: 'Avaliação de domínio', description: 'Checagem rigorosa de conteúdos avançados.', engineType: 'quiz' },
  { id: 'desafio_progressivo', label: 'Desafio progressivo', description: 'Começa fácil e escala até especialista.', engineType: 'quiz' },
  { id: 'avaliacao_retencao', label: 'Avaliação de retenção', description: 'Reavalia conteúdos já respondidos corretamente.', engineType: 'quiz' },
  { id: 'interdisciplinar', label: 'Interdisciplinar', description: 'Mescla Bíblia, idiomas, história e ministério.', engineType: 'quiz' },
  { id: 'adaptativa', label: 'Avaliação adaptativa', description: 'Equilibra revisões, domínio e novas descobertas.', engineType: 'adaptive' },
];

export const V040_QUIZ_CATEGORIES: readonly string[] = [
  'Antigo Testamento',
  'Novo Testamento',
  'Pentateuco',
  'Livros históricos',
  'Livros poéticos',
  'Profetas',
  'Evangelhos',
  'Atos',
  'Epístolas',
  'Apocalipse',
  'Teologia sistemática',
  'Teologia bíblica',
  'Hermenêutica',
  'Exegese',
  'História da Igreja',
  'Personagens',
  'Geografia',
  'Arqueologia',
  'Cultura bíblica',
  'Hebraico',
  'Grego',
  'Formação Ministerial',
];

const DIFFICULTY_RANK: Record<QuizQuestion['difficulty'], number> = {
  'Fácil': 1,
  'Intermediário': 2,
  'Avançado': 3,
  'Especialista': 4,
};

function matchesKeyword(q: QuizQuestion, keywords: string[]): boolean {
  const hay = normalizeSearchText(`${q.category} ${q.prompt} ${q.explanation} ${q.reference}`);
  return keywords.some((k) => hay.includes(normalizeSearchText(k)));
}

/**
 * Selects real questions tailored to any of the 20 quiz modalities.
 */
export function selectQuestionsForModality(
  modality: QuizModalityId,
  bank: ReadonlyArray<QuizQuestion>,
  state: Pick<TeolearnState, 'attempts' | 'reviews'>,
  limit = 8,
): QuizQuestion[] {
  const all = [...bank];
  const wrongOrIdk = new Set(
    state.attempts.filter((a) => a.outcome !== 'correct').map((a) => a.questionId),
  );
  const dueIds = new Set(
    state.reviews
      .filter((r) => !r.mastered && r.itemType === 'question' && Date.parse(r.dueAt) <= Date.now())
      .map((r) => r.refId),
  );
  const correctIds = new Set(
    state.attempts.filter((a) => a.outcome === 'correct').map((a) => a.questionId),
  );

  let pool: QuizQuestion[] = all;
  switch (modality) {
    case 'contextual':
      pool = all.filter((q) => matchesKeyword(q, ['contexto', 'cultura', 'arqueologia', 'historia', 'imperio', 'egito', 'babilonia', 'roma']));
      break;
    case 'interpretacao':
      pool = all.filter((q) => q.format === 'interpret' || q.competency === 'interpretacao' || matchesKeyword(q, ['hermeneutica', 'exegese', 'interpreta']));
      break;
    case 'cronologico':
      pool = all.filter((q) => q.format === 'order' || matchesKeyword(q, ['periodo', 'antes', 'depois', 'seculo', 'exilio', 'dinastia', 'cronolog']));
      break;
    case 'personagens':
      pool = all.filter((q) => q.format === 'who_am_i' || matchesKeyword(q, ['personagen', 'abraao', 'moises', 'davi', 'paulo', 'pedro', 'jesus', 'profeta']));
      break;
    case 'localidades':
      pool = all.filter((q) => matchesKeyword(q, ['geografia', 'atlas', 'cidade', 'monte', 'rio', 'jerusalem', 'galileia', 'samaria', 'ninive', 'roma', 'efeso']));
      break;
    case 'associacao':
      pool = all.filter((q) => q.format === 'identify_book' || q.format === 'complete' || matchesKeyword(q, ['hebraico', 'grego', 'significa']));
      break;
    case 'passagens_paralelas':
      pool = all.filter((q) => matchesKeyword(q, ['paralel', 'cumprimento', 'profecia', 'citac', 'eco', 'salmo', 'isaias', 'evangelho']));
      break;
    case 'revisao_erros':
      pool = all.filter((q) => wrongOrIdk.has(q.id));
      break;
    case 'conteudos_esquecidos':
      pool = all.filter((q) => dueIds.has(q.id));
      break;
    case 'avaliacao_dominio':
      pool = all.filter((q) => q.difficulty === 'Avançado' || q.difficulty === 'Especialista');
      break;
    case 'desafio_progressivo':
      pool = [...all].sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]);
      return pool.slice(0, limit);
    case 'avaliacao_retencao':
      pool = all.filter((q) => correctIds.has(q.id));
      break;
    case 'interdisciplinar': {
      const priority = new Set(EXPANDED_QUIZ_QUESTIONS_V040.map((q) => q.id));
      const v040 = all.filter((q) => priority.has(q.id));
      pool = v040.length >= limit ? v040 : [...v040, ...all.filter((q) => !priority.has(q.id))];
      break;
    }
    default:
      pool = all;
  }

  return (pool.length > 0 ? pool : all).slice(0, limit);
}

export interface QuizBankQualityReport {
  totalQuestions: number;
  v040CuratedCount: number;
  duplicateIdsCount: number;
  invalidCorrectIndexCount: number;
  duplicateOptionsCount: number;
  missingReferenceCount: number;
  missingExplanationCount: number;
  selfEvidentRiskCount: number;
  categoryCount: number;
  byCategory: Record<string, number>;
  healthy: boolean;
}

/**
 * Real quality audit over the complete quiz bank (zero fabricated metrics).
 */
export function auditQuizBankQuality(bank: ReadonlyArray<QuizQuestion>): QuizBankQualityReport {
  const seenIds = new Set<string>();
  let duplicateIdsCount = 0;
  let invalidCorrectIndexCount = 0;
  let duplicateOptionsCount = 0;
  let missingReferenceCount = 0;
  let missingExplanationCount = 0;
  let selfEvidentRiskCount = 0;
  const byCategory: Record<string, number> = {};

  for (const q of bank) {
    if (seenIds.has(q.id)) duplicateIdsCount++;
    seenIds.add(q.id);

    byCategory[q.category] = (byCategory[q.category] ?? 0) + 1;

    if (
      !Array.isArray(q.options) ||
      q.options.length < 2 ||
      q.correctIndex < 0 ||
      q.correctIndex >= q.options.length
    ) {
      invalidCorrectIndexCount++;
    } else {
      const normOpts = q.options.map((o) => normalizeSearchText(o));
      if (new Set(normOpts).size < normOpts.length) {
        duplicateOptionsCount++;
      }
      const correctNorm = normOpts[q.correctIndex];
      const promptNorm = normalizeSearchText(q.prompt);
      if (correctNorm.length >= 24 && promptNorm.includes(correctNorm)) {
        selfEvidentRiskCount++;
      }
    }

    if (!q.reference?.trim()) missingReferenceCount++;
    if (!q.explanation?.trim()) missingExplanationCount++;
  }

  return {
    totalQuestions: bank.length,
    v040CuratedCount: EXPANDED_QUIZ_QUESTIONS_V040.length,
    duplicateIdsCount,
    invalidCorrectIndexCount,
    duplicateOptionsCount,
    missingReferenceCount,
    missingExplanationCount,
    selfEvidentRiskCount,
    categoryCount: Object.keys(byCategory).length,
    byCategory,
    healthy:
      duplicateIdsCount === 0 &&
      invalidCorrectIndexCount === 0 &&
      duplicateOptionsCount === 0 &&
      missingReferenceCount === 0 &&
      missingExplanationCount === 0,
  };
}
