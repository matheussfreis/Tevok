import { FULL_BIBLE_BOOKS } from './bibleLibrary';
import { inferTestament } from './megaQuizBank';
import { FlashcardItem, TruthOrMythItem } from '../data/challengesExpandedData';
import { Difficulty, QuizQuestion, TeolearnState } from '../types/teolearn';

export type ChallengeActivityType =
  | 'adaptive'
  | 'quiz'
  | 'truth_myth'
  | 'flashcards'
  | 'review_errors'
  | 'review_studied';

export type ChallengeBookScope = 'all' | 'book' | 'chapter' | 'range';
export type ChallengeStudyScope = 'all' | 'studied_only' | 'not_reviewed' | 'errors_idk';

export interface ChallengeFilterConfig {
  activityType: ChallengeActivityType;
  testament: 'ALL' | 'NT' | 'AT';
  bookScope: ChallengeBookScope;
  bookName: string; // 'Todos' or book display name
  chapterStart: number;
  chapterEnd: number;
  theme: string; // 'Todos' or thematic label
  difficulty: 'Todas' | Difficulty;
  questionCount: number;
  studyScope: ChallengeStudyScope;
}

export const DEFAULT_CHALLENGE_FILTERS: ChallengeFilterConfig = {
  activityType: 'quiz',
  testament: 'ALL',
  bookScope: 'all',
  bookName: 'Todos',
  chapterStart: 1,
  chapterEnd: 1,
  theme: 'Todos',
  difficulty: 'Todas',
  questionCount: 8,
  studyScope: 'all',
};

export interface StudiedContext {
  readChapterIds: Set<string>;
  readBookNames: Set<string>;
  studiedBookNames: Set<string>;
  answeredQuestionIds: Set<string>;
  wrongQuestionIds: Set<string>;
  idkQuestionIds: Set<string>;
  pendingReviewQuestionIds: Set<string>;
  weakCategories: Set<string>;
  hasAnyStudiedContent: boolean;
  totalReadChapters: number;
  totalCompletedLessons: number;
  totalAnsweredQuestions: number;
  totalPendingReview: number;
  totalPendingIdk: number;
  recommendedDifficulty: Difficulty;
}

export interface AutoAdaptivePlan {
  questions: QuizQuestion[];
  breakdown: {
    reviewCount: number;
    studiedCount: number;
    discoveryCount: number;
  };
  targetDifficulty: Difficulty;
  summaryText: string;
}

export const CHALLENGE_THEME_GROUPS: Array<{ id: string; label: string; matchCategories: string[] }> = [
  { id: 'Todos', label: 'Todos os temas', matchCategories: [] },
  { id: 'Evangelhos', label: 'Evangelhos', matchCategories: ['Evangelhos'] },
  { id: 'Antigo Testamento', label: 'Antigo Testamento', matchCategories: ['Antigo Testamento', 'Pentateuco', 'Livros Poéticos', 'Livros Históricos', 'Profetas'] },
  { id: 'Novo Testamento', label: 'Novo Testamento e Cartas', matchCategories: ['Novo Testamento', 'Atos', 'Cartas Paulinas', 'Cartas Gerais'] },
  { id: 'Personagens', label: 'Personagens Bíblicos', matchCategories: ['Personagens'] },
  { id: 'Acontecimentos Bíblicos', label: 'Acontecimentos Bíblicos', matchCategories: ['Acontecimentos Bíblicos', 'História Bíblica'] },
  { id: 'Geografia e História', label: 'Geografia e História', matchCategories: ['Geografia e História', 'Atlas e Geografia', 'História Bíblica'] },
  { id: 'Contexto e Interpretação', label: 'Contexto e Interpretação', matchCategories: ['Contexto Bíblico', 'Interpretação Bíblica', 'Conhecimento Geral'] },
  { id: 'Doutrina e Dons', label: 'Doutrina, Dons e Ministério', matchCategories: ['Doutrinas Fundamentais', 'Dons Espirituais', 'Teologia e Dons', 'Dons e Discernimento', 'Pregação e Homilética', 'Oratória e Comunicação'] },
];

export function normalizeMatchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const BOOK_BY_ID = new Map(FULL_BIBLE_BOOKS.map((b) => [b.id, b]));
const BOOK_BY_NORM_NAME = new Map(FULL_BIBLE_BOOKS.map((b) => [normalizeMatchText(b.name), b]));

