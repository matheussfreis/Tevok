import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState } from '../engine/storage.ts';
import {
  createLeaderboardLoader,
  LEADERBOARD_FAILURE_COOLDOWN_MS,
  type LeaderboardCacheAdapter,
} from './leaderboardService.ts';
import {
  InMemoryLocalAppStore,
  type LocalLeaderboardCacheRecord,
  type QueuedLeaderboardWritePayload,
} from './localAppDb.ts';
import { makeLeaderboardEntryId, type RawLeaderboardEntry } from '../utils/leaderboard.ts';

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

test('load() NEVER triggers standalone Firestore reads even after >4h and keeps request queued until next DB operation', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  let remoteReads = 0;
  const cache = makeStoreAdapter();

  const loader = createLeaderboardLoader({
    cache,
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteReads += 1;
      return sampleRows(1000 * remoteReads);
    },
  });

  // Opening Rank with empty cache queues the read without hitting Firestore
  const firstOpen = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(remoteReads, 0);
  assert.equal(firstOpen.source, 'cache_queued');
  assert.equal(firstOpen.queuedReadPending, true);
  assert.equal(firstOpen.nextRefreshAtMs, null);
  assert.equal(firstOpen.entries.length, 0);

  // Even after 12 hours, repeated Rank opens do 0 standalone reads
  clock += 12 * 60 * 60 * 1000;
  const secondOpen = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(remoteReads, 0);
  assert.equal(secondOpen.queuedReadPending, true);

  // Next real database read/write drains the queued leaderboard read ONCE
  const flush1 = await loader.flushQueued({ trigger: 'read' });
  assert.equal(flush1.didRead, true);
  assert.equal(flush1.pendingRead, false);
  assert.equal(remoteReads, 1);

  // Subsequent DB operations do ZERO leaderboard reads while queue is empty
  clock += 24 * 60 * 60 * 1000;
  const flush2 = await loader.flushQueued({ trigger: 'write' });
  assert.equal(flush2.didRead, false);
  assert.equal(remoteReads, 1);

  // Opening Rank again serves cached snapshot with 0 reads and queues the next refresh
  const thirdOpen = await loader.load({ viewerEntryId: 'lb_000000000000000000000001' });
  assert.equal(remoteReads, 1);
  assert.equal(thirdOpen.entries[0].xp, 1500);
  assert.equal(thirdOpen.queuedReadPending, true);
  assert.equal(thirdOpen.source, 'cache_queued');

  // Next DB write drains that queued refresh once
  const flush3 = await loader.flushQueued({ trigger: 'write' });
  assert.equal(flush3.didRead, true);
  assert.equal(remoteReads, 2);
  const afterFlush = await loader.getCachedOnly('lb_000000000000000000000001');
  assert.equal(afterFlush?.entries[0].xp, 2500);
  assert.equal(afterFlush?.queuedReadPending, false);
});

test('queueWrite() coalesces writes in persistent storage without standalone Firestore writes and drains on next DB op', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  const sharedStore = new InMemoryLocalAppStore();
  const remoteWrites: Array<{ entryId: string; payload: QueuedLeaderboardWritePayload }> = [];

  const sessionA = createLeaderboardLoader({
    cache: makeStoreAdapter(sharedStore),
    now: () => clock,
    fetchRemoteTop100: async () => sampleRows(500),
    writeRemoteEntry: async (entryId, payload) => {
      remoteWrites.push({ entryId, payload });
    },
  });

  const baseState = createInitialState();
  const state1 = {
    ...baseState,
    xp: 120,
    profile: { ...baseState.profile, name: 'Ana', joinedAt: '2026-12-20T12:00:00.000Z', createdLocalDate: '2026-12-20' },
  };
  const state2 = { ...state1, xp: 350 };

  const q1 = await sessionA.queueWrite({
    uid: 'user-1',
    slot: 'slot_1',
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    state: state1,
  });
  const q2 = await sessionA.queueWrite({
    uid: 'user-1',
    slot: 'slot_1',
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    state: state2,
  });
  // Duplicate state is skipped
  const q3 = await sessionA.queueWrite({
    uid: 'user-1',
    slot: 'slot_1',
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    state: state2,
  });

  assert.equal(q1, true);
  assert.equal(q2, true);
  assert.equal(q3, false);
  // Zero remote writes happened during queueing
  assert.equal(remoteWrites.length, 0);

  // Simulate full browser reload with a fresh loader instance
  clock += 60_000;
  const sessionB = createLeaderboardLoader({
    cache: makeStoreAdapter(sharedStore),
    now: () => clock,
    fetchRemoteTop100: async () => sampleRows(500),
    writeRemoteEntry: async (entryId, payload) => {
      remoteWrites.push({ entryId, payload });
    },
  });

  // Wrong uid does NOT drain user-1's queued write
  const wrongUidFlush = await sessionB.flushQueued({ uid: 'user-2', trigger: 'read' });
  assert.equal(wrongUidFlush.didWriteCount, 0);
  assert.equal(wrongUidFlush.remainingWritesCount, 1);

  // Next DB read or write for user-1 drains the coalesced write once with final XP (350)
  const realFlush = await sessionB.flushQueued({ uid: 'user-1', trigger: 'write' });
  assert.equal(realFlush.didWriteCount, 1);
  assert.equal(realFlush.remainingWritesCount, 0);
  assert.equal(remoteWrites.length, 1);
  assert.equal(remoteWrites[0].entryId, makeLeaderboardEntryId('user-1', 'slot_1'));
  assert.equal(remoteWrites[0].payload.xp, 350);

  // Subsequent flush is a no-op (0 remote writes)
  const idleFlush = await sessionB.flushQueued({ uid: 'user-1', trigger: 'read' });
  assert.equal(idleFlush.didWriteCount, 0);
  assert.equal(remoteWrites.length, 1);
});

