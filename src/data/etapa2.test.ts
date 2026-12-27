import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ACHIEVEMENTS,
  evaluateAllAchievementIds,
  getAchievementProgress,
} from './achievementsData';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from './atlasData';
import { LAB_STUDIES, filterLabStudies } from './bibleLabData';
import { BIBLICAL_CHARACTERS } from './charactersData';
import { GLOSSARY_TERMS } from './glossaryData';
import { ALL_OT_STUDIES } from './otStudies';
import { ALL_COMPARATIVE_PERSPECTIVES } from './theologicalPerspectivesExtra';
import { filterAtlasLocations, getLocationCategory } from '../utils/atlasUtils';
import {
  buildAdminIntegrityReport,
  FIRESTORE_ACHIEVEMENT_CAP,
} from '../utils/adminIntegrity';
import { getRelatedStudiesForAtlasPlace } from '../utils/bibleCrossRefs';
import { createInitialState } from '../engine/storage';

test('Etapa 2 Atlas expansion has 117+ unique locations, valid coordinates, routes, and category filtering', () => {
  assert.ok(ATLAS_LOCATIONS.length >= 117, `Expected >= 117 Atlas locations, got ${ATLAS_LOCATIONS.length}`);
  assert.ok(ATLAS_ROUTES.length >= 28, `Expected >= 28 Atlas routes, got ${ATLAS_ROUTES.length}`);

  const ids = new Set(ATLAS_LOCATIONS.map((l) => l.id));
  assert.equal(ids.size, ATLAS_LOCATIONS.length, 'Atlas location IDs must be unique');

  const routeIds = new Set(ATLAS_ROUTES.map((r) => r.id));
  assert.equal(routeIds.size, ATLAS_ROUTES.length, 'Atlas route IDs must be unique');

  const charIds = new Set(BIBLICAL_CHARACTERS.map((c) => c.id));
  for (const loc of ATLAS_LOCATIONS) {
    if (loc.coordinates) {
      assert.ok(loc.coordinates.lat >= -90 && loc.coordinates.lat <= 90, `Invalid lat for ${loc.id}`);
      assert.ok(loc.coordinates.lon >= -180 && loc.coordinates.lon <= 180, `Invalid lon for ${loc.id}`);
    }
    for (const cid of loc.relatedCharacterIds ?? []) {
      assert.ok(charIds.has(cid), `Broken Atlas character ref ${loc.id} -> ${cid}`);
    }
    for (const clid of loc.connectedLocationIds ?? []) {
      assert.ok(ids.has(clid), `Broken Atlas connected ref ${loc.id} -> ${clid}`);
    }
    assert.ok(getLocationCategory(loc), `Missing category for ${loc.id}`);
  }

  for (const rt of ATLAS_ROUTES) {
    for (const stop of rt.stops) {
      assert.ok(ids.has(stop), `Broken route stop ${rt.id} -> ${stop}`);
    }
  }

  const rivers = filterAtlasLocations(ATLAS_LOCATIONS, {
    period: 'all',
    macroRegion: 'all',
    category: 'rio',
    showCitiesAT: true,
    showCitiesNT: true,
  });
  assert.ok(rivers.length >= 4, `Expected >= 4 rivers, got ${rivers.length}`);

  const jerusalemStudies = getRelatedStudiesForAtlasPlace('jerusalem');
  assert.ok(jerusalemStudies.length > 0, 'Expected Jerusalem to resolve related OT studies');
});

