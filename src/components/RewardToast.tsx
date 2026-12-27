import React, { useEffect } from 'react';
import { Award, CheckCircle2, GraduationCap, TrendingUp, X } from 'lucide-react';
import { RewardNotification } from '../types/teolearn';

interface RewardToastProps {
  notification: RewardNotification | null;
  onDismiss: () => void;
  onOpenRewards: () => void;
}

const KIND_LABELS: Record<RewardNotification['kind'], string> = {
  rank_up: 'Novo rank alcançado',
  fixation: 'Teste de fixação concluído',
  study: 'Estudo concluído',
  lesson: 'Estudo concluído',
  term: 'Termo dominado',
  character: 'Personagem estudado',
  chapter: 'Leitura concluída',
  mission: 'Missão concluída',
  proverb: 'Provérbios do Dia concluído',
  prayer: 'Oração concluída',
  bibliomancy: 'Prática registrada',
  daily: 'Desafio diário concluído',
  daily_reading: 'Leitura diária concluída',
  achievement: 'Conquista desbloqueada',
  formation: 'Formação Cristã concluída',
  collectible: 'Colecionável desbloqueado',
};

export const RewardToast: React.FC<RewardToastProps> = ({
  notification,
  onDismiss,
  onOpenRewards,
}) => {
  useEffect(() => {
    if (!notification) return;
    const t = window.setTimeout(() => {
      onDismiss();
    }, 3500);
    return () => window.clearTimeout(t);
  }, [notification, onDismiss]);

  if (!notification) return null;

  const isRank = notification.kind === 'rank_up';
  const isFix = notification.kind === 'fixation';
  const isStudy =
    notification.kind === 'study' ||
    notification.kind === 'term' ||
    notification.kind === 'character' ||
    notification.kind === 'lesson';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="reward-toast"
      className="fixed top-4 right-4 lg:top-5 lg:right-6 z-50 max-w-xs sm:max-w-sm w-[calc(100vw-2rem)] bg-[#0C1829] text-white border border-gold-400/50 rounded-2xl shadow-2xl p-3.5 flex items-start gap-3 transition-all duration-200"
    >
      <div className="w-10 h-10 rounded-xl bg-gold-400/20 text-gold-300 flex items-center justify-center shrink-0">
        {isRank ? (
          <TrendingUp className="w-5 h-5" />
        ) : isFix ? (
          <CheckCircle2 className="w-5 h-5" />
        ) : isStudy ? (
          <GraduationCap className="w-5 h-5" />
        ) : (
          <Award className="w-5 h-5" />
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-medium text-gold-300">
            {KIND_LABELS[notification.kind] ?? 'Progresso registrado'}
            {notification.xpBonus ? ` · +${notification.xpBonus} XP` : ''}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar notificação de recompensa"
            className="text-slate-400 hover:text-white p-0.5 rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="font-editorial text-base font-semibold leading-tight text-white">
          {notification.title}
        </div>
        <p className="text-xs text-slate-300 leading-snug">{notification.subtitle}</p>
        <button
          type="button"
          onClick={() => {
            onOpenRewards();
            onDismiss();
          }}
          className="text-[11px] font-medium text-gold-300 hover:underline pt-0.5 inline-block"
        >
          Ver conquistas e rank →
        </button>
      </div>
    </div>
  );
};
