import test from 'node:test';
import assert from 'node:assert/strict';
import { THEOLOGICAL_PERSPECTIVES } from './advancedData';
import { AT_PREVIEW_SECTIONS } from './atPreviewData';
import { BOOKS_INFO } from './booksData';
import { BIBLICAL_CHARACTERS } from './charactersData';
import { GLOSSARY_TERMS } from './glossaryData';
import { MESSAGE_PERSPECTIVES } from './messagePerspectivesData';
import { NT_MISSIONS } from './ntMissionsData';
import { tokenizeRichText } from '../engine/scriptureParser';

test('BIBLICAL_CHARACTERS has 60+ unique entries including NT studies and AT previews', () => {
  assert.ok(BIBLICAL_CHARACTERS.length >= 60, `Expected >= 60 characters, got ${BIBLICAL_CHARACTERS.length}`);
  const ids = new Set(BIBLICAL_CHARACTERS.map((c) => c.id));
  assert.equal(ids.size, BIBLICAL_CHARACTERS.length);
  const atEntries = BIBLICAL_CHARACTERS.filter((c) => c.testament === 'AT');
  const ntEntries = BIBLICAL_CHARACTERS.filter((c) => c.testament === 'NT');
  assert.ok(atEntries.length >= 20);
  assert.ok(ntEntries.length >= 20);
});

test('GLOSSARY_TERMS includes essential words including wesleyanas and matches via tokenizeRichText', () => {
  assert.ok(GLOSSARY_TERMS.length >= 85);
  const terms = new Set(GLOSSARY_TERMS.map((g) => g.term.toLowerCase()));
  for (const required of ['pentecostes', 'pentateuco', 'koinonia', 'exegese', 'tabernáculo', 'shemá', 'septuaginta', 'kenosis', 'wesleyano']) {
    assert.ok(terms.has(required), `Missing required term: ${required}`);
  }
  const tokens = tokenizeRichText('Nas tradições wesleyanas lemos João 4:5 e João 13:1.', GLOSSARY_TERMS, {
    enableScripture: true,
    enableGlossary: true,
  });
  assert.ok(tokens.some((t) => t.type === 'glossary' && t.value.toLowerCase() === 'wesleyanas'));
  assert.ok(tokens.some((t) => t.type === 'scripture' && t.value.includes('João 4:5')));
});

test('MESSAGE_PERSPECTIVES has 2000+ passages starting with João 13 lava-pés', () => {
  assert.ok(MESSAGE_PERSPECTIVES.length >= 2000, `Expected >= 2000 perspectives, got ${MESSAGE_PERSPECTIVES.length}`);
  assert.equal(MESSAGE_PERSPECTIVES[0].id, 'persp-jhn-13-lava-pes');
  assert.ok(MESSAGE_PERSPECTIVES[0].angles.length >= 5);
  const ids = new Set(MESSAGE_PERSPECTIVES.map((p) => p.id));
  assert.equal(ids.size, MESSAGE_PERSPECTIVES.length);
});

test('BOOKS_INFO covers all 66 books (27 NT complete + 39 AT complete)', () => {
  assert.equal(BOOKS_INFO.length, 66);
  const nt = BOOKS_INFO.filter((b) => b.testament === 'NT');
  const at = BOOKS_INFO.filter((b) => b.testament === 'AT');
  assert.equal(nt.length, 27);
  assert.equal(at.length, 39);
  assert.ok(nt.every((b) => !b.comingSoon));
  assert.ok(at.every((b) => !b.comingSoon));
});

test('THEOLOGICAL_PERSPECTIVES has 14+ topics and NT_MISSIONS has 20 missions', () => {
  assert.ok(THEOLOGICAL_PERSPECTIVES.length >= 14);
  assert.equal(NT_MISSIONS.length, 20);
  assert.ok(NT_MISSIONS.some((m) => m.targetModule === 'personagens'));
  assert.ok(NT_MISSIONS.some((m) => m.targetModule === 'termos'));
});

test('AT_PREVIEW_SECTIONS provides 5 active Old Testament study guides', () => {
  assert.equal(AT_PREVIEW_SECTIONS.length, 5);
  for (const sec of AT_PREVIEW_SECTIONS) {
    assert.equal(sec.badge, 'Guia completo');
  }
});
