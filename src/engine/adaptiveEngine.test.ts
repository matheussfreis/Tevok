import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeDiagnostic,
  buildFixationTest,
  calculateQuizXp,
  computeCompetencyScores,
  EIGHT_RANKS,
  evaluateAchievements,
  getLevelInfo,
  judgeUserRank,
  pickNextAdaptiveQuestion,
  summarizeOutcomes,
  updateSpacedReviewList,
} from './adaptiveEngine';
import { QUIZ_BANK } from '../data/quizData';
import { getChapterTestamentMap } from './bibleLibrary';
import { buildSmartNotifications } from './notificationsEngine';
import { createInitialState, hydrateState } from './storage';
import { QuizAttempt } from '../types/teolearn';

const mkAttempt = (overrides: Partial<QuizAttempt>): QuizAttempt => ({
  id: 'a-1',
  questionId: 'q-1',
  category: 'Evangelhos',
  competency: 'compreensao',
  outcome: 'correct',
  selectedIndex: 0,
  timestamp: '2026-12-24T12:00:00.000Z',
  source: 'quiz',
  ...overrides,
});

test('summarizeOutcomes strictly separates correct, wrong, and idk', () => {
  const attempts: QuizAttempt[] = [
    mkAttempt({ id: '1', outcome: 'correct' }),
    mkAttempt({ id: '2', outcome: 'correct' }),
    mkAttempt({ id: '3', outcome: 'wrong' }),
    mkAttempt({ id: '4', outcome: 'idk', selectedIndex: null }),
  ];
  const s = summarizeOutcomes(attempts);
  assert.equal(s.total, 4);
  assert.equal(s.correct, 2);
  assert.equal(s.wrong, 1);
  assert.equal(s.idk, 1);
  assert.equal(s.accuracyPercent, 67);
  assert.equal(s.knowledgeCoveragePercent, 50);
});

test('calculateQuizXp never rewards wrong guesses or blind guessing and follows harder XP curve', () => {
  assert.equal(calculateQuizXp('correct', 'quiz'), 8);
  assert.equal(calculateQuizXp('correct', 'fixation'), 12);
  assert.equal(calculateQuizXp('correct', 'daily'), 10);
  assert.equal(calculateQuizXp('wrong', 'quiz'), 0);
  assert.equal(calculateQuizXp('idk', 'quiz'), 0);
});

test('updateSpacedReviewList schedules day 0 for idk, marks learnedFromIdk on resolution, and requires multiple corrects for mastery', () => {
  const now = '2026-12-24T12:00:00.000Z';
  const r1 = updateSpacedReviewList([], {
    questionId: 'q-jhn4-1',
    title: 'Sicar',
    category: 'Evangelhos',
    outcome: 'idk',
    nowIso: now,
  });
  assert.equal(r1[0].reason, 'idk');
  assert.equal(r1[0].everIdk, true);
  assert.equal(r1[0].learnedFromIdk, false);
  assert.equal(r1[0].stageIndex, 0);
  assert.equal(r1[0].mastered, false);

  const r2 = updateSpacedReviewList(r1, {
    questionId: 'q-jhn4-1',
    title: 'Sicar',
    category: 'Evangelhos',
    outcome: 'correct',
    nowIso: '2026-12-25T12:00:00.000Z',
  });
  assert.equal(r2[0].learnedFromIdk, true);
  assert.equal(r2[0].mastered, false);

  const r3 = updateSpacedReviewList(r2, {
    questionId: 'q-jhn4-1',
    title: 'Sicar',
    category: 'Evangelhos',
    outcome: 'correct',
    nowIso: '2026-12-28T12:00:00.000Z',
  });
  assert.equal(r3[0].learnedFromIdk, true);
  assert.equal(r3[0].mastered, true);
});

test('judgeUserRank calibrates honestly when self-report differs from diagnostic performance', () => {
  const lowDiag: QuizAttempt[] = [
    mkAttempt({ id: '1', outcome: 'wrong' }),
    mkAttempt({ id: '2', outcome: 'idk' }),
    mkAttempt({ id: '3', outcome: 'wrong' }),
    mkAttempt({ id: '4', outcome: 'correct' }),
  ];
  const judged = judgeUserRank({
    selfKnowledge: 'avancado',
    readingDuration: 'mais_5a',
    strongerTestament: 'AT',
    diagnosticAttempts: lowDiag,
  });
  assert.ok(judged.rank <= 3);
  assert.ok(judged.calibrationNote.includes('avançado'));
});

test('judgeUserRank welcomes total beginners who know nothing or never read the Bible', () => {
  const beginner = judgeUserRank({
    selfKnowledge: 'nenhum',
    readingDuration: 'nunca_li',
    strongerTestament: 'nenhum',
    diagnosticAttempts: [],
  });
  assert.equal(beginner.rank, 1);
  assert.equal(beginner.suggestedDepth, 'Essencial');
  assert.ok(beginner.calibrationNote.includes('do zero'));
  assert.ok(beginner.reason.includes('do zero'));

  const q = pickNextAdaptiveQuestion(QUIZ_BANK, [], {
    targetDifficulty: 'Fácil',
    strongerTestament: 'nenhum',
    masteryFocus: ['evangelhos'],
  });
  assert.ok(q);
  assert.equal(q.difficulty, 'Fácil');
});

test('pickNextAdaptiveQuestion adapts difficulty based on lastOutcome', () => {
  const up = pickNextAdaptiveQuestion(QUIZ_BANK, [], {
    targetDifficulty: 'Fácil',
    strongerTestament: 'AT',
    masteryFocus: ['evangelhos'],
    lastOutcome: 'correct',
  });
  assert.ok(up);
  assert.equal(up.difficulty, 'Intermediário');

  const down = pickNextAdaptiveQuestion(QUIZ_BANK, [], {
    targetDifficulty: 'Avançado',
    strongerTestament: 'NT',
    masteryFocus: ['antigo_testamento'],
    lastOutcome: 'idk',
  });
  assert.ok(down);
  assert.equal(down.difficulty, 'Intermediário');
});

