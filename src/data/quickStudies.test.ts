import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_ACHIEVEMENTS,
  evaluateAllAchievementIds,
  QUICK_STUDY_ACHIEVEMENT_IDS,
} from './achievementsData';
import { BOOKS_INFO } from './booksData';
import { NT_CURRICULUM } from './ntCurriculumData';
import {
  CONSOLIDATED_REMOVED_NT_LESSON_IDS,
  LEGACY_NT_LESSON_ID_MAP,
  normalizeCompletedUnitIds,
  resolveCanonicalLessonId,
} from './ntLessonMigration';
import {
  ALL_QUICK_STUDIES,
  countCompletedQuickStudies,
  getNextPendingQuickStudy,
  getQuickStudyProgress,
  NT_QUICK_STUDIES,
  OT_QUICK_STUDIES,
} from './quickStudies';
import { parseBibleReference } from '../engine/scriptureParser';
import { createInitialState } from '../engine/storage';
import { getNTSchoolStats } from '../utils/schoolProgress';

test('Quick Studies catalog has exactly 50 AT + 50 NT unique entries with valid scripture refs and book links', () => {
  assert.equal(OT_QUICK_STUDIES.length, 50);
  assert.equal(NT_QUICK_STUDIES.length, 50);
  assert.equal(ALL_QUICK_STUDIES.length, 100);

  const bookIds = new Set(BOOKS_INFO.map((b) => b.id));
  const ids = new Set<string>();
  const titles = new Set<string>();

  for (const study of ALL_QUICK_STUDIES) {
    assert.equal(ids.has(study.id), false, `Duplicate quick study ID: ${study.id}`);
    ids.add(study.id);

    const normalizedTitle = study.title.trim().toLowerCase();
    assert.equal(titles.has(normalizedTitle), false, `Duplicate quick study title: ${study.title}`);
    titles.add(normalizedTitle);

    assert.equal(bookIds.has(study.bookId), true, `Unknown bookId "${study.bookId}" in ${study.id}`);
    assert.equal(study.xpReward, 10, `Quick study ${study.id} must grant +10 XP`);
    assert.ok(study.brief.length >= 20, `Quick study ${study.id} brief too short`);
    assert.ok(study.content.length >= 60, `Quick study ${study.id} content too short`);
    assert.ok(study.connectionNote.length >= 20, `Quick study ${study.id} connectionNote too short`);
    assert.ok(
      parseBibleReference(study.keyRef),
      `Invalid keyRef "${study.keyRef}" in ${study.id}`,
    );
  }

  for (const s of OT_QUICK_STUDIES) {
    assert.equal(s.testament, 'AT');
    assert.match(s.id, /^qs-at-\d{2}$/);
  }
  for (const s of NT_QUICK_STUDIES) {
    assert.equal(s.testament, 'NT');
    assert.match(s.id, /^qs-nt-\d{2}$/);
  }
});

test('Quick Studies counting ignores legacy mission IDs and duplicates, tracking AT and NT independently', () => {
  const mixed = [
    'mis-1',
    'mis-2',
    'qs-at-01',
    'qs-at-01',
    'qs-at-02',
    'qs-nt-01',
    'invalid-qs-id',
  ];

  assert.equal(countCompletedQuickStudies('AT', mixed), 2);
  assert.equal(countCompletedQuickStudies('NT', mixed), 1);

  const atProg = getQuickStudyProgress('AT', mixed);
  assert.equal(atProg.completed, 2);
  assert.equal(atProg.total, 50);
  assert.equal(atProg.pending, 48);
  assert.equal(atProg.percent, 4);

  const ntProg = getQuickStudyProgress('NT', mixed);
  assert.equal(ntProg.completed, 1);
  assert.equal(ntProg.total, 50);
  assert.equal(ntProg.pending, 49);

  const nextAT = getNextPendingQuickStudy('AT', mixed);
  assert.equal(nextAT.id, 'qs-at-03');
  const nextNT = getNextPendingQuickStudy('NT', mixed);
  assert.equal(nextNT.id, 'qs-nt-02');
});

