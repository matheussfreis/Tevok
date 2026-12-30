import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLIOMANCY_LIBRARY, getRandomBibliomancy } from '../data/bibliomancyData';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../data/atlasData';
import { BOOKS_INFO } from '../data/booksData';
import { SPIRITUAL_GIFTS, PRACTICAL_SCENARIOS } from '../data/giftsData';
import { ORATORY_EXERCISES, ORATORY_LESSONS, PREACHER_LESSONS, SAMPLE_SERMONS } from '../data/ministryData';
import { BIBLE_PEOPLE, THEOLOGICAL_PERSPECTIVES, TIMELINE_EVENTS, WORLD_ARTICLES } from '../data/advancedData';
import { getDailyPsalmPrayer, PRAYER_THEMES, PRAYERS_LIBRARY } from '../data/prayersData';
import { getProverbForDay, PROVERBS_DAILY_ENTRIES } from '../data/proverbsData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import {
  buildRankSnapshot,
  buildTargetedReviewQuestions,
  canAwardQuestionXp,
  canClaimActionXp,
  EIGHT_RANKS,
  evaluateRankProgress,
} from './adaptiveEngine';
import { APP_COPYRIGHT, APP_DEV_START_YEAR, APP_VERSION_LABEL } from '../config/appMeta';
import { QUIZ_BANK } from '../data/quizData';
import { RawBibleData } from './bibleLibrary';
import { getDailyReadingPlan } from './dailyReadingPlan';
import {
  getDailyAdaptiveQuestion,
  getDomainQuizQuestions,
  getMegaQuizBank,
  pickMegaAdaptiveQuestions,
} from './megaQuizBank';
import { parseBibleReference, resolveVerseSnippet, tokenizeRichText } from './scriptureParser';
import { createInitialState } from './storage';

test('scriptureParser parses non-contiguous multi-verse references like João 1:1, 14 and 1:1–3, 14', () => {
  const r1 = parseBibleReference('João 1:1, 14');
  assert.ok(r1, 'João 1:1, 14 must parse');
  assert.equal(r1.bookId, 'jhn');
  assert.equal(r1.chapter, 1);
  assert.deepEqual(r1.verseList, [1, 14]);

  const r2 = parseBibleReference('João 1:1–3, 14');
  assert.ok(r2, 'João 1:1–3, 14 must parse');
  assert.deepEqual(r2.verseList, [1, 2, 3, 14]);

  const fakeBible = new Array(66).fill(null).map(() => ({
    abbrev: 'x',
    name: 'X',
    chapters: [['v1']],
  })) as RawBibleData;
  fakeBible[42] = {
    abbrev: 'jo',
    name: 'João',
    chapters: [
      Array.from({ length: 16 }, (_, idx) => `Texto do versículo ${idx + 1}`),
    ],
  };

  const snippet = resolveVerseSnippet(fakeBible, r1, 16);
  assert.ok(snippet);
  assert.deepEqual(
    snippet.verses.map((v) => v.number),
    [1, 14]
  );
});

test('evaluateRankProgress follows ascending Ferro → Mestre XP ladder while exposing mastery milestones', () => {
  const state = createInitialState();
  state.xp = 60000;
  const progress = evaluateRankProgress(state);
  assert.equal(EIGHT_RANKS.length, 8);
  assert.ok(EIGHT_RANKS.some((r) => r.title === 'Ferro' && r.rank === 1));
  assert.ok(EIGHT_RANKS.some((r) => r.title === 'Diamante' && r.rank === 6));
  assert.ok(EIGHT_RANKS.some((r) => r.title === 'Mestre' && r.rank === 8));
  assert.ok(!EIGHT_RANKS.some((r) => String(r.title).includes('Pastor')));
  assert.equal(progress.level, 6);
  assert.equal(progress.title, 'Diamante');
  assert.equal(progress.fullTitle, 'Diamante V');
  assert.equal(progress.blockedByMastery, false);
  assert.ok(progress.unmetNextRankGates.length > 0);

  const mestreEntry = EIGHT_RANKS[EIGHT_RANKS.length - 1];
  assert.equal(mestreEntry.rank, 8);
  assert.equal(mestreEntry.title, 'Mestre');
  assert.equal(mestreEntry.min, 145000);
  assert.equal(mestreEntry.requirements.minChaptersRead, 300);
  assert.equal(mestreEntry.requirements.minNTLessons, 170);
  assert.equal(mestreEntry.requirements.minBooksStudied, 66);
});

