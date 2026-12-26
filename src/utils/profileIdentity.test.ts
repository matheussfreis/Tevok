import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILE_AVATAR_CATALOG,
  LEGACY_FALLBACK_AVATAR,
  resolveProfileAvatar,
  formatProfileJoinedDate,
  formatShortActivityDate,
  buildRecentProfileActivities,
  normalizeProfileDisplayName,
} from './profileIdentity';
import { TeolearnState } from '../types/teolearn';

function makeEmptySlice(): Pick<TeolearnState, 'readingHistory' | 'attempts' | 'journal'> {
  return {
    readingHistory: [],
    attempts: [],
    journal: [],
  };
}

test('resolveProfileAvatar returns the exact chosen avatar for every catalog option', () => {
  assert.equal(PROFILE_AVATAR_CATALOG.length, 6);
  for (const option of PROFILE_AVATAR_CATALOG) {
    const resolved = resolveProfileAvatar(option.id);
    assert.equal(resolved.id, option.id);
    assert.equal(resolved.symbol, option.symbol);
    assert.equal(resolved.label, option.label);
    assert.equal(resolved.accent, option.accent);
    assert.equal(resolved.isFallback, false);
  }
});

test('resolveProfileAvatar falls back safely for missing or unrecognized legacy avatar IDs', () => {
  for (const missing of [undefined, null, '', '   ']) {
    const resolved = resolveProfileAvatar(missing);
    assert.equal(resolved.isFallback, true);
    assert.equal(resolved.symbol, LEGACY_FALLBACK_AVATAR.symbol);
    assert.equal(resolved.id, 'legacy-fallback');
  }

  const unknown = resolveProfileAvatar('old-deleted-icon-v1');
  assert.equal(unknown.isFallback, true);
  assert.equal(unknown.symbol, LEGACY_FALLBACK_AVATAR.symbol);
  assert.equal(unknown.id, 'old-deleted-icon-v1');
});

test('formatProfileJoinedDate formats valid ISO dates as DD/MM/YYYY and handles invalid input', () => {
  assert.equal(formatProfileJoinedDate('2026-04-12T18:30:00.000Z'), '12/04/2026');
  assert.equal(formatProfileJoinedDate('2025-11-03'), '03/11/2025');
  assert.equal(formatProfileJoinedDate(''), 'Data não registrada');
  assert.equal(formatProfileJoinedDate(null), 'Data não registrada');
  assert.equal(formatProfileJoinedDate('not-a-date'), 'Data não registrada');
});

test('formatShortActivityDate extracts DD/MM safely', () => {
  assert.equal(formatShortActivityDate('2026-12-09T10:00:00.000Z'), '09/12');
  assert.equal(formatShortActivityDate('invalid'), '');
});

test('buildRecentProfileActivities returns empty array for fresh profile without fake events', () => {
  const result = buildRecentProfileActivities(makeEmptySlice(), 5);
  assert.deepEqual(result, []);
});

test('buildRecentProfileActivities combines and sorts only real events newest-first and respects maxItems', () => {
  const slice: Pick<TeolearnState, 'readingHistory' | 'attempts' | 'journal'> = {
    readingHistory: [
      {
        chapterId: 'jhn-4',
        reference: 'João 4',
        visitedAt: '2026-12-10T10:00:00.000Z',
      },
      {
        chapterId: 'rom-8',
        reference: 'Romanos 8',
        visitedAt: '2026-12-12T14:00:00.000Z',
      },
    ],
    attempts: [
      {
        id: 'att-1',
        questionId: 'q-1',
        category: 'Soteriologia',
        competency: 'interpretacao',
        outcome: 'correct',
        selectedIndex: 1,
        timestamp: '2026-12-13T09:15:00.000Z',
        source: 'daily',
      },
      {
        id: 'att-2',
        questionId: 'q-2',
        category: 'Pentateuco',
        competency: 'retencao',
        outcome: 'idk',
        selectedIndex: null,
        timestamp: '2026-12-11T08:00:00.000Z',
        source: 'quiz',
      },
    ],
    journal: [
      {
        id: 'j-1',
        title: 'Nota sobre adoração',
        reference: 'João 4:24',
        kind: 'Reflexão',
        content: 'Adorar em espírito e em verdade.',
        createdAt: '2026-12-14T20:00:00.000Z',
      },
      {
        id: 'j-bad',
        title: 'Sem data válida',
        kind: 'Dúvida',
        content: 'Ignorada por não ter timestamp válido.',
        createdAt: 'invalid-date',
      },
    ],
  };

  const top3 = buildRecentProfileActivities(slice, 3);
  assert.equal(top3.length, 3);
  assert.equal(top3[0].kind, 'journal');
  assert.equal(top3[0].title, 'Nota sobre adoração');
  assert.equal(top3[0].dateLabel, '14/12');
  assert.equal(top3[1].kind, 'quiz');
  assert.equal(top3[1].subtitle, 'Acerto');
  assert.equal(top3[2].kind, 'reading');
  assert.equal(top3[2].chapterId, 'rom-8');

  const all = buildRecentProfileActivities(slice, 10);
  assert.equal(all.length, 5);
  assert.equal(all[3].kind, 'quiz');
  assert.equal(all[3].subtitle, 'Marcada como Não sei');
  assert.equal(all[4].chapterId, 'jhn-4');
});

test('buildRecentProfileActivities maintains strict isolation between separate profile states', () => {
  const profileA = {
    readingHistory: [{ chapterId: 'gen-1', reference: 'Gênesis 1', visitedAt: '2026-12-01T10:00:00.000Z' }],
    attempts: [],
    journal: [],
  };
  const profileB = {
    readingHistory: [{ chapterId: 'psa-23', reference: 'Salmos 23', visitedAt: '2026-12-02T10:00:00.000Z' }],
    attempts: [],
    journal: [],
  };

  const actA = buildRecentProfileActivities(profileA, 5);
  const actB = buildRecentProfileActivities(profileB, 5);

  assert.equal(actA.length, 1);
  assert.equal(actA[0].chapterId, 'gen-1');
  assert.equal(actB.length, 1);
  assert.equal(actB[0].chapterId, 'psa-23');
});

test('normalizeProfileDisplayName collapses whitespace and enforces 60 char max', () => {
  assert.equal(normalizeProfileDisplayName('  Lucas   Almeida  '), 'Lucas Almeida');
  assert.equal(normalizeProfileDisplayName('A'.repeat(80)).length, 60);
});
