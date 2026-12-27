import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANONYMOUS_AVATAR_ID,
  ANONYMOUS_DISPLAY_NAME,
  buildTop100Leaderboard,
  computeLeaderboardSyncFingerprint,
  extractPublicStatsFromState,
  formatAccountAge,
  getRankingMedalForPosition,
  getRankingTier,
  groupEntriesByTier,
  makeLeaderboardEntryId,
  projectPublicProfile,
  resolveBestMedalHistory,
  shouldShowCurrentMedalOnProfile,
  type RawLeaderboardEntry,
} from './leaderboard.ts';
import {
  formatCreationAgeLabel,
  resolveProfileCreationDateLabel,
} from './profileIdentity.ts';
import { computeAccumulatedStudyDays } from './profileStats.ts';

function makeRaw(overrides: Partial<RawLeaderboardEntry> & { entryId: string }): RawLeaderboardEntry {
  return {
    displayName: 'Estudante',
    avatarId: 'scroll-gold',
    isAnonymous: false,
    xp: 100,
    rankBadgeLabel: 'Rank 7',
    rankTitle: 'Leitor Dedicado',
    createdAtIso: '2026-01-10T12:00:00.000Z',
    ...overrides,
  };
}

test('makeLeaderboardEntryId produces deterministic opaque non-PII IDs matching rule regex', () => {
  const id1 = makeLeaderboardEntryId('uid_abc_123', 'slot_1');
  const id2 = makeLeaderboardEntryId('uid_abc_123', 'slot_1');
  const id3 = makeLeaderboardEntryId('uid_abc_123', 'slot_2');
  assert.equal(id1, id2);
  assert.notEqual(id1, id3);
  assert.match(id1, /^lb_[a-f0-9]{24}$/);
  assert.equal(id1.includes('uid_abc_123'), false);
  assert.equal(id1.includes('slot_1'), false);
});

test('getRankingTier maps every boundary strictly (1..3, 4..9, 10..19, 20..49, 50..100)', () => {
  assert.equal(getRankingTier(1), 'top_3');
  assert.equal(getRankingTier(3), 'top_3');
  assert.equal(getRankingTier(4), 'top_9');
  assert.equal(getRankingTier(9), 'top_9');
  assert.equal(getRankingTier(10), 'top_20');
  assert.equal(getRankingTier(19), 'top_20');
  assert.equal(getRankingTier(20), 'top_50');
  assert.equal(getRankingTier(49), 'top_50');
  assert.equal(getRankingTier(50), 'top_100');
  assert.equal(getRankingTier(100), 'top_100');
  assert.equal(getRankingTier(0), null);
  assert.equal(getRankingTier(101), null);
  assert.equal(getRankingTier(null), null);
});

test('getRankingMedalForPosition awards distinct medals for 1..9, Top 10, Top 20, Top 50, Top 100', () => {
  assert.equal(getRankingMedalForPosition(1)?.id, 'pos_1');
  assert.equal(getRankingMedalForPosition(2)?.id, 'pos_2');
  assert.equal(getRankingMedalForPosition(3)?.id, 'pos_3');
  assert.equal(getRankingMedalForPosition(4)?.id, 'pos_4');
  assert.equal(getRankingMedalForPosition(9)?.id, 'pos_9');
  assert.equal(getRankingMedalForPosition(10)?.id, 'top_10');
  assert.equal(getRankingMedalForPosition(11)?.id, 'top_20');
  assert.equal(getRankingMedalForPosition(19)?.id, 'top_20');
  assert.equal(getRankingMedalForPosition(20)?.id, 'top_50');
  assert.equal(getRankingMedalForPosition(49)?.id, 'top_50');
  assert.equal(getRankingMedalForPosition(50)?.id, 'top_100');
  assert.equal(getRankingMedalForPosition(100)?.id, 'top_100');
  assert.equal(getRankingMedalForPosition(101), null);
});

