import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { formatRankingPositionBadge } from './profileFrames';

const VERIFIED_POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 30, 50, 100];

test('v0.6.7: Top 100 badge formats every required position accurately and excludes 101+', () => {
  for (const pos of VERIFIED_POSITIONS) {
    const spec = formatRankingPositionBadge(pos);
    assert.ok(spec, `Expected badge spec for position ${pos}`);
    assert.equal(spec.position, pos);
    assert.equal(spec.label, `TOP ${pos}`);
    assert.equal(spec.shortLabel, `#${pos}`);
    assert.ok(spec.bg && spec.bgEnd && spec.border && spec.text && spec.accent);
  }

  // Strictly null outside Top 100 or invalid
  for (const invalid of [101, 150, 0, -1, Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) {
    assert.equal(formatRankingPositionBadge(invalid as number | null | undefined), null);
  }
});

test('v0.6.7: All 13 progressive Top 100 tiers have distinct visual palettes/tiers', () => {
  const tiers = new Set<string>();
  const borders = new Set<string>();
  const bgs = new Set<string>();

  for (const pos of VERIFIED_POSITIONS) {
    const spec = formatRankingPositionBadge(pos)!;
    tiers.add(spec.tier);
    borders.add(spec.border.toUpperCase());
    bgs.add(spec.bg.toUpperCase());
  }

  assert.equal(tiers.size, 13, 'Expected 13 distinct tiers covering 1-10 individually, 11-30, 31-50, and 51-100');
  assert.equal(bgs.size, 13, 'Every tier must have a distinct primary background color');
  assert.ok(borders.size >= 12, 'Borders must distinguish tiers even without reading text');

  // Verify prestige ordering: TOP 1 > TOP 2/3 > TOP 4-8 > TOP 9-10 > TOP 30/50 > TOP 100
  assert.equal(formatRankingPositionBadge(1)!.ornament, 'crown');
  assert.equal(formatRankingPositionBadge(2)!.ornament, 'twin_diamonds');
  assert.equal(formatRankingPositionBadge(3)!.ornament, 'diamond');
  assert.ok(formatRankingPositionBadge(1)!.prestigeLevel > formatRankingPositionBadge(2)!.prestigeLevel);
  assert.ok(formatRankingPositionBadge(2)!.prestigeLevel > formatRankingPositionBadge(4)!.prestigeLevel);
  assert.ok(formatRankingPositionBadge(4)!.prestigeLevel > formatRankingPositionBadge(10)!.prestigeLevel);
  assert.ok(formatRankingPositionBadge(10)!.prestigeLevel > formatRankingPositionBadge(30)!.prestigeLevel);
  assert.ok(formatRankingPositionBadge(30)!.prestigeLevel > formatRankingPositionBadge(100)!.prestigeLevel);

  // Bracket consistency
  assert.equal(formatRankingPositionBadge(11)?.tier, 'top30');
  assert.equal(formatRankingPositionBadge(30)?.tier, 'top30');
  assert.equal(formatRankingPositionBadge(31)?.tier, 'top50');
  assert.equal(formatRankingPositionBadge(50)?.tier, 'top50');
  assert.equal(formatRankingPositionBadge(51)?.tier, 'top100');
  assert.equal(formatRankingPositionBadge(100)?.tier, 'top100');
});

test('v0.6.7: Permanent camera overlay removed from ProfileModule while photo click-edit stays active', () => {
  const src = fs.readFileSync('src/components/ProfileModule.tsx', 'utf8');
  assert.equal(
    src.includes('<Camera className="w-3.5 h-3.5" />'),
    false,
    'Permanent floating Camera badge must be removed from profile avatar presentation',
  );
  assert.ok(
    src.includes("openEditModal('photo')"),
    'Photo editing interaction must remain functional via tap/click on avatar',
  );
});

test('v0.6.7: Top 100 badge propagates consistently below ProfileAvatar across screens and Share Card PNGs', () => {
  const avatarSrc = fs.readFileSync('src/components/ProfileAvatar.tsx', 'utf8');
  assert.ok(avatarSrc.includes('Top100PositionBadge'));
  assert.ok(avatarSrc.includes('data-testid="avatar-ranking-position-badge"'));

  const frameCanvasSrc = fs.readFileSync('src/utils/frameCanvasRenderer.ts', 'utf8');
  assert.ok(frameCanvasSrc.includes('export function drawCanvasTop100Badge'));

  const shareSrc = fs.readFileSync('src/utils/shareCardCanvas.ts', 'utf8');
  assert.ok(shareSrc.includes('drawCanvasTop100Badge('));

  // Verify no duplicate badge on ProfileFrameCard outer rim when shown under ProfileAvatar
  for (const file of [
    'src/components/ProfileModule.tsx',
    'src/components/Dashboard.tsx',
    'src/components/LeaderboardProfileModal.tsx',
    'src/components/ProfileFramesStudioModal.tsx',
  ]) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(
      content.includes('showRankingBadge={false}'),
      `Expected ${file} to suppress duplicate outer card rim ranking badge`,
    );
  }

  for (const file of [
    'src/components/LeaderboardSection.tsx',
    'src/components/Layout.tsx',
    'src/components/SettingsModule.tsx',
  ]) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(
      content.includes('showRankingBadge='),
      `Expected ${file} to propagate Top 100 badge to ProfileAvatar`,
    );
  }
});
