import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  ALL_FORMATION_TOPICS,
  createEmptyChristianFormationProgress,
  FORMATION_CATEGORIES,
  FORMATION_JOURNEYS,
  getExploredFormationCategoriesCount,
  getJourneyProgress,
  getRecommendedFormationStep,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import { FORMATION_TOTAL_STEPS } from '../data/christianFormationTypes';
import {
  ALL_COLLECTIBLES,
  COLLECTIBLE_CATEGORIES,
  COLLECTIBLES_BY_ID,
  filterCollectibles,
  getCollectibleIdForGlossaryTerm,
  getCollectibleIdForQuizFlashcard,
  getCollectiblesStats,
  markCollectibleReviewed,
  toggleSaveCollectible,
  unlockCollectible,
} from '../data/collectiblesRegistry';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { FLASHCARDS } from '../data/quizData';
import {
  computeAdaptiveDailyGoalSuggestions,
  DAILY_TASK_MODULE_REGISTRY,
  DAILY_TASK_XP_POLICY,
  evaluateDailyGoalsProgress,
  MAX_DAILY_HISTORY_DAYS,
  recordDailyModuleActivity,
  sanitizeDailyGoalConfig,
  summarizeDailyTaskHistory,
  upsertDailyTaskHistory,
} from '../engine/dailyGoals';
import { parseBibleReference } from '../engine/scriptureParser';
import { createInitialState } from '../engine/storage';
import { buildAdminIntegrityReport } from './adminIntegrity';
import {
  aggregateAnalyticsByPeriod,
  type AnalyticsUserDailyDoc,
  mergeAnalyticsEventIntoDailyDoc,
  sanitizeAnalyticsFeatureKey,
  sanitizeAnalyticsModuleId,
  shouldDeduplicateAnalyticsEvent,
  sortAggregatedModules,
} from './analyticsAggregation';
import {
  CURRENT_COLLECTIBLES_MIGRATION_VERSION,
  migrateLegacyFlashcardsToCollectibles,
} from './collectiblesMigration';

test('Formação Cristã ships 6 categories, 49 topics in 5 stages, 10 journeys, unique IDs, and 100% valid biblical references', () => {
  assert.equal(FORMATION_CATEGORIES.length, 6);
  assert.equal(ALL_FORMATION_TOPICS.length, 49);
  assert.equal(FORMATION_JOURNEYS.length, 10);
  assert.equal(FORMATION_TOTAL_STEPS, 5);

  const topicIds = new Set(ALL_FORMATION_TOPICS.map((t) => t.id));
  const challengeIds = new Set(ALL_FORMATION_TOPICS.map((t) => t.practicalExercise.challengeId));
  const journeyIds = new Set(FORMATION_JOURNEYS.map((j) => j.id));

  assert.equal(topicIds.size, ALL_FORMATION_TOPICS.length);
  assert.equal(challengeIds.size, ALL_FORMATION_TOPICS.length);
  assert.equal(journeyIds.size, FORMATION_JOURNEYS.length);

  for (const topic of ALL_FORMATION_TOPICS) {
    assert.ok(topic.understand.definition.trim().length > 10, `${topic.id} understand empty`);
    assert.ok(
      topic.biblicalFoundation.references.length >= 2,
      `${topic.id} must have >= 2 biblical references`,
    );
    for (const ref of topic.biblicalFoundation.references) {
      assert.ok(
        parseBibleReference(ref.reference),
        `${topic.id} invalid biblical ref: ${ref.reference}`,
      );
      assert.ok(ref.biblicalContext.trim().length > 5);
      assert.ok(ref.pedagogicalConnection.trim().length > 5);
    }
    assert.ok(topic.recognizeInPractice.scenarios.length >= 1);
    assert.ok(topic.practicalExercise.instruction.trim().length > 10);
    assert.ok(topic.finalReflection.questions.length >= 1);
  }

  for (const journey of FORMATION_JOURNEYS) {
    assert.ok(
      parseBibleReference(journey.anchorReference),
      `${journey.id} invalid anchorReference: ${journey.anchorReference}`,
    );
    assert.ok(journey.topicIds.length >= 3);
    for (const tid of journey.topicIds) {
      assert.ok(topicIds.has(tid), `${journey.id} references unknown topic ${tid}`);
    }
  }
});

