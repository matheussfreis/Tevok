import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInitialState } from '../engine/storage';
import { TeolearnState } from '../types/teolearn';
import {
  clearSessionCryptoKeys,
  decryptPendingPayload,
  deriveUserAesGcmKey,
  encryptPendingPayload,
  createKeyDerivationMaterial,
} from './secureCrypto';
import {
  EncryptedSyncQueue,
  InMemorySyncQueueStore,
} from './encryptedSyncQueue';
import {
  ConnectivityMonitor,
  classifyServiceError,
} from './connectivityMonitor';
import {
  RemoteProfileBundle,
  SyncEngine,
  SyncRemoteAdapter,
} from './syncEngine';
import { ProfileSlot } from './tevokRepository';

const ROOT = path.resolve(process.cwd());

function makeState(overrides: Partial<TeolearnState> = {}): TeolearnState {
  const base = createInitialState();
  return {
    ...base,
    profile: {
      ...base.profile,
      name: 'Estudante Teste',
      onboardingComplete: true,
    },
    ...overrides,
  };
}

class FakeRemoteAdapter implements SyncRemoteAdapter {
  private db = new Map<string, RemoteProfileBundle>();
  public writeCalls = 0;
  public failNextWith: unknown = null;

  private key(uid: string, slot: ProfileSlot) {
    return `${uid}:${slot}`;
  }

  seed(uid: string, slot: ProfileSlot, state: TeolearnState, revision = 1) {
    this.db.set(this.key(uid, slot), {
      state: structuredClone(state),
      revision,
    });
  }

  get(uid: string, slot: ProfileSlot): RemoteProfileBundle | null {
    const found = this.db.get(this.key(uid, slot));
    return found ? { state: structuredClone(found.state), revision: found.revision } : null;
  }

  async loadProfile(uid: string, slot: ProfileSlot): Promise<RemoteProfileBundle | null> {
    if (this.failNextWith) {
      const err = this.failNextWith;
      this.failNextWith = null;
      throw err;
    }
    return this.get(uid, slot);
  }

  async saveProfile(
    uid: string,
    slot: ProfileSlot,
    state: TeolearnState,
    expectedRevision: number,
  ): Promise<number> {
    if (this.failNextWith) {
      const err = this.failNextWith;
      this.failNextWith = null;
      throw err;
    }
    this.writeCalls += 1;
    const nextRev = expectedRevision + 1;
    this.db.set(this.key(uid, slot), {
      state: structuredClone(state),
      revision: nextRev,
    });
    return nextRev;
  }
}

const activeMonitors: ConnectivityMonitor[] = [];
test.after(() => {
  for (const m of activeMonitors) m.destroy();
  activeMonitors.length = 0;
});

function makeMonitor(options?: {
  internetOk?: () => boolean;
  firebaseOk?: () => boolean;
}) {
  const internetOk = options?.internetOk ?? (() => true);
  const firebaseOk = options?.firebaseOk ?? (() => true);
  const m = new ConnectivityMonitor({
    checkInternet: async () =>
      internetOk()
        ? { ok: true, latencyMs: 12, checkedAt: new Date().toISOString() }
        : {
            ok: false,
            reason: 'network-error',
            latencyMs: 0,
            checkedAt: new Date().toISOString(),
          },
    checkFirebase: async () =>
      firebaseOk()
        ? { reachable: true }
        : { reachable: false, reason: 'Cloud Firestore temporariamente indisponível.' },
    backoffScheduleMs: [60_000, 120_000],
  });
  activeMonitors.push(m);
  return m;
}

test('Scenario 1: quiz completed and internet drops immediately -> encrypted locally, never marked synced', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  let online = false;
  const monitor = makeMonitor({ internetOk: () => online });
  await monitor.probeNow();
  assert.equal(monitor.getSnapshot().state, 'disconnected');

  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-alice', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const base = makeState({ xp: 100 });
  remote.seed(session.uid, 'slot_1', base, 1);

  const afterQuiz = makeState({
    xp: 125,
    attempts: [
      {
        id: 'att-quiz-1',
        questionId: 'q-101',
        category: 'Evangelhos',
        competency: 'compreensao',
        outcome: 'correct',
        selectedIndex: 1,
        timestamp: '2026-12-26T12:00:00Z',
        source: 'quiz',
      },
    ],
  });

  await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: afterQuiz,
    baseRevision: 1,
  });

  assert.equal(remote.writeCalls, 0);
  assert.equal(engine.getSnapshot().status, 'saved_locally');
  assert.equal(engine.getSnapshot().pendingCount, 1);
});

