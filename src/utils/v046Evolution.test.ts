import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ACHIEVEMENTS,
  DEV_COMMUNITY_ACHIEVEMENT_IDS,
  QUICK_STUDY_ACHIEVEMENT_IDS,
  resolveFeaturedAchievements,
} from '../data/achievementsData';
import { ATLAS_LOCATIONS } from '../data/atlasData';
import { LAB_STUDIES } from '../data/bibleLabData';
import { GIFT_CATEGORIES_META, STRUCTURED_GIFTS_LIBRARY } from '../data/giftsStructuredData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import {
  ALL_PROVERBS_PERSPECTIVES,
  getProverbPerspectivesForDay,
  pickInitialPerspectiveIndex,
} from '../data/proverbsPerspectives';
import {
  ALL_QUICK_STUDIES,
  buildQuickStudyFiveSteps,
  NT_QUICK_STUDIES,
  OT_QUICK_STUDIES,
  QUICK_STUDY_TOTAL_STEPS,
} from '../data/quickStudies';
import { WORLD_CULTURAL_DOMAINS, WORLD_EXPANSION_V046 } from '../data/worldExpansionV046';
import { evaluateAchievements } from '../engine/adaptiveEngine';
import {
  computeAdaptiveDailyGoalSuggestions,
  evaluateDailyGoalsProgress,
  sanitizeDailyGoalConfig,
} from '../engine/dailyGoals';
import { createInitialState } from '../engine/storage';
import { buildAdminIntegrityReport } from './adminIntegrity';
import {
  filterAtlasLocations,
  getAtlasCertaintyCounts,
  getCertaintyShortLabel,
} from './atlasUtils';
import { resolveRelatedCharacters } from './bibleCrossRefs';
import {
  collectGlossaryFlashcard,
  getFlashcardCollectionStats,
  toggleSavedGlossaryFlashcard,
} from './glossaryFlashcards';
import {
  DEFAULT_MAX_RECONCILE_XP_PER_PASS,
  inspectQuickStudyRewardConsistency,
  reconcileQuickStudyRewards,
} from './quickStudyReconciliation';

test('Quick Study reconciliation recovers missing XP & achievements idempotently without duplicating or resetting history', () => {
  const base = createInitialState();
  const sampleAtIds = OT_QUICK_STUDIES.slice(0, 6).map((q) => q.id);
  const affectedState = {
    ...base,
    xp: 250,
    xpHistory: [{ date: '2026-12-20', xp: 250, label: '20/12' }],
    completedMissionIds: [...sampleAtIds],
    rewardedActionIds: [], // simulates missing rewards
    unlockedAchievementIds: [],
  };

  const diagBefore = inspectQuickStudyRewardConsistency(affectedState);
  assert.equal(diagBefore.needsReconciliation, true);
  assert.equal(diagBefore.pendingRewardStudyIds.length, 6);
  assert.ok(diagBefore.missingQuickAchievementIds.includes('ach-qs-at-1'));
  assert.ok(diagBefore.missingQuickAchievementIds.includes('ach-qs-at-5'));

  const res1 = reconcileQuickStudyRewards(affectedState, {}, { todayStr: '2026-12-27' });
  assert.equal(res1.changed, true);
  assert.equal(res1.creditedStudyIds.length, 6);
  assert.ok(res1.unlockedAchievementIds.includes('ach-qs-at-1'));
  assert.ok(res1.unlockedAchievementIds.includes('ach-qs-at-5'));
  assert.ok(res1.xpGranted > 0 && res1.xpGranted <= DEFAULT_MAX_RECONCILE_XP_PER_PASS);
  assert.equal(res1.nextState.xp, 250 + res1.xpGranted);
  // Preserves prior historical XP dates
  assert.equal(res1.nextState.xpHistory[0].date, '2026-12-20');
  assert.equal(res1.nextState.xpHistory[0].xp, 250);

  // Second pass must be strictly idempotent (zero duplicate XP/achievements)
  const res2 = reconcileQuickStudyRewards(res1.nextState, {}, { todayStr: '2026-12-27' });
  assert.equal(res2.changed, false);
  assert.equal(res2.xpGranted, 0);
  assert.equal(res2.nextState.xp, res1.nextState.xp);
});