test('Formação Cristã allows free exploration across journeys, derives completion cleanly, and recommends next steps', () => {
  const empty = createEmptyChristianFormationProgress();
  const initialRec = getRecommendedFormationStep(empty);
  assert.ok(initialRec.topic.id);

  // User explores topics across different journeys out of order (no sequential lock)
  const firstJourney = FORMATION_JOURNEYS[0];
  const normalized = normalizeFormationProgress({
    completedTopicIds: [...firstJourney.topicIds, 'fc-disciplina', 'invalid-topic-id'],
    personalGoals: [
      {
        id: 'goal-1',
        title: 'Praticar escuta ativa em família',
        categoryId: 'relacionamentos',
        completed: false,
        createdAtIso: '2026-12-27T10:00:00.000Z',
      },
    ],
    selfReflections: [
      {
        topicId: 'fc-humildade',
        date: '2026-12-27',
        practiceStage: 2,
        personalCommitment: 'Ouvir antes de responder hoje.',
      },
    ],
  });

  assert.ok(normalized.completedJourneyIds.includes(firstJourney.id));
  assert.ok(normalized.startedJourneyIds.includes('fj-disciplina'));
  assert.equal(normalized.completedTopicIds.includes('invalid-topic-id'), false);
  assert.equal(getExploredFormationCategoriesCount(normalized) >= 1, true);

  const jSummary = getJourneyProgress(firstJourney, normalized);
  assert.equal(jSummary.isCompleted, true);
  assert.equal(jSummary.percent, 100);
});

test('Customizable Daily Tasks support 14 modules, partial/full evaluation, 30-day history cap, non-intrusive suggestions, and module_only XP policy', () => {
  assert.equal(DAILY_TASK_MODULE_REGISTRY.length, 14);
  assert.equal(DAILY_TASK_XP_POLICY, 'module_only');
  assert.equal(MAX_DAILY_HISTORY_DAYS, 30);

  // Legacy migration & bounds sanitization
  const sanitized = sanitizeDailyGoalConfig({
    chaptersPerDay: 99,
    studiesPerDay: 0,
    quickStudiesPerDay: 3,
    flashcardReviewsPerDay: 5,
    quizzesPerDay: 4,
    proverbsEnabled: true,
    psalmPrayerEnabled: false,
    autoRecommend: false,
  });
  assert.equal(sanitized.chaptersPerDay, 10);
  assert.equal(sanitized.studiesPerDay, 0);
  assert.equal(sanitized.moduleTasks?.biblia.target, 10);
  assert.equal(sanitized.moduleTasks?.escola_nt.enabled, false);
  assert.equal(sanitized.moduleTasks?.estudos_rapidos.target, 3);
  assert.equal(sanitized.moduleTasks?.oracao.enabled, false);

  // Enable Formação Cristã with target 2, record partial activity (1) and complete Bible (10)
  const customConfig = sanitizeDailyGoalConfig({
    ...sanitized,
    moduleTasks: {
      ...sanitized.moduleTasks,
      formacao_crista: { enabled: true, target: 2 },
    },
  });

  const base = createInitialState();
  let counts = recordDailyModuleActivity(base.dailyActivityCounts, '2026-12-27', 'formacao_crista', 1);
  counts = recordDailyModuleActivity(counts, '2026-12-27', 'biblia', 10);

  const stateWithProgress = {
    ...base,
    dailyGoalConfig: customConfig,
    dailyActivityCounts: counts,
    proverbsCompletedDates: ['2026-12-27'],
  };

  const evalResult = evaluateDailyGoalsProgress(stateWithProgress, '2026-12-27');
  assert.equal(evalResult.xpPolicy, 'module_only');
  assert.equal(evalResult.isCustomized, true);
  assert.ok(evalResult.partialCount >= 1, 'Expected Formação Cristã (1/2) to count as partial');
  assert.ok(evalResult.completedCount >= 2, 'Expected Bíblia & Provérbios to be completed');

  // 30-day history pruning check
  let history = base.dailyTaskHistory ?? [];
  for (let day = 1; day <= 35; day++) {
    const dateStr = `2026-11-${String(day).padStart(2, '0')}`;
    const validDate = day <= 30 ? dateStr : `2026-12-${String(day - 30).padStart(2, '0')}`;
    history = upsertDailyTaskHistory(history, evalResult, validDate);
  }
  assert.equal(history.length, 30);
  const summary7d = summarizeDailyTaskHistory(history, 7);
  assert.equal(summary7d.entries.length, 7);

  // Suggestions are non-intrusive and never overwrite state.dailyGoalConfig
  const beforeConfigSnapshot = JSON.stringify(stateWithProgress.dailyGoalConfig);
  const suggestion = computeAdaptiveDailyGoalSuggestions(stateWithProgress);
  assert.ok(suggestion.recommendedModuleIds.length >= 4);
  assert.ok(suggestion.leastExploredModuleIds.length >= 1);
  assert.equal(JSON.stringify(stateWithProgress.dailyGoalConfig), beforeConfigSnapshot);
});

