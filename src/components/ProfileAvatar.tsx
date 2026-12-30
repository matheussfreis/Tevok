import React, { useEffect, useId, useState } from 'react';
import { Shield, User } from 'lucide-react';
import { getProfileInitials, isSafeProfilePhotoUrl } from '../utils/profilePhoto';
import {
  formatRankingPositionBadge,
  getProfileFrameById,
  type ProfileFrameDefinition,
} from '../utils/profileFrames';

export type ProfileAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface ProfileAvatarProps {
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
    outerPad: 'p-[2px]',
    text: 'text-[10px]',
    icon: 'w-3.5 h-3.5',
    badge: 'text-[8px] px-1 py-[1px] -bottom-1',
  },
  sm: {
    box: 'w-9 h-9',
    outerPad: 'p-[2.5px]',
    text: 'text-xs',
    icon: 'w-4 h-4',
    badge: 'text-[9px] px-1.5 py-[1px] -bottom-1.5',
  },
  md: {
    box: 'w-11 h-11',
    outerPad: 'p-[3px]',
    text: 'text-sm',
    icon: 'w-5 h-5',
    badge: 'text-[9px] px-1.5 py-[1px] -bottom-1.5',
  },
  lg: {
    box: 'w-14 h-14',
    outerPad: 'p-[4px]',
    text: 'text-base',
    icon: 'w-6 h-6',
    badge: 'text-[10px] px-1.5 py-[1px] -bottom-1.5',
  },
  xl: {
    box: 'w-16 h-16 sm:w-[72px] sm:h-[72px]',
    outerPad: 'p-[5px]',
    text: 'text-lg',
    icon: 'w-7 h-7',
    badge: 'text-[10px] px-2 py-0.5 -bottom-2',
  },
  '2xl': {
    box: 'w-24 h-24',
    outerPad: 'p-[6px]',
    text: 'text-2xl',
    icon: 'w-9 h-9',
    badge: 'text-[11px] px-2 py-0.5 -bottom-2',
  },
};

const RANKING_BADGE_TONE: Record<'rank1' | 'top3' | 'top10' | 'top50' | 'top100', string> = {
  rank1: 'bg-gradient-to-r from-[#C89E3C] via-[#F2D078] to-[#C89E3C] text-[#0B1628] border-[#FFF3C4]/80',
  top3: 'bg-[#172642] text-[#F5DC8E] border-[#DFB858]/80',
  top10: 'bg-[#0F2140] text-sky-100 border-sky-400/75',
  top50: 'bg-[#0E2427] text-emerald-200 border-emerald-400/70',
  top100: 'bg-[#131F35] text-slate-200 border-slate-400/60',
};

