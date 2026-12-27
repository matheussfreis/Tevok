import test from 'node:test';
import assert from 'node:assert/strict';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import { getDailyReadingPlan } from './dailyReadingPlan';
import { buildSmartNotifications } from './notificationsEngine';
import { ALL_SOUND_CUES, playSoundCue } from './soundEffects';
import { createInitialState } from './storage';
import {
  applyChapterReadSync,
  applyDailyPsalmPrayerSync,
  applyDailyQuestionSync,
  buildAppProgressSummary,
  getPrayerCompletionCount,
  isFullChapterRead,
} from './syncHub';
import { buildRecentProfileActivities } from '../utils/profileIdentity';

test('applyChapterReadSync marks daily NT, Psalm, and Proverb chapter in sync across modules', () => {
  const today = '2026-12-26';
  const base = createInitialState();

  const proverbPatch = applyChapterReadSync(base, 'pro-26', today);
  assert.ok(proverbPatch.didUpdateAny);
  const afterProverb = { ...base, ...proverbPatch };
  assert.ok(afterProverb.readChapterIds.includes('pro-26'));
  assert.ok((afterProverb.proverbsCompletedDays ?? []).includes(26));
  assert.ok((afterProverb.proverbsCompletedDates ?? []).includes(today));
  assert.ok((afterProverb.dailyReadingDone?.[today] ?? []).includes('proverb-pro-26'));

  const ntPatch = applyChapterReadSync(afterProverb, 'mat-1', today);
  assert.ok(ntPatch.didUpdateAny);
  const afterNt = { ...afterProverb, ...ntPatch };
  assert.ok(afterNt.readChapterIds.includes('mat-1'));
  const planAfterNt = getDailyReadingPlan(afterNt, today);
  const ntItem = planAfterNt.items.find((i) => i.kind === 'nt');
  assert.equal(ntItem?.chapterId, 'mat-1');
  assert.equal(ntItem?.completed, true);
});

test('applyDailyQuestionSync updates both dailyQuestionDate/Outcome and dailyReadingDone', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const next = { ...base, ...applyDailyQuestionSync(base, 'correct', today) };

  assert.equal(next.dailyQuestionDate, today);
  assert.equal(next.dailyQuestionOutcome, 'correct');
  assert.ok((next.dailyReadingDone?.[today] ?? []).includes(`daily-question-${today}`));

  const plan = getDailyReadingPlan(next, today);
  const qItem = plan.items.find((i) => i.kind === 'question');
  assert.equal(qItem?.completed, true);
});

test('Scenario 8: Completing ONLY Daily Psalm prayer completes psalm_prayer (+8 XP) and leaves Psalm reading pending', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const initialPlan = getDailyReadingPlan(base, today);
  const psalmId = initialPlan.items.find((i) => i.kind === 'psalm')!.chapterId;
  const psalmNum = Number(psalmId.replace('psa-', ''));

  const praySync = applyDailyPsalmPrayerSync(base, psalmNum, psalmId, today);
  assert.equal(praySync.didUpdate, true);
  assert.equal(praySync.xpGain, 8);

  const afterPray = {
    ...base,
    xp: base.xp + praySync.xpGain,
    dailyPsalmPrayedDates: praySync.dailyPsalmPrayedDates,
    dailyAssignedChapters: praySync.dailyAssignedChapters,
    dailyReadingDone: praySync.dailyReadingDone,
  };

  const plan = getDailyReadingPlan(afterPray, today);
  assert.equal(plan.items.find((i) => i.kind === 'psalm_prayer')?.completed, true);
  assert.equal(plan.items.find((i) => i.kind === 'psalm')?.completed, false);
  assert.equal(plan.completedCount, 1);
  assert.equal(afterPray.xp, 8);
  assert.ok(!(afterPray.dailyReadingDone?.[today] ?? []).includes(`psalm-${psalmId}`));
});

test('Scenario 9: Partial Psalm reading is rejected; completing full Psalm reading marks ONLY psalm (+10 XP) and leaves psalm_prayer pending', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const initialPlan = getDailyReadingPlan(base, today);
  const psalmId = initialPlan.items.find((i) => i.kind === 'psalm')!.chapterId;

  assert.equal(isFullChapterRead([1, 2, 3], 6), false);
  assert.equal(isFullChapterRead([1, 2, 3, 4, 5, 6], 6), true);

  // Partial read (5 of 6 verses) MUST NOT complete the chapter or grant XP
  const partial = applyChapterReadSync(base, psalmId, today, {
    visitedVerses: [1, 2, 3, 4, 5],
    totalVerses: 6,
  });
  assert.equal(partial.didUpdateAny, false);
  assert.equal(partial.xpGain, 0);

  // Full chapter read (all 6 of 6 verses) completes ONLY psalm reading
  const full = applyChapterReadSync(base, psalmId, today, {
    visitedVerses: [1, 2, 3, 4, 5, 6],
    totalVerses: 6,
  });
  assert.equal(full.didUpdateAny, true);
  assert.equal(full.xpGain, 10);

  const afterRead = {
    ...base,
    xp: base.xp + full.xpGain,
    readChapterIds: full.readChapterIds,
    dailyAssignedChapters: full.dailyAssignedChapters,
    dailyReadingDone: full.dailyReadingDone,
  };

  const plan = getDailyReadingPlan(afterRead, today);
  assert.equal(plan.items.find((i) => i.kind === 'psalm')?.completed, true);
  assert.equal(plan.items.find((i) => i.kind === 'psalm_prayer')?.completed, false);
  assert.equal(plan.completedCount, 1);
  assert.equal(afterRead.xp, 10);
});