test('Admin Module Analytics enforces privacy allowlist, deduplicates events, merges daily docs, and aggregates periods/sorts accurately', () => {
  assert.equal(sanitizeAnalyticsModuleId('escola'), 'escola_nt');
  assert.equal(sanitizeAnalyticsModuleId('formacao_crista'), 'formacao_crista');
  assert.equal(sanitizeAnalyticsModuleId('unknown_secret'), null);

  // Must block diary / reflection / PII feature keys
  assert.equal(sanitizeAnalyticsFeatureKey('diary_entry_text'), null);
  assert.equal(sanitizeAnalyticsFeatureKey('reflection_answer'), null);
  assert.equal(sanitizeAnalyticsFeatureKey('user_email'), null);
  assert.equal(sanitizeAnalyticsFeatureKey('tab_jornadas'), 'tab_jornadas');

  // Deduplication suppresses duplicates inside window and allows after window expires
  const seen = new Map<string, number>();
  assert.equal(shouldDeduplicateAnalyticsEvent(seen, 'module_open:formacao_crista', 1000, 15000), false);
  assert.equal(shouldDeduplicateAnalyticsEvent(seen, 'module_open:formacao_crista', 5000, 15000), true);
  assert.equal(shouldDeduplicateAnalyticsEvent(seen, 'module_open:formacao_crista', 20000, 15000), false);

  let doc: AnalyticsUserDailyDoc | null = null;
  doc = mergeAnalyticsEventIntoDailyDoc(doc, 'uid-user-1', '2026-12-27', {
    type: 'module_open',
    moduleId: 'formacao_crista',
  });
  doc = mergeAnalyticsEventIntoDailyDoc(doc, 'uid-user-1', '2026-12-27', {
    type: 'activity_start',
    moduleId: 'formacao_crista',
  });
  doc = mergeAnalyticsEventIntoDailyDoc(doc, 'uid-user-1', '2026-12-27', {
    type: 'activity_complete',
    moduleId: 'formacao_crista',
  });
  doc = mergeAnalyticsEventIntoDailyDoc(doc, 'uid-user-1', '2026-12-27', {
    type: 'feature_use',
    moduleId: 'formacao_crista',
    featureKey: 'tab_jornadas',
  });

  assert.ok(doc);
  assert.equal(doc!.docId, '2026-12-27_uid-user-1');
  assert.equal(doc!.modules.formacao_crista.opens, 1);
  assert.equal(doc!.modules.formacao_crista.starts, 1);
  assert.equal(doc!.modules.formacao_crista.completes, 1);
  assert.equal(doc!.modules.formacao_crista.features.tab_jornadas, 1);

  // Add second user & previous period doc to verify period comparisons & sorting
  const docDayBefore: AnalyticsUserDailyDoc = {
    docId: '2026-12-26_uid-user-1',
    dateKey: '2026-12-26',
    ownerUid: 'uid-user-1',
    updatedAtIso: '2026-12-26T12:00:00.000Z',
    modules: {
      formacao_crista: { opens: 2, starts: 2, completes: 1, abandons: 0, returns: 1, features: {} },
    },
  };
  const docPrevPeriod: AnalyticsUserDailyDoc = {
    docId: '2026-12-15_uid-user-2',
    dateKey: '2026-12-15',
    ownerUid: 'uid-user-2',
    updatedAtIso: '2026-12-15T12:00:00.000Z',
    modules: {
      formacao_crista: { opens: 2, starts: 1, completes: 1, abandons: 0, returns: 0, features: {} },
    },
  };

  const agg7d = aggregateAnalyticsByPeriod([doc!, docDayBefore, docPrevPeriod], '7d', '2026-12-27');
  assert.equal(agg7d.activeUsers, 1);
  const fc7d = agg7d.modules.find((m) => m.moduleId === 'formacao_crista')!;
  assert.equal(fc7d.opens, 3);
  assert.equal(fc7d.uniqueUsers, 1);
  assert.equal(fc7d.completionRate, 67);
  assert.equal(fc7d.returnRate, 100);
  assert.equal(fc7d.previousOpens, 2);
  assert.equal(fc7d.opensDeltaPercent, 50);

  const sorted = sortAggregatedModules(agg7d.modules, 'opens', 'desc');
  assert.equal(sorted[0].moduleId, 'formacao_crista');

  const aggAll = aggregateAnalyticsByPeriod([doc!, docDayBefore, docPrevPeriod], 'all', '2026-12-27');
  assert.equal(aggAll.activeUsers, 2);
  assert.equal(aggAll.modules.find((m) => m.moduleId === 'formacao_crista')!.opensDeltaPercent, null);
});

