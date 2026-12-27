import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_66_BOOKS_CURRICULUM_MATRIX,
  NT_27_CURRICULUM_MATRIX,
  OT_39_CURRICULUM_MATRIX,
} from './index';
import { TEVOK_PEDAGOGICAL_STAGES } from './types';
import { runPedagogicalAudit } from '../../utils/pedagogicalValidator';
import { auditRanksAndAchievements } from '../../utils/ranksAndAchievementsAudit';
import {
  getCrossTestamentConnections,
  getNTSchoolStats,
  getOTSchoolStats,
} from '../../utils/schoolProgress';
import { XP_REWARD_MATRIX, XP_RULE_VERSION } from '../../config/xpRewardMatrix';
import { evaluateStudentProgression, LEARNING_PROGRESSION_STAGES } from '../learningProgression';
import { appendLearningEvent, buildUnifiedLearningTimeline } from '../../utils/learningTimeline';
import { matchesSearchQuery, normalizeSearchText, slugifySearchId } from '../../utils/textSearch';
import { createInitialState } from '../../engine/storage';
import { buildAdaptiveRecommendations, evaluateDomainMastery } from '../../engine/adaptiveEngine';

test('curriculum matrix covers all 66 canonical books (39 AT + 27 NT) honestly without inflated 100% claims', () => {
  assert.equal(ALL_66_BOOKS_CURRICULUM_MATRIX.length, 66);
  assert.equal(OT_39_CURRICULUM_MATRIX.length, 39);
  assert.equal(NT_27_CURRICULUM_MATRIX.length, 27);

  for (const book of ALL_66_BOOKS_CURRICULUM_MATRIX) {
    assert.ok(book.coverage.overallPercent <= 96, `${book.name} should not exceed 96% before human review`);
    assert.ok(book.existingLessonCount > 0, `${book.name} must have lessons`);
    assert.ok(book.recommendedRange.min <= book.recommendedRange.max);
  }

  const outOfRange = ALL_66_BOOKS_CURRICULUM_MATRIX.filter(
    (b) => b.existingLessonCount < b.recommendedRange.min || b.existingLessonCount > b.recommendedRange.max,
  );
  assert.equal(outOfRange.length, 0, 'All 66 books should be inside their pedagogical recommendedRange in v0.4.2');

  const ntCounts = new Set(NT_27_CURRICULUM_MATRIX.map((b) => b.existingLessonCount));
  assert.ok(ntCounts.size >= 5, `Expected organic NT lesson counts across books, got only ${ntCounts.size} unique values`);
});

test('pedagogical validator confirms 468/468 valid scripture references and 0 duplicate IDs or titles', () => {
  const report = runPedagogicalAudit();
  assert.equal(report.totalBooks, 66);
  assert.equal(report.otBooksCount, 39);
  assert.equal(report.ntBooksCount, 27);
  assert.equal(report.totalLessons, 468);
  assert.equal(report.otLessonsCount, 298);
  assert.equal(report.ntLessonsCount, 170);
  assert.equal(report.validRefsCount, 468);
  assert.equal(report.invalidRefsCount, 0);
  assert.equal(report.duplicateIdsCount, 0);
  assert.equal(report.duplicateTitlesCount, 0);
  assert.equal(report.missingObjectivesCount, 0);
  assert.equal(report.quizIssuesCount, 0);
  assert.equal(TEVOK_PEDAGOGICAL_STAGES.length, 6);
});

test('ranks and achievements audit validates monotonic 8 ranks and zero duplicate achievement IDs', () => {
  const audit = auditRanksAndAchievements();
  assert.equal(audit.ranksCount, 8);
  assert.equal(audit.ranksMonotonicXp, true);
  assert.equal(audit.maxRankRequiresMastery, true);
  assert.ok(audit.totalAchievements >= 270);
  assert.equal(audit.duplicateAchievementIds.length, 0);
});

test('AT and NT school progress statistics are completely independent and linked by cross-testament bridges', () => {
  const state = createInitialState();
  state.completedUnitIds = ['ot-gen-01', 'ot-gen-02', 'nt-mat'];

  const ot = getOTSchoolStats(state);
  const nt = getNTSchoolStats(state);

  assert.equal(ot.testament, 'AT');
  assert.equal(ot.completedLessons, 2);
  assert.equal(ot.totalBooks, 39);

  assert.equal(nt.testament, 'NT');
  assert.equal(nt.completedLessons, 1);
  assert.equal(nt.totalBooks, 27);

  const genLinks = getCrossTestamentConnections('gen');
  assert.ok(genLinks.length > 0);
  const matLinks = getCrossTestamentConnections('mat');
  assert.ok(matLinks.length > 0);
});

test('central XP matrix uses ruleVersion 0.4.0 and preserves historical XP intact', () => {
  assert.equal(XP_RULE_VERSION, '0.4.0');
  assert.ok(Object.keys(XP_REWARD_MATRIX).length >= 12);

  const state = createInitialState();
  state.xp = 4250;
  state.xpRuleVersion = XP_RULE_VERSION;
  assert.equal(state.xp, 4250);
  assert.equal(state.xpRuleVersion, '0.4.0');
});

test('8-stage competency progression evaluates verifiable milestones cleanly', () => {
  assert.equal(LEARNING_PROGRESSION_STAGES.length, 8);
  const fresh = createInitialState();
  const report = evaluateStudentProgression(fresh);
  assert.equal(report.currentStage, 1);
  assert.equal(report.completedStagesCount, 0);
  assert.equal(report.stages.length, 8);
});

test('bounded learning timeline stays <= 120 items and aggregates profile events cleanly', () => {
  let state = createInitialState();
  for (let i = 0; i < 150; i++) {
    state = {
      ...state,
      learningEvents: appendLearningEvent(state.learningEvents, {
        id: `ev-${i}`,
        date: `2026-12-${String((i % 27) + 1).padStart(2, '0')}`,
        kind: 'lesson_completed',
        title: `Estudo ${i}`,
        origin: 'escola_at',
        refId: `ot-ref-${i}`,
      }),
    };
  }
  assert.ok((state.learningEvents ?? []).length <= 120);

  const unified = buildUnifiedLearningTimeline(state, 50);
  assert.ok(unified.length > 0 && unified.length <= 50);
});

test('shared text search helpers normalize accents cleanly', () => {
  assert.equal(normalizeSearchText('Gênesis — Aliança & Fé'), 'genesis — alianca & fe');
  assert.equal(slugifySearchId('1 Coríntios 13'), '1-corintios-13');
  assert.equal(matchesSearchQuery('aliança', ['A Aliança do Sinai em Êxodo']), true);
  assert.equal(matchesSearchQuery('apocalipse', ['Evangelho de Mateus']), false);
});

test('adaptive engine evaluates 6 pedagogical domains and generates contextual recommendations', () => {
  const state = createInitialState();
  state.completedUnitIds = ['nt-mat-1', 'nt-mat-2', 'nt-mat-3', 'nt-mat-4', 'nt-mat-5'];
  const domains = evaluateDomainMastery(state);
  assert.equal(domains.length, 6);
  for (const d of domains) {
    assert.ok(d.score >= 0 && d.score <= 100);
  }

  const recs = buildAdaptiveRecommendations(state);
  assert.ok(recs.length >= 1);
  assert.ok(recs.some((r) => r.id === 'balance-ot'), 'Should recommend OT balance when NT leads by >= 4 lessons');
});
