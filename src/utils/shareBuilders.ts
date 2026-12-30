/**
 * Tevok — Unified Domain Share Card Builders (Pure & Privacy-Safe)
 *
 * Centralizes payload creation for:
 * 1. Individual unlocked achievements (`buildAchievementShareInput`)
 * 2. Curated subset of unlocked achievements (`buildAchievementCollectionShareInput`)
 * 3. Public visual identity profile card (`buildProfileShareInput`)
 * 4. Ranking position & evolution card (`buildRankingShareInput`)
 * 5. Journey, course & study progress card (`buildProgressShareInput`)
 * 6. Quiz completion & milestone reward cards (`buildQuizResultShareInput`, `buildMilestoneShareInput`)
 *
 * Strict privacy & integrity guarantees:
 * - Locked achievements are NEVER presented as unlocked (functions return null or filter them out).
 * - Profile & Ranking builders NEVER include email, UID, birthDate, private diary notes,
 *   administrative roles, or detailed private history.
 * - Respects user ranking privacy settings (`hideRankingBadgeOnProfile`, `isAnonymous`).
 * - Never fabricates non-existent public profile URLs.
 */

import { ALL_ACHIEVEMENTS, resolveFeaturedAchievements } from '../data/achievementsData';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import type { AchievementDef, RewardNotification, TeolearnState } from '../types/teolearn';
import { RANKING_TIERS, type PublicLeaderboardEntry } from './leaderboard';
import { resolveProfileAvatar, resolveProfileCreationDateLabel } from './profileIdentity';
import {
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
  resolvePublicLeaderboardFrame,
} from './profileFrames';
import { buildRealProfileStats } from './profileStats';
import type {
  ShareBadgeIconKind,
  ShareCardInput,
  ShareCardOrigin,
  ShareMetricInput,
} from './shareCardModel';