test('app metadata sets a valid official version (>= 0.4.2) and development copyright since 2026', () => {
  assert.match(APP_VERSION_LABEL, /^[0-9]\.[0-9]\.[0-9]$/);
  assert.ok(APP_VERSION_LABEL >= '0.4.2');
  assert.equal(APP_DEV_START_YEAR, 2026);
  assert.ok(APP_COPYRIGHT.includes('2026'));
});

test('atlasData provides 65+ biblical locations and 18+ routes with valid coordinates', () => {
  assert.ok(ATLAS_LOCATIONS.length >= 65, `Expected >= 65 locations, got ${ATLAS_LOCATIONS.length}`);
  assert.ok(ATLAS_ROUTES.length >= 18, `Expected >= 18 routes, got ${ATLAS_ROUTES.length}`);
  const locIds = new Set(ATLAS_LOCATIONS.map((l) => l.id));
  assert.equal(locIds.size, ATLAS_LOCATIONS.length);
  for (const route of ATLAS_ROUTES) {
    assert.ok(route.stops.length >= 2, `Route ${route.id} should have at least 2 stops`);
    for (const stopId of route.stops) {
      assert.ok(locIds.has(stopId), `Route ${route.id} references unknown stop ${stopId}`);
    }
  }
});

test('megaQuizBank includes 3000+ questions, domain pools, and adaptive daily question', () => {
  const bank = getMegaQuizBank();
  assert.ok(bank.length >= 3000, `Expected >= 3000 questions, got ${bank.length}`);

  for (const domain of ['pregacao', 'oratoria', 'dons', 'atlas'] as const) {
    const pool = getDomainQuizQuestions(domain);
    assert.ok(pool.length >= 10, `Expected domain ${domain} pool >= 10, got ${pool.length}`);
  }

  const daily = getDailyAdaptiveQuestion({
    dateStr: '2026-12-25',
    preferredDifficulty: 'Fácil',
    weakCategories: ['Evangelhos'],
  });
  assert.ok(daily);
  assert.ok(daily.prompt.length > 8);
});

test('proverbsData provides all 31 days with reflection, Christ lens, challenge, and prayer', () => {
  const p30 = getProverbForDay(30);
  assert.equal(p30.day, 30);
  assert.equal(p30.chapterId, 'pro-30');
  assert.ok(p30.reflection.length > 20);
  assert.ok(p30.christLens.length > 10);
  assert.ok(p30.practicalChallenge.length > 10);
  assert.ok(p30.prayer.length > 10);

  for (let d = 1; d <= 31; d++) {
    const p = getProverbForDay(d);
    assert.equal(p.chapterId, `pro-${d}`);
    assert.ok(p.title.length > 3);
    assert.ok(p.prayer.endsWith('Em nome de Jesus, amém.'), `Provérbio ${d} must end with Jesus formula`);
  }
});

test('getDailyReadingPlan pairs Proverb, unread NT, Psalm reading, independent Psalm prayer, and Pergunta do Dia', () => {
  const state = createInitialState();
  const plan = getDailyReadingPlan(state, '2026-12-30');
  assert.equal(plan.dayOfMonth, 30);
  assert.equal(plan.items.length, 5);
  assert.equal(plan.items[0].chapterId, 'pro-30');
  assert.equal(plan.items[1].kind, 'nt');
  assert.equal(plan.items[2].kind, 'psalm');
  assert.ok(plan.items[2].chapterId.startsWith('psa-'));
  assert.equal(plan.items[3].kind, 'psalm_prayer');
  assert.equal(plan.items[3].chapterId, plan.items[2].chapterId);
  assert.ok(plan.items[3].dailyPrayer?.endsWith('Em nome de Jesus, amém.'));
  assert.equal(plan.items[4].kind, 'question');
});

test('daily NT chapter stays pinned and completed after marking read instead of advancing to chapter 2', () => {
  const state = createInitialState();
  const dateStr = '2026-12-26';
  state.dailyAssignedChapters = {
    [dateStr]: { ntChapterId: 'mat-1', psalmNum: 1 },
  };
  state.readChapterIds = ['mat-1'];
  state.dailyReadingDone = {
    [dateStr]: ['nt-mat-1'],
  };
  const plan = getDailyReadingPlan(state, dateStr);
  const ntItem = plan.items.find((i) => i.kind === 'nt');
  assert.ok(ntItem);
  assert.equal(ntItem.chapterId, 'mat-1');
  assert.equal(ntItem.completed, true);
});