/**
 * Reconciles filter selections so combinations never enter conflicting states:
 * - Selecting a book synchronizes testament and clamps chapter range to valid chapter count.
 * - Changing testament clears a book from the opposite testament.
 * - Switching bookScope to 'all' resets bookName to 'Todos'.
 */
export function reconcileChallengeFilters(
  current: ChallengeFilterConfig,
  patch: Partial<ChallengeFilterConfig>
): ChallengeFilterConfig {
  const next: ChallengeFilterConfig = { ...current, ...patch };

  // Handle testament change explicitly when bookName wasn't simultaneously changed
  if (patch.testament && patch.testament !== 'ALL' && !patch.bookName && next.bookName !== 'Todos') {
    const book = BOOK_BY_NORM_NAME.get(normalizeMatchText(next.bookName));
    if (book && book.testament !== patch.testament) {
      next.bookName = 'Todos';
      next.bookScope = 'all';
      next.chapterStart = 1;
      next.chapterEnd = 1;
    }
  }

  // Handle book selection
  if (patch.bookName !== undefined) {
    if (patch.bookName === 'Todos') {
      next.bookScope = 'all';
      next.chapterStart = 1;
      next.chapterEnd = 1;
    } else {
      const book = BOOK_BY_NORM_NAME.get(normalizeMatchText(patch.bookName));
      if (book) {
        next.testament = book.testament;
        if (next.bookScope === 'all') {
          next.bookScope = 'book';
        }
      }
    }
  }

  if (patch.bookScope === 'all') {
    next.bookName = 'Todos';
    next.chapterStart = 1;
    next.chapterEnd = 1;
  }

  // Clamp chapters to selected book bounds
  if (next.bookName !== 'Todos') {
    const book = BOOK_BY_NORM_NAME.get(normalizeMatchText(next.bookName));
    if (book) {
      const maxCh = book.chaptersCount;
      let start = Math.max(1, Math.min(maxCh, Math.floor(next.chapterStart || 1)));
      let end = Math.max(1, Math.min(maxCh, Math.floor(next.chapterEnd || start)));
      if (next.bookScope === 'chapter') {
        end = start;
      } else if (next.bookScope === 'range' && end < start) {
        if (patch.chapterStart !== undefined && patch.chapterEnd === undefined) {
          end = start;
        } else {
          const tmp = start;
          start = end;
          end = tmp;
        }
      }
      next.chapterStart = start;
      next.chapterEnd = end;
    }
  } else if (next.bookScope !== 'all') {
    next.bookScope = 'all';
  }

  next.questionCount = Math.max(3, Math.min(20, Math.floor(next.questionCount || 8)));
  return next;
}

/**
 * Extracts strictly real studied content from user state.
 * Never treats unread chapters, uncompleted lessons, or unanswered questions as studied.
 */
