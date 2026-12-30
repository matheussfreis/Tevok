import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENT_CATEGORIES,
  ALL_ACHIEVEMENTS,
  evaluateAllAchievementIds,
} from './achievementsData';
import { getChapterTestamentMap } from '../engine/bibleLibrary';
import { createInitialState, hydrateState } from '../engine/storage';

test('ALL_ACHIEVEMENTS has 200+ unique achievements across 13 categories with disciplined XP rewards', () => {
  assert.ok(ALL_ACHIEVEMENTS.length >= 200, `Expected >= 200 achievements, got ${ALL_ACHIEVEMENTS.length}`);
  assert.ok(ACHIEVEMENT_CATEGORIES.length >= 13, `Expected >= 13 categories, got ${ACHIEVEMENT_CATEGORIES.length}`);
  const ids = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, ALL_ACHIEVEMENTS.length);
  for (const a of ALL_ACHIEVEMENTS) {
    assert.ok(a.title.length > 0);
    if (
      typeof a.donorLevel === 'number' ||
      a.id.startsWith('ach-activity-') ||
      a.id.startsWith('ach-history-')
    ) {
      assert.equal(a.xpReward, 0, `Prestige achievement ${a.id} must have xpReward=0`);
    } else {
      assert.ok(a.xpReward >= 1 && a.xpReward <= 25, `Achievement ${a.id} xpReward=${a.xpReward} should be 1..25`);
    }
    assert.ok(a.category);
  }
});

test('createInitialState starts clean without pre-written journal or sermons and hydrateState strips legacy seeds', () => {
  const fresh = createInitialState();
  assert.equal(fresh.journal.length, 0);
  assert.equal(fresh.sermons.length, 0);
  assert.equal(fresh.tutorialSeen, false);

  const hydrated = hydrateState({
    journal: [
      {
        id: 'j-welcome',
        title: 'Minha primeira anotação no TEOLEARN',
        kind: 'Reflexão',
        content: 'Seeded',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'j-user-1',
        title: 'Nota pessoal',
        kind: 'Descoberta',
        content: 'Escrita pelo usuário',
        createdAt: new Date().toISOString(),
      },
    ],
    sermons: [
      {
        id: 'sample-1',
        title: 'Modelo antigo',
        type: 'Expositivo',
        theme: 'Graça',
        baseText: 'Efésios 2:8',
        objective: '',
        introduction: '',
        context: '',
        topics: [],
        crossRefs: '',
        illustrations: '',
        applications: '',
        conclusion: '',
        updatedAt: '',
        isSample: true,
      },
    ],
  });
  assert.equal(hydrated.journal.length, 1);
  assert.equal(hydrated.journal[0].id, 'j-user-1');
  assert.equal(hydrated.sermons.length, 0);
});

test('evaluateAllAchievementIds excludes seeded j-welcome and unlocks user achievements properly', () => {
  const fresh = createInitialState();
  const initialUnlocked = evaluateAllAchievementIds(fresh, getChapterTestamentMap());
  assert.equal(initialUnlocked.includes('ach-diario-1'), false, 'Seeded j-welcome must not unlock ach-diario-1');

  const state = createInitialState();
  state.studiedBookIds = ['mat', 'mrk', 'luk', 'jhn'];
  state.exploredPerspectiveIds = ['persp-jhn-13-lava-pes', 'persp-jhn-4-samaritana', 'persp-luk-15-prodigo'];
  state.masteredTermIds = ['Pentecostes', 'Pentateuco', 'Koinonia', 'Exegese', 'Shemá'];
  state.xp = 500;
  const unlocked = evaluateAllAchievementIds(state, getChapterTestamentMap());
  assert.ok(unlocked.includes('ach-termos'));
  assert.ok(unlocked.length >= 3);
});