test('Scenario 2: note created while disconnected -> AES-GCM ciphertext has zero plaintext & zero credentials', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor({ internetOk: () => false });
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-alice', accountCreatedAt: '2026-01-01T00:00:00Z' };

  const base = makeState();
  const secretPhrase = 'Anotação espiritual super privada sobre Romanos 8:28';
  const withNote = makeState({
    notes: [
      {
        id: 'note-secret-1',
        chapterId: 'rom-8',
        verseNumber: 28,
        reference: 'Romanos 8:28',
        text: secretPhrase,
        createdAt: '2026-12-26T12:05:00Z',
      },
    ],
  });

  // Also ensure credential scrubbing works on raw encryption
  const rawMaterial = createKeyDerivationMaterial(session.uid);
  const key = await deriveUserAesGcmKey(session, rawMaterial);
  const envelope = await encryptPendingPayload(
    { note: secretPhrase, accessToken: 'SHOULD_STRIP', idToken: 'SHOULD_STRIP' },
    key,
    { uid: session.uid, profileSlot: 'slot_1', opId: 'op-cred-test' },
  );
  assert.equal(envelope.ciphertextBase64.includes(secretPhrase), false);
  const dec = await decryptPendingPayload<{ note: string; accessToken?: string; idToken?: string }>(
    envelope,
    key,
    { uid: session.uid, profileSlot: 'slot_1', opId: 'op-cred-test' },
  );
  assert.equal(dec.note, secretPhrase);
  assert.equal(dec.accessToken, undefined);
  assert.equal(dec.idToken, undefined);
  monitor.destroy();

  const { record } = await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: withNote,
  });

  const stored = await store.getOperation(record.opId);
  assert.ok(stored);
  assert.equal(JSON.stringify(stored).includes(secretPhrase), false);
  assert.ok(stored.envelope.ivBase64.length >= 12);
  assert.equal(stored.envelope.checksumSha256.length, 64);
  assert.ok(stored.envelope.aad.includes(session.uid));
  assert.ok(stored.envelope.aad.includes('slot_1'));
});

test('Scenario 3 & 4: progress updated during outage, then reconnect drains ordered queue & confirms synced', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  let online = false;
  const monitor = makeMonitor({ internetOk: () => online });
  await monitor.probeNow();

  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-bob', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const s0 = makeState({ xp: 0, readChapterIds: [] });
  remote.seed(session.uid, 'slot_1', s0, 1);

  const s1 = makeState({ xp: 10, readChapterIds: ['jhn-1'] });
  const s2 = makeState({ xp: 20, readChapterIds: ['jhn-1', 'jhn-2'] });

  await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: s0,
    targetState: s1,
    baseRevision: 1,
  });
  await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: s1,
    targetState: s2,
    baseRevision: 1,
  });

  // Coalescing merges sequential un-keyed offline mutations into 1 encrypted op
  assert.equal(engine.getSnapshot().pendingCount, 1);
  assert.equal(remote.writeCalls, 0);

  // Reconnect
  online = true;
  await monitor.probeNow();
  assert.equal(monitor.getSnapshot().state, 'connected');

  const res = await engine.flushQueue(session, 'slot_1');
  assert.equal(res.syncedCount, 1);
  assert.equal(res.remainingCount, 0);
  assert.equal(remote.writeCalls, 1);
  assert.equal(engine.getSnapshot().status, 'synced');
  assert.deepEqual(remote.get(session.uid, 'slot_1')?.state.readChapterIds, ['jhn-1', 'jhn-2']);
  assert.equal(remote.get(session.uid, 'slot_1')?.state.xp, 20);
});

