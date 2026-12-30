import React from 'react';
import type { DonorAchievementIconKey, DonorLevelNumber } from '../config/donorTiers';
import type { ProfileFrameDefinition } from '../utils/profileFrames';

export interface DonorCardBorderSpec {
  readonly rimPadding: string;
  readonly borderGradient: string;
  readonly outerHaloClass: string;
  readonly outerHaloStyle?: React.CSSProperties;
  readonly hasInnerBeadTrack: boolean;
  readonly innerBeadColor: string;
  readonly hasDoubleRail: boolean;
  readonly doubleRailColor: string;
  readonly hasTallCrest: boolean;
  readonly shimmerClass: string;
  readonly boxShadow: string;
  readonly hallmarkClass: string;
  readonly hallmarkBg: string;
  readonly hallmarkBorder: string;
  readonly hallmarkText: string;
}

export function getDonorCardBorderSpec(
  level: DonorLevelNumber,
  frame: ProfileFrameDefinition,
): DonorCardBorderSpec {
  const { primary, secondary, accent, glow } = frame.palette;

  switch (level) {
    case 1:
      return {
        rimPadding: 'p-[2px]',
        borderGradient: `linear-gradient(135deg, ${secondary} 0%, ${primary} 48%, ${accent} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: false,
        innerBeadColor: secondary,
        hasDoubleRail: false,
        doubleRailColor: primary,
        hasTallCrest: false,
        shimmerClass: '',
        boxShadow: `0 0 10px -3px ${glow}, 0 4px 12px -8px rgba(0,0,0,0.35)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #241C16 0%, #3A2C20 50%, #241C16 100%)',
        hallmarkBorder: '#F0DEC0',
        hallmarkText: '#F8ECD0',
      };
    case 2:
      return {
        rimPadding: 'p-[2.5px]',
        borderGradient: `linear-gradient(135deg, ${secondary} 0%, ${primary} 38%, ${accent} 74%, ${secondary} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: false,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${secondary}66`,
        hasTallCrest: false,
        shimmerClass: '',
        boxShadow: `0 0 12px -3px ${glow}, 0 5px 15px -9px rgba(0,0,0,0.4)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #2B1E16 0%, #483020 50%, #2B1E16 100%)',
        hallmarkBorder: '#F5E1BE',
        hallmarkText: '#F9E8C8',
      };
    case 3:
      return {
        rimPadding: 'p-[3px]',
        borderGradient: `linear-gradient(125deg, ${secondary} 0%, ${primary} 32%, ${accent} 68%, ${primary} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: false,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${secondary}88`,
        hasTallCrest: false,
        shimmerClass: '',
        boxShadow: `0 0 15px -3px ${glow}, 0 6px 18px -9px rgba(0,0,0,0.45)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #321C16 0%, #542D21 50%, #321C16 100%)',
        hallmarkBorder: '#FCE8D0',
        hallmarkText: '#FCEAD5',
      };
    case 4:
      return {
        rimPadding: 'p-[3px] sm:p-[3.5px]',
        borderGradient: `linear-gradient(125deg, ${secondary} 0%, ${primary} 28%, ${accent} 58%, ${primary} 82%, ${secondary} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: true,
        innerBeadColor: `${secondary}88`,
        hasDoubleRail: true,
        doubleRailColor: `${secondary}55`,
        hasTallCrest: true,
        shimmerClass: '',
        boxShadow: `0 0 18px -3px ${glow}, 0 7px 20px -9px rgba(0,0,0,0.48)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #361E19 0%, #5C3225 50%, #361E19 100%)',
        hallmarkBorder: '#FFF0CE',
        hallmarkText: '#FFF1D4',
      };
    case 5:
      return {
        rimPadding: 'p-[3.5px]',
        borderGradient: `linear-gradient(120deg, ${secondary} 0%, ${primary} 26%, ${accent} 54%, ${primary} 78%, ${secondary} 100%)`,
        outerHaloClass: 'border border-solid',
        outerHaloStyle: { borderColor: `${primary}4A` },
        hasInnerBeadTrack: true,
        innerBeadColor: `${secondary}9E`,
        hasDoubleRail: true,
        doubleRailColor: `${accent}88`,
        hasTallCrest: true,
        shimmerClass: '',
        boxShadow: `0 0 20px -3px ${glow}, 0 8px 22px -8px rgba(0,0,0,0.5)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #3A1B20 0%, #632C31 50%, #3A1B20 100%)',
        hallmarkBorder: '#FFF4DC',
        hallmarkText: '#FFF5E2',
      };
    case 6:
      return {
        rimPadding: 'p-[3.5px] sm:p-[4px]',
        borderGradient: `linear-gradient(125deg, #FFF6DE 0%, ${primary} 26%, ${accent} 52%, #F6D88C 78%, #FFF6DE 100%)`,
        outerHaloClass: 'border border-dashed',
        outerHaloStyle: { borderColor: `${primary}6E` },
        hasInnerBeadTrack: true,
        innerBeadColor: `${secondary}B8`,
        hasDoubleRail: true,
        doubleRailColor: `${secondary}77`,
        hasTallCrest: true,
        shimmerClass: 'tevok-frame-shimmer',
        boxShadow: `0 0 22px -3px ${glow}, 0 9px 24px -8px rgba(0,0,0,0.52)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #351D17 0%, #5B3120 50%, #351D17 100%)',
        hallmarkBorder: '#FFF4D8',
        hallmarkText: '#FFF4D8',
      };
    case 7:
      return {
        rimPadding: 'p-[4px]',
        borderGradient: `linear-gradient(125deg, #FFF8E4 0%, ${primary} 22%, ${accent} 50%, #F5D57C 76%, #FFF8E4 100%)`,
        outerHaloClass: 'border border-dashed',
        outerHaloStyle: { borderColor: `${primary}80` },
        hasInnerBeadTrack: true,
        innerBeadColor: '#FFF8E4',
        hasDoubleRail: true,
        doubleRailColor: `${accent}AA`,
        hasTallCrest: true,
        shimmerClass: 'tevok-frame-shimmer',
        boxShadow: `0 0 25px -3px ${glow}, 0 10px 26px -8px rgba(0,0,0,0.56)`,
        hallmarkClass: 'tracking-[0.15em]',
        hallmarkBg: 'linear-gradient(90deg, #39151C 0%, #68252C 50%, #39151C 100%)',
        hallmarkBorder: '#FFF8E4',
        hallmarkText: '#FFF8E6',
      };
    case 8:
      return {
        rimPadding: 'p-[4px] sm:p-[4.5px]',
        borderGradient: `linear-gradient(120deg, #FFF9E8 0%, ${primary} 24%, ${accent} 48%, ${primary} 74%, #FFF9E8 100%)`,
        outerHaloClass: 'border border-double border-2 tevok-frame-glow-pulse',
        outerHaloStyle: { borderColor: `${primary}88` },
        hasInnerBeadTrack: true,
        innerBeadColor: '#FFF9E8',
        hasDoubleRail: true,
        doubleRailColor: `${accent}C8`,
        hasTallCrest: true,
        shimmerClass: 'tevok-frame-shimmer',
        boxShadow: `0 0 28px -2px ${glow}, 0 11px 28px -8px rgba(0,0,0,0.6)`,
        hallmarkClass: 'tracking-[0.15em]',
        hallmarkBg: 'linear-gradient(90deg, #320F1C 0%, #5F1B2E 50%, #320F1C 100%)',
        hallmarkBorder: '#FFF9E8',
        hallmarkText: '#FFF9E8',
      };
    case 9:
      return {
        rimPadding: 'p-[4.5px]',
        borderGradient: `linear-gradient(120deg, #FFFFFF 0%, ${primary} 22%, ${accent} 46%, #FCE69A 72%, #FFFFFF 100%)`,
        outerHaloClass: 'border border-dashed border-[1.5px] tevok-frame-glow-pulse',
        outerHaloStyle: { borderColor: `${primary}A8` },
        hasInnerBeadTrack: true,
        innerBeadColor: '#FFFFFF',
        hasDoubleRail: true,
        doubleRailColor: `${accent}D0`,
        hasTallCrest: true,
        shimmerClass: 'tevok-frame-shimmer',
        boxShadow: `0 0 32px -2px ${glow}, 0 12px 32px -8px rgba(0,0,0,0.65)`,
        hallmarkClass: 'tracking-[0.16em]',
        hallmarkBg: 'linear-gradient(90deg, #2C101B 0%, #612331 50%, #2C101B 100%)',
        hallmarkBorder: '#FFFDF5',
        hallmarkText: '#FFFDF4',
      };
    case 10:
    default:
      return {
        rimPadding: 'p-[4.5px] sm:p-[5px]',
        borderGradient:
          'linear-gradient(115deg, #FFFFFF 0%, #FBE08C 18%, #D4574A 38%, #FFF7D6 56%, #F7D774 78%, #FFFFFF 100%)',
        outerHaloClass: 'border-[1.5px] border-dashed tevok-frame-glow-pulse',
        outerHaloStyle: {
          borderColor: 'rgba(255,246,204,0.88)',
          boxShadow: '0 0 18px -2px rgba(247,215,116,0.55)',
        },
        hasInnerBeadTrack: true,
        innerBeadColor: '#FFFFFF',
        hasDoubleRail: true,
        doubleRailColor: '#FDE7A2',
        hasTallCrest: true,
        shimmerClass: 'tevok-frame-shimmer',
        boxShadow:
          '0 0 38px -2px rgba(247,215,116,0.68), 0 0 14px -2px rgba(212,87,74,0.45), 0 14px 36px -8px rgba(0,0,0,0.72)',
        hallmarkClass: 'tracking-[0.16em]',
        hallmarkBg: 'linear-gradient(90deg, #1E0D1B 0%, #5B281B 48%, #3B1221 100%)',
        hallmarkBorder: '#FFFFFF',
        hallmarkText: '#FFFDF2',
      };
  }
}

/**
 * 10 genuinely distinct structural corner ornaments (`Doador I` .. `Doador X`).
 * Never stretches across card widths because every SVG uses fixed square dimensions.
 */
export const DonorCardCornerSvg: React.FC<{
  level: DonorLevelNumber;
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ level, frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;

  if (level === 1) {
    // I — Semente do Santuário: slender champagne arc, single delicate olive bud pair, small pearl
    return (
      <g>
        <path
          d="M 2.5 18 C 2.5 9 4.5 4.5 18 2.5"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <ellipse cx="12" cy="4.2" rx="2.6" ry="1.15" transform="rotate(-14 12 4.2)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4.2" cy="12" rx="1.15" ry="2.6" transform="rotate(14 4.2 12)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <circle cx="5.2" cy="5.2" r="2.1" fill={secondary} stroke={accent} strokeWidth="0.7" />
      </g>
    );
  }

  if (level === 2) {
    // II — Filigrana de Oliveira: braided double hairline, S-scroll curls, paired olive leaves
    return (
      <g>
        <path
          d="M 2 22 C 2 10 5 4 22 2"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 5.8 18 C 6.4 11 9 7.8 18 5.8"
          fill="none"
          stroke={secondary}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path d="M 8 8 C 11 5.5 13 8.5 10.5 10.5" fill="none" stroke={primary} strokeWidth="1" strokeLinecap="round" />
        <ellipse cx="15" cy="4" rx="2.9" ry="1.3" transform="rotate(-12 15 4)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4" cy="15" rx="1.3" ry="2.9" transform="rotate(12 4 15)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon points="5.5,2.5 8.5,5.5 5.5,8.5 2.5,5.5" fill={secondary} stroke={accent} strokeWidth="0.7" />
      </g>
    );
  }

  if (level === 3) {
    // III — Medalhão da Candeia: stepped terracotta-gold architectural bracket + warm cabochon
    return (
      <g>
        <path
          d="M 1.8 24 L 1.8 8 L 8 1.8 L 24 1.8 L 24 5 L 9.5 5 L 5 9.5 L 5 24 Z"
          fill={`url(#${metalId})`}
          stroke={innerTrack}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        <path d="M 7.5 16.5 L 7.5 10.5 L 10.5 7.5 L 16.5 7.5" fill="none" stroke={secondary} strokeWidth="1" />
        <circle cx="6.2" cy="6.2" r="3" fill={accent} stroke="#FFFDF5" strokeWidth="0.9" />
        <circle cx="5.4" cy="5.4" r="0.9" fill="#FFFDF5" />
      </g>
    );
  }

  if (level === 4) {
    // IV — Arco do Santuário: riveted sanctuary corner shield + flanking olive leaves
    return (
      <g>
        <path
          d="M 1.5 25 L 1.5 7.5 L 7.5 1.5 L 25 1.5 L 20 6 L 9.5 6 L 6 9.5 L 6 20 Z"
          fill={`url(#${metalId})`}
          stroke={innerTrack}
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <polygon points="6.5,1.5 11.5,6.5 6.5,11.5 1.5,6.5" fill={innerTrack} stroke={secondary} strokeWidth="0.9" />
        <circle cx="6.5" cy="6.5" r="2.2" fill={accent} stroke="#FFFDF5" strokeWidth="0.7" />
        <circle cx="16.5" cy="3.8" r="1.3" fill={secondary} />
        <circle cx="3.8" cy="16.5" r="1.3" fill={secondary} />
      </g>
    );
  }

  if (level === 5) {
    // V — Cálice de Ouro Rosé: layered champagne + rosé laurel sprays with amber-ruby cabochon
    return (
      <g>
        <path
          d="M 2 27 C 2 12 4.5 4.5 27 2"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <path
          d="M 6 22 C 6.5 12 10 8 22 6"
          fill="none"
          stroke={secondary}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="14" cy="4.2" rx="3.4" ry="1.5" transform="rotate(-14 14 4.2)" fill={primary} stroke={innerTrack} strokeWidth="0.45" />
        <ellipse cx="21" cy="3.4" rx="2.7" ry="1.2" transform="rotate(-8 21 3.4)" fill={secondary} stroke={innerTrack} strokeWidth="0.35" />
        <ellipse cx="4.2" cy="14" rx="1.5" ry="3.4" transform="rotate(14 4.2 14)" fill={primary} stroke={innerTrack} strokeWidth="0.45" />
        <ellipse cx="3.4" cy="21" rx="1.2" ry="2.7" transform="rotate(8 3.4 21)" fill={secondary} stroke={innerTrack} strokeWidth="0.35" />
        <circle cx="6.8" cy="6.8" r="3.6" fill={accent} stroke="#FFFDF5" strokeWidth="1" />
        <polygon points="6.8,4.6 8.6,6.8 6.8,9 5,6.8" fill="#FFFDF5" fillOpacity="0.88" />
      </g>
    );
  }

  if (level === 6) {
    // VI — Ateliê Luminoso: scalloped filigree corner medallion + illuminated pearls
    return (
      <g>
        <path
          d="M 1.8 28 C 1.8 12 4.5 4.5 28 1.8"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d="M 5.5 23 C 6.5 12 10.5 8 23 5.5"
          fill="none"
          stroke={secondary}
          strokeWidth="1.25"
        />
        <path d="M 11 11 C 15 6.5 19.5 10.5 16 14" fill="none" stroke={primary} strokeWidth="1.1" strokeLinecap="round" />
        <ellipse cx="15" cy="4.4" rx="3.6" ry="1.6" transform="rotate(-14 15 4.4)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
        <ellipse cx="4.4" cy="15" rx="1.6" ry="3.6" transform="rotate(14 4.4 15)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
        <circle cx="6.8" cy="6.8" r="4.4" fill={innerTrack} stroke={secondary} strokeWidth="1" />
        <circle cx="6.8" cy="6.8" r="2.7" fill={accent} stroke="#FFFDF5" strokeWidth="0.8" />
        <circle cx="6.0" cy="5.9" r="0.9" fill="#FFFDF5" />
      </g>
    );
  }

  if (level === 7) {
    // VII — Arco Catedral: stepped gothic-sanctuary arch corner + twin olive wreaths + garnet gem
    return (
      <g>
        <path
          d="M 1 29 L 1 9 L 9 1 L 29 1 L 29 5.2 L 10.5 5.2 L 5.2 10.5 L 5.2 29 Z"
          fill={`url(#${metalId})`}
          stroke={innerTrack}
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <path d="M 7.5 23 C 7.5 12 12 7.5 23 7.5" fill="none" stroke={secondary} strokeWidth="1.2" />
        <ellipse cx="16.5" cy="4.2" rx="3.4" ry="1.4" transform="rotate(-10 16.5 4.2)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4.2" cy="16.5" rx="1.4" ry="3.4" transform="rotate(10 4.2 16.5)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon points="7,1 13,7 7,13 1,7" fill={accent} stroke="#FFFDF5" strokeWidth="1.05" />
        <circle cx="7" cy="7" r="1.7" fill="#FFFDF5" />
      </g>
    );
  }

  if (level === 8) {
    // VIII — Auréola do Guardião: sculpted baroque rosette + floating halo arc + burgundy jewel
    return (
      <g>
        <path d="M -2 24 C -2 6 6 -2 24 -2" fill="none" stroke={secondary} strokeWidth="1" strokeDasharray="3 2" strokeOpacity="0.8" />
        <path
          d="M 1.5 30 C 1.5 11 4.5 4.5 30 1.5"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M 6.5 24 C 7 13 12 8.5 24 6.5" fill="none" stroke={secondary} strokeWidth="1.35" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="7.2"
            cy="2.6"
            rx="1.5"
            ry="2.6"
            transform={`rotate(${deg} 7.2 7.2)`}
            fill={`url(#${metalId})`}
            stroke={innerTrack}
            strokeWidth="0.35"
          />
        ))}
        <circle cx="7.2" cy="7.2" r="3.4" fill={accent} stroke="#FFFDF5" strokeWidth="1" />
        <circle cx="6.2" cy="6.2" r="1.0" fill="#FFFDF5" />
        <circle cx="19.5" cy="4.2" r="1.7" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
        <circle cx="4.2" cy="19.5" r="1.7" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
      </g>
    );
  }

  if (level === 9) {
    // IX — Santuário Imperial: ivory-pearl & garnet heraldic corner crown + outer starburst aura
    return (
      <g>
        <path d="M -3 26 C -3 5 5 -3 26 -3" fill="none" stroke={primary} strokeWidth="1.3" strokeOpacity="0.85" />
        <path
          d="M 1 32 L 1 11 C 1 4 4 1 11 1 L 32 1"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 6.5 25 C 7 13.5 11.5 9 25 6.5"
          fill="none"
          stroke={secondary}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <polygon points="7.2,-1.5 9.8,4.6 15.8,7.2 9.8,9.8 7.2,15.8 4.6,9.8 -1.5,7.2 4.6,4.6" fill={secondary} stroke={accent} strokeWidth="0.8" className="tevok-frame-sparkle" />
        <circle cx="7.2" cy="7.2" r="3.1" fill={accent} stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="7.2" cy="7.2" r="1.1" fill="#FFFFFF" />
        <ellipse cx="19.5" cy="4.4" rx="4.2" ry="1.8" transform="rotate(-12 19.5 4.4)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
        <ellipse cx="4.4" cy="19.5" rx="1.8" ry="4.2" transform="rotate(12 4.4 19.5)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
        <circle cx="26.5" cy="3.5" r="1.8" fill="#FFFFFF" stroke={primary} strokeWidth="0.5" />
        <circle cx="3.5" cy="26.5" r="1.8" fill="#FFFFFF" stroke={primary} strokeWidth="0.5" />
      </g>
    );
  }

  // X — Legado TEVOK (Masterpiece): grand multi-layered baroque corner crown + dual arcs + starlight gems
  return (
    <g>
      <path d="M -4 30 C -4 4 4 -4 30 -4" fill="none" stroke="#FFF8DC" strokeWidth="1.2" strokeOpacity="0.85" />
      <path d="M -1 26 C -1 7 7 -1 26 -1" fill="none" stroke={primary} strokeWidth="1.1" strokeDasharray="3 2" strokeOpacity="0.9" />
      <path
        d="M 1 34 L 1 11 C 1 3.8 3.8 1 11 1 L 34 1"
        fill="none"
        stroke={`url(#${metalId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M 6.5 27 C 7 14 12.5 8.5 27 6.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Sculpted baroque corner fan wings */}
      <path
        d="M 13 3.2 C 19 -1.2 26 0.8 30 4.5 C 24 5.8 17 5.5 13 3.2 Z"
        fill={`url(#${metalId})`}
        stroke={innerTrack}
        strokeWidth="0.5"
      />
      <path
        d="M 3.2 13 C -1.2 19 0.8 26 4.5 30 C 5.8 24 5.5 17 3.2 13 Z"
        fill={`url(#${metalId})`}
        stroke={innerTrack}
        strokeWidth="0.5"
      />
      {/* Starburst imperial diamond corner crown */}
      <polygon
        points="7.2,-3 10.6,4 17.5,7.2 10.6,10.6 7.2,17.5 3.8,10.6 -3,7.2 3.8,4"
        fill="#FFFFFF"
        stroke={primary}
        strokeWidth="0.95"
        className="tevok-frame-sparkle"
      />
      <polygon points="7.2,2.2 12.2,7.2 7.2,12.2 2.2,7.2" fill={accent} stroke="#FFFFFF" strokeWidth="0.85" />
      <circle cx="7.2" cy="7.2" r="1.45" fill="#FFFFFF" />
      <circle cx="20" cy="7.2" r="1.9" fill="#FFFFFF" stroke={accent} strokeWidth="0.6" />
      <circle cx="7.2" cy="20" r="1.9" fill="#FFFFFF" stroke={accent} strokeWidth="0.6" />
    </g>
  );
};

/**
 * 10 genuinely distinct progressive apex crests (`Doador I` .. `Doador X`).
 */
export const DonorApexCrestSvg: React.FC<{
  level: DonorLevelNumber;
  frame: ProfileFrameDefinition;
  metalId: string;
  jewelId: string;
}> = ({ level, frame, metalId, jewelId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;

  const sizeClass =
    level >= 10
      ? 'w-[126px] h-[38px] sm:w-[146px] sm:h-[42px]'
      : level >= 9
        ? 'w-[112px] h-[34px] sm:w-[128px] sm:h-[38px]'
        : level >= 7
          ? 'w-[96px] h-[30px] sm:w-[110px] sm:h-[34px]'
          : level >= 5
            ? 'w-[84px] h-[28px] sm:w-[96px] sm:h-[32px]'
            : level >= 3
              ? 'w-[68px] h-[24px] sm:w-[78px] sm:h-[26px]'
              : 'w-[54px] h-[20px] sm:w-[62px] sm:h-[22px]';

  const topOffsetClass =
    level >= 10
      ? '-top-[22px] sm:-top-[25px]'
      : level >= 8
        ? '-top-[19px] sm:-top-[22px]'
        : level >= 5
          ? '-top-[16px] sm:-top-[19px]'
          : '-top-[11px] sm:-top-[13px]';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${topOffsetClass} z-20 flex items-center justify-center`}
    >
      <svg viewBox="0 0 120 36" className={`${sizeClass} overflow-visible`}>
        {level === 1 && (
          <g>
            {/* Delicate sanctuary pearl & twin olive seed leaves */}
            <path d="M 41 24 C 46 19 52 19 56 23 C 51 25 46 25 41 24 Z" fill={primary} stroke={innerTrack} strokeWidth="0.6" />
            <path d="M 79 24 C 74 19 68 19 64 23 C 69 25 74 25 79 24 Z" fill={primary} stroke={innerTrack} strokeWidth="0.6" />
            <circle cx="60" cy="21" r="5.5" fill={`url(#${jewelId})`} stroke={secondary} strokeWidth="1" />
            <circle cx="58.2" cy="19.2" r="1.4" fill="#FFFFFF" fillOpacity="0.9" />
          </g>
        )}

        {level === 2 && (
          <g>
            {/* Braided diamond knot & double olive sprays */}
            <path d="M 32 25 C 40 19 48 18 54 22 C 47 25 39 26 32 25 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.6" />
            <path d="M 88 25 C 80 19 72 18 66 22 C 73 25 81 26 88 25 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.6" />
            <polygon points="60,12 68,20.5 60,28.5 52,20.5" fill={`url(#${metalId})`} stroke={secondary} strokeWidth="1" />
            <circle cx="60" cy="20.5" r="2.6" fill={secondary} />
          </g>
        )}

        {level === 3 && (
          <g>
            {/* Sculpted warm sanctuary heart inside subtle arc */}
            <path d="M 34 25 C 42 18 50 17 55 21 C 48 25 40 26 34 25 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path d="M 86 25 C 78 18 70 17 65 21 C 72 25 80 26 86 25 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path
              d="M 60 28 C 60 28 49.5 22 49.5 16 C 49.5 12.2 52.5 9.8 55.6 9.8 C 57.6 9.8 59.1 10.9 60 12.3 C 60.9 10.9 62.4 9.8 64.4 9.8 C 67.5 9.8 70.5 12.2 70.5 16 C 70.5 22 60 28 60 28 Z"
              fill={`url(#${metalId})`}
              stroke="#FFFDF5"
              strokeWidth="1.15"
            />
            <circle cx="60" cy="17.2" r="2.1" fill={accent} stroke="#FFFDF5" strokeWidth="0.7" />
          </g>
        )}

        {level === 4 && (
          <g>
            {/* Winged sanctuary heart shield */}
            <path d="M 24 26 C 34 15 44 13 53 20 C 44 24 34 26 24 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path d="M 96 26 C 86 15 76 13 67 20 C 76 24 86 26 96 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path d="M 32 23 C 39 17 45 16 51 19" fill="none" stroke={secondary} strokeWidth="0.9" strokeLinecap="round" />
            <path d="M 88 23 C 81 17 75 16 69 19" fill="none" stroke={secondary} strokeWidth="0.9" strokeLinecap="round" />
            <path
              d="M 60 29 C 60 29 48.5 22 48.5 15.2 C 48.5 11.2 51.8 8.6 55.2 8.6 C 57.3 8.6 58.9 9.8 60 11.3 C 61.1 9.8 62.7 8.6 64.8 8.6 C 68.2 8.6 71.5 11.2 71.5 15.2 C 71.5 22 60 29 60 29 Z"
              fill={`url(#${metalId})`}
              stroke="#FFFDF5"
              strokeWidth="1.25"
            />
            <polygon points="60,12.8 62.8,17.2 60,21.4 57.2,17.2" fill={accent} stroke="#FFFDF5" strokeWidth="0.7" />
          </g>
        )}

        {level === 5 && (
          <g>
            {/* 3-ray radiant halo + winged rosé heart */}
            <g stroke={secondary} strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.9">
              <line x1="60" y1="8" x2="60" y2="-1" />
              <line x1="51" y1="10" x2="45" y2="3" />
              <line x1="69" y1="10" x2="75" y2="3" />
            </g>
            <path d="M 21 26 C 32 14 44 12 52 19 C 43 24 32 26 21 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
            <path d="M 99 26 C 88 14 76 12 68 19 C 77 24 88 26 99 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
            <path
              d="M 60 30 C 60 30 48 22.5 48 15 C 48 10.6 51.6 7.8 55.2 7.8 C 57.4 7.8 59 9 60 10.6 C 61 9 62.6 7.8 64.8 7.8 C 68.4 7.8 72 10.6 72 15 C 72 22.5 60 30 60 30 Z"
              fill={`url(#${metalId})`}
              stroke="#FFFDF5"
              strokeWidth="1.25"
            />
            <polygon points="60,12 63.4,17.2 60,22.2 56.6,17.2" fill={accent} stroke="#FFFDF5" strokeWidth="0.8" />
          </g>
        )}

        {level === 6 && (
          <g>
            {/* 5-ray radiant atelier sunburst + olive wings + luminous heart */}
            <g stroke={secondary} strokeWidth="1.25" strokeOpacity="0.9" strokeLinecap="round">
              <line x1="60" y1="8" x2="60" y2="-2" />
              <line x1="51" y1="10" x2="43" y2="2" />
              <line x1="69" y1="10" x2="77" y2="2" />
              <line x1="44" y1="15" x2="34" y2="10" />
              <line x1="76" y1="15" x2="86" y2="10" />
            </g>
            <path d="M 18 26 C 28 14 42 13 52 20 C 42 25 29 27 18 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 102 26 C 92 14 78 13 68 20 C 78 25 91 27 102 26 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path
              d="M 60 30 C 60 30 47.5 22.5 47.5 14.8 C 47.5 10.4 51.2 7.5 55 7.5 C 57.2 7.5 58.9 8.7 60 10.4 C 61.1 8.7 62.8 7.5 65 7.5 C 68.8 7.5 72.5 10.4 72.5 14.8 C 72.5 22.5 60 30 60 30 Z"
              fill={`url(#${metalId})`}
              stroke="#FFFDF5"
              strokeWidth="1.3"
            />
            <polygon points="60,12 63.5,17.5 60,22.8 56.5,17.5" fill={accent} stroke="#FFFDF5" strokeWidth="0.85" />
          </g>
        )}

        {level === 7 && (
          <g>
            {/* Elevated Cathedral Sanctuary Arch Crown with flanking garnet jewels */}
            <path d="M 38 25 A 22 20 0 0 1 82 25" fill="none" stroke={secondary} strokeWidth="1.2" strokeDasharray="3 2" />
            <g stroke={secondary} strokeWidth="1.25" strokeLinecap="round">
              <line x1="60" y1="6" x2="60" y2="-4" />
              <line x1="50" y1="9" x2="43" y2="1" />
              <line x1="70" y1="9" x2="77" y2="1" />
              <line x1="41" y1="14" x2="32" y2="9" />
              <line x1="79" y1="14" x2="88" y2="9" />
            </g>
            <path d="M 16 28 L 28 16 L 38 22 L 48 11 L 60 3 L 72 11 L 82 22 L 92 16 L 104 28 Q 60 22 16 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="1.05" strokeLinejoin="round" />
            <circle cx="28" cy="15.5" r="2.5" fill={accent} stroke="#FFFDF5" strokeWidth="0.8" />
            <circle cx="92" cy="15.5" r="2.5" fill={accent} stroke="#FFFDF5" strokeWidth="0.8" />
            <polygon points="60,-1 64.5,6.5 60,13.5 55.5,6.5" fill={accent} stroke="#FFFDF5" strokeWidth="0.9" />
            <circle cx="60" cy="19.5" r="3.4" fill={`url(#${jewelId})`} stroke="#FFFDF5" strokeWidth="0.8" />
          </g>
        )}

        {level === 8 && (
          <g>
            {/* Guardian Aureole: double halo arc + sweeping feathered wings + crowned burgundy heart */}
            <path d="M 32 24 A 28 24 0 0 1 88 24" fill="none" stroke={secondary} strokeWidth="1.4" />
            <path d="M 38 24 A 22 18 0 0 1 82 24" fill="none" stroke={primary} strokeWidth="0.9" strokeDasharray="3 2" />
            <path d="M 10 27 C 19 13 33 10 49 18 C 39 23 26 26 10 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 110 27 C 101 13 87 10 71 18 C 81 23 94 26 110 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 17 20 C 26 12 37 11 47 16" fill="none" stroke={secondary} strokeWidth="1" strokeLinecap="round" />
            <path d="M 103 20 C 94 12 83 11 73 16" fill="none" stroke={secondary} strokeWidth="1" strokeLinecap="round" />
            {/* Crown atop heart */}
            <path d="M 48 11 L 52 5 L 56.5 8.5 L 60 2.5 L 63.5 8.5 L 68 5 L 72 11 Z" fill={`url(#${metalId})`} stroke={secondary} strokeWidth="0.7" />
            <path
              d="M 60 32 C 60 32 46.5 23.5 46.5 15.2 C 46.5 10.6 50.4 7.8 54.4 7.8 C 56.8 7.8 58.7 9 60 10.7 C 61.3 9 63.2 7.8 65.6 7.8 C 69.6 7.8 73.5 10.6 73.5 15.2 C 73.5 23.5 60 32 60 32 Z"
              fill={accent}
              stroke="#FFFDF5"
              strokeWidth="1.4"
            />
            <polygon points="60,12.5 63.8,18.2 60,23.8 56.2,18.2" fill={`url(#${jewelId})`} stroke="#FFFFFF" strokeWidth="0.85" />
          </g>
        )}

        {level === 9 && (
          <g>
            {/* Imperial Sanctuary: sweeping sunburst halo + grand double wings + imperial crown */}
            <g stroke="#FFFDF5" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.95">
              <line x1="60" y1="6" x2="60" y2="-7" />
              <line x1="50" y1="8" x2="43" y2="-3" />
              <line x1="70" y1="8" x2="77" y2="-3" />
              <line x1="41" y1="12" x2="31" y2="3" />
              <line x1="79" y1="12" x2="89" y2="3" />
              <line x1="33" y1="18" x2="21" y2="12" />
              <line x1="87" y1="18" x2="99" y2="12" />
            </g>
            <path d="M 28 26 A 32 26 0 0 1 92 26" fill="none" stroke={primary} strokeWidth="1.5" />
            <path d="M 6 29 C 16 12 34 8 49 18 C 36 25 22 28 6 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
            <path d="M 114 29 C 104 12 86 8 71 18 C 84 25 98 28 114 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
            <path d="M 32 28 L 41 12 L 50 20 L 60 3 L 70 20 L 79 12 L 88 28 Q 60 22 32 28 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.1" strokeLinejoin="round" />
            <circle cx="41" cy="11.5" r="2.7" fill={accent} stroke="#FFFFFF" strokeWidth="0.85" />
            <circle cx="79" cy="11.5" r="2.7" fill={accent} stroke="#FFFFFF" strokeWidth="0.85" />
            <polygon points="60,-3 65,6 60,15 55,6" fill="#FFFFFF" stroke={accent} strokeWidth="0.9" className="tevok-frame-sparkle" />
            <circle cx="60" cy="21" r="4" fill={accent} stroke="#FFFFFF" strokeWidth="1" />
          </g>
        )}

        {level === 10 && (
          <g>
            {/* Legado TEVOK Masterpiece Crest: supreme double aureole, starlight sunburst, full wings, royal diamond crown */}
            <path d="M 20 27 A 40 31 0 0 1 100 27" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.88" />
            <path d="M 28 27 A 32 24 0 0 1 92 27" fill="none" stroke={primary} strokeWidth="1.2" strokeDasharray="3.5 2.5" />
            <g stroke="#FFFDF5" strokeWidth="1.35" strokeLinecap="round">
              <line x1="60" y1="2" x2="60" y2="-11" />
              <line x1="48" y1="5" x2="40" y2="-6" />
              <line x1="72" y1="5" x2="80" y2="-6" />
              <line x1="38" y1="11" x2="27" y2="1" />
              <line x1="82" y1="11" x2="93" y2="1" />
              <line x1="29" y1="18" x2="15" y2="11" />
              <line x1="91" y1="18" x2="105" y2="11" />
            </g>
            {/* Grand dual-tiered wings */}
            <path d="M 0 30 C 12 10 31 6 48 18 C 34 25 18 29 0 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
            <path d="M 120 30 C 108 10 89 6 72 18 C 86 25 102 29 120 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
            <path d="M 11 22 C 21 13 33 11 44 16" fill="none" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M 109 22 C 99 13 87 11 76 16" fill="none" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" />
            {/* Sovereign 7-point heirloom crown */}
            <path d="M 27 29 L 33 14 L 42 20 L 49 8 L 55 17 L 60 0 L 65 17 L 71 8 L 78 20 L 87 14 L 93 29 Q 60 22 27 29 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.25" strokeLinejoin="round" />
            <circle cx="33" cy="13.5" r="2.3" fill="#FFFFFF" stroke={accent} strokeWidth="0.7" />
            <circle cx="87" cy="13.5" r="2.3" fill="#FFFFFF" stroke={accent} strokeWidth="0.7" />
            <circle cx="49" cy="7.5" r="2.6" fill={accent} stroke="#FFFFFF" strokeWidth="0.8" />
            <circle cx="71" cy="7.5" r="2.6" fill={accent} stroke="#FFFFFF" strokeWidth="0.8" />
            {/* Supreme floating starlight diamond above crown */}
            <polygon
              points="60,-10 63.2,-3.2 70,0 63.2,3.2 60,10 56.8,3.2 50,0 56.8,-3.2"
              fill="#FFFFFF"
              stroke={primary}
              strokeWidth="0.9"
              className="tevok-frame-sparkle"
            />
            <polygon points="60,14 65,20.5 60,26.8 55,20.5" fill={accent} stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="60" cy="20.5" r="1.6" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * Progressive side flank ornaments on the left & right midpoints of `ProfileFrameCard`
 * for `Doador III` .. `Doador X`.
 */
export const DonorSideFlankOrnament: React.FC<{
  level: DonorLevelNumber;
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ level, frame, metalId }) => {
  if (level < 3) return null;
  const { primary, secondary, accent, innerTrack } = frame.palette;

  const renderSide = (side: 'left' | 'right') => {
    const posClass = side === 'left' ? '-left-[7px]' : '-right-[7px] -scale-x-100';
    return (
      <svg
        key={side}
        viewBox="0 0 18 84"
        aria-hidden="true"
        className={`pointer-events-none absolute ${posClass} top-1/2 -translate-y-1/2 z-20 ${
          level >= 9 ? 'w-4 h-20' : level >= 6 ? 'w-3.5 h-16' : 'w-3 h-10'
        } overflow-visible`}
      >
        {level <= 4 ? (
          <g>
            <circle cx="9" cy="42" r="3.6" fill={accent} stroke="#FFFDF5" strokeWidth="0.9" />
            {level === 4 && (
              <>
                <circle cx="9" cy="30" r="1.8" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
                <circle cx="9" cy="54" r="1.8" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
              </>
            )}
          </g>
        ) : level <= 6 ? (
          <g>
            <path d="M 11 16 C 2 26 2 34 9 42 C 2 50 2 58 11 68" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.1" strokeLinecap="round" />
            <ellipse cx="7" cy="25" rx="2.4" ry="4.2" transform="rotate(14 7 25)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
            <ellipse cx="7" cy="59" rx="2.4" ry="4.2" transform="rotate(-14 7 59)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
            <polygon points="9,36.5 14,42 9,47.5 4,42" fill={accent} stroke="#FFFDF5" strokeWidth="0.9" />
          </g>
        ) : level <= 8 ? (
          <g>
            <path d="M 12 8 C 1 20 1 32 9 42 C 1 52 1 64 12 76" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 13 18 C 5 26 5 35 10 42 C 5 49 5 58 13 66" fill="none" stroke={secondary} strokeWidth="1" />
            <ellipse cx="6.5" cy="20" rx="2.3" ry="4.8" transform="rotate(16 6.5 20)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
            <ellipse cx="6.5" cy="64" rx="2.3" ry="4.8" transform="rotate(-16 6.5 64)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
            <circle cx="9" cy="42" r="4.6" fill={innerTrack} stroke={secondary} strokeWidth="1" />
            <polygon points="9,38 12.6,42 9,46 5.4,42" fill={accent} stroke="#FFFDF5" strokeWidth="0.7" />
          </g>
        ) : (
          <g>
            {/* IX & X: Sovereign double-tier olive & starlight flank pillars */}
            <path d="M 13 4 C 0 18 0 32 9 42 C 0 52 0 66 13 80" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 14 14 C 5 24 5 34 10 42 C 5 50 5 60 14 70" fill="none" stroke="#FFFFFF" strokeWidth="1.15" />
            <ellipse cx="6" cy="16" rx="2.4" ry="5.5" transform="rotate(20 6 16)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
            <ellipse cx="6" cy="29" rx="2.2" ry="4.8" transform="rotate(10 6 29)" fill="#FFFFFF" stroke={primary} strokeWidth="0.4" />
            <ellipse cx="6" cy="55" rx="2.2" ry="4.8" transform="rotate(-10 6 55)" fill="#FFFFFF" stroke={primary} strokeWidth="0.4" />
            <ellipse cx="6" cy="68" rx="2.4" ry="5.5" transform="rotate(-20 6 68)" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.45" />
            <polygon points="9,34 15,42 9,50 3,42" fill="#FFFFFF" stroke={primary} strokeWidth="0.9" />
            <circle cx="9" cy="42" r="2.6" fill={accent} stroke="#FFFFFF" strokeWidth="0.7" />
            {level === 10 && (
              <>
                <circle cx="9" cy="7" r="2.2" fill="#FFFFFF" stroke={accent} strokeWidth="0.6" />
                <circle cx="9" cy="77" r="2.2" fill="#FFFFFF" stroke={accent} strokeWidth="0.6" />
              </>
            )}
          </g>
        )}
      </svg>
    );
  };

  return (
    <>
      {renderSide('left')}
      {renderSide('right')}
    </>
  );
};

/**
 * 10 distinct Photo Medallion Bezel accents for `ProfileAvatar.tsx` (`PhotoBezelSvg`),
 * strictly positioned on/outside the metallic rim (`r >= 46.8`) with 0% tint over photos.
 */
export const DonorPhotoBezelAccentsSvg: React.FC<{
  level: DonorLevelNumber;
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ level, frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const cardinals: Array<[number, number, number]> = [
    [50, 3.0, 0],
    [97.0, 50, 90],
    [50, 97.0, 180],
    [3.0, 50, 270],
  ];
  const diag = 33.23;
  const diagPts: Array<[number, number]> = [
    [50 - diag, 50 - diag],
    [50 + diag, 50 - diag],
    [50 + diag, 50 + diag],
    [50 - diag, 50 + diag],
  ];

  return (
    <g>
      {/* Level-specific outer meridian aura for V..X */}
      {level >= 5 && (
        <circle
          cx="50"
          cy="50"
          r={level >= 9 ? 53.2 : 51.8}
          fill="none"
          stroke={level >= 9 ? '#FFFFFF' : primary}
          strokeOpacity={level >= 9 ? 0.72 : 0.45}
          strokeWidth={level >= 9 ? 1.1 : 0.8}
          strokeDasharray={level >= 10 ? '6 3 1.5 3' : level >= 7 ? '4 3' : '3 4'}
        />
      )}

      {/* Level 1-2: Delicate pearl pips & olive buds */}
      {level <= 2 && (
        <>
          <circle cx="50" cy="3.0" r={level === 2 ? 2.5 : 2.1} fill={secondary} stroke={accent} strokeWidth="0.65" />
          <circle cx="50" cy="97.0" r="1.8" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
          {level === 2 && (
            <>
              <ellipse cx="44" cy="3.8" rx="2.2" ry="1" transform="rotate(-12 44 3.8)" fill={primary} />
              <ellipse cx="56" cy="3.8" rx="2.2" ry="1" transform="rotate(12 56 3.8)" fill={primary} />
              <circle cx="3.0" cy="50" r="1.9" fill={primary} stroke={secondary} strokeWidth="0.5" />
              <circle cx="97.0" cy="50" r="1.9" fill={primary} stroke={secondary} strokeWidth="0.5" />
            </>
          )}
        </>
      )}

      {/* Level 3-4: Cardinal rose-amber cabochons + diagonal pins */}
      {level >= 3 && level <= 4 && (
        <>
          {cardinals.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy})`}>
              <circle cx="0" cy="0" r={level === 4 ? 3.1 : 2.6} fill={accent} stroke="#FFFDF5" strokeWidth="0.8" />
              <circle cx="-0.7" cy="-0.7" r="0.8" fill="#FFFDF5" fillOpacity="0.9" />
            </g>
          ))}
          {level === 4 &&
            diagPts.map(([dx, dy], i) => (
              <circle key={i} cx={dx} cy={dy} r="1.6" fill={secondary} stroke={innerTrack} strokeWidth="0.5" />
            ))}
        </>
      )}

      {/* Level 5-6: Cardinal cabochons + flanking olive leaves + diagonal diamond pips */}
      {level >= 5 && level <= 6 && (
        <>
          {cardinals.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy})`}>
              <circle cx="0" cy="0" r="3.4" fill={accent} stroke="#FFFDF5" strokeWidth="0.9" />
              <circle cx="-0.9" cy="-0.9" r="0.95" fill="#FFFDF5" fillOpacity="0.9" />
            </g>
          ))}
          {diagPts.map(([dx, dy], i) => (
            <polygon
              key={i}
              points={`${dx},${dy - 2.3} ${dx + 2.3},${dy} ${dx},${dy + 2.3} ${dx - 2.3},${dy}`}
              fill={`url(#${metalId})`}
              stroke={innerTrack}
              strokeWidth="0.5"
            />
          ))}
          {level === 6 &&
            [-1, 1].map((dir) => (
              <g key={dir} transform={`translate(${50 + dir * 48.2} 50)`}>
                <ellipse cx="0" cy="-6" rx="1.6" ry="3.4" transform={`rotate(${dir * 16} 0 -6)`} fill={secondary} />
                <ellipse cx="0" cy="6" rx="1.6" ry="3.4" transform={`rotate(${-dir * 16} 0 6)`} fill={secondary} />
              </g>
            ))}
        </>
      )}

      {/* Level 7-10: Sculpted jewel bezels, olive wings, starburst cardinals */}
      {level >= 7 && (
        <>
          {cardinals.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <polygon
                points={level >= 9 ? '0,-6.2 3.8,0 0,4.2 -3.8,0' : '0,-4.9 3.2,0 0,3.4 -3.2,0'}
                fill={level >= 10 ? '#FFFFFF' : `url(#${metalId})`}
                stroke={level >= 10 ? accent : '#FFFDF5'}
                strokeWidth="0.85"
              />
              <circle cx="0" cy="-0.4" r={level >= 9 ? 1.5 : 1.2} fill={accent} />
            </g>
          ))}
          {diagPts.map(([dx, dy], i) => (
            <g key={i}>
              <circle
                cx={dx}
                cy={dy}
                r={level >= 9 ? 2.5 : 2.1}
                fill={level >= 9 ? '#FFFFFF' : secondary}
                stroke={accent}
                strokeWidth="0.65"
              />
              {level === 10 && <circle cx={dx} cy={dy} r="0.9" fill={accent} />}
            </g>
          ))}
          {[-1, 1].map((dir) => (
            <g key={dir} transform={`translate(${50 + dir * 49.4} 50)`}>
              <ellipse cx="0" cy="-8" rx="1.7" ry="4" transform={`rotate(${dir * 20} 0 -8)`} fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.35" />
              <ellipse cx="0" cy="8" rx="1.7" ry="4" transform={`rotate(${-dir * 20} 0 8)`} fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.35" />
              {level >= 9 && (
                <>
                  <ellipse cx={dir * 1.4} cy="-16" rx="1.5" ry="3.4" transform={`rotate(${dir * 32} ${dir * 1.4} -16)`} fill="#FFFFFF" stroke={primary} strokeWidth="0.35" />
                  <ellipse cx={dir * 1.4} cy="16" rx="1.5" ry="3.4" transform={`rotate(${-dir * 32} ${dir * 1.4} 16)`} fill="#FFFFFF" stroke={primary} strokeWidth="0.35" />
                </>
              )}
            </g>
          ))}
        </>
      )}
    </g>
  );
};

