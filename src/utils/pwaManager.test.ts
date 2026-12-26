import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultPwaSnapshot,
  detectStandaloneDisplayMode,
  getSwStatusLabel,
  isAndroidUserAgent,
  isInstallDismissedWithinCooldown,
  isIOSUserAgent,
  PWA_DISMISS_COOLDOWN_MS,
} from './pwaManager';
import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/versioning';

test('createDefaultPwaSnapshot separates official appVersion from cacheSchemaVersion', () => {
  const snap = createDefaultPwaSnapshot();
  assert.equal(snap.appVersion, APP_VERSION);
  assert.equal(snap.cacheSchemaVersion, PWA_CACHE_SCHEMA_VERSION);
  assert.notEqual(snap.appVersion, snap.cacheSchemaVersion);
  assert.equal(snap.isInstalled, false);
  assert.equal(snap.needRefresh, false);
});

test('platform userAgent helpers identify iOS and Android accurately', () => {
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0'),
    false
  );
  assert.equal(
    isAndroidUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0'),
    true
  );
});

test('detectStandaloneDisplayMode detects both matchMedia standalone and iOS navigator.standalone', () => {
  assert.equal(detectStandaloneDisplayMode(undefined), false);
  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: true } as MediaQueryList),
      navigator: {} as Navigator,
    }),
    true
  );
  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: false } as MediaQueryList),
      navigator: { standalone: true } as unknown as Navigator,
    }),
    true
  );
  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: false } as MediaQueryList),
      navigator: { standalone: false } as unknown as Navigator,
    }),
    false
  );
});

test('isInstallDismissedWithinCooldown suppresses repeated prompts for 7 days', () => {
  const now = Date.parse('2026-12-26T12:00:00.000Z');
  const twoDaysAgo = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();
  const eightDaysAgo = new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString();

  assert.equal(isInstallDismissedWithinCooldown(null, now), false);
  assert.equal(isInstallDismissedWithinCooldown('invalid-date', now), false);
  assert.equal(isInstallDismissedWithinCooldown(twoDaysAgo, now, PWA_DISMISS_COOLDOWN_MS), true);
  assert.equal(isInstallDismissedWithinCooldown(eightDaysAgo, now, PWA_DISMISS_COOLDOWN_MS), false);
});

test('getSwStatusLabel returns clear Portuguese status messages for every SW state', () => {
  assert.ok(getSwStatusLabel('offline_ready').toLowerCase().includes('pwa'));
  assert.ok(getSwStatusLabel('update_available').toLowerCase().includes('nova versão'));
  assert.ok(getSwStatusLabel('updating').toLowerCase().includes('atualização'));
  assert.ok(getSwStatusLabel('unsupported').length > 5);
});