test('10 Quick Study achievements (5 AT + 5 NT) unlock at exact 1/5/20/30/50 thresholds independently', () => {
  assert.equal(QUICK_STUDY_ACHIEVEMENT_IDS.length, 10);
  const catalogIds = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));
  for (const id of QUICK_STUDY_ACHIEVEMENT_IDS) {
    assert.equal(catalogIds.has(id), true, `Missing Quick Study achievement ${id} in ALL_ACHIEVEMENTS`);
  }

  const checkMilestones = (testament: 'AT' | 'NT') => {
    const studies = testament === 'AT' ? OT_QUICK_STUDIES : NT_QUICK_STUDIES;
    const prefix = testament === 'AT' ? 'ach-qs-at-' : 'ach-qs-nt-';
    const otherPrefix = testament === 'AT' ? 'ach-qs-nt-' : 'ach-qs-at-';

    const steps = [
      { count: 0, expected: [] as number[] },
      { count: 1, expected: [1] },
      { count: 4, expected: [1] },
      { count: 5, expected: [1, 5] },
      { count: 19, expected: [1, 5] },
      { count: 20, expected: [1, 5, 20] },
      { count: 30, expected: [1, 5, 20, 30] },
      { count: 50, expected: [1, 5, 20, 30, 50] },
    ];

    for (const step of steps) {
      const state = createInitialState();
      // Include legacy mission IDs + duplicate quick study ID to confirm strict unique counting
      state.completedMissionIds = [
        'mis-1',
        'mis-2',
        ...studies.slice(0, step.count).map((s) => s.id),
        ...(step.count > 0 ? [studies[0].id] : []),
      ];
      const unlocked = evaluateAllAchievementIds(state, {});
      for (const m of [1, 5, 20, 30, 50]) {
        const hasThis = unlocked.includes(`${prefix}${m}`);
        assert.equal(
          hasThis,
          step.expected.includes(m),
          `${testament} count=${step.count} expected ${prefix}${m} to be ${step.expected.includes(m)}`,
        );
        assert.equal(
          unlocked.includes(`${otherPrefix}${m}`),
          false,
          `${testament} progress must never unlock ${otherPrefix}${m}`,
        );
      }
    }
  };

  checkMilestones('AT');
  checkMilestones('NT');
});

test('NT lesson migration maps all consolidated legacy IDs safely to active canonical lessons and preserves progress', () => {
  const activeMap = new Map(NT_CURRICULUM.map((l) => [l.id, l]));
  const legacyKeys = Object.keys(LEGACY_NT_LESSON_ID_MAP);
  assert.ok(legacyKeys.length >= 60, `Expected consolidated legacy ID map entries, got ${legacyKeys.length}`);

  for (const legacyId of legacyKeys) {
    assert.equal(CONSOLIDATED_REMOVED_NT_LESSON_IDS.has(legacyId), true);
    assert.equal(activeMap.has(legacyId), false, `Legacy removed ID ${legacyId} should not remain in active NT_CURRICULUM`);
    const targetId = resolveCanonicalLessonId(legacyId);
    const target = activeMap.get(targetId);
    assert.ok(target, `Legacy ID ${legacyId} maps to missing target ${targetId}`);

    // Confirm legacy ID and target belong to the same book prefix (e.g. nt-phm-4 -> nt-phm)
    const legacyBookPrefix = legacyId.split('-')[1];
    assert.equal(
      target.bookId,
      legacyBookPrefix,
      `Legacy ID ${legacyId} mapped across books to ${target.id} (${target.bookId})`,
    );
  }

  // Simulate an existing user who completed consolidated Filemom & Judas lessons in v0.4.1
  const state = createInitialState();
  state.completedUnitIds = ['nt-phm-4', 'nt-phm-5', 'nt-jud-7', 'nt-jud-8', 'ot-gen-01'];
  const normalized = normalizeCompletedUnitIds(state.completedUnitIds);
  assert.ok(normalized.includes('nt-phm'));
  assert.ok(normalized.includes('nt-phm-2'));
  assert.ok(normalized.includes('nt-jud-2'));
  assert.ok(normalized.includes('nt-jud-3'));
  assert.ok(normalized.includes('ot-gen-01'));
  assert.equal(new Set(normalized).size, normalized.length);

  const ntStats = getNTSchoolStats(state);
  assert.equal(ntStats.completedLessons, 4, 'Migrated legacy IDs must be counted in getNTSchoolStats');
});
