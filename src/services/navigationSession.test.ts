import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearActiveQuizSession,
  clearAllAccountGuideFlags,
  clearAllAccountQuizSessions,
  clearNavigationSession,
  clearProfileGuideFlags,
  hasSeenGuideModal,
  markGuideModalSeen,
  QUIZ_SESSION_TTL_MS,
  readActiveQuizSession,
  readNavigationSession,
  resolveRestorableSlot,
  saveActiveQuizSession,
  SimpleStorageLike,
  writeNavigationSession,
} from './navigationSession';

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

test('persists and restores active profile slot and navigation context for verified uid', () => {
  const storage = createMemoryStorage();
  const now = Date.now();
  writeNavigationSession(
    {
      uid: 'uid-abc',
      activeProfileSlot: 'slot_2',
      lastUsedProfileSlot: 'slot_2',
      activeTab: 'desafios',
      activeModule: 'hub',
      activeChapterId: 'rom-8',
      bibleJumpVerse: 28,
      quizSubView: 'play',
      quizCategoryPreset: 'Personagens',
    },
    storage,
    now,
  );

  const restored = readNavigationSession('uid-abc', storage, now + 5000);
  assert.ok(restored);
  assert.equal(restored.activeProfileSlot, 'slot_2');
  assert.equal(restored.activeTab, 'desafios');
  assert.equal(restored.activeChapterId, 'rom-8');
  assert.equal(restored.bibleJumpVerse, 28);
  assert.equal(restored.quizSubView, 'play');

  // Strict account isolation: different uid must not read another user's session
  assert.equal(readNavigationSession('uid-other', storage, now + 5000), null);
});

test('never restores deleted or non-existent profile slot', () => {
  const storage = createMemoryStorage();
  writeNavigationSession(
    {
      uid: 'uid-1',
      activeProfileSlot: 'slot_3',
      lastUsedProfileSlot: 'slot_3',
      activeTab: 'biblia',
      activeModule: 'hub',
      activeChapterId: 'jhn-4',
      quizSubView: 'hub',
      quizCategoryPreset: 'Todas',
    },
    storage,
  );
  const saved = readNavigationSession('uid-1', storage);
  assert.equal(resolveRestorableSlot(saved, ['slot_1', 'slot_2']), null);
  assert.equal(resolveRestorableSlot(saved, ['slot_1', 'slot_3']), 'slot_3');
});

test('switch profile clears active slot while keeping lastUsedProfileSlot', () => {
  const storage = createMemoryStorage();
  writeNavigationSession(
    {
      uid: 'uid-1',
      activeProfileSlot: 'slot_2',
      lastUsedProfileSlot: 'slot_2',
      activeTab: 'aprender',
      activeModule: 'atlas',
      activeChapterId: 'act-13',
      quizSubView: 'hub',
      quizCategoryPreset: 'Todas',
    },
    storage,
  );
  clearNavigationSession('uid-1', true, storage);
  const after = readNavigationSession('uid-1', storage);
  assert.ok(after);
  assert.equal(after.activeProfileSlot, null);
  assert.equal(after.lastUsedProfileSlot, 'slot_2');
  assert.equal(after.activeTab, 'inicio');
});

