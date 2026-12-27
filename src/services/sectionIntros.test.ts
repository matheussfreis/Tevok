import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SECTION_INTROS,
  SECTION_INTRO_IDS,
  MAIN_SECTION_INTRO_IDS,
  resolveCurrentSectionIntroId,
  mergeSeenIntros,
  isIntroSeen,
  areSeenIntrosEqual,
} from './sectionIntros';

test('defines all 5 main section intros and key module intros with concise copy', () => {
  assert.deepEqual(MAIN_SECTION_INTRO_IDS, ['inicio', 'biblia', 'aprender', 'desafios', 'perfil']);
  for (const id of SECTION_INTRO_IDS) {
    const item = SECTION_INTROS[id];
    assert.ok(item, `Missing intro definition for ${id}`);
    assert.ok(item.title.length > 5 && item.title.length <= 60);
    assert.ok(item.summary.length > 10 && item.summary.length <= 160);
    assert.ok(item.highlights.length >= 2 && item.highlights.length <= 3);
    assert.ok(item.ctaLabel.length >= 3);
  }
});

test('resolveCurrentSectionIntroId maps main tabs and modules independently', () => {
  assert.equal(resolveCurrentSectionIntroId('inicio', 'hub'), 'inicio');
  assert.equal(resolveCurrentSectionIntroId('biblia', 'hub'), 'biblia');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'hub'), 'aprender');
  assert.equal(resolveCurrentSectionIntroId('desafios', 'hub'), 'desafios');
  assert.equal(resolveCurrentSectionIntroId('perfil', 'hub'), 'perfil');

  assert.equal(resolveCurrentSectionIntroId('aprender', 'atlas'), 'atlas');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'escola'), 'escola');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'oracao'), 'oracoes');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'livros'), 'livros');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'personagens'), 'personagens');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'termos'), 'termos');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'pregador'), 'pregador');
  assert.equal(resolveCurrentSectionIntroId('aprender', 'laboratorio'), 'laboratorio');

  // Admin / utility modules do not trigger auto-intro
  assert.equal(resolveCurrentSectionIntroId('aprender', 'configuracoes'), null);
  assert.equal(resolveCurrentSectionIntroId('aprender', 'admin'), null);
});

test('mergeSeenIntros applies logical-OR union across local IndexedDB and cloud profile', () => {
  const local = { inicio: true, biblia: true };
  const remote = { biblia: true, atlas: true, perfil: false };
  const merged = mergeSeenIntros(local, remote);

  assert.equal(isIntroSeen(merged, 'inicio'), true);
  assert.equal(isIntroSeen(merged, 'biblia'), true);
  assert.equal(isIntroSeen(merged, 'atlas'), true);
  assert.equal(isIntroSeen(merged, 'perfil'), false);
  assert.equal(isIntroSeen(merged, 'desafios'), false);
});

test('areSeenIntrosEqual detects no-op updates accurately', () => {
  assert.equal(areSeenIntrosEqual({ inicio: true }, { inicio: true, biblia: false }), true);
  assert.equal(areSeenIntrosEqual({ inicio: true }, { inicio: true, atlas: true }), false);
  assert.equal(areSeenIntrosEqual(undefined, {}), true);
});
