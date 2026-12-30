import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_GIFT_QUIZ_QUESTIONS,
  GIFT_CONCEPT_DISTINCTIONS,
  GIFT_FULL_STUDIES,
  GIFT_STEP_TITLES,
  GIFT_STUDY_BY_ID,
  GIFT_THEMES,
  GIFT_THEME_BY_ID,
  TOTAL_GIFT_STEPS,
  completeGiftStudyProgress,
  createEmptyGiftsProgress,
  getAdjacentGiftsInTheme,
  getGiftStudyStatus,
  getOverallGiftsSummary,
  getThemeGifts,
  getThemeJourneySummary,
  markThemeJourneyCompleted,
  markThemeQuizCompleted,
  mergeGiftsProgressStates,
  normalizeGiftsProgress,
  saveGiftQuizAnswer,
  visitGiftStep,
} from '../data/giftsThemesData';
import { ALL_ACHIEVEMENTS, evaluateAllAchievementIds } from '../data/achievementsData';
import { createInitialState } from '../engine/storage';
import { applyVerifiedStudyReward, makeStudyActionKey } from './studyXp';
import { buildAdaptiveReviewPlan } from '../engine/adaptiveReviewEngine';
import { getChapterTestamentMap } from '../engine/bibleLibrary';

test('v0.5.4 Spiritual Gifts module organizes all 24 gifts into 4 biblical journeys without mixing Fruit or Natural Abilities', () => {
  assert.equal(GIFT_THEMES.length, 4);
  assert.equal(GIFT_FULL_STUDIES.length, 24);
  assert.equal(TOTAL_GIFT_STEPS, 7);
  assert.equal(GIFT_STEP_TITLES.length, 7);

  // Verify exact journey counts: 9 + 6 + 5 + 4 = 24
  assert.equal(GIFT_THEME_BY_ID.get('tema-manifestacao')?.giftIds.length, 9);
  assert.equal(GIFT_THEME_BY_ID.get('tema-servico')?.giftIds.length, 6);
  assert.equal(GIFT_THEME_BY_ID.get('tema-ministeriais')?.giftIds.length, 5);
  assert.equal(GIFT_THEME_BY_ID.get('tema-outros')?.giftIds.length, 4);

  // Every gift belongs to exactly one theme and never includes fr-* (Fruit) or md-* (Mordomia)
  const seenIds = new Set<string>();
  for (const theme of GIFT_THEMES) {
    assert.ok(theme.biblicalFoundation.keyPassages.length >= 1, `Theme ${theme.id} missing passages`);
    assert.ok(theme.comparisons.length >= 2, `Theme ${theme.id} missing comparison items`);
    assert.ok(theme.discernmentExercise.options.length >= 3, `Theme ${theme.id} missing discernment exercise options`);
    assert.equal(theme.themeQuiz.length, 3, `Theme ${theme.id} must have 3 thematic quiz questions`);

    const themeGifts = getThemeGifts(theme.id);
    assert.equal(themeGifts.length, theme.giftIds.length);
    for (const g of themeGifts) {
      assert.equal(g.themeId, theme.id);
      assert.ok(!g.id.startsWith('fr-'), `Fruit item ${g.id} must never be mixed into spiritual gifts`);
      assert.ok(!g.id.startsWith('md-'), `Stewardship item ${g.id} must never be mixed into spiritual gifts`);
      assert.equal(seenIds.has(g.id), false, `Duplicate gift ID ${g.id}`);
      seenIds.add(g.id);
    }
  }
  assert.equal(seenIds.size, 24);

  // Five-way conceptual distinction exists cleanly
  assert.equal(GIFT_CONCEPT_DISTINCTIONS.length, 5);
  const conceptIds = new Set(GIFT_CONCEPT_DISTINCTIONS.map((c) => c.id));
  assert.deepEqual(
    conceptIds,
    new Set(['dons-espirituais', 'dons-ministeriais', 'habilidades-naturais', 'fruto-espirito', 'virtudes-cristas']),
  );
});

