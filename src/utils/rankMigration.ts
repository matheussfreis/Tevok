/**
 * Idempotent migration engine for Tevok v0.5.9 rank reformulation.
 *
 * Guarantees:
 * - Preserves 100% of user XP, xpHistory, quizzes, readings, streaks, and unlocked rewards.
 * - Never awards duplicate XP when remapping legacy achievements or recalculating rank.
 * - Brand-new profiles are stamped directly at RANK_MIGRATION_VERSION and NEVER receive
 *   the legacy evolution notification.
 * - Re-running migration on an already-migrated profile is a strict no-op.
 * - Notification dismissal state is persisted inside `state.profile.rankMigrationNotice`
 *   (stored in Firestore), NEVER localStorage-only.
 */

import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import type {
  RankHistoryEntry,
  RankMigrationNotice,
  TeolearnState,
} from '../types/teolearn';
import {
  isInvalidMestreDivisionString,
  isLegacyRankString,
  resolveRankFromXp,
} from './rankSystem';

export const RANK_MIGRATION_VERSION = 2;

export const RANK_MIGRATION_NOTICE_TITLE = 'Seu rank no Tevok evoluiu!';
export const RANK_MIGRATION_NOTICE_BODY =
  'Atualizamos nosso sistema de ranks para uma nova estrutura de progressão. Seu XP e histórico foram preservados, e seu rank foi adaptado conforme sua evolução até aqui. Continue estudando e avançando!';

/**
 * Maps legacy rank achievement IDs to the new ascending rank achievement IDs.
 * Unlocks and unlock dates are preserved without granting duplicate XP.
 */
export const LEGACY_RANK_ACHIEVEMENT_MAP: Readonly<Record<string, string>> = {
  'ach-rank-discipulo': 'ach-rank-bronze',
  'ach-rank-obreiro': 'ach-rank-prata',
  'ach-rank-diacono': 'ach-rank-ouro',
  'ach-rank-missionario': 'ach-rank-platina',
  'ach-rank-evangelista': 'ach-rank-diamante',
  'ach-rank-presbitero': 'ach-rank-lider',
  'ach-rank-pastor': 'ach-rank-mestre',
};

const RANK_ACHIEVEMENT_XP_GATES: ReadonlyArray<{ readonly id: string; readonly minXp: number }> = [
  { id: 'ach-estudante-dedicado', minXp: 500 },
  { id: 'ach-rank-bronze', minXp: 2500 },
  { id: 'ach-rank-prata', minXp: 7500 },
  { id: 'ach-rank-ouro', minXp: 16500 },
  { id: 'ach-rank-platina', minXp: 32000 },
  { id: 'ach-rank-diamante', minXp: 56000 },
  { id: 'ach-rank-lider', minXp: 92000 },
  { id: 'ach-rank-mestre', minXp: 145000 },
];

export function mapAchievementIdForMigration(id: string): string {
  return LEGACY_RANK_ACHIEVEMENT_MAP[id] ?? id;
}

/**
 * Determines whether a loaded profile is genuinely a legacy profile that predates
 * the v0.5.9 rank reformulation (and NOT a brand-new profile being initialized).
 */
export function isLegacyProfileNeedingRankMigration(state: TeolearnState): boolean {
  const version = state.profile.rankMigrationVersion;
  if (typeof version === 'number' && version >= RANK_MIGRATION_VERSION) {
    return false;
  }

  const hasLegacyCategory = isLegacyRankString(state.profile.category);
  const hasLegacyTitle = isLegacyRankString(state.profile.algorithmRankTitle);
  const hasLegacyAch = (state.unlockedAchievementIds ?? []).some(
    (id) => id in LEGACY_RANK_ACHIEVEMENT_MAP,
  );
  const hasLegacyHistory = (state.rankHistory ?? []).some(
    (entry) => isLegacyRankString(entry.rankTitle) || isLegacyRankString(entry.badgeLabel),
  );
  const hasPriorProgress =
    state.profile.onboardingComplete === true ||
    state.xp > 0 ||
    (state.readChapterIds?.length ?? 0) > 0 ||
    (state.completedUnitIds?.length ?? 0) > 0 ||
    (state.attempts?.length ?? 0) > 0 ||
    (state.unlockedAchievementIds?.length ?? 0) > 0;

  return hasLegacyCategory || hasLegacyTitle || hasLegacyAch || hasLegacyHistory || hasPriorProgress;
}

