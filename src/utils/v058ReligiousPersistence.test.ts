import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInitialState, hydrateState } from '../engine/storage';
import { buildSmartNotifications } from '../engine/notificationsEngine';
import {
  areReligiousPreferencesEqual,
  buildCompletedReligiousPromptState,
  buildDismissedReligiousPromptState,
  buildSnoozedReligiousPromptState,
  formatReligiousPreferenceLabel,
  normalizeReligiousPreference,
  resolveEffectiveReligiousPromptState,
  shouldShowReligiousUpdateInvite,
  type ReligiousPreference,
} from '../data/religiousTraditionsData';
import { buildStudyBucketPayload, detectDirtyScopes } from '../services/tevokRepository';
import { mergeTeolearnStates } from '../services/conflictResolver';
import type { TeolearnState } from '../types/teolearn';

/**
 * Helper simulating a Firestore round-trip on the `library` study bucket:
 * strips serverTimestamp() sentinel and serializes through JSON just like persistence/reload.
 */
function simulateLibraryBucketRoundTrip(state: TeolearnState): Record<string, unknown> {
  const payload = buildStudyBucketPayload({
    uid: 'uid-test-058',
    slot: 'slot_1',
    bucket: 'library',
    state,
    revision: 2,
  });
  const serializable: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload)) {
    if (
      k === 'ownerUid' ||
      k === 'profileSlot' ||
      k === 'bucket' ||
      k === 'revision' ||
      k === 'schemaVersion' ||
      k === 'updatedAt'
    ) {
      continue;
    }
    serializable[k] = v;
  }
  return JSON.parse(JSON.stringify(serializable)) as Record<string, unknown>;
}

/**
 * Validates that a serialized religiousPreference/religiousPromptState conforms to firestore.rules.
 */
function assertMatchesFirestoreRulesSchema(payload: Record<string, unknown>): void {
  const allowedBucketKeys = new Set([
    'ownerUid',
    'profileSlot',
    'bucket',
    'revision',
    'schemaVersion',
    'updatedAt',
    'favorites',
    'highlights',
    'notes',
    'bookmarks',
    'journal',
    'savedDiscoveries',
    'bibliomancySavedIds',
    'bibliomancyAppliedIds',
    'savedItems',
    'christianFormationDiary',
    'religiousPreference',
    'religiousPromptState',
    'appReviewPromptState',
  ]);
  for (const key of Object.keys(payload)) {
    assert.ok(allowedBucketKeys.has(key), `Unexpected key in library bucket: ${key}`);
  }

  const pref = payload.religiousPreference;
  if (pref !== null) {
    assert.equal(typeof pref, 'object');
    const p = pref as Record<string, unknown>;
    const allowedPrefKeys = new Set([
      'traditionId',
      'denominationId',
      'customLabel',
      'visibility',
      'updatedAtIso',
    ]);
    assert.ok(Object.keys(p).length <= 6);
    for (const k of Object.keys(p)) {
      assert.ok(allowedPrefKeys.has(k), `Unexpected religiousPreference key: ${k}`);
    }
    assert.ok(
      ['catolico', 'evangelico', 'outra', 'nao_informar'].includes(String(p.traditionId)),
    );
    if ('denominationId' in p && p.denominationId !== null) {
      assert.ok(
        [
          'batista',
          'assembleia_de_deus',
          'presbiteriano',
          'metodista',
          'pentecostal',
          'luterano',
          'adventista',
          'evangelico_geral',
          'outra_denominacao',
        ].includes(String(p.denominationId)),
      );
    }
    if ('customLabel' in p) {
      assert.equal(typeof p.customLabel, 'string');
      assert.ok((p.customLabel as string).length <= 50);
    }
    assert.ok(['private', 'public'].includes(String(p.visibility)));
    assert.equal(typeof p.updatedAtIso, 'string');
    assert.ok((p.updatedAtIso as string).length <= 40);
  }

  const promptState = payload.religiousPromptState as Record<string, unknown>;
  assert.ok(promptState && typeof promptState === 'object');
  const allowedPromptKeys = new Set([
    'status',
    'snoozedUntilIso',
    'dismissedAtIso',
    'respondedAtIso',
    'promptShownCount',
  ]);
  for (const k of Object.keys(promptState)) {
    assert.ok(allowedPromptKeys.has(k), `Unexpected religiousPromptState key: ${k}`);
  }
  assert.ok(['pending', 'snoozed', 'dismissed', 'completed'].includes(String(promptState.status)));
}