export function extractStudiedContext(state: TeolearnState): StudiedContext {
  const readChapterIds = new Set<string>(state.readChapterIds ?? []);
  const readBookNames = new Set<string>();
  const studiedBookNames = new Set<string>();

  for (const chapterId of readChapterIds) {
    const [bookId] = chapterId.split('-');
    const book = BOOK_BY_ID.get(bookId);
    if (book) {
      readBookNames.add(normalizeMatchText(book.name));
      studiedBookNames.add(normalizeMatchText(book.name));
    }
  }

  for (const bookId of state.studiedBookIds ?? []) {
    const book = BOOK_BY_ID.get(bookId);
    if (book) {
      studiedBookNames.add(normalizeMatchText(book.name));
    }
  }

  // Completed curriculum lessons also reference real books (e.g., unit-mat-1, nt-jhn-2)
  for (const unitId of state.completedUnitIds ?? []) {
    const parts = unitId.split('-');
    for (const part of parts) {
      const book = BOOK_BY_ID.get(part);
      if (book) {
        studiedBookNames.add(normalizeMatchText(book.name));
      }
    }
  }

  const answeredQuestionIds = new Set<string>();
  const wrongQuestionIds = new Set<string>();
  const idkQuestionIds = new Set<string>();

  // Track latest outcome per question
  const latestOutcomeByQuestion = new Map<string, 'correct' | 'wrong' | 'idk'>();
  for (const att of state.attempts ?? []) {
    answeredQuestionIds.add(att.questionId);
    if (!latestOutcomeByQuestion.has(att.questionId)) {
      latestOutcomeByQuestion.set(att.questionId, att.outcome);
    }
  }
  for (const [qId, outcome] of latestOutcomeByQuestion.entries()) {
    if (outcome === 'wrong') wrongQuestionIds.add(qId);
    if (outcome === 'idk') idkQuestionIds.add(qId);
  }

  const pendingReviewQuestionIds = new Set<string>();
  const weakCategories = new Set<string>();
  let totalPendingIdk = 0;

  for (const rev of state.reviews ?? []) {
    if (!rev.mastered && rev.itemType === 'question') {
      pendingReviewQuestionIds.add(rev.refId);
      weakCategories.add(rev.category);
      if (rev.reason === 'idk' || rev.everIdk) {
        totalPendingIdk++;
      }
    }
  }

  // Calibrate recommended difficulty from real accuracy (excluding "Não sei")
  const answeredAttempts = (state.attempts ?? []).filter((a) => a.outcome === 'correct' || a.outcome === 'wrong');
  const recentWindow = answeredAttempts.slice(0, 20);
  let recommendedDifficulty: Difficulty = 'Fácil';
  if (recentWindow.length >= 6) {
    const correctRecent = recentWindow.filter((a) => a.outcome === 'correct').length;
    const rate = correctRecent / recentWindow.length;
    if (rate >= 0.85 && recentWindow.length >= 12) recommendedDifficulty = 'Avançado';
    else if (rate >= 0.65) recommendedDifficulty = 'Intermediário';
    else recommendedDifficulty = 'Fácil';
  }

  const totalReadChapters = readChapterIds.size;
  const totalCompletedLessons = (state.completedUnitIds ?? []).length;
  const totalAnsweredQuestions = answeredQuestionIds.size;

  return {
    readChapterIds,
    readBookNames,
    studiedBookNames,
    answeredQuestionIds,
    wrongQuestionIds,
    idkQuestionIds,
    pendingReviewQuestionIds,
    weakCategories,
    hasAnyStudiedContent:
      totalReadChapters > 0 ||
      totalCompletedLessons > 0 ||
      totalAnsweredQuestions > 0 ||
      (state.studiedBookIds ?? []).length > 0,
    totalReadChapters,
    totalCompletedLessons,
    totalAnsweredQuestions,
    totalPendingReview: pendingReviewQuestionIds.size,
    totalPendingIdk,
    recommendedDifficulty,
  };
}

/**
 * Checks whether a question references a specific book and optional chapter or chapter range.
 */
export function questionMatchesBookAndChapters(
  q: QuizQuestion,
  bookName: string,
  chapterStart?: number,
  chapterEnd?: number
): boolean {
  const normBook = normalizeMatchText(bookName);
  if (!normBook || normBook === 'todos') return true;

  const bookMeta = BOOK_BY_NORM_NAME.get(normBook);
  const hay = normalizeMatchText(`${q.reference ?? ''} ${q.prompt}`);
  const variants = [normBook];
  if (normBook === 'salmos') variants.push('salmo');
  if (bookMeta?.abbrev) {
    const normAbbrev = normalizeMatchText(bookMeta.abbrev);
    if (normAbbrev.length >= 2) variants.push(normAbbrev);
  }
  const escaped = variants.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

  if (chapterStart && chapterStart > 0) {
    const end = Math.max(chapterStart, chapterEnd ?? chapterStart);
    const regex = new RegExp(`(?:^|[^a-z0-9])(?:${escaped})\\s*0*(\\d{1,3})(?:[:\\s\\-–,.;)]|$)`, 'g');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(hay)) !== null) {
      const foundChapter = Number(match[1]);
      if (Number.isInteger(foundChapter) && foundChapter >= chapterStart && foundChapter <= end) {
        return true;
      }
    }
    return false;
  }

  const bookRegex = new RegExp(`(?:^|[^a-z0-9])(?:${escaped})(?:$|[^a-z])`);
  return bookRegex.test(hay);
}

/**
 * Determines whether a question corresponds to content the user genuinely studied.
 */