test('NT_CURRICULUM contains 170 organic lessons (3–10 per book) across all 27 NT books', () => {
  assert.equal(NT_CURRICULUM.length, 170, `Expected 170 organic NT lessons, got ${NT_CURRICULUM.length}`);
  const countsByBook = new Map<string, number>();
  const uniqueIds = new Set<string>();
  for (const lesson of NT_CURRICULUM) {
    assert.ok(!uniqueIds.has(lesson.id), `Duplicate NT lesson id ${lesson.id}`);
    uniqueIds.add(lesson.id);
    countsByBook.set(lesson.bookId, (countsByBook.get(lesson.bookId) ?? 0) + 1);
  }
  assert.equal(countsByBook.size, 27, `Expected 27 NT books, got ${countsByBook.size}`);
  for (const [bookId, count] of countsByBook.entries()) {
    assert.ok(count >= 3 && count <= 10, `Expected 3..10 organic lessons for ${bookId}, got ${count}`);
  }
  assert.ok(new Set(countsByBook.values()).size >= 5, 'NT books must not share a uniform fixed lesson count');
});

test('pickMegaAdaptiveQuestions supports filtering by specific bookName and chapter', () => {
  const byBook = pickMegaAdaptiveQuestions({
    limit: 5,
    bookName: 'João',
    recentQuestionIds: [],
  });
  assert.ok(byBook.length > 0);
  const matchesBook = byBook.some(
    (q) => q.reference.toLowerCase().includes('joão') || q.reference.toLowerCase().includes('jo ')
  );
  assert.ok(matchesBook, 'Expected at least one João question when filtering by João');

  const byChapter = pickMegaAdaptiveQuestions({
    limit: 5,
    bookName: 'João',
    chapter: 3,
    recentQuestionIds: [],
  });
  assert.ok(byChapter.length > 0);
});

test('all 600 prayers in PRAYERS_LIBRARY are unique, parseable, and end with "Em nome de Jesus, amém."', () => {
  assert.ok(PRAYER_THEMES.length >= 8);
  assert.ok(PRAYERS_LIBRARY.length >= 600, `Expected >= 600 prayers, got ${PRAYERS_LIBRARY.length}`);
  const ids = new Set<string>();
  const texts = new Set<string>();
  for (const prayer of PRAYERS_LIBRARY) {
    assert.ok(!ids.has(prayer.id), `Duplicate prayer id ${prayer.id}`);
    assert.ok(!texts.has(prayer.prayerText), `Duplicate prayer text ${prayer.id}`);
    ids.add(prayer.id);
    texts.add(prayer.prayerText);
    assert.ok(
      prayer.prayerText.trim().endsWith('Em nome de Jesus, amém.'),
      `Prayer ${prayer.id} missing closing formula`
    );
    assert.ok(parseBibleReference(prayer.reference), `Prayer ${prayer.id} bad ref: ${prayer.reference}`);
  }
  for (const dayEntry of PROVERBS_DAILY_ENTRIES) {
    assert.ok(
      dayEntry.prayer.trim().endsWith('Em nome de Jesus, amém.'),
      `Proverb ${dayEntry.day} missing closing formula`
    );
  }
  const psalm23Prayer = getDailyPsalmPrayer(23);
  assert.ok(psalm23Prayer.prayerText.trim().endsWith('Em nome de Jesus, amém.'));
});

test('tokenizeRichText resolves scripture refs cleanly while detecting cities, characters, and original words', () => {
  const tokens = tokenizeRichText(
    'Em João 4:5, Jesus passou por Jerusalém, ensinou Pedro sobre Ágape.',
    [],
    {
      enableScripture: true,
      enableGlossary: false,
      enableEntities: true,
      enableOriginalWords: true,
    }
  );
  assert.ok(tokens.some((t) => t.type === 'scripture' && t.value === 'João 4:5'));
  assert.ok(tokens.some((t) => t.type === 'entity' && t.entity?.kind === 'city' && t.value === 'Jerusalém'));
  assert.ok(tokens.some((t) => t.type === 'entity' && t.entity?.kind === 'person' && t.value === 'Pedro'));
  assert.ok(tokens.some((t) => t.type === 'entity' && t.entity?.kind === 'original' && t.value === 'Ágape'));
});

