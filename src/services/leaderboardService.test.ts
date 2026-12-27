import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createLeaderboardLoader,
  LEADERBOARD_FAILURE_COOLDOWN_MS,
  LEADERBOARD_REFRESH_INTERVAL_MS,
  type LeaderboardCacheAdapter,
} from './leaderboardService.ts';
import { InMemoryLocalAppStore, type LocalLeaderboardCacheRecord } from './localAppDb.ts';
import type { RawLeaderboardEntry } from '../utils/leaderboard.ts';

function makeStoreAdapter(store = new InMemoryLocalAppStore()): LeaderboardCacheAdapter {
  return {
    load: () => store.getLeaderboardCache('global_top_100'),
    save: (record: LocalLeaderboardCacheRecord) => store.putLeaderboardCache(record),
    clear: () => store.deleteLeaderboardCache('global_top_100'),
  };
}

function sampleRows(xpBase = 1000): RawLeaderboardEntry[] {
  return [
    {
      entryId: 'lb_000000000000000000000001',
      displayName: 'Ana',
      avatarId: 'scroll-gold',
      isAnonymous: false,
      xp: xpBase + 500,
      rankBadgeLabel: 'Rank 5',
      rankTitle: 'Estudante',
      createdAtIso: '2026-01-01T00:00:00.000Z',
    },
    {
      entryId: 'lb_000000000000000000000002',
      displayName: 'Bruno',
      avatarId: 'compass-indigo',
      isAnonymous: false,
      xp: xpBase,
      rankBadgeLabel: 'Rank 6',
      rankTitle: 'Leitor',
      createdAtIso: '2026-01-02T00:00:00.000Z',
    },
  ];
}

test('strict 4-hour cache serves repeated opens with zero extra remote reads', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  let remoteCalls = 0;
  const cache = makeStoreAdapter();

  const loader = createLeaderboardLoader({
    cache,
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      return sampleRows(1000 * remoteCalls);
    },
  });

  // First load fetches from remote
  const first = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(first.source, 'firestore');
  assert.equal(remoteCalls, 1);
  assert.equal(first.entries[0].xp, 1500);
  assert.equal(first.currentUserEntry?.position, 1);

  // Immediately re-opening & returning 3h59m59s later -> 0 remote calls
  clock += LEADERBOARD_REFRESH_INTERVAL_MS - 1000;
  const second = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(second.source, 'cache_fresh');
  assert.equal(remoteCalls, 1);
  assert.equal(second.entries[0].xp, 1500);

  // Exactly 4h elapsed -> refreshes once
  clock += 1000;
  const third = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(third.source, 'firestore');
  assert.equal(remoteCalls, 2);
  assert.equal(third.entries[0].xp, 2500);
});

test('cache survives simulated app reload via persistent store (0 Firestore reads)', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  const sharedStore = new InMemoryLocalAppStore();
  let remoteCalls = 0;

  const firstSession = createLeaderboardLoader({
    cache: makeStoreAdapter(sharedStore),
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      return sampleRows(500);
    },
  });
  await firstSession.load();
  assert.equal(remoteCalls, 1);

  // Simulate full browser reload with brand-new loader instance 30 minutes later
  clock += 30 * 60 * 1000;
  const reloadedSession = createLeaderboardLoader({
    cache: makeStoreAdapter(sharedStore),
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      return sampleRows(9999);
    },
  });
  const res = await reloadedSession.load();
  assert.equal(res.source, 'cache_fresh');
  assert.equal(remoteCalls, 1);
  assert.equal(res.entries[0].xp, 1000);
});

test('in-flight deduplication collapses concurrent calls into a single remote query', async () => {
  let remoteCalls = 0;
  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 25));
      return sampleRows(700);
    },
  });

  const results = await Promise.all([
    loader.load(),
    loader.load(),
    loader.load(),
    loader.load(),
    loader.load(),
  ]);

  assert.equal(remoteCalls, 1);
  for (const r of results) {
    assert.equal(r.entries.length, 2);
    assert.equal(r.entries[0].displayName, 'Ana');
  }
});

test('failure preserves last valid cache, marks stale, and enforces cooldown without retry storms', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  let remoteCalls = 0;
  let shouldFail = false;

  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      if (shouldFail) throw new Error('network error');
      return sampleRows(800);
    },
  });

  await loader.load();
  assert.equal(remoteCalls, 1);

  // Advance past 4h and trigger failure
  clock += LEADERBOARD_REFRESH_INTERVAL_MS + 1000;
  shouldFail = true;
  const failed = await loader.load();
  assert.equal(remoteCalls, 2);
  assert.equal(failed.source, 'cache_stale_error');
  assert.equal(failed.isStale, true);
  assert.equal(failed.entries.length, 2);
  assert.ok(failed.errorMessage);

  // Immediate subsequent open stays in cooldown -> NO repeated retry loop
  clock += 60_000;
  const cooled = await loader.load();
  assert.equal(remoteCalls, 2);
  assert.equal(cooled.source, 'cache_cooldown');
  assert.equal(cooled.entries.length, 2);

  // After cooldown expires, succeeds cleanly again
  clock += LEADERBOARD_FAILURE_COOLDOWN_MS;
  shouldFail = false;
  const recovered = await loader.load();
  assert.equal(remoteCalls, 3);
  assert.equal(recovered.source, 'firestore');
  assert.equal(recovered.isStale, false);
});

test('getCachedOnly never triggers remote reads', async () => {
  let remoteCalls = 0;
  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      return sampleRows(100);
    },
  });
  const empty = await loader.getCachedOnly('lb_000000000000000000000001');
  assert.equal(empty, null);
  assert.equal(remoteCalls, 0);
});

test('offline load without cache returns empty_error without remote call', async () => {
  let remoteCalls = 0;
  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    fetchRemoteTop100: async () => {
      remoteCalls += 1;
      return sampleRows(100);
    },
  });
  const res = await loader.load({ isOnline: false });
  assert.equal(res.source, 'empty_error');
  assert.equal(res.entries.length, 0);
  assert.equal(res.isStale, true);
  assert.equal(remoteCalls, 0);
});
