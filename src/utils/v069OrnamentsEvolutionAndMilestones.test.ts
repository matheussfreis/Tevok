import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_TIERS,
  HISTORY_TIERS,
  computeAccountAgeSnapshot,
  countVerifiedActiveDays,
  extractVerifiedActiveStudyDates,
  isHistoryTierReached,
  resolveAuthenticAccountCreationDateKey,
} from '../config/prestigeOrnaments';
import {
  ALL_ACHIEVEMENTS,
  evaluateAllAchievementIds,
  getAchievementById,
  getAchievementProgress,
} from '../data/achievementsData';
import {
  ALL_PROFILE_FRAMES,
  COMMUNITY_PROFILE_FRAMES,
  FUTURE_SUBSCRIBER_PROFILE_FRAMES,
  getProfileFrameById,
  isSafeEquippedFrameId,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
  resolvePublicLeaderboardFrame,
} from './profileFrames';
import { createInitialState } from '../engine/storage';
import { getChapterTestamentMap } from '../engine/bibleLibrary';
import { reconcileStudyProgressAndRewards } from './studyProgressReconciliation';
import { isPrestigeStyledFrame } from '../components/PrestigeFrameGeometry';

test('v0.6.9 #1: Active Days thresholds (3..365), deduplication, and strict anti-app-open/anti-streak rules', () => {
  assert.deepEqual(
    ACTIVITY_TIERS.map((t) => t.minDays),
    [3, 7, 15, 30, 60, 180, 365],
  );

  // Bare app open (onboardingComplete + lastActiveDate + passive achievement_unlocked event) + inflated streakDays MUST yield 0 active days
  const bareState = createInitialState();
  bareState.profile.onboardingComplete = true;
  bareState.lastActiveDate = '2026-12-30';
  bareState.streakDays = 42;
  bareState.learningEvents = [
    {
      id: 'ev-passive-1',
      kind: 'achievement_unlocked',
      title: 'Conquista passiva',
      origin: 'sistema',
      refId: 'ach-passive-1',
      status: 'concluido',
      date: '2026-12-30T10:00:00.000Z',
    },
  ];
  assert.equal(countVerifiedActiveDays(bareState, 'America/Sao_Paulo'), 0);

  // Multiple different activities inside the SAME civil calendar day must collapse to exactly 1 active day
  const singleDayMultiActivity = createInitialState();
  singleDayMultiActivity.activeStudyDates = ['2026-12-10'];
  singleDayMultiActivity.proverbsCompletedDates = ['2026-12-10'];
  singleDayMultiActivity.dailyPsalmPrayedDates = ['2026-12-10'];
  singleDayMultiActivity.attempts = [
    {
      id: 'att-1',
      questionId: 'q-1',
      category: 'Evangelhos',
      competency: 'compreensao',
      outcome: 'correct',
      selectedIndex: 0,
      source: 'quiz',
      timestamp: '2026-12-10T14:00:00.000Z',
    },
  ];
  singleDayMultiActivity.dailyReadingDone = { '2026-12-10': ['mat-1'] };
  singleDayMultiActivity.dailyActivityCounts = { '2026-12-10': { quizzes: 2, reading: 1 } };
  assert.deepEqual(
    extractVerifiedActiveStudyDates(singleDayMultiActivity, 'UTC'),
    ['2026-12-10'],
  );
  assert.equal(countVerifiedActiveDays(singleDayMultiActivity, 'UTC'), 1);

  // Non-existent civil dates like Feb 30 or month 13 must be rejected cleanly
  const badDatesState = createInitialState();
  badDatesState.activeStudyDates = ['2026-02-30', '2026-13-01', '2026-02-28'];
  assert.deepEqual(extractVerifiedActiveStudyDates(badDatesState, 'UTC'), ['2026-02-28']);
});

test('v0.6.9 #2: All 7 Active Days tiers unlock cascadingly, preserve 0 XP, and unlock corresponding frames', () => {
  const testamentMap = getChapterTestamentMap();

  for (const tier of ACTIVITY_TIERS) {
    const ach = getAchievementById(tier.achievementId);
    assert.ok(ach, `Missing achievement ${tier.achievementId}`);
    assert.equal(ach.xpReward, 0, `${tier.achievementId} must grant 0 XP`);
    assert.ok(ach.iconKey?.startsWith('act_'));

    const state = createInitialState();
    state.activeStudyDates = Array.from({ length: tier.minDays }, (_, idx) => {
      const dt = new Date(Date.UTC(2025, 0, 1 + idx));
      return dt.toISOString().slice(0, 10);
    });

    const unlockedIds = evaluateAllAchievementIds(state, testamentMap);
    for (const prev of ACTIVITY_TIERS.filter((t) => t.level <= tier.level)) {
      assert.ok(
        unlockedIds.includes(prev.achievementId),
        `Expected ${prev.achievementId} unlocked at ${tier.minDays} active days`,
      );
    }
    for (const next of ACTIVITY_TIERS.filter((t) => t.level > tier.level)) {
      assert.equal(
        unlockedIds.includes(next.achievementId),
        false,
        `Did NOT expect ${next.achievementId} unlocked at ${tier.minDays} active days`,
      );
    }

    const inventory = resolveProfileFrameInventory({
      xp: 0,
      unlockedAchievementIds: unlockedIds,
      activityState: state,
      accountProfile: state.profile,
    });
    assert.equal(inventory.countsByCategory.atividade.unlocked, tier.level);
    assert.equal(inventory.unlockedFrameIds.includes(tier.frameId), true);
  }
});