test('Quick Study reconciliation respects <= 500 XP Firestore ceiling per write pass when many studies are pending', () => {
  const base = createInitialState();
  const all100Ids = ALL_QUICK_STUDIES.map((q) => q.id);
  const bigPending = {
    ...base,
    xp: 100,
    completedMissionIds: all100Ids,
    rewardedActionIds: [],
    unlockedAchievementIds: [],
  };

  let cur: ReturnType<typeof createInitialState> = bigPending;
  let passes = 0;
  while (passes < 10) {
    const pass = reconcileQuickStudyRewards(cur, {}, { todayStr: '2026-12-27' });
    if (!pass.changed) break;
    assert.ok(pass.xpGranted <= 500, `Single pass XP (${pass.xpGranted}) exceeded Firestore +500 cap`);
    cur = pass.nextState;
    passes += 1;
  }

  assert.ok(passes >= 2, 'Expected multiple chunked passes for 100 pending quick studies');
  const finalDiag = inspectQuickStudyRewardConsistency(cur);
  assert.equal(finalDiag.needsReconciliation, false);
  assert.equal(finalDiag.missingQuickAchievementIds.length, 0);
});

test('All 100 Quick Studies (50 AT + 50 NT) produce 5 complete non-empty steps', () => {
  assert.equal(OT_QUICK_STUDIES.length, 50);
  assert.equal(NT_QUICK_STUDIES.length, 50);
  assert.equal(ALL_QUICK_STUDIES.length, 100);
  assert.equal(QUICK_STUDY_TOTAL_STEPS, 5);

  for (const qs of ALL_QUICK_STUDIES) {
    const steps = buildQuickStudyFiveSteps(qs);
    assert.ok(steps.intro.summary.trim().length > 10, `${qs.id} step1 intro empty`);
    assert.ok(steps.explanation.body.trim().length > 10, `${qs.id} step2 explanation empty`);
    assert.ok(steps.centralReference.contextNote.trim().length > 10, `${qs.id} step3 centralReference empty`);
    assert.ok(steps.biblicalConnection.connectionText.trim().length > 10, `${qs.id} step4 biblicalConnection empty`);
    assert.ok(steps.reflection.synthesis.trim().length > 10, `${qs.id} step5 reflection empty`);
  }
});

test('Daily goals sanitize bounds, generate adaptive suggestions, and evaluate live progress', () => {
  const sanitized = sanitizeDailyGoalConfig({
    chaptersPerDay: 99,
    studiesPerDay: -5,
    quickStudiesPerDay: 2,
    flashcardReviewsPerDay: 4,
    quizzesPerDay: 1,
    proverbsEnabled: true,
    psalmPrayerEnabled: false,
    autoRecommend: false,
  });
  assert.equal(sanitized.chaptersPerDay, 10);
  assert.equal(sanitized.studiesPerDay, 0);
  assert.equal(sanitized.psalmPrayerEnabled, false);

  const state = createInitialState();
  const suggestion = computeAdaptiveDailyGoalSuggestions(state);
  assert.ok(['Ritmo Leve', 'Ritmo Constante', 'Ritmo Intensivo'].includes(suggestion.paceLabel));
  assert.ok(suggestion.rationale.length > 10);

  const today = '2026-12-27';
  const progressed = {
    ...state,
    lastActiveDate: today,
    dailyGoalConfig: sanitized,
    dailyReadingDone: { [today]: ['gen-1', 'gen-2'] },
    proverbsCompletedDates: [today],
  };
  const evalResult = evaluateDailyGoalsProgress(progressed, today);
  assert.equal(evalResult.isCustomized, true);
  assert.ok(evalResult.completedCount >= 1);
  assert.ok(evalResult.progressPercent >= 0 && evalResult.progressPercent <= 100);
});

