import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CalendarDays,
  Flame,
  GraduationCap,
  Shield,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { resolveFeaturedAchievements } from '../data/achievementsData';
import { useModalViewportLock } from '../hooks/useModalViewportLock';
import type { PublicLeaderboardEntry } from '../utils/leaderboard';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileFrameCard } from './ProfileFrameCard';
import { RankingMedalBadge } from './RankingMedalBadge';
import { RankPill } from './RankEmblem';
import { ShareStudyButton } from './ShareStudyModal';
import { buildRankingShareInput } from '../utils/shareBuilders';
import { resolvePublicLeaderboardFrame } from '../utils/profileFrames';
import {
  getModalStackZIndex,
  isTopMostModal,
  registerModalInStack,
  unregisterModalFromStack,
} from '../utils/modalStack';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

interface LeaderboardProfileModalProps {
  entry: PublicLeaderboardEntry | null;
  onClose: () => void;
}

export const LeaderboardProfileModal: React.FC<LeaderboardProfileModalProps> = ({
  entry,
  onClose,
}) => {
  const viewportBounds = useModalViewportLock(Boolean(entry));
  const mouseDownOnBackdropRef = useRef(false);
  const modalLayerIdRef = useRef(`leaderboard-profile-${Math.random().toString(36).slice(2, 8)}`);
  const [layerZIndex, setLayerZIndex] = React.useState(90);

  useEffect(() => {
    if (!entry) return;
    const layerId = modalLayerIdRef.current;
    registerModalInStack(layerId, onClose);
    setLayerZIndex(getModalStackZIndex(layerId, 90));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopMostModal(layerId)) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unregisterModalFromStack(layerId);
    };
  }, [entry, onClose]);

  const shareInput = useMemo(
    () => (entry && (entry.isCurrentUser || !entry.isAnonymous) ? buildRankingShareInput(entry) : null),
    [entry],
  );

  if (!entry || typeof document === 'undefined') return null;

  const showSeparateBestMedal =
    entry.bestMedal && entry.bestPosition !== null && entry.bestPosition < entry.position;

  const publicFrame = resolvePublicLeaderboardFrame({
    equippedFrameId: entry.equippedFrameId,
    xp: entry.xp,
    position: entry.position,
    isAnonymous: entry.isAnonymous,
  });

  const backdropStyle: React.CSSProperties = viewportBounds
    ? {
        top: `${viewportBounds.top}px`,
        height: `${viewportBounds.height}px`,
        bottom: 'auto',
        zIndex: layerZIndex,
      }
    : { zIndex: layerZIndex };

  const dialogStyle: React.CSSProperties | undefined = viewportBounds
    ? { maxHeight: `${viewportBounds.maxDialogHeight}px` }
    : undefined;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lb-profile-modal-title"
      data-testid="leaderboard-profile-modal"
      style={backdropStyle}
      className="teolearn-modal-viewport bg-black/70 backdrop-blur-sm animate-teolearn-backdrop"
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (mouseDownOnBackdropRef.current && e.target === e.currentTarget) {
          onClose();
        }
        mouseDownOnBackdropRef.current = false;
      }}
    >
      <div
        style={dialogStyle}
        className="w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B1628] border border-white/12 text-white shadow-2xl animate-teolearn-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="shrink-0 flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold text-[#DFB858] tabular-nums">
              #{entry.position} no Ranking Global
            </span>
            {entry.isCurrentUser && (
              <span className="text-[11px] font-semibold text-emerald-300">
                · Você
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {shareInput && (
              <ShareStudyButton
                key={`${entry.position}:${entry.displayName}:${entry.xp}:${entry.createdAtIso}`}
                input={shareInput}
                variant="icon"
                label="Compartilhar posição no ranking"
                testId="leaderboard-modal-share-btn"
                className="!w-9 !h-9 !min-w-[36px] !min-h-[36px] !rounded-xl !border !border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#F5DC8E]"
              />
            )}
            <InteractiveIconButton
              label="Fechar perfil"
              tooltipPlacement="bottom"
              onClick={onClose}
              className="w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4 h-4 text-slate-200" />
            </InteractiveIconButton>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-5">
          {/* Identity with full-card ornamental frame when verified */}
          <ProfileFrameCard
            frame={publicFrame}
            rankingPosition={entry.position}
            showRankingBadge={false}
            radius="2xl"
            innerClassName={
              publicFrame
                ? 'bg-[#101F37] p-4 pb-5 flex items-center gap-4'
                : 'flex items-center gap-4 pb-2'
            }
          >
            <ProfileAvatar
              photoUrl={entry.photoUrl}
              displayName={entry.displayName}
              anonymous={entry.isAnonymous}
              frameId={publicFrame?.id ?? null}
              subtleRingOnly={Boolean(publicFrame)}
              rankingPosition={entry.position}
              showRankingBadge={!entry.isAnonymous}
              size="xl"
              shape="circle"
              ring
            />

            <div className="min-w-0 space-y-1.5">
              <h2
                id="lb-profile-modal-title"
                className="font-editorial text-xl font-semibold text-white leading-tight break-words"
              >
                {entry.displayName}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <RankingMedalBadge medal={entry.currentMedal} size="sm" />
                <RankPill rankTitle={entry.rankTitle} compact />
              </div>
            </div>
          </ProfileFrameCard>

          {/* Core XP & Position metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#101F37] border border-white/10 p-3.5 space-y-0.5">
              <div className="text-[11px] text-slate-400">Experiência total</div>
              <div className="font-mono text-xl font-bold text-[#DFB858] tabular-nums">
                {entry.xp.toLocaleString('pt-BR')} XP
              </div>
            </div>
            <div className="rounded-2xl bg-[#101F37] border border-white/10 p-3.5 space-y-0.5">
              <div className="text-[11px] text-slate-400">Posição atual</div>
              <div className="font-mono text-xl font-bold text-white tabular-nums">
                {entry.position}º lugar
              </div>
            </div>
          </div>

          {/* Current medal & Best achievement history */}
          <div className="rounded-2xl bg-[#101F37] border border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Trophy className="w-4 h-4 text-[#DFB858] shrink-0" />
              <span>Medalhas e marcas de ranking</span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">Medalha atual</span>
              <RankingMedalBadge medal={entry.currentMedal} size="sm" />
            </div>

            {showSeparateBestMedal && entry.bestMedal && (
              <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-white/10">
                <span className="text-slate-400">
                  Melhor marca histórica ({entry.bestPosition}º)
                </span>
                <RankingMedalBadge medal={entry.bestMedal} size="sm" />
              </div>
            )}

            <p className="text-[11px] text-slate-400 leading-relaxed">
              {entry.currentMedal.description}
            </p>
          </div>

          {/* Creation date & account age */}
          <div className="rounded-2xl bg-[#101F37] border border-white/10 p-4 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="text-xs space-y-0.5">
              <div className="text-slate-200 font-medium" data-testid="lb-modal-creation-date">
                Perfil criado em {entry.joinedDateLabel}
              </div>
              <div className="text-slate-400" data-testid="lb-modal-account-age">
                Tempo no Tevok: {entry.accountAgeLabel}
              </div>
            </div>
          </div>

          {/* Featured Public Achievements (up to 4) */}
          {(() => {
            const featured = resolveFeaturedAchievements(entry.featuredAchievementIds);
            if (featured.length === 0) return null;
            return (
              <div
                data-testid="lb-modal-featured-achievements"
                className="rounded-2xl bg-[#101F37] border border-[#C89E3C]/30 p-4 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F0CF77]">
                  <Star className="w-4 h-4 fill-current shrink-0" />
                  <span>Conquistas em destaque ({featured.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {featured.map((ach) => (
                    <span
                      key={ach.id}
                      title={ach.description}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#C89E3C]/15 border border-[#C89E3C]/40 text-[11px] font-semibold text-[#F0CF77] min-w-0"
                    >
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{ach.title}</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Public learning stats (if available) */}
          {entry.publicStats && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-300">
                Estatísticas públicas de estudo
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-center space-y-0.5">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400 mx-auto" />
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {entry.publicStats.readChapters}
                  </div>
                  <div className="text-[10px] text-slate-400">Capítulos</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-center space-y-0.5">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-400 mx-auto" />
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {entry.publicStats.completedLessons}
                  </div>
                  <div className="text-[10px] text-slate-400">Lições</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-center space-y-0.5">
                  <Award className="w-3.5 h-3.5 text-[#DFB858] mx-auto" />
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {entry.publicStats.achievements}
                  </div>
                  <div className="text-[10px] text-slate-400">Conquistas</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-center space-y-0.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400 mx-auto" />
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {entry.publicStats.streakDays}d
                  </div>
                  <div className="text-[10px] text-slate-400">Sequência</div>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-center space-y-0.5">
                  <CalendarDays className="w-3.5 h-3.5 text-teal-400 mx-auto" />
                  <div className="font-mono text-sm font-bold text-white tabular-nums" data-testid="lb-modal-study-days">
                    {entry.publicStats.studyDays}d
                  </div>
                  <div className="text-[10px] text-slate-400">Dias ativos</div>
                </div>
              </div>
            </div>
          )}

          {/* Privacy & non-spiritual-authority note */}
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/8 p-3 text-[11px] text-slate-400 leading-relaxed">
            <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Apenas dados públicos não sensíveis são exibidos aqui. O ranking reflete
              exclusivamente experiência de estudo na plataforma — nunca autoridade ou
              maturidade espiritual.
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