test('v0.5.4 Every single one of the 24 gifts has rich 7-step content, 3 contextual quiz questions, and zero auto-diagnosis', () => {
  const quizIds = new Set<string>();

  for (const gift of GIFT_FULL_STUDIES) {
    assert.ok(gift.name.length >= 2, `${gift.id} missing name`);
    assert.ok(gift.shortReference.length >= 3, `${gift.id} missing shortReference`);
    assert.ok(gift.step1Knowing.whatIs.length >= 30, `${gift.id} step1Knowing.whatIs too short`);
    assert.ok(gift.step1Knowing.distinctionsVsSimilar.length >= 25, `${gift.id} missing distinctionsVsSimilar`);
    assert.ok(gift.step2Biblical.references.length >= 1, `${gift.id} missing references`);
    assert.ok(gift.step2Biblical.biblicalExamples.length >= 1, `${gift.id} missing biblicalExamples`);
    assert.ok(gift.step3Application.edificationPurpose.length >= 25, `${gift.id} missing edificationPurpose`);
    assert.ok(gift.step3Application.cautionsAndLimits.length >= 25, `${gift.id} missing cautionsAndLimits`);
    assert.ok(gift.step4Discernment.reflectiveQuestions.length >= 2, `${gift.id} missing reflectiveQuestions`);
    assert.ok(gift.step4Discernment.matureCounselGuidance.length >= 25, `${gift.id} missing matureCounselGuidance`);
    assert.ok(gift.step5Maturity.preparationPractices.length >= 2, `${gift.id} missing preparationPractices`);
    assert.ok(gift.step5Maturity.theologicalGuardrail.length >= 30, `${gift.id} missing theologicalGuardrail`);
    assert.ok(gift.step7Conclusion.synthesis.length >= 25, `${gift.id} missing conclusion synthesis`);

    // Must never offer automated diagnosis
    const combinedText = `${gift.step1Knowing.whatIs} ${gift.step4Discernment.howToStudy} ${gift.step5Maturity.theologicalGuardrail}`.toLowerCase();
    assert.ok(!combinedText.includes('descubra qual é o seu dom em'), `${gift.id} contains prohibited auto-diagnosis language`);

    // Exactly 3 contextual quiz questions per gift (interpretação, aplicação, discernimento)
    assert.equal(gift.step6Quiz.length, 3, `${gift.id} must have 3 quiz questions`);
    const focuses = new Set(gift.step6Quiz.map((q) => q.focus));
    assert.deepEqual(focuses, new Set(['interpretacao', 'aplicacao', 'discernimento']), `${gift.id} must cover all 3 quiz focuses`);

    for (const q of gift.step6Quiz) {
      assert.equal(quizIds.has(q.id), false, `Duplicate quiz ID ${q.id}`);
      quizIds.add(q.id);
      assert.equal(q.options.length, 4, `${q.id} must have 4 options`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id} invalid correctIndex`);
      assert.ok(q.explanation.length >= 25, `${q.id} missing detailed explanation`);
      assert.ok(q.reference.length >= 3, `${q.id} missing biblical reference`);
    }
  }

  // 24 gifts × 3 questions + 4 themes × 3 questions = 84 canonical questions
  assert.equal(ALL_GIFT_QUIZ_QUESTIONS.length, 84);
});

test('v0.5.4 Gift progress tracks 7 steps, records "Não sei" separately, supports 3-way merge, and awards idempotent XP', () => {
  let gp = createEmptyGiftsProgress();
  const gift = GIFT_STUDY_BY_ID.get('g-sabedoria');
  assert.ok(gift);

  assert.equal(getGiftStudyStatus(gp, gift.id), 'not_started');

  // Visit step 1 -> in_progress
  const startRes = visitGiftStep(gp, gift.id, 1, '2026-12-29T10:00:00Z');
  assert.equal(startRes.isFirstStart, true);
  gp = startRes.next;
  assert.equal(getGiftStudyStatus(gp, gift.id), 'in_progress');
  assert.equal(gp.lastVisitedGiftId, gift.id);
  assert.equal(gp.lastVisitedThemeId, 'tema-manifestacao');

  // Save quiz answers: 1 correct index, 1 wrong index, 1 explicit 'idk'
  const q0 = gift.step6Quiz[0];
  const q1 = gift.step6Quiz[1];
  const q2 = gift.step6Quiz[2];
  const wrongIdx = ((q1.correctIndex + 1) % 4) as 0 | 1 | 2 | 3;

  gp = saveGiftQuizAnswer(gp, gift.id, q0.id, q0.correctIndex, '2026-12-29T10:01:00Z').next;
  gp = saveGiftQuizAnswer(gp, gift.id, q1.id, wrongIdx, '2026-12-29T10:02:00Z').next;
  const quizFinal = saveGiftQuizAnswer(gp, gift.id, q2.id, 'idk', '2026-12-29T10:03:00Z');
  assert.equal(quizFinal.quizJustCompleted, true);
  assert.equal(quizFinal.correctCount, 1);
  assert.equal(quizFinal.idkCount, 1);
  gp = quizFinal.next;

  assert.equal(gp.byGiftId[gift.id].quizAnswers[q0.id], q0.correctIndex);
  assert.equal(gp.byGiftId[gift.id].quizAnswers[q1.id], wrongIdx);
  assert.equal(gp.byGiftId[gift.id].quizAnswers[q2.id], 'idk');
  assert.equal(gp.byGiftId[gift.id].quizCompleted, true);

  // Complete gift
  const compRes = completeGiftStudyProgress(gp, gift.id, '2026-12-29T10:05:00Z');
  assert.equal(compRes.wasAlreadyCompleted, false);
  gp = compRes.next;
  assert.equal(getGiftStudyStatus(gp, gift.id), 'completed');

  // Adjacent navigation within theme
  const adj = getAdjacentGiftsInTheme('g-sabedoria');
  assert.equal(adj.prevGift, null);
  assert.equal(adj.nextGift?.id, 'g-conhecimento');

  // Legacy rewardedActionIds reconciliation preserves completed gift
  const reconciled = normalizeGiftsProgress(undefined, [makeStudyActionKey('gift_study', 'gm-pastor')]);
  assert.equal(getGiftStudyStatus(reconciled, 'gm-pastor'), 'completed');

  // 3-way merge keeps both completed gifts cleanly
  const merged = mergeGiftsProgressStates(gp, reconciled);
  assert.equal(getGiftStudyStatus(merged, 'g-sabedoria'), 'completed');
  assert.equal(getGiftStudyStatus(merged, 'gm-pastor'), 'completed');

  // Complete theme quiz & journey
  let themeState = markThemeQuizCompleted(merged, 'tema-outros').next;
  const outrosTheme = GIFT_THEME_BY_ID.get('tema-outros');
  assert.ok(outrosTheme);
  for (const id of outrosTheme.giftIds) {
    themeState = completeGiftStudyProgress(themeState, id, '2026-12-29T10:11:00Z').next;
  }
  themeState = markThemeJourneyCompleted(themeState, 'tema-outros').next;
  const sum = getThemeJourneySummary(themeState, 'tema-outros');
  assert.equal(sum.themeCompleted, true);
  assert.equal(sum.themeQuizCompleted, true);
  assert.equal(sum.completedGifts, 4);
  assert.equal(sum.percent, 100);

  const overall = getOverallGiftsSummary(themeState);
  assert.equal(overall.completedGifts, 6);
  assert.equal(overall.completedThemes, 1);

  // Idempotent XP for gift_study (+12 XP) and gift_theme (+20 XP)
  let appState = createInitialState();
  const r1 = applyVerifiedStudyReward(appState, {
    category: 'gift_study',
    itemId: 'g-sabedoria',
    title: 'Dom: Palavra da Sabedoria',
    verified: true,
    dateKey: '2026-12-29',
  });
  assert.equal(r1.granted, true);
  assert.equal(r1.xpAwarded, 12);
  appState = r1.nextState;

  const rDup = applyVerifiedStudyReward(appState, {
    category: 'gift_study',
    itemId: 'g-sabedoria',
    title: 'Dom: Palavra da Sabedoria',
    verified: true,
    dateKey: '2026-12-29',
  });
  assert.equal(rDup.granted, false);
  assert.equal(rDup.xpAwarded, 0);

  const rTheme = applyVerifiedStudyReward(appState, {
    category: 'gift_theme',
    itemId: 'tema-outros',
    title: 'Jornada: Outros Dons',
    verified: true,
    dateKey: '2026-12-29',
  });
  assert.equal(rTheme.granted, true);
  assert.equal(rTheme.xpAwarded, 20);
});

test('v0.5.4 Adaptive Review integrates studied gifts and "Não sei" gift quiz items; Achievements catalog is 366 (<= 400)', () => {
  assert.equal(ALL_ACHIEVEMENTS.length, 366);
  assert.ok(ALL_ACHIEVEMENTS.length <= 400);

  const state = createInitialState();
  let gp = createEmptyGiftsProgress();
  gp = visitGiftStep(gp, 'g-fe', 3, '2026-12-29T11:00:00Z').next;
  const outrosTheme = GIFT_THEME_BY_ID.get('tema-outros');
  assert.ok(outrosTheme);
  for (const id of outrosTheme.giftIds) {
    gp = completeGiftStudyProgress(gp, id, '2026-12-29T11:05:00Z').next;
  }
  gp = completeGiftStudyProgress(gp, 'g-sabedoria', '2026-12-29T11:06:00Z').next;
  gp = markThemeJourneyCompleted(gp, 'tema-outros').next;
  state.giftsProgress = gp;

  // Record a "Não sei" gift quiz attempt
  const firstGiftQ = ALL_GIFT_QUIZ_QUESTIONS[0];
  state.attempts = [
    {
      id: 'att-gift-idk-1',
      questionId: firstGiftQ.id,
      category: firstGiftQ.category,
      competency: firstGiftQ.competency,
      outcome: 'idk',
      selectedIndex: null,
      timestamp: '2026-12-29T11:02:00Z',
      source: 'fixation',
    },
  ];

  // Adaptive review surfaces both the in-progress gift and the "Não sei" question
  const review = buildAdaptiveReviewPlan(state, '2026-12-29T12:00:00Z');
  assert.ok(
    review.items.some((i) => i.domain === 'dons' && i.targetId === 'g-fe'),
    'In-progress gift g-fe should appear in Adaptive Review',
  );
  assert.ok(
    review.quickSessionDeck.some((c) => c.question?.id === firstGiftQ.id) ||
      review.items.some((i) => i.inlineQuizQuestionId === firstGiftQ.id),
    'Gift quiz "Não sei" attempt should resolve its canonical question in Adaptive Review',
  );

  // Achievements unlock cleanly for 5 studied gifts + 1 completed theme
  const unlocked = evaluateAllAchievementIds(state, getChapterTestamentMap());
  assert.ok(unlocked.includes('ach-gift-study-1'));
  assert.ok(unlocked.includes('ach-gift-study-5'));
  assert.ok(unlocked.includes('ach-gift-theme-1'));
  assert.ok(!unlocked.includes('ach-gift-study-12'));
});

test('v0.5.4 Responsive audit invariants: zero w-screen or unguarded 9xvh modals and global overflow-x protection present', () => {
  const root = process.cwd();
  const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  assert.ok(css.includes('overflow-x: clip'), 'index.css must protect against horizontal overflow');
  assert.ok(css.includes('scroll-margin-top'), 'index.css must provide virtual keyboard scroll margin');
  assert.ok(css.includes('orientation: landscape'), 'index.css must include compact mobile landscape rules');
  assert.ok(!css.includes('width: 100vw'), '.teolearn-modal-viewport must not use 100vw');

  const authTsx = fs.readFileSync(path.join(root, 'src/components/AuthScreen.tsx'), 'utf8');
  assert.ok(authTsx.includes('min-h-[100dvh]'), 'AuthScreen must allow vertical scroll on short landscape screens');

  const playerShell = fs.readFileSync(path.join(root, 'src/components/pedagogy/LessonPlayerShell.tsx'), 'utf8');
  assert.ok(!playerShell.includes('w-screen'), 'LessonPlayerShell must use w-full instead of w-screen');

  const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
  assert.ok(rules.includes('giftsProgress'), 'firestore.rules must explicitly validate giftsProgress in ministry bucket');
});