test('Achievements total >= 320 (<= 400 cap), 10 dev/community badges are NEVER auto-granted, and up to 3 featured badges resolve safely', () => {
  assert.ok(ALL_ACHIEVEMENTS.length >= 320 && ALL_ACHIEVEMENTS.length <= 400);
  assert.equal(DEV_COMMUNITY_ACHIEVEMENT_IDS.length, 10);
  assert.equal(QUICK_STUDY_ACHIEVEMENT_IDS.length, 10);

  const base = createInitialState();
  const unlockedWithoutRecognition = evaluateAchievements(base, {});
  for (const devId of DEV_COMMUNITY_ACHIEVEMENT_IDS) {
    assert.equal(
      unlockedWithoutRecognition.includes(devId),
      false,
      `Dev/community badge ${devId} must NEVER auto-unlock without verified admin recognition`,
    );
  }

  const withVerifiedRecognition = {
    ...base,
    specialRecognitionIds: ['ach-dev-alpha-tester', 'ach-dev-pioneer'],
  };
  const unlockedWithRec = evaluateAchievements(withVerifiedRecognition, {});
  assert.ok(unlockedWithRec.includes('ach-dev-alpha-tester'));
  assert.ok(unlockedWithRec.includes('ach-dev-pioneer'));
  assert.equal(unlockedWithRec.includes('ach-dev-beta-tester'), false);

  const featured = resolveFeaturedAchievements(
    [
      'ach-dev-alpha-tester',
      'ach-dev-pioneer',
      'ach-dev-beta-tester',
      'ach-qs-at-1',
      'ach-qs-at-5',
      'ach-qs-nt-1',
    ],
    ['ach-dev-alpha-tester', 'ach-dev-pioneer', 'ach-qs-at-1', 'ach-qs-at-5', 'ach-qs-nt-1'],
  );
  // Only unlocked ones are allowed, max 4
  assert.equal(featured.length, 4);
  assert.ok(!featured.some((a) => a.id === 'ach-dev-beta-tester'));
  assert.ok(!featured.some((a) => a.id === 'ach-qs-nt-1'));
});

test('Bible Lab has >= 100 unique studies (102) with unique IDs and unique titles', () => {
  assert.ok(LAB_STUDIES.length >= 100, `Expected >= 100 lab studies, got ${LAB_STUDIES.length}`);
  assert.equal(LAB_STUDIES.length, 102);

  const ids = new Set(LAB_STUDIES.map((s) => s.id));
  const titles = new Set(LAB_STUDIES.map((s) => s.title.trim().toLowerCase()));
  assert.equal(ids.size, LAB_STUDIES.length);
  assert.equal(titles.size, LAB_STUDIES.length);
});

test('Atlas classifies every location explicitly as Confirmada, Tradicional, or Hipotética and filters accurately', () => {
  const counts = getAtlasCertaintyCounts(ATLAS_LOCATIONS);
  assert.equal(counts.confirmed + counts.probable + counts.debated, ATLAS_LOCATIONS.length);
  assert.ok(counts.confirmed > 0 && counts.probable > 0 && counts.debated > 0);
  assert.equal(getCertaintyShortLabel('confirmed'), 'Confirmada');
  assert.equal(getCertaintyShortLabel('probable'), 'Tradicional');
  assert.equal(getCertaintyShortLabel('debated'), 'Hipotética');

  const onlyDebated = filterAtlasLocations(ATLAS_LOCATIONS, {
    period: 'all',
    macroRegion: 'all',
    category: 'all',
    certainty: 'debated',
    showCitiesAT: true,
    showCitiesNT: true,
    query: '',
  });
  assert.equal(onlyDebated.length, counts.debated);
  assert.ok(onlyDebated.every((l) => l.certainty === 'debated'));
});

test('Collectible Glossary Flashcards collect idempotently, toggle save, and keep all 161 terms open', () => {
  assert.equal(GLOSSARY_TERMS.length, 161);
  const firstTerm = GLOSSARY_TERMS[0];

  const c1 = collectGlossaryFlashcard([], firstTerm);
  assert.equal(c1.newlyCollected, true);
  assert.equal(c1.nextIds.length, 1);

  const c2 = collectGlossaryFlashcard(c1.nextIds, firstTerm);
  assert.equal(c2.newlyCollected, false);
  assert.equal(c2.nextIds.length, 1);

  const s1 = toggleSavedGlossaryFlashcard([], firstTerm);
  assert.equal(s1.saved, true);
  const s2 = toggleSavedGlossaryFlashcard(s1.nextIds, firstTerm);
  assert.equal(s2.saved, false);

  const stats = getFlashcardCollectionStats(c1.nextIds, s1.nextIds, []);
  assert.equal(stats.total, 161);
  assert.equal(stats.collectedCount, 1);
  assert.equal(stats.savedCount, 1);
});

