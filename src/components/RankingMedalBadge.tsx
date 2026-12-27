import React from 'react';
import { Award, Crown, Medal, Trophy } from 'lucide-react';
import type { RankingMedal } from '../utils/leaderboard';

interface RankingMedalBadgeProps {
  medal: RankingMedal;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

function getMedalPalette(medal: RankingMedal): {
  surface: string;
  icon: React.ReactNode;
} {
  switch (medal.id) {
    case 'pos_1':
      return {
        surface:
          'bg-gradient-to-r from-[#C89E3C]/25 to-[#F1D37A]/20 border-[#E5C158]/60 text-[#F5D985] dark:text-[#F5D985]',
        icon: <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'pos_2':
      return {
        surface:
          'bg-slate-200/80 dark:bg-slate-400/15 border-slate-400/60 dark:border-slate-300/40 text-slate-800 dark:text-slate-100',
        icon: <Trophy className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'pos_3':
      return {
        surface:
          'bg-amber-700/15 dark:bg-amber-600/20 border-amber-600/50 text-amber-800 dark:text-amber-300',
        icon: <Medal className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'pos_4':
    case 'pos_5':
    case 'pos_6':
    case 'pos_7':
    case 'pos_8':
    case 'pos_9':
      return {
        surface:
          'bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-[#E2C16B]',
        icon: <Award className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'top_10':
    case 'top_20':
      return {
        surface:
          'bg-sky-500/10 border-sky-400/35 text-sky-800 dark:text-sky-300',
        icon: <Award className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'top_50':
      return {
        surface:
          'bg-emerald-500/10 border-emerald-400/35 text-emerald-800 dark:text-emerald-300',
        icon: <Award className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
    case 'top_100':
    default:
      return {
        surface:
          'bg-slate-500/10 border-slate-400/30 text-slate-700 dark:text-slate-300',
        icon: <Award className="w-3 h-3 shrink-0" aria-hidden="true" />,
      };
  }
}

export const RankingMedalBadge: React.FC<RankingMedalBadgeProps> = ({
  medal,
  size = 'sm',
  showLabel = true,
  className = '',
}) => {
  const palette = getMedalPalette(medal);
  const sizeClasses =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px] gap-1'
      : size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      title={medal.description}
      className={`inline-flex items-center rounded-lg border font-semibold whitespace-nowrap shrink-0 tabular-nums ${palette.surface} ${sizeClasses} ${className}`}
    >
      {palette.icon}
      {showLabel && <span>{medal.shortLabel}</span>}
    </span>
  );
};
