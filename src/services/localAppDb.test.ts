import test from 'node:test';
import assert from 'node:assert/strict';
import {
  InMemoryLocalAppStore,
  LocalAppDb,
  makeProfileScopeKey,
} from './localAppDb';
import type { PersistedQuizSession } from './navigationSession';

function makeQuizSession(scopeKey: string, qIdx = 1): PersistedQuizSession {
  return {
    scopeKey,
    view: 'play',
    questionIds: ['q1', 'q2', 'q3'],
    qIdx,
    sessionItems: [{ questionId: 'q1', outcome: 'correct' }],
    sessionXp: 15,
    sessionStreak: 1,
    currentDiff: 'Fácil',
    diffTrend: 'same',
    sourceMode: 'quiz',
    remediationPhase: 'answer',
    adaptiveMode: false,
    adaptiveTargetCount: 3,
    sessionTitle: 'Desafio Teste',
    sessionBannerNote: null,
    feedback: null,
    presentationSeed: 42,
    savedAt: new Date().toISOString(),
  };
}

test('LocalAppDb stores and merges UI preferences without clobbering existing keys', async () => {
  const db = new LocalAppDb(new InMemoryLocalAppStore());
  await db.saveUiPreferences('uid-1:slot_1', { theme: 'dark', fontSize: 'lg' }, {
    uid: 'uid-1',
    profileSlot: 'slot_1',
  });
  await db.saveUiPreferences('uid-1:slot_1', { paperTone: 'sepia' });

  const prefs = await db.loadUiPreferences('uid-1:slot_1');
  assert.deepEqual(prefs, {
    theme: 'dark',
    fontSize: 'lg',
    paperTone: 'sepia',
  });
});

test('LocalAppDb isolates reading drafts, active quizzes, and section intros per uid and profileSlot', async () => {
  const db = new LocalAppDb(new InMemoryLocalAppStore());

  await db.saveReadingDraft('uid-a', 'slot_1', {
    chapterId: 'jhn-4',
    verseNumber: 14,
    visitedVerses: { 'jhn-4': [1, 2, 14] },
  });
  await db.saveReadingDraft('uid-a', 'slot_1', {
    chapterId: 'jhn-4',
    verseNumber: 18,
    visitedVerses: { 'jhn-4': [3, 14, 18] },
  });
  await db.saveReadingDraft('uid-b', 'slot_1', {
    chapterId: 'rom-8',
    verseNumber: 1,
    visitedVerses: { 'rom-8': [1] },
  });

  const draftA = await db.loadReadingDraft('uid-a', 'slot_1');
  const draftA2 = await db.loadReadingDraft('uid-a', 'slot_2');
  const draftB = await db.loadReadingDraft('uid-b', 'slot_1');

  assert.equal(draftA?.chapterId, 'jhn-4');
  assert.equal(draftA?.verseNumber, 18);
  assert.deepEqual(draftA?.visitedVerses['jhn-4'], [1, 2, 3, 14, 18]);
  assert.equal(draftA2, null);
  assert.equal(draftB?.chapterId, 'rom-8');

  const scopeA1 = makeProfileScopeKey('uid-a', 'slot_1');
  await db.saveActiveQuiz('uid-a', 'slot_1', makeQuizSession(scopeA1, 2));
  // Reject mismatched scopeKey silently
  await db.saveActiveQuiz('uid-b', 'slot_1', makeQuizSession(scopeA1, 0));

  assert.equal((await db.loadActiveQuiz('uid-a', 'slot_1'))?.qIdx, 2);
  assert.equal(await db.loadActiveQuiz('uid-b', 'slot_1'), null);

  await db.saveSectionIntros('uid-a', 'slot_1', { inicio: true, biblia: true });
  await db.saveSectionIntros('uid-a', 'slot_1', { atlas: true });
  assert.deepEqual(await db.loadSectionIntros('uid-a', 'slot_1'), {
    inicio: true,
    biblia: true,
    atlas: true,
  });
  assert.deepEqual(await db.loadSectionIntros('uid-a', 'slot_2'), {});
  assert.deepEqual(await db.loadSectionIntros('uid-b', 'slot_1'), {});
});

test('LocalAppDb clearProfileData and clearAccountData purge only the targeted scope', async () => {
  const db = new LocalAppDb(new InMemoryLocalAppStore());

  await db.saveSectionIntros('uid-1', 'slot_1', { inicio: true });
  await db.saveSectionIntros('uid-1', 'slot_2', { biblia: true });
  await db.saveSectionIntros('uid-2', 'slot_1', { perfil: true });

  await db.clearProfileData('uid-1', 'slot_1');
  assert.deepEqual(await db.loadSectionIntros('uid-1', 'slot_1'), {});
  assert.deepEqual(await db.loadSectionIntros('uid-1', 'slot_2'), { biblia: true });
  assert.deepEqual(await db.loadSectionIntros('uid-2', 'slot_1'), { perfil: true });

  await db.clearAccountData('uid-1');
  assert.deepEqual(await db.loadSectionIntros('uid-1', 'slot_2'), {});
  assert.deepEqual(await db.loadSectionIntros('uid-2', 'slot_1'), { perfil: true });
});
