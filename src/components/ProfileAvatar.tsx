import React, { useEffect, useId, useState } from 'react';
import { Shield, User } from 'lucide-react';
import { getProfileInitials, isSafeProfilePhotoUrl } from '../utils/profilePhoto';
import {
  formatRankingPositionBadge,
  getProfileFrameById,
  type ProfileFrameDefinition,
  type RankingPositionBadgeSpec,
} from '../utils/profileFrames';
import { DonorPhotoBezelAccentsSvg } from './DonorFrameGeometry';
import { isPrestigeStyledFrame, PrestigePhotoBezelAccentsSvg } from './PrestigeFrameGeometry';

export type ProfileAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ProfileAvatarProps {
  photoUrl?: string | null;
  displayName?: string | null;
  size?: ProfileAvatarSize;
  shape?: 'circle' | 'rounded';
  anonymous?: boolean;
  ring?: boolean;
  /** Optional validated ornamental frame ID (from `profileFrames.ts`) */
  frameId?: string | null;
  /** Optional real confirmed global ranking position (1..100) for discreet proportional badge */
  rankingPosition?: number | null;
  /** When true and `rankingPosition` is 1..100, renders the discreet position badge */
  showRankingBadge?: boolean;
  /**
   * When rendered inside a full-card `ProfileFrameCard`, renders only a clean
   * matching metallic rim around the avatar so ornaments never double-stack.
   */
  subtleRingOnly?: boolean;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<
  ProfileAvatarSize,
  {
    box: string;
    outerPad: string;
    text: string;
    icon: string;
    badge: string;
  }
> = {
  xs: {
    box: 'w-7 h-7',
    outerPad: 'p-[2.5px]',
    text: 'text-[10px]',
    icon: 'w-3.5 h-3.5',
    badge: 'text-[6px] px-1 py-[1px] tracking-[0.02em]',
  },
  sm: {
    box: 'w-9 h-9',
    outerPad: 'p-[3px]',
    text: 'text-xs',
    icon: 'w-4 h-4',
    badge: 'text-[7.5px] px-1.5 py-[1.5px] tracking-[0.04em]',
  },
  md: {
    box: 'w-11 h-11',
    outerPad: 'p-[3.5px]',
    text: 'text-sm',
    icon: 'w-5 h-5',
    badge: 'text-[8px] px-1.5 py-[1.5px] tracking-[0.05em]',
  },
  lg: {
    box: 'w-14 h-14',
    outerPad: 'p-[4.5px]',
    text: 'text-base',
    icon: 'w-6 h-6',
    badge: 'text-[9px] px-2 py-[2px] tracking-[0.06em]',
  },
  xl: {
    box: 'w-[72px] h-[72px] sm:w-[80px] sm:h-[80px]',
    outerPad: 'p-[5.5px]',
    text: 'text-lg',
    icon: 'w-7 h-7',
    badge: 'text-[10px] px-2.5 py-[2.5px] tracking-[0.07em]',
  },
  '2xl': {
    box: 'w-24 h-24 sm:w-[104px] sm:h-[104px]',
    outerPad: 'p-[7px]',
    text: 'text-2xl',
    icon: 'w-9 h-9',
    badge: 'text-[11px] px-3 py-[3px] tracking-[0.08em]',
  },
};

/**
 * Progressive Top 100 nameplate badge integrated directly BELOW the profile photo.
 * Rendered strictly outside the photograph aperture so faces are never obstructed.
 * Distinct metallic fills, rims, and micro-ornaments make every rank tier recognizable
 * even without reading text.
 */
const Top100PositionBadge: React.FC<{
  badge: RankingPositionBadgeSpec;
  size: ProfileAvatarSize;
}> = React.memo(({ badge, size }) => {
  const isTiny = size === 'xs';
  const isCompact = size === 'xs' || size === 'sm';
  const isLarge = size === 'lg' || size === 'xl' || size === '2xl';
  const bgGradient = badge.bgMid
    ? `linear-gradient(135deg, ${badge.bg} 0%, ${badge.bgMid} 50%, ${badge.bgEnd} 100%)`
    : `linear-gradient(135deg, ${badge.bg} 0%, ${badge.bgEnd} 100%)`;

  const sizeCfg = SIZE_CLASSES[size];
  const radiusClass =
    badge.tier === 'rank1' || badge.tier === 'rank2' || badge.tier === 'rank3'
      ? 'rounded-md'
      : badge.tier === 'rank10'
        ? 'rounded-[5px]'
        : 'rounded-full';

  const borderWidth = badge.prestigeLevel >= 5 ? 1.5 : badge.prestigeLevel >= 3 ? 1.25 : 1;

  // Compact vertical anchor keeps top edge neatly clasped onto the bottom bezel rim
  const anchorClass =
    size === 'xs'
      ? 'bottom-0 translate-y-[52%]'
      : size === 'sm'
        ? 'bottom-0 translate-y-[48%]'
        : 'bottom-0 translate-y-[42%]';

  return (
    <span
      data-testid="avatar-ranking-position-badge"
      data-ranking-tier={badge.tier}
      data-ranking-position={badge.position}
      title={`Posição atual no Ranking Global: ${badge.label}`}
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 inline-flex items-center justify-center gap-0.5 font-mono font-extrabold leading-none tabular-nums whitespace-nowrap select-none ${anchorClass} ${radiusClass} ${sizeCfg.badge}`}
      style={{
        background: bgGradient,
        border: `${borderWidth}px solid ${badge.border}`,
        color: badge.text,
        boxShadow: badge.glow
          ? `0 2px 10px ${badge.glow}, 0 1px 3px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.28)`
          : '0 2px 6px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.16)',
      }}
    >
      {/* Sovereign Mini-Crown integrated on TOP 1 */}
      {!isTiny && badge.ornament === 'crown' && (
        <svg
          viewBox="0 0 16 10"
          aria-hidden="true"
          className={isLarge ? 'w-3 h-2 shrink-0 -ml-0.5' : 'w-2 h-1.5 shrink-0'}
        >
          <path
            d="M1 8.5 L2.5 2.5 L6 5.5 L8 1 L10 5.5 L13.5 2.5 L15 8.5 Z"
            fill="#09111E"
            stroke="#FFFDF2"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Twin diamond flanks for TOP 2 */}
      {!isCompact && badge.ornament === 'twin_diamonds' && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-1.5 rotate-45 shrink-0 border border-white/90 bg-[#0A1526]"
        />
      )}

      {/* Single sculpted diamond for TOP 3 */}
      {!isTiny && badge.ornament === 'diamond' && (
        <span
          aria-hidden="true"
          className={`inline-block rotate-45 shrink-0 border border-[#FFE0C2] bg-[#2D1407] ${
            isLarge ? 'w-1.5 h-1.5' : 'w-1 h-1'
          }`}
        />
      )}

      {/* Faceted jewel pip for TOP 4–5 */}
      {!isCompact && badge.ornament === 'crest_gem' && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-1.5 rotate-45 shrink-0"
          style={{ backgroundColor: badge.accent, boxShadow: `0 0 4px ${badge.accent}` }}
        />
      )}

      {/* Upward metallic chevron for TOP 6–9 */}
      {!isCompact && badge.ornament === 'chevron' && (
        <svg viewBox="0 0 10 8" aria-hidden="true" className="w-2 h-1.5 shrink-0">
          <path
            d="M1 6 L5 2 L9 6"
            fill="none"
            stroke={badge.accent}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Gold elite bar for TOP 10 */}
      {!isCompact && badge.ornament === 'bar_gold' && (
        <span
          aria-hidden="true"
          className="inline-block w-1 h-2.5 rounded-[1px] shrink-0"
          style={{ backgroundColor: badge.accent }}
        />
      )}

      {/* Refined metallic dot for TOP 30 / TOP 50 */}
      {!isCompact && badge.ornament === 'pip' && (
        <span
          aria-hidden="true"
          className="inline-block w-1 h-1 rounded-full shrink-0"
          style={{ backgroundColor: badge.accent }}
        />
      )}

      <span>{badge.label}</span>

      {/* Matching right flank diamond for TOP 2 symmetry */}
      {!isCompact && badge.ornament === 'twin_diamonds' && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-1.5 rotate-45 shrink-0 border border-white/90 bg-[#0A1526]"
        />
      )}
    </span>
  );
});
Top100PositionBadge.displayName = 'Top100PositionBadge';

/**
 * Dedicated sculpted Photo Medallion Bezel (v0.6.6).
 *
 * Engineered specifically to hug the user's photograph inside a full-card `ProfileFrameCard`
 * without duplicating oversized crowns/laurels. Renders concentric multi-layer watchmaker
 * metallic bevels, dark recessed inner channel, delicate engraved hairline fillet,
 * specular chamfer sheen, and style-matched miniature clasps — 100% strictly outside the
 * photograph mask (`r >= 42.5` for circle), ZERO filters, overlays, or tints over the photo.
 */
const PhotoBezelSvg: React.FC<{
  frame: ProfileFrameDefinition;
  shape: 'circle' | 'rounded';
  detailTier: 'compact' | 'medium' | 'full';
}> = React.memo(({ frame, shape, detailTier }) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const metalId = `pb-m-${uid}`;
  const sheenId = `pb-s-${uid}`;
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;
  const isCircle = shape === 'circle';
  const showMicroAccents = detailTier !== 'compact';

  // Material-specific metallic stops matching ProfileFrameCard precisely
  const stops =
    style === 'diamond_crystal'
      ? [
          { off: '0%', color: '#FFFFFF' },
          { off: '28%', color: '#7DD3FC' },
          { off: '52%', color: '#E0F2FE' },
          { off: '78%', color: '#38BDF8' },
          { off: '100%', color: '#FFFFFF' },
        ]
      : style === 'platinum_chevron'
        ? [
            { off: '0%', color: '#F8FAFC' },
            { off: '28%', color: '#94A3B8' },
            { off: '54%', color: '#E2E8F0' },
            { off: '80%', color: '#475569' },
            { off: '100%', color: '#CBD5E1' },
          ]
        : style === 'donor_sanctuary'
          ? [
              { off: '0%', color: secondary },
              { off: '32%', color: primary },
              { off: '62%', color: accent },
              { off: '86%', color: primary },
              { off: '100%', color: secondary },
            ]
          : [
              { off: '0%', color: secondary },
              { off: '38%', color: primary },
              { off: '72%', color: accent },
              { off: '100%', color: secondary },
            ];

  const mainStrokeW = level >= 6 ? 6.4 : level >= 4 ? 5.8 : 5.2;
  const ringR = 47.0;
  const innerChannelR = 43.3;
  const hairlineR = 42.6;
  const outerHaloR = 51.8;

  const renderShape = (
    r: number,
    stroke: string,
    strokeWidth: number,
    extraProps?: React.SVGProps<SVGCircleElement & SVGRectElement>,
  ) =>
    isCircle ? (
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        {...extraProps}
      />
    ) : (
      <rect
        x={50 - r}
        y={50 - r}
        width={r * 2}
        height={r * 2}
        rx={Math.max(4, (r / 47) * 16)}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        {...extraProps}
      />
    );

  // Cardinal and diagonal coordinate helpers positioned directly on the metallic rim
  const diag = 33.23; // 47 * cos(45deg)
  const cardinalPts: Array<[number, number, number]> = [
    [50, 3.0, 0],
    [97.0, 50, 90],
    [50, 97.0, 180],
    [3.0, 50, 270],
  ];
  const diagPts: Array<[number, number]> = [
    [50 - diag, 50 - diag],
    [50 + diag, 50 - diag],
    [50 + diag, 50 + diag],
    [50 - diag, 50 + diag],
  ];

  return (
    <svg
      viewBox="-8 -8 116 116"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[8%] w-[116%] h-[116%] z-10 overflow-visible"
    >
      <defs>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
          {stops.map((s) => (
            <stop key={s.off} offset={s.off} stopColor={s.color} />
          ))}
        </linearGradient>
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="80%" y2="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Optional delicate outer meridian hairline for high-tier medallions (level >= 5) */}
      {level >= 5 &&
        showMicroAccents &&
        renderShape(outerHaloR, style === 'diamond_crystal' ? '#BAE6FD' : primary, 0.9, {
          strokeOpacity: level >= 6 ? 0.56 : 0.36,
          strokeDasharray: level >= 6 ? '5 3.5 1.5 3.5' : '4 4',
        })}

      {/* 1. Deep outer recessed housing shadow groove behind bezel */}
      {renderShape(ringR, innerTrack, mainStrokeW + 2.4)}

      {/* 2. Primary sculpted metallic chamfered bezel ring */}
      {renderShape(ringR, `url(#${metalId})`, mainStrokeW)}

      {/* 3. Subtle turned-metal specular highlight sheen across top-left chamfer */}
      {isCircle ? (
        <path
          d="M 10.6 29.8 A 47 47 0 0 1 71.2 8.1"
          fill="none"
          stroke={`url(#${sheenId})`}
          strokeWidth={Math.max(1.4, mainStrokeW * 0.32)}
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M 6 24 L 6 19 A 13 13 0 0 1 19 6 L 62 6"
          fill="none"
          stroke={`url(#${sheenId})`}
          strokeWidth={Math.max(1.2, mainStrokeW * 0.28)}
          strokeLinecap="round"
        />
      )}

      {/* 4. Recessed dark inner channel separating metal bezel from photograph aperture */}
      {renderShape(innerChannelR, '#060C16', 1.85)}

      {/* 5. Delicate engraved inner hairline fillet (strictly outside photo radius 42) */}
      {renderShape(hairlineR, style === 'diamond_crystal' ? '#FFFFFF' : secondary, 0.85, {
        strokeOpacity: level >= 4 ? 0.85 : 0.55,
        strokeDasharray:
          style === 'notched_crest' || style === 'achievement_seal' ? '3.5 2.5' : undefined,
      })}

      {/* 6. Refined style-matched miniature architectural clasps on the bezel rim */}
      {showMicroAccents && style === 'diamond_crystal' && (
        <g>
          {cardinalPts.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <polygon
                points="0,-5.4 3.4,0 0,3.8 -3.4,0"
                fill="#FFFFFF"
                stroke="#38BDF8"
                strokeWidth="0.7"
              />
              <circle cx="0" cy="-0.4" r="1.1" fill="#E0F2FE" />
            </g>
          ))}
          {diagPts.map(([dx, dy], idx) => (
            <polygon
              key={idx}
              points={`${dx},${dy - 2.4} ${dx + 2.4},${dy} ${dx},${dy + 2.4} ${dx - 2.4},${dy}`}
              fill="#BAE6FD"
              stroke="#FFFFFF"
              strokeWidth="0.55"
            />
          ))}
        </g>
      )}

      {showMicroAccents && style === 'platinum_chevron' && (
        <g>
          {cardinalPts.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <polygon
                points="0,-4.4 5.2,1.6 2.8,1.6 0,-1.4 -2.8,1.6 -5.2,1.6"
                fill={`url(#${metalId})`}
                stroke="#334155"
                strokeWidth="0.7"
              />
            </g>
          ))}
          {diagPts.map(([dx, dy], idx) => (
            <g key={idx}>
              <polygon
                points={`${dx},${dy - 2.2} ${dx + 1.9},${dy - 1.1} ${dx + 1.9},${dy + 1.1} ${dx},${dy + 2.2} ${dx - 1.9},${dy + 1.1} ${dx - 1.9},${dy - 1.1}`}
                fill={innerTrack}
                stroke="#E2E8F0"
                strokeWidth="0.6"
              />
              <circle cx={dx} cy={dy} r="0.85" fill="#F8FAFC" />
            </g>
          ))}
        </g>
      )}

      {showMicroAccents && style === 'donor_sanctuary' && (
        <DonorPhotoBezelAccentsSvg
          level={frame.donorLevel ?? 1}
          frame={frame}
          metalId={metalId}
        />
      )}

      {showMicroAccents && isPrestigeStyledFrame(frame) && (
        <PrestigePhotoBezelAccentsSvg frame={frame} metalId={metalId} />
      )}

      {showMicroAccents && (style === 'celestial_crown' || style === 'sovereign_halo') && (
        <g>
          {cardinalPts.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <polygon
                points="0,-4.8 3.2,0 0,3.2 -3.2,0"
                fill={`url(#${metalId})`}
                stroke={secondary}
                strokeWidth="0.7"
              />
              <circle cx="0" cy="-0.6" r="1.0" fill="#FFFDF5" />
            </g>
          ))}
          {diagPts.map(([dx, dy], idx) => (
            <circle key={idx} cx={dx} cy={dy} r="1.6" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
          ))}
        </g>
      )}

      {showMicroAccents && (style === 'imperial_laurel' || style === 'ranking_laurel') && (
        <g>
          {[-1, 1].map((dir) => (
            <g key={dir} transform={`translate(${50 + dir * 47.6} 50)`}>
              <ellipse
                cx="0"
                cy="-4.2"
                rx="1.9"
                ry="3.6"
                transform={`rotate(${dir * 22} 0 -4.2)`}
                fill={`url(#${metalId})`}
                stroke={innerTrack}
                strokeWidth="0.5"
              />
              <ellipse
                cx="0"
                cy="4.2"
                rx="1.9"
                ry="3.6"
                transform={`rotate(${-dir * 22} 0 4.2)`}
                fill={`url(#${metalId})`}
                stroke={innerTrack}
                strokeWidth="0.5"
              />
              <circle cx="0" cy="0" r="1.7" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
            </g>
          ))}
          <polygon points="50,-0.4 52.8,3.0 50,6.4 47.2,3.0" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
          <polygon points="50,93.6 52.8,97.0 50,100.4 47.2,97.0" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
        </g>
      )}

      {showMicroAccents &&
        (style === 'filigree_arch' ||
          style === 'community_sigil' ||
          style === 'subscriber_velvet' ||
          style === 'faceted_prism') && (
          <g>
            {cardinalPts.map(([cx, cy, rot]) => (
              <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
                <polygon
                  points="0,-3.5 3.1,0 0,3.5 -3.1,0"
                  fill={`url(#${metalId})`}
                  stroke={secondary}
                  strokeWidth="0.6"
                />
              </g>
            ))}
            {level >= 3 &&
              diagPts.map(([dx, dy], idx) => (
                <circle key={idx} cx={dx} cy={dy} r="1.35" fill={secondary} />
              ))}
          </g>
        )}

      {showMicroAccents &&
        (style === 'notched_crest' ||
          style === 'achievement_seal' ||
          (style === 'classic_bezel' && level >= 2)) && (
          <g>
            {diagPts.map(([dx, dy], idx) => (
              <circle
                key={idx}
                cx={dx}
                cy={dy}
                r={level >= 3 ? 1.85 : 1.4}
                fill={secondary}
                stroke={innerTrack}
                strokeWidth="0.55"
              />
            ))}
            {level >= 3 && (
              <>
                <circle cx="50" cy="3.0" r="1.9" fill={secondary} stroke={innerTrack} strokeWidth="0.55" />
                <circle cx="50" cy="97.0" r="1.9" fill={secondary} stroke={innerTrack} strokeWidth="0.55" />
              </>
            )}
          </g>
        )}
    </svg>
  );
});
PhotoBezelSvg.displayName = 'PhotoBezelSvg';

