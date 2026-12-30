import React, { useId } from 'react';
import {
  formatRankingPositionBadge,
  getProfileFrameById,
  type ProfileFrameDefinition,
} from '../utils/profileFrames';
import {
  DonorApexCrestSvg,
  DonorCardCornerSvg,
  DonorSideFlankOrnament,
  getDonorCardBorderSpec,
} from './DonorFrameGeometry';
import {
  getPrestigeCardBorderSpec,
  isPrestigeStyledFrame,
  PrestigeApexCrestSvg,
  PrestigeCardCornerSvg,
  PrestigeSideFlankOrnament,
} from './PrestigeFrameGeometry';

export interface ProfileFrameCardProps {
  /** Validated ornamental frame ID (`profileFrames.ts`). When null/invalid, renders children cleanly without frame chrome. */
  frameId?: string | null;
  /** Optional explicit frame definition (avoids re-lookup when already resolved). */
  frame?: ProfileFrameDefinition | null;
  /** Optional real global ranking position (1..100) for discreet bottom rim badge. */
  rankingPosition?: number | null;
  /** Show discreet `#N` ranking badge on the bottom rim when eligible. */
  showRankingBadge?: boolean;
  /** Show subtle donor hallmark ribbon when using the DOADOR sanctuary frame. */
  showDonorHallmark?: boolean;
  /** Border radius preset matching the inner card. */
  radius?: 'xl' | '2xl' | '3xl';
  /** Extra classes on outer reserved-space wrapper. */
  className?: string;
  /** Extra classes on the inner content card container. */
  innerClassName?: string;
  /** Optional HTML test id forwarded to outer wrapper. */
  'data-testid'?: string;
  children: React.ReactNode;
}

const RADIUS_MAP: Record<'xl' | '2xl' | '3xl', { outer: string; middle: string; inner: string }> = {
  xl: { outer: 'rounded-[16px]', middle: 'rounded-[14px]', inner: 'rounded-[12px]' },
  '2xl': { outer: 'rounded-[20px]', middle: 'rounded-[18px]', inner: 'rounded-[16px]' },
  '3xl': { outer: 'rounded-[28px]', middle: 'rounded-[26px]', inner: 'rounded-[24px]' },
};

/**
 * Corner ornament SVG rendered with fixed square dimensions (zero stretching across any width).
 */
