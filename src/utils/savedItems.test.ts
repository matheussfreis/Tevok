import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLIOMANCY_LIBRARY } from '../data/bibliomancyData';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import { createInitialState, hydrateState } from '../engine/storage';
import { mergeTeolearnStates } from '../services/conflictResolver';
import { classifyStateChange } from '../services/syncPolicy';
import {
  buildUnifiedSavedItemsList,
  countSavedItemsByCategory,
  filterSavedItems,
  isContentSavedInState,
  makeSavedItemId,
  removeSavedItemFromState,
  toggleSavedItemInState,
} from './savedItems';

test('Scenario 1 & 2: Saving a prayer appears in Meus Salvos without duplicates, preserves original text, and removes cleanly', () => {
  const prayer = PRAYERS_LIBRARY[0];
  const base = createInitialState();

  const savedRes = toggleSavedItemInState(
    base,
    {
      category: 'oracao',
      sourceId: prayer.id,
      title: prayer.title,
      subtitle: prayer.theme,
      reference: prayer.reference,
      excerpt: prayer.prayerText,
      moduleId: 'oracao',
      targetId: prayer.id,
    },
    '2026-12-26T15:00:00.000Z',
  );

  assert.equal(savedRes.saved, true);
  assert.equal(isContentSavedInState(savedRes.nextState, 'oracao', prayer.id), true);

  const unified = buildUnifiedSavedItemsList(savedRes.nextState);
  assert.equal(unified.length, 1);
  assert.equal(unified[0].id, makeSavedItemId('oracao', prayer.id));
  assert.equal(unified[0].category, 'oracao');
  assert.equal(unified[0].title, prayer.title);
  assert.equal(unified[0].excerpt, prayer.prayerText.slice(0, 320));
  // Original prayer text in PRAYERS_LIBRARY must remain completely untouched
  assert.equal(PRAYERS_LIBRARY[0].prayerText, prayer.prayerText);

  // Removing via Meus Salvos updates both Meus Salvos and Prayers module check
  const removedState = removeSavedItemFromState(savedRes.nextState, unified[0].id);
  assert.equal(isContentSavedInState(removedState, 'oracao', prayer.id), false);
  assert.equal(buildUnifiedSavedItemsList(removedState).length, 0);
});

test('Scenario 3: Bibliomancy integrates automatically with Meus Salvos with two-way removal sync', () => {
  const entry = BIBLIOMANCY_LIBRARY[0];

  // Legacy profile with existing bibliomancySavedIds (no savedItems yet)
  const legacyState = createInitialState();
  legacyState.bibliomancySavedIds = [entry.id];

  const unifiedLegacy = buildUnifiedSavedItemsList(legacyState);
  assert.equal(unifiedLegacy.length, 1);
  assert.equal(unifiedLegacy[0].category, 'bibliomancy');
  assert.equal(unifiedLegacy[0].sourceId, entry.id);
  assert.equal(unifiedLegacy[0].moduleId, 'bibliomancy');

  // Removing from Meus Salvos removes from bibliomancySavedIds too
  const afterRemove = removeSavedItemFromState(legacyState, unifiedLegacy[0].id);
  assert.equal((afterRemove.bibliomancySavedIds ?? []).includes(entry.id), false);
  assert.equal(buildUnifiedSavedItemsList(afterRemove).length, 0);

  // Saving via centralized toggle updates BOTH savedItems and bibliomancySavedIds with zero duplicates
  const toggledOn = toggleSavedItemInState(afterRemove, {
    category: 'bibliomancy',
    sourceId: entry.id,
    title: `${entry.reference} — ${entry.theme}`,
    subtitle: entry.theme,
    reference: entry.reference,
    excerpt: entry.verseText,
    moduleId: 'bibliomancy',
    targetId: entry.id,
  });
  assert.equal(toggledOn.saved, true);
  assert.deepEqual(toggledOn.nextState.bibliomancySavedIds, [entry.id]);
  assert.equal(buildUnifiedSavedItemsList(toggledOn.nextState).length, 1);
});