test('Scenario 5: Firebase unavailable while internet is active -> classified distinctly and recovers cleanly', async () => {
  let fbOnline = false;
  const monitor = makeMonitor({ internetOk: () => true, firebaseOk: () => fbOnline });

  const downSnap = await monitor.probeNow();
  assert.equal(downSnap.internetReachable, true);
  assert.equal(downSnap.firebaseReachable, false);
  assert.equal(downSnap.state, 'firebase_unavailable');
  assert.ok((downSnap.nextRetryDelayMs ?? 0) > 0);

  fbOnline = true;
  const upSnap = await monitor.probeNow();
  assert.equal(upSnap.state, 'connected');
  assert.equal(upSnap.firebaseReachable, true);
  monitor.destroy();
});

test('Scenario 6: app closed and reopened -> new SyncEngine instance rehydrates pending encrypted ops', async () => {
  const sharedStore = new InMemorySyncQueueStore();
  const remote = new FakeRemoteAdapter();
  const session = { uid: 'uid-reopen', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const base = makeState({ xp: 50, readChapterIds: ['mat-1'] });
  remote.seed(session.uid, 'slot_1', base, 1);

  // Session 1: offline save
  const mon1 = makeMonitor({ internetOk: () => false });
  await mon1.probeNow();
  const eng1 = new SyncEngine({ queue: new EncryptedSyncQueue(sharedStore), monitor: mon1, remote });
  await eng1.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: makeState({ xp: 75, readChapterIds: ['mat-1', 'mat-2'] }),
    baseRevision: 1,
  });

  // Simulate closing app (wipe RAM crypto keys)
  clearSessionCryptoKeys(session.uid);

  // Session 2: reopen online with fresh SyncEngine sharing same IndexedDB store
  const mon2 = makeMonitor({ internetOk: () => true });
  await mon2.probeNow();
  const eng2 = new SyncEngine({ queue: new EncryptedSyncQueue(sharedStore), monitor: mon2, remote });
  const rehydrated = await eng2.rehydratePendingOntoState(session, 'slot_1', base, 1);
  assert.equal(rehydrated.pendingCount, 1);
  assert.ok(rehydrated.effectiveState.readChapterIds.includes('mat-2'));
  assert.equal(rehydrated.effectiveState.xp, 75);

  const flushed = await eng2.flushQueue(session, 'slot_1');
  assert.equal(flushed.syncedCount, 1);
  assert.equal(flushed.remainingCount, 0);
});

test('Scenario 7: sync interrupted mid-send (stuck "sending") -> recovers automatically without data loss', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor();
  await monitor.probeNow();
  const session = { uid: 'uid-crash', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const base = makeState({ xp: 10 });
  remote.seed(session.uid, 'slot_1', base, 1);

  const { record } = await queue.enqueue({
    session,
    profileSlot: 'slot_1',
    operationType: 'progress_updated',
    payload: { baseState: base, targetState: makeState({ xp: 30, readChapterIds: ['luk-1'] }) },
    baseRevision: 1,
  });

  // Simulate crash right after transitioning to 'sending'
  await queue.updateOperationStatus(record.opId, { status: 'sending', attemptCount: 1 });

  const engine = new SyncEngine({ queue, monitor, remote });
  const res = await engine.flushQueue(session, 'slot_1');
  assert.equal(res.syncedCount, 1);
  assert.equal(res.remainingCount, 0);
  assert.equal(remote.get(session.uid, 'slot_1')?.state.xp, 30);
});

test('Scenario 8: same operation submitted twice (opId idempotency) -> single Firestore write', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor();
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-idem', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const base = makeState({ xp: 10 });
  const target = makeState({ xp: 20, readChapterIds: ['act-1'] });
  remote.seed(session.uid, 'slot_1', base, 1);

  const fixedOpId = 'op-fixed-12345';
  const r1 = await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: target,
    baseRevision: 1,
    opId: fixedOpId,
  });
  const r2 = await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: target,
    baseRevision: 1,
    opId: fixedOpId,
  });

  assert.equal(r1.deduplicated, false);
  assert.equal(r2.deduplicated, true);
  assert.equal(remote.writeCalls, 1);
});

