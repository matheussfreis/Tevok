import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_ACHIEVEMENTS,
  MAX_FEATURED_ACHIEVEMENTS,
  resolveFeaturedAchievements,
} from '../data/achievementsData';
import { createInitialState } from '../engine/storage';
import { mergeTeolearnStates } from '../services/conflictResolver';
import {
  buildTop100Leaderboard,
  computeLeaderboardSyncFingerprint,
  type RawLeaderboardEntry,
} from './leaderboard';
import { buildProfileShareInput } from './shareBuilders';
import {
  composeShareCard,
  createShareStudioDraft,
  isShareDraftModified,
  resetShareDraft,
  toggleDraftFeaturedAchievement,
  toggleDraftProfilePhoto,
  toggleDraftProfileRanking,
  toggleDraftProfileXp,
} from './shareCardModel';

const ROOT_DIR = path.resolve(process.cwd());

test('MAX_FEATURED_ACHIEVEMENTS is 4 and resolveFeaturedAchievements migrates 0..3 and blocks locked ones', () => {
  assert.equal(MAX_FEATURED_ACHIEVEMENTS, 4);

  const sampleUnlocked = ALL_ACHIEVEMENTS.slice(0, 6).map((a) => a.id);
  const lockedId = ALL_ACHIEVEMENTS[10].id;

  // Backward compatibility: existing selection of 3 items is preserved intact
  const existing3 = resolveFeaturedAchievements(sampleUnlocked.slice(0, 3), sampleUnlocked);
  assert.equal(existing3.length, 3);

  // New capacity: allows 4 unlocked achievements, ignoring duplicates, locked items, and 5th item
  const resolved = resolveFeaturedAchievements(
    [
      sampleUnlocked[0],
      sampleUnlocked[1],
      lockedId,
      sampleUnlocked[1],
      sampleUnlocked[2],
      sampleUnlocked[3],
      sampleUnlocked[4],
    ],
    sampleUnlocked,
  );
  assert.equal(resolved.length, 4);
  assert.deepEqual(
    resolved.map((a) => a.id),
    sampleUnlocked.slice(0, 4),
  );
  assert.ok(!resolved.some((a) => a.id === lockedId));
});

test('conflict resolver and leaderboard sync preserve up to 4 featured achievements', () => {
  const sampleUnlocked = ALL_ACHIEVEMENTS.slice(0, 6).map((a) => a.id);
  const base = createInitialState();
  base.unlockedAchievementIds = sampleUnlocked;
  base.featuredAchievementIds = sampleUnlocked.slice(0, 3);

  const local = {
    ...base,
    featuredAchievementIds: sampleUnlocked.slice(0, 5), // 5th must be capped cleanly to 4
  };
  const remote = {
    ...base,
    xp: base.xp + 25,
    featuredAchievementIds: sampleUnlocked.slice(0, 3),
  };

  const merged = mergeTeolearnStates(base, local, remote);
  assert.equal(merged.mergedState.featuredAchievementIds?.length, 4);
  assert.deepEqual(merged.mergedState.featuredAchievementIds, sampleUnlocked.slice(0, 4));

  const fp3 = computeLeaderboardSyncFingerprint({
    displayName: 'Maria',
    avatarId: 'neutral',
    visibility: 'visible',
    xp: 1200,
    rankBadgeLabel: 'Ferro III',
    rankTitle: 'Ferro III',
    readChapters: 10,
    completedLessons: 5,
    achievements: 6,
    streakDays: 3,
    studyDays: 4,
    featuredAchievementIds: sampleUnlocked.slice(0, 3),
  });
  const fp4 = computeLeaderboardSyncFingerprint({
    displayName: 'Maria',
    avatarId: 'neutral',
    visibility: 'visible',
    xp: 1200,
    rankBadgeLabel: 'Ferro III',
    rankTitle: 'Ferro III',
    readChapters: 10,
    completedLessons: 5,
    achievements: 6,
    streakDays: 3,
    studyDays: 4,
    featuredAchievementIds: sampleUnlocked.slice(0, 4),
  });
  assert.notEqual(fp3, fp4, 'Adding a 4th featured achievement must invalidate ranking sync fingerprint');

  const raw: RawLeaderboardEntry = {
    entryId: 'uid1_slot_1',
    displayName: 'Maria',
    avatarId: 'neutral',
    isAnonymous: false,
    xp: 1200,
    rankBadgeLabel: 'Ferro III',
    rankTitle: 'Ferro III',
    createdAtIso: '2026-01-10T12:00:00.000Z',
    featuredAchievementIds: sampleUnlocked.slice(0, 6),
  };
  const board = buildTop100Leaderboard([raw], { viewerEntryId: 'uid1_slot_1' });
  assert.equal(board[0].featuredAchievementIds.length, 4);
});

