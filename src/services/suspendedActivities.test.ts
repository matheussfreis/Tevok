import test from 'node:test';
import assert from 'node:assert/strict';
import { SimpleStorageLike } from './navigationSession';
import {
  clearAllAccountSuspendedActivities,
  clearProfileSuspendedActivities,
  clearSuspendedActivitiesByKind,
  readSuspendedActivities,
  resolveSuspendedActivity,
  SUSPENDED_TTL_MS,
  suspendActivity,
} from './suspendedActivities';

function createMemoryStorage(): SimpleStorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('suspends, orders by recency, isolates per profile/account, and restores full context', () => {
  const storage = createMemoryStorage();
  const t0 = Date.now();

  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'quiz:active',
      kind: 'quiz',
      title: 'Desafio · João',
      subtitle: 'Pergunta 3 de 10',
      returnLabel: 'Voltar ao quiz',
      tab: 'desafios',
      module: 'hub',
      quizSubView: 'play',
    },
    storage,
    t0,
  );

  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'bible:jhn-4',
      kind: 'bible',
      title: 'João 4',
      subtitle: 'Versículo 14',
      returnLabel: 'Voltar à leitura',
      tab: 'biblia',
      module: 'hub',
      activeChapterId: 'jhn-4',
      bibleJumpVerse: 14,
    },
    storage,
    t0 + 1000,
  );

  const list = readSuspendedActivities('uid-1:slot_1', storage, t0 + 2000);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'bible:jhn-4');
  assert.equal(list[0].bibleJumpVerse, 14);
  assert.equal(list[1].id, 'quiz:active');
  assert.equal(list[1].quizSubView, 'play');

  // Strict profile & account isolation
  assert.equal(readSuspendedActivities('uid-1:slot_2', storage, t0 + 2000).length, 0);
  assert.equal(readSuspendedActivities('uid-2:slot_1', storage, t0 + 2000).length, 0);
});

test('resolves, clears by kind, expires past TTL, and cleans on profile/account delete', () => {
  const storage = createMemoryStorage();
  const t0 = Date.now();

  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'quiz:active',
      kind: 'quiz',
      title: 'Quiz diário',
      returnLabel: 'Voltar ao quiz',
      tab: 'desafios',
      module: 'hub',
      quizSubView: 'daily',
    },
    storage,
    t0,
  );
  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'study:escola',
      kind: 'study',
      title: 'Escola Bíblica',
      returnLabel: 'Voltar ao estudo',
      tab: 'aprender',
      module: 'escola',
      schoolUnitPreset: 'nt-1',
      schoolStepPreset: 2,
    },
    storage,
    t0 + 100,
  );

  resolveSuspendedActivity('uid-1:slot_1', 'study:escola', 'completed', storage, t0 + 200);
  assert.equal(readSuspendedActivities('uid-1:slot_1', storage, t0 + 200).length, 1);

  clearSuspendedActivitiesByKind('uid-1:slot_1', 'quiz', storage, t0 + 300);
  assert.equal(readSuspendedActivities('uid-1:slot_1', storage, t0 + 300).length, 0);

  // TTL expiry
  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'quiz:old',
      kind: 'quiz',
      title: 'Quiz antigo',
      returnLabel: 'Voltar ao quiz',
      tab: 'desafios',
      module: 'hub',
      quizSubView: 'play',
    },
    storage,
    t0,
  );
  assert.equal(readSuspendedActivities('uid-1:slot_1', storage, t0 + SUSPENDED_TTL_MS + 1000).length, 0);

  // Account & profile purge
  suspendActivity(
    'uid-1:slot_1',
    {
      id: 'bible:rom-8',
      kind: 'bible',
      title: 'Romanos 8',
      returnLabel: 'Voltar à leitura',
      tab: 'biblia',
      module: 'hub',
      activeChapterId: 'rom-8',
    },
    storage,
    t0,
  );
  suspendActivity(
    'uid-1:slot_2',
    {
      id: 'bible:psa-23',
      kind: 'bible',
      title: 'Salmos 23',
      returnLabel: 'Voltar à leitura',
      tab: 'biblia',
      module: 'hub',
      activeChapterId: 'psa-23',
    },
    storage,
    t0,
  );
  clearProfileSuspendedActivities('uid-1:slot_1', storage);
  assert.equal(readSuspendedActivities('uid-1:slot_1', storage, t0 + 500).length, 0);
  assert.equal(readSuspendedActivities('uid-1:slot_2', storage, t0 + 500).length, 1);

  clearAllAccountSuspendedActivities('uid-1', storage);
  assert.equal(readSuspendedActivities('uid-1:slot_2', storage, t0 + 500).length, 0);
});