test('saves, isolates, expires, and clears in-progress quiz sessions', () => {
  const local = createMemoryStorage();
  const tab = createMemoryStorage();
  const now = Date.now();

  saveActiveQuizSession(
    {
      scopeKey: 'uid-1:slot_1',
      view: 'play',
      questionIds: ['q1', 'q2', 'q3'],
      qIdx: 1,
      sessionItems: [{ questionId: 'q1', outcome: 'correct' }],
      sessionXp: 15,
      sessionStreak: 1,
      currentDiff: 'Intermediário',
      diffTrend: 'up',
      sourceMode: 'quiz',
      remediationPhase: 'answer',
      adaptiveMode: false,
      adaptiveTargetCount: 3,
      sessionTitle: 'Desafio · João',
      sessionBannerNote: null,
      feedback: null,
      presentationSeed: 2,
    },
    local,
    tab,
    now,
  );

  // Restores cleanly within same (uid, slot)
  const restored = readActiveQuizSession('uid-1:slot_1', local, tab, now + 1000);
  assert.ok(restored);
  assert.equal(restored.qIdx, 1);
  assert.equal(restored.sessionXp, 15);
  assert.deepEqual(restored.questionIds, ['q1', 'q2', 'q3']);

  // Isolated from other profile slot and other account
  assert.equal(readActiveQuizSession('uid-1:slot_2', local, tab, now + 1000), null);
  assert.equal(readActiveQuizSession('uid-2:slot_1', local, tab, now + 1000), null);

  // Expires cleanly past 24h TTL
  assert.equal(
    readActiveQuizSession('uid-1:slot_1', local, tab, now + QUIZ_SESSION_TTL_MS + 60_000),
    null,
  );

  // Re-save and clear explicitly (e.g. quiz finished or account signed out)
  saveActiveQuizSession(
    {
      scopeKey: 'uid-1:slot_2',
      view: 'play',
      questionIds: ['q9'],
      qIdx: 0,
      sessionItems: [],
      sessionXp: 0,
      sessionStreak: 0,
      currentDiff: 'Fácil',
      diffTrend: 'same',
      sourceMode: 'quiz',
      remediationPhase: 'answer',
      adaptiveMode: false,
      adaptiveTargetCount: 1,
      sessionTitle: 'Teste',
      sessionBannerNote: null,
      feedback: null,
      presentationSeed: 1,
    },
    local,
    tab,
    now,
  );
  clearActiveQuizSession('uid-1:slot_2', local, tab);
  assert.equal(readActiveQuizSession('uid-1:slot_2', local, tab, now), null);

  saveActiveQuizSession(
    {
      scopeKey: 'uid-1:slot_1',
      view: 'play',
      questionIds: ['q1'],
      qIdx: 0,
      sessionItems: [],
      sessionXp: 0,
      sessionStreak: 0,
      currentDiff: 'Fácil',
      diffTrend: 'same',
      sourceMode: 'quiz',
      remediationPhase: 'answer',
      adaptiveMode: false,
      adaptiveTargetCount: 1,
      sessionTitle: 'Teste',
      sessionBannerNote: null,
      feedback: null,
      presentationSeed: 1,
    },
    local,
    tab,
    now,
  );
  clearAllAccountQuizSessions('uid-1', local, tab);
  assert.equal(readActiveQuizSession('uid-1:slot_1', local, tab, now), null);
});

test('guided intro modal flags are independent per modal and isolated per profile/account', () => {
  const storage = createMemoryStorage();

  // Initially unseen for both modals across all profiles
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'bible_gospels_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'school_favorites_intro', storage), false);

  // Marking Gospels modal seen does NOT mark Favorites modal seen or affect another profile
  markGuideModalSeen('uid-1:slot_1', 'bible_gospels_intro', storage);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'bible_gospels_intro', storage), true);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'school_favorites_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-1:slot_2', 'bible_gospels_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-2:slot_1', 'bible_gospels_intro', storage), false);

  // Marking Favorites modal seen preserves Gospels flag
  markGuideModalSeen('uid-1:slot_1', 'school_favorites_intro', storage);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'bible_gospels_intro', storage), true);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'school_favorites_intro', storage), true);

  // Deleting a single profile clears only that profile's flags
  markGuideModalSeen('uid-1:slot_2', 'school_favorites_intro', storage);
  markGuideModalSeen('uid-2:slot_1', 'bible_gospels_intro', storage);
  clearProfileGuideFlags('uid-1:slot_1', storage);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'bible_gospels_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-1:slot_1', 'school_favorites_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-1:slot_2', 'school_favorites_intro', storage), true);
  assert.equal(hasSeenGuideModal('uid-2:slot_1', 'bible_gospels_intro', storage), true);

  // Deleting an account clears all slots for that account without touching other accounts
  clearAllAccountGuideFlags('uid-1', storage);
  assert.equal(hasSeenGuideModal('uid-1:slot_2', 'school_favorites_intro', storage), false);
  assert.equal(hasSeenGuideModal('uid-2:slot_1', 'bible_gospels_intro', storage), true);
});

