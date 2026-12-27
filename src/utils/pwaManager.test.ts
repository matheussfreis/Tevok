import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  clearInstallNeverShow,
  createDefaultPwaSnapshot,
  detectPwaPlatform,
  detectStandaloneDisplayMode,
  getSwStatusLabel,
  isAndroidUserAgent,
  isInstallDismissedWithinCooldown,
  isIOSSafariBrowser,
  isIOSUserAgent,
  markInstallPromptShownInSession,
  persistInstallDismissedAt,
  persistInstallNeverShow,
  PWA_DISMISS_COOLDOWN_MS,
  readInstallDismissedAt,
  readInstallNeverShow,
  resetSessionInstallPromptFlagForTests,
  resolveInstallModalAction,
  shouldAutoShowInstallModal,
  StorageLike,
  wasInstallPromptShownInSession,
} from './pwaManager';
import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/versioning';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('createDefaultPwaSnapshot separates official appVersion from cacheSchemaVersion', () => {
  const snap = createDefaultPwaSnapshot();
  assert.equal(snap.appVersion, APP_VERSION);
  assert.equal(snap.cacheSchemaVersion, PWA_CACHE_SCHEMA_VERSION);
  assert.notEqual(snap.appVersion, snap.cacheSchemaVersion);
  assert.equal(snap.isInstalled, false);
  assert.equal(snap.needRefresh, false);
});

test('platform userAgent helpers identify Android, iOS, iPadOS desktop mode, and Desktop accurately', () => {
  const androidUa =
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36';
  const iphoneUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
  const macDesktopUa =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';
  const iosChromeUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1';

  assert.equal(isIOSUserAgent(iphoneUa), true);
  assert.equal(isIOSUserAgent(androidUa), false);
  assert.equal(isIOSUserAgent(macDesktopUa, 'MacIntel', 5), true);
  assert.equal(isIOSUserAgent(macDesktopUa, 'MacIntel', 0), false);
  assert.equal(isAndroidUserAgent(androidUa), true);

  assert.equal(detectPwaPlatform({ userAgent: androidUa }), 'android');
  assert.equal(detectPwaPlatform({ userAgent: iphoneUa }), 'ios');
  assert.equal(detectPwaPlatform({ userAgent: macDesktopUa, platform: 'MacIntel', maxTouchPoints: 5 }), 'ios');
  assert.equal(detectPwaPlatform({ userAgent: macDesktopUa, platform: 'MacIntel', maxTouchPoints: 0 }), 'desktop');

  assert.equal(isIOSSafariBrowser(iphoneUa), true);
  assert.equal(isIOSSafariBrowser(iosChromeUa), false);
});

