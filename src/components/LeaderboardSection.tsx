import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ChevronRight, Clock, Crown, Trophy } from 'lucide-react';
import {
  formatLastUpdatedPtBr,
  globalLeaderboardLoader,
  type LeaderboardLoadResult,
} from '../services/leaderboardService';
import {
  groupEntriesByTier,
  makeLeaderboardEntryId,
  type PublicLeaderboardEntry,
  type RankingTierId,
} from '../utils/leaderboard';
import { LeaderboardProfileModal } from './LeaderboardProfileModal';
import { RankingMedalBadge } from './RankingMedalBadge';

interface LeaderboardSectionProps {
  uid?: string | null;
  profileSlot?: string | null;
  onBestPositionDiscovered?: (position: number, medalId: string) => void;
}

function getRowSurfaceClasses(entry: PublicLeaderboardEntry): string {
  if (entry.isCurrentUser) {
    return 'bg-emerald-950/35 border-emerald-400/50 hover:border-emerald-300/80 text-white';
  }
  switch (entry.position) {
    case 1:
      return 'bg-gradient-to-r from-[#221A08] via-[#131F35] to-[#0E1A2E] border-[#E5C158]/60 hover:border-[#F5D985] text-white';
    case 2:
      return 'bg-gradient-to-r from-slate-800/70 via-[#111D32] to-[#0E1A2E] border-slate-300/45 hover:border-slate-200/80 text-white';
    case 3:
      return 'bg-gradient-to-r from-amber-950/50 via-[#111D32] to-[#0E1A2E] border-amber-500/50 hover:border-amber-400/80 text-white';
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
      return 'text-[#E5C158]';
    case 'top_9':
      return 'text-amber-600 dark:text-[#DFB858]';
    case 'top_20':
      return 'text-sky-600 dark:text-sky-300';
    case 'top_50':
      return 'text-emerald-600 dark:text-emerald-300';
    case 'top_100':
    default:
      return 'text-slate-600 dark:text-slate-300';
  }
}

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({
  uid,
  profileSlot,
  onBestPositionDiscovered,
}) => {
  const viewerEntryId = useMemo(() => {
    if (!uid || !profileSlot) return null;
    return makeLeaderboardEntryId(uid, profileSlot);
  }, [uid, profileSlot]);

  const [result, setResult] = useState<LeaderboardLoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<PublicLeaderboardEntry | null>(null);

  const onBestRef = React.useRef(onBestPositionDiscovered);
  useEffect(() => {
    onBestRef.current = onBestPositionDiscovered;
  }, [onBestPositionDiscovered]);

  useEffect(() => {
    let active = true;
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    void globalLeaderboardLoader
      .load({ viewerEntryId, isOnline })
      .then((res) => {
        if (!active) return;
        setResult(res);
        setLoading(false);
        if (res.currentUserEntry && onBestRef.current) {
          onBestRef.current(
            res.currentUserEntry.position,
            res.currentUserEntry.currentMedal.id,
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
    // Intentionally load ONCE per mount / viewer switch; 4h cache strictly guards Firestore reads.
  }, [viewerEntryId]);

  const tierGroups = useMemo(
    () => groupEntriesByTier(result?.entries ?? []),
    [result?.entries],
  );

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
            Ranking global de experiência de estudo (XP). Toque em qualquer linha para ver o perfil
            público.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{formatLastUpdatedPtBr(result?.fetchedAtMs ?? null)}</span>
        </div>
      </div>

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

      {/* User's current position summary banner (only when inside Top 100) */}
      {result?.currentUserEntry && (
        <button
          type="button"
          onClick={() => setSelectedEntry(result.currentUserEntry)}
          className="w-full flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-500/40 px-3.5 py-2.5 text-left cursor-pointer hover:border-emerald-400 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0">
              {result.currentUserEntry.position}º
            </span>
            <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-100 truncate">
              Sua posição atual no ranking global
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-200 tabular-nums">
              {result.currentUserEntry.xp.toLocaleString('pt-BR')} XP
            </span>
            <RankingMedalBadge medal={result.currentUserEntry.currentMedal} size="xs" />
          </div>
        </button>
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
              : 'Nenhum perfil listado ainda'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {result?.errorMessage
              ? 'Assim que houver conexão estável e o intervalo de atualização for concluído, os dados aparecerão aqui.'
              : 'Continue estudando para registrar sua experiência e aparecer entre os 100 melhores perfis do Tevok.'}
          </p>
        </div>
      )}

      {/* Tiered single-line Top 100 list */}
      {!loading && tierGroups.length > 0 && (
        <div className="space-y-4">
          {tierGroups.map((group) => (
            <div key={group.meta.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h3
                  className={`text-xs font-bold tracking-wide uppercase ${getTierHeaderAccent(
                    group.meta.id,
                  )}`}
                >
                  {group.meta.title}
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {group.meta.rangeLabel}
                </span>
              </div>

              <div className="space-y-1.5">
                {group.entries.map((entry) => (
                  <button
                    key={`${entry.position}-${entry.isCurrentUser ? 'me' : 'p'}`}
                    type="button"
                    data-testid={`leaderboard-row-${entry.position}`}
                    onClick={() => setSelectedEntry(entry)}
                    className={`w-full flex items-center gap-2 sm:gap-3 min-h-[44px] px-3 py-2 rounded-xl border transition-colors cursor-pointer text-left ${getRowSurfaceClasses(
                      entry,
                    )}`}
                  >
                    {/* Position */}
                    <span
                      className={`w-8 sm:w-9 font-mono text-xs sm:text-sm font-bold tabular-nums shrink-0 ${
                        entry.position === 1
                          ? 'text-[#F5D985]'
                          : entry.position === 2
                          ? 'text-slate-200'
                          : entry.position === 3
                          ? 'text-amber-300'
                          : entry.isCurrentUser
                          ? 'text-emerald-300'
                          : entry.position <= 9
                          ? 'text-[#DFB858]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {entry.position}º
                    </span>

                    {/* Name (single compact line) */}
                    <span className="min-w-0 flex-1 flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {entry.displayName}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                          Você
                        </span>
                      )}
                    </span>

                    {/* XP */}
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        entry.position <= 9 || entry.isCurrentUser
                          ? 'text-[#E5C66B]'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {entry.xp.toLocaleString('pt-BR')} XP
                    </span>

                    {/* Medal badge */}
                    <RankingMedalBadge medal={entry.currentMedal} size="xs" />

                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 hidden sm:block ${
                        entry.position <= 9 || entry.isCurrentUser
                          ? 'text-slate-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Honest cadence & non-authority note */}
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-100 dark:border-white/5">
        O ranking é atualizado automaticamente no máximo a cada 4 horas neste aparelho para
        preservar desempenho. Pontuação e posição refletem apenas dedicação ao estudo — não
        representam autoridade espiritual.
      </p>

      <LeaderboardProfileModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </section>
  );
};