test('Etapa 2 Theological Perspectives has 42 unique comparative studies with valid cross-references', () => {
  assert.equal(ALL_COMPARATIVE_PERSPECTIVES.length, 42);
  const ids = new Set(ALL_COMPARATIVE_PERSPECTIVES.map((p) => p.id));
  assert.equal(ids.size, ALL_COMPARATIVE_PERSPECTIVES.length);

  const charIds = new Set(BIBLICAL_CHARACTERS.map((c) => c.id));
  const termIds = new Set(GLOSSARY_TERMS.filter((t) => Boolean(t.id)).map((t) => t.id!));
  const studyIds = new Set(ALL_OT_STUDIES.map((s) => s.id));
  const locIds = new Set(ATLAS_LOCATIONS.map((l) => l.id));

  for (const p of ALL_COMPARATIVE_PERSPECTIVES) {
    assert.ok(p.positions.length >= 1, `Perspective ${p.id} must have >= 1 position`);
    assert.ok(p.baptistPentecostalReference.length > 20);
    assert.ok(p.consensus.length > 10);
    for (const cid of p.relatedCharacterIds) assert.ok(charIds.has(cid), `Broken persp char ${p.id} -> ${cid}`);
    for (const tid of p.relatedTermIds) assert.ok(termIds.has(tid), `Broken persp term ${p.id} -> ${tid}`);
    for (const sid of p.relatedStudyIds) assert.ok(studyIds.has(sid), `Broken persp study ${p.id} -> ${sid}`);
    for (const aid of p.relatedAtlasPlaceIds) assert.ok(locIds.has(aid), `Broken persp atlas ${p.id} -> ${aid}`);
  }
});

test('Etapa 2 Bible Lab has 42 unique AT/NT studies and accurate filtering', () => {
  assert.equal(LAB_STUDIES.length, 42);
  const ids = new Set(LAB_STUDIES.map((s) => s.id));
  assert.equal(ids.size, LAB_STUDIES.length);

  const atStudies = filterLabStudies(LAB_STUDIES, { category: 'all', testament: 'AT' });
  const ntStudies = filterLabStudies(LAB_STUDIES, { category: 'all', testament: 'NT' });
  assert.ok(atStudies.length >= 8, `Expected >= 8 AT Lab studies, got ${atStudies.length}`);
  assert.ok(ntStudies.length >= 10, `Expected >= 10 NT Lab studies, got ${ntStudies.length}`);
});

test('Etapa 2 Achievements fit under Firestore rule cap, assign rarity, and compute bounded progress', () => {
  assert.ok(ALL_ACHIEVEMENTS.length >= 270, `Expected >= 270 achievements, got ${ALL_ACHIEVEMENTS.length}`);
  assert.ok(
    ALL_ACHIEVEMENTS.length <= FIRESTORE_ACHIEVEMENT_CAP,
    `Achievements (${ALL_ACHIEVEMENTS.length}) exceed Firestore cap (${FIRESTORE_ACHIEVEMENT_CAP})`
  );

  for (const a of ALL_ACHIEVEMENTS) {
    assert.ok(['Comum', 'Rara', 'Épica', 'Lendária'].includes(a.rarity ?? ''), `Missing rarity for ${a.id}`);
  }

  const fresh = createInitialState();
  const initialUnlocked = evaluateAllAchievementIds(fresh, {});
  assert.equal(initialUnlocked.includes('ach-ot-study-1'), false);
  assert.equal(initialUnlocked.includes('ach-lab-action-1'), false);
  assert.equal(initialUnlocked.includes('ach-persp-comp-1'), false);
  assert.equal(initialUnlocked.includes('ach-retorno-fiel'), false);

  const progState = createInitialState();
  progState.completedUnitIds = ['ot-gen-01', 'ot-gen-02', 'ot-gen-03'];
  const p = getAchievementProgress('ach-ot-study-10', progState);
  assert.deepEqual(p, { current: 3, target: 10, percent: 30 });

  progState.activeStudyDates = ['2026-12-01', '2026-12-06'];
  progState.rewardedActionIds = ['study:bible_lab:lab-gen-12-1', 'study:perspective:trad-cp-arminianismo-calvinismo'];
  const updated = evaluateAllAchievementIds(progState, {});
  assert.ok(updated.includes('ach-ot-study-1'));
  assert.ok(updated.includes('ach-lab-action-1'));
  assert.ok(updated.includes('ach-persp-comp-1'));
  assert.ok(updated.includes('ach-retorno-fiel'));
});

test('Etapa 2 Admin integrity report reports healthy zero-error status', () => {
  const report = buildAdminIntegrityReport(createInitialState());
  assert.equal(report.healthy, true, `Integrity errors: ${report.summaryText}`);
  assert.equal(report.issues.some((i) => i.severity === 'error'), false);
  assert.ok(report.summaryText.includes('SAUDÁVEL'));
});