/**
 * Artisanal multi-layer SVG Ornamental Frame renderer (v0.6.4).
 *
 * Strictly engineered so 100% of ornamental strokes, arabesques, laurels,
 * geometric facets, and apex crowns sit outside the inner photo mask (r >= 42.5),
 * guaranteeing zero face obstruction while providing distinct, museum-grade
 * visual craftsmanship per rarity tier and frame style.
 */
const OrnamentalFrameSvg: React.FC<{
  frame: ProfileFrameDefinition;
  shape: 'circle' | 'rounded';
  detailTier: 'compact' | 'medium' | 'full';
}> = React.memo(({ frame, shape, detailTier }) => {
  const uid = useId();
  const metallicId = `m-${uid}`;
  const sheenId = `s-${uid}`;
  const jewelId = `j-${uid}`;
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;
  const style = frame.ornamentStyle;
  const isCircle = shape === 'circle';
  const showMedium = detailTier === 'medium' || detailTier === 'full';
  const showFull = detailTier === 'full';

  // Symmetrical laurel leaf path helper (positioned strictly along outer perimeter r ~ 50..54)
  const renderLaurelLeaves = (density: 1 | 2 | 3) => {
    const leftPairs: Array<[number, number, number]> =
      density === 1
        ? [
            [6.5, 62, -25],
            [4.5, 48, -10],
            [6.5, 34, 15],
          ]
        : density === 2
          ? [
              [14, 77, -48],
              [6.5, 64, -30],
              [3.5, 50, -8],
              [6.5, 36, 16],
              [14, 23, 38],
            ]
          : [
              [22, 86, -62],
              [12, 75, -45],
              [5.5, 62, -26],
              [3, 49, -6],
              [5.5, 36, 16],
              [12, 23, 36],
              [22, 13, 55],
            ];

    return (
      <g>
        {leftPairs.map(([x, y, rot], idx) => (
          <React.Fragment key={idx}>
            {/* Left flank leaf */}
            <g transform={`translate(${x} ${y}) rotate(${rot})`}>
              <path
                d="M 0 -4.2 C 2.4 -2.2 2.4 2.2 0 4.2 C -2.1 2.2 -2.1 -2.2 0 -4.2 Z"
                fill={`url(#${metallicId})`}
                stroke={innerTrack}
                strokeWidth="0.45"
              />
              <line x1="0" y1="-3" x2="0" y2="3" stroke={secondary} strokeOpacity="0.65" strokeWidth="0.4" />
            </g>
            {/* Mirrored right flank leaf */}
            <g transform={`translate(${100 - x} ${y}) rotate(${-rot})`}>
              <path
                d="M 0 -4.2 C 2.4 -2.2 2.4 2.2 0 4.2 C -2.1 2.2 -2.1 -2.2 0 -4.2 Z"
                fill={`url(#${metallicId})`}
                stroke={innerTrack}
                strokeWidth="0.45"
              />
              <line x1="0" y1="-3" x2="0" y2="3" stroke={secondary} strokeOpacity="0.65" strokeWidth="0.4" />
            </g>
          </React.Fragment>
        ))}
      </g>
    );
  };

  // Symmetrical arabesque scroll curls flanking left & right edges
  const renderSideArabesques = (ornate: boolean) => (
    <g fill="none" strokeLinecap="round">
      {/* Left arabesque */}
      <path
        d={
          ornate
            ? 'M 7 25 C -2 33 -2 44 2.5 50 C -2 56 -2 67 7 75'
            : 'M 7.5 30 C 0.5 37 0.5 45 3.5 50 C 0.5 55 0.5 63 7.5 70'
        }
        stroke={`url(#${metallicId})`}
        strokeWidth={ornate ? '2' : '1.5'}
      />
      <path
        d="M 3 50 C -3.5 46.5 -3.5 53.5 3 50"
        stroke={secondary}
        strokeWidth="1.2"
        fill={accent}
        fillOpacity="0.65"
      />
      {/* Right arabesque */}
      <path
        d={
          ornate
            ? 'M 93 25 C 102 33 102 44 97.5 50 C 102 56 102 67 93 75'
            : 'M 92.5 30 C 99.5 37 99.5 45 96.5 50 C 99.5 55 99.5 63 92.5 70'
        }
        stroke={`url(#${metallicId})`}
        strokeWidth={ornate ? '2' : '1.5'}
      />
      <path
        d="M 97 50 C 103.5 46.5 103.5 53.5 97 50"
        stroke={secondary}
        strokeWidth="1.2"
        fill={accent}
        fillOpacity="0.65"
      />
      {ornate && (
        <>
          <circle cx="0.2" cy="36" r="1.35" fill={secondary} />
          <circle cx="0.2" cy="64" r="1.35" fill={secondary} />
          <circle cx="99.8" cy="36" r="1.35" fill={secondary} />
          <circle cx="99.8" cy="64" r="1.35" fill={secondary} />
        </>
      )}
    </g>
  );

  // Sculpted apex crown/crest sitting strictly ABOVE top bezel (y <= 4)
  const renderApexFinial = () => {
    if (style === 'celestial_crown' || style === 'mestre_grand_2' || style === 'mestre_supreme_1' || style === 'subscriber_imperial' || (level >= 6 && !isPrestigeStyledFrame(frame))) {
      return (
        <g>
          {/* Five-point Sovereign Crown resting cleanly on top rim */}
          <path
            d="M 35 5.5 L 38.5 -3.5 L 44.5 1.5 L 50 -7.5 L 55.5 1.5 L 61.5 -3.5 L 65 5.5 Q 50 2 35 5.5 Z"
            fill={`url(#${metallicId})`}
            stroke={innerTrack}
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          {/* Specular crown highlight */}
          <path
            d="M 39.5 3.6 L 44.5 0.2 L 50 -5.2 L 55.5 0.2 L 60.5 3.6"
            fill="none"
            stroke={secondary}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          {/* Radiant 4-point apex diamond */}
          <polygon
            points="50,-11.5 52.2,-7.5 50,-4.2 47.8,-7.5"
            fill={`url(#${jewelId})`}
            stroke={secondary}
            strokeWidth="0.6"
          />
          <circle cx="38.5" cy="-4.2" r="1.25" fill={secondary} />
          <circle cx="61.5" cy="-4.2" r="1.25" fill={secondary} />
        </g>
      );
    }

    if (style === 'sovereign_halo' || style === 'lider_sovereign' || level === 5) {
      return (
        <g>
          {/* Royal Tiara / Fleur-de-lis Apex Crest */}
          <path
            d="M 38 4.8 C 41 -1 45.5 -2.5 50 -6.2 C 54.5 -2.5 59 -1 62 4.8 Q 50 1.8 38 4.8 Z"
            fill={`url(#${metallicId})`}
            stroke={innerTrack}
            strokeWidth="0.65"
          />
          <polygon
            points="50,-8 52.6,-3.2 50,1 47.4,-3.2"
            fill={`url(#${jewelId})`}
            stroke={secondary}
            strokeWidth="0.6"
          />
          <circle cx="40.5" cy="1" r="1.15" fill={secondary} />
          <circle cx="59.5" cy="1" r="1.15" fill={secondary} />
        </g>
      );
    }

    if (style === 'community_sigil' || style === 'community_alpha_relic' || style === 'community_beta_seal') {
      return (
        <g>
          {/* Heraldic Shield Sigil Crest */}
          <path
            d="M 44 -2.5 L 56 -2.5 L 56 2.5 C 56 5.5 50 7.2 50 7.2 C 50 7.2 44 5.5 44 2.5 Z"
            fill={`url(#${metallicId})`}
            stroke={secondary}
            strokeWidth="0.75"
          />
          <polygon points="50,-0.5 51.8,2.2 50,4.5 48.2,2.2" fill={innerTrack} />
        </g>
      );
    }

    if (style === 'achievement_seal') {
      return (
        <g>
          {/* Wax Medallion Star Seal Crest */}
          <circle cx="50" cy="1.8" r="5" fill={`url(#${metallicId})`} stroke={secondary} strokeWidth="0.8" />
          <polygon
            points="50,-1.4 51.2,0.8 53.5,1.8 51.2,2.8 50,5 48.8,2.8 46.5,1.8 48.8,0.8"
            fill={innerTrack}
          />
        </g>
      );
    }

    if (style === 'donor_sanctuary') {
      const dLevel = frame.donorLevel ?? 1;
      if (dLevel <= 2) {
        return (
          <g>
            {dLevel === 2 && (
              <>
                <ellipse cx="44" cy="2" rx="3" ry="1.3" transform="rotate(-14 44 2)" fill={primary} />
                <ellipse cx="56" cy="2" rx="3" ry="1.3" transform="rotate(14 56 2)" fill={primary} />
              </>
            )}
            <circle cx="50" cy="1.8" r={dLevel === 2 ? 3.2 : 2.6} fill={`url(#${jewelId})`} stroke={secondary} strokeWidth="0.7" />
          </g>
        );
      }
      if (dLevel <= 4) {
        return (
          <g>
            {dLevel === 4 && (
              <>
                <path d="M 39 3.5 C 42 -0.5 45 -0.5 47.5 2" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
                <path d="M 61 3.5 C 58 -0.5 55 -0.5 52.5 2" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
              </>
            )}
            <path
              d="M 50 5.4 C 50 5.4 44 1.6 44 -2.2 C 44 -4.6 45.8 -6 47.6 -6 C 48.8 -6 49.6 -5.3 50 -4.5 C 50.4 -5.3 51.2 -6 52.4 -6 C 54.2 -6 56 -4.6 56 -2.2 C 56 1.6 50 5.4 50 5.4 Z"
              fill={`url(#${metallicId})`}
              stroke="#FFFDF5"
              strokeWidth="0.7"
            />
            <circle cx="50" cy="-1.8" r="1.15" fill={accent} />
          </g>
        );
      }
      if (dLevel <= 6) {
        return (
          <g>
            <g stroke={secondary} strokeWidth="0.75" strokeOpacity="0.85" strokeLinecap="round">
              <line x1="50" y1="-2" x2="50" y2={dLevel === 6 ? '-11' : '-9'} />
              <line x1="45" y1="-1" x2="40" y2="-7.5" />
              <line x1="55" y1="-1" x2="60" y2="-7.5" />
              {dLevel === 6 && (
                <>
                  <line x1="41.5" y1="2" x2="36" y2="-2.5" />
                  <line x1="58.5" y1="2" x2="64" y2="-2.5" />
                </>
              )}
            </g>
            <path
              d="M 50 5.6 C 50 5.6 42.5 1.2 42.5 -3.4 C 42.5 -6.2 44.8 -8 47.2 -8 C 48.6 -8 49.5 -7.2 50 -6.2 C 50.5 -7.2 51.4 -8 52.8 -8 C 55.2 -8 57.5 -6.2 57.5 -3.4 C 57.5 1.2 50 5.6 50 5.6 Z"
              fill={`url(#${metallicId})`}
              stroke={secondary}
              strokeWidth="0.75"
            />
            <polygon points="50,-5.4 51.5,-3 50,-0.6 48.5,-3" fill={accent} stroke="#FFFDF5" strokeWidth="0.4" />
          </g>
        );
      }
      if (dLevel <= 8) {
        return (
          <g>
            <path d="M 38 4 A 12 11 0 0 1 62 4" fill="none" stroke={secondary} strokeWidth="0.9" strokeDasharray={dLevel === 8 ? '2.5 1.8' : undefined} />
            <path
              d="M 37 4.2 L 42 -3.2 L 46.5 0 L 50 -7.5 L 53.5 0 L 58 -3.2 L 63 4.2 Q 50 1.4 37 4.2 Z"
              fill={`url(#${metallicId})`}
              stroke="#FFFDF5"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <circle cx="42" cy="-3.4" r="1.4" fill={accent} />
            <circle cx="58" cy="-3.4" r="1.4" fill={accent} />
            <polygon points="50,-10.5 52.2,-6.5 50,-2.8 47.8,-6.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.6" />
          </g>
        );
      }
      // Level 9 & 10: Imperial & Legado TEVOK Supreme Crown & Halo
      return (
        <g>
          <path d="M 33 4.5 A 17 15 0 0 1 67 4.5" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.9" />
          <g stroke="#FFFFFF" strokeWidth="0.75" strokeLinecap="round">
            <line x1="50" y1="-8" x2="50" y2={dLevel === 10 ? '-15' : '-13'} />
            <line x1="43" y1="-6" x2="38" y2="-11" />
            <line x1="57" y1="-6" x2="62" y2="-11" />
          </g>
          {dLevel === 10 && (
            <>
              <path d="M 27 6 C 32 -2 40 -3 46 2.5 C 40 5 33 6.5 27 6 Z" fill={`url(#${metallicId})`} stroke={innerTrack} strokeWidth="0.4" />
              <path d="M 73 6 C 68 -2 60 -3 54 2.5 C 60 5 67 6.5 73 6 Z" fill={`url(#${metallicId})`} stroke={innerTrack} strokeWidth="0.4" />
            </>
          )}
          <path
            d="M 34 5 L 39 -4.5 L 44.5 0 L 50 -9.5 L 55.5 0 L 61 -4.5 L 66 5 Q 50 1.4 34 5 Z"
            fill={`url(#${metallicId})`}
            stroke="#FFFFFF"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <circle cx="39" cy="-4.8" r="1.4" fill={accent} stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="61" cy="-4.8" r="1.4" fill={accent} stroke="#FFFFFF" strokeWidth="0.4" />
          <polygon
            points="50,-14.5 52,-10 56,-8 52,-6 50,-1.5 48,-6 44,-8 48,-10"
            fill="#FFFFFF"
            stroke={primary}
            strokeWidth="0.45"
            className="tevok-frame-sparkle"
          />
        </g>
      );
    }

    if (style === 'diamond_crystal') {
      return (
        <g>
          {/* Prismatic Diamond Starburst Crest */}
          <path
            d="M 38 4.8 L 43 -1.2 L 50 -9.8 L 57 -1.2 L 62 4.8 L 50 2.4 Z"
            fill={`url(#${jewelId})`}
            stroke="#FFFFFF"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          {/* Internal refraction facets */}
          <line x1="50" y1="-9.2" x2="50" y2="2.2" stroke="#FFFFFF" strokeWidth="0.7" strokeOpacity="0.9" />
          <path d="M 43 -1.2 L 50 -4 L 57 -1.2" fill="none" stroke="#E0F2FE" strokeWidth="0.65" />
          {/* Floating specular star glints */}
          <polygon points="36,-3.5 37,-1.5 39,-0.5 37,0.5 36,2.5 35,0.5 33,-0.5 35,-1.5" fill="#FFFFFF" className="tevok-frame-sparkle" />
          <polygon points="64,-3.5 65,-1.5 67,-0.5 65,0.5 64,2.5 63,0.5 61,-0.5 63,-1.5" fill="#FFFFFF" className="tevok-frame-sparkle" />
        </g>
      );
    }

    if (style === 'platinum_chevron') {
      return (
        <g>
          {/* Stepped Architectural Brushed-Titanium Chevron Shield */}
          <path
            d="M 38 4.6 L 42 -2.2 L 50 -5.6 L 58 -2.2 L 62 4.6 L 56 3 L 50 -1 L 44 3 Z"
            fill={`url(#${metallicId})`}
            stroke={secondary}
            strokeWidth="0.75"
            strokeLinejoin="miter"
          />
          <polygon
            points="50,-3.2 53.6,1.4 50,4.6 46.4,1.4"
            fill={innerTrack}
            stroke={secondary}
            strokeWidth="0.7"
          />
          <circle cx="50" cy="0.8" r="1.15" fill="#F8FAFC" />
        </g>
      );
    }

    if (style === 'faceted_prism' || level === 4) {
      return (
        <g>
          {/* Faceted Crystal Keystone */}
          <polygon
            points="50,-4.5 55.5,1.8 50,6.2 44.5,1.8"
            fill={`url(#${jewelId})`}
            stroke={secondary}
            strokeWidth="0.8"
          />
          <polygon points="50,-2.5 52.8,1.8 50,4.2 47.2,1.8" fill={secondary} fillOpacity="0.45" />
        </g>
      );
    }

    if (level >= 3 || style === 'filigree_arch' || style === 'imperial_laurel' || style === 'subscriber_velvet') {
      return (
        <g>
          {/* Refined Diamond Clasp */}
          <polygon
            points="50,-2.5 54,2.2 50,6.2 46,2.2"
            fill={`url(#${metallicId})`}
            stroke={secondary}
            strokeWidth="0.7"
          />
          <circle cx="50" cy="2.2" r="1.2" fill={secondary} />
        </g>
      );
    }

    if (level >= 2 || style === 'notched_crest') {
      return (
        <g>
          {/* Engraved Keystone Notch */}
          <path
            d="M 45.5 0.5 L 54.5 0.5 L 52.5 4.8 L 47.5 4.8 Z"
            fill={`url(#${metallicId})`}
            stroke={secondary}
            strokeWidth="0.6"
          />
        </g>
      );
    }

    // Minimalist forged rivet for Level 1 (Ferro)
    return <circle cx="50" cy="2.8" r="1.65" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />;
  };

  // Bottom counterweight flourish (cleanly clears ranking badge area when small)
  const renderBottomClasp = () => {
    if (level >= 5) {
      return (
        <g>
          <path
            d="M 38 95.5 Q 50 101 62 95.5"
            fill="none"
            stroke={`url(#${metallicId})`}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <polygon
            points="50,94.2 53,97.5 50,100.8 47,97.5"
            fill={`url(#${jewelId})`}
            stroke={secondary}
            strokeWidth="0.6"
          />
        </g>
      );
    }
    if (level >= 3) {
      return (
        <polygon
          points="50,94.8 52.5,97.4 50,99.8 47.5,97.4"
          fill={secondary}
          stroke={innerTrack}
          strokeWidth="0.55"
        />
      );
    }
    if (level >= 2) {
      return <circle cx="50" cy="97.2" r="1.5" fill={secondary} />;
    }
    return <circle cx="50" cy="97.2" r="1.25" fill={primary} />;
  };

  // Octagonal crystal facets for `faceted_prism`
  const renderPrismFacets = () => {
    const angles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
    return (
      <g>
        {angles.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const cx = 50 + Math.cos(rad) * 48.2;
          const cy = 50 + Math.sin(rad) * 48.2;
          return (
            <g key={deg} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg + 45})`}>
              <rect
                x="-1.7"
                y="-1.7"
                width="3.4"
                height="3.4"
                rx="0.4"
                fill={secondary}
                fillOpacity="0.9"
                stroke={accent}
                strokeWidth="0.5"
              />
            </g>
          );
        })}
      </g>
    );
  };

  // Brushed architectural titanium chevrons & hex bolts for Platina (`platinum_chevron`)
  const renderPlatinumChevrons = () => {
    const chevronAngles = level >= 4 ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270];
    return (
      <g>
        <circle
          cx="50"
          cy="50"
          r="49.8"
          fill="none"
          stroke="#E2E8F0"
          strokeOpacity="0.42"
          strokeWidth="1"
          strokeDasharray="10 4"
        />
        {chevronAngles.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const cx = 50 + Math.cos(rad) * 48.6;
          const cy = 50 + Math.sin(rad) * 48.6;
          return (
            <g key={deg} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg + 90})`}>
              <polygon
                points="0,-2.6 2.8,0.8 1.5,2.2 0,0.4 -1.5,2.2 -2.8,0.8"
                fill={`url(#${metallicId})`}
                stroke="#334155"
                strokeWidth="0.45"
              />
            </g>
          );
        })}
      </g>
    );
  };

  // Radiant crystalline ice-diamond rays & specular glints for Diamante (`diamond_crystal`)
  const renderDiamondCrystalRays = () => {
    const rayAngles = level >= 4
      ? [22.5, 45, 67.5, 112.5, 135, 157.5, 202.5, 225, 247.5, 292.5, 315, 337.5]
      : [45, 135, 225, 315];
    return (
      <g>
        {rayAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const isMajor = idx % 2 === 0;
          const rStart = 46.8;
          const rTip = isMajor ? 53.6 : 51.2;
          const cx = 50 + Math.cos(rad) * ((rStart + rTip) / 2);
          const cy = 50 + Math.sin(rad) * ((rStart + rTip) / 2);
          return (
            <g key={deg} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg + 90})`}>
              <polygon
                points={isMajor ? '0,-3.8 2,0 0,3.2 -2,0' : '0,-2.4 1.3,0 0,2.2 -1.3,0'}
                fill={isMajor ? '#FFFFFF' : '#BAE6FD'}
                fillOpacity={isMajor ? '0.95' : '0.8'}
                stroke="#38BDF8"
                strokeWidth="0.45"
              />
            </g>
          );
        })}
      </g>
    );
  };

  // Progressive warm sanctuary ornaments for DOADOR I..X (`donor_sanctuary`)
  const renderDonorSanctuary = () => {
    const dLevel = frame.donorLevel ?? 1;
    return (
      <g>
        {dLevel >= 5 && (
          <circle
            cx="50"
            cy="50"
            r={dLevel >= 9 ? 53.2 : 51}
            fill="none"
            stroke={dLevel >= 9 ? '#FFFFFF' : primary}
            strokeOpacity={dLevel >= 9 ? 0.72 : 0.45}
            strokeWidth={dLevel >= 9 ? 1.15 : 0.95}
            strokeDasharray={dLevel >= 10 ? '6 3 1.5 3' : dLevel >= 7 ? '4 3' : '5 4'}
          />
        )}
        {dLevel >= 2 && dLevel <= 4 && renderLaurelLeaves(1)}
        {dLevel >= 5 && dLevel <= 7 && (
          <>
            {renderLaurelLeaves(2)}
            {dLevel >= 6 && renderSideArabesques(false)}
          </>
        )}
        {dLevel >= 8 && (
          <>
            {renderLaurelLeaves(3)}
            {renderSideArabesques(true)}
          </>
        )}
        {dLevel >= 3 &&
          (dLevel >= 7 ? [30, 60, 120, 150, 210, 240, 300, 330] : [38, 142, 218, 322]).map(
            (deg) => {
              const rad = (deg * Math.PI) / 180;
              const gx = 50 + Math.cos(rad) * 48.4;
              const gy = 50 + Math.sin(rad) * 48.4;
              return (
                <circle
                  key={deg}
                  cx={gx.toFixed(1)}
                  cy={gy.toFixed(1)}
                  r={dLevel >= 9 ? 2.2 : 1.75}
                  fill={dLevel >= 10 && deg % 60 === 0 ? '#FFFFFF' : accent}
                  stroke="#FFFDF5"
                  strokeWidth="0.55"
                />
              );
            },
          )}
      </g>
    );
  };

  // Scalloped heritage corner accents for rounded shape
  const renderRoundedCornerFlourishes = () => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Top-left */}
      <path d="M 3 23 L 3 11 C 3 6.2 6.2 3 11 3 L 23 3" stroke={secondary} strokeWidth="1.6" />
      {/* Top-right */}
      <path d="M 77 3 L 89 3 C 93.8 3 97 6.2 97 11 L 97 23" stroke={secondary} strokeWidth="1.6" />
      {/* Bottom-left */}
      <path d="M 3 77 L 3 89 C 3 93.8 6.2 97 11 97 L 23 97" stroke={secondary} strokeWidth="1.6" />
      {/* Bottom-right */}
      <path d="M 77 97 L 89 97 C 93.8 97 97 93.8 97 89 L 97 77" stroke={secondary} strokeWidth="1.6" />
      {level >= 4 && (
        <>
          <circle cx="7.5" cy="7.5" r="1.5" fill={secondary} />
          <circle cx="92.5" cy="7.5" r="1.5" fill={secondary} />
          <circle cx="7.5" cy="92.5" r="1.5" fill={secondary} />
          <circle cx="92.5" cy="92.5" r="1.5" fill={secondary} />
        </>
      )}
    </g>
  );

  const primaryStrokeW = level >= 5 ? 4.4 : level >= 3 ? 3.8 : 3.2;

  return (
    <svg
      viewBox="-12 -12 124 124"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[12%] w-[124%] h-[124%] overflow-visible"
    >
      <defs>
        <linearGradient id={metallicId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="35%" stopColor={primary} />
          <stop offset="70%" stopColor={accent} />
          <stop offset="100%" stopColor={secondary} />
        </linearGradient>
        <linearGradient id={sheenId} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="45%" stopColor={secondary} stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={jewelId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor={secondary} />
          <stop offset="100%" stopColor={accent} />
        </radialGradient>
      </defs>

      {isCircle ? (
        <>
          {/* Outer sovereign meridian halo (Level 5-6) */}
          {showFull && level >= 5 && (
            <circle
              cx="50"
              cy="50"
              r="51.2"
              fill="none"
              stroke={primary}
              strokeOpacity={level >= 6 ? 0.55 : 0.35}
              strokeWidth={level >= 6 ? 1.2 : 0.9}
              strokeDasharray={level >= 6 ? '6 3 1.5 3' : '4 4'}
            />
          )}

          {/* Deep dark recessed shadow border separating frame from background */}
          <circle
            cx="50"
            cy="50"
            r="47.2"
            fill="none"
            stroke={innerTrack}
            strokeWidth={primaryStrokeW + 1.8}
            strokeOpacity="0.88"
          />

          {/* Primary sculpted metallic band */}
          <circle
            cx="50"
            cy="50"
            r="47.2"
            fill="none"
            stroke={`url(#${metallicId})`}
            strokeWidth={primaryStrokeW}
          />

          {/* Specular brushed sheen overlay */}
          <circle
            cx="50"
            cy="50"
            r="47.2"
            fill="none"
            stroke={`url(#${sheenId})`}
            strokeWidth={Math.max(1.4, primaryStrokeW * 0.45)}
          />

          {/* Engraved inner fillet track */}
          <circle
            cx="50"
            cy="50"
            r="43.6"
            fill="none"
            stroke={secondary}
            strokeOpacity={level >= 4 ? 0.72 : 0.45}
            strokeWidth="0.95"
            strokeDasharray={
              style === 'notched_crest' || style === 'achievement_seal'
                ? '2.2 2.2'
                : style === 'subscriber_velvet'
                  ? '5 2'
                  : undefined
            }
          />

          {/* Diagonal forged rivets / starlets (suppressed on minimalist Ferro level 1) */}
          {showMedium && !(style === 'classic_bezel' && level === 1) && (
            <g>
              <circle cx="16.4" cy="16.4" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="83.6" cy="16.4" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="16.4" cy="83.6" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="83.6" cy="83.6" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
            </g>
          )}

          {/* Style-specific ornamental architecture (strictly outside inner mask) */}
          {showFull && style === 'platinum_chevron' && renderPlatinumChevrons()}
          {showFull && style === 'diamond_crystal' && renderDiamondCrystalRays()}
          {showFull && style === 'donor_sanctuary' && renderDonorSanctuary()}
          {showFull && isPrestigeStyledFrame(frame) && (
            <>
              <PrestigePhotoBezelAccentsSvg frame={frame} metalId={metallicId} />
              {level >= 5 && renderLaurelLeaves(level >= 6 ? 3 : 2)}
            </>
          )}
          {showFull && style === 'faceted_prism' && renderPrismFacets()}

          {showFull &&
            (style === 'filigree_arch' ||
              style === 'sovereign_halo' ||
              style === 'subscriber_velvet' ||
              style === 'subscriber_editorial' ||
              style === 'subscriber_imperial' ||
              style === 'lider_sovereign' ||
              style === 'community_alpha_relic' ||
              style === 'community_beta_seal' ||
              style === 'community_sigil') &&
            renderSideArabesques(level >= 5)}

          {showFull &&
            (style === 'imperial_laurel' ||
              style === 'ranking_laurel' ||
              style === 'celestial_crown' ||
              style === 'mestre_grand_2' ||
              style === 'mestre_supreme_1' ||
              style === 'achievement_seal') &&
            renderLaurelLeaves(level >= 6 ? 3 : level >= 4 ? 2 : 1)}

          {/* East & West cardinal clasps for medium/full tiers */}
          {showMedium && (
            <g>
              <polygon
                points="0.8,50 4,47.4 6.5,50 4,52.6"
                fill={`url(#${metallicId})`}
                stroke={secondary}
                strokeWidth="0.55"
              />
              <polygon
                points="99.2,50 96,47.4 93.5,50 96,52.6"
                fill={`url(#${metallicId})`}
                stroke={secondary}
                strokeWidth="0.55"
              />
            </g>
          )}

          {/* Apex crown / crest & bottom clasp */}
          {showMedium && renderApexFinial()}
          {showFull && renderBottomClasp()}
        </>
      ) : (
        <>
          {/* Outer dark recessed border */}
          <rect
            x="2.4"
            y="2.4"
            width="95.2"
            height="95.2"
            rx="21"
            fill="none"
            stroke={innerTrack}
            strokeWidth={primaryStrokeW + 1.8}
            strokeOpacity="0.88"
          />
          {/* Primary sculpted metallic rounded bezel */}
          <rect
            x="2.4"
            y="2.4"
            width="95.2"
            height="95.2"
            rx="21"
            fill="none"
            stroke={`url(#${metallicId})`}
            strokeWidth={primaryStrokeW}
          />
          {/* Brushed specular sheen */}
          <rect
            x="2.4"
            y="2.4"
            width="95.2"
            height="95.2"
            rx="21"
            fill="none"
            stroke={`url(#${sheenId})`}
            strokeWidth={Math.max(1.4, primaryStrokeW * 0.42)}
          />
          {/* Inner engraved hairline fillet */}
          <rect
            x="6.2"
            y="6.2"
            width="87.6"
            height="87.6"
            rx="17.5"
            fill="none"
            stroke={secondary}
            strokeOpacity={level >= 4 ? 0.72 : 0.45}
            strokeWidth="0.95"
            strokeDasharray={style === 'notched_crest' ? '2.5 2.5' : undefined}
          />
          {showMedium && level >= 2 && renderRoundedCornerFlourishes()}
          {showFull &&
            (style === 'imperial_laurel' ||
              style === 'ranking_laurel' ||
              style === 'celestial_crown') &&
            renderSideArabesques(level >= 5)}
          {showMedium && renderApexFinial()}
          {showFull && renderBottomClasp()}
        </>
      )}
    </svg>
  );
});