test('Scenario 9: two devices modify simultaneously -> 3-way merge preserves both quiz, note, chapters, and XP', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  let online = false;
  const monitor = makeMonitor({ internetOk: () => online });
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-2dev', accountCreatedAt: '2026-01-01T00:00:00Z' };

  const base = makeState({ xp: 100, readChapterIds: ['jhn-1'], notes: [], attempts: [] });

  // Device A edits offline (adds quiz attempt + chapter jhn-2 + 25 XP)
  const devA = makeState({
    xp: 125,
    readChapterIds: ['jhn-1', 'jhn-2'],
    attempts: [
      {
        id: 'att-dev-a',
        questionId: 'q-a',
        category: 'Evangelhos',
        competency: 'compreensao',
        outcome: 'correct',
        selectedIndex: 0,
        timestamp: '2026-12-26T12:00:00Z',
        source: 'quiz',
      },
    ],
  });
  await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: base,
    targetState: devA,
    baseRevision: 1,
  });

  // Device B commits directly to Firestore first (adds note + chapter jhn-3 + 15 XP -> rev 2)
  const devB = makeState({
    xp: 115,
    readChapterIds: ['jhn-1', 'jhn-3'],
    notes: [
      {
        id: 'note-dev-b',
        chapterId: 'jhn-3',
        verseNumber: 16,
        reference: 'João 3:16',
        text: 'Nota feita no celular B',
        createdAt: '2026-12-26T12:01:00Z',
      },
    ],
  });
  remote.seed(session.uid, 'slot_1', devB, 2);

  // Device A reconnects and syncs
  online = true;
  await monitor.probeNow();
  const res = await engine.flushQueue(session, 'slot_1');
  assert.equal(res.syncedCount, 1);
  assert.equal(res.hadConflicts, true);

  const merged = remote.get(session.uid, 'slot_1')!.state;
  assert.ok(merged.readChapterIds.includes('jhn-2'));
  assert.ok(merged.readChapterIds.includes('jhn-3'));
  assert.ok(merged.attempts.some((a) => a.id === 'att-dev-a'));
  assert.ok(merged.notes.some((n) => n.id === 'note-dev-b'));
  assert.equal(merged.xp, 140); // 115 remote + 25 non-overlapping local delta
});

test('Scenario 10: user switches profile with pending ops -> strict slot isolation', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor({ internetOk: () => false });
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-multi', accountCreatedAt: '2026-01-01T00:00:00Z' };

  await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: makeState(),
    targetState: makeState({ readChapterIds: ['gen-1'] }),
  });

  await engine.setActiveContext(session.uid, 'slot_2', 1);
  assert.equal(engine.getSnapshot().pendingCount, 0);
  assert.equal(engine.getSnapshot().accountTotalPendingCount, 1);

  const summary = await engine.getAccountPendingSummary(session.uid);
  assert.equal(summary.totalPending, 1);
  assert.equal(summary.bySlot.slot_1, 1);
  assert.equal(summary.bySlot.slot_2, undefined);
});

test('Scenario 11: logout with pending ops -> RAM keys cleared, cross-uid access blocked, same uid recovers', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor({ internetOk: () => false });
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });

  const alice = { uid: 'uid-alice-out', accountCreatedAt: '2026-01-01T00:00:00Z' };
  const bob = { uid: 'uid-bob-other', accountCreatedAt: '2026-01-02T00:00:00Z' };

  const { record } = await engine.enqueueStateMutation({
    session: alice,
    profileSlot: 'slot_1',
    baseState: makeState(),
    targetState: makeState({ readChapterIds: ['psa-23'] }),
  });

  // Confirm summary alerts logout modal
  const beforeLogout = await engine.getAccountPendingSummary(alice.uid);
  assert.equal(beforeLogout.totalPending, 1);

  // User chooses "Sair e manter protegido"
  engine.handleUserSignedOut(alice.uid);
  assert.equal(engine.getSnapshot().activeUid, null);

  // Another user CANNOT decrypt Alice's record (ownership + AAD mismatch)
  await assert.rejects(
    () => queue.decryptOperation(record, bob, 'slot_1'),
    /outra conta|propriedade|integridade|permissão/i,
  );
  monitor.destroy();

  // Alice signs back in and recovers cleanly
  const rehydrated = await engine.rehydratePendingOntoState(alice, 'slot_1', makeState(), 1);
  assert.equal(rehydrated.pendingCount, 1);
  assert.ok(rehydrated.effectiveState.readChapterIds.includes('psa-23'));
});