test('detectStandaloneDisplayMode detects standalone, minimal-ui, WCO, iOS standalone, and Android TWA referrer', () => {
  assert.equal(detectStandaloneDisplayMode(undefined), false);

  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: (q) => ({ matches: q === '(display-mode: standalone)' } as MediaQueryList),
      navigator: {} as Navigator,
    }),
    true,
  );

  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: (q) => ({ matches: q === '(display-mode: minimal-ui)' } as MediaQueryList),
      navigator: {} as Navigator,
    }),
    true,
  );

  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: false } as MediaQueryList),
      navigator: { standalone: true } as unknown as Navigator,
    }),
    true,
  );

  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: false } as MediaQueryList),
      navigator: { standalone: false } as unknown as Navigator,
      document: { referrer: 'android-app://com.tevok.app' },
    }),
    true,
  );

  assert.equal(
    detectStandaloneDisplayMode({
      matchMedia: () => ({ matches: false } as MediaQueryList),
      navigator: { standalone: false } as unknown as Navigator,
      document: { referrer: 'https://www.google.com/' },
    }),
    false,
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

test('permanent never-show and 7-day later preferences persist locally without Firestore', () => {
  const localStore = createMemoryStorage();
  const sessionStore = createMemoryStorage();

  resetSessionInstallPromptFlagForTests(sessionStore);
  assert.equal(readInstallNeverShow(localStore), false);
  assert.equal(wasInstallPromptShownInSession(sessionStore), false);

  markInstallPromptShownInSession(sessionStore);
  assert.equal(wasInstallPromptShownInSession(sessionStore), true);

  persistInstallDismissedAt('2026-12-20T12:00:00.000Z', localStore);
  assert.equal(readInstallDismissedAt(localStore), '2026-12-20T12:00:00.000Z');

  persistInstallNeverShow(localStore);
  assert.equal(readInstallNeverShow(localStore), true);

  // Even on a fresh session after reload/logout/login, local never-show persists
  resetSessionInstallPromptFlagForTests(createMemoryStorage());
  assert.equal(readInstallNeverShow(localStore), true);

  clearInstallNeverShow(localStore);
  assert.equal(readInstallNeverShow(localStore), false);
});

test('resolveInstallModalAction matches real browser capabilities without fake prompts', () => {
  assert.equal(
    resolveInstallModalAction({ platform: 'android', isInstallable: true, isInstalled: true }),
    null,
  );
  assert.equal(
    resolveInstallModalAction({ platform: 'android', isInstallable: true, isInstalled: false }),
    'native_prompt',
  );
  assert.equal(
    resolveInstallModalAction({ platform: 'android', isInstallable: false, isInstalled: false }),
    'android_manual_instructions',
  );
  assert.equal(
    resolveInstallModalAction({ platform: 'ios', isInstallable: false, isInstalled: false }),
    'ios_instructions',
  );
  assert.equal(
    resolveInstallModalAction({ platform: 'desktop', isInstallable: true, isInstalled: false }),
    'native_prompt',
  );
  assert.equal(
    resolveInstallModalAction({ platform: 'desktop', isInstallable: false, isInstalled: false }),
    'desktop_manual_instructions',
  );
});

test('shouldAutoShowInstallModal enforces post-login, overlay, cooldown, session, installed, and permanent rules', () => {
  const baseEligible = {
    isAppReady: true,
    isAuthenticated: true,
    hasActiveProfile: true,
    isCriticalFlowBusy: false,
    hasBlockingOverlayOpen: false,
    isInstalled: false,
    neverShowAgain: false,
    isDismissedInCooldown: false,
    shownThisSession: false,
    platform: 'android' as const,
    isInstallable: true,
  };

  // Android first eligible visit with native prompt
  assert.deepEqual(shouldAutoShowInstallModal(baseEligible), {
    shouldShow: true,
    mode: 'native_prompt',
    suppressedReason: null,
  });

  // Android without beforeinstallprompt falls back to manual Android guide
  assert.deepEqual(
    shouldAutoShowInstallModal({ ...baseEligible, isInstallable: false }),
    {
      shouldShow: true,
      mode: 'android_manual_instructions',
      suppressedReason: null,
    },
  );

  // iOS Safari eligible -> ios_instructions; iOS standalone -> suppressed
  assert.deepEqual(
    shouldAutoShowInstallModal({ ...baseEligible, platform: 'ios', isInstallable: false }),
    {
      shouldShow: true,
      mode: 'ios_instructions',
      suppressedReason: null,
    },
  );
  assert.deepEqual(
    shouldAutoShowInstallModal({
      ...baseEligible,
      platform: 'ios',
      isInstallable: false,
      isInstalled: true,
    }),
    {
      shouldShow: false,
      mode: null,
      suppressedReason: 'already_installed',
    },
  );

  // Desktop with/without native prompt
  assert.deepEqual(
    shouldAutoShowInstallModal({ ...baseEligible, platform: 'desktop', isInstallable: true }),
    {
      shouldShow: true,
      mode: 'native_prompt',
      suppressedReason: null,
    },
  );
  assert.deepEqual(
    shouldAutoShowInstallModal({ ...baseEligible, platform: 'desktop', isInstallable: false }),
    {
      shouldShow: true,
      mode: 'desktop_manual_instructions',
      suppressedReason: null,
    },
  );

  // Blocking conditions
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, isAppReady: false }).suppressedReason,
    'app_not_ready',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, isAuthenticated: false }).suppressedReason,
    'unauthenticated',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, hasActiveProfile: false }).suppressedReason,
    'no_active_profile',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, isCriticalFlowBusy: true }).suppressedReason,
    'critical_flow_busy',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, hasBlockingOverlayOpen: true }).suppressedReason,
    'blocking_overlay',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, isInstalled: true }).suppressedReason,
    'already_installed',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, neverShowAgain: true }).suppressedReason,
    'never_show_again',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, isDismissedInCooldown: true }).suppressedReason,
    'dismissed_cooldown',
  );
  assert.equal(
    shouldAutoShowInstallModal({ ...baseEligible, shownThisSession: true }).suppressedReason,
    'already_shown_in_session',
  );
});

test('getSwStatusLabel returns clear Portuguese status messages for every SW state', () => {
  assert.ok(getSwStatusLabel('offline_ready').toLowerCase().includes('pwa'));
  assert.ok(getSwStatusLabel('update_available').toLowerCase().includes('nova versão'));
  assert.ok(getSwStatusLabel('updating').toLowerCase().includes('atualização'));
  assert.ok(getSwStatusLabel('unsupported').length > 5);
});

test('PWA manifest config and PWAInstallModal copy adhere strictly to TEVOK specification', () => {
  const root = path.resolve(process.cwd());
  const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.ok(viteCfg.includes("name: 'TEVOK'"));
  assert.ok(viteCfg.includes("short_name: 'TEVOK'"));
  assert.ok(viteCfg.includes("display: 'standalone'"));
  assert.ok(viteCfg.includes("start_url: '/'"));
  assert.ok(viteCfg.includes("scope: '/'"));
  assert.ok(viteCfg.includes('prefer_related_applications: false'));
  assert.ok(viteCfg.includes('/^\\/__\\//'));

  const modalSrc = fs.readFileSync(path.join(root, 'src/components/PWAInstallModal.tsx'), 'utf8');
  assert.ok(modalSrc.includes('Tenha o TEVOK no seu dispositivo.'));
  assert.ok(
    modalSrc.includes(
      'Instale o TEVOK para acessar seus estudos bíblicos com mais praticidade, diretamente pela tela inicial.',
    ),
  );
  assert.ok(modalSrc.includes('Instalar TEVOK'));
  assert.ok(modalSrc.includes('Como instalar'));
  assert.ok(modalSrc.includes('Mais tarde'));
  assert.ok(modalSrc.includes('Não mostrar novamente'));
});
