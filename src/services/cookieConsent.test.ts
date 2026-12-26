import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildCookiePreferencesChoice,
  canLoadScriptWithConsent,
  clearStoredCookiePreferences,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  createDefaultCookiePreferences,
  isConsentCategoryAllowed,
  persistCookiePreferencesLocally,
  persistTermsAcceptance,
  readStoredCookiePreferences,
  readTermsAcceptance,
  resolvePreAuthGateStep,
  SERVICE_CONSENT_CLASSIFICATION,
  StorageLike,
  TERMS_VERSION,
  toFirestoreCookiePreferences,
} from './cookieConsent';

const ROOT = path.resolve(process.cwd());

function createMemoryStorage(): StorageLike & { raw: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    raw: () => Object.fromEntries(map.entries()),
  };
}

test('first access without stored cookie choice resolves strictly to cookies step and blocks non-essential categories', () => {
  const storage = createMemoryStorage();
  const prefs = readStoredCookiePreferences(storage);
  const terms = readTermsAcceptance(storage);

  assert.equal(prefs, null);
  assert.equal(terms, null);
  assert.equal(resolvePreAuthGateStep(prefs, terms), 'cookies');

  // Essential services allowed; optional scripts strictly blocked prior to consent
  assert.equal(isConsentCategoryAllowed('essential', prefs), true);
  assert.equal(isConsentCategoryAllowed('analytics', prefs), false);
  assert.equal(isConsentCategoryAllowed('marketing', prefs), false);
  assert.equal(canLoadScriptWithConsent('analytics', prefs), false);
  assert.equal(canLoadScriptWithConsent('marketing', prefs), false);
});

test('accept all persists essential, analytics, and marketing choices and advances gate to terms (not directly to landing)', () => {
  const storage = createMemoryStorage();
  const accepted = buildCookiePreferencesChoice({
    preferences: true,
    analytics: true,
    marketing: true,
    nowIso: '2026-12-26T15:00:00.000Z',
  });
  persistCookiePreferencesLocally(accepted, storage);

  const loaded = readStoredCookiePreferences(storage);
  assert.ok(loaded);
  assert.equal(loaded.essential, true);
  assert.equal(loaded.analytics, true);
  assert.equal(loaded.marketing, true);
  assert.equal(loaded.consentVersion, CONSENT_VERSION);

  assert.equal(canLoadScriptWithConsent('analytics', loaded), true);
  assert.equal(canLoadScriptWithConsent('marketing', loaded), true);

  // Terms still required before landing page
  assert.equal(resolvePreAuthGateStep(loaded, readTermsAcceptance(storage)), 'terms');
});

test('reject optional keeps only essential active, persists choice, and blocks optional scripts', () => {
  const storage = createMemoryStorage();
  const rejected = buildCookiePreferencesChoice({
    preferences: false,
    analytics: false,
    marketing: false,
    nowIso: '2026-12-26T15:01:00.000Z',
  });
  persistCookiePreferencesLocally(rejected, storage);

  const loaded = readStoredCookiePreferences(storage);
  assert.ok(loaded);
  assert.equal(loaded.essential, true);
  assert.equal(loaded.preferences, false);
  assert.equal(loaded.analytics, false);
  assert.equal(loaded.marketing, false);

  assert.equal(isConsentCategoryAllowed('essential', loaded), true);
  assert.equal(canLoadScriptWithConsent('analytics', loaded), false);
  assert.equal(canLoadScriptWithConsent('marketing', loaded), false);
  assert.equal(resolvePreAuthGateStep(loaded, null), 'terms');
});

