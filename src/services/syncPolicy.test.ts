import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../engine/storage';
import {
  classifyStateChange,
  computeFlushDelayMs,
  estimateChapterReadingOpsComparison,
  MAX_BATCHED_MUTATIONS_BEFORE_FLUSH,
  shouldScheduleCloudFlush,
  SYNC_DELAY_MS,
} from './syncPolicy';
import { computeSyncBackoffDelayMs } from './syncEngine';

test('classifies critical completions and authored content as immediate', () => {
  const base = createInitialState();

  assert.equal(
    classifyStateChange(base, { ...base, readChapterIds: ['jhn-4'] }).tier,
    'immediate',
  );
  assert.equal(
    classifyStateChange(base, { ...base, xp: base.xp + 15 }).tier,
    'immediate',
  );
  assert.equal(
    classifyStateChange(base, {
      ...base,
      notes: [
        {
          id: 'n1',
          chapterId: 'jhn-4',
          verseNumber: 14,
          reference: 'João 4:14',
          text: 'Água viva',
          createdAt: '2026-12-26T00:00:00Z',
        },
      ],
    }).tier,
    'immediate',
  );
  assert.equal(
    classifyStateChange(base, {
      ...base,
      profile: { ...base.profile, name: 'Novo Nome' },
    }).tier,
    'immediate',
  );
});

test('classifies theme and cosmetic UI preferences as local_only (zero standalone Firestore writes)', () => {
  const base = createInitialState();

  const themeRes = classifyStateChange(base, {
    ...base,
    preferences: { ...base.preferences, theme: base.preferences.theme === 'dark' ? 'light' : 'dark' },
  });
  assert.equal(themeRes.tier, 'local_only');
  assert.equal(shouldScheduleCloudFlush(themeRes.tier), false);

  const fontRes = classifyStateChange(base, {
    ...base,
    preferences: { ...base.preferences, paperTone: 'sepia' },
  });
  assert.equal(fontRes.tier, 'local_only');
  assert.equal(shouldScheduleCloudFlush(fontRes.tier), false);

  const notifPrefRes = classifyStateChange(base, {
    ...base,
    preferences: { ...base.preferences, soundEffects: false, quietDuringReading: true },
  });
  assert.equal(notifPrefRes.tier, 'local_only');
  assert.equal(shouldScheduleCloudFlush(notifPrefRes.tier), false);

  const bestRankRes = classifyStateChange(base, {
    ...base,
    profile: { ...base.profile, bestRankingPosition: 4, bestRankingMedalId: 'pos_4' },
  });
  assert.equal(bestRankRes.tier, 'local_only');
  assert.equal(shouldScheduleCloudFlush(bestRankRes.tier), false);
  assert.equal(bestRankRes.reasons.includes('ranking_best_local'), true);
});

test('classifies partial Bible reading, translation, Atlas, and section intros as batched', () => {
  const base = createInitialState();

  const versesRes = classifyStateChange(base, {
    ...base,
    chapterVisitedVerses: { 'jhn-4': [1, 2, 3] },
  });
  assert.equal(versesRes.hasChanges, true);
  assert.equal(versesRes.tier, 'batched');
  assert.equal(shouldScheduleCloudFlush(versesRes.tier), true);

  const posRes = classifyStateChange(base, {
    ...base,
    lastBibleVerse: 12,
  });
  assert.equal(posRes.tier, 'batched');

  const atlasRes = classifyStateChange(base, {
    ...base,
    atlasVisitedPlaceIds: ['jerusalem'],
  });
  assert.equal(atlasRes.tier, 'batched');

  const translationRes = classifyStateChange(base, {
    ...base,
    preferences: { ...base.preferences, defaultTranslation: 'nvi' },
  });
  assert.equal(translationRes.tier, 'batched');

  const introRes = classifyStateChange(base, {
    ...base,
    profile: { ...base.profile, seenIntros: { inicio: true } },
  });
  assert.equal(introRes.tier, 'batched');
});

test('classifies notification read flags and legacy tutorialSeen as background', () => {
  const base = createInitialState();

  const notifRes = classifyStateChange(base, {
    ...base,
    readNotificationIds: ['notif-1'],
  });
  assert.equal(notifRes.tier, 'background');

  const tutRes = classifyStateChange(base, {
    ...base,
    tutorialSeen: true,
  });
  assert.equal(tutRes.tier, 'background');

  const unchanged = classifyStateChange(base, base);
  assert.equal(unchanged.hasChanges, false);
});

test('computeFlushDelayMs respects tier delays and batch-threshold flush', () => {
  assert.equal(computeFlushDelayMs('immediate', 0), SYNC_DELAY_MS.immediate);
  assert.equal(computeFlushDelayMs('batched', 2), SYNC_DELAY_MS.batched);
  assert.ok(computeFlushDelayMs('batched', MAX_BATCHED_MUTATIONS_BEFORE_FLUSH) < 1000);
  assert.equal(computeFlushDelayMs('background', 0), SYNC_DELAY_MS.background);
  assert.equal(computeFlushDelayMs('local_only', 0), 0);
});

test('computeSyncBackoffDelayMs grows exponentially and caps at 60 seconds', () => {
  assert.equal(computeSyncBackoffDelayMs(1), 2_000);
  assert.equal(computeSyncBackoffDelayMs(2), 4_000);
  assert.equal(computeSyncBackoffDelayMs(3), 8_000);
  assert.equal(computeSyncBackoffDelayMs(4), 16_000);
  assert.equal(computeSyncBackoffDelayMs(5), 32_000);
  assert.equal(computeSyncBackoffDelayMs(6), 60_000);
  assert.equal(computeSyncBackoffDelayMs(12), 60_000);
});

test('estimateChapterReadingOpsComparison accurately computes savings for 15 verse bursts', () => {
  const cmp = estimateChapterReadingOpsComparison(15);
  assert.equal(cmp.legacy.reads, 75);
  assert.equal(cmp.legacy.writes, 30);
  assert.equal(cmp.legacy.totalOps, 105);
  assert.equal(cmp.optimized.reads, 1);
  assert.equal(cmp.optimized.writes, 2);
  assert.equal(cmp.optimized.totalOps, 3);
  assert.equal(cmp.savedReads, 74);
  assert.equal(cmp.savedWrites, 28);
  assert.ok(cmp.reductionPercent > 90);
});
