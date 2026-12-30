import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ACHIEVEMENTS,
  evaluateAllAchievementIds,
  getAchievementById,
} from '../data/achievementsData';
import { ALL_COLLECTIBLES } from '../data/collectiblesRegistry';
import { GIFT_SELF_ASSESSMENT } from '../data/giftsData';
import { getAdaptedLearningTrails } from '../data/learningTrailsV040';
import { getChapterTestamentMap } from '../engine/bibleLibrary';
import {
  computeAdaptiveDailyGoalSuggestions,
  evaluateDailyGoalsProgress,
  getEffectiveDailyGoalConfig,
  getRecommendedNextDailyTask,
} from '../engine/dailyGoals';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  isWithinQuietHours,
  NOTIFICATION_CATEGORY_META,
  sanitizeNotificationPreferences,
} from '../engine/notificationPrefs';
import {
  buildSmartNotifications,
  shouldTriggerPeriodicNudge,
} from '../engine/notificationsEngine';
import { createInitialState } from '../engine/storage';
import { buildAdminIntegrityReport } from './adminIntegrity';
import { recommendEssentialStudy } from './schoolRecommendations';

test('v0.4.8 Notification preferences sanitize cleanly and support midnight-wrapping quiet hours', () => {
  const defaults = sanitizeNotificationPreferences(undefined);
  assert.equal(defaults.enabled, true);
  assert.equal(defaults.frequency, 'equilibrada');
  assert.equal(defaults.groupMode, 'grouped');
  assert.equal(NOTIFICATION_CATEGORY_META.length, 7);

  // Midnight-wrapping window: 22:00 → 07:00
  const prefs = sanitizeNotificationPreferences({
    ...DEFAULT_NOTIFICATION_PREFERENCES,
    quietHoursEnabled: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  });
  assert.equal(isWithinQuietHours(prefs, new Date('2026-12-27T23:15:00')), true);
  assert.equal(isWithinQuietHours(prefs, new Date('2026-12-27T04:30:00')), true);
  assert.equal(isWithinQuietHours(prefs, new Date('2026-12-27T14:00:00')), false);

  // Disabled master toggle blocks periodic nudges
  const disabled = sanitizeNotificationPreferences({ enabled: false });
  assert.equal(isWithinQuietHours(disabled, new Date('2026-12-27T14:00:00')), true);
});

test('v0.4.8 Notifications engine covers Formação Cristã, Colecionáveis, Conquistas, Tarefas, Estudos and respects preferences', () => {
  const state = createInitialState();
  const todayStr = '2026-12-27';

  state.christianFormationProgress = {
    startedJourneyIds: ['fj-humildade'],
    completedJourneyIds: [],
    completedTopicIds: ['ft-hum-1'],
    completedChallengeIds: [],
    personalGoals: [],
    selfReflections: [],
  };
  const firstCollectibleId = ALL_COLLECTIBLES[0].id;
  state.collectiblesData = {
    migrationVersion: 1,
    unlockedIds: [firstCollectibleId],
    savedIds: [],
    reviewedIds: [],
    recentUnlocks: [{ id: firstCollectibleId, unlockedAt: `${todayStr}T10:00:00.000Z`, sourceModule: 'termos' }],
  };
  state.unlockedAchievementIds = ['ach-fc-topic-1'];
  state.achievementUnlockDates = { 'ach-fc-topic-1': todayStr };

  const notifications = buildSmartNotifications(state, { todayStr });
  const groupCats = new Set(notifications.map((n) => n.groupCategory));

  assert.ok(groupCats.has('tarefas_diarias'), 'Should include tarefas_diarias notification');
  assert.ok(groupCats.has('formacao'), 'Should include formacao notification');
  assert.ok(groupCats.has('colecionaveis'), 'Should include colecionaveis notification');
  assert.ok(groupCats.has('conquistas'), 'Should include conquistas unlocked-today notification');
  assert.ok(groupCats.has('estudos'), 'Should include estudos notification');
  assert.ok(groupCats.has('novidades'), 'Should include novidades notification before personalization');

  // Category filter disables Colecionáveis cleanly
  state.preferences.notificationSettings = sanitizeNotificationPreferences({
    categories: {
      ...DEFAULT_NOTIFICATION_PREFERENCES.categories,
      colecionaveis: false,
    },
  });
  const withoutCollectibles = buildSmartNotifications(state, { todayStr });
  assert.equal(withoutCollectibles.some((n) => n.groupCategory === 'colecionaveis'), false);

  // Silenciosa suppresses periodic nudges; Essencial drops low-priority items
  state.preferences.notificationSettings = sanitizeNotificationPreferences({
    frequency: 'essencial',
  });
  const essentialOnly = buildSmartNotifications(state, { todayStr });
  assert.equal(essentialOnly.some((n) => n.priority === 'low'), false);

  state.preferences.notificationSettings = sanitizeNotificationPreferences({
    frequency: 'silenciosa',
  });
  assert.equal(shouldTriggerPeriodicNudge(state, notifications, new Date(`${todayStr}T14:00:00`)), false);
});