const OrnamentalFrameSvg: React.FC<{
  frame: ProfileFrameDefinition;
  shape: 'circle' | 'rounded';
  compact: boolean;
}> = ({ frame, shape, compact }) => {
  const gradId = useId();
  const { primary, secondary, accent } = frame.palette;
  const level = frame.ornamentLevel;
  const isCircle = shape === 'circle';
  const showDetailOrnaments = !compact;

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="50%" stopColor={primary} />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      {isCircle ? (
        <>
          {/* Outer primary metallic bezel */}
          <circle
            cx="50"
            cy="50"
            r="47.2"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={level >= 5 ? 3.8 : level >= 3 ? 3.2 : 2.6}
          />
          {/* Refined inner hairline track */}
          <circle
            cx="50"
            cy="50"
            r="43.5"
            fill="none"
            stroke={secondary}
            strokeOpacity={level >= 4 ? 0.55 : 0.35}
            strokeWidth={0.9}
          />
          {/* Progressive geometric perimeter accents (never intruding over center photo) */}
          {showDetailOrnaments && level >= 2 && (
            <>
              <circle cx="50" cy="2.6" r={level >= 5 ? 2.3 : 1.7} fill={secondary} />
              <circle cx="2.6" cy="50" r="1.4" fill={primary} />
              <circle cx="97.4" cy="50" r="1.4" fill={primary} />
            </>
          )}
          {showDetailOrnaments && level >= 3 && (
            <>
              {/* Subtle diamond cardinal ticks */}
              <polygon points="50,0 53,3.8 50,6.5 47,3.8" fill={secondary} stroke={accent} strokeWidth="0.6" />
              <circle cx="16.5" cy="16.5" r="1.2" fill={secondary} fillOpacity="0.85" />
              <circle cx="83.5" cy="16.5" r="1.2" fill={secondary} fillOpacity="0.85" />
              <circle cx="16.5" cy="83.5" r="1.2" fill={secondary} fillOpacity="0.7" />
              <circle cx="83.5" cy="83.5" r="1.2" fill={secondary} fillOpacity="0.7" />
            </>
          )}
          {showDetailOrnaments && level >= 4 && (
            /* Filigree outer arc accents on left & right */
            <>
              <path
                d="M 10 27 A 46 46 0 0 0 10 73"
                fill="none"
                stroke={secondary}
                strokeOpacity="0.6"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <path
                d="M 90 27 A 46 46 0 0 1 90 73"
                fill="none"
                stroke={secondary}
                strokeOpacity="0.6"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </>
          )}
          {showDetailOrnaments && level >= 5 && (
            /* Subtle laurel / crown apex crest strictly above top rim */
            <path
              d="M 40 3.2 L 45.5 -2.2 L 50 1.2 L 54.5 -2.2 L 60 3.2"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {showDetailOrnaments && level >= 6 && (
            /* Sovereign apex diamond star for Mestre I & #1 Global */
            <>
              <polygon
                points="50,-5.5 52.8,-1.5 50,2.2 47.2,-1.5"
                fill={secondary}
                stroke={accent}
                strokeWidth="0.7"
              />
              <circle
                cx="50"
                cy="50"
                r="49.3"
                fill="none"
                stroke={primary}
                strokeOpacity="0.4"
                strokeWidth="0.9"
                strokeDasharray="6 4"
              />
            </>
          )}
        </>
      ) : (
        <>
          <rect
            x="2.2"
            y="2.2"
            width="95.6"
            height="95.6"
            rx="21"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={level >= 5 ? 3.8 : level >= 3 ? 3.2 : 2.6}
          />
          <rect
            x="5.8"
            y="5.8"
            width="88.4"
            height="88.4"
            rx="17.5"
            fill="none"
            stroke={secondary}
            strokeOpacity={level >= 4 ? 0.55 : 0.35}
            strokeWidth={0.9}
          />
          {showDetailOrnaments && level >= 3 && (
            <polygon points="50,0 53,3.8 50,6.6 47,3.8" fill={secondary} stroke={accent} strokeWidth="0.6" />
          )}
          {showDetailOrnaments && level >= 5 && (
            <path
              d="M 41 2.4 L 45.8 -2 L 50 1 L 54.2 -2 L 59 2.4"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </>
      )}
    </svg>
  );
};

/**
 * Centralized Tevok Profile Avatar component (v0.6.3).
 *
 * Renders:
 * 1. Validated real profile photo (Google Account photo or cropped/compressed upload)
 * 2. Dignified anonymous shield representation (for anonymous ranking participants)
 * 3. Clean neutral Navy & Gold monogram/silhouette default when no photo is set
 * 4. Optional ornamental cosmetic frame (`frameId`) with progressive SVG geometry
 * 5. Optional discreet proportional ranking position badge (`#1`..`#100`) without obscuring faces
 */
export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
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
  const innerRadiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-[13px]';
  const ringClass =
    !activeFrame && ring
      ? anonymous
        ? 'ring-1 ring-slate-400/35 dark:ring-slate-500/35'
        : 'ring-1 ring-gold-400/45 dark:ring-gold-400/35'
      : '';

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
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeCfg.box} ${
        activeFrame ? sizeCfg.outerPad : ''
      } ${radiusClass} ${ringClass} ${className}`}
      style={
        activeFrame
          ? {
              boxShadow: `0 0 14px -2px ${activeFrame.palette.glow}`,
            }
          : undefined
      }
      title={activeFrame ? activeFrame.name : undefined}
    >
      {renderCoreAvatar(activeFrame ? innerRadiusClass : radiusClass)}
      {activeFrame && (
        <OrnamentalFrameSvg
          frame={activeFrame}
          shape={shape}
          compact={size === 'xs' || size === 'sm'}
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
};