export function isQuestionFromStudiedContent(q: QuizQuestion, ctx: StudiedContext): boolean {
  if (!ctx.hasAnyStudiedContent) return false;
  if (ctx.answeredQuestionIds.has(q.id)) return true;

  // Check exact read chapters first
  for (const chapId of ctx.readChapterIds) {
    const [bookId, chapStr] = chapId.split('-');
    const book = BOOK_BY_ID.get(bookId);
    const chapNum = Number(chapStr);
    if (book && Number.isInteger(chapNum) && chapNum > 0) {
      if (questionMatchesBookAndChapters(q, book.name, chapNum, chapNum)) {
        return true;
      }
    }
  }

  // Check studied books (from read chapters, studiedBookIds, or completed lessons)
  for (const normBook of ctx.studiedBookNames) {
    if (questionMatchesBookAndChapters(q, normBook)) {
      return true;
    }
  }

  return false;
}

function matchesThemeGroup(category: string, themeId: string): boolean {
  if (!themeId || themeId === 'Todos') return true;
  const group = CHALLENGE_THEME_GROUPS.find((g) => g.id === themeId);
  if (group && group.matchCategories.length > 0) {
    return group.matchCategories.includes(category);
  }
  return category === themeId;
}

/**
 * Filters the quiz bank strictly according to combined user filters without hidden conflicts.
 */
export function filterChallengeQuestions(
  bank: QuizQuestion[],
  rawFilters: ChallengeFilterConfig,
  state: TeolearnState
): {
  matches: QuizQuestion[];
  exactChapterMatchCount: number;
  fallbackToBookUsed: boolean;
  emptyReason?: string;
} {
  const filters = reconcileChallengeFilters(rawFilters, {});
  const ctx = extractStudiedContext(state);

  // Strict honesty for studied-only or errors/idk scopes
  if (filters.studyScope === 'studied_only' && !ctx.hasAnyStudiedContent) {
    return {
      matches: [],
      exactChapterMatchCount: 0,
      fallbackToBookUsed: false,
      emptyReason:
        'Você ainda não concluiu capítulos, lições ou questões suficientes para montar uma revisão de conteúdos já estudados. Leia um capítulo na Bíblia ou faça seu primeiro desafio.',
    };
  }
  if (
    filters.studyScope === 'errors_idk' &&
    ctx.pendingReviewQuestionIds.size === 0 &&
    ctx.wrongQuestionIds.size === 0 &&
    ctx.idkQuestionIds.size === 0
  ) {
    return {
      matches: [],
      exactChapterMatchCount: 0,
      fallbackToBookUsed: false,
      emptyReason:
        'Nenhum erro ou resposta "Não sei" pendente no momento. Excelente constância! Experimente o Quiz Automático ou personalize por livro.',
    };
  }

  const baseFilter = (q: QuizQuestion) => {
    if (filters.testament !== 'ALL') {
      const t = inferTestament(q);
      if (t !== filters.testament) return false;
    }
    if (filters.theme !== 'Todos' && !matchesThemeGroup(q.category, filters.theme)) {
      return false;
    }
    if (filters.difficulty !== 'Todas' && q.difficulty !== filters.difficulty) {
      return false;
    }
    if (filters.studyScope === 'studied_only' && !isQuestionFromStudiedContent(q, ctx)) {
      return false;
    }
    if (filters.studyScope === 'not_reviewed' && ctx.answeredQuestionIds.has(q.id)) {
      return false;
    }
    if (
      filters.studyScope === 'errors_idk' &&
      !ctx.pendingReviewQuestionIds.has(q.id) &&
      !ctx.wrongQuestionIds.has(q.id) &&
      !ctx.idkQuestionIds.has(q.id)
    ) {
      return false;
    }
    return true;
  };

  let matches: QuizQuestion[] = [];
  let exactChapterMatchCount = 0;
  let fallbackToBookUsed = false;

  if (filters.bookName !== 'Todos') {
    if (filters.bookScope === 'chapter') {
      const exact = bank.filter(
        (q) => baseFilter(q) && questionMatchesBookAndChapters(q, filters.bookName, filters.chapterStart, filters.chapterStart)
      );
      exactChapterMatchCount = exact.length;
      if (exact.length > 0) {
        matches = exact;
      } else {
        // Honest fallback only within the same book when chapter-level items are sparse
        matches = bank.filter((q) => baseFilter(q) && questionMatchesBookAndChapters(q, filters.bookName));
        fallbackToBookUsed = matches.length > 0;
      }
    } else if (filters.bookScope === 'range') {
      const exact = bank.filter(
        (q) => baseFilter(q) && questionMatchesBookAndChapters(q, filters.bookName, filters.chapterStart, filters.chapterEnd)
      );
      exactChapterMatchCount = exact.length;
      if (exact.length > 0) {
        matches = exact;
      } else {
        matches = bank.filter((q) => baseFilter(q) && questionMatchesBookAndChapters(q, filters.bookName));
        fallbackToBookUsed = matches.length > 0;
      }
    } else {
      matches = bank.filter((q) => baseFilter(q) && questionMatchesBookAndChapters(q, filters.bookName));
    }
  } else {
    matches = bank.filter(baseFilter);
  }

  // Deduplicate prompts
  const unique: QuizQuestion[] = [];
  const seenPrompts = new Set<string>();
  for (const q of matches) {
    if (seenPrompts.has(q.prompt)) continue;
    seenPrompts.add(q.prompt);
    unique.push(q);
  }

  return {
    matches: unique,
    exactChapterMatchCount,
    fallbackToBookUsed,
    emptyReason:
      unique.length === 0
        ? 'Nenhuma questão corresponde exatamente a esta combinação de filtros. Experimente ampliar a dificuldade, o tema ou o intervalo de capítulos.'
        : undefined,
  };
}

