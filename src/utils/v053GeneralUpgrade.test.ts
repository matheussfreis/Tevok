import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../engine/storage';
import { buildAdaptiveReviewPlan } from '../engine/adaptiveReviewEngine';
import {
  ALL_COLLECTIBLES,
  filterCollectibles,
  getCollectibleUnlockHint,
  resolveCollectibleNavigation,
} from '../data/collectiblesRegistry';
import {
  BIBLICAL_ALPHABETS,
  LANGUAGE_GRAMMAR_CONCEPTS,
  LANGUAGE_TRACK_STAGES,
  ORIGINAL_LANGUAGES_QUIZ,
  TRANSLATION_COMPARISONS,
} from '../data/originalLanguagesCourse';
import {
  PREACHER_COURSE_STAGES,
  countCompletedPreacherStages,
  evaluateSermonDraft,
} from '../data/preacherCourseData';
import {
  ORATORY_COURSE_STAGES,
  computeOratoryEvolution,
} from '../data/oratoryCourseData';
import {
  FIVE_WAY_GIFTS_DISTINCTION,
  GIFTS_JOURNEY_STAGES,
  countCompletedGiftsStages,
} from '../data/giftsJourneyData';
import { ALL_ACHIEVEMENTS, evaluateAllAchievementIds } from '../data/achievementsData';
import { applyVerifiedStudyReward, makeStudyActionKey } from './studyXp';

test('Adaptive Review Engine strictly separates studied items from unstudied learning suggestions', () => {
  const emptyState = createInitialState();
  const emptyPlan = buildAdaptiveReviewPlan(emptyState, '2026-12-29T12:00:00Z');

  assert.equal(emptyPlan.items.length, 0, 'Fresh profile must have 0 items marked for review');
  assert.equal(emptyPlan.summary.hasRealHistory, false);
  assert.equal(emptyPlan.byStatus.recomendados.length, 0);
  assert.equal(emptyPlan.byStatus.pendentes.length, 0);
  assert.equal(emptyPlan.byStatus.revisados.length, 0);
  assert.ok(
    emptyPlan.learningSuggestions.length > 0,
    'Fresh profile should receive unstudied learning suggestions separately',
  );

  // Now simulate real studied history (wrong/idk quiz review + unlocked collectible)
  const studiedState = createInitialState();
  const sampleCol = ALL_COLLECTIBLES[0];
  studiedState.reviews = [
    {
      id: 'rev-1',
      itemType: 'question',
      refId: 'q-sample-1',
      title: 'Qual é o tema central de Romanos?',
      category: 'Romanos',
      reason: 'idk',
      everIdk: true,
      dueAt: '2026-01-01T00:00:00Z',
      stageIndex: 0,
      consecutiveCorrect: 0,
      mastered: false,
      lastReviewedAt: '2025-12-30T00:00:00Z',
    },
  ];
  studiedState.collectiblesData = {
    migrationVersion: 1,
    unlockedIds: [sampleCol.id],
    savedIds: [],
    reviewedIds: [],
    recentUnlocks: [{ id: sampleCol.id, unlockedAt: '2026-12-20T00:00:00Z', sourceModule: 'termos' }],
  };

  const studiedPlan = buildAdaptiveReviewPlan(studiedState, '2026-12-29T12:00:00Z');
  assert.ok(studiedPlan.items.length >= 2, 'Studied items must populate review buckets');
  assert.equal(studiedPlan.summary.hasRealHistory, true);
  assert.ok(
    studiedPlan.byStatus.recomendados.some((i) => i.id === 'rev-q:q-sample-1'),
    'IDK review item must be prioritized in Recomendados',
  );
  assert.ok(
    studiedPlan.byStatus.pendentes.some((i) => i.targetId === sampleCol.id),
    'Unlocked unreviewed collectible must appear in Pendentes',
  );
  assert.ok(
    studiedPlan.quickSessionDeck.length > 0,
    'Inline review deck must be built from studied items',
  );
});