test('Scenario 1: new user selects tradition & denomination and library bucket payload persists both fields', () => {
  const base = createInitialState();
  const nowIso = '2026-12-29T18:00:00.000Z';
  const chosen: ReligiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'assembleia_de_deus',
    visibility: 'private',
    updatedAtIso: nowIso,
  };
  const updated: TeolearnState = {
    ...base,
    religiousPreference: normalizeReligiousPreference(chosen, nowIso),
    religiousPromptState: buildCompletedReligiousPromptState(base.religiousPromptState, new Date(nowIso)),
  };

  const dirty = detectDirtyScopes(base, updated);
  assert.ok(dirty.buckets.includes('library'), 'library bucket must be marked dirty on religious change');

  const rawPayload = buildStudyBucketPayload({
    uid: 'uid-new-user',
    slot: 'slot_1',
    bucket: 'library',
    state: updated,
    revision: 1,
  });
  assertMatchesFirestoreRulesSchema(rawPayload);
  assert.deepEqual(rawPayload.religiousPreference, {
    traditionId: 'evangelico',
    denominationId: 'assembleia_de_deus',
    visibility: 'private',
    updatedAtIso: nowIso,
  });
  assert.equal((rawPayload.religiousPromptState as { status: string }).status, 'completed');
});

test('Scenario 2 & 3: close & reopen app reloads persisted religious data and suppresses notification & invites', () => {
  const initial = createInitialState();
  initial.profile.name = 'Ana Souza';
  initial.religiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'outra_denominacao',
    customLabel: 'Igreja Bíblica Esperança',
    visibility: 'private',
    updatedAtIso: '2026-12-29T18:05:00.000Z',
  };
  initial.religiousPromptState = buildCompletedReligiousPromptState(
    initial.religiousPromptState,
    new Date('2026-12-29T18:05:00.000Z'),
  );

  // Save to Firestore library bucket payload
  const persistedLibraryFields = simulateLibraryBucketRoundTrip(initial);

  // Simulate closing and reopening the app with a fresh state hydrated from Firestore
  const reloaded = hydrateState({
    profile: initial.profile,
    ...persistedLibraryFields,
  });

  assert.deepEqual(reloaded.religiousPreference, initial.religiousPreference);
  assert.equal(
    formatReligiousPreferenceLabel(reloaded.religiousPreference),
    'Evangélico · Igreja Bíblica Esperança',
  );
  assert.equal(reloaded.religiousPromptState?.status, 'completed');
  assert.equal(
    shouldShowReligiousUpdateInvite(reloaded.religiousPreference, reloaded.religiousPromptState),
    false,
  );
  const notifications = buildSmartNotifications(reloaded, { profileLoaded: true });
  assert.ok(
    !notifications.some((n) => n.id === 'notif-profile-religious-tradition-v056'),
    'Invite notification must NOT reappear after saving and reopening',
  );
});

test('Scenario 4: logout & login again re-hydrates from remote library payload with empty local cache', () => {
  const beforeLogout = createInitialState();
  beforeLogout.xp = 420;
  beforeLogout.unlockedAchievementIds = ['ach-first-chapter'];
  beforeLogout.favorites = [
    {
      key: 'jhn-3:16',
      chapterId: 'jhn-3',
      verseNumber: 16,
      reference: 'João 3:16',
      text: 'Porque Deus amou o mundo...',
      createdAt: '2026-12-29T18:00:00.000Z',
    },
  ];
  beforeLogout.religiousPreference = {
    traditionId: 'catolico',
    denominationId: null,
    visibility: 'public',
    updatedAtIso: '2026-12-29T18:10:00.000Z',
  };
  beforeLogout.religiousPromptState = buildCompletedReligiousPromptState(
    beforeLogout.religiousPromptState,
    new Date('2026-12-29T18:10:00.000Z'),
  );

  const remoteLibrary = simulateLibraryBucketRoundTrip(beforeLogout);

  // Fresh login session starts purely from remote documents
  const afterLogin = hydrateState({
    xp: beforeLogout.xp,
    unlockedAchievementIds: beforeLogout.unlockedAchievementIds,
    ...remoteLibrary,
  });

  assert.equal(afterLogin.xp, 420);
  assert.deepEqual(afterLogin.unlockedAchievementIds, ['ach-first-chapter']);
  assert.equal(afterLogin.favorites[0]?.key, 'jhn-3:16');
  assert.equal(afterLogin.religiousPreference?.traditionId, 'catolico');
  assert.equal(afterLogin.religiousPreference?.visibility, 'public');
  assert.equal(afterLogin.religiousPromptState?.status, 'completed');
  assert.equal(
    shouldShowReligiousUpdateInvite(afterLogin.religiousPreference, afterLogin.religiousPromptState),
    false,
  );
});