test('World Expansion covers all 10 cultural domains with explicit epistemic tags and valid Personagens cross-links', () => {
  assert.equal(WORLD_CULTURAL_DOMAINS.length, 10);
  const coveredDomains = new Set(WORLD_EXPANSION_V046.map((e) => e.domain));
  for (const domain of WORLD_CULTURAL_DOMAINS) {
    assert.ok(coveredDomains.has(domain), `Missing cultural domain: ${domain}`);
  }
  const validTags = new Set(['Fato documentado', 'Interpretação histórica', 'Hipótese aberta']);
  for (const entry of WORLD_EXPANSION_V046) {
    assert.ok(validTags.has(entry.epistemicTag));
    assert.ok(entry.documentedFact.trim().length > 10);
    assert.ok(entry.historicalInterpretation.trim().length > 10);
    assert.ok(entry.openHypothesis.trim().length > 10);
    const chars = resolveRelatedCharacters(entry.relatedCharacterIds);
    assert.ok(chars.length > 0, `World entry ${entry.id} should link to at least 1 valid character`);
  }
});

test('Gifts structured library enforces 5 categories, doctrinal distinction on Fruto/Mordomia, and all 7 mandatory sections', () => {
  assert.equal(GIFT_CATEGORIES_META.length, 5);
  assert.equal(STRUCTURED_GIFTS_LIBRARY.length, 37);

  const fruitCat = GIFT_CATEGORIES_META.find((c) => c.id === 'fruto');
  const stewardCat = GIFT_CATEGORIES_META.find((c) => c.id === 'mordomia');
  assert.equal(fruitCat?.isSpiritualGiftCategory, false);
  assert.equal(stewardCat?.isSpiritualGiftCategory, false);

  for (const item of STRUCTURED_GIFTS_LIBRARY) {
    if (item.categoryId === 'fruto' || item.categoryId === 'mordomia') {
      assert.equal(item.isSpiritualGift, false, `${item.id} must not be marked as a spiritual gift`);
    } else {
      assert.equal(item.isSpiritualGift, true, `${item.id} should be marked as a spiritual gift`);
    }
    assert.ok(item.definitionAndIntro.trim().length > 20, `${item.id} missing section 1`);
    assert.ok(item.biblicalFoundation.trim().length > 20, `${item.id} missing section 2`);
    assert.ok(item.theologicalExplanation.trim().length > 20, `${item.id} missing section 3`);
    assert.ok(item.biblicalExamples.trim().length > 10, `${item.id} missing section 4`);
    assert.ok(item.practicalApplication.trim().length > 20, `${item.id} missing section 5`);
    assert.ok(item.deepening.trim().length > 20, `${item.id} missing section 6`);
    assert.ok(item.reflectionAndConclusion.trim().length > 20, `${item.id} missing section 7`);
  }
});

test('Proverbs provides 3 unique perspectives per chapter across all 31 chapters (93 unique perspectives)', () => {
  assert.equal(ALL_PROVERBS_PERSPECTIVES.length, 93);
  const uniqueIds = new Set(ALL_PROVERBS_PERSPECTIVES.map((p) => p.id));
  const uniqueTitles = new Set(ALL_PROVERBS_PERSPECTIVES.map((p) => p.title.trim().toLowerCase()));
  assert.equal(uniqueIds.size, 93);
  assert.equal(uniqueTitles.size, 93);

  for (let day = 1; day <= 31; day++) {
    const list = getProverbPerspectivesForDay(day);
    assert.equal(list.length, 3, `Day ${day} must have 3 perspectives`);
    assert.deepEqual(
      list.map((p) => p.lens),
      ['pratica', 'coracao', 'cristo'],
    );
  }

  assert.equal(pickInitialPerspectiveIndex(() => 0.0), 0);
  assert.equal(pickInitialPerspectiveIndex(() => 0.5), 1);
  assert.equal(pickInitialPerspectiveIndex(() => 0.99), 2);
});

test('Admin integrity report computes all v0.4.6 live metrics cleanly with healthy status', () => {
  const report = buildAdminIntegrityReport(createInitialState());
  assert.equal(report.healthy, true, `Unexpected errors: ${JSON.stringify(report.issues)}`);
  assert.equal(report.counts.totalQuickStudies, 100);
  assert.equal(report.counts.quickStudyStepsPerItem, 5);
  assert.ok(report.counts.achievements >= 320 && report.counts.achievements <= 400);
  assert.equal(report.counts.devCommunityAchievements, 10);
  assert.equal(report.counts.labStudies, 102);
  assert.equal(report.counts.labUniqueTitles, 102);
  assert.equal(report.counts.worldCulturalDomains, 10);
  assert.equal(report.counts.worldCulturalDossiers, 12);
  assert.equal(report.counts.giftsCategories, 5);
  assert.equal(report.counts.giftsStructuredItems, 37);
  assert.equal(report.counts.proverbsPerspectives, 93);
});