test('Scenario 12: Firestore write failure -> transient retried, permanent flagged needs_intervention (never dropped)', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  const monitor = makeMonitor();
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-err', accountCreatedAt: '2026-01-01T00:00:00Z' };
  remote.seed(session.uid, 'slot_1', makeState(), 1);

  // Transient error -> stays queued as temporary_failure
  remote.failNextWith = { code: 'unavailable', message: 'Service temporarily unavailable' };
  const r1 = await engine.enqueueStateMutation({
    session,
    profileSlot: 'slot_1',
    baseState: makeState(),
    targetState: makeState({ readChapterIds: ['exo-1'] }),
  });
  const opAfterTransient = await store.getOperation(r1.record.opId);
  assert.equal(opAfterTransient?.status, 'temporary_failure');

  // Permanent permission error -> flagged needs_intervention (not discarded!)
  remote.failNextWith = { code: 'permission-denied', message: 'Missing or insufficient permissions' };
  const permClass = classifyServiceError(remote.failNextWith);
  assert.equal(permClass.category, 'permission_error');
  assert.equal(permClass.permanent, true);

  const f2 = await engine.flushQueue(session, 'slot_1');
  assert.equal(f2.remainingCount, 1);
  const opAfterPerm = await store.getOperation(r1.record.opId);
  assert.equal(opAfterPerm?.status, 'needs_intervention');
  monitor.destroy();
});

test('UI brand and online-identity hygiene across visible source files', () => {
  const filesToCheck = [
    'index.html',
    'src/config/appMeta.ts',
    'src/components/AuthScreen.tsx',
    'src/components/PreAuthConsentGate.tsx',
    'src/components/CookieConsentBanner.tsx',
    'src/components/ConnectionFailureScreen.tsx',
    'src/components/SyncStatusIndicator.tsx',
    'src/components/PendingLogoutModal.tsx',
  ];
  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(/\bTEVOK\b/.test(content), false, `Found uppercase TEVOK in ${rel}`);
    assert.equal(
      /totalmente offline|100% offline|baixe para ler offline|leitura offline no seu aparelho/i.test(content),
      false,
      `Found offline-app promise in ${rel}`,
    );
  }
});

test('Scenario 13: 10 offline un-keyed verse mutations coalesce into 1 encrypted op and 1 Firestore write', async () => {
  const store = new InMemorySyncQueueStore();
  const queue = new EncryptedSyncQueue(store);
  const remote = new FakeRemoteAdapter();
  let online = false;
  const monitor = makeMonitor({ internetOk: () => online });
  await monitor.probeNow();
  const engine = new SyncEngine({ queue, monitor, remote });
  const session = { uid: 'uid-coalesce', accountCreatedAt: '2026-01-01T00:00:00Z' };

  const base = makeState({ xp: 10, readChapterIds: [], chapterVisitedVerses: {} });
  remote.seed(session.uid, 'slot_1', base, 1);

  let prev = base;
  for (let v = 1; v <= 10; v++) {
    const next = makeState({
      xp: 10,
      readChapterIds: [],
      lastBibleChapterId: 'jhn-4',
      lastBibleVerse: v,
      chapterVisitedVerses: {
        'jhn-4': Array.from({ length: v }, (_, i) => i + 1),
      },
    });
    await engine.enqueueStateMutation({
      session,
      profileSlot: 'slot_1',
      baseState: prev,
      targetState: next,
      baseRevision: 1,
      autoFlush: false,
    });
    prev = next;
  }

  const pendingBeforeFlush = await queue.listActionableOperations(session.uid, 'slot_1');
  assert.equal(pendingBeforeFlush.length, 1, '10 un-keyed offline mutations must coalesce into 1 pending op');

  online = true;
  await monitor.probeNow();
  const res = await engine.flushQueue(session, 'slot_1');
  assert.equal(res.syncedCount, 1);
  assert.equal(res.remainingCount, 0);
  assert.equal(remote.writeCalls, 1, 'Should issue exactly 1 remote save write after coalescing 10 mutations');

  const finalRemote = remote.get(session.uid, 'slot_1')!.state;
  assert.deepEqual(finalRemote.chapterVisitedVerses?.['jhn-4'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(finalRemote.lastBibleVerse, 10);
  monitor.destroy();
});
