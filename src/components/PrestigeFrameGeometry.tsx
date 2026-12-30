import React from 'react';
import type { DonorAchievementIconKey } from '../config/donorTiers';
import type { PrestigeAchievementIconKey } from '../config/prestigeOrnaments';
import type { ProfileFrameDefinition } from '../utils/profileFrames';
import { DonorAchievementIconSvg, type DonorCardBorderSpec } from './DonorFrameGeometry';

export type PrestigeCardBorderSpec = DonorCardBorderSpec;

export function isPrestigeStyledFrame(frame: ProfileFrameDefinition): boolean {
  switch (frame.ornamentStyle) {
    case 'lider_sovereign':
    case 'celestial_crown':
    case 'mestre_grand_2':
    case 'mestre_supreme_1':
    case 'subscriber_editorial':
    case 'subscriber_imperial':
    case 'community_alpha_relic':
    case 'community_beta_seal':
    case 'activity_constancy':
    case 'history_chronicle':
      return true;
    default:
      return false;
  }
}

export function getPrestigeCardBorderSpec(
  frame: ProfileFrameDefinition,
): PrestigeCardBorderSpec | null {
  const { primary, secondary, accent, glow, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;

  if (style === 'lider_sovereign') {
    return {
      rimPadding: 'p-[4px]',
      borderGradient:
        'linear-gradient(125deg, #FFF8D8 0%, #DFB858 26%, #2563EB 54%, #F2D078 78%, #FFF8D8 100%)',
      outerHaloClass: 'border-[1.5px] border-dashed',
      outerHaloStyle: { borderColor: 'rgba(224,186,90,0.72)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFF8D8',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(37,99,235,0.65)',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow: `0 0 28px -3px ${glow}, 0 10px 26px -8px rgba(0,0,0,0.58)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #0E1B38 0%, #1D3466 50%, #0E1B38 100%)',
      hallmarkBorder: '#FFF2B8',
      hallmarkText: '#FFF8DE',
    };
  }

  if (style === 'celestial_crown') {
    return {
      rimPadding: 'p-[4px] sm:p-[4.5px]',
      borderGradient: `linear-gradient(122deg, ${secondary} 0%, ${primary} 26%, ${accent} 52%, ${secondary} 78%, #FFFFFF 100%)`,
      outerHaloClass: 'border-[1.5px] border-dashed',
      outerHaloStyle: { borderColor: `${primary}B5` },
      hasInnerBeadTrack: true,
      innerBeadColor: secondary,
      hasDoubleRail: true,
      doubleRailColor: `${accent}B0`,
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow: `0 0 30px -2px ${glow}, 0 11px 28px -8px rgba(0,0,0,0.6)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: `linear-gradient(90deg, ${innerTrack} 0%, #1F2F56 50%, ${innerTrack} 100%)`,
      hallmarkBorder: secondary,
      hallmarkText: secondary,
    };
  }

  if (style === 'mestre_grand_2') {
    return {
      rimPadding: 'p-[4px] sm:p-[4.5px]',
      borderGradient:
        'linear-gradient(120deg, #FFF9DD 0%, #ECC45E 24%, #1D4ED8 48%, #FFFDF5 72%, #ECC45E 88%, #FFFFFF 100%)',
      outerHaloClass: 'border-[2px] border-double',
      outerHaloStyle: { borderColor: 'rgba(236,196,94,0.85)', boxShadow: '0 0 14px -2px rgba(236,196,94,0.38)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFF9DD',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(59,130,246,0.78)',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow: `0 0 34px -2px ${glow}, 0 12px 32px -8px rgba(0,0,0,0.64)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #101B36 0%, #243866 50%, #101B36 100%)',
      hallmarkBorder: '#FFF7D6',
      hallmarkText: '#FFF8DF',
    };
  }

  if (style === 'mestre_supreme_1') {
    return {
      rimPadding: 'p-[4.5px] sm:p-[5px]',
      borderGradient:
        'linear-gradient(115deg, #FFFFFF 0%, #F7D774 22%, #C94452 44%, #FFFCE8 64%, #ECC45E 82%, #FFFFFF 100%)',
      outerHaloClass: 'border-[1.5px] border-dashed tevok-frame-glow-pulse',
      outerHaloStyle: {
        borderColor: 'rgba(255,250,224,0.9)',
        boxShadow: '0 0 18px -2px rgba(247,215,116,0.55)',
      },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFFFFF',
      hasDoubleRail: true,
      doubleRailColor: '#FDE7A2',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow:
        '0 0 38px -2px rgba(247,215,116,0.68), 0 0 14px -2px rgba(201,68,82,0.42), 0 14px 36px -8px rgba(0,0,0,0.72)',
      hallmarkClass: 'tracking-[0.16em]',
      hallmarkBg: 'linear-gradient(90deg, #24101B 0%, #5B232D 50%, #24101B 100%)',
      hallmarkBorder: '#FFFFFF',
      hallmarkText: '#FFFDF4',
    };
  }

  if (style === 'subscriber_editorial') {
    return {
      rimPadding: 'p-[3.5px]',
      borderGradient:
        'linear-gradient(130deg, #FFF8DE 0%, #DFBA54 30%, #8C6B23 58%, #F4DC8B 82%, #FFF8DE 100%)',
      outerHaloClass: 'border border-solid',
      outerHaloStyle: { borderColor: 'rgba(223,186,84,0.52)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFF8DE',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(223,186,84,0.55)',
      hasTallCrest: true,
      shimmerClass: '',
      boxShadow: `0 0 22px -3px ${glow}, 0 8px 22px -8px rgba(0,0,0,0.52)`,
      hallmarkClass: 'tracking-[0.14em]',
      hallmarkBg: 'linear-gradient(90deg, #131E34 0%, #263657 50%, #131E34 100%)',
      hallmarkBorder: '#FFF2C6',
      hallmarkText: '#FFF7DD',
    };
  }

  if (style === 'subscriber_imperial') {
    return {
      rimPadding: 'p-[4px]',
      borderGradient:
        'linear-gradient(120deg, #FFFFFF 0%, #60A5FA 22%, #1D4ED8 48%, #F2CE6D 76%, #EFF6FF 100%)',
      outerHaloClass: 'border border-dashed',
      outerHaloStyle: { borderColor: 'rgba(96,165,250,0.72)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#EFF6FF',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(242,206,109,0.78)',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow: `0 0 30px -2px ${glow}, 0 11px 28px -8px rgba(0,0,0,0.62)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #091734 0%, #16336B 50%, #091734 100%)',
      hallmarkBorder: '#F2CE6D',
      hallmarkText: '#EFF6FF',
    };
  }

  if (style === 'community_alpha_relic') {
    return {
      rimPadding: 'p-[4px]',
      borderGradient:
        'linear-gradient(122deg, #FFF8D6 0%, #E0BA52 28%, #38BDF8 52%, #F3D170 76%, #FFFFFF 100%)',
      outerHaloClass: 'border border-dashed',
      outerHaloStyle: { borderColor: 'rgba(224,186,82,0.75)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFF8D6',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(56,189,248,0.68)',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow: `0 0 28px -2px ${glow}, 0 10px 26px -8px rgba(0,0,0,0.58)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #0F1D38 0%, #1F355C 50%, #0F1D38 100%)',
      hallmarkBorder: '#FFF4C8',
      hallmarkText: '#FFF8DE',
    };
  }

  if (style === 'community_beta_seal') {
    return {
      rimPadding: 'p-[3.5px]',
      borderGradient:
        'linear-gradient(125deg, #ECFEFF 0%, #38BDF8 28%, #0284C7 56%, #DFB858 82%, #ECFEFF 100%)',
      outerHaloClass: 'border border-solid',
      outerHaloStyle: { borderColor: 'rgba(56,189,248,0.58)' },
      hasInnerBeadTrack: true,
      innerBeadColor: '#ECFEFF',
      hasDoubleRail: true,
      doubleRailColor: 'rgba(223,184,88,0.65)',
      hasTallCrest: true,
      shimmerClass: '',
      boxShadow: `0 0 24px -3px ${glow}, 0 9px 24px -8px rgba(0,0,0,0.54)`,
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #0C1F38 0%, #143B61 50%, #0C1F38 100%)',
      hallmarkBorder: '#BAE6FD',
      hallmarkText: '#ECFEFF',
    };
  }

  if (style === 'activity_constancy') {
    const lvl = frame.activityLevel ?? 1;
    if (lvl <= 2) {
      return {
        rimPadding: lvl === 1 ? 'p-[2px]' : 'p-[2.5px]',
        borderGradient: `linear-gradient(135deg, ${secondary} 0%, ${primary} 55%, ${accent} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: false,
        innerBeadColor: secondary,
        hasDoubleRail: false,
        doubleRailColor: primary,
        hasTallCrest: false,
        shimmerClass: '',
        boxShadow: `0 0 10px -3px ${glow}`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #10241A 0%, #1B3B2B 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    if (lvl <= 4) {
      return {
        rimPadding: lvl === 3 ? 'p-[3px]' : 'p-[3.5px]',
        borderGradient: `linear-gradient(128deg, ${secondary} 0%, ${primary} 38%, ${accent} 76%, ${secondary} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: lvl === 4,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${accent}88`,
        hasTallCrest: lvl === 4,
        shimmerClass: '',
        boxShadow: `0 0 18px -3px ${glow}, 0 6px 18px -8px rgba(0,0,0,0.45)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #0D231C 0%, #174033 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    if (lvl <= 6) {
      return {
        rimPadding: 'p-[4px]',
        borderGradient: `linear-gradient(122deg, ${secondary} 0%, ${primary} 30%, ${accent} 62%, ${secondary} 100%)`,
        outerHaloClass: 'border border-dashed',
        outerHaloStyle: { borderColor: `${primary}78` },
        hasInnerBeadTrack: true,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${accent}A8`,
        hasTallCrest: true,
        shimmerClass: lvl === 6 ? 'tevok-frame-shimmer' : '',
        boxShadow: `0 0 26px -2px ${glow}, 0 10px 26px -8px rgba(0,0,0,0.56)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #162415 0%, #2F4720 50%, #162415 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    // Level 7 (365 days) — radiant solar botanical relic
    return {
      rimPadding: 'p-[4.5px] sm:p-[5px]',
      borderGradient:
        'linear-gradient(115deg, #FFFFFF 0%, #F2CE6D 24%, #10B981 48%, #FFF8D2 72%, #F2CE6D 100%)',
      outerHaloClass: 'border-[1.5px] border-dashed tevok-frame-glow-pulse',
      outerHaloStyle: {
        borderColor: 'rgba(242,206,109,0.88)',
        boxShadow: '0 0 18px -2px rgba(16,185,129,0.45)',
      },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFFDF0',
      hasDoubleRail: true,
      doubleRailColor: '#34D399',
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow:
        '0 0 36px -2px rgba(242,206,109,0.68), 0 0 14px -2px rgba(16,185,129,0.42), 0 14px 36px -8px rgba(0,0,0,0.7)',
      hallmarkClass: 'tracking-[0.15em]',
      hallmarkBg: 'linear-gradient(90deg, #10241A 0%, #2D4A22 50%, #10241A 100%)',
      hallmarkBorder: '#FFFDF0',
      hallmarkText: '#FFFDF0',
    };
  }

  if (style === 'history_chronicle') {
    const lvl = frame.historyLevel ?? 1;
    if (lvl <= 3) {
      return {
        rimPadding: lvl <= 2 ? 'p-[2px]' : 'p-[2.5px]',
        borderGradient: `linear-gradient(135deg, ${secondary} 0%, ${primary} 52%, ${accent} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: false,
        innerBeadColor: secondary,
        hasDoubleRail: lvl === 3,
        doubleRailColor: `${primary}66`,
        hasTallCrest: false,
        shimmerClass: '',
        boxShadow: `0 0 11px -3px ${glow}`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #1F1812 0%, #3A2C20 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    if (lvl <= 6) {
      return {
        rimPadding: 'p-[3px] sm:p-[3.5px]',
        borderGradient: `linear-gradient(126deg, ${secondary} 0%, ${primary} 34%, ${accent} 68%, ${secondary} 100%)`,
        outerHaloClass: '',
        hasInnerBeadTrack: lvl >= 5,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${accent}88`,
        hasTallCrest: lvl >= 5,
        shimmerClass: '',
        boxShadow: `0 0 20px -3px ${glow}, 0 7px 20px -8px rgba(0,0,0,0.48)`,
        hallmarkClass: 'tracking-[0.14em]',
        hallmarkBg: 'linear-gradient(90deg, #211812 0%, #442C22 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    if (lvl <= 10) {
      return {
        rimPadding: 'p-[4px]',
        borderGradient: `linear-gradient(120deg, ${secondary} 0%, ${primary} 28%, ${accent} 56%, ${primary} 80%, ${secondary} 100%)`,
        outerHaloClass: 'border border-dashed',
        outerHaloStyle: { borderColor: `${primary}82` },
        hasInnerBeadTrack: true,
        innerBeadColor: secondary,
        hasDoubleRail: true,
        doubleRailColor: `${accent}A5`,
        hasTallCrest: true,
        shimmerClass: lvl >= 8 ? 'tevok-frame-shimmer' : '',
        boxShadow: `0 0 28px -2px ${glow}, 0 10px 26px -8px rgba(0,0,0,0.58)`,
        hallmarkClass: 'tracking-[0.15em]',
        hallmarkBg: 'linear-gradient(90deg, #1D1524 0%, #3E273B 50%, #1D1524 100%)',
        hallmarkBorder: secondary,
        hallmarkText: secondary,
      };
    }
    // Level 11 (5y) & 12 (10y) — supreme antique museum heirloom relics
    return {
      rimPadding: lvl === 12 ? 'p-[4.5px] sm:p-[5px]' : 'p-[4.5px]',
      borderGradient:
        lvl === 12
          ? 'linear-gradient(114deg, #FFFFFF 0%, #F6D57A 20%, #D95B43 42%, #FFF9E6 64%, #ECC460 82%, #FFFFFF 100%)'
          : `linear-gradient(120deg, #FFFDF2 0%, ${primary} 26%, ${accent} 54%, #FBE08C 80%, #FFFFFF 100%)`,
      outerHaloClass: 'border-[1.5px] border-dashed tevok-frame-glow-pulse',
      outerHaloStyle: {
        borderColor: lvl === 12 ? 'rgba(255,248,218,0.92)' : `${primary}A8`,
        boxShadow: '0 0 18px -2px rgba(246,213,122,0.55)',
      },
      hasInnerBeadTrack: true,
      innerBeadColor: '#FFFFFF',
      hasDoubleRail: true,
      doubleRailColor: lvl === 12 ? '#F6D57A' : `${accent}C8`,
      hasTallCrest: true,
      shimmerClass: 'tevok-frame-shimmer',
      boxShadow:
        lvl === 12
          ? '0 0 40px -2px rgba(246,213,122,0.72), 0 0 16px -2px rgba(217,91,67,0.45), 0 14px 36px -8px rgba(0,0,0,0.74)'
          : `0 0 32px -2px ${glow}, 0 12px 30px -8px rgba(0,0,0,0.66)`,
      hallmarkClass: 'tracking-[0.16em]',
      hallmarkBg:
        lvl === 12
          ? 'linear-gradient(90deg, #211018 0%, #5A2424 50%, #211018 100%)'
          : 'linear-gradient(90deg, #1E132B 0%, #43255E 50%, #1E132B 100%)',
      hallmarkBorder: '#FFFFFF',
      hallmarkText: '#FFFDF4',
    };
  }

  return null;
}

/**
 * Corner ornaments for elevated Prestige, Leader/Master, Subscriber, Alpha/Beta,
 * Active Days (I..VII), and Account Age (I..XII) frames.
 */
export const PrestigeCardCornerSvg: React.FC<{
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;

  if (style === 'lider_sovereign') {
    return (
      <g>
        <path d="M 1.5 29 L 1.5 8 L 8 1.5 L 29 1.5" fill="none" stroke={`url(#${metalId})`} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 6.5 24 L 6.5 11 L 11 6.5 L 24 6.5" fill="none" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
        <polygon points="7.5,2.2 12.8,7.5 7.5,12.8 2.2,7.5" fill={accent} stroke="#FFF8D8" strokeWidth="0.95" />
        <circle cx="7.5" cy="7.5" r="1.5" fill="#FFFFFF" />
      </g>
    );
  }

  if (style === 'celestial_crown') {
    return (
      <g>
        <path
          d="M 1.5 30 L 1.5 9 Q 1.5 1.5 9 1.5 L 30 1.5"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="3.3"
          strokeLinecap="round"
        />
        <path
          d="M 6.2 23 C 6.6 12.5 12.5 6.6 23 6.2"
          fill="none"
          stroke={secondary}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <ellipse cx="17" cy="4.2" rx="3.1" ry="1.4" transform="rotate(-12 17 4.2)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4.2" cy="17" rx="1.4" ry="3.1" transform="rotate(12 4.2 17)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon
          points="7.2,1.6 12.2,7.2 7.2,12.8 1.6,7.2"
          fill={accent}
          stroke={secondary}
          strokeWidth="0.95"
        />
        <circle cx="7.2" cy="7.2" r="1.8" fill="#FFFFFF" />
      </g>
    );
  }

  if (style === 'mestre_grand_2' || style === 'mestre_supreme_1') {
    const isSupreme = style === 'mestre_supreme_1';
    return (
      <g>
        <path
          d="M 1 32 L 1 9.5 Q 1 1 9.5 1 L 32 1"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth={isSupreme ? '3.9' : '3.3'}
          strokeLinecap="round"
        />
        <path
          d="M 6 25 C 6.5 13 12 7 25 6"
          fill="none"
          stroke={isSupreme ? '#FFFFFF' : secondary}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <ellipse cx="18" cy="4.2" rx="3.4" ry="1.5" transform="rotate(-12 18 4.2)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4.2" cy="18" rx="1.5" ry="3.4" transform="rotate(12 4.2 18)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon
          points="7.2,1.2 12.6,7.2 7.2,13.2 1.2,7.2"
          fill={isSupreme ? '#FFFFFF' : accent}
          stroke={isSupreme ? accent : '#FFF7D6'}
          strokeWidth="0.95"
        />
        <circle cx="7.2" cy="7.2" r="2.2" fill={accent} />
        {isSupreme && <circle cx="7.2" cy="7.2" r="0.9" fill="#FFFFFF" />}
      </g>
    );
  }

  if (style === 'subscriber_editorial' || style === 'subscriber_imperial') {
    const isImp = style === 'subscriber_imperial';
    return (
      <g>
        <path
          d="M 2 26 L 2 7 L 7 2 L 26 2"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth={isImp ? '3.2' : '2.7'}
          strokeLinecap="round"
        />
        <path
          d="M 6 19 L 6 10 L 10 6 L 19 6"
          fill="none"
          stroke={isImp ? accent : primary}
          strokeWidth="1.2"
        />
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" transform="rotate(45 7 7)" fill={isImp ? primary : accent} stroke="#FFFFFF" strokeWidth="0.85" />
      </g>
    );
  }

  if (style === 'community_alpha_relic' || style === 'community_beta_seal') {
    const isAlpha = style === 'community_alpha_relic';
    return (
      <g>
        <path
          d={isAlpha ? 'M 1.5 29 L 1.5 8 Q 1.5 1.5 8 1.5 L 29 1.5' : 'M 2 26 L 2 7.5 L 7.5 2 L 26 2'}
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth={isAlpha ? '3.2' : '2.7'}
          strokeLinecap="round"
        />
        <path d="M 6.5 21 C 7 12 12 7 21 6.5" fill="none" stroke={accent} strokeWidth="1.2" />
        <polygon points="7,2 11.5,7 7,12 2.5,7" fill={isAlpha ? accent : primary} stroke="#FFFFFF" strokeWidth="0.8" />
      </g>
    );
  }

  if (style === 'activity_constancy') {
    const lvl = frame.activityLevel ?? 1;
    if (lvl === 1) {
      return (
        <g>
          <path d="M 2.5 19 C 2.5 8 8 2.5 19 2.5" fill="none" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="6.2" cy="6.2" r="1.4" fill={secondary} />
        </g>
      );
    }
    if (lvl <= 3) {
      return (
        <g>
          <path d="M 2 20 C 2 8 8 2 20 2" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.3" strokeLinecap="round" />
          <ellipse cx="13.5" cy="4.2" rx="2.8" ry="1.2" transform="rotate(-14 13.5 4.2)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
          <ellipse cx="4.2" cy="13.5" rx="1.2" ry="2.8" transform="rotate(14 4.2 13.5)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
          {lvl === 3 && <circle cx="5.5" cy="5.5" r="1.8" fill={accent} stroke={secondary} strokeWidth="0.6" />}
        </g>
      );
    }
    if (lvl <= 5) {
      return (
        <g>
          <path d="M 1.5 26 C 1.5 9 9 1.5 26 1.5" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.9" strokeLinecap="round" />
          <path d="M 6.5 20 C 7 12 12 7 20 6.5" fill="none" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="16.5" cy="4.2" rx="3.5" ry="1.5" transform="rotate(-16 16.5 4.2)" fill={secondary} stroke={innerTrack} strokeWidth="0.45" />
          <ellipse cx="4.2" cy="16.5" rx="1.5" ry="3.5" transform="rotate(16 4.2 16.5)" fill={secondary} stroke={innerTrack} strokeWidth="0.45" />
          <circle cx="6.2" cy="6.2" r="2.6" fill={accent} stroke={secondary} strokeWidth="0.8" />
        </g>
      );
    }
    // Level 6..7: Sunlit eternal foliage & 8-ray bloom corner
    return (
      <g>
        <path d="M 1 31 C 1 10 10 1 31 1" fill="none" stroke={`url(#${metalId})`} strokeWidth={lvl === 7 ? '3.7' : '3.2'} strokeLinecap="round" />
        <path d="M 6 24 C 7 13 13 7 24 6" fill="none" stroke={accent} strokeWidth="1.35" />
        <ellipse cx="18" cy="4" rx="3.8" ry="1.6" transform="rotate(-14 18 4)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="4" cy="18" rx="1.6" ry="3.8" transform="rotate(14 4 18)" fill={secondary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon points="7,0.5 8.8,5.2 13.5,7 8.8,8.8 7,13.5 5.2,8.8 0.5,7 5.2,5.2" fill="#FFFFFF" stroke={accent} strokeWidth="0.7" />
        <circle cx="7" cy="7" r="2.1" fill={accent} />
      </g>
    );
  }

  // history_chronicle I..XII
  const hLvl = frame.historyLevel ?? 1;
  if (hLvl <= 2) {
    return (
      <g>
        <path d="M 2.5 19 C 2.5 8 8 2.5 19 2.5" fill="none" stroke={primary} strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="6.2" cy="6.2" r="1.4" fill={secondary} />
      </g>
    );
  }
  if (hLvl <= 5) {
    return (
      <g>
        <path d="M 2 22 L 2 7 L 7 2 L 22 2" fill="none" stroke={`url(#${metalId})`} strokeWidth="2.5" strokeLinecap="square" />
        <path d="M 6 15 L 6 8 L 8 6 L 15 6" fill="none" stroke={secondary} strokeWidth="1" />
        <circle cx="6" cy="6" r="2.2" fill={accent} stroke={secondary} strokeWidth="0.6" />
      </g>
    );
  }
  if (hLvl <= 9) {
    return (
      <g>
        <path d="M 1.5 27 L 1.5 8 L 8 1.5 L 27 1.5" fill="none" stroke={`url(#${metalId})`} strokeWidth="3.1" strokeLinecap="round" />
        <path d="M 6.5 21 C 6.5 12 12 6.5 21 6.5" fill="none" stroke={accent} strokeWidth="1.3" />
        <polygon points="6.8,1.8 11.6,6.8 6.8,11.8 1.8,6.8" fill={accent} stroke={secondary} strokeWidth="0.85" />
        <circle cx="6.8" cy="6.8" r="1.4" fill="#FFFDF5" />
      </g>
    );
  }
  // X..XII (4y, 5y, 10y): Imperial chronicle bastion corners
  const isDecade = hLvl === 12;
  return (
    <g>
      <path d="M 1 32 L 1 9.5 Q 1 1 9.5 1 L 32 1" fill="none" stroke={`url(#${metalId})`} strokeWidth={isDecade ? '3.9' : '3.4'} strokeLinecap="round" />
      <path d="M 6.5 25 L 6.5 11.5 L 11.5 6.5 L 25 6.5" fill="none" stroke={isDecade ? '#FFFFFF' : secondary} strokeWidth="1.25" />
      <polygon
        points="7.2,0.5 9.2,5.2 14,7.2 9.2,9.2 7.2,14 5.2,9.2 0.5,7.2 5.2,5.2"
        fill={isDecade ? '#FFFFFF' : secondary}
        stroke={accent}
        strokeWidth="0.85"
      />
      <circle cx="7.2" cy="7.2" r="2.2" fill={accent} />
      {isDecade && <circle cx="7.2" cy="7.2" r="0.9" fill="#FFFFFF" />}
    </g>
  );
};

/**
 * Centered top apex crest for elevated Prestige, Leader/Master, Subscriber,
 * Alpha/Beta, Active Days (I..VII), and Account Age (I..XII) cards.
 */
export const PrestigeApexCrestSvg: React.FC<{
  frame: ProfileFrameDefinition;
  metalId: string;
  jewelId: string;
}> = ({ frame, metalId, jewelId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[18px] sm:-top-[21px] z-20 flex items-center justify-center"
    >
      <svg viewBox="0 0 120 34" className="w-[96px] h-[28px] sm:w-[118px] sm:h-[34px] overflow-visible">
        {style === 'lider_sovereign' && (
          <g>
            {/* Sovereign Command Twin Wings + Sapphire Arch Keystone Crest */}
            <path d="M 18 28 C 28 16 40 14 50 20 C 40 24 29 27 18 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 102 28 C 92 16 80 14 70 20 C 80 24 91 27 102 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 38 28 L 46 14 L 54 19 L 60 6 L 66 19 L 74 14 L 82 28 Q 60 22 38 28 Z" fill={`url(#${metalId})`} stroke="#FFF8D8" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="60,1 64.2,7.5 60,14 55.8,7.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.9" />
            <circle cx="46" cy="13.5" r="2" fill={secondary} />
            <circle cx="74" cy="13.5" r="2" fill={secondary} />
          </g>
        )}

        {style === 'celestial_crown' && (
          <g>
            {/* Master III Celestial Crown: Twin Winged Arch + 5-Point Sovereign Crown + Center Cabochon */}
            <path d="M 30 27 A 30 21 0 0 1 90 27" fill="none" stroke={secondary} strokeWidth="1.1" strokeDasharray="3 2" />
            <path d="M 16 28 C 26 15 39 12 50 19 C 39 24 27 27 16 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 104 28 C 94 15 81 12 70 19 C 81 24 93 27 104 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path
              d="M 35 28 L 42 12.5 L 51 19 L 60 4.5 L 69 19 L 78 12.5 L 85 28 Q 60 22 35 28 Z"
              fill={`url(#${metalId})`}
              stroke={secondary}
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <polygon points="60,0 64,6 60,12 56,6" fill={`url(#${jewelId})`} stroke={secondary} strokeWidth="0.85" />
            <circle cx="42" cy="12" r="1.9" fill={secondary} />
            <circle cx="78" cy="12" r="1.9" fill={secondary} />
            <circle cx="60" cy="20.5" r="3.1" fill={accent} stroke={secondary} strokeWidth="0.85" />
          </g>
        )}

        {style === 'mestre_grand_2' && (
          <g>
            {/* Master II: Imperial Sapphire & Electrum 5-point Diadem + Laurels */}
            <path d="M 28 26 A 32 22 0 0 1 92 26" fill="none" stroke={secondary} strokeWidth="1.2" strokeDasharray="3 2" />
            <path d="M 14 28 C 24 14 38 11 50 19 C 38 24 26 27 14 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
            <path d="M 106 28 C 96 14 82 11 70 19 C 82 24 94 27 106 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
            <path d="M 33 28 L 41 12 L 50 19 L 60 4 L 70 19 L 79 12 L 87 28 Q 60 22 33 28 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.05" strokeLinejoin="round" />
            <polygon points="60,-1 64.5,5.5 60,12 55.5,5.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.9" />
            <circle cx="60" cy="20" r="3.4" fill={accent} stroke="#FFFFFF" strokeWidth="0.9" />
          </g>
        )}

        {style === 'mestre_supreme_1' && (
          <g>
            {/* Master I Supreme Heirloom: Double Aureole, Radiant Rays, Grand Wings, 7-Point Diamond Crown */}
            <path d="M 20 27 A 40 31 0 0 1 100 27" fill="none" stroke="#FFFFFF" strokeWidth="1.25" strokeOpacity="0.9" />
            <path d="M 28 27 A 32 24 0 0 1 92 27" fill="none" stroke={primary} strokeWidth="1.15" strokeDasharray="3.5 2.5" />
            <g stroke="#FFFDF5" strokeWidth="1.3" strokeLinecap="round">
              <line x1="60" y1="2" x2="60" y2="-10" />
              <line x1="48" y1="5" x2="40" y2="-5" />
              <line x1="72" y1="5" x2="80" y2="-5" />
              <line x1="38" y1="11" x2="27" y2="2" />
              <line x1="82" y1="11" x2="93" y2="2" />
            </g>
            <path d="M 2 30 C 14 10 32 6 48 18 C 34 25 18 29 2 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
            <path d="M 118 30 C 106 10 88 6 72 18 C 86 25 102 29 118 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
            <path d="M 27 29 L 33 14 L 42 20 L 49 8 L 55 17 L 60 0 L 65 17 L 71 8 L 78 20 L 87 14 L 93 29 Q 60 22 27 29 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.25" strokeLinejoin="round" />
            <circle cx="49" cy="7.5" r="2.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.8" />
            <circle cx="71" cy="7.5" r="2.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.8" />
            <polygon points="60,-9.5 63.2,-3 70,0 63.2,3 60,9.5 56.8,3 50,0 56.8,-3" fill="#FFFFFF" stroke={primary} strokeWidth="0.85" className="tevok-frame-sparkle" />
            <polygon points="60,14 64.8,20.5 60,26.5 55.2,20.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.95" />
          </g>
        )}

        {style === 'subscriber_editorial' && (
          <g>
            {/* Editorial Bookmark Arch & Satin Laurel Crest */}
            <path d="M 28 28 C 36 18 45 15 53 21 C 45 25 36 27 28 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path d="M 92 28 C 84 18 75 15 67 21 C 75 25 84 27 92 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
            <path d="M 48 8 L 72 8 L 72 24 L 60 31 L 48 24 Z" fill={`url(#${metalId})`} stroke="#FFF8DE" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="60,12 64.5,18 60,24 55.5,18" fill={innerTrack} stroke="#FFF8DE" strokeWidth="0.85" />
          </g>
        )}

        {style === 'subscriber_imperial' && (
          <g>
            {/* Safira Imperial: Faceted Sapphire Diadem Crown + Platinum Wings */}
            <path d="M 14 29 C 24 14 38 10 50 18 C 38 24 26 27 14 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 106 29 C 96 14 82 10 70 18 C 82 24 94 27 106 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 35 28 L 43 13 L 52 19 L 60 4 L 68 19 L 77 13 L 85 28 Q 60 22 35 28 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.1" strokeLinejoin="round" />
            <polygon points="60,0 64.5,7 60,13.5 55.5,7" fill={primary} stroke="#FFFFFF" strokeWidth="0.9" />
            <polygon points="60,15 64.5,20.5 60,26 55.5,20.5" fill={accent} stroke="#FFFFFF" strokeWidth="0.85" />
          </g>
        )}

        {style === 'community_alpha_relic' && (
          <g>
            {/* Alpha Test Pioneer Heraldic Crest */}
            <path d="M 28 26 A 32 22 0 0 1 92 26" fill="none" stroke={accent} strokeWidth="1.1" strokeDasharray="3 2.5" />
            <path d="M 16 28 C 26 15 39 12 49 19 C 38 24 26 27 16 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 104 28 C 94 15 81 12 71 19 C 82 24 94 27 104 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.8" />
            <path d="M 46 8 L 74 8 L 74 20 C 74 28 60 32.5 60 32.5 C 60 32.5 46 28 46 20 Z" fill={`url(#${metalId})`} stroke="#FFF8D6" strokeWidth="1.15" />
            <text x="60" y="23.5" textAnchor="middle" fill={innerTrack} fontSize="13.5" fontWeight="800" fontFamily="serif">α</text>
          </g>
        )}

        {style === 'community_beta_seal' && (
          <g>
            {/* Beta Test Sentinel Octagon Shield */}
            <path d="M 22 27 C 32 16 42 14 50 20 C 40 24 31 26 22 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
            <path d="M 98 27 C 88 16 78 14 70 20 C 80 24 89 26 98 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
            <polygon points="50,7 70,7 74,17 60,31 46,17" fill={`url(#${metalId})`} stroke="#ECFEFF" strokeWidth="1.15" strokeLinejoin="round" />
            <text x="60" y="22.5" textAnchor="middle" fill={innerTrack} fontSize="13" fontWeight="800" fontFamily="serif">β</text>
          </g>
        )}

        {style === 'activity_constancy' && (() => {
          const lvl = frame.activityLevel ?? 1;
          if (lvl <= 2) {
            return (
              <g>
                <ellipse cx="55" cy="21" rx="4.5" ry="2.2" transform="rotate(-24 55 21)" fill={primary} stroke={innerTrack} strokeWidth="0.6" />
                <ellipse cx="65" cy="21" rx="4.5" ry="2.2" transform="rotate(24 65 21)" fill={primary} stroke={innerTrack} strokeWidth="0.6" />
                <circle cx="60" cy="22.5" r="2.6" fill={secondary} stroke={accent} strokeWidth="0.75" />
              </g>
            );
          }
          if (lvl <= 4) {
            return (
              <g>
                <path d="M 32 27 C 40 18 48 16 55 22 C 47 26 39 27 32 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.6" />
                <path d="M 88 27 C 80 18 72 16 65 22 C 73 26 81 27 88 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.6" />
                <circle cx="60" cy="20" r="6.8" fill={`url(#${metalId})`} stroke={secondary} strokeWidth="1" />
                <polygon points="60,15 63.5,20 60,25 56.5,20" fill={accent} stroke={secondary} strokeWidth="0.7" />
              </g>
            );
          }
          if (lvl <= 6) {
            return (
              <g>
                <g stroke={secondary} strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.9">
                  <line x1="60" y1="8" x2="60" y2="-2" />
                  <line x1="50" y1="11" x2="43" y2="3" />
                  <line x1="70" y1="11" x2="77" y2="3" />
                  {lvl === 6 && (
                    <>
                      <line x1="42" y1="16" x2="32" y2="10" />
                      <line x1="78" y1="16" x2="88" y2="10" />
                    </>
                  )}
                </g>
                <path d="M 22 28 C 32 15 43 13 53 20 C 43 25 33 27 22 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
                <path d="M 98 28 C 88 15 77 13 67 20 C 77 25 87 27 98 28 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.75" />
                <circle cx="60" cy="18" r="8.2" fill={`url(#${metalId})`} stroke="#FFFDF5" strokeWidth="1.15" />
                <polygon points="60,11.5 64.5,18 60,24.5 55.5,18" fill={accent} stroke="#FFFDF5" strokeWidth="0.75" />
              </g>
            );
          }
          // Activity VII (365 days) — Tree of Life Radiant Solar Crown
          return (
            <g>
              <path d="M 22 27 A 38 29 0 0 1 98 27" fill="none" stroke="#FFFDF0" strokeWidth="1.25" />
              <g stroke="#FFFDF0" strokeWidth="1.3" strokeLinecap="round">
                <line x1="60" y1="2" x2="60" y2="-10" />
                <line x1="49" y1="5" x2="41" y2="-5" />
                <line x1="71" y1="5" x2="79" y2="-5" />
                <line x1="39" y1="11" x2="28" y2="2" />
                <line x1="81" y1="11" x2="92" y2="2" />
              </g>
              <path d="M 6 29 C 18 11 35 8 50 19 C 37 25 22 28 6 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
              <path d="M 114 29 C 102 11 85 8 70 19 C 83 25 98 28 114 29 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.85" />
              <path d="M 33 28 L 41 12 L 51 19 L 60 3 L 69 19 L 79 12 L 87 28 Q 60 22 33 28 Z" fill={`url(#${metalId})`} stroke="#FFFFFF" strokeWidth="1.15" strokeLinejoin="round" />
              <polygon points="60,-7 63,-1 69,2 63,5 60,11 57,5 51,2 57,-1" fill="#FFFFFF" stroke={accent} strokeWidth="0.8" className="tevok-frame-sparkle" />
              <circle cx="60" cy="20" r="3.6" fill={accent} stroke="#FFFFFF" strokeWidth="0.9" />
            </g>
          );
        })()}

        {style === 'history_chronicle' && (() => {
          const lvl = frame.historyLevel ?? 1;
          if (lvl <= 2) {
            return (
              <g>
                <circle cx="60" cy="21" r="4.8" fill={primary} stroke={secondary} strokeWidth="0.9" />
                <circle cx="60" cy="21" r="1.6" fill={secondary} />
              </g>
            );
          }
          if (lvl <= 5) {
            return (
              <g>
                <path d="M 42 26 L 49 16 L 71 16 L 78 26 Z" fill={`url(#${metalId})`} stroke={secondary} strokeWidth="0.9" />
                <polygon points="60,11 65.5,19 60,27 54.5,19" fill={`url(#${jewelId})`} stroke={secondary} strokeWidth="0.9" />
              </g>
            );
          }
          if (lvl <= 9) {
            return (
              <g>
                <path d="M 24 27 C 34 15 44 13 52 20 C 42 24 33 26 24 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
                <path d="M 96 27 C 86 15 76 13 68 20 C 78 24 87 26 96 27 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.7" />
                <circle cx="60" cy="18" r="9" fill={innerTrack} stroke={`url(#${metalId})`} strokeWidth="2.4" />
                <polygon points="60,11 64.2,18 60,25 55.8,18" fill={accent} stroke="#FFFDF5" strokeWidth="0.85" />
              </g>
            );
          }
          // X..XII (4y, 5y, 10y): Chronicle Imperial Relics
          const isDecade = lvl === 12;
          return (
            <g>
              <path d="M 18 27 A 42 32 0 0 1 102 27" fill="none" stroke={isDecade ? '#FFFFFF' : secondary} strokeWidth="1.25" />
              {isDecade && (
                <g stroke="#FFFDF2" strokeWidth="1.3" strokeLinecap="round">
                  <line x1="60" y1="1" x2="60" y2="-11" />
                  <line x1="48" y1="4" x2="40" y2="-6" />
                  <line x1="72" y1="4" x2="80" y2="-6" />
                  <line x1="37" y1="10" x2="26" y2="1" />
                  <line x1="83" y1="10" x2="94" y2="1" />
                </g>
              )}
              <path d="M 4 30 C 16 10 34 6 49 18 C 36 25 20 29 4 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
              <path d="M 116 30 C 104 10 86 6 71 18 C 84 25 100 29 116 30 Z" fill={`url(#${metalId})`} stroke={innerTrack} strokeWidth="0.9" />
              <path
                d="M 27 29 L 34 13 L 43 20 L 50 7 L 55 16 L 60 0 L 65 16 L 70 7 L 77 20 L 86 13 L 93 29 Q 60 22 27 29 Z"
                fill={`url(#${metalId})`}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <polygon
                points="60,-9.5 63.2,-3 70,0 63.2,3 60,9.5 56.8,3 50,0 56.8,-3"
                fill="#FFFFFF"
                stroke={accent}
                strokeWidth="0.85"
                className="tevok-frame-sparkle"
              />
              <circle cx="60" cy="20" r="3.8" fill={accent} stroke="#FFFFFF" strokeWidth="0.95" />
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

/**
 * Midpoint side flank ornaments for high-tier Prestige cards.
 */
export const PrestigeSideFlankOrnament: React.FC<{
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;
  if (level < 4) return null;

  const renderSide = (side: 'left' | 'right') => {
    const posClass = side === 'left' ? '-left-[7px]' : '-right-[7px] -scale-x-100';
    return (
      <svg
        key={side}
        viewBox="0 0 18 84"
        aria-hidden="true"
        className={`pointer-events-none absolute ${posClass} top-1/2 -translate-y-1/2 z-20 ${
          level >= 6 ? 'w-4 h-20' : 'w-3.5 h-14'
        } overflow-visible`}
      >
        <path
          d={level >= 6 ? 'M 13 6 C 0 20 0 32 9 42 C 0 52 0 64 13 78' : 'M 11 16 C 2 26 2 34 9 42 C 2 50 2 58 11 68'}
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth={level >= 6 ? '2.7' : '2.1'}
          strokeLinecap="round"
        />
        <ellipse cx="6.2" cy="24" rx="2.1" ry="4.5" transform="rotate(14 6.2 24)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <ellipse cx="6.2" cy="60" rx="2.1" ry="4.5" transform="rotate(-14 6.2 60)" fill={primary} stroke={innerTrack} strokeWidth="0.4" />
        <polygon points="9,35 14.5,42 9,49 3.5,42" fill={secondary} stroke={accent} strokeWidth="0.9" />
        <circle cx="9" cy="42" r="2.1" fill={accent} />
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
 * Photo Medallion Bezel accents strictly positioned outside the photo (`r >= 46.8`).
 * Zero color tints, overlays, or filters touch portrait pixels.
 */
export const PrestigePhotoBezelAccentsSvg: React.FC<{
  frame: ProfileFrameDefinition;
  metalId: string;
}> = ({ frame, metalId }) => {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;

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
      {level >= 5 && (
        <circle
          cx="50"
          cy="50"
          r={level >= 6 ? 53.0 : 51.6}
          fill="none"
          stroke={level >= 6 ? '#FFFFFF' : primary}
          strokeOpacity={level >= 6 ? 0.72 : 0.48}
          strokeWidth={level >= 6 ? 1.1 : 0.85}
          strokeDasharray={level >= 6 ? '6 3 1.5 3' : '4 3'}
        />
      )}

      {level <= 2 ? (
        <circle cx="50" cy="3.0" r={level === 2 ? 2.4 : 1.9} fill={secondary} stroke={accent} strokeWidth="0.65" />
      ) : (
        <>
          {cardinals.map(([cx, cy, rot]) => (
            <g key={rot} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <polygon
                points={level >= 6 ? '0,-6.0 3.6,0 0,4.0 -3.6,0' : '0,-4.4 2.8,0 0,3.1 -2.8,0'}
                fill={level >= 6 ? '#FFFFFF' : `url(#${metalId})`}
                stroke={accent}
                strokeWidth="0.85"
              />
              <circle cx="0" cy="-0.4" r="1.25" fill={accent} />
            </g>
          ))}
          {level >= 4 &&
            diagPts.map(([dx, dy], i) => (
              <circle
                key={i}
                cx={dx}
                cy={dy}
                r={level >= 6 ? 2.3 : 1.8}
                fill={secondary}
                stroke={innerTrack}
                strokeWidth="0.55"
              />
            ))}
        </>
      )}
    </g>
  );
};

/**
 * 19 bespoke SVG icons for Active Days (`Atividade I..VII`) and Account Age (`História I..XII`).
 */
export const PrestigeAchievementIconSvg: React.FC<{
  iconKey: PrestigeAchievementIconKey;
  className?: string;
}> = ({ iconKey, className = 'w-4 h-4' }) => {
  switch (iconKey) {
    case 'act_sprout':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 20V10" />
          <path d="M12 14c-3.5 0-5.5-2-5.5-5 3 0 5.5 1.8 5.5 5Z" />
          <path d="M12 11c0-3 2.5-5 5.5-5 0 3-2 5-5.5 5Z" />
          <path d="M7 20h10" />
        </svg>
      );
    case 'act_seed_sun':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M12 2v1.5M6.5 4.5l1 1M17.5 4.5l-1 1M12 12v8" />
          <path d="M7.5 17c1.8-2 3.2-2 4.5 0 1.3-2 2.7-2 4.5 0" />
        </svg>
      );
    case 'act_branch':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 20c3-4 6-9 12-15" />
          <path d="M10 15c-2.5 0-4.2-1.5-4.5-3.8 2.4-.2 4.2 1.2 4.5 3.8Z" />
          <path d="M14 10c2.5 0 4.2 1.5 4.5 3.8-2.4.2-4.2-1.2-4.5-3.8Z" />
          <path d="M15 6c-2.2 0-3.5-1.2-3.8-3.2 2-.2 3.5 1 3.8 3.2Z" />
        </svg>
      );
    case 'act_river_tree':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 15V6" />
          <circle cx="12" cy="7" r="4.2" />
          <path d="M4 18c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0" />
          <path d="M5 21c2.5-1.2 5-1.2 7 0s4.5 1.2 7 0" />
        </svg>
      );
    case 'act_olive_crown':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 19c-3-2-4.5-5.5-4-9.5C6.5 9.5 8.5 11.5 9 14" />
          <path d="M16 19c3-2 4.5-5.5 4-9.5-2.5 0-4.5 2-5 4.5" />
          <circle cx="12" cy="8" r="3" />
          <path d="M9 20h6" />
        </svg>
      );
    case 'act_solar_bloom':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
        </svg>
      );
    case 'act_eternal_sun':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 15.5V8.5" />
          <path d="M12 11c-2.5 0-4-1.4-4-3.5 2 0 4 1.2 4 3.5Z" />
          <path d="M12 11c2.5 0 4-1.4 4-3.5-2 0-4 1.2-4 3.5Z" />
          <path d="M9 17.5h6" />
        </svg>
      );
    case 'hist_scroll_seal':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 4h10a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" />
          <path d="M8 9h8M8 13h5" />
          <circle cx="15.5" cy="15.5" r="2" />
        </svg>
      );
    case 'hist_quill_wax':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M19 4c-5 0-9 4-10 10l-3 5 5-3c6-1 10-5 10-10 0-.8-.7-2-2-2Z" />
          <path d="M5 20h14" />
        </svg>
      );
    case 'hist_hourglass':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 3h12M6 21h12" />
          <path d="M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4" />
        </svg>
      );
    case 'hist_medallion':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="13" r="6.5" />
          <path d="M9 3h6l-1.5 4h-3L9 3Z" />
          <path d="M12 10v3l2 1.5" />
        </svg>
      );
    case 'hist_keystone':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 4h12l2 5-8 11-8-11 2-5Z" />
          <path d="M12 8v7" />
          <path d="M9 11h6" />
        </svg>
      );
    case 'hist_sundial':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 17a8 8 0 0 1 16 0H4Z" />
          <path d="M12 17l4-8M7 20h10" />
        </svg>
      );
    case 'hist_pillar_1':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7 4h10M8 7v10M12 7v10M16 7v10M6 20h12" />
          <path d="M11 3l1-1 1 1" />
        </svg>
      );
    case 'hist_heraldic_2':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" />
          <path d="M10 9v6M14 9v6" />
        </svg>
      );
    case 'hist_arch_3':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 20V11a7 7 0 0 1 14 0v9" />
          <path d="M9 20v-8a3 3 0 0 1 6 0v8" />
          <path d="M3 20h18" />
        </svg>
      );
    case 'hist_compass_4':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case 'hist_crown_5':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 17L6 8l4 4 2-6 2 6 4-4 2 9H4Z" />
          <path d="M5 20h14" />
        </svg>
      );
    case 'hist_decade_relic':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="12" cy="5.5" rx="6" ry="2" />
          <path d="M4 18L6 10l4 3.5 2-4.5 2 4.5 4-3.5 2 8H4Z" />
          <path d="M5 21h14" />
        </svg>
      );
  }
};

export const UnifiedAchievementIconSvg: React.FC<{
  iconKey: string;
  className?: string;
}> = ({ iconKey, className = 'w-4 h-4' }) => {
  if (iconKey.startsWith('act_') || iconKey.startsWith('hist_')) {
    return (
      <PrestigeAchievementIconSvg
        iconKey={iconKey as PrestigeAchievementIconKey}
        className={className}
      />
    );
  }
  return (
    <DonorAchievementIconSvg
      iconKey={iconKey as DonorAchievementIconKey}
      className={className}
    />
  );
};
