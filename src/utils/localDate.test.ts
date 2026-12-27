import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatDateKeyInTimeZone,
  getLocalDayOfMonth,
  getMsUntilNextLocalMidnight,
  getPreviousDateKey,
  getUserTimeZone,
} from './localDate';
import { getDailyReadingPlan } from '../engine/dailyReadingPlan';
import { applyChapterReadSync, applyDailyQuestionSync } from '../engine/syncHub';
import { canAwardQuestionXp } from '../engine/adaptiveEngine';
import { createInitialState, hydrateState } from '../engine/storage';
import { getTodayProverb } from '../data/proverbsData';
import { mergeTeolearnStates } from '../services/conflictResolver';

test('getUserTimeZone returns a valid non-empty IANA timezone string', () => {
  const tz = getUserTimeZone();
  assert.equal(typeof tz, 'string');
  assert.ok(tz.length > 0);
});

test('Scenario 1: Brazil (America/Sao_Paulo) at 21:07 on Dec 26 stays on Dec 26 (not Dec 27 UTC)', () => {
  // 2026-12-26 21:07 BRT (UTC-3) === 2026-12-27T00:07:00.000Z
  const instant = new Date('2026-12-27T00:07:00.000Z');
  const brazilDate = formatDateKeyInTimeZone(instant, 'America/Sao_Paulo');
  assert.equal(brazilDate, '2026-12-26');
  assert.equal(getTodayProverb(instant, 'America/Sao_Paulo').day, 26);

  const state = createInitialState();
  const plan = getDailyReadingPlan(state, brazilDate);
  assert.equal(plan.dateStr, '2026-12-26');
  assert.equal(plan.dayOfMonth, 26);
  assert.equal(plan.items[0].chapterId, 'pro-26');
});

test('Scenario 2: Brazil at 23:59 on Dec 26 does not release Dec 27 tasks early', () => {
  // 2026-12-26 23:59:59 BRT === 2026-12-27T02:59:59.000Z
  const instant = new Date('2026-12-27T02:59:59.000Z');
  const brazilDate = formatDateKeyInTimeZone(instant, 'America/Sao_Paulo');
  assert.equal(brazilDate, '2026-12-26');
  const msToMidnight = getMsUntilNextLocalMidnight(instant, 'America/Sao_Paulo');
  assert.ok(msToMidnight > 0 && msToMidnight <= 5_000, `Expected <=5s to midnight, got ${msToMidnight}`);
});

test('Scenario 3: Brazil at 00:00 on Dec 27 rolls over all daily tasks to Dec 27', () => {
  // 2026-12-27 00:00:00 BRT === 2026-12-27T03:00:00.000Z
  const instant = new Date('2026-12-27T03:00:00.000Z');
  const brazilDate = formatDateKeyInTimeZone(instant, 'America/Sao_Paulo');
  assert.equal(brazilDate, '2026-12-27');
  assert.equal(getTodayProverb(instant, 'America/Sao_Paulo').day, 27);

  const state = createInitialState();
  state.proverbsCompletedDates = ['2026-12-26'];
  state.dailyPsalmPrayedDates = ['2026-12-26'];
  state.dailyQuestionDate = '2026-12-26';
  state.dailyReadingDone = {
    '2026-12-26': ['proverb-pro-26', 'nt-mat-1', 'psalm-psa-1', 'daily-question-2026-12-26'],
  };

  const plan27 = getDailyReadingPlan(state, brazilDate);
  assert.equal(plan27.dayOfMonth, 27);
  assert.equal(plan27.items[0].chapterId, 'pro-27');
  assert.equal(plan27.completedCount, 0);
  assert.ok(plan27.items.every((item) => !item.completed));
});

test('Scenario 4: China (Asia/Shanghai) rolls over at Chinese midnight independently of Brazil', () => {
  // 2026-12-26 23:59 CST (UTC+8) === 2026-12-26T15:59:00.000Z
  const beforeChinaMidnight = new Date('2026-12-26T15:59:00.000Z');
  assert.equal(formatDateKeyInTimeZone(beforeChinaMidnight, 'Asia/Shanghai'), '2026-12-26');
  assert.equal(formatDateKeyInTimeZone(beforeChinaMidnight, 'America/Sao_Paulo'), '2026-12-26');

  // 2026-12-27 00:00 CST (UTC+8) === 2026-12-26T16:00:00.000Z (still 13:00 on Dec 26 in Brazil!)
  const atChinaMidnight = new Date('2026-12-26T16:00:00.000Z');
  assert.equal(formatDateKeyInTimeZone(atChinaMidnight, 'Asia/Shanghai'), '2026-12-27');
  assert.equal(formatDateKeyInTimeZone(atChinaMidnight, 'America/Sao_Paulo'), '2026-12-26');
  assert.equal(getTodayProverb(atChinaMidnight, 'Asia/Shanghai').day, 27);
  assert.equal(getTodayProverb(atChinaMidnight, 'America/Sao_Paulo').day, 26);
});

test('Scenario 5: Completing one daily task marks only that task completed and never advances date', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const syncProverb = applyChapterReadSync(base, 'pro-26', today);
  const afterProverb = {
    ...base,
    readChapterIds: syncProverb.readChapterIds,
    dailyAssignedChapters: syncProverb.dailyAssignedChapters,
    dailyReadingDone: syncProverb.dailyReadingDone,
    proverbsCompletedDays: syncProverb.proverbsCompletedDays,
    proverbsCompletedDates: syncProverb.proverbsCompletedDates,
  };

  const planAfterProverb = getDailyReadingPlan(afterProverb, today);
  assert.equal(planAfterProverb.dateStr, '2026-12-26');
  assert.equal(planAfterProverb.dayOfMonth, 26);
  assert.equal(planAfterProverb.completedCount, 1);
  assert.equal(planAfterProverb.items.find((i) => i.kind === 'proverb')?.completed, true);
  assert.equal(planAfterProverb.items.find((i) => i.kind === 'nt')?.completed, false);
  assert.equal(planAfterProverb.items.find((i) => i.kind === 'psalm')?.completed, false);
  assert.equal(planAfterProverb.items.find((i) => i.kind === 'psalm_prayer')?.completed, false);
  assert.equal(planAfterProverb.items.find((i) => i.kind === 'question')?.completed, false);
});