const CornerFlourish: React.FC<{
  corner: 'tl' | 'tr' | 'bl' | 'br';
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ corner, frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;

  const posClass =
    corner === 'tl'
      ? '-top-[3px] -left-[3px]'
      : corner === 'tr'
        ? '-top-[3px] -right-[3px] -scale-x-100'
        : corner === 'bl'
          ? '-bottom-[3px] -left-[3px] -scale-y-100'
          : '-bottom-[3px] -right-[3px] -scale-x-100 -scale-y-100';

  const isPrestige = isPrestigeStyledFrame(frame);
  const donorLevel = frame.donorLevel;
  const sizeClass =
    style === 'donor_sanctuary' && donorLevel
      ? donorLevel >= 9
        ? 'w-9 h-9 sm:w-10 sm:h-10'
        : donorLevel >= 7
          ? 'w-8 h-8 sm:w-9 sm:h-9'
          : donorLevel >= 5
            ? 'w-7 h-7 sm:w-8 sm:h-8'
            : donorLevel >= 3
              ? 'w-6 h-6 sm:w-7 sm:h-7'
              : 'w-5 h-5 sm:w-6 sm:h-6'
      : isPrestige
        ? level >= 6
          ? 'w-8 h-8 sm:w-9 sm:h-9'
          : level >= 4
            ? 'w-7 h-7 sm:w-8 sm:h-8'
            : level >= 3
              ? 'w-6 h-6 sm:w-7 sm:h-7'
              : 'w-5 h-5 sm:w-6 sm:h-6'
        : level >= 6
          ? 'w-7 h-7 sm:w-8 sm:h-8'
          : level >= 4
            ? 'w-6 h-6 sm:w-7 sm:h-7'
            : 'w-5 h-5 sm:w-6 sm:h-6';

  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClass} ${sizeClass} z-20 overflow-visible`}
    >
      {style === 'diamond_crystal' ? (
        <g>
          {/* Faceted crystalline corner prism cut + starburst glint */}
          <path
            d="M 2 22 L 2 8 L 8 2 L 22 2 L 16 7 L 7 16 Z"
            fill={`url(#${metalId})`}
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <polygon
            points="7,0 9.5,5 14.5,7.5 9.5,10 7,15 4.5,10 -0.5,7.5 4.5,5"
            fill="#FFFFFF"
            stroke="#38BDF8"
            strokeWidth="0.7"
            className="tevok-frame-sparkle"
          />
          <line x1="8" y1="2" x2="12" y2="12" stroke="#E0F2FE" strokeWidth="0.9" strokeOpacity="0.9" />
          <line x1="2" y1="8" x2="12" y2="12" stroke="#BAE6FD" strokeWidth="0.8" strokeOpacity="0.8" />
        </g>
      ) : style === 'platinum_chevron' ? (
        <g>
          {/* Brushed titanium stepped chevron bracket + hex bolt */}
          <path
            d="M 1.5 24 L 1.5 6 L 6 1.5 L 24 1.5 L 24 5.5 L 8.5 5.5 L 5.5 8.5 L 5.5 24 Z"
            fill={`url(#${metalId})`}
            stroke="#334155"
            strokeWidth="0.9"
            strokeLinejoin="miter"
          />
          <path
            d="M 8 16 L 8 10 L 10 8 L 16 8"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="1.1"
            strokeOpacity="0.8"
          />
          <polygon
            points="7,4.2 9.4,5.6 9.4,8.4 7,9.8 4.6,8.4 4.6,5.6"
            fill={innerTrack}
            stroke="#E2E8F0"
            strokeWidth="0.8"
          />
          <circle cx="7" cy="7" r="1.2" fill="#F8FAFC" />
        </g>
      ) : style === 'donor_sanctuary' ? (
        <DonorCardCornerSvg
          level={frame.donorLevel ?? 1}
          frame={frame}
          metalId={metalId}
        />
      ) : isPrestige ? (
        <PrestigeCardCornerSvg frame={frame} metalId={metalId} />
      ) : style === 'celestial_crown' || style === 'sovereign_halo' ? (
        <g>
          {/* Royal baroque scroll bracket with corner gem */}
          <path
            d="M 2 26 L 2 9 C 2 4.5 4.5 2 9 2 L 26 2"
            fill="none"
            stroke={`url(#${metalId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 5.5 20 C 6 12 9 9 14 8 C 10 6 12 4.5 20 5.5"
            fill="none"
            stroke={secondary}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <polygon
            points="6.5,1.5 11.5,6.5 6.5,11.5 1.5,6.5"
            fill={`url(#${metalId})`}
            stroke={secondary}
            strokeWidth="0.9"
          />
          <circle cx="6.5" cy="6.5" r="1.4" fill="#FFFDF5" />
        </g>
      ) : style === 'imperial_laurel' || style === 'ranking_laurel' ? (
        <g>
          {/* Classical gilded laurel corner sprays */}
          <path
            d="M 2.5 23 L 2.5 9 C 2.5 5 5 2.5 9 2.5 L 23 2.5"
            fill="none"
            stroke={`url(#${metalId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <ellipse cx="14.5" cy="3.8" rx="3.2" ry="1.5" transform="rotate(-12 14.5 3.8)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
          <ellipse cx="3.8" cy="14.5" rx="1.5" ry="3.2" transform="rotate(12 3.8 14.5)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
          {level >= 4 && (
            <circle cx="6.2" cy="6.2" r="2.2" fill={secondary} stroke={accent} strokeWidth="0.7" />
          )}
        </g>
      ) : style === 'filigree_arch' || style === 'community_sigil' || style === 'subscriber_velvet' ? (
        <g>
          <path
            d="M 2.5 21 L 2.5 10 C 2.5 5.2 5.2 2.5 10 2.5 L 21 2.5"
            fill="none"
            stroke={`url(#${metalId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M 6 14 C 6.5 9 9 6.5 14 6"
            fill="none"
            stroke={secondary}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle cx="5.8" cy="5.8" r="1.9" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
        </g>
      ) : style === 'notched_crest' || style === 'achievement_seal' ? (
        <g>
          <path
            d="M 2 18 L 2 6.5 L 6.5 2 L 18 2"
            fill="none"
            stroke={`url(#${metalId})`}
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          <polygon points="5.5,2 9,5.5 5.5,9 2,5.5" fill={secondary} stroke={innerTrack} strokeWidth="0.6" />
        </g>
      ) : level === 1 && style === 'classic_bezel' ? (
        <g>
          {/* Minimalist forged Ferro corner trim (global Comum simplification) */}
          <path
            d="M 2.5 18 C 2.5 8 8 2.5 18 2.5"
            fill="none"
            stroke={primary}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          {/* Classic corner rivets */}
          <path
            d="M 2.5 14 L 2.5 6.5 C 2.5 4.2 4.2 2.5 6.5 2.5 L 14 2.5"
            fill="none"
            stroke={primary}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="5.5" cy="5.5" r={level >= 3 ? 1.8 : 1.35} fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
        </g>
      )}
    </svg>
  );
};

/**
 * Centered top apex crest anchored to the top rim of the full profile card (never stretched).
 */
const ApexCrest: React.FC<{
  frame: ProfileFrameDefinition;
  metalId: string;
  jewelId: string;
}> = ({ frame, metalId, jewelId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;

  if (style === 'donor_sanctuary') {
    return (
      <DonorApexCrestSvg
        level={frame.donorLevel ?? 1}
        frame={frame}
        metalId={metalId}
        jewelId={jewelId}
      />
    );
  }

  if (isPrestigeStyledFrame(frame)) {
    return <PrestigeApexCrestSvg frame={frame} metalId={metalId} jewelId={jewelId} />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[14px] sm:-top-[16px] z-20 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 88 30"
        className={
          style === 'celestial_crown' || style === 'diamond_crystal'
            ? 'w-[76px] h-[26px] sm:w-[88px] sm:h-[30px] overflow-visible'
            : 'w-[58px] h-[22px] sm:w-[68px] sm:h-[25px] overflow-visible'
        }
      >
        {style === 'celestial_crown' || (level >= 6 && style !== 'diamond_crystal') ? (
          <g>
            {/* Sovereign 5-point crown with glowing apex diamond */}
            <path
              d="M 14 24 L 21 10 L 31 17 L 44 4 L 57 17 L 67 10 L 74 24 Q 44 20 14 24 Z"
              fill={`url(#${metalId})`}
              stroke={innerTrack}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M 22 20.5 L 31 14 L 44 7.5 L 57 14 L 66 20.5"
              fill="none"
              stroke={secondary}
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <polygon
              points="44,-1 48,4.5 44,9.5 40,4.5"
              fill={`url(#${jewelId})`}
              stroke={secondary}
              strokeWidth="0.9"
            />
            <circle cx="21" cy="9" r="2" fill={secondary} />
            <circle cx="67" cy="9" r="2" fill={secondary} />
          </g>
        ) : style === 'diamond_crystal' ? (
          <g>
            {/* Luminous Prismatic Diamond Cut Crown */}
            <path
              d="M 18 22 L 29 11 L 44 1 L 59 11 L 70 22 L 44 19.5 Z"
              fill={`url(#${jewelId})`}
              stroke="#FFFFFF"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M 29 11 L 44 19.5 L 59 11" fill="none" stroke="#E0F2FE" strokeWidth="1" />
            <line x1="44" y1="1.5" x2="44" y2="19.5" stroke="#FFFFFF" strokeWidth="1" />
            <polygon
              points="16,13 17.5,16 20.5,17.5 17.5,19 16,22 14.5,19 11.5,17.5 14.5,16"
              fill="#FFFFFF"
              className="tevok-frame-sparkle"
            />
            <polygon
              points="72,13 73.5,16 76.5,17.5 73.5,19 72,22 70.5,19 67.5,17.5 70.5,16"
              fill="#FFFFFF"
              className="tevok-frame-sparkle"
            />
          </g>
        ) : style === 'platinum_chevron' ? (
          <g>
            {/* Architectural Stepped Titanium Chevron Crest */}
            <path
              d="M 16 22 L 28 11 L 44 6 L 60 11 L 72 22 L 60 19 L 44 12.5 L 28 19 Z"
              fill={`url(#${metalId})`}
              stroke="#334155"
              strokeWidth="1"
              strokeLinejoin="miter"
            />
            <polygon
              points="44,8.5 50.5,15 44,21 37.5,15"
              fill={innerTrack}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
            <circle cx="44" cy="14.8" r="1.8" fill="#FFFFFF" />
          </g>
        ) : style === 'sovereign_halo' ? (
          <g>
            <path
              d="M 22 23 C 28 14 36 11 44 5 C 52 11 60 14 66 23 Q 44 19 22 23 Z"
              fill={`url(#${metalId})`}
              stroke={innerTrack}
              strokeWidth="1"
            />
            <polygon points="44,2 49,9.5 44,16 39,9.5" fill={`url(#${jewelId})`} stroke={secondary} strokeWidth="0.9" />
          </g>
        ) : style === 'community_sigil' ? (
          <g>
            <path
              d="M 33 7 L 55 7 L 55 15 C 55 21 44 25 44 25 C 44 25 33 21 33 15 Z"
              fill={`url(#${metalId})`}
              stroke={secondary}
              strokeWidth="1.2"
            />
            <polygon points="44,10.5 47.5,15.5 44,19.8 40.5,15.5" fill={innerTrack} />
          </g>
        ) : style === 'achievement_seal' ? (
          <g>
            <circle cx="44" cy="16" r="8.5" fill={`url(#${metalId})`} stroke={secondary} strokeWidth="1.2" />
            <polygon
              points="44,9.8 46.2,13.8 50.2,16 46.2,18.2 44,22.2 41.8,18.2 37.8,16 41.8,13.8"
              fill={innerTrack}
            />
          </g>
        ) : level >= 3 ? (
          <g>
            <polygon
              points="44,7 52,15.5 44,24 36,15.5"
              fill={`url(#${metalId})`}
              stroke={secondary}
              strokeWidth="1.1"
            />
            <circle cx="44" cy="15.5" r="2.2" fill={secondary} />
          </g>
        ) : level >= 2 ? (
          <g>
            <path
              d="M 34 15 L 54 15 L 50 22 L 38 22 Z"
              fill={`url(#${metalId})`}
              stroke={secondary}
              strokeWidth="0.9"
            />
          </g>
        ) : (
          <g>
            {/* Clean minimalist clasp for Comum level 1 */}
            <circle cx="44" cy="18" r="2.6" fill={primary} stroke={secondary} strokeWidth="0.8" />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * Full-card Ornamental Frame wrapper (Tevok v0.6.5).
 *
 * Wraps the **entire** profile card harmoniously across Home, Profile, Frame Studio preview,
 * and Leaderboard Profile Modal. Reserves clean outer margin scaled to the active ornament
 * so crowns, flourishes, and bottom badges never clip or overlap adjacent controls on
 * small Android viewports (320px/360px/390px) through desktop (1440px).
 */
export const ProfileFrameCard: React.FC<ProfileFrameCardProps> = ({
  frameId = null,
  frame: explicitFrame = null,
  rankingPosition = null,
  showRankingBadge = false,
  showDonorHallmark = true,
  radius = '2xl',
  className = '',
  innerClassName = '',
  'data-testid': dataTestId,
  children,
}) => {
  const rawUid = useId();
  const safeUid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const metalId = `pfc-metal-${safeUid}`;
  const jewelId = `pfc-jewel-${safeUid}`;

  const activeFrame = explicitFrame ?? getProfileFrameById(frameId);
  const rankingBadge = showRankingBadge ? formatRankingPositionBadge(rankingPosition) : null;

  if (!activeFrame) {
    return (
      <div data-testid={dataTestId} className={`relative ${className}`}>
        <div className={innerClassName}>{children}</div>
      </div>
    );
  }

  const { primary, secondary, accent, glow, innerTrack } = activeFrame.palette;
  const style = activeFrame.ornamentStyle;
  const level = activeFrame.ornamentLevel;
  const radii = RADIUS_MAP[radius];
  const isDonor = style === 'donor_sanctuary';
  const donorLevel = isDonor ? (activeFrame.donorLevel ?? 1) : null;
  const isPrestige = isPrestigeStyledFrame(activeFrame);
  const donorBorder = donorLevel ? getDonorCardBorderSpec(donorLevel, activeFrame) : null;
  const prestigeBorder = !donorBorder && isPrestige ? getPrestigeCardBorderSpec(activeFrame) : null;
  const resolvedBorder = donorBorder ?? prestigeBorder;

  const hasTallCrown = resolvedBorder
    ? resolvedBorder.hasTallCrest
    : style === 'celestial_crown' ||
      style === 'diamond_crystal' ||
      style === 'sovereign_halo' ||
      level >= 5;
  const showHallmarkPill =
    (isDonor && showDonorHallmark) ||
    (!isDonor && Boolean(activeFrame.hallmarkLabel));
  const showBottomBar = Boolean(rankingBadge || showHallmarkPill);

  // Progressive metallic rim thickness scaled by donor level (I..X), prestige spec, or ornamentLevel (1..6)
  const rimPadding = resolvedBorder
    ? resolvedBorder.rimPadding
    : level >= 6
      ? 'p-[3.5px] sm:p-[4px]'
      : level >= 4
        ? 'p-[3px]'
        : level >= 2
          ? 'p-[2.5px]'
          : 'p-[2px]';

  // Reserved outer margin so apex crest, side clasps, and bottom hallmark never clip
  const outerSafePad = `${
    (donorLevel && donorLevel >= 10) || (isPrestige && level >= 6)
      ? 'pt-6 sm:pt-7'
      : (donorLevel && donorLevel >= 8) || hasTallCrown
        ? 'pt-5 sm:pt-6'
        : 'pt-2.5 sm:pt-3'
  } ${
    (donorLevel && donorLevel >= 7) || level >= 4 ? 'px-1.5 sm:px-2' : 'px-0.5'
  } ${showBottomBar ? 'pb-3.5' : 'pb-1'}`;

  const shimmerClass = resolvedBorder
    ? resolvedBorder.shimmerClass
    : style === 'diamond_crystal' || style === 'celestial_crown' || level >= 6
      ? 'tevok-frame-shimmer'
      : '';

  const outerBorderGradient = resolvedBorder
    ? resolvedBorder.borderGradient
    : style === 'diamond_crystal'
      ? `linear-gradient(125deg, #FFFFFF 0%, #7DD3FC 22%, #E0F2FE 48%, #38BDF8 72%, #FFFFFF 100%)`
      : style === 'platinum_chevron'
        ? `linear-gradient(135deg, #F8FAFC 0%, #94A3B8 28%, #E2E8F0 52%, #475569 78%, #CBD5E1 100%)`
        : `linear-gradient(135deg, ${secondary} 0%, ${primary} 36%, ${accent} 70%, ${secondary} 100%)`;

  return (
    <div
      data-testid={dataTestId}
      data-card-frame-id={activeFrame.id}
      data-card-frame-style={style}
      data-card-frame-level={level}
      data-donor-level={donorLevel ?? undefined}
      className={`relative w-full min-w-0 ${outerSafePad} ${className}`}
    >
      {/* Shared SVG gradient defs for corner flourishes & apex crest (hidden 0x0) */}
      <svg aria-hidden="true" width="0" height="0" className="absolute overflow-hidden pointer-events-none">
        <defs>
          <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={secondary} />
            <stop offset="38%" stopColor={primary} />
            <stop offset="72%" stopColor={accent} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
          <radialGradient id={jewelId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor={secondary} />
            <stop offset="100%" stopColor={accent} />
          </radialGradient>
        </defs>
      </svg>

      {/* Main metallic beveled frame shell wrapping the ENTIRE card */}
      <div
        className={`relative w-full min-w-0 ${radii.outer} ${rimPadding} ${shimmerClass}`}
        style={{
          backgroundImage: outerBorderGradient,
          boxShadow: resolvedBorder
            ? resolvedBorder.boxShadow
            : level >= 5
              ? `0 0 22px -4px ${glow}, 0 8px 24px -10px rgba(0,0,0,0.45)`
              : level >= 3
                ? `0 0 14px -4px ${glow}, 0 6px 18px -10px rgba(0,0,0,0.38)`
                : `0 0 8px -3px ${glow}`,
        }}
      >
        {/* Subtle outer prestige meridian halo (levels V..X for donors, prestige specs, >= 5 for others) */}
        {resolvedBorder && resolvedBorder.outerHaloClass ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-[5px] ${radii.outer} ${resolvedBorder.outerHaloClass}`}
            style={resolvedBorder.outerHaloStyle}
          />
        ) : !resolvedBorder && level >= 5 ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-[5px] ${radii.outer} border border-dashed`}
            style={{
              borderColor: style === 'diamond_crystal' ? 'rgba(186,230,253,0.55)' : `${primary}66`,
            }}
          />
        ) : null}

        {/* Inner recessed dark gutter separating metallic bezel from card surface */}
        <div
          className={`relative w-full min-w-0 ${radii.middle} ${
            resolvedBorder?.hasDoubleRail ? 'p-[2px]' : 'p-[1.5px]'
          }`}
          style={{
            backgroundColor: innerTrack,
            boxShadow: resolvedBorder?.hasInnerBeadTrack
              ? `inset 0 0 0 1px ${resolvedBorder.innerBeadColor}`
              : `inset 0 0 0 1px ${resolvedBorder?.doubleRailColor ?? `${secondary}${level >= 4 ? '66' : '38'}`}`,
          }}
        >
          {/* Optional secondary engraved hairline rail for prestige & donor tiers */}
          <div
            className={`relative w-full min-w-0 ${radii.inner} ${
              resolvedBorder?.hasInnerBeadTrack ? 'ring-1 ring-inset' : ''
            } ${innerClassName}`}
            style={
              resolvedBorder?.hasInnerBeadTrack
                ? { ['--tw-ring-color' as string]: resolvedBorder.doubleRailColor }
                : undefined
            }
          >
            {children}
          </div>
        </div>

        {/* Fixed-aspect corner ornaments (never distorted across widths) */}
        <CornerFlourish corner="tl" frame={activeFrame} metalId={metalId} />
        <CornerFlourish corner="tr" frame={activeFrame} metalId={metalId} />
        <CornerFlourish corner="bl" frame={activeFrame} metalId={metalId} />
        <CornerFlourish corner="br" frame={activeFrame} metalId={metalId} />

        {/* Left & right midpoint flank ornaments (bespoke for Donor III..X, Prestige >= 4, clasps for >= 3) */}
        {donorLevel ? (
          <DonorSideFlankOrnament level={donorLevel} frame={activeFrame} metalId={metalId} />
        ) : isPrestige && level >= 4 ? (
          <PrestigeSideFlankOrnament frame={activeFrame} metalId={metalId} />
        ) : (
          level >= 3 && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-[4px] top-1/2 -translate-y-1/2 z-20 w-2 h-2 rotate-45 border"
                style={{
                  background: style === 'diamond_crystal' ? '#E0F2FE' : secondary,
                  borderColor: style === 'platinum_chevron' ? '#334155' : innerTrack,
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-[4px] top-1/2 -translate-y-1/2 z-20 w-2 h-2 rotate-45 border"
                style={{
                  background: style === 'diamond_crystal' ? '#E0F2FE' : secondary,
                  borderColor: style === 'platinum_chevron' ? '#334155' : innerTrack,
                }}
              />
            </>
          )
        )}

        {/* Centered sculpted apex crest */}
        <ApexCrest frame={activeFrame} metalId={metalId} jewelId={jewelId} />

        {/* Bottom rim badges (optional ranking position & hallmark ribbon) */}
        {showBottomBar && (
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-[11px] z-20 flex items-center gap-1.5 whitespace-nowrap">
            {showHallmarkPill && (
              <span
                data-testid={isDonor ? 'donor-frame-hallmark' : 'prestige-frame-hallmark'}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-[2px] text-[9px] sm:text-[10px] font-semibold uppercase ${
                  resolvedBorder?.hallmarkClass ?? 'tracking-[0.14em]'
                }`}
                style={{
                  background:
                    resolvedBorder?.hallmarkBg ??
                    'linear-gradient(90deg, #2D1A18 0%, #4A281E 50%, #2D1A18 100%)',
                  borderColor: resolvedBorder?.hallmarkBorder ?? '#FFF4D8',
                  color: resolvedBorder?.hallmarkText ?? '#FFF4D8',
                  boxShadow: `0 2px 10px ${glow}`,
                }}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rotate-45"
                  style={{ backgroundColor: primary }}
                  aria-hidden="true"
                />
                {activeFrame.hallmarkLabel ?? 'Doador do Tevok'}
              </span>
            )}
            {rankingBadge && (
              <span
                data-testid="card-frame-ranking-badge"
                className="inline-flex items-center justify-center rounded-full border px-2 py-[2px] text-[10px] font-mono font-bold leading-none tabular-nums shadow-sm"
                style={{
                  background: rankingBadge.bgMid
                    ? `linear-gradient(135deg, ${rankingBadge.bg} 0%, ${rankingBadge.bgMid} 50%, ${rankingBadge.bgEnd} 100%)`
                    : `linear-gradient(135deg, ${rankingBadge.bg} 0%, ${rankingBadge.bgEnd} 100%)`,
                  borderColor: rankingBadge.border,
                  color: rankingBadge.text,
                  boxShadow: rankingBadge.glow ? `0 2px 10px ${rankingBadge.glow}` : undefined,
                }}
                title={`Posição atual no Ranking Global: ${rankingBadge.label}`}
              >
                {rankingBadge.label}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

ProfileFrameCard.displayName = 'ProfileFrameCard';
