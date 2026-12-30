import React, { useEffect, useId, useState } from 'react';
import { Shield, User } from 'lucide-react';
import { getProfileInitials, isSafeProfilePhotoUrl } from '../utils/profilePhoto';
import {
  formatRankingPositionBadge,
  getProfileFrameById,
  type ProfileFrameDefinition,
} from '../utils/profileFrames';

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
    badge: 'text-[8px] px-1 py-[1px] -bottom-1',
  },
  sm: {
    box: 'w-9 h-9',
    outerPad: 'p-[3px]',
    text: 'text-xs',
    icon: 'w-4 h-4',
    badge: 'text-[9px] px-1.5 py-[1px] -bottom-1.5',
  },
  md: {
    box: 'w-11 h-11',
    outerPad: 'p-[3.5px]',
    text: 'text-sm',
    icon: 'w-5 h-5',
    badge: 'text-[9px] px-1.5 py-[1px] -bottom-1.5',
  },
  lg: {
    box: 'w-14 h-14',
    outerPad: 'p-[4.5px]',
    text: 'text-base',
    icon: 'w-6 h-6',
    badge: 'text-[10px] px-1.5 py-[1px] -bottom-1.5',
  },
  xl: {
    box: 'w-[72px] h-[72px] sm:w-[80px] sm:h-[80px]',
    outerPad: 'p-[5.5px]',
    text: 'text-lg',
    icon: 'w-7 h-7',
    badge: 'text-[10px] px-2 py-0.5 -bottom-2',
  },
  '2xl': {
    box: 'w-24 h-24 sm:w-[104px] sm:h-[104px]',
    outerPad: 'p-[7px]',
    text: 'text-2xl',
    icon: 'w-9 h-9',
    badge: 'text-[11px] px-2.5 py-0.5 -bottom-2.5',
  },
};

const RANKING_BADGE_TONE: Record<'rank1' | 'top3' | 'top10' | 'top50' | 'top100', string> = {
  rank1:
    'bg-gradient-to-r from-[#C89E3C] via-[#F5DC8E] to-[#C89E3C] text-[#08101C] border-[#FFF6D6]/90 shadow-[0_2px_8px_rgba(245,208,97,0.45)]',
  top3: 'bg-[#172642] text-[#F5DC8E] border-[#DFB858]/85',
  top10: 'bg-[#0F2140] text-sky-100 border-sky-400/80',
  top50: 'bg-[#0E2427] text-emerald-200 border-emerald-400/75',
  top100: 'bg-[#131F35] text-slate-200 border-slate-400/65',
};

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
    if (style === 'celestial_crown' || level >= 6) {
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

    if (style === 'sovereign_halo' || level === 5) {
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

    if (style === 'community_sigil') {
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

  // Octagonal crystal facets for Platina / Diamante (`faceted_prism`)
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

          {/* Diagonal forged rivets / starlets */}
          {showMedium && (
            <g>
              <circle cx="16.4" cy="16.4" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="83.6" cy="16.4" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="16.4" cy="83.6" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
              <circle cx="83.6" cy="83.6" r={level >= 4 ? 1.5 : 1.15} fill={secondary} />
            </g>
          )}

          {/* Style-specific ornamental architecture (strictly outside inner mask) */}
          {showFull && style === 'faceted_prism' && renderPrismFacets()}

          {showFull &&
            (style === 'filigree_arch' ||
              style === 'sovereign_halo' ||
              style === 'subscriber_velvet' ||
              style === 'community_sigil') &&
            renderSideArabesques(level >= 5)}

          {showFull &&
            (style === 'imperial_laurel' ||
              style === 'ranking_laurel' ||
              style === 'celestial_crown' ||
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
        {positionBadge && (
          <span
            data-testid="avatar-ranking-position-badge"
            className={`absolute left-1/2 -translate-x-1/2 z-10 inline-flex items-center justify-center rounded-full border font-mono font-bold leading-none tabular-nums shadow-sm whitespace-nowrap ${sizeCfg.badge} ${RANKING_BADGE_TONE[positionBadge.tier]}`}
            title={`Posição atual no Ranking Global: ${positionBadge.label}`}
          >
            {positionBadge.label}
          </span>
        )}
      </div>
    );
  },
);

ProfileAvatar.displayName = 'ProfileAvatar';
