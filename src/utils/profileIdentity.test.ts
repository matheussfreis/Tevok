import test from 'node:test';
import assert from 'node:assert/strict';
import { hydrateState } from '../engine/storage';
import {
  PROFILE_AVATAR_CATALOG,
  LEGACY_FALLBACK_AVATAR,
  resolveProfileAvatar,
  formatProfileJoinedDate,
  formatShortActivityDate,
  buildRecentProfileActivities,
  normalizeProfileDisplayName,
  createProfileCreationTimestamps,
  resolveProfileCreationDateLabel,
  validateBirthDate,
  computeAgeFromBirthDate,
} from './profileIdentity';
import { projectPublicProfile } from './leaderboard';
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
  assert.equal(
    formatProfileJoinedDate('2026-04-12T18:30:00.000Z', 'America/Sao_Paulo'),
    '12/04/2026',
  );
  assert.equal(formatProfileJoinedDate('2025-11-03', 'America/Sao_Paulo'), '03/11/2025');
  assert.equal(formatProfileJoinedDate(''), 'Data não registrada');
  assert.equal(formatProfileJoinedDate(null), 'Data não registrada');
  assert.equal(formatProfileJoinedDate('not-a-date'), 'Data não registrada');
});

test('Cenário 1 & 2: criação de perfil no Brasil antes e próximo à virada da meia-noite preserva o dia civil local (26/12)', () => {
  // 26/12/2026 21:07 BRT (America/Sao_Paulo, UTC-3) = 27/12/2026 00:07 UTC
  const beforeMidnightBrt = new Date('2026-12-27T00:07:00.000Z');
  const ts2107 = createProfileCreationTimestamps(beforeMidnightBrt, 'America/Sao_Paulo');
  assert.equal(ts2107.createdLocalDate, '2026-12-26');
  assert.equal(ts2107.joinedAt, '2026-12-27T00:07:00.000Z');
  assert.equal(
    formatProfileJoinedDate(ts2107.joinedAt, 'America/Sao_Paulo'),
    '26/12/2026',
  );

  // 26/12/2026 23:59 BRT = 27/12/2026 02:59 UTC (ainda dia 26 no Brasil!)
  const at2359Brt = new Date('2026-12-27T02:59:00.000Z');
  const ts2359 = createProfileCreationTimestamps(at2359Brt, 'America/Sao_Paulo');
  assert.equal(ts2359.createdLocalDate, '2026-12-26');

  // 27/12/2026 00:00 BRT = 27/12/2026 03:00 UTC (vira dia 27 somente após meia-noite local)
  const at0000Brt = new Date('2026-12-27T03:00:00.000Z');
  const ts0000 = createProfileCreationTimestamps(at0000Brt, 'America/Sao_Paulo');
  assert.equal(ts0000.createdLocalDate, '2026-12-27');
});

test('Cenário 3 & 4: recarregamento preserva createdLocalDate e datas de perfis antigos sem sobrescrever', () => {
  // Perfil antigo criado em janeiro de 2026 sem createdLocalDate gravado
  const hydratedLegacy = hydrateState({
    profile: {
      name: 'Perfil Antigo',
      age: 30,
      experience: 'Leitor ocasional',
      selfKnowledge: 'baixo',
      readingDuration: 'menos_6m',
      strongerTestament: 'equilibrado',
      masteryFocus: ['evangelhos'],
      activeTrackId: 'track-evangelhos',
      algorithmRankTitle: 'Rank 8',
      algorithmRankReason: 'Teste',
      goal: 'Estudar',
      dailyMinutes: 15,
      category: 'Novo Convertido',
      preferredDepth: 'Essencial',
      joinedAt: '2026-01-16T01:10:00.000Z', // 15/01/2026 22:10 BRT!
      onboardingComplete: true,
      diagnosticComplete: false,
    },
  });
  assert.equal(hydratedLegacy.profile.joinedAt, '2026-01-16T01:10:00.000Z');
  assert.equal(hydratedLegacy.profile.createdLocalDate, undefined);
  assert.equal(
    resolveProfileCreationDateLabel(hydratedLegacy.profile, 'America/Sao_Paulo'),
    '15/01/2026',
  );

  // Perfil novo com createdLocalDate preservado após recarregar
  const hydratedNew = hydrateState({
    profile: {
      ...hydratedLegacy.profile,
      joinedAt: '2026-12-27T01:30:00.000Z',
      createdLocalDate: '2026-12-26',
      birthDate: '1998-07-15',
    },
  });
  assert.equal(hydratedNew.profile.createdLocalDate, '2026-12-26');
  assert.equal(hydratedNew.profile.birthDate, '1998-07-15');
  assert.equal(
    resolveProfileCreationDateLabel(hydratedNew.profile, 'America/Sao_Paulo'),
    '26/12/2026',
  );
});