test('v0.6.9 #3: Account Age uses immutable creation dates (ignores birthDate) with leap-year & Feb 29 anniversary accuracy', () => {
  assert.deepEqual(
    HISTORY_TIERS.map((t) => `${t.thresholdValue}${t.thresholdType === 'days' ? 'd' : 'y'}`),
    ['3d', '7d', '15d', '30d', '60d', '180d', '1y', '2y', '3y', '4y', '5y', '10y'],
  );

  // Changing mutable birthDate must NEVER grant account age
  const birthDateSpoof = createInitialState();
  birthDateSpoof.profile.birthDate = '1990-01-01';
  birthDateSpoof.profile.createdLocalDate = undefined;
  birthDateSpoof.profile.joinedAt = '';
  assert.equal(resolveAuthenticAccountCreationDateKey(birthDateSpoof.profile, 'UTC'), null);
  const spoofSnap = computeAccountAgeSnapshot(
    birthDateSpoof.profile,
    new Date('2026-12-30T12:00:00Z'),
    'UTC',
  );
  assert.equal(spoofSnap.elapsedDays, 0);
  assert.equal(spoofSnap.elapsedYears, 0);

  // Feb 29 leap-day creation: on Feb 28 of non-leap year 2025 -> still 0 years (365 days), on Mar 1 2025 -> 1 full year!
  const feb29Profile = {
    createdLocalDate: '2024-02-29',
    joinedAt: '2024-02-29T10:00:00.000Z',
    onboardingComplete: true,
  };
  const onFeb28 = computeAccountAgeSnapshot(feb29Profile, new Date('2025-02-28T12:00:00Z'), 'UTC');
  assert.equal(onFeb28.elapsedDays, 365);
  assert.equal(onFeb28.elapsedYears, 0, 'Must NOT unlock 1y before Feb 29/Mar 1 anniversary in 365-day calculation');

  const onMar1 = computeAccountAgeSnapshot(feb29Profile, new Date('2025-03-01T12:00:00Z'), 'UTC');
  assert.equal(onMar1.elapsedDays, 366);
  assert.equal(onMar1.elapsedYears, 1, 'Mar 1 must grant exact 1-year anniversary for Feb 29 creation');

  // Non-leap 10-year exact anniversary (must NOT trigger early due to 2020/2024/2028 leap days)
  const jan10Profile = {
    createdLocalDate: '2016-05-15',
    joinedAt: '2016-05-15T08:00:00.000Z',
    onboardingComplete: true,
  };
  const before10y = computeAccountAgeSnapshot(jan10Profile, new Date('2026-05-14T12:00:00Z'), 'UTC');
  assert.equal(before10y.elapsedYears, 9);
  const on10y = computeAccountAgeSnapshot(jan10Profile, new Date('2026-05-15T12:00:00Z'), 'UTC');
  assert.equal(on10y.elapsedYears, 10);
  const hist12 = HISTORY_TIERS[11];
  assert.equal(isHistoryTierReached(hist12, before10y), false);
  assert.equal(isHistoryTierReached(hist12, on10y), true);
});

test('v0.6.9 #4: Account Age unlocks automatically on sync/reconciliation with 0 XP and zero duplicate unlocks', () => {
  const tenYearsAgo = new Date();
  tenYearsAgo.setUTCFullYear(tenYearsAgo.getUTCFullYear() - 10);
  tenYearsAgo.setUTCDate(tenYearsAgo.getUTCDate() - 2);
  const tenYearsKey = tenYearsAgo.toISOString().slice(0, 10);

  const state = createInitialState();
  state.profile.createdLocalDate = tenYearsKey;
  state.profile.joinedAt = `${tenYearsKey}T12:00:00.000Z`;
  state.xp = 0;

  const firstPass = reconcileStudyProgressAndRewards(state, {}, {
    todayStr: new Date().toISOString().slice(0, 10),
  });
  assert.equal(firstPass.changed, true);
  assert.equal(firstPass.xpGranted, 0, 'Account Age achievements must grant 0 XP');
  assert.equal(firstPass.nextState.xp, 0);

  for (const tier of HISTORY_TIERS) {
    assert.ok(
      firstPass.nextState.unlockedAchievementIds.includes(tier.achievementId),
      `Expected ${tier.achievementId} auto-unlocked`,
    );
    const ach = getAchievementById(tier.achievementId);
    assert.equal(ach?.xpReward, 0);
    assert.ok(ach?.iconKey?.startsWith('hist_'));
  }

  // Second pass must be completely idempotent with zero new unlocks or duplicate achievements
  const secondPass = reconcileStudyProgressAndRewards(firstPass.nextState, {}, {
    todayStr: new Date().toISOString().slice(0, 10),
  });
  assert.equal(secondPass.changed, false);
  assert.equal(secondPass.unlockedAchievementIds.length, 0);
  assert.equal(countVerifiedActiveDays(firstPass.nextState, 'UTC'), 0, 'Account-age login unlock must NOT count as active study day');
});

