import test from 'node:test';
import assert from 'node:assert/strict';
import { getAdjacentChapterId, parseChapterId, searchFullBible, RawBibleData } from '../engine/bibleLibrary';

const mockBible: RawBibleData = Array.from({ length: 66 }, (_, i) => ({
  abbrev: i === 42 ? 'jo' : `b${i}`,
  name: i === 42 ? 'João' : `Livro ${i + 1}`,
  chapters:
    i === 42
      ? [
          ['No princípio era o Verbo.', 'E o Verbo estava com Deus.'],
          ['', ''],
          ['Porque Deus amou o mundo de tal maneira.'],
          ['Jesus lhe disse: a água viva que eu lhe der.', 'Deus é espírito.'],
        ]
      : [['Texto de exemplo.']],
}));

test('parseChapterId resolves João 4 accurately', () => {
  const parsed = parseChapterId('jhn-4');
  assert.equal(parsed.book.name, 'João');
  assert.equal(parsed.chapter, 4);
});

test('getAdjacentChapterId moves cleanly across chapters and book boundaries', () => {
  assert.equal(getAdjacentChapterId('jhn-4', 1), 'jhn-5');
  assert.equal(getAdjacentChapterId('jhn-4', -1), 'jhn-3');
  assert.equal(getAdjacentChapterId('gen-1', -1), null);
  assert.equal(getAdjacentChapterId('rev-22', 1), null);
});

test('searchFullBible performs accent-insensitive search and reference lookup', () => {
  const hits = searchFullBible(mockBible, 'agua viva', 'NT');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].reference, 'João 4:1');

  const refHits = searchFullBible(mockBible, 'joao 3:1', 'all');
  assert.equal(refHits.length, 1);
  assert.equal(refHits[0].chapter, 3);
});