test('Cenário 7: cálculo automático da idade trata corretamente antes e depois do aniversário e bissexto', () => {
  // Nascimento em 15/08/1995
  // Dia 14/08/2026 -> ainda tem 30 anos
  assert.equal(
    computeAgeFromBirthDate('1995-08-15', new Date('2026-08-14T15:00:00.000Z'), 'America/Sao_Paulo'),
    30,
  );
  // Dia 15/08/2026 -> completa 31 anos
  assert.equal(
    computeAgeFromBirthDate('1995-08-15', new Date('2026-08-15T15:00:00.000Z'), 'America/Sao_Paulo'),
    31,
  );
  // Mesma data de nascimento, dia anterior em UTC+3 mas ainda 14/08 no Brasil (21:00 BRT de 14/08 = 00:00 UTC 15/08)
  assert.equal(
    computeAgeFromBirthDate('1995-08-15', new Date('2026-08-15T01:00:00.000Z'), 'America/Sao_Paulo'),
    30,
  );
  // Ano bissexto 29/02/2000
  assert.equal(
    computeAgeFromBirthDate('2000-02-29', new Date('2026-02-28T15:00:00.000Z'), 'America/Sao_Paulo'),
    25,
  );
  assert.equal(
    computeAgeFromBirthDate('2000-02-29', new Date('2026-03-01T15:00:00.000Z'), 'America/Sao_Paulo'),
    26,
  );
});

test('Cenário 8: rejeição de datas futuras ou impossíveis no calendário', () => {
  const refNow = new Date('2026-12-26T15:00:00.000Z');
  assert.equal(validateBirthDate('2026-12-27', refNow, 'America/Sao_Paulo').ok, false);
  assert.equal(validateBirthDate('2030-01-01', refNow, 'America/Sao_Paulo').ok, false);
  assert.equal(validateBirthDate('2000-02-30', refNow, 'America/Sao_Paulo').ok, false);
  assert.equal(validateBirthDate('2023-02-29', refNow, 'America/Sao_Paulo').ok, false); // não bissexto
  assert.equal(validateBirthDate('1999-13-10', refNow, 'America/Sao_Paulo').ok, false);
  assert.equal(validateBirthDate('1880-05-01', refNow, 'America/Sao_Paulo').ok, false);
  assert.equal(validateBirthDate('invalid', refNow, 'America/Sao_Paulo').ok, false);

  const valid = validateBirthDate('1998-05-20', refNow, 'America/Sao_Paulo');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.age, 28);
  }
});

test('Cenário 9: cards públicos do ranking nunca expõem birthDate ou idade privada', () => {
  const projected = projectPublicProfile(
    {
      entryId: 'lb_000000000000000000000001',
      displayName: 'Lucas',
      avatarId: 'scroll-gold',
      isAnonymous: false,
      xp: 1200,
      rankBadgeLabel: 'Rank 6',
      rankTitle: 'Estudante',
      createdAtIso: '2026-12-27T00:07:00.000Z',
    },
    1,
  );
  assert.equal('birthDate' in projected, false);
  assert.equal('age' in projected, false);
});

test('formatShortActivityDate extracts DD/MM safely', () => {
  assert.equal(formatShortActivityDate('2026-12-09T10:00:00.000Z', 'America/Sao_Paulo'), '09/12');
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