test('Firestore rules and blueprint allow up to 4 featuredAchievementIds', () => {
  const rules = fs.readFileSync(path.join(ROOT_DIR, 'firestore.rules'), 'utf8');
  const matches = rules.match(/featuredAchievementIds\.size\(\) <= 4/g) ?? [];
  assert.equal(matches.length, 2, 'Both study_data and leaderboard_entries must cap at <= 4');
  assert.ok(!rules.includes('featuredAchievementIds.size() <= 3'));

  const blueprint = fs.readFileSync(path.join(ROOT_DIR, 'firebase-blueprint.json'), 'utf8');
  assert.ok(!blueprint.includes('"featuredAchievementIds": { "type": "array", "maxItems": 3'));
  const bpMatches =
    blueprint.match(/"featuredAchievementIds": \{ "type": "array", "maxItems": 4/g) ?? [];
  assert.equal(bpMatches.length, 2);
});

test('buildProfileShareInput separates level/XP progress from ranking position and never leaks sensitive data', () => {
  const state = createInitialState();
  const unlockedIds = ALL_ACHIEVEMENTS.slice(0, 5).map((a) => a.id);
  state.profile.name = 'Ana Oliveira';
  state.profile.birthDate = '1994-07-18';
  state.xp = 180;
  state.unlockedAchievementIds = unlockedIds;
  state.featuredAchievementIds = [...unlockedIds.slice(0, 4), ALL_ACHIEVEMENTS[12].id];
  state.christianFormationDiary = [
    {
      id: 'd-secret',
      topicId: 'amor',
      date: '2026-12-01',
      title: 'Diário pessoal',
      content: 'SEGREDO_PRIVADO_DIARIO_NAO_VAZAR',
      createdAtIso: '2026-12-01T12:00:00.000Z',
    },
  ];
  state.religiousPreference = {
    traditionId: 'evangelico',
    denominationId: 'batista',
    visibility: 'private',
    updatedAtIso: '2026-12-20T12:00:00.000Z',
  };

  const rankingRaw: RawLeaderboardEntry = {
    entryId: 'uid_ana_slot_1',
    displayName: 'Ana Oliveira',
    avatarId: 'neutral',
    isAnonymous: false,
    xp: 180,
    rankBadgeLabel: 'Ferro V',
    rankTitle: 'Ferro V',
    createdAtIso: '2026-10-01T12:00:00.000Z',
  };
  const [rankingEntry] = buildTop100Leaderboard([rankingRaw], { viewerEntryId: 'uid_ana_slot_1' });

  const input = buildProfileShareInput({
    state,
    displayName: 'Ana Oliveira',
    avatarPhotoUrl: 'https://lh3.googleusercontent.com/a/ana-photo',
    rankingEntry,
    rankingFetchedAtMs: Date.UTC(2026, 11, 29, 12, 0, 0),
  });

  assert.equal(input.visualKind, 'profile');
  assert.ok(input.visualData?.xpLabel?.includes('180 XP'));
  assert.equal(typeof input.visualData?.levelProgressPercent, 'number');
  assert.ok(
    input.visualData?.xpRemainingLabel && input.visualData.xpRemainingLabel.length > 0,
    'Should include honest remaining XP / status text',
  );
  assert.equal(input.visualData?.positionNumber, 1);
  assert.equal(input.visualData?.rankingTierLabel, 'Pódio Top 3');
  assert.equal(input.visualData?.rankingUpdatedLabel, 'Em cache · 29/12');
  assert.equal(input.visualData?.items?.length, 4, 'Should display 4 unlocked featured achievements');
  assert.ok(!input.visualData?.items?.some((it) => it.id === ALL_ACHIEVEMENTS[12].id));

  // Verify zero sensitive leakage in serialized input & composed text
  const draft = createShareStudioDraft(input);
  const composed = composeShareCard(draft);
  const blob = JSON.stringify({ input, composed });
  assert.ok(!blob.includes('SEGREDO_PRIVADO_DIARIO_NAO_VAZAR'));
  assert.ok(!blob.includes('1994-07-18'));
  assert.ok(!blob.toLowerCase().includes('batista'));
  assert.ok(!blob.toLowerCase().includes('evangelico'));
  assert.ok(!blob.toLowerCase().includes('email'));
});

test('buildProfileShareInput omits ranking position when unavailable, anonymous, or hidden (never invents position)', () => {
  const base = createInitialState();
  base.profile.name = 'Lucas Lima';
  base.xp = 450;

  // 1) No ranking entry available
  const noRank = buildProfileShareInput({ state: base, rankingEntry: null });
  assert.equal(noRank.visualData?.positionNumber, null);
  assert.equal(noRank.visualData?.positionLabel, '');
  assert.equal(noRank.visualData?.rankingTierLabel, '');

  // 2) Anonymous ranking visibility
  const [entry] = buildTop100Leaderboard([
    {
      entryId: 'u_slot_1',
      displayName: 'Lucas Lima',
      avatarId: 'neutral',
      isAnonymous: false,
      xp: 450,
      rankBadgeLabel: 'Ferro V',
      rankTitle: 'Ferro V',
      createdAtIso: '2026-10-01T12:00:00.000Z',
    },
  ]);
  const anonState = { ...base, profile: { ...base.profile, rankingVisibility: 'anonymous' as const } };
  const anonInput = buildProfileShareInput({ state: anonState, rankingEntry: entry });
  assert.equal(anonInput.visualData?.positionNumber, null);
  assert.equal(anonInput.visualData?.positionLabel, '');

  // 3) User chose hideRankingBadgeOnProfile
  const hiddenState = { ...base, profile: { ...base.profile, hideRankingBadgeOnProfile: true } };
  const hiddenInput = buildProfileShareInput({ state: hiddenState, rankingEntry: entry });
  assert.equal(hiddenInput.visualData?.positionNumber, null);
  assert.equal(hiddenInput.visualData?.positionLabel, '');
});

test('profile share card customization toggles modify only preview draft and never mutate real profile state', () => {
  const state = createInitialState();
  const unlockedIds = ALL_ACHIEVEMENTS.slice(0, 4).map((a) => a.id);
  state.profile.name = 'Gabriel Costa';
  state.xp = 500;
  state.unlockedAchievementIds = unlockedIds;
  state.featuredAchievementIds = unlockedIds;

  const [entry] = buildTop100Leaderboard([
    {
      entryId: 'g_slot_1',
      displayName: 'Gabriel Costa',
      avatarId: 'neutral',
      isAnonymous: false,
      xp: 500,
      rankBadgeLabel: 'Ferro IV',
      rankTitle: 'Ferro IV',
      createdAtIso: '2026-10-01T12:00:00.000Z',
    },
  ]);

  const input = buildProfileShareInput({
    state,
    avatarPhotoUrl: 'https://lh3.googleusercontent.com/a/gabriel',
    rankingEntry: entry,
  });

  const initial = createShareStudioDraft(input);
  assert.equal(initial.includeProfilePhoto, true);
  assert.equal(initial.showProfileXp, true);
  assert.equal(initial.showProfileRanking, true);
  assert.equal(initial.selectedAchievementIds.length, 4);
  assert.equal(isShareDraftModified(initial), false);

  let next = toggleDraftProfilePhoto(initial);
  next = toggleDraftProfileXp(next);
  next = toggleDraftProfileRanking(next);
  next = toggleDraftFeaturedAchievement(next, unlockedIds[0]);
  next = toggleDraftFeaturedAchievement(next, unlockedIds[2]);

  assert.equal(isShareDraftModified(next), true);
  const composed = composeShareCard(next);
  assert.equal(composed.visualData.avatarPhotoUrl, null);
  assert.equal(composed.visualData.xpLabel, '');
  assert.equal(composed.visualData.levelProgressPercent, null);
  assert.equal(composed.visualData.positionNumber, null);
  assert.equal(composed.visualData.positionLabel, '');
  assert.equal(composed.visualData.items.length, 2);
  assert.ok(!composed.copyableText.includes('500 XP'));
  assert.ok(!composed.copyableText.includes('#1 no Ranking Global'));

  // Original state untouched
  assert.equal(state.featuredAchievementIds.length, 4);
  assert.equal(state.xp, 500);

  // Reset restores every single preview toggle cleanly
  const restored = resetShareDraft(next);
  assert.equal(isShareDraftModified(restored), false);
  assert.equal(restored.includeProfilePhoto, true);
  assert.equal(restored.showProfileXp, true);
  assert.equal(restored.showProfileRanking, true);
  assert.equal(restored.selectedAchievementIds.length, 4);
});

test('profile card builds cleanly across 1:1, 9:16, and 4:5 formats with and without photo', () => {
  const state = createInitialState();
  state.profile.name = 'Helena Souza';
  state.xp = 240;
  state.unlockedAchievementIds = ALL_ACHIEVEMENTS.slice(0, 4).map((a) => a.id);
  state.featuredAchievementIds = ALL_ACHIEVEMENTS.slice(0, 4).map((a) => a.id);

  const withoutPhoto = buildProfileShareInput({ state, avatarPhotoUrl: null });
  for (const format of ['square', 'stories', 'feed'] as const) {
    const draft = createShareStudioDraft(withoutPhoto, { preferredFormat: format });
    const card = composeShareCard(draft);
    assert.equal(card.format, format);
    assert.equal(card.visualData.avatarPhotoUrl, null);
    assert.equal(card.visualData.items.length, 4);
    assert.ok(card.displayHost.includes('tevok.vercel.app'));
    assert.ok(card.copyableText.includes('tevok.vercel.app'));
  }
});

test('buildProfileShareInput reports accurate XP-authoritative division and remaining XP to next rank', () => {
  const state = createInitialState();
  state.xp = 15000; // Prata I (14.700 -> 16.500 XP)
  const input = buildProfileShareInput({ state });
  assert.equal(input.visualData?.rankTitle, 'Prata I');
  assert.equal(input.visualData?.blockedByMastery, false);
  assert.equal(input.visualData?.nextLevelLabel, 'Ouro V');
  assert.ok(input.visualData?.xpRemainingLabel?.includes('1.500'));
});