test('all 66 BOOKS_INFO entries have enriched originalLanguage and christInBook metadata', () => {
  assert.equal(BOOKS_INFO.length, 66);
  for (const book of BOOKS_INFO) {
    assert.ok(book.originalLanguage && book.originalLanguage.length > 2, `${book.id} missing originalLanguage`);
    assert.ok(book.christInBook && book.christInBook.length > 10, `${book.id} missing christInBook`);
    assert.ok(book.nameMeaning && book.nameMeaning.length > 2, `${book.id} missing nameMeaning`);
  }
});

test('BIBLIOMANCY_LIBRARY has 200+ unique scripture texts, no stray chars, and non-repeating draw', () => {
  assert.ok(BIBLIOMANCY_LIBRARY.length >= 200, `Expected >= 200 entries, got ${BIBLIOMANCY_LIBRARY.length}`);
  const seenTexts = new Set<string>();
  for (const entry of BIBLIOMANCY_LIBRARY) {
    assert.ok(!/[\u0980-\u09FF]/.test(entry.verseText), `Entry ${entry.id} has stray Bengali chars`);
    assert.ok(!seenTexts.has(entry.verseText), `Duplicate verseText found in ${entry.id}: ${entry.reference}`);
    seenTexts.add(entry.verseText);
    const parsed = parseBibleReference(entry.reference);
    assert.ok(parsed, `Reference ${entry.reference} must be parseable`);
  }
  const first = BIBLIOMANCY_LIBRARY[0];
  for (let i = 0; i < 15; i++) {
    const next = getRandomBibliomancy(first.id);
    assert.notEqual(next.id, first.id, 'getRandomBibliomancy must not repeat excludeId');
  }
});

test('tokenizeRichText parses compact Portuguese scripture abbreviations and honors excludeKeys', () => {
  const tokens = tokenizeRichText(
    'Veja 2Sm 5; Lc 24; 1Co 13 e Ap 2:8–11 em Jerusalém.',
    [],
    {
      enableScripture: true,
      enableGlossary: false,
      enableEntities: true,
      enableOriginalWords: true,
      excludeKeys: ['jerusalem'],
    }
  );
  const refs = tokens.filter((t) => t.type === 'scripture').map((t) => t.value);
  assert.ok(refs.includes('2Sm 5'), `Expected 2Sm 5 in ${refs.join(', ')}`);
  assert.ok(refs.includes('Lc 24'), `Expected Lc 24 in ${refs.join(', ')}`);
  assert.ok(refs.includes('1Co 13'), `Expected 1Co 13 in ${refs.join(', ')}`);
  assert.ok(refs.includes('Ap 2:8–11'), `Expected Ap 2:8–11 in ${refs.join(', ')}`);
  assert.ok(!tokens.some((t) => t.type === 'entity' && t.entity?.city?.id === 'jerusalem'));
});

test('expanded study modules meet database depth expectations', () => {
  assert.ok(ORATORY_LESSONS.length >= 12, `ORATORY_LESSONS=${ORATORY_LESSONS.length}`);
  assert.ok(ORATORY_EXERCISES.length >= 10, `ORATORY_EXERCISES=${ORATORY_EXERCISES.length}`);
  assert.ok(PREACHER_LESSONS.length >= 14, `PREACHER_LESSONS=${PREACHER_LESSONS.length}`);
  assert.ok(SAMPLE_SERMONS.length >= 6, `SAMPLE_SERMONS=${SAMPLE_SERMONS.length}`);
  assert.ok(WORLD_ARTICLES.length >= 18, `WORLD_ARTICLES=${WORLD_ARTICLES.length}`);
  assert.ok(TIMELINE_EVENTS.length >= 20, `TIMELINE_EVENTS=${TIMELINE_EVENTS.length}`);
  assert.ok(BIBLE_PEOPLE.length >= 45, `BIBLE_PEOPLE=${BIBLE_PEOPLE.length}`);
  for (const person of BIBLE_PEOPLE) {
    const firstRef = person.refs.split(';')[0].trim();
    assert.ok(parseBibleReference(firstRef), `BIBLE_PEOPLE ${person.id} invalid ref: ${firstRef}`);
  }
  assert.ok(ATLAS_LOCATIONS.length >= 84, `ATLAS_LOCATIONS=${ATLAS_LOCATIONS.length}`);
  assert.ok(ATLAS_ROUTES.length >= 23, `ATLAS_ROUTES=${ATLAS_ROUTES.length}`);
  assert.ok(THEOLOGICAL_PERSPECTIVES.length >= 20, `THEOLOGICAL_PERSPECTIVES=${THEOLOGICAL_PERSPECTIVES.length}`);
  assert.ok(SPIRITUAL_GIFTS.length >= 24, `SPIRITUAL_GIFTS=${SPIRITUAL_GIFTS.length}`);
  assert.ok(PRACTICAL_SCENARIOS.length >= 10, `PRACTICAL_SCENARIOS=${PRACTICAL_SCENARIOS.length}`);
  assert.ok(PRAYERS_LIBRARY.length >= 90, `PRAYERS_LIBRARY=${PRAYERS_LIBRARY.length}`);
});

