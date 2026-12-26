import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInitialState, hydrateState } from '../engine/storage';
import {
  executeConfirmedLegacyMigration,
  inspectLegacyLocalData,
  LEGACY_BIBLIOMANCY_SAVED_KEY,
  LEGACY_STATE_KEY,
  StorageAdapter,
} from './legacyMigration';
import {
  buildCookiePreferencesChoice,
  CONSENT_VERSION,
  createDefaultCookiePreferences,
} from './cookieConsent';
import {
  detectDirtyScopes,
  findNextAvailableSlot,
  MAX_PROFILES_PER_ACCOUNT,
  PROFILE_SLOTS,
  stripUndefined,
} from './tevokRepository';

const ROOT = path.resolve(process.cwd());

function createMemoryStorage(initial: Record<string, string> = {}): StorageAdapter & {
  dump: () => Record<string, string>;
} {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    removeItem: (key: string) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('user-data persistence is completely removed from localStorage in storage.ts and BibliomancyModule.tsx', () => {
  const storageSrc = fs.readFileSync(path.join(ROOT, 'src/engine/storage.ts'), 'utf8');
  assert.equal(storageSrc.includes('localStorage.setItem'), false, 'storage.ts must never write user data to localStorage');
  assert.equal(storageSrc.includes('persistState'), false, 'storage.ts must not export legacy persistState');

  const biblioSrc = fs.readFileSync(path.join(ROOT, 'src/components/BibliomancyModule.tsx'), 'utf8');
  assert.equal(biblioSrc.includes('localStorage'), false, 'BibliomancyModule must not use localStorage');
});

test('multi-profile slot allocator strictly enforces maximum of 3 profiles per Google account', () => {
  assert.equal(MAX_PROFILES_PER_ACCOUNT, 3);
  assert.deepEqual([...PROFILE_SLOTS], ['slot_1', 'slot_2', 'slot_3']);

  assert.equal(findNextAvailableSlot([]), 'slot_1');
  assert.equal(findNextAvailableSlot(['slot_1']), 'slot_2');
  assert.equal(findNextAvailableSlot(['slot_1', 'slot_3']), 'slot_2');
  assert.equal(findNextAvailableSlot(['slot_1', 'slot_2', 'slot_3']), null);
});

test('stripUndefined recursively removes undefined fields while preserving valid nested values', () => {
  const cleaned = stripUndefined({
    name: 'Maria',
    age: undefined,
    nested: { ok: true, drop: undefined },
    list: [1, { a: 'x', b: undefined }],
  });
  assert.deepEqual(cleaned, {
    name: 'Maria',
    nested: { ok: true },
    list: [1, { a: 'x' }],
  });
});

test('detectDirtyScopes isolates changed buckets to avoid redundant Firestore writes', () => {
  const prev = createInitialState();
  const nextProgress = { ...prev, readChapterIds: [...prev.readChapterIds, 'jhn-3'] };
  const d1 = detectDirtyScopes(prev, nextProgress);
  assert.equal(d1.profile, false);
  assert.deepEqual(d1.buckets, ['progress']);

  const nextLibrary = {
    ...prev,
    favorites: [
      {
        key: 'jhn-3:16',
        chapterId: 'jhn-3',
        verseNumber: 16,
        reference: 'João 3:16',
        text: 'Porque Deus amou o mundo de tal maneira...',
        createdAt: '2026-12-26',
      },
    ],
  };
  const d2 = detectDirtyScopes(prev, nextLibrary);
  assert.equal(d2.profile, false);
  assert.deepEqual(d2.buckets, ['library']);

  const nextProfile = { ...prev, xp: prev.xp + 25 };
  const d3 = detectDirtyScopes(prev, nextProfile);
  assert.equal(d3.profile, true);
  assert.deepEqual(d3.buckets, []);
});

test('legacy migration inspects, verifies cloud read-back, and clears localStorage ONLY after confirmation', async () => {
  const legacyState = hydrateState({
    xp: 480,
    readChapterIds: ['jhn-1', 'jhn-2'],
    notes: [
      {
        id: 'n-1',
        chapterId: 'jhn-1',
        reference: 'João 1:1',
        verseNumber: 1,
        text: 'No princípio era o Verbo.',
        createdAt: '2026-12-20',
      },
    ],
    profile: {
      ...createInitialState().profile,
      name: 'Ester',
      onboardingComplete: true,
    },
  });

  const mem = createMemoryStorage({
    [LEGACY_STATE_KEY]: JSON.stringify(legacyState),
    [LEGACY_BIBLIOMANCY_SAVED_KEY]: JSON.stringify(['bib-1']),
  });

  const summary = await inspectLegacyLocalData(mem);
  assert.equal(summary.hasLegacyData, true);
  assert.equal(summary.profileName, 'Ester');
  assert.equal(summary.xp, 480);
  assert.equal(summary.readChaptersCount, 2);
  assert.equal(summary.notesCount, 1);

  // 1. Failure during cloud persistence MUST preserve legacy local data (rollback safety)
  const failedPersist = await executeConfirmedLegacyMigration({
    legacy: summary,
    persistToCloud: async () => {
      throw new Error('Network unreachable');
    },
    verifyCloudIntegrity: async () => true,
    storageOverride: mem,
  });
  assert.equal(failedPersist.migrated, false);
  assert.ok(mem.getItem(LEGACY_STATE_KEY), 'Legacy state must remain intact after write error');

  // 2. Failure during read-back integrity check MUST preserve legacy local data
  const failedVerify = await executeConfirmedLegacyMigration({
    legacy: summary,
    persistToCloud: async () => {},
    verifyCloudIntegrity: async () => false,
    storageOverride: mem,
  });
  assert.equal(failedVerify.migrated, false);
  assert.ok(mem.getItem(LEGACY_STATE_KEY), 'Legacy state must remain intact after verification error');

  // 3. Successful persist + read-back verification cleans legacy local keys
  let cloudSavedXp = 0;
  const succeeded = await executeConfirmedLegacyMigration({
    legacy: summary,
    persistToCloud: async (s) => {
      cloudSavedXp = s.xp;
    },
    verifyCloudIntegrity: async (expected) => cloudSavedXp === expected.xp,
    storageOverride: mem,
  });
  assert.equal(succeeded.migrated, true);
  assert.equal(succeeded.verified, true);
  assert.equal(mem.getItem(LEGACY_STATE_KEY), null);
  assert.equal(mem.getItem(LEGACY_BIBLIOMANCY_SAVED_KEY), null);
});

test('cookie consent defaults to essential-only and produces valid LGPD choice timestamps', () => {
  const def = createDefaultCookiePreferences();
  assert.equal(def.essential, true);
  assert.equal(def.preferences, false);
  assert.equal(def.analytics, false);
  assert.equal(def.marketing, false);
  assert.ok(CONSENT_VERSION.includes('lgpd'));

  const custom = buildCookiePreferencesChoice({ preferences: true, analytics: false, marketing: false });
  assert.equal(custom.essential, true);
  assert.equal(custom.preferences, true);
  assert.equal(custom.analytics, false);
  assert.equal(custom.marketing, false);
  assert.ok(custom.updatedAt.length > 10);
});

test('rebranding hygiene: zero visible TEOLEARN references remain in primary UI, manifest, and HTML entrypoints', () => {
  const checkedFiles = [
    'index.html',
    'public/connectivity.json',
    'src/config/appMeta.ts',
    'src/components/StartupSplash.tsx',
    'src/components/AuthScreen.tsx',
    'src/components/ProfileSelectorScreen.tsx',
    'src/components/LegalModal.tsx',
    'src/components/CookieConsentBanner.tsx',
    'src/components/Layout.tsx',
  ];

  for (const rel of checkedFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // Ignore internal TypeScript type name `TeolearnState` and CSS class prefixes
    const scrubbed = content
      .replace(/TeolearnState/g, '')
      .replace(/types\/teolearn/g, '')
      .replace(/teolearn-modal-open/g, '')
      .replace(/animate-teolearn-[a-z]+/g, '');
    assert.equal(
      /TEOLEARN/i.test(scrubbed),
      false,
      `Found leftover visible TEOLEARN branding in ${rel}`,
    );
  }
});

test('vercel.json includes Cross-Origin-Opener-Policy for Google Auth popups and security headers', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')) as {
    headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
  };
  const globalHeaders = vercelCfg.headers.find((h) => h.source === '/(.*)')?.headers ?? [];
  const coop = globalHeaders.find((h) => h.key === 'Cross-Origin-Opener-Policy');
  assert.equal(coop?.value, 'same-origin-allow-popups');
});