test('v0.6.9 #5: Elevated special frames (Líder I, Mestre III..I, Assinantes, Alpha/Beta) + global Comum simplification + catalog caps', () => {
  assert.equal(ALL_ACHIEVEMENTS.length, 385);
  assert.ok(ALL_ACHIEVEMENTS.length <= 400);
  assert.equal(ALL_PROFILE_FRAMES.length, 86);
  assert.ok(ALL_PROFILE_FRAMES.length <= 120);

  const lider1 = getProfileFrameById('frame:rank:lider_1');
  const mestre3 = getProfileFrameById('frame:rank:mestre_3');
  const mestre2 = getProfileFrameById('frame:rank:mestre_2');
  const mestre1 = getProfileFrameById('frame:rank:mestre_1');
  assert.equal(lider1?.ornamentStyle, 'lider_sovereign');
  assert.equal(mestre3?.ornamentStyle, 'celestial_crown');
  assert.equal(mestre2?.ornamentStyle, 'mestre_grand_2');
  assert.equal(mestre1?.ornamentStyle, 'mestre_supreme_1');
  assert.notEqual(mestre3?.ornamentLevel, mestre2?.ornamentLevel);
  assert.notEqual(mestre2?.ornamentLevel, mestre1?.ornamentLevel);
  assert.ok(lider1 && isPrestigeStyledFrame(lider1));
  assert.ok(mestre2 && isPrestigeStyledFrame(mestre2));
  assert.ok(mestre1 && isPrestigeStyledFrame(mestre1));

  // Assinantes remain distinct & future-locked without payment integration
  assert.equal(FUTURE_SUBSCRIBER_PROFILE_FRAMES.length, 2);
  const sub1 = FUTURE_SUBSCRIBER_PROFILE_FRAMES[0];
  const sub2 = FUTURE_SUBSCRIBER_PROFILE_FRAMES[1];
  assert.equal(sub1.ornamentStyle, 'subscriber_editorial');
  assert.equal(sub2.ornamentStyle, 'subscriber_imperial');
  assert.equal(sub1.isFutureSubscriber, true);
  assert.equal(sub2.isFutureSubscriber, true);
  assert.equal(isSafeEquippedFrameId(sub1.id), false);
  assert.equal(isSafeEquippedFrameId(sub2.id), false);

  // Alpha Test & Beta Test elevated with verified-only lock
  const alpha = COMMUNITY_PROFILE_FRAMES.find((f) => f.id === 'frame:community:alpha');
  const beta = COMMUNITY_PROFILE_FRAMES.find((f) => f.id === 'frame:community:beta');
  assert.equal(alpha?.ornamentStyle, 'community_alpha_relic');
  assert.equal(beta?.ornamentStyle, 'community_beta_seal');
  assert.ok(alpha && isPrestigeStyledFrame(alpha));
  assert.ok(beta && isPrestigeStyledFrame(beta));

  // Global hierarchy simplification: Comum frames stay strictly subtle (ornamentLevel === 1..2)
  const ferro1 = getProfileFrameById('frame:rank:ferro_1');
  const ferro5 = getProfileFrameById('frame:rank:ferro_5');
  assert.equal(ferro1?.ornamentLevel, 1);
  assert.equal(ferro5?.ornamentLevel, 1);

  // Public leaderboard visibility works for active days & history frames too
  const pubAct = resolvePublicLeaderboardFrame({
    equippedFrameId: 'frame:activity:level_7',
    xp: 500,
    position: 12,
    isAnonymous: false,
  });
  const pubHist = resolvePublicLeaderboardFrame({
    equippedFrameId: 'frame:history:level_12',
    xp: 500,
    position: 12,
    isAnonymous: false,
  });
  assert.equal(pubAct?.id, 'frame:activity:level_7');
  assert.equal(pubHist?.id, 'frame:history:level_12');

  // Forging active days or history frame IDs via persistedUnlockedFrameIds alone fails without evidence
  const forged = resolveProfileFrameInventory({
    xp: 0,
    persistedUnlockedFrameIds: ['frame:activity:level_7', 'frame:history:level_12'],
  });
  assert.equal(forged.unlockedFrameIds.includes('frame:activity:level_7'), false);
  assert.equal(forged.unlockedFrameIds.includes('frame:history:level_12'), false);
  const forgedEff = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:activity:level_7',
    inventory: forged,
  });
  assert.equal(forgedEff.activeFrameId, null);

  // Progress bars calculate cleanly
  const stateProg = createInitialState();
  stateProg.activeStudyDates = ['2026-12-01', '2026-12-02'];
  const actProg = getAchievementProgress('ach-activity-d7', stateProg);
  assert.equal(actProg?.current, 2);
  assert.equal(actProg?.target, 7);
});
