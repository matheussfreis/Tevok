import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState } from '../engine/storage';
import { ALL_OT_STUDIES } from '../data/otStudies';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { buildAdminIntegrityReport } from './adminIntegrity';
import { recommendNextATStudy, recommendNextNTStudy } from './schoolRecommendations';

test('recommendNextATStudy prioritizes in-progress book, weak areas, active track, and essential unexplored fallback', () => {
  // 1. Fresh student gets first essential OT study
  const fresh = createInitialState();
  const recFresh = recommendNextATStudy(fresh);
  assert.equal(recFresh.source, 'essential_unexplored');
  assert.equal(recFresh.item.bookId, 'gen');

  // 2. In-progress book continuity picks next uncompleted study of started book
  const startedBook = createInitialState();
  const exoStudies = ALL_OT_STUDIES.filter((s) => s.bookId === 'exo');
  startedBook.completedUnitIds = [exoStudies[0].id];
  const recBook = recommendNextATStudy(startedBook);
  assert.equal(recBook.source, 'book_in_progress');
  assert.equal(recBook.item.id, exoStudies[1].id);

  // 3. Weak area targeting based on quiz error history
  const weakState = createInitialState();
  weakState.attempts = [
    {
      id: 'att-at-1',
      questionId: 'q-weak-1',
      category: 'Salmos',
      competency: 'compreensao',
      outcome: 'wrong',
      selectedIndex: 1,
      timestamp: '2026-12-27T12:00:00.000Z',
      source: 'quiz',
    },
  ];
  const recWeak = recommendNextATStudy(weakState);
  assert.equal(recWeak.source, 'weak_area');
  assert.equal(recWeak.item.bookId, 'psa');

  // 4. Track alignment when user has an active AT track
  const trackState = createInitialState();
  trackState.profile = { ...trackState.profile, activeTrackId: 'trilha-profetas' };
  const recTrack = recommendNextATStudy(trackState);
  assert.equal(recTrack.source, 'track_or_interest');
  assert.equal(recTrack.item.bookId, 'isa');
});

test('recommendNextNTStudy prioritizes in-progress book (with migration), weak areas, active track, and essential unexplored fallback', () => {
  // 1. Fresh student gets essential NT study (João / Evangelhos)
  const fresh = createInitialState();
  const recFresh = recommendNextNTStudy(fresh);
  assert.equal(recFresh.source, 'essential_unexplored');
  assert.equal(recFresh.item.bookId, 'jhn');

  // 2. In-progress book continuity (including migrated legacy ID!)
  const started = createInitialState();
  started.completedUnitIds = ['nt-phm-4']; // maps to 'nt-phm' (lesson 1 of 3 in Filemom)
  const recBook = recommendNextNTStudy(started);
  assert.equal(recBook.source, 'book_in_progress');
  assert.equal(recBook.item.bookId, 'phm');
  assert.equal(recBook.item.id, 'nt-phm-2');

  // 3. Weak area targeting
  const weak = createInitialState();
  weak.attempts = [
    {
      id: 'att-nt-1',
      questionId: 'q-nt-weak',
      category: 'Romanos',
      competency: 'compreensao',
      outcome: 'idk',
      selectedIndex: null,
      timestamp: '2026-12-27T12:00:00.000Z',
      source: 'quiz',
    },
  ];
  const recWeak = recommendNextNTStudy(weak);
  assert.equal(recWeak.source, 'weak_area');
  assert.equal(recWeak.item.bookId, 'rom');
});

test('buildAdminIntegrityReport reflects live AT/NT schools, 100 Quick Studies, 10 achievements, and balanced pedagogy', () => {
  const state = createInitialState();
  state.completedUnitIds = ['ot-gen-01', 'nt-phm-4']; // includes 1 legacy NT ID!
  state.completedMissionIds = ['qs-at-01', 'qs-at-02', 'qs-nt-01', 'mis-1'];
  state.unlockedAchievementIds = ['ach-qs-at-1', 'ach-qs-nt-1'];

  const report = buildAdminIntegrityReport(state);

  assert.equal(report.healthy, true, `Expected healthy report:\n${report.summaryText}`);
  assert.equal(report.counts.books, 66);
  assert.equal(report.counts.otBooks, 39);
  assert.equal(report.counts.ntBooks, 27);
  assert.equal(report.counts.otStudies, 298);
  assert.equal(report.counts.ntStudies, 170);
  assert.equal(report.counts.totalSchoolStudies, 468);
  assert.equal(report.counts.otQuickStudies, 50);
  assert.equal(report.counts.ntQuickStudies, 50);
  assert.equal(report.counts.totalQuickStudies, 100);
  assert.equal(report.counts.quickStudyAchievements, 10);
  assert.equal(report.counts.achievements, 366);

  assert.equal(report.schoolsAudit.ntUniformDistributionDetected, false);
  assert.equal(report.schoolsAudit.outOfRangeBooksCount, 0);
  assert.equal(report.schoolsAudit.invalidRefsTotal, 0);
  assert.equal(report.schoolsAudit.duplicateIdsTotal, 0);
  assert.equal(report.schoolsAudit.duplicateTitlesTotal, 0);
  assert.equal(report.schoolsAudit.brokenLegacyTargetsCount, 0);
  assert.equal(report.schoolsAudit.brokenBookLinksCount, 0);

  // User snapshot counts migrated NT lesson + unique quick studies ignoring legacy mis-1
  assert.equal(report.userProgressSnapshot.atLessonsCompleted, 1);
  assert.equal(report.userProgressSnapshot.ntLessonsCompleted, 1);
  assert.equal(report.userProgressSnapshot.atQuickCompleted, 2);
  assert.equal(report.userProgressSnapshot.atQuickPending, 48);
  assert.equal(report.userProgressSnapshot.ntQuickCompleted, 1);
  assert.equal(report.userProgressSnapshot.ntQuickPending, 49);
  assert.equal(report.userProgressSnapshot.quickAchievementsUnlocked, 2);
  assert.equal(report.userProgressSnapshot.quickAchievementsTotal, 10);
});
