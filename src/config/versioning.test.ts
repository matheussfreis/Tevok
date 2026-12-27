import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP_VERSION,
  compareOfficialVersions,
  formatOfficialVersion,
  getNextOfficialVersion,
  isValidOfficialVersion,
  parseOfficialVersion,
  PREVIOUS_APP_VERSION,
  PWA_CACHE_SCHEMA_VERSION,
} from './versioning';
import { APP_SEMVER, APP_VERSION_LABEL } from './appMeta';

const ROOT_DIR = path.resolve(process.cwd());

test('official update transitions cleanly from 0.4.1 to 0.4.2', () => {
  assert.equal(PREVIOUS_APP_VERSION, '0.4.1');
  assert.equal(APP_VERSION, '0.4.2');
  assert.equal(PWA_CACHE_SCHEMA_VERSION, 'v8');
  assert.equal(isValidOfficialVersion(APP_VERSION), true);
  assert.equal(compareOfficialVersions(APP_VERSION, PREVIOUS_APP_VERSION), 1);
});

test('getNextOfficialVersion follows exact 0-9 rollover sequence rules', () => {
  assert.equal(getNextOfficialVersion('0.1.0'), '0.1.1');
  assert.equal(getNextOfficialVersion('0.1.1'), '0.1.2');
  assert.equal(getNextOfficialVersion('0.1.8'), '0.1.9');
  assert.equal(getNextOfficialVersion('0.1.9'), '0.2.0');
  assert.equal(getNextOfficialVersion('0.2.9'), '0.3.0');
  assert.equal(getNextOfficialVersion('0.8.9'), '0.9.0');
  assert.equal(getNextOfficialVersion('0.9.9'), '1.0.0');
  assert.equal(getNextOfficialVersion('1.0.9'), '1.1.0');
  assert.equal(getNextOfficialVersion('9.9.8'), '9.9.9');
});

test('versioning rejects overflow past 9.9.9 and malformed version strings', () => {
  assert.throws(() => getNextOfficialVersion('9.9.9'), /9\.9\.9/);
  assert.equal(isValidOfficialVersion('0.1.1'), true);
  assert.equal(isValidOfficialVersion('0.10.0'), false);
  assert.equal(isValidOfficialVersion('1.2'), false);
  assert.equal(isValidOfficialVersion('0.1.0-alpha.1'), false);
  assert.throws(() => parseOfficialVersion('0.10.0'));
  assert.throws(() => formatOfficialVersion({ major: 0, minor: 10, patch: 0 }));
});

test('compareOfficialVersions orders versions accurately', () => {
  assert.equal(compareOfficialVersions('0.1.0', '0.1.1'), -1);
  assert.equal(compareOfficialVersions('0.1.9', '0.2.0'), -1);
  assert.equal(compareOfficialVersions('0.9.9', '1.0.0'), -1);
  assert.equal(compareOfficialVersions('0.1.1', '0.1.1'), 0);
  assert.equal(compareOfficialVersions('1.0.0', '0.9.9'), 1);
});

test('version is synchronized across appMeta, package.json, and root CHANGELOG.md', () => {
  assert.equal(APP_SEMVER, APP_VERSION);
  assert.equal(APP_VERSION_LABEL, APP_VERSION);
  assert.notEqual(PWA_CACHE_SCHEMA_VERSION, APP_VERSION);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')) as {
    version: string;
  };
  assert.equal(pkg.version, APP_VERSION);

  const changelogPath = path.join(ROOT_DIR, 'CHANGELOG.md');
  assert.ok(fs.existsSync(changelogPath), 'CHANGELOG.md must exist at project root');
  const changelog = fs.readFileSync(changelogPath, 'utf8');
  assert.ok(changelog.includes(`Versão atual: ${APP_VERSION}`));
  assert.ok(changelog.includes(`## [${APP_VERSION}]`));
  assert.ok(changelog.includes(`## [${PREVIOUS_APP_VERSION}]`));
  assert.ok(changelog.includes('## [0.1.0]'));
  assert.ok(
    changelog.indexOf(`## [${APP_VERSION}]`) < changelog.indexOf(`## [${PREVIOUS_APP_VERSION}]`),
    'Newest version must appear before previous version in CHANGELOG.md'
  );
  assert.ok(
    changelog.indexOf(`## [${PREVIOUS_APP_VERSION}]`) < changelog.indexOf('## [0.1.0]'),
    'Cumulative history must preserve chronological order from newest to oldest'
  );
});

