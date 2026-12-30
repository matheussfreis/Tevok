import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import {
  RANK_MIGRATION_NOTICE_BODY,
  RANK_MIGRATION_NOTICE_TITLE,
} from '../utils/rankMigration';
import { RankEmblem } from './RankEmblem';
import { ModalShell } from './ui/ModalShell';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

interface RankMigrationNoticeModalProps {
  open: boolean;
  newRankTitle: string;
  xp: number;
  onDismiss: () => void;
  onOpenRanks?: () => void;
}

export const RankMigrationNoticeModal: React.FC<RankMigrationNoticeModalProps> = ({
  open,
  newRankTitle,
  xp,
  onDismiss,
  onOpenRanks,
}) => {
  return (
    <ModalShell
      open={open}
      onClose={onDismiss}
      bare
      tone="navy"
      maxWidthClass="max-w-md"
      testId="rank-migration-notice-modal"
      ariaLabel={RANK_MIGRATION_NOTICE_TITLE}
    >
      <div className="shrink-0 flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/10">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2D078]">
          <Sparkles className="w-4 h-4 shrink-0" />
          Novidade na progressão
        </span>
        <InteractiveIconButton
          label="Fechar aviso"
          tooltipPlacement="bottom"
          onClick={onDismiss}
          data-testid="rank-migration-notice-close"
          className="w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4 text-slate-200" />
        </InteractiveIconButton>
      </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
          <div className="flex flex-col items-center text-center space-y-3">
            <RankEmblem rankTitle={newRankTitle} size="lg" />
            <div className="space-y-1.5">
              <h2
                id="rank-migration-notice-title"
                className="font-editorial text-2xl font-semibold text-white"
              >
                {RANK_MIGRATION_NOTICE_TITLE}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {RANK_MIGRATION_NOTICE_BODY}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.05] border border-[#DFB858]/30 p-4 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Seu rank atual
              </div>
              <div
                data-testid="rank-migration-notice-new-rank"
                className="font-editorial text-xl font-semibold text-[#F5DC8E]"
              >
                {newRankTitle}
              </div>
            </div>
            <div className="text-right shrink-0 space-y-0.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                XP preservado
              </div>
              <div className="font-mono text-base font-bold tabular-nums text-white flex items-center gap-1 justify-end">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                {xp.toLocaleString('pt-BR')} XP
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {onOpenRanks && (
              <button
                type="button"
                data-testid="rank-migration-notice-open-ranks"
                onClick={() => {
                  onDismiss();
                  onOpenRanks();
                }}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white cursor-pointer transition-colors"
              >
                Ver meu rank
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
            <button
              type="button"
              data-testid="rank-migration-notice-confirm"
              onClick={onDismiss}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#C89E3C] hover:brightness-105 text-[#0B1628] text-sm font-bold cursor-pointer transition"
            >
              Continuar estudando
            </button>
          </div>
        </div>
    </ModalShell>
  );
};