test('Scenario 4: Multiple categories coexist, count accurately, and filter cleanly by category and search query', () => {
  let state = createInitialState();
  const samples = [
    { category: 'oracao' as const, sourceId: 'pr-001', title: 'Oração pela Sabedoria', moduleId: 'oracao' as const, targetId: 'pr-001' },
    { category: 'bibliomancy' as const, sourceId: BIBLIOMANCY_LIBRARY[1].id, title: 'Salmos 23 — Confiança', moduleId: 'bibliomancy' as const, targetId: BIBLIOMANCY_LIBRARY[1].id },
    { category: 'estudo' as const, sourceId: 'nt-mat-1', title: 'Mateus — O Rei Prometido', moduleId: 'escola' as const, targetId: 'nt-mat-1' },
    { category: 'personagem' as const, sourceId: 'paulo', title: 'Paulo de Tarso', moduleId: 'personagens' as const, targetId: 'paulo' },
    { category: 'lugar' as const, sourceId: 'jerusalem', title: 'Jerusalém', moduleId: 'atlas' as const, targetId: 'jerusalem' },
    { category: 'termo' as const, sourceId: 'Exegese', title: 'Exegese', moduleId: 'termos' as const, targetId: 'Exegese' },
    { category: 'biblia' as const, sourceId: 'jhn-3', title: 'João 3', moduleId: 'biblia' as const, chapterId: 'jhn-3' },
  ];

  for (const s of samples) {
    state = toggleSavedItemInState(state, s).nextState;
  }

  const all = buildUnifiedSavedItemsList(state);
  assert.equal(all.length, 7);

  const counts = countSavedItemsByCategory(all);
  assert.equal(counts.all, 7);
  assert.equal(counts.oracao, 1);
  assert.equal(counts.bibliomancy, 1);
  assert.equal(counts.estudo, 1);
  assert.equal(counts.personagem, 1);
  assert.equal(counts.lugar, 1);
  assert.equal(counts.termo, 1);
  assert.equal(counts.biblia, 1);

  assert.equal(filterSavedItems(all, 'oracao').length, 1);
  assert.equal(filterSavedItems(all, 'all', 'jerusalem').length, 1);
  assert.equal(filterSavedItems(all, 'termo', 'exegese').length, 1);
});

test('Scenario 5 & 6: Reload hydration, immediate sync tier classification, and cross-device 3-way merge preserve additions and removals', () => {
  const base = createInitialState();
  const prayer1 = PRAYERS_LIBRARY[0];
  const prayer2 = PRAYERS_LIBRARY[1];

  const withP1 = toggleSavedItemInState(
    base,
    {
      category: 'oracao',
      sourceId: prayer1.id,
      title: prayer1.title,
      moduleId: 'oracao',
      targetId: prayer1.id,
    },
    '2026-12-26T10:00:00.000Z',
  ).nextState;

  // Tier A immediate cloud flush classification
  const diff = classifyStateChange(base, withP1);
  assert.equal(diff.tier, 'immediate');
  assert.ok(diff.reasons.includes('saved_items'));

  // Simulate reload serialization + hydration
  const reloaded = hydrateState(JSON.parse(JSON.stringify(withP1)));
  assert.equal(buildUnifiedSavedItemsList(reloaded).length, 1);
  assert.equal(isContentSavedInState(reloaded, 'oracao', prayer1.id), true);

  // Cross-device merge: Device A saves prayer2, Device B removes prayer1
  const deviceA = toggleSavedItemInState(
    reloaded,
    {
      category: 'oracao',
      sourceId: prayer2.id,
      title: prayer2.title,
      moduleId: 'oracao',
      targetId: prayer2.id,
    },
    '2026-12-26T11:00:00.000Z',
  ).nextState;
  const deviceB = removeSavedItemFromState(reloaded, makeSavedItemId('oracao', prayer1.id));

  const merged = mergeTeolearnStates(reloaded, deviceA, deviceB).mergedState;
  assert.equal(isContentSavedInState(merged, 'oracao', prayer1.id), false, 'Removal on Device B must be honored');
  assert.equal(isContentSavedInState(merged, 'oracao', prayer2.id), true, 'Addition on Device A must be preserved');
});

test('Scenario 7: Independent profile states remain strictly isolated (Profile A never leaks into Profile B)', () => {
  const profileA = toggleSavedItemInState(createInitialState(), {
    category: 'oracao',
    sourceId: PRAYERS_LIBRARY[5].id,
    title: PRAYERS_LIBRARY[5].title,
    moduleId: 'oracao',
    targetId: PRAYERS_LIBRARY[5].id,
  }).nextState;
  const profileB = createInitialState();

  assert.equal(buildUnifiedSavedItemsList(profileA).length, 1);
  assert.equal(buildUnifiedSavedItemsList(profileB).length, 0);
  assert.equal(isContentSavedInState(profileB, 'oracao', PRAYERS_LIBRARY[5].id), false);
});
