/**
 * Pure Top 100 global ranking, position medals, deterministic tie-breaking,
 * privacy anonymization, and public profile projection engine for Tevok.
 *
 * Strictly side-effect free (zero Firebase or browser dependencies) so every
 * business rule can be rigorously unit-tested under `node:test`.
 *
 * Notice: Rankings reflect study consistency and platform XP only — never
 * spiritual maturity, moral authority, or personal worth.
 */

import type { TeolearnState } from '../types/teolearn';
import { getUserTimeZone } from './localDate';
import {
  computeDaysSinceCreation,
  formatCreationAgeLabel,
  resolveProfileAvatar,
  resolveProfileCreationDateLabel,
  type ResolvedProfileAvatar,
} from './profileIdentity';
import { computeAccumulatedStudyDays } from './profileStats';
import { isSafeProfilePhotoUrl, MAX_RANKING_THUMB_DATA_URL_LEN } from './profilePhoto';
import { isSafeEquippedFrameId } from './profileFrames';

export const LEADERBOARD_MAX_ENTRIES = 100;
export const ANONYMOUS_DISPLAY_NAME = 'Perfil anônimo';
export const ANONYMOUS_AVATAR_ID = 'anonymous';

export type RankingVisibility = 'visible' | 'anonymous';

export type RankingTierId = 'top_3' | 'top_9' | 'top_20' | 'top_50' | 'top_100';

export type RankingMedalId =
  | 'pos_1'
  | 'pos_2'
  | 'pos_3'
  | 'pos_4'
  | 'pos_5'
  | 'pos_6'
  | 'pos_7'
  | 'pos_8'
  | 'pos_9'
  | 'top_10'
  | 'top_20'
  | 'top_50'
  | 'top_100';

export interface RankingMedal {
  readonly id: RankingMedalId;
  readonly label: string;
  readonly shortLabel: string;
  readonly tier: RankingTierId;
  readonly description: string;
  readonly minPosition: number;
  readonly maxPosition: number;
}

export interface RankingTierMeta {
  readonly id: RankingTierId;
  readonly title: string;
  readonly subtitle: string;
  readonly rangeLabel: string;
  readonly minPosition: number;
  readonly maxPosition: number;
}

export interface LeaderboardPublicStats {
  readonly readChapters: number;
  readonly completedLessons: number;
  readonly achievements: number;
  readonly streakDays: number;
  readonly studyDays: number;
}

/**
 * Strictly non-PII record stored in `/leaderboard_entries/{entryId}`.
 * Note: `ownerUid` is omitted from `PublicLeaderboardEntry` UI projections.
 */
export interface RawLeaderboardEntry {
  readonly entryId: string;
  readonly displayName: string;
  readonly avatarId: string;
  readonly photoUrl?: string;
  readonly isAnonymous: boolean;
  readonly xp: number;
  readonly rankBadgeLabel: string;
  readonly rankTitle: string;
  readonly createdAtIso: string;
  readonly createdLocalDate?: string;
  readonly bestRankingPosition?: number;
  readonly bestRankingMedalId?: string;
  readonly publicStats?: LeaderboardPublicStats;
  readonly featuredAchievementIds?: string[];
  readonly equippedFrameId?: string;
  readonly updatedAtIso?: string;
}

/**
 * Safe public projection passed into UI components & participant modal.
 * Guaranteed zero email, zero UID, zero profile slot, zero auth metadata.
 */
export interface PublicLeaderboardEntry {
  readonly position: number;
  readonly displayName: string;
  readonly avatar: ResolvedProfileAvatar;
  readonly photoUrl: string | null;
  readonly equippedFrameId?: string | null;
  readonly isAnonymous: boolean;
  readonly isCurrentUser: boolean;
  readonly xp: number;
  readonly rankBadgeLabel: string;
  readonly rankTitle: string;
  readonly tier: RankingTierId;
  readonly currentMedal: RankingMedal;
  readonly bestMedal: RankingMedal | null;
  readonly bestPosition: number | null;
  readonly createdAtIso: string;
  readonly createdLocalDate?: string;
  readonly joinedDateLabel: string;
  readonly accountAgeLabel: string;
  readonly accountAgeDays: number | null;
  readonly publicStats: LeaderboardPublicStats | null;
  readonly featuredAchievementIds: string[];
}