function remapRankHistoryEntries(entries: RankHistoryEntry[] | undefined): RankHistoryEntry[] {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  return entries.map((entry) => {
    const needsFix =
      isLegacyRankString(entry.rankTitle) ||
      isLegacyRankString(entry.badgeLabel) ||
      isInvalidMestreDivisionString(entry.rankTitle) ||
      isInvalidMestreDivisionString(entry.badgeLabel);
    if (!needsFix) {
      return entry;
    }
    const recomputed = resolveRankFromXp(entry.xp);
    return {
      rankTitle: recomputed.fullTitle,
      badgeLabel: recomputed.badgeLabel,
      date: entry.date,
      xp: entry.xp,
    };
  });
}

function migrateUnlockedAchievements(
  state: TeolearnState,
  todayKey: string,
): {
  nextUnlockedIds: string[];
  nextUnlockDates: Record<string, string>;
  nextFeaturedIds: string[];
  remappedCount: number;
  newlySyncedCount: number;
} {
  const existingUnlocked = Array.isArray(state.unlockedAchievementIds)
    ? state.unlockedAchievementIds
    : [];
  const existingDates: Record<string, string> = { ...(state.achievementUnlockDates ?? {}) };
  const nextDates: Record<string, string> = {};
  const nextUnlockedSet = new Set<string>();
  let remappedCount = 0;

  // Preserve & remap existing dates first
  for (const [oldId, dateVal] of Object.entries(existingDates)) {
    const mappedId = mapAchievementIdForMigration(oldId);
    if (!nextDates[mappedId] || dateVal < nextDates[mappedId]) {
      nextDates[mappedId] = dateVal;
    }
  }

  // Preserve & remap existing unlocked IDs without losing any recognition
  for (const rawId of existingUnlocked) {
    const mappedId = mapAchievementIdForMigration(rawId);
    if (mappedId !== rawId) {
      remappedCount += 1;
    }
    nextUnlockedSet.add(mappedId);
  }

  // Also ensure any new rank achievement already qualified by accumulated XP is unlocked
  // with ZERO duplicate XP awarded during migration
  let newlySyncedCount = 0;
  const knownCatalogIds = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));
  for (const gate of RANK_ACHIEVEMENT_XP_GATES) {
    if (state.xp >= gate.minXp && !nextUnlockedSet.has(gate.id) && knownCatalogIds.has(gate.id)) {
      nextUnlockedSet.add(gate.id);
      if (!nextDates[gate.id]) {
        nextDates[gate.id] = todayKey;
      }
      newlySyncedCount += 1;
    }
  }

  const nextFeaturedRaw = Array.isArray(state.featuredAchievementIds)
    ? state.featuredAchievementIds
    : [];
  const nextFeaturedSet = new Set<string>();
  for (const rawId of nextFeaturedRaw) {
    const mappedId = mapAchievementIdForMigration(rawId);
    if (nextUnlockedSet.has(mappedId)) {
      nextFeaturedSet.add(mappedId);
    }
  }

  return {
    nextUnlockedIds: Array.from(nextUnlockedSet),
    nextUnlockDates: nextDates,
    nextFeaturedIds: Array.from(nextFeaturedSet).slice(0, 4),
    remappedCount,
    newlySyncedCount,
  };
}

export interface RankMigrationResult {
  readonly state: TeolearnState;
  readonly migrated: boolean;
  readonly changed: boolean;
  readonly remappedAchievements: number;
  readonly newlySyncedAchievements: number;
  readonly previousRankTitle?: string;
  readonly newRankTitle: string;
}

/**
 * Runs idempotent rank migration for a single user state.
 * - Preserves `state.xp` and `state.xpHistory` bit-for-bit.
 * - Safe to run repeatedly: returns `{ migrated: false, changed: false }` once migrated.
 */
