/**
 * Tevok v0.6.6 — Official Integrated Geometric TVK Monogram Geometry
 *
 * Single mathematical source of truth shared across:
 * - `src/components/TevokBrandMark.tsx`
 * - `src/utils/shareCardCanvas.ts` (`drawTevokEmblem`)
 * - `public/icon.svg` and adaptive-ready PWA PNG icons
 * - `public/brand/tevok-logo-*.svg` and 1024×1024 PNG masters
 *
 * Architecture on 1024 × 1024 master canvas (`X: 147..876`, `Y: 147..876` ≈ 71.2%):
 * ONE continuous 17-vertex closed polygon with zero overlapping seams:
 * - T: wide architectural top bar (`147..876`, `147..231`) + central spine (`469.5..553.5`)
 * - V: symmetric bold diagonals (`84px` perpendicular weight) meeting at sharp apex `(511.5, 876)`
 * - K: integrated right region sharing central spine & right upper diagonal + lower leg to `(876, 876)`
 */

export const TVK_BRAND_COLORS = {
  gold: '#D4AC33',
  goldHighlight: '#E8CB6B',
  goldDeep: '#B3891F',
  navy: '#0A192E',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const TVK_MASTER_SIZE = 1024;

export const TVK_MASTER_BOUNDS = {
  minX: 147,
  minY: 147,
  maxX: 876,
  maxY: 876,
  width: 729,
  height: 729,
  centerX: 511.5,
  centerY: 511.5,
  strokeWeight: 84,
} as const;

/**
 * Exact 17-vertex single seamless closed contour of the integrated TVK monogram
 * on the 1024 × 1024 master coordinate system.
 */
export const TVK_MONOGRAM_VERTICES: ReadonlyArray<readonly [number, number]> = [
  [147, 147],     // T top-left
  [876, 147],     // T top-right
  [876, 231],     // T bottom-right
  [553.5, 231],   // Central spine right under T bar
  [553.5, 632.2], // Right inner V intersection with central spine
  [763.4, 263],   // V/K right upper inner corner (32px channel below T bar)
  [860, 263],     // V/K right upper outer corner
  [697.3, 549.2], // K lower leg upper junction on V right flank
  [876, 876],     // K lower leg outer foot (flush with 876x876 master frame)
  [780.3, 876],   // K lower leg inner foot
  [648.5, 635],   // K lower leg inner junction on V right flank
  [511.5, 876],   // Sharp commanding central V apex
  [163, 263],     // V left outer corner (32px channel below T bar)
  [259.6, 263],   // V left inner corner
  [469.5, 632.2], // Left inner V intersection with central spine
  [469.5, 231],   // Central spine left under T bar
  [147, 231],     // T bottom-left
];

/**
 * Single SVG path `d` attribute for the unified TVK monogram (1024 × 1024 space).
 */
export const TVK_MONOGRAM_PATH_D =
  TVK_MONOGRAM_VERTICES.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ') + ' Z';

/**
 * Builds a complete, crisp, standalone SVG document string for any of the
 * 6 official brand logo variants or the dedicated App Icon.
 */
export type TvkLogoVariant =
  | 'gold-on-navy'
  | 'gold-transparent'
  | 'black-transparent'
  | 'white-transparent'
  | 'black-on-white'
  | 'white-on-black'
  | 'app-icon'
  | 'app-icon-maskable';

export function buildTvkBrandSvg(variant: TvkLogoVariant): string {
  const { gold, goldHighlight, goldDeep, navy, white, black } = TVK_BRAND_COLORS;

  if (variant === 'gold-on-navy') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="TVK — Tevok">
  <defs>
    <linearGradient id="tvkGoldGrad" gradientUnits="userSpaceOnUse" x1="147" y1="147" x2="876" y2="876">
      <stop offset="0%" stop-color="${goldHighlight}"/>
      <stop offset="46%" stop-color="${gold}"/>
      <stop offset="100%" stop-color="${goldDeep}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="${navy}"/>
  <path d="${TVK_MONOGRAM_PATH_D}" fill="url(#tvkGoldGrad)"/>
</svg>
`;
  }

  if (variant === 'app-icon') {
    // Dedicated App Icon: rounded Navy square with subtle refined metallic gold depth
    // and comfortable optical padding (~62% symbol span) for sharp small-size legibility.
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="Tevok">
  <defs>
    <linearGradient id="tvkIconGold" gradientUnits="userSpaceOnUse" x1="147" y1="147" x2="876" y2="876">
      <stop offset="0%" stop-color="${goldHighlight}"/>
      <stop offset="48%" stop-color="${gold}"/>
      <stop offset="100%" stop-color="${goldDeep}"/>
    </linearGradient>
    <linearGradient id="tvkIconRim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1024" y2="1024">
      <stop offset="0%" stop-color="${goldHighlight}" stop-opacity="0.48"/>
      <stop offset="50%" stop-color="${gold}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${goldDeep}" stop-opacity="0.38"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="224" fill="${navy}"/>
  <rect x="34" y="34" width="956" height="956" rx="194" fill="none" stroke="url(#tvkIconRim)" stroke-width="10"/>
  <g transform="translate(512 520) scale(0.84) translate(-511.5 -511.5)">
    <path d="${TVK_MONOGRAM_PATH_D}" fill="url(#tvkIconGold)"/>
  </g>
</svg>
`;
  }

  if (variant === 'app-icon-maskable') {
    // Adaptive/maskable safe-zone icon: full-bleed solid Navy #0A192E with symbol
    // strictly inside the central ~66% safe circle (diameter ~640px inside 1024x1024).
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="Tevok">
  <defs>
    <linearGradient id="tvkMaskGold" gradientUnits="userSpaceOnUse" x1="147" y1="147" x2="876" y2="876">
      <stop offset="0%" stop-color="${goldHighlight}"/>
      <stop offset="48%" stop-color="${gold}"/>
      <stop offset="100%" stop-color="${goldDeep}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="${navy}"/>
  <g transform="translate(512 518) scale(0.70) translate(-511.5 -511.5)">
    <path d="${TVK_MONOGRAM_PATH_D}" fill="url(#tvkMaskGold)"/>
  </g>
</svg>
`;
  }

  const map: Record<
    Exclude<TvkLogoVariant, 'gold-on-navy' | 'app-icon' | 'app-icon-maskable'>,
    { bg: string | null; fill: string }
  > = {
    'gold-transparent': { bg: null, fill: gold },
    'black-transparent': { bg: null, fill: black },
    'white-transparent': { bg: null, fill: white },
    'black-on-white': { bg: white, fill: black },
    'white-on-black': { bg: black, fill: white },
  };

  const cfg = map[variant];
  const bgRect = cfg.bg ? `  <rect width="1024" height="1024" fill="${cfg.bg}"/>\n` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="TVK — Tevok">
${bgRect}  <path d="${TVK_MONOGRAM_PATH_D}" fill="${cfg.fill}"/>
</svg>
`;
}
