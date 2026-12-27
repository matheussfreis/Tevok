/**
 * Pure Rank-page view-model and progressive disclosure state helpers.
 * Zero Firebase / DOM dependencies so all business invariants are unit-testable.
 */

import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import type { LeaderboardLoadResult } from '../services/leaderboardService';
import type { TeolearnState } from '../types/teolearn';
import {
  getAllRankingMedals,
  getRankingMedalForPosition,
  getRankingTier,
  LEADERBOARD_MAX_ENTRIES,
  type RankingMedal,
  type RankingTierId,
} from './leaderboard';
import { buildRealProfileStats } from './profileStats';

export type RankDisclosureKey =
  | 'requirements'
  | 'stats'
  | 'history'
  | 'medals'
  | 'allRanks';

export type RankDisclosureState = Record<RankDisclosureKey, boolean>;

export function createInitialRankDisclosureState(): RankDisclosureState {
  return {
    requirements: false,
    stats: false,
    history: false,
    medals: false,
    allRanks: false,
  };
}

export function toggleRankDisclosureSection(
  prev: RankDisclosureState,
  key: RankDisclosureKey,
): RankDisclosureState {
  return {
    ...prev,
    [key]: !prev[key],
  };
}

export interface RankOverviewSummary {
  readonly isInTop100: boolean;
  readonly currentPosition: number | null;
  readonly positionHeadline: string;
  readonly positionSubtitle: string;
  readonly currentTier: RankingTierId | null;
  readonly currentRankingMedal: RankingMedal | null;
  readonly historicalBestPosition: number | null;
  readonly historicalBestMedal: RankingMedal | null;
  readonly xp: number;
  readonly rankBadgeLabel: string;
  readonly rankFullTitle: string;
  readonly rankLevelOrderIndex: number;
  readonly rankLevelNumber: number;
  readonly nextTitle: string;
  readonly nextSubLevelLabel: string;
  readonly xpRemainingToNext: number;
  readonly progressPercent: number;
  readonly unlockedAchievementsCount: number;
  readonly totalAchievementsCount: number;
  readonly isAnonymousInRanking: boolean;
  readonly studyDays: number;
  readonly streakDays: number;
  readonly bestStreakDays: number;
  readonly chaptersRead: number;
  readonly lessonsCompleted: number;
  readonly accuracyPercent: number;
}

/**
 * Builds an honest, strict top-to-bottom Rank summary.
 * Crucially separates *current* live Top 100 position/medal from
 * *historical* best position/medal so an unranked profile is never misrepresented.
 */
export function buildRankOverviewSummary(
  state: TeolearnState,
  leaderboardResult: LeaderboardLoadResult | null,
): RankOverviewSummary {
  const level = evaluateRankProgress(state);
  const stats = buildRealProfileStats(state);
  const xp = Math.max(0, Math.floor(state.xp ?? 0));

  const livePos = leaderboardResult?.currentUserEntry?.position ?? null;
  const isInTop100 =
    typeof livePos === 'number' &&
    Number.isFinite(livePos) &&
    livePos >= 1 &&
    livePos <= LEADERBOARD_MAX_ENTRIES;

  const currentPosition = isInTop100 ? Math.floor(livePos) : null;
  const currentTier = currentPosition !== null ? getRankingTier(currentPosition) : null;
  const currentRankingMedal =
    currentPosition !== null ? getRankingMedalForPosition(currentPosition) : null;

  const rawBest = state.profile.bestRankingPosition;
  const historicalBestPosition =
    typeof rawBest === 'number' &&
    Number.isFinite(rawBest) &&
    rawBest >= 1 &&
    rawBest <= LEADERBOARD_MAX_ENTRIES
      ? Math.floor(rawBest)
      : null;

  const historicalBestMedal =
    historicalBestPosition !== null
      ? getRankingMedalForPosition(historicalBestPosition)
      : null;

  const hasLoadedRanking = leaderboardResult !== null;
  const positionHeadline = currentPosition !== null
    ? `${currentPosition}º lugar`
    : hasLoadedRanking
    ? 'Fora do Top 100'
    : 'Aguardando leitura';

  const positionSubtitle = currentPosition !== null
    ? 'Sua posição atual entre os 100 melhores perfis'
    : hasLoadedRanking
    ? 'Continue acumulando XP para entrar entre os 100 melhores'
    : 'Consultando fila local do ranking';

  const isAnonymousInRanking = state.profile.rankingVisibility === 'anonymous';

  return {
    isInTop100,
    currentPosition,
    positionHeadline,
    positionSubtitle,
    currentTier,
    currentRankingMedal,
    historicalBestPosition,
    historicalBestMedal,
    xp,
    rankBadgeLabel: level.badgeLabel,
    rankFullTitle: level.fullTitle,
    rankLevelOrderIndex: level.orderIndex,
    rankLevelNumber: level.level,
    nextTitle: level.nextTitle,
    nextSubLevelLabel: level.nextSubLevelLabel,
    xpRemainingToNext:
      level.nextSubLevelLabel === 'Patamar máximo' ? 0 : Math.max(0, level.nextMin - xp),
    progressPercent: Math.max(0, Math.min(100, level.progressPercent)),
    unlockedAchievementsCount: state.unlockedAchievementIds.length,
    totalAchievementsCount: ALL_ACHIEVEMENTS.length,
    isAnonymousInRanking,
    studyDays: stats.accumulatedStudyDays,
    streakDays: stats.currentStreakDays,
    bestStreakDays: stats.bestStreakDays,
    chaptersRead: stats.chaptersRead,
    lessonsCompleted: stats.lessonsCompleted,
    accuracyPercent: stats.quiz.accuracyPercent,
  };
}

export interface RankingMedalGuideItem {
  readonly id: string;
  readonly rangeLabel: string;
  readonly title: string;
  readonly description: string;
}

export function buildRankingMedalsGuide(): readonly RankingMedalGuideItem[] {
  const all = getAllRankingMedals();
  const top1 = all.find((m) => m.id === 'pos_1');
  const top2 = all.find((m) => m.id === 'pos_2');
  const top3 = all.find((m) => m.id === 'pos_3');
  const top10 = all.find((m) => m.id === 'top_10');
  const top20 = all.find((m) => m.id === 'top_20');
  const top50 = all.find((m) => m.id === 'top_50');
  const top100 = all.find((m) => m.id === 'top_100');

  return [
    {
      id: 'podium',
      rangeLabel: '1º ao 3º',
      title: `${top1?.label ?? '1º'}, ${top2?.label ?? '2º'} e ${top3?.label ?? '3º'}`,
      description: 'Medalhas individuais exclusivas para o pódio global de XP.',
    },
    {
      id: 'individual_top9',
      rangeLabel: '4º ao 9º',
      title: 'Medalhas individuais (4º ao 9º Lugar)',
      description: 'Cada posição do 4º ao 9º possui sua própria medalha numérica.',
    },
    {
      id: 'band_top20',
      rangeLabel: '10º ao 19º',
      title: `${top10?.label ?? 'Top 10'} e ${top20?.label ?? 'Top 20'}`,
      description: 'Reconhece os perfis classificados entre os 20 maiores em XP.',
    },
    {
      id: 'band_top50',
      rangeLabel: '20º ao 49º',
      title: top50?.label ?? 'Top 50',
      description: 'Reconhece os perfis entre a 20ª e a 49ª colocação global.',
    },
    {
      id: 'band_top100',
      rangeLabel: '50º ao 100º',
      title: top100?.label ?? 'Top 100',
      description: 'Marca a entrada oficial na lista dos 100 melhores perfis.',
    },
  ];
}