export const ANONYMOUS_AVATAR: ResolvedProfileAvatar = {
  id: ANONYMOUS_AVATAR_ID,
  label: 'Perfil anônimo',
  symbol: '👤',
  accent: '#64748B',
  isFallback: false,
};

export const RANKING_TIERS: readonly RankingTierMeta[] = [
  {
    id: 'top_3',
    title: 'Pódio Top 3',
    subtitle: 'Três primeiras posições por experiência de estudo',
    rangeLabel: '1º ao 3º',
    minPosition: 1,
    maxPosition: 3,
  },
  {
    id: 'top_9',
    title: 'Destaque Top 9',
    subtitle: 'Posições individuais entre 4º e 9º lugar',
    rangeLabel: '4º ao 9º',
    minPosition: 4,
    maxPosition: 9,
  },
  {
    id: 'top_20',
    title: 'Top 20',
    subtitle: 'Estudantes posicionados entre 10º e 19º lugar',
    rangeLabel: '10º ao 19º',
    minPosition: 10,
    maxPosition: 19,
  },
  {
    id: 'top_50',
    title: 'Top 50',
    subtitle: 'Estudantes posicionados entre 20º e 49º lugar',
    rangeLabel: '20º ao 49º',
    minPosition: 20,
    maxPosition: 49,
  },
  {
    id: 'top_100',
    title: 'Top 100',
    subtitle: 'Estudantes posicionados entre 50º e 100º lugar',
    rangeLabel: '50º ao 100º',
    minPosition: 50,
    maxPosition: 100,
  },
] as const;

const INDIVIDUAL_MEDAL_DESCRIPTIONS: Record<number, string> = {
  1: '1ª posição no ranking global de experiência de estudo do Tevok.',
  2: '2ª posição no ranking global de experiência de estudo do Tevok.',
  3: '3ª posição no ranking global de experiência de estudo do Tevok.',
  4: '4ª posição individual no ranking global do Tevok.',
  5: '5ª posição individual no ranking global do Tevok.',
  6: '6ª posição individual no ranking global do Tevok.',
  7: '7ª posição individual no ranking global do Tevok.',
  8: '8ª posição individual no ranking global do Tevok.',
  9: '9ª posição individual no ranking global do Tevok.',
};