/**
 * Picks a session of N questions from filtered results, prioritizing unseen items and weak areas.
 */
export function selectChallengeSessionQuestions(
  bank: QuizQuestion[],
  rawFilters: ChallengeFilterConfig,
  state: TeolearnState,
  seed: number = Date.now()
): {
  questions: QuizQuestion[];
  fallbackToBookUsed: boolean;
  emptyReason?: string;
} {
  const filters = reconcileChallengeFilters(rawFilters, {});
  const ctx = extractStudiedContext(state);
  const { matches, fallbackToBookUsed, emptyReason } = filterChallengeQuestions(bank, filters, state);

  if (matches.length === 0) {
    return { questions: [], fallbackToBookUsed, emptyReason };
  }

  const scored = matches.map((q, idx) => {
    let score = 0;
    if (ctx.pendingReviewQuestionIds.has(q.id)) score += 35;
    if (!ctx.answeredQuestionIds.has(q.id)) score += 25;
    if (ctx.weakCategories.has(q.category)) score += 15;
    if (q.id.startsWith('q-exp-')) score += 10; // Surface rich curated questions naturally
    const jitter = Math.abs(Math.sin((idx + 1) * 19.13 + (seed % 997) * 7.31) * 10000) % 1;
    score += jitter * 18;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return {
    questions: scored.slice(0, filters.questionCount).map((s) => s.q),
    fallbackToBookUsed,
  };
}

/**
 * Automatic & Adaptive Quiz Builder driven strictly by real user history:
 * 1. Pending errors and "Não sei" items needing review (up to ~35% of session)
 * 2. Questions linked to chapters/books/lessons actually studied by the user (only if real studied data exists!)
 * 3. Fresh discovery questions calibrated to the user's real accuracy progression.
 */
export function buildAutoAdaptiveSession(
  bank: QuizQuestion[],
  state: TeolearnState,
  limit: number = 8,
  seed: number = Date.now()
): AutoAdaptivePlan {
  const ctx = extractStudiedContext(state);
  const chosen: QuizQuestion[] = [];
  const chosenIds = new Set<string>();
  const chosenPrompts = new Set<string>();

  const tryAdd = (q: QuizQuestion): boolean => {
    if (chosen.length >= limit) return false;
    if (chosenIds.has(q.id) || chosenPrompts.has(q.prompt)) return false;
    chosenIds.add(q.id);
    chosenPrompts.add(q.prompt);
    chosen.push(q);
    return true;
  };

  // Bucket 1: Real pending errors & "Não sei" reviews
  const reviewBudget = Math.min(Math.max(1, Math.floor(limit * 0.35)), ctx.pendingReviewQuestionIds.size + ctx.idkQuestionIds.size + ctx.wrongQuestionIds.size);
  let reviewCount = 0;
  if (reviewBudget > 0) {
    const reviewCandidates = bank.filter(
      (q) => ctx.pendingReviewQuestionIds.has(q.id) || ctx.idkQuestionIds.has(q.id) || ctx.wrongQuestionIds.has(q.id)
    );
    for (const q of reviewCandidates) {
      if (reviewCount >= reviewBudget) break;
      if (tryAdd(q)) reviewCount++;
    }
  }

  // Bucket 2: Strictly real studied content (read chapters, studied books, completed lessons)
  let studiedCount = 0;
  if (ctx.hasAnyStudiedContent) {
    const studiedBudget = Math.min(Math.floor(limit * 0.4), limit - chosen.length);
    const studiedCandidates = bank
      .filter((q) => !chosenIds.has(q.id) && isQuestionFromStudiedContent(q, ctx))
      .map((q, idx) => {
        let score = !ctx.answeredQuestionIds.has(q.id) ? 30 : 8;
        if (q.difficulty === ctx.recommendedDifficulty) score += 12;
        if (q.id.startsWith('q-exp-')) score += 8;
        score += (Math.abs(Math.sin((idx + 1) * 13.7 + (seed % 773)) * 1000) % 1) * 14;
        return { q, score };
      })
      .sort((a, b) => b.score - a.score);

    for (const item of studiedCandidates) {
      if (studiedCount >= studiedBudget) break;
      if (tryAdd(item.q)) studiedCount++;
    }
  }

  // Bucket 3: Fresh discovery calibrated to real difficulty & weak categories
  let discoveryCount = 0;
  const discoveryCandidates = bank
    .filter((q) => !chosenIds.has(q.id))
    .map((q, idx) => {
      let score = 0;
      if (!ctx.answeredQuestionIds.has(q.id)) score += 35;
      if (q.difficulty === ctx.recommendedDifficulty) score += 18;
      if (ctx.weakCategories.has(q.category)) score += 14;
      if (q.id.startsWith('q-exp-')) score += 14;
      score += (Math.abs(Math.sin((idx + 1) * 29.3 + (seed % 503)) * 10000) % 1) * 20;
      return { q, score };
    })
    .sort((a, b) => b.score - a.score);

  for (const item of discoveryCandidates) {
    if (chosen.length >= limit) break;
    if (tryAdd(item.q)) discoveryCount++;
  }

  const parts: string[] = [];
  if (reviewCount > 0) parts.push(`${reviewCount} para revisar erros/Não sei`);
  if (studiedCount > 0) parts.push(`${studiedCount} do que você já estudou`);
  if (discoveryCount > 0) parts.push(`${discoveryCount} novas no nível ${ctx.recommendedDifficulty}`);

  return {
    questions: chosen,
    breakdown: { reviewCount, studiedCount, discoveryCount },
    targetDifficulty: ctx.recommendedDifficulty,
    summaryText:
      parts.length > 0
        ? parts.join(' · ')
        : `Sessão inicial calibrada no nível ${ctx.recommendedDifficulty}.`,
  };
}

export function filterTruthOrMythItems(
  items: TruthOrMythItem[],
  opts: { testament?: 'ALL' | 'NT' | 'AT'; theme?: string; bookName?: string }
): TruthOrMythItem[] {
  return items.filter((item) => {
    if (opts.testament && opts.testament !== 'ALL' && item.testament !== 'GERAL' && item.testament !== opts.testament) {
      return false;
    }
    if (opts.theme && opts.theme !== 'Todos' && item.theme !== opts.theme) {
      return false;
    }
    if (opts.bookName && opts.bookName !== 'Todos') {
      const target = normalizeMatchText(opts.bookName);
      const itemBook = normalizeMatchText(item.bookName ?? '');
      const itemRef = normalizeMatchText(item.reference);
      if (itemBook !== target && !itemRef.includes(target)) {
        return false;
      }
    }
    return true;
  });
}

export function filterFlashcardItems(
  items: FlashcardItem[],
  opts: { testament?: 'ALL' | 'NT' | 'AT'; category?: string; bookName?: string }
): FlashcardItem[] {
  return items.filter((item) => {
    if (opts.testament && opts.testament !== 'ALL' && item.testament !== 'GERAL' && item.testament !== opts.testament) {
      return false;
    }
    if (opts.category && opts.category !== 'Todas' && item.category !== opts.category) {
      return false;
    }
    if (opts.bookName && opts.bookName !== 'Todos') {
      const target = normalizeMatchText(opts.bookName);
      const itemBook = normalizeMatchText(item.bookName ?? '');
      const itemRef = normalizeMatchText(item.reference);
      if (itemBook !== target && !itemRef.includes(target)) {
        return false;
      }
    }
    return true;
  });
}