test('buildTop100Leaderboard sorts XP desc, breaks ties deterministically, and caps at 100', () => {
  const tiedOlder = makeRaw({
    entryId: 'lb_000000000000000000000002',
    displayName: 'Mais antigo',
    xp: 5000,
    createdAtIso: '2025-05-01T00:00:00.000Z',
  });
  const tiedNewer = makeRaw({
    entryId: 'lb_000000000000000000000001',
    displayName: 'Mais novo',
    xp: 5000,
    createdAtIso: '2026-02-01T00:00:00.000Z',
  });
  const sameTimeA = makeRaw({
    entryId: 'lb_00000000000000000000000a',
    displayName: 'Empate A',
    xp: 5000,
    createdAtIso: '2025-05-01T00:00:00.000Z',
  });
  const leader = makeRaw({
    entryId: 'lb_0000000000000000000000ff',
    displayName: 'Líder',
    xp: 9000,
    createdAtIso: '2026-03-01T00:00:00.000Z',
  });

  const extra = Array.from({ length: 120 }, (_, i) =>
    makeRaw({
      entryId: `lb_${String(i + 100).padStart(24, '0')}`,
      displayName: `Perfil ${i}`,
      xp: i,
    }),
  );

  const top = buildTop100Leaderboard([tiedNewer, sameTimeA, tiedOlder, leader, ...extra], {
    viewerEntryId: tiedOlder.entryId,
  });

  assert.equal(top.length, 100);
  assert.equal(top[0].displayName, 'Líder');
  assert.equal(top[0].position, 1);
  assert.equal(top[1].displayName, 'Mais antigo');
  assert.equal(top[1].position, 2);
  assert.equal(top[1].isCurrentUser, true);
  assert.equal(top[2].displayName, 'Empate A');
  assert.equal(top[2].position, 3);
  assert.equal(top[3].displayName, 'Mais novo');
  assert.equal(top[3].position, 4);

  // Ensure strictly unique sequential positions 1..100
  const positions = new Set(top.map((e) => e.position));
  assert.equal(positions.size, 100);
});

test('projectPublicProfile enforces anonymous mode and strips internal keys / PII', () => {
  const raw = {
    ...makeRaw({
      entryId: 'lb_abcdefabcdefabcdefabcdef',
      displayName: 'Nome Privado Real',
      avatarId: 'crown-navy',
      isAnonymous: true,
      xp: 3200,
    }),
    ownerUid: 'secret-uid-123',
    email: 'secret@example.com',
  } as RawLeaderboardEntry;

  const projected = projectPublicProfile(raw, 5, { nowMs: Date.parse('2026-12-26T12:00:00.000Z') });
  assert.equal(projected.displayName, ANONYMOUS_DISPLAY_NAME);
  assert.equal(projected.avatar.id, ANONYMOUS_AVATAR_ID);
  assert.equal(projected.isAnonymous, true);
  assert.equal('ownerUid' in projected, false);
  assert.equal('email' in projected, false);
  assert.equal('entryId' in projected, false);
  assert.equal(projected.currentMedal.id, 'pos_5');
});

test('resolveBestMedalHistory never downgrades best position and handles >100 cleanly', () => {
  assert.deepEqual(resolveBestMedalHistory(undefined, undefined, 12), {
    bestRankingPosition: 12,
    bestRankingMedalId: 'top_20',
  });
  // Worse current rank does NOT overwrite historical best
  assert.deepEqual(resolveBestMedalHistory(12, 'top_20', 40), {
    bestRankingPosition: 12,
    bestRankingMedalId: 'top_20',
  });
  // Outside Top 100 preserves historical best
  assert.deepEqual(resolveBestMedalHistory(12, 'top_20', null), {
    bestRankingPosition: 12,
    bestRankingMedalId: 'top_20',
  });
  // Improved rank updates historical best
  assert.deepEqual(resolveBestMedalHistory(12, 'top_20', 2), {
    bestRankingPosition: 2,
    bestRankingMedalId: 'pos_2',
  });
});

test('shouldShowCurrentMedalOnProfile respects hide toggle and Top 100 cutoff', () => {
  assert.equal(shouldShowCurrentMedalOnProfile({ currentPosition: 10 }), true);
  assert.equal(shouldShowCurrentMedalOnProfile({ currentPosition: 100 }), true);
  assert.equal(shouldShowCurrentMedalOnProfile({ currentPosition: 101 }), false);
  assert.equal(shouldShowCurrentMedalOnProfile({ currentPosition: null }), false);
  assert.equal(
    shouldShowCurrentMedalOnProfile({ hideRankingBadgeOnProfile: true, currentPosition: 1 }),
    false,
  );
});

test('groupEntriesByTier groups entries into expected visual tiers in order', () => {
  const raw = [1, 5, 15, 30, 80].map((xp, idx) =>
    makeRaw({ entryId: `lb_${String(idx).padStart(24, '0')}`, xp: 10000 - xp * 100 }),
  );
  const top = buildTop100Leaderboard(raw);
  const grouped = groupEntriesByTier(top);
  assert.equal(grouped[0].meta.id, 'top_3');
  assert.equal(grouped[0].entries.length, 3);
  assert.equal(grouped[1].meta.id, 'top_9');
  assert.equal(grouped[1].entries.length, 2);
});

