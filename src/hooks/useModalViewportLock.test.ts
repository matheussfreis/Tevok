import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeVisualViewportBounds,
  normalizeScrollSnapshot,
} from './useModalViewportLock.ts';

test('computeVisualViewportBounds centers within full viewport on desktop and mobile', () => {
  const desktop = computeVisualViewportBounds({
    layoutHeight: 900,
    visualHeight: 900,
    visualOffsetTop: 0,
  });
  assert.deepEqual(desktop, {
    top: 0,
    height: 900,
    maxDialogHeight: 868,
  });
});

test('computeVisualViewportBounds adapts cleanly when Android soft keyboard shrinks visualViewport', () => {
  const withKeyboard = computeVisualViewportBounds({
    layoutHeight: 844,
    visualHeight: 492,
    visualOffsetTop: 18,
    paddingPx: 24,
  });
  assert.deepEqual(withKeyboard, {
    top: 18,
    height: 492,
    maxDialogHeight: 468,
  });
});

test('computeVisualViewportBounds clamps extreme/invalid values safely', () => {
  const tiny = computeVisualViewportBounds({
    layoutHeight: 800,
    visualHeight: 120,
    visualOffsetTop: -10,
  });
  assert.equal(tiny.top, 0);
  assert.equal(tiny.height, 240);
  assert.equal(tiny.maxDialogHeight, 208);

  const missing = computeVisualViewportBounds({
    layoutHeight: Number.NaN,
    visualHeight: null,
    visualOffsetTop: undefined,
  });
  assert.equal(missing.top, 0);
  assert.equal(missing.height, 720);
  assert.equal(missing.maxDialogHeight, 688);
});

test('normalizeScrollSnapshot preserves exact scroll offsets and clamps negatives/NaN', () => {
  assert.deepEqual(normalizeScrollSnapshot(12.4, 648.7), {
    scrollX: 12,
    scrollY: 649,
  });
  assert.deepEqual(normalizeScrollSnapshot(-20, Number.NaN), {
    scrollX: 0,
    scrollY: 0,
  });
});
