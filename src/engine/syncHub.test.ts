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
  applyDailyQuestionSync,
  buildAppProgressSummary,
  getPrayerCompletionCount,
} from './syncHub';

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

test('buildAppProgressSummary exposes live totals matching 216 NT lessons and 600 prayers', () => {
  const state = createInitialState();
  state.completedUnitIds = [NT_CURRICULUM[0].id, NT_CURRICULUM[1].id];
  state.prayedPrayerIds = [PRAYERS_LIBRARY[0].id, PRAYERS_LIBRARY[1].id, PRAYERS_LIBRARY[2].id];
  const summary = buildAppProgressSummary(state, '2026-12-26');

  assert.equal(summary.ntTotal, NT_CURRICULUM.length);
  assert.ok(summary.ntTotal >= 200);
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