test('Collectibles protect locked items from leaking content and route unlocked items to exact origin', () => {
  const termItem = ALL_COLLECTIBLES.find((c) => c.sourceModule === 'termos');
  const quizItem = ALL_COLLECTIBLES.find((c) => c.sourceModule === 'quizzes');
  assert.ok(termItem && quizItem);

  // Locked item navigation
  const lockedTermNav = resolveCollectibleNavigation(termItem, false);
  assert.equal(lockedTermNav.canStudyContent, false);
  assert.equal(lockedTermNav.moduleId, 'termos');
  assert.equal(lockedTermNav.targetId, undefined, 'Locked item should not jump directly into locked secret content');
  assert.ok(getCollectibleUnlockHint(termItem).length > 20);

  // Unlocked item navigation
  const unlockedTermNav = resolveCollectibleNavigation(termItem, true);
  assert.equal(unlockedTermNav.canStudyContent, true);
  assert.equal(unlockedTermNav.moduleId, 'termos');
  assert.equal(unlockedTermNav.targetId, termItem.sourceId);

  const unlockedQuizNav = resolveCollectibleNavigation(quizItem, true);
  assert.equal(unlockedQuizNav.canStudyContent, true);
  assert.equal(unlockedQuizNav.moduleId, 'quizzes');
  assert.ok(unlockedQuizNav.targetId?.startsWith('category:'));

  // Search filter must not match locked item secret back text
  const uniqueBackToken = termItem.back
    .split(/\s+/)
    .find(
      (w) =>
        w.length >= 10 &&
        !termItem.title.toLowerCase().includes(w.toLowerCase()) &&
        !(termItem.reference ?? '').toLowerCase().includes(w.toLowerCase()),
    );
  if (uniqueBackToken) {
    const searchLocked = filterCollectibles(
      { migrationVersion: 1, unlockedIds: [], savedIds: [], reviewedIds: [], recentUnlocks: [] },
      { query: uniqueBackToken },
    );
    assert.equal(
      searchLocked.some((c) => c.id === termItem.id),
      false,
      'Search must not leak locked collectible back content',
    );
  }
});

test('Original Languages course covers complete Hebrew, Aramaic, Koine Greek alphabets and 12 progressive stages', () => {
  assert.equal(BIBLICAL_ALPHABETS.hebraico.letters.length, 22, 'Hebrew alphabet must have all 22 letters');
  assert.equal(BIBLICAL_ALPHABETS.grego.letters.length, 24, 'Koine Greek alphabet must have all 24 letters');
  assert.ok(BIBLICAL_ALPHABETS.aramaico.letters.length >= 4);
  assert.equal(LANGUAGE_TRACK_STAGES.length, 12);
  assert.equal(
    LANGUAGE_TRACK_STAGES.filter((s) => s.track === 'iniciante').length,
    6,
  );
  assert.equal(
    LANGUAGE_TRACK_STAGES.filter((s) => s.track === 'avancado').length,
    6,
  );
  assert.ok(LANGUAGE_GRAMMAR_CONCEPTS.length >= 5);
  assert.ok(TRANSLATION_COMPARISONS.length >= 4);
  assert.ok(ORIGINAL_LANGUAGES_QUIZ.length >= 6);
});

test('Preacher course provides 10 complete progressive stages and live sermon rubric evaluation', () => {
  assert.equal(PREACHER_COURSE_STAGES.length, 10);
  for (let i = 0; i < PREACHER_COURSE_STAGES.length; i++) {
    const stage = PREACHER_COURSE_STAGES[i];
    assert.equal(stage.stageNumber, i + 1);
    assert.ok(stage.explanation.length > 80);
    assert.ok(stage.biblicalFoundation.references.length >= 2);
    assert.ok(stage.examples.length >= 2);
    assert.ok(stage.completionActivity.length > 20);
    assert.equal(stage.exercise.options.length, 3);
  }

  const weakDraft = evaluateSermonDraft({
    title: '',
    baseText: '',
    objective: '',
    context: '',
    introduction: '',
    topics: [{ title: '', subtopics: '' }],
    illustrations: '',
    applications: '',
    conclusion: '',
  });
  assert.equal(weakDraft.scorePercent, 0);

  const strongDraft = evaluateSermonDraft({
    title: 'A Graça que Transforma',
    baseText: 'Efésios 2:1-10',
    objective: 'Compreender que somos salvos pela graça mediante a fé para praticar boas obras',
    context: 'Paulo escreve aos efésios contrastando a morte espiritual anterior com a nova vida em Cristo.',
    introduction: 'Todos nós buscamos aceitação diante de Deus e dos homens, mas Paulo mostra o único caminho seguro.',
    topics: [
      { title: 'Nosso estado sem Cristo (vv. 1-3)', subtopics: 'Ef 2:1-3 — Incapacidade humana' },
      { title: 'A iniciativa graciosa de Deus (vv. 4-7)', subtopics: 'Ef 2:4-7 — Misericórdia em Cristo' },
      { title: 'Fé salvadora e boas obras (vv. 8-10)', subtopics: 'Ef 2:8-10 — Fruto da graça' },
    ],
    illustrations: 'Obra restaurada pelo próprio autor.',
    applications: 'Descanse na obra consumada de Cristo e pratique uma obra concreta de serviço nesta semana.',
    conclusion: 'Fomos salvos pela graça para viver com gratidão e fidelidade para a glória de Deus.',
  });
  assert.equal(strongDraft.scorePercent, 100);
  assert.equal(strongDraft.readinessLabel, 'Estrutura sólida');
});