test('Scenario 5: editing denomination preserves unrelated library fields and updates choice cleanly', () => {
  const original = createInitialState();
  original.favorites = [
    {
      key: 'rom-8:28',
      chapterId: 'rom-8',
      verseNumber: 28,
      reference: 'Romanos 8:28',
      text: 'Sabemos que todas as coisas cooperam...',
      createdAt: '2026-12-29T10:00:00.000Z',
    },
  ];
  original.notes = [
    {
      id: 'n1',
      chapterId: 'rom-8',
      reference: 'Romanos 8:28',
      verseNumber: 28,
      text: 'Nota pessoal de estudo',
      createdAt: '2026-12-29T10:00:00.000Z',
    },
  ];
  original.christianFormationDiary = [
    {
      id: 'd1',
      date: '2026-12-29',
      topicId: 'amor',
      title: 'Prática diária',
      content: 'Registro privado preservado',
      createdAtIso: '2026-12-29T10:00:00.000Z',
    },
  ];
  original.religiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'batista',
    visibility: 'private',
    updatedAtIso: '2026-12-29T10:00:00.000Z',
  };

  const edited: TeolearnState = {
    ...original,
    religiousPreference: {
      traditionId: 'evangelico',
      denominationId: 'presbiteriano',
      visibility: 'public',
      updatedAtIso: '2026-12-29T18:15:00.000Z',
    },
    religiousPromptState: buildCompletedReligiousPromptState(
      original.religiousPromptState,
      new Date('2026-12-29T18:15:00.000Z'),
    ),
  };

  assert.equal(areReligiousPreferencesEqual(original.religiousPreference, edited.religiousPreference), false);

  const reloaded = hydrateState(simulateLibraryBucketRoundTrip(edited));
  assert.equal(reloaded.religiousPreference?.denominationId, 'presbiteriano');
  assert.equal(reloaded.religiousPreference?.visibility, 'public');
  assert.equal(reloaded.favorites[0]?.key, 'rom-8:28');
  assert.equal(reloaded.notes.length, 1);
  assert.equal(reloaded.christianFormationDiary?.length, 1);
  assert.equal(reloaded.christianFormationDiary?.[0].content, 'Registro privado preservado');
});

test('Scenario 6: choosing "nao_informar" and removing choice both persist cleanly without re-nagging', () => {
  // 6a: "Prefiro não informar" is distinct from unfilled
  const optOutState = createInitialState();
  optOutState.religiousPreference = {
    traditionId: 'nao_informar',
    denominationId: null,
    visibility: 'private',
    updatedAtIso: '2026-12-29T18:20:00.000Z',
  };
  optOutState.religiousPromptState = buildCompletedReligiousPromptState(
    optOutState.religiousPromptState,
    new Date('2026-12-29T18:20:00.000Z'),
  );
  const optOutReloaded = hydrateState(simulateLibraryBucketRoundTrip(optOutState));
  assert.equal(optOutReloaded.religiousPreference?.traditionId, 'nao_informar');
  assert.equal(formatReligiousPreferenceLabel(optOutReloaded.religiousPreference), null);
  assert.equal(
    formatReligiousPreferenceLabel(optOutReloaded.religiousPreference, { includeNotInformed: true }),
    'Prefiro não informar',
  );
  assert.equal(
    shouldShowReligiousUpdateInvite(
      optOutReloaded.religiousPreference,
      optOutReloaded.religiousPromptState,
    ),
    false,
  );

  // 6b: Explicit removal stores null explicitly and preserves completed prompt state
  const removedState: TeolearnState = {
    ...optOutReloaded,
    religiousPreference: null,
    religiousPromptState: buildCompletedReligiousPromptState(
      optOutReloaded.religiousPromptState,
      new Date('2026-12-29T18:25:00.000Z'),
    ),
  };
  const removedPayload = buildStudyBucketPayload({
    uid: 'uid-test',
    slot: 'slot_1',
    bucket: 'library',
    state: removedState,
    revision: 3,
  });
  assertMatchesFirestoreRulesSchema(removedPayload);
  assert.equal(removedPayload.religiousPreference, null);
  assert.equal((removedPayload.religiousPromptState as { status: string }).status, 'completed');

  const removedReloaded = hydrateState(simulateLibraryBucketRoundTrip(removedState));
  assert.equal(removedReloaded.religiousPreference, null);
  assert.equal(removedReloaded.religiousPromptState?.status, 'completed');
  assert.equal(
    shouldShowReligiousUpdateInvite(
      removedReloaded.religiousPreference,
      removedReloaded.religiousPromptState,
    ),
    false,
  );
});

test('Scenario 7: connection failure contract — EditProfileModal and save flow propagate real errors without false success', () => {
  const repoSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/services/tevokRepository.ts'),
    'utf8',
  );
  const modalSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/EditProfileModal.tsx'),
    'utf8',
  );

  // saveProfileState must invalidate cache and rethrow via handleFirestoreError on failure (never swallow)
  assert.ok(
    repoSrc.includes('invalidateProfileBundleCache(uid, slot);\n    handleFirestoreError(err, OperationType.UPDATE, path);'),
    'saveProfileState must propagate Firestore errors and invalidate stale bundle cache',
  );
  // EditProfileModal must check result.ok and return early with errorMsg before calling onSaved/onClose
  assert.ok(
    modalSrc.includes('if (!result.ok) {\n          setErrorMsg(result.error'),
    'EditProfileModal must surface save errors and remain open on failure',
  );
});