export function migrateUserRankState(
  state: TeolearnState,
  nowIso: string = new Date().toISOString(),
): RankMigrationResult {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(state.xp) ? state.xp : 0));
  const computed = resolveRankFromXp(safeXp);

  // Already migrated? Strict idempotent no-op, EXCEPT silent normalization of obsolete Mestre IV/V strings
  if ((state.profile.rankMigrationVersion ?? 0) >= RANK_MIGRATION_VERSION) {
    const hasInvalidTitle = isInvalidMestreDivisionString(state.profile.algorithmRankTitle);
    const hasInvalidNoticeTitle =
      isInvalidMestreDivisionString(state.profile.rankMigrationNotice?.newRankTitle);
    const hasInvalidHistory = (state.rankHistory ?? []).some(
      (entry) =>
        isInvalidMestreDivisionString(entry.rankTitle) ||
        isInvalidMestreDivisionString(entry.badgeLabel),
    );
    if (!hasInvalidTitle && !hasInvalidNoticeTitle && !hasInvalidHistory) {
      return {
        state,
        migrated: false,
        changed: false,
        remappedAchievements: 0,
        newlySyncedAchievements: 0,
        newRankTitle: computed.fullTitle,
      };
    }
    const normalizedHistory = hasInvalidHistory
      ? remapRankHistoryEntries(state.rankHistory)
      : state.rankHistory;
    const normalizedNotice =
      state.profile.rankMigrationNotice && hasInvalidNoticeTitle
        ? {
            ...state.profile.rankMigrationNotice,
            newRankTitle: computed.fullTitle,
          }
        : state.profile.rankMigrationNotice;
    return {
      state: {
        ...state,
        rankHistory: normalizedHistory,
        profile: {
          ...state.profile,
          category: computed.title,
          algorithmRankTitle: hasInvalidTitle ? computed.fullTitle : state.profile.algorithmRankTitle,
          ...(normalizedNotice ? { rankMigrationNotice: normalizedNotice } : {}),
        },
      },
      migrated: false,
      changed: true,
      remappedAchievements: 0,
      newlySyncedAchievements: 0,
      newRankTitle: computed.fullTitle,
    };
  }

  const isLegacy = isLegacyProfileNeedingRankMigration(state);
  if (!isLegacy) {
    // Fresh/uninitialized profile template — stamp version silently, NO notification
    return {
      state: {
        ...state,
        profile: {
          ...state.profile,
          category: computed.title,
          algorithmRankTitle: computed.fullTitle,
          rankMigrationVersion: RANK_MIGRATION_VERSION,
        },
      },
      migrated: false,
      changed: true,
      remappedAchievements: 0,
      newlySyncedAchievements: 0,
      newRankTitle: computed.fullTitle,
    };
  }

  const previousRankTitle = state.profile.algorithmRankTitle || state.profile.category || undefined;
  const todayKey = nowIso.slice(0, 10);

  const achResult = migrateUnlockedAchievements(state, todayKey);
  const remappedHistory = remapRankHistoryEntries(state.rankHistory);

  // Preserve an already-seen notice if somehow present; otherwise schedule one-time notice
  const existingNotice = state.profile.rankMigrationNotice;
  const nextNotice: RankMigrationNotice =
    existingNotice?.status === 'seen'
      ? existingNotice
      : {
          status: 'pending',
          migratedAtIso: nowIso,
          newRankTitle: computed.fullTitle,
          ...(previousRankTitle ? { previousRankTitle: String(previousRankTitle).slice(0, 48) } : {}),
        };

  const migratedState: TeolearnState = {
    ...state,
    // Strictly preserve accumulated XP and XP history!
    xp: state.xp,
    xpHistory: state.xpHistory,
    unlockedAchievementIds: achResult.nextUnlockedIds,
    achievementUnlockDates:
      Object.keys(achResult.nextUnlockDates).length > 0
        ? achResult.nextUnlockDates
        : state.achievementUnlockDates,
    featuredAchievementIds: achResult.nextFeaturedIds,
    rankHistory: remappedHistory,
    profile: {
      ...state.profile,
      category: computed.title,
      algorithmRankTitle: computed.fullTitle,
      algorithmRankReason: `Seu rank foi atualizado para ${computed.fullTitle} com ${safeXp.toLocaleString('pt-BR')} XP acumulados preservados integralmente.`,
      rankMigrationVersion: RANK_MIGRATION_VERSION,
      rankMigrationNotice: nextNotice,
    },
  };

  return {
    state: migratedState,
    migrated: true,
    changed: true,
    remappedAchievements: achResult.remappedCount,
    newlySyncedAchievements: achResult.newlySyncedCount,
    previousRankTitle,
    newRankTitle: computed.fullTitle,
  };
}

export function shouldShowRankMigrationNotice(state: TeolearnState): boolean {
  return state.profile.rankMigrationNotice?.status === 'pending';
}

export function dismissRankMigrationNotice(
  state: TeolearnState,
  nowIso: string = new Date().toISOString(),
): TeolearnState {
  const existing = state.profile.rankMigrationNotice;
  if (!existing || existing.status === 'seen') {
    return state;
  }
  return {
    ...state,
    profile: {
      ...state.profile,
      rankMigrationNotice: {
        ...existing,
        status: 'seen',
        dismissedAtIso: nowIso,
      },
    },
  };
}