test('Collectibles centralizes all 203 flashcards, preserves legacy arrays, and migrates idempotently', () => {
  assert.equal(GLOSSARY_TERMS.length, 161);
  assert.equal(FLASHCARDS.length, 42);
  assert.equal(ALL_COLLECTIBLES.length, 203);
  assert.equal(COLLECTIBLES_BY_ID.size, 203);

  // Extensible future categories exist as structured placeholders
  const futureIds = new Set(COLLECTIBLE_CATEGORIES.filter((c) => !c.active).map((c) => c.id));
  for (const expected of [
    'personagem_colecionavel',
    'mapa_historico',
    'marco_aprendizagem',
    'item_jornada',
  ] as const) {
    assert.ok(futureIds.has(expected), `Missing extensible collectible category ${expected}`);
  }

  const termSample = GLOSSARY_TERMS[0];
  const quizSample = FLASHCARDS[0];
  const canonicalTermId = getCollectibleIdForGlossaryTerm(termSample);
  const canonicalQuizId = getCollectibleIdForQuizFlashcard(quizSample.id);

  // Legacy profile with unprefixed/mixed IDs
  const legacyState = {
    collectedFlashcardIds: [termSample.id ?? termSample.term, canonicalTermId],
    savedFlashcardIds: [termSample.id ?? termSample.term, quizSample.id],
    masteredTermIds: [termSample.id ?? termSample.term],
    collectiblesData: undefined,
  };

  const pass1 = migrateLegacyFlashcardsToCollectibles(legacyState, '2026-12-27T12:00:00.000Z');
  assert.equal(pass1.changed, true);
  assert.equal(pass1.integrityOk, true);
  assert.equal(pass1.nextCollectiblesData.migrationVersion, CURRENT_COLLECTIBLES_MIGRATION_VERSION);
  assert.ok(pass1.nextCollectiblesData.unlockedIds.includes(canonicalTermId));
  assert.ok(pass1.nextCollectiblesData.savedIds.includes(canonicalTermId));
  assert.ok(pass1.nextCollectiblesData.savedIds.includes(canonicalQuizId));
  assert.ok(pass1.nextCollectiblesData.reviewedIds.includes(canonicalTermId));
  // Legacy arrays are never mutated or cleared
  assert.equal(legacyState.collectedFlashcardIds.length, 2);
  assert.equal(legacyState.savedFlashcardIds.length, 2);

  // Second run must be strictly idempotent
  const pass2 = migrateLegacyFlashcardsToCollectibles({
    ...legacyState,
    collectiblesData: pass1.nextCollectiblesData,
  });
  assert.equal(pass2.changed, false);
  assert.equal(pass2.integrityOk, true);
  assert.deepEqual(pass2.nextCollectiblesData.unlockedIds, pass1.nextCollectiblesData.unlockedIds);

  // Unlock / Save / Review pure operations
  const u = unlockCollectible(pass2.nextCollectiblesData, canonicalQuizId, 'quizzes');
  assert.equal(u.newlyUnlocked, true);
  const s = toggleSaveCollectible(u.nextState, canonicalQuizId);
  assert.equal(s.saved, false); // was already saved, toggled off
  const r = markCollectibleReviewed(s.nextState, canonicalQuizId, 'colecionaveis');
  assert.equal(r.newlyReviewed, true);

  const stats = getCollectiblesStats(r.nextState);
  assert.equal(stats.totalCatalog, 203);
  assert.equal(stats.unlockedCount, 2);
  assert.equal(stats.reviewedCount, 2);
  assert.equal(filterCollectibles(r.nextState, { status: 'unlocked' }).length, 2);
});

test('Achievements catalog is 340 (<= 400 Firestore cap) and Admin Integrity Report passes healthy', () => {
  assert.equal(ALL_ACHIEVEMENTS.length, 340);
  const report = buildAdminIntegrityReport(createInitialState());
  assert.equal(report.healthy, true, `Unexpected integrity issues: ${JSON.stringify(report.issues)}`);
  assert.equal(report.counts.achievements, 340);
  assert.equal(report.counts.formationCategories, 6);
  assert.equal(report.counts.formationTopics, 49);
  assert.equal(report.counts.formationJourneys, 10);
  assert.equal(report.counts.collectiblesTotal, 203);
  assert.equal(report.counts.dailyTaskModules, 14);
});