test('Scenarios 6, 7, 8: Completing all 5 tasks stays green through reload and before midnight', () => {
  const today = '2026-12-26';
  let state = createInitialState();
  const initialPlan = getDailyReadingPlan(state, today);
  const ntId = initialPlan.items.find((i) => i.kind === 'nt')!.chapterId;
  const psalmId = initialPlan.items.find((i) => i.kind === 'psalm')!.chapterId;
  const psalmNum = Number(psalmId.replace('psa-', ''));

  // 1. Complete proverb
  const s1 = applyChapterReadSync(state, 'pro-26', today);
  state = { ...state, ...s1 };
  // 2. Complete NT
  const s2 = applyChapterReadSync(state, ntId, today);
  state = { ...state, ...s2 };
  // 3. Complete full Psalm reading
  const s3 = applyChapterReadSync(state, psalmId, today, {
    visitedVerses: [1, 2, 3, 4, 5, 6],
    totalVerses: 6,
  });
  state = { ...state, ...s3 };
  // 4. Complete Psalm prayer (independent task)
  state = {
    ...state,
    dailyPsalmPrayedDates: [today],
    dailyAssignedChapters: {
      ...(state.dailyAssignedChapters ?? {}),
      [today]: { ntChapterId: ntId, psalmNum },
    },
    dailyReadingDone: {
      ...(state.dailyReadingDone ?? {}),
      [today]: [...(state.dailyReadingDone?.[today] ?? []), `psalm-prayer-${psalmId}`],
    },
  };
  // 5. Complete Daily Question
  const sq = applyDailyQuestionSync(state, 'correct', today);
  state = { ...state, ...sq };

  // Simulate reload via serialize + hydrateState
  const reloaded = hydrateState(JSON.parse(JSON.stringify(state)));
  const planReloaded = getDailyReadingPlan(reloaded, today);
  assert.equal(planReloaded.dayOfMonth, 26);
  assert.equal(planReloaded.completedCount, 5);
  assert.equal(planReloaded.allDone, true);
  assert.ok(planReloaded.items.every((item) => item.completed));

  // Verify returning at 23:55 BRT still shows day 26 completed (never day 27)
  const lateNight = formatDateKeyInTimeZone(new Date('2026-12-27T02:55:00.000Z'), 'America/Sao_Paulo');
  assert.equal(lateNight, '2026-12-26');
  const planLate = getDailyReadingPlan(reloaded, lateNight);
  assert.equal(planLate.allDone, true);
  assert.equal(planLate.items[0].chapterId, 'pro-26');
});

test('Recurring monthly Proverb history is preserved without auto-completing next month', () => {
  const state = createInitialState();
  state.readChapterIds = ['pro-26'];
  state.proverbsCompletedDays = [26];
  state.proverbsCompletedDates = ['2026-11-26'];

  const decPlan = getDailyReadingPlan(state, '2026-12-26');
  assert.equal(decPlan.items.find((i) => i.kind === 'proverb')?.completed, false);
  // Historical day 26 remains preserved in proverbsCompletedDays
  assert.ok(state.proverbsCompletedDays.includes(26));
});

test('getPreviousDateKey and getLocalDayOfMonth handle month/year rollovers safely', () => {
  assert.equal(getPreviousDateKey('2026-12-27'), '2026-12-26');
  assert.equal(getPreviousDateKey('2027-01-01'), '2026-12-31');
  assert.equal(getPreviousDateKey('2026-03-01'), '2026-02-28');
  assert.equal(getLocalDayOfMonth('2026-12-26'), 26);
  assert.equal(getLocalDayOfMonth('2026-12-01'), 1);
});

test('canAwardQuestionXp respects user timezone for daily quiz lock', () => {
  const state = createInitialState();
  state.dailyQuestionDate = '2026-12-26';
  // 2026-12-26 21:07 BRT === 2026-12-27T00:07:00Z
  const brtLateIso = '2026-12-27T00:07:00.000Z';
  assert.equal(
    canAwardQuestionXp(state, 'q-daily-next', 'correct', 'daily', brtLateIso, undefined, 'America/Sao_Paulo'),
    false,
  );
  // Once BRT hits 00:00 Dec 27 (03:00Z), daily XP unlocks
  const brtMidnightIso = '2026-12-27T03:00:00.000Z';
  assert.equal(
    canAwardQuestionXp(state, 'q-daily-next', 'correct', 'daily', brtMidnightIso, undefined, 'America/Sao_Paulo'),
    true,
  );
});

test('mergeTeolearnStates unions dailyReadingDone entries completed on different devices on the same day', () => {
  const base = createInitialState();
  const local = hydrateState({
    ...base,
    dailyReadingDone: { '2026-12-26': ['proverb-pro-26'] },
  });
  const remote = hydrateState({
    ...base,
    dailyReadingDone: { '2026-12-26': ['nt-mat-1'] },
  });

  const merged = mergeTeolearnStates(base, local, remote).mergedState;
  const doneToday = merged.dailyReadingDone?.['2026-12-26'] ?? [];
  assert.ok(doneToday.includes('proverb-pro-26'));
  assert.ok(doneToday.includes('nt-mat-1'));
});