test('Oratory course provides 8 progressive stages and deterministic evolution tracking', () => {
  assert.equal(ORATORY_COURSE_STAGES.length, 8);
  const state = createInitialState();
  const initialEvo = computeOratoryEvolution(state);
  assert.equal(initialEvo.overallScore, 0);
  assert.equal(initialEvo.stageLabel, 'Iniciando prática');

  state.rewardedActionIds = ORATORY_COURSE_STAGES.map((s) =>
    makeStudyActionKey('oratory_stage', s.id),
  );
  state.oratoryDrillsCompleted = 5;
  state.classSimulations = [
    {
      id: 'sim-1',
      title: 'Aula 1',
      reference: 'João 3:16',
      objective: 'Explicar o amor de Deus',
      introduction: 'Intro',
      development: 'Dev',
      questions: 'Pergunta',
      conclusion: 'Fim',
      selfEvaluation: { clareza: 5, estrutura: 4, objetividade: 4, fidelidade: 5 },
      durationSeconds: 180,
      createdAt: '2026-12-29',
    },
  ];
  const matureEvo = computeOratoryEvolution(state);
  assert.equal(matureEvo.completedStages, 8);
  assert.ok(matureEvo.overallScore >= 80);
  assert.equal(matureEvo.stageLabel, 'Comunicação madura');
});

test('Spiritual Gifts journey has 6 stages, explicit 5-way distinction, and no automated diagnosis', () => {
  assert.equal(GIFTS_JOURNEY_STAGES.length, 6);
  assert.equal(FIVE_WAY_GIFTS_DISTINCTION.length, 5);
  const ids = new Set(FIVE_WAY_GIFTS_DISTINCTION.map((d) => d.id));
  assert.deepEqual(ids, new Set(['dons', 'fruto', 'virtudes', 'habilidades', 'interesses']));

  const allPassages = GIFTS_JOURNEY_STAGES.flatMap((s) => s.passages).join(' ');
  assert.ok(allPassages.includes('1 Coríntios 12'));
  assert.ok(allPassages.includes('Romanos 12'));
  assert.ok(allPassages.includes('Efésios 4'));
  assert.ok(allPassages.includes('1 Pedro 4'));
});

test('v0.5.3 XP rewards are strictly idempotent and unlock new achievements safely within Firestore 400 cap', () => {
  assert.ok(ALL_ACHIEVEMENTS.length <= 400, `Achievements count ${ALL_ACHIEVEMENTS.length} exceeds Firestore 400 cap`);
  assert.equal(ALL_ACHIEVEMENTS.length, 385);

  let state = createInitialState();

  const r1 = applyVerifiedStudyReward(state, {
    category: 'preacher_stage',
    itemId: PREACHER_COURSE_STAGES[0].id,
    title: 'Pregação: Etapa 1',
    verified: true,
    dateKey: '2026-12-29',
  });
  assert.equal(r1.granted, true);
  assert.equal(r1.xpAwarded, 14);
  state = r1.nextState;

  const r2 = applyVerifiedStudyReward(state, {
    category: 'preacher_stage',
    itemId: PREACHER_COURSE_STAGES[0].id,
    title: 'Pregação: Etapa 1',
    verified: true,
    dateKey: '2026-12-29',
  });
  assert.equal(r2.granted, false, 'Duplicate stage completion must not award duplicate XP');
  assert.equal(r2.xpAwarded, 0);

  for (const stage of GIFTS_JOURNEY_STAGES) {
    state = applyVerifiedStudyReward(state, {
      category: 'gifts_stage',
      itemId: stage.id,
      title: stage.title,
      verified: true,
      dateKey: '2026-12-29',
    }).nextState;
  }
  state = applyVerifiedStudyReward(state, {
    category: 'language_stage',
    itemId: LANGUAGE_TRACK_STAGES[0].id,
    title: LANGUAGE_TRACK_STAGES[0].title,
    verified: true,
    dateKey: '2026-12-29',
  }).nextState;
  state = applyVerifiedStudyReward(state, {
    category: 'oratory_stage',
    itemId: ORATORY_COURSE_STAGES[0].id,
    title: ORATORY_COURSE_STAGES[0].title,
    verified: true,
    dateKey: '2026-12-29',
  }).nextState;

  assert.equal(countCompletedPreacherStages(state.rewardedActionIds).completed, 1);
  assert.equal(countCompletedGiftsStages(state.rewardedActionIds), 6);

  const unlocked = evaluateAllAchievementIds(state, {});
  assert.ok(unlocked.includes('ach-preach-stage-1'));
  assert.ok(unlocked.includes('ach-lang-stage-1'));
  assert.ok(unlocked.includes('ach-oratory-stage-1'));
  assert.ok(unlocked.includes('ach-gifts-stage-6'));
});