test('Scenario 10 & 11: Completing both Psalm tasks in either order grants +18 XP total; repeating either grants 0 duplicate XP', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const psalmId = getDailyReadingPlan(base, today).items.find((i) => i.kind === 'psalm')!.chapterId;
  const psalmNum = Number(psalmId.replace('psa-', ''));

  // Order A: Pray first (+8 XP), then read full Psalm (+10 XP)
  const a1 = applyDailyPsalmPrayerSync(base, psalmNum, psalmId, today);
  const stateA1 = { ...base, xp: base.xp + a1.xpGain, ...a1 };
  const a2 = applyChapterReadSync(stateA1, psalmId, today, { visitedVerses: [1, 2, 3], totalVerses: 3 });
  const stateA2 = { ...stateA1, xp: stateA1.xp + a2.xpGain, ...a2 };
  assert.equal(stateA2.xp, 18);
  assert.equal(getDailyReadingPlan(stateA2, today).items.find((i) => i.kind === 'psalm')?.completed, true);
  assert.equal(getDailyReadingPlan(stateA2, today).items.find((i) => i.kind === 'psalm_prayer')?.completed, true);

  // Repeat prayer and repeat reading on same day -> 0 duplicate XP
  const repeatPray = applyDailyPsalmPrayerSync(stateA2, psalmNum, psalmId, today);
  assert.equal(repeatPray.didUpdate, false);
  assert.equal(repeatPray.xpGain, 0);
  const repeatRead = applyChapterReadSync(stateA2, psalmId, today, { visitedVerses: [1, 2, 3], totalVerses: 3 });
  assert.equal(repeatRead.didUpdateAny, false);
  assert.equal(repeatRead.xpGain, 0);

  // Order B: Read full Psalm first (+10 XP), then pray (+8 XP)
  const b1 = applyChapterReadSync(base, psalmId, today, { visitedVerses: [1, 2, 3], totalVerses: 3 });
  const stateB1 = { ...base, xp: base.xp + b1.xpGain, ...b1 };
  const b2 = applyDailyPsalmPrayerSync(stateB1, psalmNum, psalmId, today);
  const stateB2 = { ...stateB1, xp: stateB1.xp + b2.xpGain, ...b2 };
  assert.equal(stateB2.xp, 18);
  assert.equal(getDailyReadingPlan(stateB2, today).completedCount, 2);
});

test('Scenario 12: Activity history and daily progress reflect both Psalm reading and Psalm prayer accurately', () => {
  const today = '2026-12-26';
  const base = createInitialState();
  const psalmId = getDailyReadingPlan(base, today).items.find((i) => i.kind === 'psalm')!.chapterId;
  const psalmNum = Number(psalmId.replace('psa-', ''));

  const pray = applyDailyPsalmPrayerSync(base, psalmNum, psalmId, today);
  const state = {
    ...base,
    dailyPsalmPrayedDates: pray.dailyPsalmPrayedDates,
    readingHistory: [
      { chapterId: psalmId, reference: `Salmos ${psalmNum}`, visitedAt: '2026-12-26T14:00:00.000Z' },
    ],
  };

  const activities = buildRecentProfileActivities(state, 10);
  assert.ok(activities.some((a) => a.kind === 'prayer' && a.title === 'Oração do Salmo do Dia'));
  assert.ok(activities.some((a) => a.kind === 'reading' && a.chapterId === psalmId));

  const summary = buildAppProgressSummary(
    { ...state, dailyReadingDone: pray.dailyReadingDone, dailyAssignedChapters: pray.dailyAssignedChapters },
    today
  );
  assert.equal(summary.dailyTotal, 5);
  assert.equal(summary.dailyCompleted, 1);
});

test('buildAppProgressSummary exposes live totals matching 170 organic NT lessons and 600 prayers', () => {
  const state = createInitialState();
  state.completedUnitIds = [NT_CURRICULUM[0].id, NT_CURRICULUM[1].id];
  state.prayedPrayerIds = [PRAYERS_LIBRARY[0].id, PRAYERS_LIBRARY[1].id, PRAYERS_LIBRARY[2].id];
  const summary = buildAppProgressSummary(state, '2026-12-26');

  assert.equal(summary.ntTotal, NT_CURRICULUM.length);
  assert.equal(summary.ntTotal, 170);
  assert.equal(summary.ntCompleted, 2);
  assert.equal(summary.prayersTotal, PRAYERS_LIBRARY.length);
  assert.ok(summary.prayersTotal >= 600);
  assert.equal(summary.prayersCompleted, 3);
  assert.equal(getPrayerCompletionCount(state).uniquePrayedCount, 3);

  const notifs = buildSmartNotifications(state);
  const ntNotif = notifs.find((n) => n.category === 'next_lesson');
  assert.ok(ntNotif?.message.includes(String(NT_CURRICULUM.length)));
});

test('soundEffects exports all 16 cues and runs safely without window/AudioContext in Node', () => {
  assert.equal(ALL_SOUND_CUES.length, 16);
  for (const cue of ALL_SOUND_CUES) {
    assert.doesNotThrow(() => playSoundCue(cue, true));
    assert.doesNotThrow(() => playSoundCue(cue, false));
  }
});