OrnamentalFrameSvg.displayName = 'OrnamentalFrameSvg';

/**
 * Centralized Tevok Profile Avatar component (v0.6.4).
 *
 * Single source of truth across Home, Profile, Rankings, Leaderboard Modal,
 * Settings, Profile Selector, Sidebar, and Frame Studio:
 *  1. Validated real profile photo (Google Account photo or cropped/compressed upload)
 *  2. Dignified anonymous shield representation (for anonymous ranking participants)
 *  3. Clean neutral Navy & Gold monogram/silhouette default when no photo is set
 *  4. Artisanal multi-layer SVG ornamental frame (`frameId`) with zero face obstruction
 *  5. Optional discreet proportional ranking position badge (`#1`..`#100`)
 */
export const ProfileAvatar: React.FC<ProfileAvatarProps> = React.memo(
  ({
    photoUrl,
    displayName,
    size = 'md',
    shape = 'circle',
    anonymous = false,
    ring = true,
    frameId = null,
    rankingPosition = null,
    showRankingBadge = false,
    subtleRingOnly = false,
    className = '',
    alt,
  }) => {
    const [imgFailed, setImgFailed] = useState(false);

    const safeUrl = !anonymous && isSafeProfilePhotoUrl(photoUrl) ? photoUrl : null;
    const activeFrame = !anonymous ? getProfileFrameById(frameId) : null;
    const positionBadge =
      !anonymous && showRankingBadge ? formatRankingPositionBadge(rankingPosition) : null;

    useEffect(() => {
      setImgFailed(false);
    }, [safeUrl]);

    const sizeCfg = SIZE_CLASSES[size];
    const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';
    const innerRadiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-[12px]';
    const ringClass =
      !activeFrame && ring
        ? anonymous
          ? 'ring-1 ring-slate-400/35 dark:ring-slate-500/35'
          : 'ring-1 ring-gold-400/45 dark:ring-gold-400/35'
        : '';

    const detailTier: 'compact' | 'medium' | 'full' =
      size === 'xs' || size === 'sm' ? 'compact' : size === 'md' ? 'medium' : 'full';

    const renderCoreAvatar = (innerClass: string) => {
      if (anonymous) {
        return (
          <div
            className={`w-full h-full ${innerClass} overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#162338] dark:to-[#0E1828] flex items-center justify-center text-slate-600 dark:text-slate-300 select-none`}
            aria-label={alt ?? 'Participante anônimo'}
          >
            <Shield className={sizeCfg.icon} aria-hidden="true" />
          </div>
        );
      }

      if (safeUrl && !imgFailed) {
        return (
          <div
            className={`w-full h-full ${innerClass} overflow-hidden bg-[#0F1E34] flex items-center justify-center`}
          >
            <img
              src={safeUrl}
              alt={alt ?? (displayName ? `Foto de ${displayName}` : 'Foto de perfil')}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        );
      }

      const hasName = Boolean(displayName && displayName.trim().length > 0);
      const initials = getProfileInitials(displayName);
      return (
        <div
          className={`w-full h-full ${innerClass} overflow-hidden bg-gradient-to-br from-[#162A47] to-[#0C1829] flex items-center justify-center text-gold-200 font-semibold tracking-tight select-none`}
          aria-label={alt ?? (displayName ? `Avatar padrão de ${displayName}` : 'Avatar padrão')}
        >
          {hasName ? (
            <span className={sizeCfg.text}>{initials}</span>
          ) : (
            <User className={sizeCfg.icon} aria-hidden="true" />
          )}
        </div>
      );
    };

    if (activeFrame && subtleRingOnly) {
      return (
        <div
          data-frame-subtle-ring={activeFrame.id}
          data-photo-bezel-style={activeFrame.ornamentStyle}
          className={`relative inline-flex items-center justify-center shrink-0 ${sizeCfg.box} ${radiusClass} ${className}`}
          title={`${activeFrame.name} (${activeFrame.rarity})`}
        >
          {/* Dedicated sculpted concentric bezel strictly outside the photo aperture */}
          <PhotoBezelSvg frame={activeFrame} shape={shape} detailTier={detailTier} />
          {/* Clean dark recess + 100% untouched photo (zero filters, tints, or overlays) */}
          <div className={`relative z-0 w-5/6 h-5/6 ${innerRadiusClass} overflow-hidden bg-[#060C16]`}>
            {renderCoreAvatar(innerRadiusClass)}
          </div>
          {positionBadge && <Top100PositionBadge badge={positionBadge} size={size} />}
        </div>
      );
    }

    if (!activeFrame && !positionBadge) {
      return (
        <div className={`${sizeCfg.box} ${radiusClass} ${ringClass} shrink-0 ${className}`}>
          {renderCoreAvatar(radiusClass)}
        </div>
      );
    }

    return (
      <div
        data-frame-id={activeFrame?.id ?? undefined}
        data-frame-style={activeFrame?.ornamentStyle ?? undefined}
        className={`relative inline-flex items-center justify-center shrink-0 ${sizeCfg.box} ${
          activeFrame ? sizeCfg.outerPad : ''
        } ${radiusClass} ${ringClass} ${className}`}
        style={
          activeFrame
            ? {
                boxShadow:
                  activeFrame.ornamentLevel >= 5
                    ? `0 0 18px -2px ${activeFrame.palette.glow}, inset 0 0 8px -2px ${activeFrame.palette.glow}`
                    : `0 0 12px -3px ${activeFrame.palette.glow}`,
              }
            : undefined
        }
        title={activeFrame ? `${activeFrame.name} (${activeFrame.rarity})` : undefined}
      >
        {renderCoreAvatar(activeFrame ? innerRadiusClass : radiusClass)}
        {activeFrame && (
          <OrnamentalFrameSvg
            frame={activeFrame}
            shape={shape}
            detailTier={detailTier}
          />
        )}
        {positionBadge && <Top100PositionBadge badge={positionBadge} size={size} />}
      </div>
    );
  },
);

ProfileAvatar.displayName = 'ProfileAvatar';