test('offline or transient error keeps writes and read queued and enforces failure cooldown', async () => {
  let clock = Date.parse('2026-12-26T10:00:00.000Z');
  let remoteReads = 0;
  let shouldFailRead = true;
  let shouldFailWrite = true;
  const cache = makeStoreAdapter();

  const loader = createLeaderboardLoader({
    cache,
    now: () => clock,
    fetchRemoteTop100: async () => {
      remoteReads += 1;
      if (shouldFailRead) throw new Error('network error');
      return sampleRows(800);
    },
    writeRemoteEntry: async () => {
      if (shouldFailWrite) throw new Error('write error');
    },
  });

  const baseState = createInitialState();
  await loader.queueWrite({
    uid: 'user-1',
    slot: 'slot_1',
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    state: { ...baseState, xp: 50 },
  });
  await loader.load();

  // Offline flush does zero remote work and keeps queue intact
  const offlineRes = await loader.flushQueued({ uid: 'user-1', isOnline: false, trigger: 'write' });
  assert.equal(offlineRes.didRead, false);
  assert.equal(offlineRes.didWriteCount, 0);
  assert.equal(offlineRes.pendingRead, true);
  assert.equal(offlineRes.remainingWritesCount, 1);
  assert.equal(remoteReads, 0);

  // Failing flush preserves both queued write and queued read
  const failedRes = await loader.flushQueued({ uid: 'user-1', isOnline: true, trigger: 'write' });
  assert.equal(failedRes.didRead, false);
  assert.equal(failedRes.didWriteCount, 0);
  assert.equal(failedRes.pendingRead, true);
  assert.equal(failedRes.remainingWritesCount, 1);
  assert.equal(remoteReads, 1);

  // Immediate subsequent DB op respects read cooldown (no read retry storm)
  clock += 60_000;
  shouldFailRead = false;
  shouldFailWrite = false;
  const cooldownRes = await loader.flushQueued({ uid: 'user-1', isOnline: true, trigger: 'read' });
  assert.equal(cooldownRes.didWriteCount, 1);
  assert.equal(cooldownRes.remainingWritesCount, 0);
  assert.equal(cooldownRes.didRead, false);
  assert.equal(cooldownRes.pendingRead, true);
  assert.equal(remoteReads, 1);

  // After cooldown expires, next DB op drains the queued read cleanly
  clock += LEADERBOARD_FAILURE_COOLDOWN_MS;
  const recoveredRes = await loader.flushQueued({ uid: 'user-1', isOnline: true, trigger: 'read' });
  assert.equal(recoveredRes.didRead, true);
  assert.equal(recoveredRes.pendingRead, false);
  assert.equal(remoteReads, 2);
});

test('in-flight flushQueued deduplicates concurrent DB read/write triggers into a single remote cycle', async () => {
  let remoteReads = 0;
  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    fetchRemoteTop100: async () => {
      remoteReads += 1;
      await new Promise((resolve) => setTimeout(resolve, 20));
      return sampleRows(700);
    },
  });

  await loader.queueRead();
  await Promise.all([
    loader.flushQueued({ trigger: 'read' }),
    loader.flushQueued({ trigger: 'write' }),
    loader.flushQueued({ trigger: 'read' }),
  ]);

  assert.equal(remoteReads, 1);
});

test('getCachedOnly never triggers remote reads and never mutates pendingRead', async () => {
  let remoteReads = 0;
  const loader = createLeaderboardLoader({
    cache: makeStoreAdapter(),
    fetchRemoteTop100: async () => {
      remoteReads += 1;
      return sampleRows(100);
    },
  });
  const empty = await loader.getCachedOnly('lb_000000000000000000000001');
  assert.equal(empty, null);
  assert.equal(remoteReads, 0);

  // Ensure queue wasn't marked pending just by checking cached badge
  const flush = await loader.flushQueued({ trigger: 'read' });
  assert.equal(flush.didRead, false);
  assert.equal(remoteReads, 0);
});
