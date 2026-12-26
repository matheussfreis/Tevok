import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../engine/storage';
import {
  classifyStateChange,
  computeFlushDelayMs,
  estimateChapterReadingOpsComparison,
  MAX_BATCHED_MUTATIONS_BEFORE_FLUSH,
  SYNC_DELAY_MS,
} from './syncPolicy';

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
      preferences: { ...base.preferences, defaultTranslation: 'nvi' },
    }).tier,
    'immediate',
  );
});

test('classifies partial Bible reading progress and Atlas exploration as batched', () => {
  const base = createInitialState();

  const versesRes = classifyStateChange(base, {
    ...base,
    chapterVisitedVerses: { 'jhn-4': [1, 2, 3] },
  });
  assert.equal(versesRes.hasChanges, true);
  assert.equal(versesRes.tier, 'batched');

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
});

test('classifies cosmetic preferences and notification read flags as background', () => {
  const base = createInitialState();

  const notifRes = classifyStateChange(base, {
    ...base,
    readNotificationIds: ['notif-1'],
  });
  assert.equal(notifRes.tier, 'background');

  const fontRes = classifyStateChange(base, {
    ...base,
    preferences: { ...base.preferences, paperTone: 'sepia' },
  });
  assert.equal(fontRes.tier, 'background');

  const unchanged = classifyStateChange(base, base);
  assert.equal(unchanged.hasChanges, false);
});

test('computeFlushDelayMs respects tier delays and batch-threshold flush', () => {
  assert.equal(computeFlushDelayMs('immediate', 0), SYNC_DELAY_MS.immediate);
  assert.equal(computeFlushDelayMs('batched', 2), SYNC_DELAY_MS.batched);
  assert.ok(computeFlushDelayMs('batched', MAX_BATCHED_MUTATIONS_BEFORE_FLUSH) < 1000);
  assert.equal(computeFlushDelayMs('background', 0), SYNC_DELAY_MS.background);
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