test('PWA icon assets and vercel.json exist and are properly structured', () => {
  const requiredIcons = [
    'public/icon.svg',
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-maskable-512x512.png',
    'public/apple-touch-icon.png',
  ];
  for (const rel of requiredIcons) {
    const full = path.join(ROOT_DIR, rel);
    assert.ok(fs.existsSync(full), `Missing PWA asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 500, `PWA asset ${rel} looks unexpectedly small`);
  }

  const vercelPath = path.join(ROOT_DIR, 'vercel.json');
  assert.ok(fs.existsSync(vercelPath), 'vercel.json must exist at project root');
  const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, 'utf8')) as {
    framework: string;
    outputDirectory: string;
    rewrites: Array<{ source: string; destination: string }>;
    headers: Array<{ source: string }>;
  };
  assert.equal(vercelCfg.framework, 'vite');
  assert.equal(vercelCfg.outputDirectory, 'dist');
  assert.ok(vercelCfg.rewrites.some((r) => r.destination === '/index.html'));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'public/connectivity.json')), 'Missing public/connectivity.json probe file');
  assert.ok(vercelCfg.headers.some((h) => h.source.includes('manifest.webmanifest')));
  assert.ok(vercelCfg.headers.some((h) => h.source === '/connectivity.json'));
  assert.ok(vercelCfg.headers.some((h) => h.source === '/sw.js'));
  assert.ok(vercelCfg.headers.some((h) => h.source === '/registerSW.js'));
});

test('Vercel dependency alignment and npm lockfile hygiene are enforced', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')) as {
    engines?: { node?: string };
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  assert.equal(pkg.engines?.node, '>=20.19.0');
  assert.equal(pkg.dependencies?.vite, '^8.3.0');
  assert.equal(pkg.devDependencies?.esbuild, '^0.28.0');

  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'package-lock.json')), 'package-lock.json must exist for deterministic Vercel npm install');
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'bun.lock')), false, 'bun.lock must not coexist with package-lock.json');
});

test('vercel.json SPA rewrite matches internal app routes and excludes static and PWA files', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8')) as {
    rewrites: Array<{ source: string; destination: string }>;
  };
  const spaRule = vercelCfg.rewrites.find((r) => r.destination === '/index.html');
  assert.ok(spaRule, 'Missing SPA fallback rewrite to /index.html');

  const regex = new RegExp(`^${spaRule.source}$`);

  // Internal SPA deep-link paths must rewrite to /index.html
  for (const route of ['/', '/biblia', '/escola/mateus', '/quiz/revisao', '/configuracoes']) {
    assert.equal(regex.test(route), true, `Expected SPA rewrite to match route "${route}"`);
  }

  // Static assets and PWA files must bypass SPA fallback rewrite
  for (const assetPath of [
    '/sw.js',
    '/registerSW.js',
    '/manifest.webmanifest',
    '/connectivity.json',
    '/workbox-5f93e187.js',
    '/assets/index-abc123.js',
    '/assets/index-abc123.css',
    '/icon.svg',
    '/apple-touch-icon.png',
    '/pwa-192x192.png',
    '/pwa-512x512.png',
    '/pwa-maskable-512x512.png',
    '/favicon.ico',
    '/robots.txt',
  ]) {
    assert.equal(regex.test(assetPath), false, `Expected SPA rewrite to exclude static/PWA file "${assetPath}"`);
  }
});