const ALL_MEDALS: readonly RankingMedal[] = [
  { id: 'pos_1', label: '1º Lugar', shortLabel: '1º', tier: 'top_3', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[1], minPosition: 1, maxPosition: 1 },
  { id: 'pos_2', label: '2º Lugar', shortLabel: '2º', tier: 'top_3', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[2], minPosition: 2, maxPosition: 2 },
  { id: 'pos_3', label: '3º Lugar', shortLabel: '3º', tier: 'top_3', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[3], minPosition: 3, maxPosition: 3 },
  { id: 'pos_4', label: '4º Lugar', shortLabel: '4º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[4], minPosition: 4, maxPosition: 4 },
  { id: 'pos_5', label: '5º Lugar', shortLabel: '5º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[5], minPosition: 5, maxPosition: 5 },
  { id: 'pos_6', label: '6º Lugar', shortLabel: '6º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[6], minPosition: 6, maxPosition: 6 },
  { id: 'pos_7', label: '7º Lugar', shortLabel: '7º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[7], minPosition: 7, maxPosition: 7 },
  { id: 'pos_8', label: '8º Lugar', shortLabel: '8º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[8], minPosition: 8, maxPosition: 8 },
  { id: 'pos_9', label: '9º Lugar', shortLabel: '9º', tier: 'top_9', description: INDIVIDUAL_MEDAL_DESCRIPTIONS[9], minPosition: 9, maxPosition: 9 },
  { id: 'top_10', label: 'Top 10', shortLabel: 'Top 10', tier: 'top_20', description: 'Entre os 10 perfis com mais experiência de estudo.', minPosition: 10, maxPosition: 10 },
  { id: 'top_20', label: 'Top 20', shortLabel: 'Top 20', tier: 'top_20', description: 'Entre os 20 perfis com mais experiência de estudo.', minPosition: 11, maxPosition: 19 },
  { id: 'top_50', label: 'Top 50', shortLabel: 'Top 50', tier: 'top_50', description: 'Entre os 50 perfis com mais experiência de estudo.', minPosition: 20, maxPosition: 49 },
  { id: 'top_100', label: 'Top 100', shortLabel: 'Top 100', tier: 'top_100', description: 'Entre os 100 perfis com mais experiência de estudo.', minPosition: 50, maxPosition: 100 },
] as const;

export function getAllRankingMedals(): readonly RankingMedal[] {
  return ALL_MEDALS;
}

/**
 * Maps an actual numerical ranking position (1..100) to its exact visual tier.
 * Returns null if outside the Top 100 or invalid.
 */
export function getRankingTier(position: number | null | undefined): RankingTierId | null {
  if (typeof position !== 'number' || !Number.isFinite(position)) return null;
  const pos = Math.floor(position);
  if (pos < 1 || pos > LEADERBOARD_MAX_ENTRIES) return null;
  if (pos <= 3) return 'top_3';
  if (pos <= 9) return 'top_9';
  if (pos <= 19) return 'top_20';
  if (pos <= 49) return 'top_50';
  return 'top_100';
}

export function getRankingTierMeta(tier: RankingTierId): RankingTierMeta {
  return RANKING_TIERS.find((t) => t.id === tier) ?? RANKING_TIERS[RANKING_TIERS.length - 1];
}

/**
 * Strictly maps actual global ranking position (1..100) to its medal.
 * Never awards medals based on arbitrary XP thresholds.
 */
export function getRankingMedalForPosition(position: number | null | undefined): RankingMedal | null {
  if (typeof position !== 'number' || !Number.isFinite(position)) return null;
  const pos = Math.floor(position);
  if (pos < 1 || pos > LEADERBOARD_MAX_ENTRIES) return null;
  return ALL_MEDALS.find((m) => pos >= m.minPosition && pos <= m.maxPosition) ?? null;
}

export function getRankingMedalById(id: string | null | undefined): RankingMedal | null {
  if (!id || typeof id !== 'string') return null;
  return ALL_MEDALS.find((m) => m.id === id) ?? null;
}

/**
 * Updates best-medal history strictly monotonically (only when currentPosition
 * is inside Top 100 and numerically lower/better than previous best).
 */
export function resolveBestMedalHistory(
  previousBestPosition: number | null | undefined,
  previousBestMedalId: string | null | undefined,
  currentPosition: number | null | undefined,
): { bestRankingPosition?: number; bestRankingMedalId?: string } {
  const prevValid =
    typeof previousBestPosition === 'number' &&
    Number.isFinite(previousBestPosition) &&
    previousBestPosition >= 1 &&
    previousBestPosition <= LEADERBOARD_MAX_ENTRIES
      ? Math.floor(previousBestPosition)
      : null;

  const currValid =
    typeof currentPosition === 'number' &&
    Number.isFinite(currentPosition) &&
    currentPosition >= 1 &&
    currentPosition <= LEADERBOARD_MAX_ENTRIES
      ? Math.floor(currentPosition)
      : null;

  if (currValid !== null && (prevValid === null || currValid < prevValid)) {
    const medal = getRankingMedalForPosition(currValid);
    return {
      bestRankingPosition: currValid,
      bestRankingMedalId: medal?.id,
    };
  }

  if (prevValid !== null) {
    const medal =
      getRankingMedalById(previousBestMedalId) ?? getRankingMedalForPosition(prevValid);
    return {
      bestRankingPosition: prevValid,
      bestRankingMedalId: medal?.id,
    };
  }

  return {};
}

/**
 * Deterministic opaque document ID derived from account UID + profile slot.
 * Never embeds email or raw UID inside the ID string.
 */
export function makeLeaderboardEntryId(uid: string, slot: string): string {
  const input = `tevok:lb:v1:${uid}:${slot}`;
  // Dual 32-bit FNV-1a + Murmur-style avalanche -> 24-char lowercase hex
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  let h3 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
    h3 ^= c ^ (h1 >>> 13);
    h3 = Math.imul(h3, 0xc2b2ae35);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 0x85ebca6b) >>> 0;
  h2 = Math.imul(h2 ^ (h2 >>> 13), 0xc2b2ae35) >>> 0;
  h3 = Math.imul(h3 ^ (h3 >>> 16), 0x27d4eb2d) >>> 0;
  return `lb_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}${h3.toString(16).padStart(8, '0')}`;
}

function toSortableTimestampMs(iso?: string | null): number {
  if (!iso || typeof iso !== 'string') return Number.MAX_SAFE_INTEGER;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

/**
 * Deterministic comparator:
 * 1. Higher XP first (`xp DESC`)
 * 2. Older profile creation date first (`createdAtIso ASC`) — rewards seniority on ties
 * 3. Opaque `entryId ASC` as final total-order tie-breaker (guarantees unique positions)
 */
export function compareLeaderboardEntries(a: RawLeaderboardEntry, b: RawLeaderboardEntry): number {
  const xpA = Number.isFinite(a.xp) ? Math.max(0, Math.floor(a.xp)) : 0;
  const xpB = Number.isFinite(b.xp) ? Math.max(0, Math.floor(b.xp)) : 0;
  if (xpB !== xpA) return xpB - xpA;

  const tsA = toSortableTimestampMs(a.createdAtIso);
  const tsB = toSortableTimestampMs(b.createdAtIso);
  if (tsA !== tsB) return tsA - tsB;

  return a.entryId.localeCompare(b.entryId);
}

/**
 * Formats account age in concise natural Portuguese using exact civil calendar days
 * between creation date (`createdLocalDate` or `createdAtIso`) and `nowMs`.
 */
export function formatAccountAge(
  createdAtIso: string | null | undefined,
  nowMs = Date.now(),
  createdLocalDate?: string | null,
  timeZone = getUserTimeZone(),
): string {
  return formatCreationAgeLabel(
    {
      joinedAt: createdAtIso ?? undefined,
      createdLocalDate: createdLocalDate ?? undefined,
    },
    nowMs,
    timeZone,
  );
}

/**
 * Projects a raw non-PII leaderboard entry into a UI-safe public card.
 * Strips internal identifiers (`entryId`, any unexpected keys) and respects
 * anonymous mode strictly.
 */
export function projectPublicProfile(
  raw: RawLeaderboardEntry,
  position: number,
  options: { viewerEntryId?: string | null; nowMs?: number } = {},
): PublicLeaderboardEntry {
  const currentMedal = getRankingMedalForPosition(position) ?? ALL_MEDALS[ALL_MEDALS.length - 1];
  const tier = getRankingTier(position) ?? 'top_100';
  const isAnonymous = Boolean(raw.isAnonymous);
  const safeName = isAnonymous
    ? ANONYMOUS_DISPLAY_NAME
    : (typeof raw.displayName === 'string' && raw.displayName.trim()
        ? raw.displayName.trim().slice(0, 60)
        : 'Estudante Tevok');

  const resolvedAvatar = isAnonymous
    ? ANONYMOUS_AVATAR
    : resolveProfileAvatar(raw.avatarId);
  const safePhotoUrl =
    !isAnonymous && isSafeProfilePhotoUrl(raw.photoUrl, MAX_RANKING_THUMB_DATA_URL_LEN)
      ? raw.photoUrl
      : null;

  const bestResolved = resolveBestMedalHistory(
    raw.bestRankingPosition,
    raw.bestRankingMedalId,
    position,
  );
  const bestMedal = bestResolved.bestRankingMedalId
    ? getRankingMedalById(bestResolved.bestRankingMedalId)
    : null;

  const publicStats: LeaderboardPublicStats | null = raw.publicStats
    ? {
        readChapters: Math.max(0, Math.floor(raw.publicStats.readChapters || 0)),
        completedLessons: Math.max(0, Math.floor(raw.publicStats.completedLessons || 0)),
        achievements: Math.max(0, Math.floor(raw.publicStats.achievements || 0)),
        streakDays: Math.max(0, Math.floor(raw.publicStats.streakDays || 0)),
        studyDays: Math.max(0, Math.floor(raw.publicStats.studyDays || 0)),
      }
    : null;

  const accountAgeDays = computeDaysSinceCreation(
    { joinedAt: raw.createdAtIso, createdLocalDate: raw.createdLocalDate },
    options.nowMs,
  );

  const safeFrameId =
    !isAnonymous && isSafeEquippedFrameId(raw.equippedFrameId) ? raw.equippedFrameId : null;

  return {
    position,
    displayName: safeName,
    avatar: resolvedAvatar,
    photoUrl: safePhotoUrl,
    equippedFrameId: safeFrameId,
    isAnonymous,
    isCurrentUser: Boolean(options.viewerEntryId && raw.entryId === options.viewerEntryId),
    xp: Math.max(0, Math.floor(Number.isFinite(raw.xp) ? raw.xp : 0)),
    rankBadgeLabel: (raw.rankBadgeLabel || 'Ferro V').slice(0, 32),
    rankTitle: (raw.rankTitle || 'Ferro V').slice(0, 60),
    tier,
    currentMedal,
    bestMedal,
    bestPosition: bestResolved.bestRankingPosition ?? null,
    createdAtIso: raw.createdAtIso || '',
    createdLocalDate: raw.createdLocalDate,
    joinedDateLabel: resolveProfileCreationDateLabel({
      joinedAt: raw.createdAtIso || '',
      createdLocalDate: raw.createdLocalDate,
    }),
    accountAgeLabel: formatAccountAge(raw.createdAtIso, options.nowMs, raw.createdLocalDate),
    accountAgeDays,
    publicStats,
    featuredAchievementIds: Array.isArray(raw.featuredAchievementIds)
      ? raw.featuredAchievementIds
          .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
          .slice(0, 4)
      : [],
  };
}

/**
 * Sorts raw entries deterministically, deduplicates by `entryId`, caps strictly at 100,
 * and assigns unique sequential positions `1..N`.
 */
export function buildTop100Leaderboard(
  rawEntries: readonly RawLeaderboardEntry[],
  options: { viewerEntryId?: string | null; nowMs?: number } = {},
): PublicLeaderboardEntry[] {
  const byId = new Map<string, RawLeaderboardEntry>();
  for (const entry of rawEntries) {
    if (!entry || typeof entry.entryId !== 'string' || !entry.entryId.trim()) continue;
    const prev = byId.get(entry.entryId);
    if (!prev || entry.xp > prev.xp) {
      byId.set(entry.entryId, entry);
    }
  }

  const sorted = Array.from(byId.values())
    .sort(compareLeaderboardEntries)
    .slice(0, LEADERBOARD_MAX_ENTRIES);

  return sorted.map((entry, idx) => projectPublicProfile(entry, idx + 1, options));
}

/**
 * Finds the current user's active Top 100 entry (returns null if outside Top 100).
 */
export function findCurrentUserEntry(
  entries: readonly PublicLeaderboardEntry[],
): PublicLeaderboardEntry | null {
  return entries.find((e) => e.isCurrentUser) ?? null;
}

/**
 * Groups projected Top 100 entries into visual tier bands in display order (1º → 100º).
 */
export function groupEntriesByTier(
  entries: readonly PublicLeaderboardEntry[],
): Array<{ meta: RankingTierMeta; entries: PublicLeaderboardEntry[] }> {
  const groups: Array<{ meta: RankingTierMeta; entries: PublicLeaderboardEntry[] }> = [];
  for (const meta of RANKING_TIERS) {
    const items = entries.filter(
      (e) => e.position >= meta.minPosition && e.position <= meta.maxPosition,
    );
    if (items.length > 0) {
      groups.push({ meta, entries: items });
    }
  }
  return groups;
}

/**
 * Builds a fingerprint of fields that actually matter for a `/leaderboard_entries` write.
 * Used to skip redundant Firestore writes when unrelated settings/state change.
 */
export function computeLeaderboardSyncFingerprint(params: {
  displayName: string;
  avatarId: string;
  photoUrl?: string | null;
  visibility: RankingVisibility;
  xp: number;
  rankBadgeLabel: string;
  rankTitle: string;
  createdAtIso?: string;
  createdLocalDate?: string;
  bestRankingPosition?: number;
  readChapters: number;
  completedLessons: number;
  achievements: number;
  streakDays: number;
  studyDays: number;
  featuredAchievementIds?: string[];
  equippedFrameId?: string | null;
}): string {
  const effectiveName =
    params.visibility === 'anonymous' ? ANONYMOUS_DISPLAY_NAME : params.displayName.trim().slice(0, 60);
  const effectiveAvatar = params.visibility === 'anonymous' ? ANONYMOUS_AVATAR_ID : params.avatarId;
  const effectivePhoto = params.visibility === 'anonymous' ? '' : (params.photoUrl ?? '');
  const effectiveFrame =
    params.visibility === 'anonymous'
      ? ''
      : (isSafeEquippedFrameId(params.equippedFrameId) ? params.equippedFrameId : '');
  const featured = Array.isArray(params.featuredAchievementIds)
    ? params.featuredAchievementIds.slice(0, 4)
    : [];
  return JSON.stringify([
    params.visibility,
    effectiveName,
    effectiveAvatar,
    effectivePhoto,
    effectiveFrame,
    Math.max(0, Math.floor(params.xp)),
    params.rankBadgeLabel,
    params.rankTitle,
    params.createdAtIso ?? '',
    params.createdLocalDate ?? '',
    params.bestRankingPosition ?? 0,
    Math.max(0, Math.floor(params.readChapters)),
    Math.max(0, Math.floor(params.completedLessons)),
    Math.max(0, Math.floor(params.achievements)),
    Math.max(0, Math.floor(params.streakDays)),
    Math.max(0, Math.floor(params.studyDays)),
    featured,
  ]);
}

/**
 * Helper to derive a safe public stats snapshot from the user's own TeolearnState,
 * using the exact same `computeAccumulatedStudyDays` formula as Profile and Rank.
 */
export function extractPublicStatsFromState(
  state: Pick<
    Partial<TeolearnState>,
    | 'readChapterIds'
    | 'completedUnitIds'
    | 'unlockedAchievementIds'
    | 'streakDays'
    | 'activeStudyDates'
    | 'xpHistory'
    | 'attempts'
    | 'readingHistory'
    | 'dailyReadingDone'
    | 'proverbsCompletedDates'
    | 'dailyPsalmPrayedDates'
    | 'profile'
    | 'xp'
    | 'minutesStudiedToday'
    | 'lastActiveDate'
  >,
): LeaderboardPublicStats {
  return {
    readChapters: Math.max(0, state.readChapterIds?.length ?? 0),
    completedLessons: Math.max(0, state.completedUnitIds?.length ?? 0),
    achievements: Math.max(0, state.unlockedAchievementIds?.length ?? 0),
    streakDays: Math.max(0, Math.floor(state.streakDays ?? 0)),
    studyDays: computeAccumulatedStudyDays(state),
  };
}

/**
 * Determines whether the user's own ranking medal should be displayed on their profile.
 * Strictly requires: user opted NOT to hide badge AND user is actually inside Top 100.
 */
export function shouldShowCurrentMedalOnProfile(params: {
  hideRankingBadgeOnProfile?: boolean;
  currentPosition?: number | null;
}): boolean {
  if (params.hideRankingBadgeOnProfile) return false;
  return getRankingMedalForPosition(params.currentPosition) !== null;
}
