import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import {
  FORMATION_JOURNEYS,
  FORMATION_TOPIC_BY_ID,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import { FORMATION_TOTAL_STEPS } from '../data/christianFormationTypes';
import { createInitialState } from '../engine/storage';
import { mergeTeolearnStates } from '../services/conflictResolver';
import type { SimpleStorageLike } from '../services/navigationSession';
import {
  clearStudyReturnOrigin,
  readStudyReturnOrigin,
  recordStudyReturnHop,
  setStudyReturnOrigin,
} from '../services/studyReturnContext';
import {
  readSuspendedActivities,
  suspendActivity,
} from '../services/suspendedActivities';
import {
  canonicalizeStudiedCharacterIds,
  getCharacterActionKeys,
  isCharacterRewarded,
  isCharacterStudied,
  resolveCanonicalCharacter,
  resolveCharacterCompletionTransition,
  STANDARD_CHARACTER_XP,
} from './characterProgress';
import { appendLearningEvent, buildUnifiedLearningTimeline } from './learningTimeline';
import { buildShareCardPayload } from './shareCardModel';
import {
  canCompleteProgressiveStepStudy,
  inspectStudyProgressConsistency,
  reconcileStudyProgressAndRewards,
} from './studyProgressReconciliation';

function createMemoryStorage(): SimpleStorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

test('Formação Cristã: incomplete topic state is preserved and never falsely marked completed', () => {
  const amor = FORMATION_TOPIC_BY_ID.get('fc-amor');
  assert.ok(amor, 'fc-amor topic must exist');

  // Even if a corrupt raw topicState claimed status="completed" without being in completedTopicIds
  // and without 100%, normalizeFormationProgress forces it back to in_progress (< 100%).
  const normalized = normalizeFormationProgress({
    completedTopicIds: [],
    startedJourneyIds: ['fj-perdao'],
    topicStates: {
      'fc-amor': {
        status: 'paused',
        currentStep: 2,
        lastCompletedStep: 1,
        totalSteps: FORMATION_TOTAL_STEPS,
        progressPercent: 60,
        journeyId: 'fj-perdao',
        startedAtIso: '2026-12-28T10:00:00.000Z',
        updatedAtIso: '2026-12-28T10:05:00.000Z',
      },
      'fc-perdao': {
        status: 'completed',
        currentStep: 1,
        lastCompletedStep: 0,
        totalSteps: FORMATION_TOTAL_STEPS,
        progressPercent: 40,
        journeyId: 'fj-perdao',
        startedAtIso: '2026-12-28T09:00:00.000Z',
        updatedAtIso: '2026-12-28T09:05:00.000Z',
      },
    },
  });

  assert.equal(normalized.completedTopicIds.includes('fc-amor'), false);
  assert.equal(normalized.completedTopicIds.includes('fc-perdao'), false);
  assert.equal(normalized.topicStates?.['fc-amor']?.status, 'paused');
  assert.equal(normalized.topicStates?.['fc-amor']?.currentStep, 2);
  assert.equal(normalized.topicStates?.['fc-perdao']?.status, 'in_progress');
  assert.ok((normalized.topicStates?.['fc-perdao']?.progressPercent ?? 100) < 100);
});

test('Formação Cristã: progressive completion guard blocks early steps and allows final step', () => {
  for (let step = 0; step < FORMATION_TOTAL_STEPS - 1; step += 1) {
    const check = canCompleteProgressiveStepStudy(step, FORMATION_TOTAL_STEPS);
    assert.equal(check.allowed, false, `Step ${step} of ${FORMATION_TOTAL_STEPS} must NOT complete`);
  }
  const finalCheck = canCompleteProgressiveStepStudy(FORMATION_TOTAL_STEPS - 1, FORMATION_TOTAL_STEPS);
  assert.equal(finalCheck.allowed, true);
});

test('Multi-hop StudyReturnOrigin + SuspendedActivity preserve Formação Cristã across Flashcards and other modules', () => {
  const storage = createMemoryStorage();
  const scopeKey = 'uid_student_1:slot_1';

  const saved = setStudyReturnOrigin(
    scopeKey,
    {
      id: 'ret:formation:fc-amor',
      sourceTab: 'aprender',
      sourceModule: 'formacao_crista',
      sourceContentId: 'fc-amor',
      sourceStep: 2,
      sourceJourneyId: 'fj-perdao',
      sourceTitle: 'Amor',
      returnLabel: 'Voltar para Amor',
      enteredVia: 'flashcard',
    },
    storage,
    1_700_000_000_000,
  );
  assert.ok(saved);
  assert.equal(saved.hops, 0);

  // User navigates from Flashcards -> Personagens -> Atlas -> Bíblia (3 hops)
  recordStudyReturnHop(scopeKey, storage, 1_700_000_010_000);
  recordStudyReturnHop(scopeKey, storage, 1_700_000_020_000);
  const afterHops = recordStudyReturnHop(scopeKey, storage, 1_700_000_030_000);
  assert.ok(afterHops);
  assert.equal(afterHops.hops, 3);
  assert.equal(afterHops.sourceModule, 'formacao_crista');
  assert.equal(afterHops.sourceContentId, 'fc-amor');
  assert.equal(afterHops.sourceStep, 2);
  assert.equal(afterHops.sourceJourneyId, 'fj-perdao');

  // SuspendedActivity dock also preserves kind="formation"
  suspendActivity(
    scopeKey,
    {
      id: 'formation-fc-amor',
      kind: 'formation',
      tab: 'aprender',
      module: 'formacao_crista',
      title: 'Amor',
      subtitle: 'Formação Cristã · Etapa 3 de 5',
      returnLabel: 'Voltar a Amor',
      formationTopicId: 'fc-amor',
      formationStepIdx: 2,
      formationJourneyId: 'fj-perdao',
    },
    storage,
  );
  const suspended = readSuspendedActivities(scopeKey, storage);
  assert.equal(suspended.length, 1);
  assert.equal(suspended[0].kind, 'formation');
  assert.equal(suspended[0].formationTopicId, 'fc-amor');
  assert.equal(suspended[0].formationStepIdx, 2);

  // Clearing origin removes it cleanly
  clearStudyReturnOrigin(scopeKey, storage);
  assert.equal(readStudyReturnOrigin(scopeKey, storage), null);
});

test('Personagens: Maria, mãe de Jesus (ch-maria-mae) and all 120 characters standardize completion, XP, alias repair & idempotency', () => {
  assert.equal(BIBLICAL_CHARACTERS.length, 120, 'Catalog must contain all 120 biblical characters');

  const maria = BIBLICAL_CHARACTERS.find((c) => c.id === 'ch-maria-mae');
  assert.ok(maria, 'Maria, mãe de Jesus (ch-maria-mae) must exist');
  assert.equal(resolveCanonicalCharacter('ch-maria-mae')?.id, 'ch-maria-mae');
  assert.equal(resolveCanonicalCharacter('maria-mae-de-jesus')?.id, 'ch-maria-mae');
  assert.equal(resolveCanonicalCharacter('Maria, mãe de Jesus')?.id, 'ch-maria-mae');

  // 1. Fresh completion of EVERY SINGLE character across all 120 characters
  for (const ch of BIBLICAL_CHARACTERS) {
    assert.equal(resolveCanonicalCharacter(ch.id)?.id, ch.id);
    assert.equal(resolveCanonicalCharacter(ch.name)?.id, ch.id);

    const freshState = createInitialState();
    const first = resolveCharacterCompletionTransition(freshState, ch);
    assert.equal(first.changed, true, `${ch.id} first completion must change state`);
    assert.equal(first.newlyCompleted, true, `${ch.id} must be newlyCompleted`);
    assert.equal(first.xpAwarded, STANDARD_CHARACTER_XP, `${ch.id} must award ${STANDARD_CHARACTER_XP} XP`);
    assert.ok(first.nextStudiedCharacterIds.includes(ch.id), `${ch.id} must store canonical ID`);
    assert.ok(first.nextRewardedActionIds.includes(getCharacterActionKeys(ch).canonicalKey));

    // 2. Strict idempotency on repeat click
    const second = resolveCharacterCompletionTransition(
      {
        studiedCharacterIds: first.nextStudiedCharacterIds,
        rewardedActionIds: first.nextRewardedActionIds,
      },
      ch,
    );
    assert.equal(second.changed, false, `${ch.id} repeat click must be pure no-op`);
    assert.equal(second.xpAwarded, 0, `${ch.id} repeat click must award 0 XP`);
  }

  // 3. Exact legacy "Maria, mãe de Jesus" bug: rewarded under normalized name without canonical ID in studiedCharacterIds
  const legacyBugState = createInitialState();
  legacyBugState.studiedCharacterIds = [];
  legacyBugState.rewardedActionIds = ['study:character:maria-mae-de-jesus'];

  assert.equal(isCharacterStudied(legacyBugState, maria), true);
  assert.equal(isCharacterRewarded(legacyBugState, maria), true);

  const repaired = resolveCharacterCompletionTransition(legacyBugState, maria);
  assert.equal(repaired.changed, true);
  assert.equal(repaired.repairedOnly, true);
  assert.equal(repaired.xpAwarded, 0, 'Already-rewarded legacy Maria must NOT double-grant XP');
  assert.ok(repaired.nextStudiedCharacterIds.includes('ch-maria-mae'));
  assert.ok(repaired.nextRewardedActionIds.includes('study:character:ch-maria-mae'));

  // 4. Reconciliation repairs orphaned Maria reward + credits unrewarded character + preserves XP integrity
  const reconcileInput = createInitialState();
  reconcileInput.xp = 100;
  reconcileInput.studiedCharacterIds = ['maria-mae-de-jesus', 'ch-davi'];
  reconcileInput.rewardedActionIds = ['study:character:maria-mae-de-jesus'];

  const inspection = inspectStudyProgressConsistency(reconcileInput);
  assert.equal(inspection.needsReconciliation, true);
  assert.ok(inspection.pendingCharacterIds.includes('ch-davi'));

  const rec = reconcileStudyProgressAndRewards(reconcileInput);
  assert.equal(rec.changed, true);
  assert.deepEqual(rec.creditedCharacterIds, ['ch-davi']);
  assert.ok(rec.xpGranted >= STANDARD_CHARACTER_XP, 'Must grant at least STANDARD_CHARACTER_XP (+ any unlocked achievement bonus)');
  assert.equal(rec.nextState.xp, 100 + rec.xpGranted);
  assert.ok(rec.nextState.studiedCharacterIds.includes('ch-maria-mae'));
  assert.ok(rec.nextState.studiedCharacterIds.includes('ch-davi'));
  assert.equal(rec.nextState.studiedCharacterIds.includes('maria-mae-de-jesus'), false);

  // Second pass must be strictly idempotent (0 XP, changed: false)
  const secondRec = reconcileStudyProgressAndRewards(rec.nextState);
  assert.equal(secondRec.changed, false);
  assert.equal(secondRec.xpGranted, 0);
});

test('3-way conflictResolver canonicalizes studiedCharacterIds and merges topicStates + learningEvents', () => {
  const base = createInitialState();
  const local = createInitialState();
  const remote = createInitialState();

  local.studiedCharacterIds = ['maria-mae-de-jesus', 'ch-abraao'];
  remote.studiedCharacterIds = ['ch-maria-mae', 'ch-moises'];

  local.christianFormationProgress = normalizeFormationProgress({
    topicStates: {
      'fc-amor': {
        status: 'paused',
        currentStep: 3,
        lastCompletedStep: 2,
        totalSteps: 5,
        progressPercent: 80,
        startedAtIso: '2026-12-28T10:00:00.000Z',
        updatedAtIso: '2026-12-28T10:10:00.000Z',
      },
    },
  });
  remote.christianFormationProgress = normalizeFormationProgress({
    topicStates: {
      'fc-amor': {
        status: 'in_progress',
        currentStep: 1,
        lastCompletedStep: 0,
        totalSteps: 5,
        progressPercent: 40,
        startedAtIso: '2026-12-28T10:00:00.000Z',
        updatedAtIso: '2026-12-28T10:02:00.000Z',
      },
    },
  });

  const merged = mergeTeolearnStates(base, local, remote);
  const canon = canonicalizeStudiedCharacterIds(merged.mergedState.studiedCharacterIds);
  assert.equal(canon.changed, false);
  assert.deepEqual(
    [...merged.mergedState.studiedCharacterIds].sort(),
    ['ch-abraao', 'ch-maria-mae', 'ch-moises'].sort(),
  );
  assert.equal(merged.mergedState.christianFormationProgress?.topicStates?.['fc-amor']?.currentStep, 3);
});

test('Unified Activity History distinguishes statuses across modules and never marks flashcard unlock as study completion', () => {
  const state = createInitialState();
  state.readingHistory = [
    { chapterId: 'jhn-3', reference: 'João 3', visitedAt: '2026-12-28T09:00:00.000Z' },
  ];
  state.readChapterIds = []; // João 3 was opened, NOT marked read!
  state.studiedCharacterIds = ['ch-maria-mae'];
  state.proverbsCompletedDays = [28];
  state.christianFormationProgress = normalizeFormationProgress({
    topicStates: {
      'fc-amor': {
        status: 'paused',
        currentStep: 2,
        lastCompletedStep: 1,
        totalSteps: 5,
        progressPercent: 60,
        journeyId: FORMATION_JOURNEYS[0].id,
        startedAtIso: '2026-12-28T10:00:00.000Z',
        updatedAtIso: '2026-12-28T10:05:00.000Z',
      },
    },
  });
  state.learningEvents = appendLearningEvent(state.learningEvents, {
    kind: 'collectible_unlocked',
    title: 'Flashcard desbloqueado: Graça',
    origin: 'colecionaveis',
    refId: 'col:term:graca',
    status: 'colecionavel',
    date: '2026-12-28T10:06:00.000Z',
  });
  state.learningEvents = appendLearningEvent(state.learningEvents, {
    kind: 'achievement_unlocked',
    title: 'Conquista desbloqueada: Primeiro Passo',
    origin: 'sistema',
    refId: 'ach-first',
    status: 'recompensa',
    date: '2026-12-28T10:07:00.000Z',
  });

  const timeline = buildUnifiedLearningTimeline(state, 50);

  // João 3 must be 'em_andamento' (never 'concluido')
  const readEv = timeline.find((e) => e.refId === 'jhn-3');
  assert.ok(readEv);
  assert.equal(readEv.status, 'em_andamento');

  // Formação Cristã Amor must be 'interrompido' and NOT completed
  const fcEv = timeline.find((e) => e.origin === 'formacao_crista' && e.refId === 'fc-amor');
  assert.ok(fcEv);
  assert.equal(fcEv.status, 'interrompido');
  assert.equal(
    timeline.some((e) => e.origin === 'formacao_crista' && e.refId === 'fc-amor' && e.status === 'concluido'),
    false,
  );

  // Collectible unlock has status 'colecionavel'
  const colEv = timeline.find((e) => e.refId === 'col:term:graca');
  assert.equal(colEv?.status, 'colecionavel');

  // Achievement unlock has status 'recompensa'
  const achEv = timeline.find((e) => e.refId === 'ach-first');
  assert.equal(achEv?.status, 'recompensa');

  // Studied character Maria and Proverbs Day 28 are reflected as 'concluido'
  assert.equal(timeline.find((e) => e.origin === 'personagens' && e.refId === 'ch-maria-mae')?.status, 'concluido');
  assert.equal(timeline.find((e) => e.origin === 'proverbios' && e.refId === 'proverb-28')?.status, 'concluido');
});

test('Visual Sharing payload formats cleanly, adapts aspect ratio, and never exposes private data', () => {
  const shortCard = buildShareCardPayload({
    origin: 'proverbios',
    kicker: 'Capítulo 3 · Sabedoria Prática',
    title: 'Confiança integral no Senhor',
    quote: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.',
    reference: 'Provérbios 3:5',
    reflection: 'A sabedoria começa quando entregamos nossas decisões à direção de Deus.',
  });

  assert.equal(shortCard.moduleLabel, 'Provérbios do Dia');
  assert.equal(shortCard.aspect, 'square');
  assert.match(shortCard.fileName, /^tevok-proverbios-square-proverbios-3-5\.png$/);
  assert.ok(shortCard.shareText.includes('Provérbios 3:5'));
  assert.ok(shortCard.shareText.includes('Tevok'));

  const longCard = buildShareCardPayload({
    origin: 'formacao_crista',
    kicker: 'Caráter Cristão',
    title: 'Amor sacrificial e constância diária no serviço ao próximo',
    quote:
      'O amor é paciente, é benigno; o amor não arde em ciúmes, não se ufana, não se ensoberbece, não se conduz inconvenientemente, não procura os seus interesses, não se exaspera, não se ressente do mal.',
    reference: '1 Coríntios 13:4–7',
    reflection:
      'Praticar o amor bíblico significa escolher a bondade concreta e a paciência ativa mesmo nos ambientes de pressão e divergência.',
  });

  assert.equal(longCard.aspect, 'portrait');
  assert.equal(longCard.moduleLabel, 'Formação Cristã');
  assert.equal(longCard.shareText.includes('XP'), false);
  assert.equal(longCard.shareText.includes('Rank'), false);
});
