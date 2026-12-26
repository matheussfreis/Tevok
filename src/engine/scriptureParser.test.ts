import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import {
  parseBibleReference,
  resolveVerseSnippet,
  tokenizeRichText,
} from './scriptureParser';
import { RawBibleData } from './bibleLibrary';

test('parseBibleReference parses full Portuguese names, abbreviations, numbered books and ranges', () => {
  const r1 = parseBibleReference('João 4:7–14');
  assert.ok(r1);
  assert.equal(r1.bookId, 'jhn');
  assert.equal(r1.chapter, 4);
  assert.equal(r1.verseStart, 7);
  assert.equal(r1.verseEnd, 14);
  assert.equal(r1.chapterId, 'jhn-4');

  const r2 = parseBibleReference('1 Coríntios 12:4-11');
  assert.ok(r2);
  assert.equal(r2.bookId, '1co');
  assert.equal(r2.chapter, 12);
  assert.equal(r2.verseStart, 4);
  assert.equal(r2.verseEnd, 11);

  const r3 = parseBibleReference('Rm 8.1');
  assert.ok(r3);
  assert.equal(r3.bookId, 'rom');
  assert.equal(r3.chapter, 8);
  assert.equal(r3.verseStart, 1);

  const r4 = parseBibleReference('Ap 21:4');
  assert.ok(r4);
  assert.equal(r4.bookId, 'rev');
  assert.equal(r4.chapter, 21);
  assert.equal(r4.verseStart, 4);

  const invalid = parseBibleReference('João 99:1');
  assert.equal(invalid, null);
});

test('tokenizeRichText separates scripture links and glossary terms without duplicating the same glossary word', () => {
  const tokens = tokenizeRichText(
    'A graça salva (Efésios 2:8–9) e a graça também educa para a santificação.',
    GLOSSARY_TERMS,
    { enableScripture: true, enableGlossary: true }
  );

  const scriptures = tokens.filter((t) => t.type === 'scripture');
  assert.equal(scriptures.length, 1);
  assert.equal(scriptures[0].scripture?.chapterId, 'eph-2');

  const glossary = tokens.filter((t) => t.type === 'glossary');
  const terms = glossary.map((g) => g.glossary?.term);
  assert.ok(terms.includes('Graça'));
  assert.ok(terms.includes('Santificação'));
  // Ensure "Graça" appears only once in the same block to keep reading calm
  assert.equal(terms.filter((t) => t === 'Graça').length, 1);
});

test('resolveVerseSnippet extracts capped verse range from loaded bible array', () => {
  const fakeBible = new Array(66).fill(null).map(() => ({ abbrev: 'x', name: 'X', chapters: [['v1']] })) as RawBibleData;
  fakeBible[42] = {
    abbrev: 'jo',
    name: 'João',
    chapters: [
      ['1'],
      ['2'],
      ['3'],
      ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'Veio uma mulher de Samaria...'],
    ],
  };
  const parsed = parseBibleReference('João 4:7')!;
  const snippet = resolveVerseSnippet(fakeBible, parsed, 4);
  assert.ok(snippet);
  assert.equal(snippet.verses.length, 1);
  assert.equal(snippet.verses[0].number, 7);
  assert.equal(snippet.verses[0].text, 'Veio uma mulher de Samaria...');
  assert.equal(snippet.truncated, false);
});
