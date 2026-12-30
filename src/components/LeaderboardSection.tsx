import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  ChevronRight,
  Clock,
  Crosshair,
  Crown,
  Search,
  SlidersHorizontal,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  formatLastUpdatedPtBr,
  globalLeaderboardLoader,
  type LeaderboardLoadResult,
} from '../services/leaderboardService';
import {
  formatAccountAge,
  groupEntriesByTier,
  makeLeaderboardEntryId,
  type LeaderboardPublicStats,
  type PublicLeaderboardEntry,
  type RankingTierId,
} from '../utils/leaderboard';
import {
  computeDaysSinceCreation,
  resolveProfileCreationDateLabel,
} from '../utils/profileIdentity';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { LeaderboardProfileModal } from './LeaderboardProfileModal';
import { ProfileAvatar } from './ProfileAvatar';
import { RankingMedalBadge } from './RankingMedalBadge';
import { ShareStudyButton } from './ShareStudyModal';
import { buildRankingShareInput } from '../utils/shareBuilders';
import { resolvePublicLeaderboardFrame } from '../utils/profileFrames';

export interface CurrentUserLeaderboardMeta {
  joinedAt?: string;
  createdLocalDate?: string;
  publicStats?: LeaderboardPublicStats;
  featuredAchievementIds?: string[];
}

interface LeaderboardSectionProps {
  uid?: string | null;
  profileSlot?: string | null;
  currentUserMeta?: CurrentUserLeaderboardMeta;
  onBestPositionDiscovered?: (position: number, medalId: string) => void;
  onLoadedResult?: (result: LeaderboardLoadResult) => void;
}

function getRowSurfaceClasses(entry: PublicLeaderboardEntry, isHighlighted: boolean): string {
  if (isHighlighted) {
    return 'bg-gold-100/90 dark:bg-gold-500/20 border-gold-500 ring-2 ring-gold-400/60 text-slate-900 dark:text-white';
  }
  if (entry.isCurrentUser) {
    return 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400/70 dark:border-emerald-400/50 hover:border-emerald-500 text-slate-900 dark:text-white';
  }
  switch (entry.position) {
    case 1:
      return 'bg-gradient-to-r from-[#221A08] via-[#131F35] to-[#0E1A2E] border-[#E5C158]/65 hover:border-[#F5D985] text-white';
    case 2:
      return 'bg-gradient-to-r from-slate-800/85 via-[#111D32] to-[#0E1A2E] border-slate-300/45 hover:border-slate-200/80 text-white';
    case 3:
      return 'bg-gradient-to-r from-amber-950/60 via-[#111D32] to-[#0E1A2E] border-amber-500/50 hover:border-amber-400/80 text-white';
    default:
      if (entry.position <= 9) {
        return 'bg-[#0F1E36] border-[#C89E3C]/25 hover:border-[#C89E3C]/60 text-white';
      }
      return 'bg-white dark:bg-[#0D1829] border-slate-200 dark:border-white/10 hover:border-[#C89E3C]/50 text-slate-900 dark:text-white';
  }
}

function getTierHeaderAccent(tier: RankingTierId): string {
  switch (tier) {
    case 'top_3':
      return 'text-[#B08427] dark:text-[#E5C158]';
    case 'top_9':
      return 'text-amber-700 dark:text-[#DFB858]';
    case 'top_20':
      return 'text-sky-700 dark:text-sky-300';
    case 'top_50':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'top_100':
    default:
      return 'text-slate-600 dark:text-slate-300';
  }
}

