import React, { useId } from 'react';
import { TVK_BRAND_COLORS, TVK_MONOGRAM_PATH_D } from '../config/tvkBrandGeometry';

interface TevokBrandMarkProps {
  className?: string;
  tone?: 'gold' | 'navy' | 'light' | 'black';
  withContainer?: boolean;
  title?: string;
}

/**
 * Definitive Tevok v0.6.6 Integrated Geometric TVK Monogram.
 *
 * Uses the exact single-contour 17-vertex geometry defined in `src/config/tvkBrandGeometry.ts`
 * (zero overlapping seams, identical proportions to `public/brand/*` and `public/icon.svg`).
 * - Official colors: Gold `#D4AC33`, Navy `#0A192E`, White `#FFFFFF`, Black `#000000`.
 */
export const TevokBrandMark: React.FC<TevokBrandMarkProps> = ({
  className = 'w-8 h-8',
  tone = 'gold',
  withContainer = false,
  title = 'Tevok',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const goldGradId = `tvk-gold-${uid}`;
  const rimGradId = `tvk-rim-${uid}`;

  const solidFill =
    tone === 'navy'
      ? TVK_BRAND_COLORS.navy
      : tone === 'light'
        ? TVK_BRAND_COLORS.white
        : tone === 'black'
          ? TVK_BRAND_COLORS.black
          : TVK_BRAND_COLORS.gold;

  if (withContainer) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1024 1024"
        className={className}
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient
            id={goldGradId}
            gradientUnits="userSpaceOnUse"
            x1="147"
            y1="147"
            x2="876"
            y2="876"
          >
            <stop offset="0%" stopColor={TVK_BRAND_COLORS.goldHighlight} />
            <stop offset="48%" stopColor={TVK_BRAND_COLORS.gold} />
            <stop offset="100%" stopColor={TVK_BRAND_COLORS.goldDeep} />
          </linearGradient>
          <linearGradient
            id={rimGradId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="1024"
            y2="1024"
          >
            <stop offset="0%" stopColor={TVK_BRAND_COLORS.goldHighlight} stopOpacity="0.48" />
            <stop offset="50%" stopColor={TVK_BRAND_COLORS.gold} stopOpacity="0.24" />
            <stop offset="100%" stopColor={TVK_BRAND_COLORS.goldDeep} stopOpacity="0.38" />
          </linearGradient>
        </defs>
        <rect width="1024" height="1024" rx="224" fill={TVK_BRAND_COLORS.navy} />
        <rect
          x="34"
          y="34"
          width="956"
          height="956"
          rx="194"
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="10"
        />
        <g transform="translate(512 520) scale(0.84) translate(-511.5 -511.5)">
          <path d={TVK_MONOGRAM_PATH_D} fill={`url(#${goldGradId})`} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="120 120 784 784"
      className={className}
      role="img"
      aria-label={title}
    >
      <path d={TVK_MONOGRAM_PATH_D} fill={solidFill} />
    </svg>
  );
};