/**
 * 10 exclusive bespoke SVG icons for the 10 individual donor achievements
 * (`Primeiro Gesto` .. `Legado TEVOK`).
 */
export const DonorAchievementIconSvg: React.FC<{
  iconKey: DonorAchievementIconKey;
  className?: string;
}> = ({ iconKey, className = 'w-4 h-4' }) => {
  switch (iconKey) {
    case 'seed_heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 20c4.5-3.1 7-6.3 7-9.6A4.4 4.4 0 0 0 14.6 6a4.1 4.1 0 0 0-2.6 1 4.1 4.1 0 0 0-2.6-1A4.4 4.4 0 0 0 5 10.4c0 3.3 2.5 6.5 7 9.6Z" />
          <path d="M12 11v5" />
          <path d="M12 12.5c1.5-1.5 3-1.4 3.5-1" />
        </svg>
      );
    case 'olive_hands':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 17c1-4 4-6 8-6s7 2 8 6" />
          <path d="M12 11V4" />
          <path d="M12 6c-2-1.8-4.5-1.6-5.5 0 1.4 1.6 3.5 1.8 5.5 0Z" />
          <path d="M12 6c2-1.8 4.5-1.6 5.5 0-1.4 1.6-3.5 1.8-5.5 0Z" />
        </svg>
      );
    case 'open_lamp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 18h6" />
          <path d="M10 21h4" />
          <path d="M12 3a5.5 5.5 0 0 0-3.5 9.7c.7.6 1 1.4 1 2.3h5c0-.9.3-1.7 1-2.3A5.5 5.5 0 0 0 12 3Z" />
          <path d="M12 7v4" />
        </svg>
      );
    case 'shield_heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V6l7-3Z" />
          <path d="M12 15.2c2-1.4 3.2-2.8 3.2-4.3a1.9 1.9 0 0 0-3.2-1.3 1.9 1.9 0 0 0-3.2 1.3c0 1.5 1.2 2.9 3.2 4.3Z" />
        </svg>
      );
    case 'laurel_chalice':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 4h8v4a4 4 0 0 1-8 0V4Z" />
          <path d="M12 12v7" />
          <path d="M8 20h8" />
          <path d="M5 6c-1.2 2.6-.7 5.8 1.5 8" />
          <path d="M19 6c1.2 2.6.7 5.8-1.5 8" />
        </svg>
      );
    case 'radiant_arch':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 20V11a7 7 0 0 1 14 0v9" />
          <path d="M3 20h18" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M12 2v2" />
          <path d="M4.9 5.5l1.4 1.4" />
          <path d="M19.1 5.5l-1.4 1.4" />
        </svg>
      );
    case 'beacon_crest':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8L12 2Z" />
          <path d="M6 21h12" />
        </svg>
      );
    case 'guardian_wings':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 19c0 0-3.5-2.3-3.5-5.2a2.2 2.2 0 0 1 3.5-1.7 2.2 2.2 0 0 1 3.5 1.7c0 2.9-3.5 5.2-3.5 5.2Z" />
          <path d="M2 7c2.8 0 5.6 1.5 7 4.2-2.8.8-5.4.1-7-2.2" />
          <path d="M22 7c-2.8 0-5.6 1.5-7 4.2 2.8.8 5.4.1 7-2.2" />
          <path d="M12 4v3" />
        </svg>
      );
    case 'imperial_seal':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 16L6 7l4 4 2-6 2 6 4-4 2 9H4Z" />
          <path d="M5 19h14" />
          <circle cx="12" cy="14" r="1" fill="currentColor" />
        </svg>
      );
    case 'legacy_halo':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="12" cy="5.5" rx="6.5" ry="2" />
          <path d="M12 9l2.2 4.3 4.8.7-3.5 3.4.8 4.6-4.3-2.2L7.7 22l.8-4.6L5 14l4.8-.7L12 9Z" />
        </svg>
      );
  }
};
