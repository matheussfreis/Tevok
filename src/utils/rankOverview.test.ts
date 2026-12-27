import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState } from '../engine/storage.ts';
import type { LeaderboardLoadResult } from '../services/leaderboardService.ts';
import { buildTop100Leaderboard, type RawLeaderboardEntry } from './leaderboard.ts';
import {
  buildRankingMedalsGuide,
  buildRankOverviewSummary,
  createInitialRankDisclosureState,
  toggleRankDisclosureSection,
} from './rankOverview.ts';

function makeRawEntry(index: number, xp: number, isViewer = false): RawLeaderboardEntry {
  return {
    entryId: isViewer
      ? 'lb_aaaaaaaaaaaaaaaaaaaaaaaa'
      : `lb_${String(index).padStart(24, '0')}`,
    displayName: isViewer ? 'Ana Estudante' : `Perfil ${index}`,
    avatarId: 'scroll-gold',
    isAnonymous: false,
    xp,
    rankBadgeLabel: 'Rank 6',
    rankTitle: 'Estudante Fiel',
    createdAtIso: '2026-01-15T12:00:00.000Z',
  };
}

function makeLeaderboardResult(
  entriesRaw: RawLeaderboardEntry[],
  viewerId: string,
): LeaderboardLoadResult {
  const entries = buildTop100Leaderboard(entriesRaw, { viewerEntryId: viewerId });
  return {
    entries,
    currentUserEntry: entries.find((e) => e.isCurrentUser) ?? null,
    fetchedAtMs: 1700000000000,
    nextRefreshAtMs: null,
    source: 'cache_fresh',
    isStale: false,
    queuedReadPending: false,
    pendingWritesCount: 0,
    errorMessage: null,
  };
}

test('createInitialRankDisclosureState hides all 5 secondary panels by default', () => {
  const initial = createInitialRankDisclosureState();
  assert.deepEqual(initial, {
    requirements: false,
    stats: false,
    history: false,
    medals: false,
    allRanks: false,
  });
});

test('toggleRankDisclosureSection toggles a single complementary section independently', () => {
  const initial = createInitialRankDisclosureState();
  const withStats = toggleRankDisclosureSection(initial, 'stats');
  assert.equal(withStats.stats, true);
  assert.equal(withStats.requirements, false);
  assert.equal(withStats.history, false);
  assert.equal(withStats.medals, false);
  assert.equal(withStats.allRanks, false);

  const collapsedAgain = toggleRankDisclosureSection(withStats, 'stats');
  assert.equal(collapsedAgain.stats, false);
});

test('buildRankOverviewSummary surfaces live Top 100 position, current medal, and XP progress', () => {
  const base = createInitialState();
  const state = {
    ...base,
    xp: 640,
    unlockedAchievementIds: ['ach-1', 'ach-2'],
    profile: {
      ...base.profile,
      bestRankingPosition: 2,
    },
  };

  const rawEntries = [
    makeRawEntry(1, 2000),
    makeRawEntry(2, 1200),
    makeRawEntry(3, 640, true),
    makeRawEntry(4, 300),
  ];
  const lb = makeLeaderboardResult(rawEntries, 'lb_aaaaaaaaaaaaaaaaaaaaaaaa');

  const summary = buildRankOverviewSummary(state, lb);
  assert.equal(summary.isInTop100, true);
  assert.equal(summary.currentPosition, 3);
  assert.equal(summary.positionHeadline, '3º lugar');
  assert.equal(summary.currentTier, 'top_3');
  assert.equal(summary.currentRankingMedal?.id, 'pos_3');
  assert.equal(summary.historicalBestPosition, 2);
  assert.equal(summary.historicalBestMedal?.id, 'pos_2');
  assert.equal(summary.xp, 640);
  assert.equal(summary.unlockedAchievementsCount, 2);
  assert.ok(summary.xpRemainingToNext > 0);
});

test('buildRankOverviewSummary strictly reports Fora do Top 100 without leaking historical medal as current', () => {
  const base = createInitialState();
  const state = {
    ...base,
    xp: 45,
    profile: {
      ...base.profile,
      bestRankingPosition: 5, // Historical best was 5th, but current XP dropped out of Top 100
      rankingVisibility: 'anonymous' as const,
    },
  };

  const rawEntries = Array.from({ length: 100 }, (_, i) => makeRawEntry(i + 1, 5000 - i * 10));
  const lb = makeLeaderboardResult(rawEntries, 'lb_aaaaaaaaaaaaaaaaaaaaaaaa');

  const summary = buildRankOverviewSummary(state, lb);
  assert.equal(summary.isInTop100, false);
  assert.equal(summary.currentPosition, null);
  assert.equal(summary.positionHeadline, 'Fora do Top 100');
  assert.equal(summary.currentRankingMedal, null);
  // Historical record remains intact for complementary history disclosure only
  assert.equal(summary.historicalBestPosition, 5);
  assert.equal(summary.historicalBestMedal?.id, 'pos_5');
  assert.equal(summary.isAnonymousInRanking, true);
});

test('buildRankingMedalsGuide documents all ranking tiers accurately', () => {
  const guide = buildRankingMedalsGuide();
  assert.equal(guide.length, 5);
  assert.equal(guide[0].rangeLabel, '1º ao 3º');
  assert.equal(guide[1].rangeLabel, '4º ao 9º');
  assert.equal(guide[2].rangeLabel, '10º ao 19º');
  assert.equal(guide[3].rangeLabel, '20º ao 49º');
  assert.equal(guide[4].rangeLabel, '50º ao 100º');
});