test('buildFixationTest prioritizes pending review items and requested category', () => {
  const state = createInitialState();
  state.reviews = [
    {
      id: 'r1',
      itemType: 'question',
      refId: 'q-dons-1',
      title: '1 Coríntios 13',
      category: 'Dons Espirituais',
      reason: 'idk',
      stageIndex: 0,
      dueAt: new Date().toISOString(),
      lastReviewedAt: new Date().toISOString(),
      consecutiveCorrect: 0,
      mastered: false,
    },
  ];
  const testQs = buildFixationTest(QUIZ_BANK, state, 'Dons Espirituais', 3);
  assert.equal(testQs.length, 3);
  assert.equal(testQs[0].id, 'q-dons-1');
});

test('analyzeDiagnostic always keeps Evangelhos track emphasis and separates idk', () => {
  const res = analyzeDiagnostic(
    [
      mkAttempt({ id: '1', category: 'Evangelhos', outcome: 'correct' }),
      mkAttempt({ id: '2', category: 'Antigo Testamento', outcome: 'idk' }),
    ],
    'Prata'
  );
  assert.equal(res.strongAreas.includes('Evangelhos'), true);
  assert.equal(res.idkAreas.includes('Antigo Testamento'), true);
  assert.equal(res.recommendedUnitId, 'unit-jhn-4');
});

test('computeCompetencyScores and getLevelInfo return consistent metrics', () => {
  const scores = computeCompetencyScores(
    [
      mkAttempt({ competency: 'interpretacao', outcome: 'correct' }),
      mkAttempt({ id: '2', competency: 'interpretacao', outcome: 'idk' }),
    ],
    2,
    1,
    0
  );
  assert.equal(scores.interpretacao.correct, 1);
  assert.equal(scores.interpretacao.idk, 1);
  assert.equal(scores.comunicacao.score, 15);
  assert.equal(getLevelInfo(0).level, 1);
  assert.equal(getLevelInfo(2500).level, 2);
});

test('EIGHT_RANKS defines 8 ascending categories from Ferro (1) to Mestre (8) with 5 divisions (V→I)', () => {
  assert.equal(EIGHT_RANKS.length, 8);
  assert.equal(EIGHT_RANKS[0].rank, 1);
  assert.equal(EIGHT_RANKS[0].title, 'Ferro');
  assert.equal(EIGHT_RANKS[4].rank, 5);
  assert.equal(EIGHT_RANKS[4].title, 'Platina');
  assert.equal(EIGHT_RANKS[5].rank, 6);
  assert.equal(EIGHT_RANKS[5].title, 'Diamante');
  assert.equal(EIGHT_RANKS[6].rank, 7);
  assert.equal(EIGHT_RANKS[6].title, 'Líder');
  assert.equal(EIGHT_RANKS[7].rank, 8);
  assert.equal(EIGHT_RANKS[7].title, 'Mestre');
  for (let i = 1; i < EIGHT_RANKS.length; i++) {
    assert.ok(EIGHT_RANKS[i].min > EIGHT_RANKS[i - 1].min);
    assert.equal(EIGHT_RANKS[i].rank, EIGHT_RANKS[i - 1].rank + 1);
  }
  assert.equal(getLevelInfo(0).fullTitle, 'Ferro V');
  assert.equal(getLevelInfo(2499).fullTitle, 'Ferro I');
  assert.equal(getLevelInfo(2500).fullTitle, 'Bronze V');
  assert.equal(getLevelInfo(7500).title, 'Prata');
  assert.equal(getLevelInfo(56000).title, 'Diamante');
  assert.equal(getLevelInfo(145000).title, 'Mestre');
  assert.equal(getLevelInfo(2500).nextTitle, 'Prata');
});

test('hydrateState migrates legacy Pastor / Mestre rank labels cleanly via XP to new ladder', () => {
  const base = createInitialState();
  const hydrated = hydrateState({
    ...base,
    xp: 145000,
    profile: {
      ...base.profile,
      rankMigrationVersion: undefined,
      category: 'Pastor / Mestre' as unknown as typeof base.profile.category,
      algorithmRankTitle: 'Pastor / Mestre 3',
    },
  });
  assert.equal(hydrated.profile.category, 'Mestre');
  assert.equal(hydrated.profile.algorithmRankTitle, 'Mestre III');
  assert.equal(hydrated.profile.rankMigrationVersion, 2);
});

test('evaluateAchievements unlocks ach-personagens and ach-termos cleanly', () => {
  const state = createInitialState();
  state.studiedCharacterIds = ['chr-1', 'chr-2', 'chr-3'];
  state.masteredTermIds = ['Pentecostes', 'Pentateuco', 'Koinonia', 'Exegese', 'Shemá'];
  const unlocked = evaluateAchievements(state, getChapterTestamentMap());
  assert.equal(unlocked.includes('ach-personagens'), true);
  assert.equal(unlocked.includes('ach-termos'), true);
});

test('buildSmartNotifications returns actionable unread notifications that respect readNotificationIds', () => {
  const state = createInitialState();
  const list1 = buildSmartNotifications(state);
  assert.ok(list1.length >= 2);
  assert.ok(list1.some((n) => !n.read));

  state.readNotificationIds = [list1[0].id];
  const list2 = buildSmartNotifications(state);
  const firstAgain = list2.find((n) => n.id === list1[0].id);
  assert.equal(firstAgain?.read, true);
});