function renderPositionMarker(position: number): React.ReactNode {
  if (position === 1) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold text-[#F5D985] tabular-nums">
        <Crown className="w-3.5 h-3.5 text-[#F5D985] shrink-0" aria-hidden="true" />
        1º
      </span>
    );
  }
  if (position === 2) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold text-slate-200 tabular-nums">
        <Award className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
        2º
      </span>
    );
  }
  if (position === 3) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
        <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
        3º
      </span>
    );
  }
  return `${position}º`;
}

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({
  uid,
  profileSlot,
  currentUserMeta,
  onBestPositionDiscovered,
  onLoadedResult,
}) => {
  const viewerEntryId = useMemo(() => {
    if (!uid || !profileSlot) return null;
    return makeLeaderboardEntryId(uid, profileSlot);
  }, [uid, profileSlot]);

  const todayLocalKey = useLocalDateKey();
  const [result, setResult] = useState<LeaderboardLoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<PublicLeaderboardEntry | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | RankingTierId>('all');
  const [highlightedPos, setHighlightedPos] = useState<number | null>(null);

  const onBestRef = React.useRef(onBestPositionDiscovered);
  const onLoadedRef = React.useRef(onLoadedResult);
  useEffect(() => {
    onBestRef.current = onBestPositionDiscovered;
  }, [onBestPositionDiscovered]);
  useEffect(() => {
    onLoadedRef.current = onLoadedResult;
  }, [onLoadedResult]);

  useEffect(() => {
    let active = true;
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    const applyLoaded = (res: LeaderboardLoadResult) => {
      if (!active) return;
      setResult(res);
      setLoading(false);
      onLoadedRef.current?.(res);
      if (res.currentUserEntry && onBestRef.current) {
        onBestRef.current(
          res.currentUserEntry.position,
          res.currentUserEntry.currentMedal.id,
        );
      }
    };

    void globalLeaderboardLoader
      .load({ viewerEntryId, isOnline, queueRead: true })
      .then(applyLoaded)
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    const unsub = globalLeaderboardLoader.subscribe(() => {
      void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((cachedRes) => {
        if (cachedRes) applyLoaded(cachedRes);
      });
    });

    return () => {
      active = false;
      unsub();
    };
    // Intentionally loads local cache & marks queued read ONCE per mount / viewer switch.
  }, [viewerEntryId]);

  const reconciledEntries = useMemo(() => {
    const raw = result?.entries ?? [];
    if (!raw.length || !currentUserMeta) return raw;
    return raw.map((entry) => {
      if (!entry.isCurrentUser) return entry;
      const joinedAt = currentUserMeta.joinedAt || entry.createdAtIso;
      const createdLocalDate = currentUserMeta.createdLocalDate || entry.createdLocalDate;
      return {
        ...entry,
        createdAtIso: joinedAt,
        createdLocalDate,
        joinedDateLabel: resolveProfileCreationDateLabel({
          joinedAt,
          createdLocalDate,
        }),
        accountAgeLabel: formatAccountAge(joinedAt, Date.now(), createdLocalDate),
        accountAgeDays: computeDaysSinceCreation({ joinedAt, createdLocalDate }),
        publicStats: currentUserMeta.publicStats ?? entry.publicStats,
        featuredAchievementIds:
          currentUserMeta.featuredAchievementIds ?? entry.featuredAchievementIds,
      };
    });
  }, [result?.entries, currentUserMeta, todayLocalKey]);

  const currentUserEntry = useMemo(
    () => reconciledEntries.find((e) => e.isCurrentUser) ?? null,
    [reconciledEntries],
  );

  const isFiltering = searchQuery.trim().length > 0 || tierFilter !== 'all';

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reconciledEntries.filter((entry) => {
      if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
      if (q && !entry.displayName.toLowerCase().includes(q) && !String(entry.position).includes(q)) {
        return false;
      }
      return true;
    });
  }, [reconciledEntries, searchQuery, tierFilter]);

  const podiumEntries = useMemo(() => {
    if (isFiltering) return [];
    return reconciledEntries.filter((e) => e.position <= 3).sort((a, b) => a.position - b.position);
  }, [reconciledEntries, isFiltering]);

  const listEntries = useMemo(() => {
    if (isFiltering) return filteredEntries;
    return reconciledEntries.filter((e) => e.position > 3);
  }, [reconciledEntries, filteredEntries, isFiltering]);

  const tierGroups = useMemo(() => groupEntriesByTier(listEntries), [listEntries]);

  const handleJumpToMyPosition = () => {
    if (!currentUserEntry) return;
    if (isFiltering) {
      setSearchQuery('');
      setTierFilter('all');
    }
    setHighlightedPos(currentUserEntry.position);
    setTimeout(() => {
      const el = document.getElementById(`leaderboard-entry-${currentUserEntry.position}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    setTimeout(() => {
      setHighlightedPos((curr) => (curr === currentUserEntry.position ? null : curr));
    }, 2400);
  };

  // Canonical DOM order is ALWAYS [1º, 2º, 3º] so mobile & screen readers see 1st first.
  // On sm+, CSS `order-*` places 2nd left, 1st elevated center, and 3rd right.
  const podiumOrdered = useMemo(() => {
    return [...podiumEntries].sort((a, b) => a.position - b.position);
  }, [podiumEntries]);

  return (
    <section
      aria-labelledby="top-100-heading"
      data-testid="leaderboard-top-100"
      className="bg-white dark:bg-[#0B1526] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-1 min-w-0">
          <h2
            id="top-100-heading"
            className="font-editorial text-lg sm:text-xl font-semibold flex items-center gap-2 text-slate-900 dark:text-white"
          >
            <Trophy className="w-5 h-5 text-[#C89E3C] dark:text-[#DFB858] shrink-0" />
            <span>Os 100 melhores perfis</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Classificação por experiência acumulada (XP). Toque em qualquer perfil para ver os detalhes públicos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {currentUserEntry && (
            <>
              <button
                type="button"
                data-testid="leaderboard-jump-me"
                onClick={handleJumpToMyPosition}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-xl border border-emerald-400/60 bg-emerald-50 dark:bg-emerald-950/35 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 cursor-pointer transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Minha posição (#{currentUserEntry.position})</span>
              </button>
              <ShareStudyButton
                input={buildRankingShareInput(currentUserEntry)}
                variant="outline"
                label="Compartilhar"
                testId="leaderboard-share-my-rank"
                className="!min-h-[32px] !h-8 !px-2.5 !text-[11px]"
              />
            </>
          )}
          <button
            type="button"
            data-testid="leaderboard-toggle-filters"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Filtrar ou buscar no ranking"
            title="Buscar ou filtrar por faixa"
            className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
              showFilters || isFiltering
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-white/15 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sync timestamp row */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>
            {formatLastUpdatedPtBr(
              result?.fetchedAtMs ?? null,
              Boolean(result?.queuedReadPending),
            )}
          </span>
        </span>
        {reconciledEntries.length > 0 && (
          <span className="font-mono">{reconciledEntries.length} perfis listados</span>
        )}
      </div>

      {/* Collapsible client-side filter bar (ZERO extra Firestore reads) */}
      {showFilters && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0F1B2E] border border-slate-200 dark:border-white/10 space-y-2.5 animate-pop-in">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nome ou posição no ranking carregado..."
              aria-label="Buscar no ranking"
              className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-white dark:bg-[#0B1526] border border-slate-200 dark:border-slate-700 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'top_3', label: 'Pódio (1–3)' },
                { id: 'top_9', label: 'Top 9' },
                { id: 'top_20', label: 'Top 20' },
                { id: 'top_50', label: 'Top 50' },
                { id: 'top_100', label: 'Top 100' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTierFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                  tierFilter === f.id
                    ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                    : 'bg-white dark:bg-[#0B1526] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subtle stale warning when cached data is served after an error */}
      {result?.isStale && result.errorMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700/50 px-3 py-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>{result.errorMessage}</span>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-2" aria-busy="true" aria-label="Carregando ranking global">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-11 rounded-xl bg-slate-100 dark:bg-white/5 animate-pulse border border-slate-200/70 dark:border-white/5"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && (!result || result.entries.length === 0) && (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center space-y-1.5">
          <Crown className="w-6 h-6 mx-auto text-slate-400" />
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {result?.errorMessage
              ? 'Ranking temporariamente indisponível'
              : result?.queuedReadPending
              ? 'Ranking na fila de sincronização'
              : 'Nenhum perfil listado ainda'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {result?.errorMessage
              ? 'Assim que houver conexão estável, os dados serão sincronizados na próxima leitura ou gravação na nuvem.'
              : result?.queuedReadPending
              ? 'Os 100 melhores perfis serão carregados automaticamente na próxima leitura ou gravação na nuvem.'
              : 'Continue estudando para registrar sua experiência e aparecer entre os 100 melhores perfis do Tevok.'}
          </p>
        </div>
      )}

      {/* Visual Top 3 Podium — DOM & mobile order: 1º, 2º, 3º; desktop sm+: 2º | 1º (elevated center) | 3º */}
      {!loading && podiumOrdered.length > 0 && (
        <div
          data-testid="leaderboard-podium"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end pt-1"
        >
          {podiumOrdered.map((entry) => {
            const isFirst = entry.position === 1;
            const isSecond = entry.position === 2;
            const isHighlighted = highlightedPos === entry.position;
            const responsiveOrderClass = isFirst
              ? 'order-1 sm:order-2'
              : isSecond
                ? 'order-2 sm:order-1'
                : 'order-3 sm:order-3';
            const podiumTheme = isFirst
              ? 'bg-gradient-to-b from-[#292009] via-[#132038] to-[#0C1829] border-[#E5C158]/80 sm:py-5 sm:-mt-2 shadow-lg'
              : isSecond
                ? 'bg-gradient-to-b from-slate-800/90 via-[#121F35] to-[#0C1829] border-slate-300/50'
                : 'bg-gradient-to-b from-amber-950/75 via-[#121F35] to-[#0C1829] border-amber-500/55';
            const badgeTone = isFirst
              ? 'text-[#F5D985]'
              : isSecond
                ? 'text-slate-200'
                : 'text-amber-300';

            return (
              <button
                key={`podium-${entry.position}`}
                id={`leaderboard-entry-${entry.position}`}
                type="button"
                data-testid={`leaderboard-row-${entry.position}`}
                onClick={() => setSelectedEntry(entry)}
                className={`text-left rounded-2xl border p-3.5 text-white transition-all hover:brightness-110 cursor-pointer flex flex-col justify-between gap-2.5 ${responsiveOrderClass} ${podiumTheme} ${
                  isHighlighted ? 'ring-2 ring-gold-400' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${badgeTone}`}>
                    {isFirst ? (
                      <Crown className="w-4 h-4 shrink-0" />
                    ) : (
                      <Award className="w-4 h-4 shrink-0" />
                    )}
                    <span>{entry.position}º lugar</span>
                  </span>
                  <RankingMedalBadge medal={entry.currentMedal} size="xs" />
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <ProfileAvatar
                    photoUrl={entry.photoUrl}
                    displayName={entry.displayName}
                    anonymous={entry.isAnonymous}
                    frameId={
                      resolvePublicLeaderboardFrame({
                        equippedFrameId: entry.equippedFrameId,
                        xp: entry.xp,
                        position: entry.position,
                        isAnonymous: entry.isAnonymous,
                      })?.id ?? null
                    }
                    rankingPosition={entry.position}
                    showRankingBadge={!entry.isAnonymous}
                    size="sm"
                    ring
                  />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate flex items-center gap-1.5">
                      <span className="truncate">{entry.displayName}</span>
                      {entry.isCurrentUser && (
                        <span className="text-[10px] font-semibold text-emerald-300 shrink-0">· Você</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-[#E5C66B] tabular-nums">
                        {entry.xp.toLocaleString('pt-BR')} XP
                      </span>
                      {entry.featuredAchievementIds.length > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#DFB858]">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{entry.featuredAchievementIds.length}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Clean aligned single-line #4–#100 (or filtered) list */}
      {!loading && tierGroups.length > 0 && (
        <div className="space-y-4">
          {tierGroups.map((group) => (
            <div key={group.meta.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h3
                  className={`text-xs font-semibold ${getTierHeaderAccent(group.meta.id)}`}
                >
                  {group.meta.title}
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {group.meta.rangeLabel}
                </span>
              </div>

              <div className="space-y-1.5">
                {group.entries.map((entry) => {
                  const isDarkRow = entry.position <= 9;
                  const isHighlighted = highlightedPos === entry.position;
                  return (
                    <button
                      key={`${entry.position}-${entry.isCurrentUser ? 'me' : 'p'}`}
                      id={`leaderboard-entry-${entry.position}`}
                      type="button"
                      data-testid={`leaderboard-row-${entry.position}`}
                      onClick={() => setSelectedEntry(entry)}
                      className={`w-full grid grid-cols-[3.25rem_minmax(0,1fr)_auto_auto] sm:grid-cols-[3.5rem_minmax(0,1fr)_6.5rem_auto_1rem] items-center gap-2 sm:gap-3 min-h-[50px] px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left ${getRowSurfaceClasses(
                        entry,
                        isHighlighted,
                      )}`}
                    >
                      {/* Position */}
                      <span
                        className={`font-mono text-xs sm:text-sm font-bold tabular-nums shrink-0 ${
                          entry.position <= 3
                            ? ''
                            : entry.isCurrentUser
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : isDarkRow
                            ? 'text-[#DFB858]'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {renderPositionMarker(entry.position)}
                      </span>

                      {/* Avatar + Name (single compact line) */}
                      <span className="min-w-0 flex items-center gap-3">
                        <ProfileAvatar
                          photoUrl={entry.photoUrl}
                          displayName={entry.displayName}
                          anonymous={entry.isAnonymous}
                          frameId={
                            resolvePublicLeaderboardFrame({
                              equippedFrameId: entry.equippedFrameId,
                              xp: entry.xp,
                              position: entry.position,
                              isAnonymous: entry.isAnonymous,
                            })?.id ?? null
                          }
                          rankingPosition={entry.position}
                          showRankingBadge={!entry.isAnonymous}
                          size="xs"
                          ring={false}
                        />
                        <span className="text-xs sm:text-sm font-medium truncate">
                          {entry.displayName}
                        </span>
                        {entry.isCurrentUser && (
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0 whitespace-nowrap">
                            · Você
                          </span>
                        )}
                        {entry.featuredAchievementIds.length > 0 && (
                          <span
                            title={`${entry.featuredAchievementIds.length} conquista(s) em destaque`}
                            className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-[#C89E3C] dark:text-[#DFB858] shrink-0"
                          >
                            <Star className="w-3 h-3 fill-current" />
                            <span>{entry.featuredAchievementIds.length}</span>
                          </span>
                        )}
                      </span>

                      {/* XP right-aligned with tabular-nums */}
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums text-right shrink-0 whitespace-nowrap ${
                          isDarkRow
                            ? 'text-[#E5C66B]'
                            : entry.isCurrentUser
                            ? 'text-emerald-800 dark:text-emerald-200'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {entry.xp.toLocaleString('pt-BR')} XP
                      </span>

                      {/* Single crisp medal badge */}
                      <div className="flex justify-end shrink-0">
                        <RankingMedalBadge medal={entry.currentMedal} size="xs" />
                      </div>

                      <ChevronRight
                        className="w-3.5 h-3.5 shrink-0 hidden sm:block text-slate-400"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && isFiltering && filteredEntries.length === 0 && reconciledEntries.length > 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
          Nenhum perfil corresponde ao filtro aplicado.
        </div>
      )}

      {/* Honest queued-sync cadence note */}
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-white/5">
        As leituras e atualizações do ranking ficam em fila local e são sincronizadas
        automaticamente na próxima leitura ou gravação na nuvem, sem acessos isolados por tempo.
      </p>

      <LeaderboardProfileModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </section>
  );
};
