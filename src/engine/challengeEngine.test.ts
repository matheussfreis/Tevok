import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAutoAdaptiveSession,
  DEFAULT_CHALLENGE_FILTERS,
  extractStudiedContext,
  filterChallengeQuestions,
  filterFlashcardItems,
  filterTruthOrMythItems,
  questionMatchesBookAndChapters,
  reconcileChallengeFilters,
  selectChallengeSessionQuestions,
} from './challengeEngine';
import { getMegaQuizBank } from './megaQuizBank';
import {
  CURATED_EXPANDED_QUESTIONS,
  EXPANDED_FLASHCARDS,
  EXPANDED_TRUTH_OR_MYTH,
} from '../data/challengesExpandedData';
import { createInitialState } from './storage';

describe('Challenge Engine & Expanded Content Quality', () => {
  const bank = getMegaQuizBank();

  it('expands curated questions, Truth/Myth, and Flashcards with unique valid entries', () => {
    assert.ok(CURATED_EXPANDED_QUESTIONS.length >= 35, 'Expected substantial curated questions');
    assert.ok(EXPANDED_TRUTH_OR_MYTH.length >= 24, 'Expected at least 24 Truth or Myth items');
    assert.ok(EXPANDED_FLASHCARDS.length >= 32, 'Expected at least 32 Flashcards');

    const ids = new Set<string>();
    const prompts = new Set<string>();
    for (const q of CURATED_EXPANDED_QUESTIONS) {
      assert.ok(!ids.has(q.id), `Duplicate curated question id: ${q.id}`);
      assert.ok(!prompts.has(q.prompt), `Duplicate curated prompt: ${q.prompt}`);
      assert.ok(q.options.length >= 2, `Question ${q.id} needs >=2 options`);
      assert.ok(
        q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `Invalid correctIndex in ${q.id}`
      );
      assert.ok(q.reference.trim().length > 0, `Missing reference in ${q.id}`);
      assert.ok(q.explanation.trim().length > 15, `Short explanation in ${q.id}`);
      ids.add(q.id);
      prompts.add(q.prompt);
    }

    // Ensure mega bank includes expanded curated questions
    const bankIds = new Set(bank.map((q) => q.id));
    for (const q of CURATED_EXPANDED_QUESTIONS) {
      assert.ok(bankIds.has(q.id), `Mega bank missing expanded question ${q.id}`);
    }

    const tmIds = new Set(EXPANDED_TRUTH_OR_MYTH.map((t) => t.id));
    assert.equal(tmIds.size, EXPANDED_TRUTH_OR_MYTH.length, 'Truth/Myth IDs must be unique');

    const fcIds = new Set(EXPANDED_FLASHCARDS.map((f) => f.id));
    assert.equal(fcIds.size, EXPANDED_FLASHCARDS.length, 'Flashcard IDs must be unique');
  });

  it('reconciles combined filters without conflicts (testament, book, chapter range, count)', () => {
    // Selecting an AT book syncs testament to AT and clamps chapters
    const f1 = reconcileChallengeFilters(DEFAULT_CHALLENGE_FILTERS, {
      bookName: 'Rute',
      bookScope: 'range',
      chapterStart: 2,
      chapterEnd: 99,
    });
    assert.equal(f1.testament, 'AT');
    assert.equal(f1.bookScope, 'range');
    assert.equal(f1.chapterStart, 2);
    assert.equal(f1.chapterEnd, 4); // Rute has 4 chapters

    // Switching testament to NT clears the AT book cleanly
    const f2 = reconcileChallengeFilters(f1, { testament: 'NT' });
    assert.equal(f2.testament, 'NT');
    assert.equal(f2.bookName, 'Todos');
    assert.equal(f2.bookScope, 'all');

    // Swapping inverted range ensures chapterStart <= chapterEnd
    const f3 = reconcileChallengeFilters(DEFAULT_CHALLENGE_FILTERS, {
      bookName: 'João',
      bookScope: 'range',
      chapterStart: 10,
      chapterEnd: 4,
    });
    assert.equal(f3.testament, 'NT');
    assert.equal(f3.chapterStart, 4);
    assert.equal(f3.chapterEnd, 10);

    // Single chapter scope enforces chapterEnd === chapterStart
    const f4 = reconcileChallengeFilters(f3, { bookScope: 'chapter', chapterStart: 3 });
    assert.equal(f4.chapterStart, 3);
    assert.equal(f4.chapterEnd, 3);
  });

  it('never treats unstudied content as studied', () => {
    const freshState = createInitialState();
    const ctx = extractStudiedContext(freshState);
    assert.equal(ctx.hasAnyStudiedContent, false);
    assert.equal(ctx.totalReadChapters, 0);
    assert.equal(ctx.totalAnsweredQuestions, 0);

    const res = filterChallengeQuestions(
      bank,
      { ...DEFAULT_CHALLENGE_FILTERS, studyScope: 'studied_only' },
      freshState
    );
    assert.equal(res.matches.length, 0);
    assert.ok(res.emptyReason && res.emptyReason.includes('ainda não'));

    // Auto-adaptive on fresh profile reports 0 review and 0 studied
    const plan = buildAutoAdaptiveSession(bank, freshState, 8, 12345);
    assert.equal(plan.questions.length, 8);
    assert.equal(plan.breakdown.reviewCount, 0);
    assert.equal(plan.breakdown.studiedCount, 0);
    assert.equal(plan.breakdown.discoveryCount, 8);
  });

  it('matches book, single chapter, and chapter range accurately', () => {
    const qJohn4 = bank.find((q) => q.reference.includes('João 4'));
    assert.ok(qJohn4, 'Expected a question referencing João 4');

    assert.equal(questionMatchesBookAndChapters(qJohn4, 'João'), true);
    assert.equal(questionMatchesBookAndChapters(qJohn4, 'João', 4, 4), true);
    assert.equal(questionMatchesBookAndChapters(qJohn4, 'João', 1, 5), true);
    assert.equal(questionMatchesBookAndChapters(qJohn4, 'João', 6, 12), false);
    assert.equal(questionMatchesBookAndChapters(qJohn4, 'Gênesis'), false);

    const freshState = createInitialState();
    const rangeSession = selectChallengeSessionQuestions(
      bank,
      {
        ...DEFAULT_CHALLENGE_FILTERS,
        bookName: 'João',
        bookScope: 'range',
        chapterStart: 1,
        chapterEnd: 5,
        questionCount: 5,
      },
      freshState,
      42
    );
    assert.ok(rangeSession.questions.length > 0);
    assert.equal(rangeSession.fallbackToBookUsed, false);
  });

  it('prioritizes real pending reviews, "Não sei", and read chapters in Auto-Adaptive mode', () => {
    const state = createInitialState();
    const pendingQ = bank.find((q) => q.id === 'q-exp-geog-1') ?? bank[0];
    state.readChapterIds = ['jhn-4', 'act-2'];
    state.reviews = [
      {
        id: 'rev-test-1',
        itemType: 'question',
        refId: pendingQ.id,
        title: pendingQ.prompt,
        category: pendingQ.category,
        reason: 'idk',
        everIdk: true,
        stageIndex: 0,
        consecutiveCorrect: 0,
        mastered: false,
        dueAt: new Date().toISOString(),
        lastReviewedAt: new Date().toISOString(),
      },
    ];
    state.attempts = [
      {
        id: 'att-1',
        questionId: pendingQ.id,
        category: pendingQ.category,
        competency: pendingQ.competency,
        outcome: 'idk',
        selectedIndex: null,
        source: 'quiz',
        timestamp: new Date().toISOString(),
      },
    ];

    const plan = buildAutoAdaptiveSession(bank, state, 8, 99);
    assert.equal(plan.questions.length, 8);
    assert.ok(plan.breakdown.reviewCount >= 1, 'Should include pending "Não sei" item');
    assert.ok(
      plan.questions.some((q) => q.id === pendingQ.id),
      'Pending review question must appear in adaptive plan'
    );
    assert.ok(plan.breakdown.studiedCount >= 1, 'Should include genuinely read chapter content');

    const studiedOnly = filterChallengeQuestions(
      bank,
      { ...DEFAULT_CHALLENGE_FILTERS, studyScope: 'studied_only' },
      state
    );
    assert.ok(studiedOnly.matches.length > 0, 'Read chapters must yield real studied matches');
  });

  it('filters Truth or Myth and Flashcards by testament, theme/category, and book', () => {
    const ntTruth = filterTruthOrMythItems(EXPANDED_TRUTH_OR_MYTH, { testament: 'NT' });
    assert.ok(ntTruth.length >= 10);
    assert.ok(ntTruth.every((i) => i.testament === 'NT' || i.testament === 'GERAL'));

    const johnCards = filterFlashcardItems(EXPANDED_FLASHCARDS, { bookName: 'João' });
    assert.ok(johnCards.length >= 2);
  });
});