function formatPtBrDate(raw?: string): string | undefined {
  if (!raw || !/^\d{4}-\d{2}-\d{2}/.test(raw)) return undefined;
  const [y, m, d] = raw.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Builds a shareable card for a SINGLE unlocked achievement.
 * Returns `null` if the achievement is NOT unlocked (never misrepresents locked items).
 */
export function buildAchievementShareInput(
  achievement: AchievementDef,
  state: Pick<TeolearnState, 'unlockedAchievementIds' | 'achievementUnlockDates'>,
): ShareCardInput | null {
  if (!state.unlockedAchievementIds.includes(achievement.id)) {
    return null;
  }
  const dateStr = formatPtBrDate(state.achievementUnlockDates?.[achievement.id]);
  const rarity = achievement.rarity ?? 'Comum';
  const metrics: ShareMetricInput[] = [
    { id: 'xp_reward', label: 'Recompensa', value: `+${achievement.xpReward} XP`, defaultEnabled: true },
    { id: 'rarity', label: 'Raridade', value: rarity, defaultEnabled: true },
  ];
  if (dateStr) {
    metrics.push({ id: 'unlock_date', label: 'Obtida em', value: dateStr, defaultEnabled: true });
  }

  return {
    origin: 'conquistas',
    visualKind: 'achievement',
    moduleLabel: 'Conquista Desbloqueada',
    kicker: achievement.category || 'Conquistas Tevok',
    title: achievement.title,
    quote: achievement.description,
    reference: dateStr ? `Obtida em ${dateStr} · ${rarity}` : `${achievement.category || 'Tevok'} · ${rarity}`,
    reflection: `Critério concluído: ${achievement.criteriaLabel}`,
    reflectionLabel: 'Marco alcançado',
    visualData: {
      badgeIcon: rarity === 'Lendária' ? 'crown' : rarity === 'Épica' ? 'star' : 'trophy',
      badgeLabel: achievement.category || 'Conquista',
      rarity,
      dateLabel: dateStr,
      xpLabel: `+${achievement.xpReward} XP`,
      metrics,
    },
  };
}

/**
 * Builds a shareable showcase card for a user-selected SUBSET of unlocked achievements.
 * Strictly filters out any locked ID so locked achievements can never be presented as obtained.
 */
export function buildAchievementCollectionShareInput(
  selectedIds: readonly string[],
  state: Pick<TeolearnState, 'unlockedAchievementIds' | 'achievementUnlockDates' | 'xp' | 'profile'>,
  displayName?: string | null,
): ShareCardInput | null {
  const unlockedSet = new Set(state.unlockedAchievementIds);
  const byId = new Map(ALL_ACHIEVEMENTS.map((a) => [a.id, a]));
  const validUnlocked: AchievementDef[] = [];
  const seen = new Set<string>();

  for (const id of selectedIds) {
    if (!unlockedSet.has(id) || seen.has(id)) continue;
    const def = byId.get(id);
    if (!def) continue;
    seen.add(id);
    validUnlocked.push(def);
    if (validUnlocked.length >= 6) break;
  }

  if (validUnlocked.length === 0) return null;
  if (validUnlocked.length === 1) {
    return buildAchievementShareInput(validUnlocked[0], state);
  }

  const cleanName = (displayName?.trim() || state.profile?.name?.trim() || '').slice(0, 48);
  const totalUnlocked = state.unlockedAchievementIds.length;
  const totalCatalog = ALL_ACHIEVEMENTS.length;

  return {
    origin: 'conquistas',
    visualKind: 'achievement',
    moduleLabel: 'Coleção de Conquistas',
    kicker: cleanName ? `Destaques de ${cleanName}` : 'Conquistas selecionadas no Tevok',
    title: `${validUnlocked.length} conquistas em destaque`,
    quote: 'Marcos reais da minha jornada de estudo bíblico e formação cristã no Tevok.',
    reference: `${totalUnlocked} de ${totalCatalog} conquistas desbloqueadas`,
    reflection: 'Compartilhando algumas das minhas conquistas favoritas na caminhada pelas Escrituras.',
    reflectionLabel: 'Mensagem complementar',
    visualData: {
      badgeIcon: 'trophy',
      badgeLabel: `${validUnlocked.length} selecionadas`,
      xpLabel: `${state.xp.toLocaleString('pt-BR')} XP`,
      metrics: [
        {
          id: 'total_unlocked',
          label: 'Conquistas',
          value: `${totalUnlocked}/${totalCatalog}`,
          defaultEnabled: true,
        },
        {
          id: 'xp_total',
          label: 'Experiência',
          value: `${state.xp.toLocaleString('pt-BR')} XP`,
          defaultEnabled: true,
        },
      ],
      itemsHeading: 'Conquistas selecionadas',
      items: validUnlocked.map((ach) => ({
        id: ach.id,
        title: ach.title,
        subtitle: ach.description,
        badge: ach.rarity ?? 'Comum',
      })),
    },
  };
}

export interface ProfileShareOptions {
  state: TeolearnState;
  displayName?: string | null;
  avatarId?: string | null;
  avatarPhotoUrl?: string | null;
  rankingEntry?: PublicLeaderboardEntry | null;
  /** Optional timestamp (ms) of when the cached ranking snapshot was fetched. */
  rankingFetchedAtMs?: number | null;
}

/**
 * Builds a privacy-safe visual identity card of the user's Tevok profile.
 * - Never includes email, UID, birthDate, private diary, admin flags, or detailed history.
 * - Respects `hideRankingBadgeOnProfile` and `leaderboardPrivacy === 'anonymous'`.
 * - Never creates broken public profile links (visual card + centralized official URL).
 */
export function buildProfileShareInput(opts: ProfileShareOptions): ShareCardInput {
  const { state, displayName, avatarId, avatarPhotoUrl, rankingEntry, rankingFetchedAtMs } = opts;
  const name = displayName?.trim() || state.profile.name?.trim() || 'Estudante Tevok';
  const avatar = resolveProfileAvatar(avatarId);
  const rank = evaluateRankProgress(state);
  const stats = buildRealProfileStats(state);
  const joinedLabel = resolveProfileCreationDateLabel(state.profile);
  const featured = resolveFeaturedAchievements(
    state.featuredAchievementIds,
    state.unlockedAchievementIds,
  );

  const allowRankingBadge =
    !state.profile.hideRankingBadgeOnProfile &&
    state.profile.rankingVisibility !== 'anonymous' &&
    Boolean(rankingEntry);

  const isMaxLevel = rank.nextSubLevelLabel === 'Patamar máximo';
  const safeXp = Math.max(0, Math.floor(state.xp || 0));
  const remainingXp =
    isMaxLevel || rank.blockedByMastery ? 0 : Math.max(0, Math.ceil(rank.nextMin - safeXp));
  const xpRemainingLabel = isMaxLevel
    ? 'Patamar máximo'
    : rank.blockedByMastery
      ? 'Requisitos de domínio pendentes'
      : remainingXp > 0
        ? `Faltam ${remainingXp.toLocaleString('pt-BR')} XP`
        : 'Próximo patamar disponível';

  const rankingTierMeta =
    allowRankingBadge && rankingEntry
      ? RANKING_TIERS.find((t) => t.id === rankingEntry.tier)
      : undefined;
  const rankingTierLabel = rankingTierMeta
    ? rankingTierMeta.title
    : allowRankingBadge && rankingEntry
      ? rankingEntry.currentMedal.shortLabel
      : '';

  let rankingUpdatedLabel = '';
  if (allowRankingBadge && typeof rankingFetchedAtMs === 'number' && rankingFetchedAtMs > 0) {
    const d = new Date(rankingFetchedAtMs);
    if (!Number.isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      rankingUpdatedLabel = `Em cache · ${dd}/${mm}`;
    }
  }

  const metrics: ShareMetricInput[] = [
    {
      id: 'chapters',
      label: 'Capítulos lidos',
      value: `${stats.chaptersRead}`,
      defaultEnabled: true,
    },
    {
      id: 'achievements',
      label: 'Conquistas',
      value: `${state.unlockedAchievementIds.length}`,
      defaultEnabled: true,
    },
    {
      id: 'streak',
      label: 'Sequência',
      value: `${stats.currentStreakDays}d`,
      defaultEnabled: stats.currentStreakDays > 0,
    },
    {
      id: 'lessons',
      label: 'Lições',
      value: `${stats.lessonsCompleted}`,
      defaultEnabled: false,
    },
    {
      id: 'study_days',
      label: 'Dias ativos',
      value: `${stats.accumulatedStudyDays}d`,
      defaultEnabled: false,
    },
  ];

  const positionLabel =
    allowRankingBadge && rankingEntry ? `#${rankingEntry.position} no Ranking Global` : '';

  const frameInventory = resolveProfileFrameInventory({
    xp: safeXp,
    unlockedAchievementIds: state.unlockedAchievementIds,
    specialRecognitionIds: state.specialRecognitionIds,
    persistedUnlockedFrameIds: state.unlockedFrameIds,
    currentRankingPosition: allowRankingBadge && rankingEntry ? rankingEntry.position : null,
    activityState: state,
    accountProfile: state.profile,
  });
  const effectiveShareFrame = resolveEffectiveProfileFrame({
    equippedFrameId: state.profile.equippedFrameId ?? null,
    fallbackPermanentFrameId: state.profile.fallbackPermanentFrameId ?? null,
    inventory: frameInventory,
    currentRankingPosition: allowRankingBadge && rankingEntry ? rankingEntry.position : null,
    hideRankingBadge: !allowRankingBadge,
  });

  return {
    origin: 'perfil',
    visualKind: 'profile',
    moduleLabel: 'Cartão de Perfil',
    kicker: rank.fullTitle,
    title: name,
    quote: `Caminhando no estudo das Escrituras e formação bíblica desde ${joinedLabel}.`,
    reference: positionLabel
      ? `${rank.fullTitle} · ${safeXp.toLocaleString('pt-BR')} XP · ${positionLabel}`
      : `${rank.fullTitle} · ${safeXp.toLocaleString('pt-BR')} XP · Desde ${joinedLabel}`,
    reflection: 'Minha jornada de leitura bíblica, ensino teológico e constância diária no Tevok.',
    reflectionLabel: 'Nota pessoal',
    visualData: {
      badgeIcon: 'award',
      badgeLabel: rank.badgeLabel,
      avatarSymbol: '',
      avatarPhotoUrl: avatarPhotoUrl ?? null,
      avatarFrameId: effectiveShareFrame.activeFrameId,
      avatarRankingPosition: allowRankingBadge && rankingEntry ? rankingEntry.position : null,
      avatarLabel: avatar.label,
      rankTitle: rank.fullTitle,
      rankBadge: `Cat. ${rank.level}/8`,
      xpLabel: `${safeXp.toLocaleString('pt-BR')} XP`,
      xpValue: safeXp,
      nextLevelLabel: rank.nextSubLevelLabel,
      xpRemainingLabel,
      levelProgressPercent: rank.progressPercent,
      isMaxLevel,
      blockedByMastery: rank.blockedByMastery,
      positionNumber: allowRankingBadge && rankingEntry ? rankingEntry.position : null,
      positionLabel,
      medalName: allowRankingBadge && rankingEntry ? rankingEntry.currentMedal.label : '',
      rankingTierLabel,
      rankingUpdatedLabel,
      dateLabel: `Desde ${joinedLabel}`,
      metrics,
      itemsHeading: featured.length > 0 ? 'Conquistas em destaque' : '',
      items: featured.map((ach) => ({
        id: ach.id,
        title: ach.title,
        badge: ach.rarity ?? 'Comum',
      })),
      hasDirectPublicRoute: false,
    },
  };
}

/**
 * Builds a shareable card for a Ranking position & evolution entry.
 * Uses only public leaderboard fields; respects anonymous display cleanly.
 */
export function buildRankingShareInput(entry: PublicLeaderboardEntry): ShareCardInput {
  const showBest =
    typeof entry.bestPosition === 'number' &&
    entry.bestPosition > 0 &&
    entry.bestPosition < entry.position;

  const metrics: ShareMetricInput[] = [
    {
      id: 'xp',
      label: 'Experiência',
      value: `${entry.xp.toLocaleString('pt-BR')} XP`,
      defaultEnabled: true,
    },
    {
      id: 'rank',
      label: 'Patamar',
      value: entry.rankBadgeLabel,
      defaultEnabled: true,
    },
  ];
  if (entry.publicStats) {
    metrics.push(
      {
        id: 'chapters',
        label: 'Capítulos',
        value: `${entry.publicStats.readChapters}`,
        defaultEnabled: true,
      },
      {
        id: 'achievements',
        label: 'Conquistas',
        value: `${entry.publicStats.achievements}`,
        defaultEnabled: true,
      },
    );
  }

  const publicRankingFrame = resolvePublicLeaderboardFrame({
    equippedFrameId: entry.equippedFrameId ?? null,
    xp: entry.xp,
    position: entry.position,
    isAnonymous: entry.isAnonymous,
  });

  return {
    origin: 'ranking',
    visualKind: 'ranking',
    moduleLabel: 'Ranking Global Tevok',
    kicker: entry.currentMedal.label,
    title: entry.displayName,
    quote: entry.isCurrentUser
      ? `Alcançando o ${entry.position}º lugar no Ranking Global com constância no estudo bíblico.`
      : `${entry.position}º lugar no Ranking Global do Tevok em estudo bíblico e teológico.`,
    reference: entry.rankTitle,
    extraText: showBest
      ? `Melhor marca histórica: ${entry.bestPosition}º lugar (${entry.bestMedal?.label ?? entry.currentMedal.label}).`
      : `Perfil no Tevok desde ${entry.joinedDateLabel}.`,
    extraLabel: showBest ? 'Melhor marca histórica' : 'Jornada no Tevok',
    visualData: {
      badgeIcon: entry.position <= 3 ? 'crown' : 'trophy',
      badgeLabel: entry.currentMedal.label,
      avatarSymbol: '',
      avatarPhotoUrl: entry.isAnonymous ? null : (entry.photoUrl ?? null),
      avatarFrameId: publicRankingFrame?.id ?? null,
      avatarRankingPosition: entry.isAnonymous ? null : entry.position,
      avatarLabel: entry.avatar.label,
      rankTitle: entry.rankTitle,
      rankBadge: entry.rankTitle,
      xpLabel: `${entry.xp.toLocaleString('pt-BR')} XP`,
      xpValue: entry.xp,
      positionNumber: entry.position,
      positionLabel: `${entry.position}º lugar no Ranking`,
      bestPositionLabel: showBest ? `Melhor marca: ${entry.bestPosition}º lugar` : '',
      medalName: entry.currentMedal.label,
      metrics,
    },
  };
}

export interface ProgressShareOptions {
  origin?: ShareCardOrigin;
  moduleLabel: string;
  kicker?: string;
  title: string;
  summary: string;
  completedCount: number;
  totalCount: number;
  unitLabel: string;
  highlightNote?: string;
  badgeIcon?: ShareBadgeIconKind;
  extraMetrics?: ShareMetricInput[];
}

/**
 * Builds a shareable Progress / Course / Journey / Milestone card.
 */
export function buildProgressShareInput(opts: ProgressShareOptions): ShareCardInput {
  const safeTotal = Math.max(1, opts.totalCount);
  const safeCompleted = Math.max(0, Math.min(safeTotal, opts.completedCount));
  const percent = Math.round((safeCompleted / safeTotal) * 100);
  const progressLabel = `${safeCompleted} de ${safeTotal} ${opts.unitLabel}`;

  const metrics: ShareMetricInput[] = [
    {
      id: 'progress_count',
      label: 'Concluído',
      value: `${safeCompleted}/${safeTotal}`,
      defaultEnabled: true,
    },
    {
      id: 'progress_pct',
      label: 'Avanço',
      value: `${percent}%`,
      defaultEnabled: true,
    },
    ...(opts.extraMetrics ?? []),
  ];

  return {
    origin: opts.origin ?? 'progresso',
    visualKind: 'progress',
    moduleLabel: opts.moduleLabel,
    kicker: opts.kicker || 'Progresso no Tevok',
    title: opts.title,
    quote: opts.summary,
    reference: `${progressLabel} (${percent}%)`,
    reflection: opts.highlightNote,
    reflectionLabel: 'Marco de estudo',
    visualData: {
      badgeIcon: opts.badgeIcon ?? 'graduation',
      badgeLabel: percent >= 100 ? 'Jornada concluída' : `${percent}% concluído`,
      progressPercent: percent,
      progressLabel,
      metrics,
    },
  };
}

/**
 * Builds a shareable card from a Quiz completion summary.
 */
export function buildQuizResultShareInput(params: {
  title: string;
  correct: number;
  total: number;
  idk: number;
  xpEarned: number;
  verdict: string;
}): ShareCardInput {
  const pct = params.total > 0 ? Math.round((params.correct / params.total) * 100) : 0;
  const metrics: ShareMetricInput[] = [
    { id: 'hits', label: 'Acertos', value: `${params.correct}/${params.total}`, defaultEnabled: true },
    { id: 'accuracy', label: 'Aproveitamento', value: `${pct}%`, defaultEnabled: true },
  ];
  if (params.xpEarned > 0) {
    metrics.push({ id: 'xp', label: 'XP da sessão', value: `+${params.xpEarned} XP`, defaultEnabled: true });
  }

  return {
    origin: 'progresso',
    visualKind: 'progress',
    moduleLabel: 'Desafio Bíblico Concluído',
    kicker: params.title,
    title: `${pct}% · ${params.verdict}`,
    quote:
      params.idk > 0
        ? `Sessão concluída com ${params.correct} acertos em ${params.total} questões e ${params.idk} tema(s) separados para revisar.`
        : `Sessão concluída com ${params.correct} acertos em ${params.total} questões bíblicas no Tevok.`,
    reference: `${params.correct} de ${params.total} acertos`,
    visualData: {
      badgeIcon: 'target',
      badgeLabel: `${pct}% na sessão`,
      progressPercent: pct,
      progressLabel: `${params.correct} de ${params.total} acertos`,
      metrics,
    },
  };
}

/**
 * Builds a shareable card from an immediate RewardModal milestone notification.
 */
export function buildMilestoneShareInput(notification: RewardNotification): ShareCardInput {
  const isAchievement = notification.kind === 'achievement';
  const isRankUp = notification.kind === 'rank_up';

  const metrics: ShareMetricInput[] = [];
  if (typeof notification.xpBonus === 'number' && notification.xpBonus > 0) {
    metrics.push({
      id: 'xp_bonus',
      label: 'Recompensa',
      value: `+${notification.xpBonus} XP`,
      defaultEnabled: true,
    });
  }
  if (notification.rankTitle) {
    metrics.push({
      id: 'rank',
      label: 'Patamar',
      value:
        notification.rankBadge && notification.rankBadge !== notification.rankTitle
          ? `${notification.rankBadge} · ${notification.rankTitle}`
          : notification.rankTitle,
      defaultEnabled: true,
    });
  }

  return {
    origin: isAchievement ? 'conquistas' : 'progresso',
    visualKind: isAchievement ? 'achievement' : 'progress',
    moduleLabel: isRankUp
      ? 'Evolução de Rank'
      : isAchievement
        ? 'Conquista Desbloqueada'
        : 'Marco de Aprendizagem',
    kicker: notification.rankTitle || 'Jornada no Tevok',
    title: notification.title,
    quote: notification.subtitle || notification.praise || 'Mais um passo de constância no estudo bíblico.',
    reference:
      typeof notification.xpBonus === 'number' && notification.xpBonus > 0
        ? `+${notification.xpBonus} XP conquistados`
        : 'Marco registrado no Tevok',
    visualData: {
      badgeIcon: isRankUp ? 'crown' : isAchievement ? 'trophy' : 'sparkles',
      badgeLabel: isRankUp ? 'Novo Rank' : isAchievement ? 'Conquistada' : 'Concluído',
      progressPercent:
        !isAchievement && typeof notification.progressPercent === 'number'
          ? notification.progressPercent
          : undefined,
      progressLabel: notification.rankTitle || undefined,
      xpLabel:
        typeof notification.xpBonus === 'number' && notification.xpBonus > 0
          ? `+${notification.xpBonus} XP`
          : undefined,
      metrics,
    },
  };
}