test('canAwardQuestionXp and canClaimActionXp block XP farming loops', () => {
  const state = createInitialState();
  const day1 = '2026-12-26T10:00:00.000Z';
  const sameDayLater = '2026-12-26T18:00:00.000Z';
  const nextDayLater = '2026-12-28T12:00:00.000Z';

  // Wrong and idk never award XP
  assert.equal(canAwardQuestionXp(state, 'q-1', 'wrong', 'quiz', day1), false);
  assert.equal(canAwardQuestionXp(state, 'q-1', 'idk', 'quiz', day1), false);

  // Answering idk first then resolving correct on same day earns XP once
  assert.equal(canAwardQuestionXp(state, 'q-1', 'correct', 'review', day1), true);
  state.rewardedQuestionAt = { 'q-1': day1 };

  // Re-answering the same question within 24h is blocked
  assert.equal(canAwardQuestionXp(state, 'q-1', 'correct', 'quiz', sameDayLater), false);
  // After 24h cooldown passes, spaced recall is allowed again
  assert.equal(canAwardQuestionXp(state, 'q-1', 'correct', 'quiz', nextDayLater), true);

  // Daily question can only be claimed once per calendar date
  state.dailyQuestionDate = '2026-12-26';
  assert.equal(canAwardQuestionXp(state, 'q-daily-2', 'correct', 'daily', sameDayLater), false);
  assert.equal(canAwardQuestionXp(state, 'q-daily-2', 'correct', 'daily', nextDayLater), true);

  // Idempotent action keys block toggle-off / toggle-on XP farming
  assert.equal(canClaimActionXp(state, 'biblio-applied-b1'), true);
  state.rewardedActionIds = ['biblio-applied-b1'];
  assert.equal(canClaimActionXp(state, 'biblio-applied-b1'), false);
});

test('buildRankSnapshot counts unique correct questionIds instead of duplicate spam', () => {
  const state = createInitialState();
  state.attempts = [
    {
      id: 'a1',
      questionId: 'q-easy-1',
      category: 'Evangelhos',
      competency: 'compreensao',
      outcome: 'correct',
      selectedIndex: 0,
      timestamp: '2026-12-26T10:00:00.000Z',
      source: 'quiz',
    },
    {
      id: 'a2',
      questionId: 'q-easy-1',
      category: 'Evangelhos',
      competency: 'compreensao',
      outcome: 'correct',
      selectedIndex: 0,
      timestamp: '2026-12-26T11:00:00.000Z',
      source: 'quiz',
    },
  ];
  const snap = buildRankSnapshot(state);
  assert.equal(snap.correctQuizzes, 1);
});

test('buildTargetedReviewQuestions returns ONLY the exact failed / Não sei question without padding', () => {
  const state = createInitialState();
  const targetId = QUIZ_BANK[2].id;
  state.reviews = [
    {
      id: 'rev-1',
      itemType: 'question',
      refId: targetId,
      title: QUIZ_BANK[2].prompt,
      category: QUIZ_BANK[2].category,
      reason: 'idk',
      stageIndex: 0,
      dueAt: new Date().toISOString(),
      lastReviewedAt: new Date().toISOString(),
      consecutiveCorrect: 0,
      mastered: false,
    },
  ];

  const single = buildTargetedReviewQuestions(QUIZ_BANK, state, { questionId: targetId });
  assert.equal(single.length, 1);
  assert.equal(single[0].id, targetId);

  const pendingOnly = buildTargetedReviewQuestions(QUIZ_BANK, state);
  assert.equal(pendingOnly.length, 1);
  assert.equal(pendingOnly[0].id, targetId);
});



