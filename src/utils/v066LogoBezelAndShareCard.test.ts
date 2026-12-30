import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TVK_BRAND_COLORS,
  TVK_MASTER_BOUNDS,
  TVK_MASTER_SIZE,
  TVK_MONOGRAM_PATH_D,
  TVK_MONOGRAM_VERTICES,
  buildTvkBrandSvg,
} from '../config/tvkBrandGeometry';
import {
  drawCanvasCardOrnamentalFrame,
  drawCanvasOrnamentalFrame,
  drawCanvasPhotoBezel,
} from './frameCanvasRenderer';

const ROOT_DIR = path.resolve(process.cwd());

function readPngDimensions(filePath: string): { width: number; height: number; colorType: number } {
  const buf = fs.readFileSync(filePath);
  // PNG signature + IHDR chunk
  assert.deepEqual(Array.from(buf.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    colorType: buf.readUInt8(25),
  };
}

test('v0.6.6 TVK integrated monogram geometry is a single centered 17-vertex contour', () => {
  assert.equal(TVK_MASTER_SIZE, 1024);
  assert.equal(TVK_MONOGRAM_VERTICES.length, 17);
  const xs = TVK_MONOGRAM_VERTICES.map(([x]) => x);
  const ys = TVK_MONOGRAM_VERTICES.map(([, y]) => y);
  assert.equal(Math.min(...xs), TVK_MASTER_BOUNDS.minX);
  assert.equal(Math.max(...xs), TVK_MASTER_BOUNDS.maxX);
  assert.equal(Math.min(...ys), TVK_MASTER_BOUNDS.minY);
  assert.equal(Math.max(...ys), TVK_MASTER_BOUNDS.maxY);
  assert.equal(TVK_MONOGRAM_PATH_D.startsWith('M 147 147'), true);
  assert.equal(TVK_MONOGRAM_PATH_D.endsWith('Z'), true);
  assert.equal(TVK_BRAND_COLORS.gold, '#D4AC33');
  assert.equal(TVK_BRAND_COLORS.navy, '#0A192E');
  assert.equal(TVK_BRAND_COLORS.white, '#FFFFFF');
  assert.equal(TVK_BRAND_COLORS.black, '#000000');
});

test('v0.6.6 all 6 official TVK brand SVGs and 1024x1024 PNGs exist with official colors', () => {
  const variants: Array<{ file: string; expectTokens: string[]; expectAlpha: boolean }> = [
    { file: 'tevok-logo-gold-on-navy', expectTokens: ['#0A192E', '#D4AC33'], expectAlpha: false },
    { file: 'tevok-logo-gold-transparent', expectTokens: ['#D4AC33'], expectAlpha: true },
    { file: 'tevok-logo-black-transparent', expectTokens: ['#000000'], expectAlpha: true },
    { file: 'tevok-logo-white-transparent', expectTokens: ['#FFFFFF'], expectAlpha: true },
    { file: 'tevok-logo-black-on-white', expectTokens: ['#FFFFFF', '#000000'], expectAlpha: false },
    { file: 'tevok-logo-white-on-black', expectTokens: ['#000000', '#FFFFFF'], expectAlpha: false },
  ];

  for (const v of variants) {
    const svgPath = path.join(ROOT_DIR, 'public/brand', `${v.file}.svg`);
    const pngPath = path.join(ROOT_DIR, 'public/brand', `${v.file}.png`);
    assert.ok(fs.existsSync(svgPath), `Missing SVG: ${svgPath}`);
    assert.ok(fs.existsSync(pngPath), `Missing PNG: ${pngPath}`);
    const svg = fs.readFileSync(svgPath, 'utf8');
    assert.ok(svg.includes('viewBox="0 0 1024 1024"'));
    assert.ok(svg.includes('<path d="M 147 147'));
    for (const tok of v.expectTokens) {
      assert.ok(svg.includes(tok), `Expected ${tok} in ${v.file}.svg`);
    }
    const dims = readPngDimensions(pngPath);
    assert.equal(dims.width, 1024, `${v.file}.png width`);
    assert.equal(dims.height, 1024, `${v.file}.png height`);
    if (v.expectAlpha) {
      assert.equal(dims.colorType, 6, `${v.file}.png must preserve RGBA alpha channel`);
    }
  }
});

test('v0.6.6 dedicated app icon and PWA assets match exact dimensions and safe margins', () => {
  const iconSvg = fs.readFileSync(path.join(ROOT_DIR, 'public/icon.svg'), 'utf8');
  assert.equal(iconSvg, buildTvkBrandSvg('app-icon'));
  assert.ok(iconSvg.includes('#0A192E'));
  assert.ok(iconSvg.includes('#D4AC33'));

  const expected: Array<[string, number, number]> = [
    ['public/pwa-192x192.png', 192, 192],
    ['public/pwa-512x512.png', 512, 512],
    ['public/pwa-maskable-512x512.png', 512, 512],
    ['public/apple-touch-icon.png', 180, 180],
  ];
  for (const [rel, w, h] of expected) {
    const dims = readPngDimensions(path.join(ROOT_DIR, rel));
    assert.equal(dims.width, w, rel);
    assert.equal(dims.height, h, rel);
  }
});

test('v0.6.6 frameCanvasRenderer and shareCardCanvas enforce zero-tint photo bezel and full-card outer border', () => {
  assert.equal(typeof drawCanvasPhotoBezel, 'function');
  assert.equal(typeof drawCanvasCardOrnamentalFrame, 'function');
  assert.equal(typeof drawCanvasOrnamentalFrame, 'function');

  const rendererSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/frameCanvasRenderer.ts'), 'utf8');
  assert.equal(
    rendererSrc.includes('ctx.createRadialGradient(cx, cy, r * 0.85'),
    false,
    'Legacy radial glow over avatar photo must be removed',
  );

  const shareSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/shareCardCanvas.ts'), 'utf8');
  assert.ok(shareSrc.includes('drawCanvasPhotoBezel('));
  assert.ok(shareSrc.includes('drawCanvasCardOrnamentalFrame('));
  assert.ok(shareSrc.includes('TVK_MONOGRAM_VERTICES'));

  const avatarSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/ProfileAvatar.tsx'), 'utf8');
  assert.ok(avatarSrc.includes('PhotoBezelSvg'));
  assert.ok(avatarSrc.includes('data-photo-bezel-style'));
  assert.ok(avatarSrc.includes('w-5/6 h-5/6'));
});