test('custom selection, update, and revocation persist accurately', () => {
  const storage = createMemoryStorage();
  const custom = buildCookiePreferencesChoice({
    preferences: true,
    analytics: true,
    marketing: false,
    nowIso: '2026-12-26T15:02:00.000Z',
  });
  persistCookiePreferencesLocally(custom, storage);

  let loaded = readStoredCookiePreferences(storage);
  assert.equal(loaded?.analytics, true);
  assert.equal(loaded?.marketing, false);
  assert.equal(canLoadScriptWithConsent('analytics', loaded), true);
  assert.equal(canLoadScriptWithConsent('marketing', loaded), false);

  // Revoke consent completely
  clearStoredCookiePreferences(storage);
  loaded = readStoredCookiePreferences(storage);
  assert.equal(loaded, null);
  assert.equal(resolvePreAuthGateStep(loaded, readTermsAcceptance(storage)), 'cookies');
  assert.equal(canLoadScriptWithConsent('analytics', loaded), false);
});

test('stale or corrupted stored consent records force re-consent instead of implicit acceptance', () => {
  const storage = createMemoryStorage();
  storage.setItem(
    CONSENT_STORAGE_KEY,
    JSON.stringify({
      essential: true,
      preferences: true,
      analytics: true,
      marketing: true,
      consentVersion: 'outdated-v0',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  );
  assert.equal(readStoredCookiePreferences(storage), null);

  storage.setItem(CONSENT_STORAGE_KEY, '{invalid-json');
  assert.equal(readStoredCookiePreferences(storage), null);
});

test('landing page displays ONLY after both cookie consent and explicit Terms confirmation', () => {
  const storage = createMemoryStorage();

  // Attempting to accept terms without cookies still routes to cookies first
  const termsOnly = persistTermsAcceptance(storage, '2026-12-26T15:05:00.000Z');
  assert.equal(termsOnly.accepted, true);
  assert.equal(termsOnly.version, TERMS_VERSION);
  assert.equal(resolvePreAuthGateStep(null, termsOnly), 'cookies');

  // Record cookies -> both valid -> landing!
  const cookies = buildCookiePreferencesChoice({
    preferences: false,
    analytics: false,
    marketing: false,
    nowIso: '2026-12-26T15:06:00.000Z',
  });
  persistCookiePreferencesLocally(cookies, storage);
  assert.equal(
    resolvePreAuthGateStep(readStoredCookiePreferences(storage), readTermsAcceptance(storage)),
    'landing',
  );
});

test('toFirestoreCookiePreferences matches deployed firestore.rules hasOnly whitelist', () => {
  const full = buildCookiePreferencesChoice({
    preferences: true,
    analytics: true,
    marketing: true,
    nowIso: '2026-12-26T15:07:00.000Z',
  });
  const fsPayload = toFirestoreCookiePreferences(full);
  assert.deepEqual(Object.keys(fsPayload).sort(), [
    'analytics',
    'essential',
    'preferences',
    'updatedAt',
  ]);
  assert.equal(fsPayload.essential, true);
  assert.equal(fsPayload.preferences, true);
  assert.equal(fsPayload.analytics, true);
});

test('Google/Firebase service classification is accurate and no non-essential scripts exist in index.html or firebase.ts', () => {
  const authEntry = SERVICE_CONSENT_CLASSIFICATION.find((s) =>
    s.service.includes('Firebase Authentication'),
  );
  const analyticsEntry = SERVICE_CONSENT_CLASSIFICATION.find((s) => s.category === 'analytics');
  const marketingEntry = SERVICE_CONSENT_CLASSIFICATION.find((s) => s.category === 'marketing');

  assert.equal(authEntry?.category, 'essential');
  assert.equal(analyticsEntry?.activeNow, false);
  assert.equal(analyticsEntry?.requiresConsent, true);
  assert.equal(marketingEntry?.activeNow, false);
  assert.equal(marketingEntry?.requiresConsent, true);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(/googletagmanager|gtag\(|fbq\(|google-analytics|hotjar|doubleclick/i.test(html), false);

  const firebaseSrc = fs.readFileSync(path.join(ROOT, 'src/services/firebase.ts'), 'utf8');
  assert.equal(firebaseSrc.includes('firebase/analytics'), false);
  assert.equal(firebaseSrc.includes('getAnalytics'), false);

  // Default preferences never enable optional categories
  const def = createDefaultCookiePreferences();
  assert.equal(def.analytics, false);
  assert.equal(def.marketing, false);
});
