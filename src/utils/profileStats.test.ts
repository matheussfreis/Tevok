import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../engine/storage';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { EIGHT_RANKS, getRankGatesForEntry, buildRankSnapshot } from '../engine/adaptiveEngine';
import {
  buildRealProfileStats,
  computeAccuracyEvolution,
  computeAccumulatedStudyDays,
  getRankGateNavigationTarget,
} from './profileStats';

test('ALL_TRANSLATIONS keeps KJA as default first entry and provides clear descriptions for all 21 translations', () => {
  assert.equal(ALL_TRANSLATIONS.length, 21);
  assert.equal(ALL_TRANSLATIONS[0].id, 'kja');
  assert.equal(ALL_TRANSLATIONS[0].short, 'KJA');

  for (const tr of ALL_TRANSLATIONS) {
    assert.ok(tr.label.trim().length > 2, `Missing label for ${tr.id}`);
    assert.ok(tr.description.trim().length >= 20, `Description too short for ${tr.id}`);
    assert.ok(tr.recommendedFor.trim().length >= 10, `Missing recommendation for ${tr.id}`);
    assert.ok(tr.style.trim().length > 0, `Missing style for ${tr.id}`);
  }
});

test('buildRealProfileStats returns honest zero/empty evolution on fresh profile without fabricating data', () => {
  const fresh = createInitialState();
  fresh.profile.onboardingComplete = true;

  const stats = buildRealProfileStats(fresh);
  assert.equal(stats.totalXp, 0);
  assert.equal(stats.chaptersRead, 0);
  assert.equal(stats.booksExplored, 0);
  assert.equal(stats.quiz.totalAttempts, 0);
  assert.equal(stats.quiz.accuracyPercent, 0);
  assert.equal(stats.accuracyEvolution.hasEnoughHistory, false);
  assert.equal(stats.accuracyEvolution.earlyAccuracy, null);
  assert.equal(stats.accuracyEvolution.recentAccuracy, null);
  assert.equal(stats.accuracyEvolution.buckets.length, 0);
});

test('computeAccuracyEvolution separates Não sei from wrong answers and computes real trend once 6+ answered attempts exist', () => {
  const st = createInitialState();
  st.attempts = [
    // Earlier half: 1 correct, 2 wrong -> 33%
    { id: '1', questionId: 'q1', category: 'NT', competency: 'compreensao', outcome: 'wrong', selectedIndex: 0, source: 'quiz', timestamp: '2026-12-20T10:00:00Z' },
    { id: '2', questionId: 'q2', category: 'NT', competency: 'compreensao', outcome: 'wrong', selectedIndex: 0, source: 'quiz', timestamp: '2026-12-21T10:00:00Z' },
    { id: '3', questionId: 'q3', category: 'NT', competency: 'compreensao', outcome: 'correct', selectedIndex: 1, source: 'quiz', timestamp: '2026-12-22T10:00:00Z' },
    // IDK attempts should NOT count as wrong in accuracy evolution
    { id: '4', questionId: 'q4', category: 'NT', competency: 'compreensao', outcome: 'idk', selectedIndex: null, source: 'quiz', timestamp: '2026-12-22T11:00:00Z' },
    // Recent half: 3 correct, 0 wrong -> 100%
    { id: '5', questionId: 'q5', category: 'NT', competency: 'compreensao', outcome: 'correct', selectedIndex: 2, source: 'quiz', timestamp: '2026-12-23T10:00:00Z' },
    { id: '6', questionId: 'q6', category: 'NT', competency: 'compreensao', outcome: 'correct', selectedIndex: 3, source: 'quiz', timestamp: '2026-12-24T10:00:00Z' },
    { id: '7', questionId: 'q7', category: 'NT', competency: 'compreensao', outcome: 'correct', selectedIndex: 0, source: 'quiz', timestamp: '2026-12-25T10:00:00Z' },
  ];

  const evo = computeAccuracyEvolution(st);
  assert.equal(evo.hasEnoughHistory, true);
  assert.equal(evo.answeredCount, 6);
  assert.equal(evo.earlyAccuracy, 33);
  assert.equal(evo.recentAccuracy, 100);
  assert.equal(evo.deltaPercent, 67);
  assert.equal(evo.buckets.length, 2);

  const stats = buildRealProfileStats(st);
  assert.equal(stats.quiz.correct, 4);
  assert.equal(stats.quiz.wrong, 2);
  assert.equal(stats.quiz.idk, 1);
  assert.equal(stats.quiz.accuracyPercent, 67);
});

test('computeAccumulatedStudyDays counts distinct real activity dates without double counting', () => {
  const st = createInitialState();
  st.profile.onboardingComplete = true;
  st.lastActiveDate = '2026-12-26';
  st.activeStudyDates = ['2026-12-24', '2026-12-25', '2026-12-26'];
  st.xpHistory = [
    { date: '2026-12-23', xp: 20, label: '23/12' },
    { date: '2026-12-25', xp: 40, label: '25/12' },
  ];
  assert.equal(computeAccumulatedStudyDays(st), 4);
});

test('every rank requirement gate across all 8 ranks maps to a real working navigation target', () => {
  const snap = buildRankSnapshot(createInitialState());
  const allGateKeys = new Set<string>();

  for (const rk of EIGHT_RANKS) {
    for (const gate of getRankGatesForEntry(rk, snap)) {
      allGateKeys.add(gate.key);
    }
  }

  assert.ok(allGateKeys.size >= 10, `Expected at least 10 gate keys, found ${allGateKeys.size}`);

  for (const key of allGateKeys) {
    const target = getRankGateNavigationTarget(key);
    assert.ok(
      Boolean(target.tab || target.moduleId),
      `Gate "${key}" must resolve to a real tab or moduleId`
    );
    assert.ok(target.actionLabel.trim().length > 0, `Gate "${key}" must have an actionLabel`);
  }
});