test('v0.4.8 Achievements catalog has 366 items (<= 400 cap) and unlocks all new Formação Cristã milestones', () => {
  assert.equal(ALL_ACHIEVEMENTS.length, 366);
  assert.ok(ALL_ACHIEVEMENTS.length <= 400);

  const state = createInitialState();
  const fcTopics = Array.from({ length: 15 }, (_, i) => `fc-t-${i + 1}`);
  state.christianFormationProgress = {
    startedJourneyIds: ['fj-humildade', 'fj-lideranca-servidora', 'fj-maturidade-espiritual', 'fj-a', 'fj-b'],
    completedJourneyIds: ['fj-humildade', 'fj-lideranca-servidora', 'fj-maturidade-espiritual', 'fj-a', 'fj-b'],
    completedTopicIds: fcTopics,
    completedChallengeIds: ['c-1', 'c-2', 'c-3', 'c-4', 'c-5'],
    personalGoals: [],
    selfReflections: [
      { topicId: 'fc-t-1', practiceStage: 2, personalCommitment: 'Refletido', date: '2026-12-27' },
    ],
  };

  const unlocked = evaluateAllAchievementIds(state, getChapterTestamentMap());
  for (const id of [
    'ach-fc-journey-start-1',
    'ach-fc-challenge-1',
    'ach-fc-sequence-1',
    'ach-fc-topic-15',
    'ach-fc-theme-humildade',
    'ach-fc-theme-lideranca',
    'ach-fc-theme-maturidade',
    'ach-fc-journey-5',
    'ach-fc-challenge-5',
  ]) {
    assert.ok(unlocked.includes(id), `Expected achievement ${id} to unlock`);
    assert.ok(getAchievementById(id), `Expected getAchievementById(${id}) to resolve`);
  }
});

test('v0.4.8 Daily Tasks begin exclusively with 3 calm core tasks and adapt cleanly when personalized', () => {
  const fresh = createInitialState();
  const todayStr = '2026-12-27';

  const config = getEffectiveDailyGoalConfig(fresh);
  const evaluation = evaluateDailyGoalsProgress(fresh, todayStr);

  assert.equal(evaluation.totalCount, 3, 'Unconfigured profile must start with strictly 3 core daily tasks');
  assert.deepEqual(
    evaluation.enabledItems.map((i) => i.id),
    ['oracao', 'proverbios', 'quizzes'],
  );
  assert.equal(config.personalizedByUser, false);
  assert.equal(getRecommendedNextDailyTask(evaluation)?.id, 'oracao');

  // Completing Oração advances suggestion to Provérbios
  fresh.dailyPsalmPrayedDates = [todayStr];
  const afterPrayer = evaluateDailyGoalsProgress(fresh, todayStr);
  assert.equal(afterPrayer.completedCount, 1);
  assert.equal(getRecommendedNextDailyTask(afterPrayer)?.id, 'proverbios');

  // Personalizing with focusInterests suggests aligned modules without forcing them until saved
  const suggestion = computeAdaptiveDailyGoalSuggestions(fresh, ['formacao_crista', 'dons_ministerio']);
  assert.ok(suggestion.recommendedModuleIds.includes('formacao_crista'));
  assert.ok(suggestion.recommendedModuleIds.includes('dons'));
});

test('v0.4.8 focusInterests adapt Estudo Essencial and Trilha da História while preserving active continuity', () => {
  // 1. História Bíblica interest elevates AT historical studies & História de Israel trail
  const histState = createInitialState();
  histState.dailyGoalConfig = {
    ...getEffectiveDailyGoalConfig(histState),
    focusInterests: ['historia_biblica'],
    personalizedByUser: true,
  };

  const essentialHist = recommendEssentialStudy(histState);
  assert.equal(essentialHist.targetModule, 'escola_at');
  assert.equal(essentialHist.interestTag, 'História Bíblica');

  const trails = getAdaptedLearningTrails(histState);
  const israelTrail = trails.find((t) => t.id === 'trail-historia-israel');
  assert.ok(israelTrail);
  assert.equal(israelTrail.matchedByInterest, true);

  // 2. Formação Cristã interest elevates Formação Cristã in Estudo Essencial when no NT book is mid-way
  const fcState = createInitialState();
  fcState.dailyGoalConfig = {
    ...getEffectiveDailyGoalConfig(fcState),
    focusInterests: ['formacao_crista'],
    personalizedByUser: true,
  };
  const essentialFc = recommendEssentialStudy(fcState);
  assert.equal(essentialFc.targetModule, 'formacao_crista');
  assert.equal(essentialFc.interestTag, 'Formação Cristã');

  // 3. Mid-book NT continuity always takes precedence over focusInterests
  fcState.completedUnitIds = ['nt-rom'];
  const midBook = recommendEssentialStudy(fcState);
  assert.equal(midBook.targetModule, 'escola_nt');
  assert.ok(midBook.title.startsWith('Romanos'));
});

test('v0.4.8 Gift affinity assessment questions and Admin Integrity Report remain valid', () => {
  assert.ok(GIFT_SELF_ASSESSMENT.length >= 12);
  const report = buildAdminIntegrityReport(createInitialState());
  assert.equal(report.healthy, true);
  assert.equal(report.counts.achievements, 366);
});