test('Scenario 8: legacy profile with religiousPreference populated (and missing/pending promptState) is recognized as complete', () => {
  const legacyPref: ReligiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'luterano',
    visibility: 'private',
    updatedAtIso: '2026-12-20T09:00:00.000Z',
  };
  const hydratedLegacy = hydrateState({
    religiousPreference: legacyPref,
    religiousPromptState: { status: 'pending', promptShownCount: 1 },
  });

  assert.equal(hydratedLegacy.religiousPreference?.denominationId, 'luterano');
  assert.equal(hydratedLegacy.religiousPromptState?.status, 'completed');
  assert.equal(
    shouldShowReligiousUpdateInvite(
      hydratedLegacy.religiousPreference,
      hydratedLegacy.religiousPromptState,
    ),
    false,
  );

  const effectivePrompt = resolveEffectiveReligiousPromptState(legacyPref, undefined);
  assert.equal(effectivePrompt.status, 'completed');

  const notifications = buildSmartNotifications(hydratedLegacy, { profileLoaded: true });
  assert.ok(!notifications.some((n) => n.id === 'notif-profile-religious-tradition-v056'));
});

test('Scenario 9: unanswered user receives invite ONLY after profile is loaded (never while loading/error)', () => {
  const unanswered = createInitialState();
  unanswered.religiousPreference = null;
  unanswered.religiousPromptState = { status: 'pending', promptShownCount: 0 };

  // While profile is still loading or errored: NEVER emit invite notification
  const whileLoading = buildSmartNotifications(unanswered, { profileLoaded: false });
  assert.ok(!whileLoading.some((n) => n.id === 'notif-profile-religious-tradition-v056'));

  // After profile finishes loading and is truly unanswered: invite MUST appear
  const afterLoaded = buildSmartNotifications(unanswered, { profileLoaded: true });
  assert.ok(afterLoaded.some((n) => n.id === 'notif-profile-religious-tradition-v056'));

  // Snooze and dismiss states also persist cleanly through library bucket round-trip
  const snoozed = {
    ...unanswered,
    religiousPromptState: buildSnoozedReligiousPromptState(unanswered.religiousPromptState, new Date('2026-12-29T12:00:00.000Z')),
  };
  const snoozedReloaded = hydrateState(simulateLibraryBucketRoundTrip(snoozed));
  assert.equal(snoozedReloaded.religiousPromptState?.status, 'snoozed');
  assert.equal(
    shouldShowReligiousUpdateInvite(
      snoozedReloaded.religiousPreference,
      snoozedReloaded.religiousPromptState,
      new Date('2026-12-30T12:00:00.000Z'),
    ),
    false,
  );

  const dismissed = {
    ...unanswered,
    religiousPromptState: buildDismissedReligiousPromptState(unanswered.religiousPromptState),
  };
  const dismissedReloaded = hydrateState(simulateLibraryBucketRoundTrip(dismissed));
  assert.equal(dismissedReloaded.religiousPromptState?.status, 'dismissed');
  assert.equal(
    shouldShowReligiousUpdateInvite(
      dismissedReloaded.religiousPreference,
      dismissedReloaded.religiousPromptState,
    ),
    false,
  );
});

test('conflictResolver uses semantic equality so timestamp/undefined-vs-null never causes false overwrite', () => {
  const base = createInitialState();
  base.religiousPreference = undefined;

  const remote = createInitialState();
  remote.religiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'metodista',
    visibility: 'private',
    updatedAtIso: '2026-12-29T17:00:00.000Z',
  };
  remote.religiousPromptState = buildCompletedReligiousPromptState(remote.religiousPromptState);

  const local = createInitialState();
  local.religiousPreference = null; // semantically equal to undefined base (no edit made locally)

  const merged = mergeTeolearnStates(base, remote, local);
  assert.equal(merged.mergedState.religiousPreference?.denominationId, 'metodista');
  assert.equal(merged.mergedState.religiousPromptState?.status, 'completed');

  // Semantic equality ignores updatedAtIso and undefined vs null denominationId
  assert.equal(
    areReligiousPreferencesEqual(
      { traditionId: 'catolico', visibility: 'private', updatedAtIso: '2026-12-29T10:00:00.000Z' },
      { traditionId: 'catolico', denominationId: null, visibility: 'private', updatedAtIso: '2026-12-29T20:00:00.000Z' },
    ),
    true,
  );
});