test('computeLeaderboardSyncFingerprint detects privacy/XP changes and ignores real name when anonymous', () => {
  const base = {
    displayName: 'Maria',
    avatarId: 'olive-emerald',
    visibility: 'anonymous' as const,
    xp: 400,
    rankBadgeLabel: 'Rank 7',
    rankTitle: 'Leitor',
    readChapters: 5,
    completedLessons: 2,
    achievements: 3,
    streakDays: 4,
    studyDays: 6,
  };
  const fpA = computeLeaderboardSyncFingerprint(base);
  const fpB = computeLeaderboardSyncFingerprint({ ...base, displayName: 'Outro Nome' });
  const fpC = computeLeaderboardSyncFingerprint({ ...base, visibility: 'visible' });
  const fpD = computeLeaderboardSyncFingerprint({ ...base, xp: 450 });
  assert.equal(fpA, fpB);
  assert.notEqual(fpA, fpC);
  assert.notEqual(fpA, fpD);
});

test('formatAccountAge formats readable Portuguese durations using civil calendar days', () => {
  const now = Date.parse('2026-12-26T12:00:00.000Z');
  assert.equal(formatAccountAge('2026-12-26T08:00:00.000Z', now, null, 'UTC'), 'Criado hoje');
  assert.equal(formatAccountAge('2026-12-25T10:00:00.000Z', now, null, 'UTC'), 'há 1 dia');
  assert.equal(formatAccountAge('2026-12-10T10:00:00.000Z', now, null, 'UTC'), 'há 16 dias');
  assert.equal(formatAccountAge('2026-09-20T10:00:00.000Z', now, null, 'UTC'), 'há 3 meses');
  assert.equal(formatAccountAge('2025-10-01T10:00:00.000Z', now, null, 'UTC'), 'há 1 ano');

  // Yesterday at 23:30 (-03:00) viewed today at 17:18 (-03:00) is < 24h elapsed, MUST still count 1 civil day!
  const nowLocal = Date.parse('2026-12-26T20:18:00.000Z'); // 17:18 BRT
  assert.equal(
    formatAccountAge('2026-12-26T02:30:00.000Z', nowLocal, '2026-12-25', 'America/Sao_Paulo'),
    'há 1 dia',
  );
});

test('projectPublicProfile aligns creation date and civil day count with Profile when createdLocalDate is present', () => {
  // Created on 26/12 at 21:07 BRT -> UTC rolled into 27/12
  const raw = makeRaw({
    entryId: 'lb_111111111111111111111111',
    createdAtIso: '2026-12-27T00:07:00.000Z',
    createdLocalDate: '2026-12-26',
  });
  const profileViewDate = resolveProfileCreationDateLabel({
    joinedAt: raw.createdAtIso,
    createdLocalDate: raw.createdLocalDate,
  });
  const profileViewAge = formatCreationAgeLabel(
    { joinedAt: raw.createdAtIso, createdLocalDate: raw.createdLocalDate },
    Date.parse('2026-12-27T15:00:00.000Z'),
  );

  const projected = projectPublicProfile(raw, 1, {
    nowMs: Date.parse('2026-12-27T15:00:00.000Z'),
  });
  assert.equal(projected.joinedDateLabel, '26/12/2026');
  assert.equal(projected.joinedDateLabel, profileViewDate);
  assert.equal(projected.accountAgeLabel, profileViewAge);
});

test('extractPublicStatsFromState uses exact same studyDays count as Profile computeAccumulatedStudyDays', () => {
  const partialState = {
    xp: 120,
    streakDays: 3,
    lastActiveDate: '2026-12-26',
    activeStudyDates: ['2026-12-24', '2026-12-25'],
    proverbsCompletedDates: ['2026-12-26'],
    readChapterIds: ['jhn-1'],
    completedUnitIds: ['u1'],
    unlockedAchievementIds: ['a1'],
  };
  const publicStats = extractPublicStatsFromState(partialState);
  assert.equal(publicStats.studyDays, computeAccumulatedStudyDays(partialState));
  assert.equal(publicStats.studyDays, 3);
  assert.equal(publicStats.streakDays, 3);
});

test('computeLeaderboardSyncFingerprint triggers resync when createdAtIso or createdLocalDate aligns', () => {
  const base = {
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    visibility: 'visible' as const,
    xp: 200,
    rankBadgeLabel: 'Rank 7',
    rankTitle: 'Leitor',
    createdAtIso: '2026-12-27T00:07:00.000Z',
    createdLocalDate: undefined as string | undefined,
    readChapters: 2,
    completedLessons: 1,
    achievements: 1,
    streakDays: 2,
    studyDays: 2,
  };
  const fpOld = computeLeaderboardSyncFingerprint(base);
  const fpAligned = computeLeaderboardSyncFingerprint({
    ...base,
    createdLocalDate: '2026-12-26',
  });
  assert.notEqual(fpOld, fpAligned);
});

