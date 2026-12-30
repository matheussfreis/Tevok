import React from 'react';
import {
  Award,
  Crown,
  Gem,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getRankCategorySpec,
  type ComputedRankDivision,
} from '../utils/rankSystem';

interface RankEmblemProps {
  /** Category title or full rank title (e.g., "Ouro" or "Ouro III"). */
  rankTitle: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

function pickRankIcon(categoryId: string, className: string) {
  switch (categoryId) {
    case 'mestre':
      return <Crown className={className} aria-hidden="true" />;
    case 'lider':
      return <Star className={`${className} fill-current`} aria-hidden="true" />;
    case 'diamante':
    case 'platina':
      return <Gem className={className} aria-hidden="true" />;
    case 'ouro':
    case 'prata':
      return <Award className={className} aria-hidden="true" />;
    case 'bronze':
      return <Sparkles className={className} aria-hidden="true" />;
    default:
      return <Shield className={className} aria-hidden="true" />;
  }
}

export const RankEmblem: React.FC<RankEmblemProps> = ({
  rankTitle,
  size = 'md',
  className = '',
}) => {
  const spec = getRankCategorySpec(rankTitle);
  const sizeStyles =
    size === 'xs'
      ? { box: 'w-6 h-6 rounded-lg', icon: 'w-3.5 h-3.5' }
      : size === 'sm'
        ? { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4' }
        : size === 'lg'
          ? { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7' }
          : { box: 'w-11 h-11 rounded-xl', icon: 'w-5 h-5' };

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 border bg-gradient-to-br shadow-sm ${spec.theme.emblemRingClass} ${spec.theme.emblemBgClass} ${sizeStyles.box} ${className}`}
      aria-hidden="true"
    >
      {pickRankIcon(spec.id, sizeStyles.icon)}
    </span>
  );
};

interface RankPillProps {
  rankTitle: string;
  compact?: boolean;
  className?: string;
}

export const RankPill: React.FC<RankPillProps> = ({
  rankTitle,
  compact = false,
  className = '',
}) => {
  const spec = getRankCategorySpec(rankTitle);
  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px] rounded-lg' : 'px-2.5 py-1 text-xs rounded-xl'
      } ${spec.theme.pillClass} ${className}`}
    >
      {pickRankIcon(spec.id, compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0')}
      <span>{rankTitle}</span>
    </span>
  );
};

interface RankIndividualCardProps {
  title: string;
  divisionRoman: string;
  fullTitle: string;
  xp: number;
  progressPercent: number;
  xpRemainingToNext: number;
  nextSubLevelLabel: string;
  isMaxed?: boolean;
  /** Optional click handler to open full Ranks screen */
  onClick?: () => void;
  /** Optional compact mode for tight profile cards */
  variant?: 'card' | 'hero';
  testId?: string;
}

export const RankIndividualCard: React.FC<RankIndividualCardProps> = ({
  title,
  divisionRoman,
  fullTitle,
  xp,
  progressPercent,
  xpRemainingToNext,
  nextSubLevelLabel,
  isMaxed = false,
  onClick,
  variant = 'card',
  testId = 'rank-individual-card',
}) => {
  const spec = getRankCategorySpec(title);
  const clampedPct = Math.max(0, Math.min(100, Math.round(progressPercent)));
  const isHero = variant === 'hero';

  const content = (
    <div
      data-testid={testId}
      className={`rounded-2xl border transition-all ${
        isHero
          ? `bg-gradient-to-br ${spec.theme.darkCardClass} ${spec.theme.cardBorderClass} p-4 sm:p-5 text-white shadow-lg`
          : `bg-gradient-to-br ${spec.theme.darkCardClass} ${spec.theme.cardBorderClass} p-4 text-white shadow-sm hover:brightness-105`
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <RankEmblem rankTitle={fullTitle} size={isHero ? 'lg' : 'md'} />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300/90">
                Rank individual
              </span>
              <span className="text-[10px] text-slate-400">·</span>
              <span className="text-[10px] font-mono text-slate-300">
                Cat. {spec.rank}/8
              </span>
            </div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className={`font-editorial font-semibold leading-tight text-white ${isHero ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>
                {title}
              </span>
              <span
                className="font-mono text-sm font-bold tracking-wider px-2 py-0.5 rounded-lg bg-white/10 border border-white/15"
                style={{ color: spec.theme.highlightHex }}
              >
                {divisionRoman}
              </span>
            </div>
            <div className="flex items-center gap-1 pt-0.5" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className="h-1 w-3 rounded-full transition-opacity"
                  style={{
                    backgroundColor:
                      i < spec.theme.prestigeLevel ? spec.theme.highlightHex : 'rgba(255,255,255,0.16)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0 space-y-0.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">XP acumulado</div>
          <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#F2D078]">
            {xp.toLocaleString('pt-BR')}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${spec.theme.barClass} transition-all duration-500`}
            style={{ width: `${Math.max(clampedPct > 0 ? 3 : 0, clampedPct)}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          {isMaxed || nextSubLevelLabel === 'Patamar máximo' ? (
            <span className="font-semibold text-emerald-300">
              Patamar máximo alcançado · Mestre I
            </span>
          ) : (
            <span>
              Faltam{' '}
              <strong className="font-mono tabular-nums text-white">
                {xpRemainingToNext.toLocaleString('pt-BR')} XP
              </strong>{' '}
              para <strong className="text-[#F5DC8E]">{nextSubLevelLabel}</strong>
            </span>
          )}
          <span className="font-mono font-semibold tabular-nums text-slate-200">
            {clampedPct}%
          </span>
        </div>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#DFB858] cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return content;
};

export function formatRankForShare(resolved: Pick<ComputedRankDivision, 'fullTitle'>): string {
  return resolved.fullTitle;
}
