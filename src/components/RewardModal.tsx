import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  GraduationCap,
  Heart,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { RewardNotification } from '../types/teolearn';
import { ShareStudyButton } from './ShareStudyModal';
import { buildMilestoneShareInput } from '../utils/shareBuilders';

interface RewardModalProps {
  notification: RewardNotification | null;
  onDismiss: () => void;
  onOpenRewards: () => void;
}

const KIND_META: Record<
  RewardNotification['kind'],
  { label: string; defaultPraise: string; icon: React.ComponentType<{ className?: string }> }
> = {
  rank_up: {
    label: 'Evolução de Rank!',
    defaultPraise: 'Parabéns! Você subiu de patamar na Palavra.',
    icon: Crown,
  },
  achievement: {
    label: 'Conquista desbloqueada!',
    defaultPraise: 'Brilhante! Sua dedicação deu fruto.',
    icon: Trophy,
  },
  lesson: {
    label: 'Lição concluída!',
    defaultPraise: 'Excelente evolução! Você dominou mais um livro.',
    icon: CheckCircle2,
  },
  mission: {
    label: 'Missão NT concluída!',
    defaultPraise: 'Muito bem! Mais uma missão cumprida com constância.',
    icon: Target,
  },
  chapter: {
    label: 'Capítulo lido!',
    defaultPraise: 'Parabéns pela constância nas Escrituras!',
    icon: BookOpen,
  },
  fixation: {
    label: 'Teste de fixação concluído!',
    defaultPraise: 'Ótimo trabalho! Você fortaleceu seus pontos fracos.',
    icon: TrendingUp,
  },
  daily: {
    label: 'Pergunta do dia concluída!',
    defaultPraise: 'Excelente! Mais um passo diário de fidelidade.',
    icon: Sparkles,
  },
  term: {
    label: 'Termo dominado!',
    defaultPraise: 'Mandou bem! Seu vocabulário bíblico cresceu.',
    icon: Sparkles,
  },
  character: {
    label: 'Personagem estudado!',
    defaultPraise: 'Muito bom! Cada história revela a graça de Deus.',
    icon: Users,
  },
  proverb: {
    label: 'Provérbio do Dia concluído!',
    defaultPraise: 'Sabedoria edificada! Você alimentou sua mente com os Provérbios.',
    icon: BookOpen,
  },
  daily_reading: {
    label: 'Leitura Diária concluída!',
    defaultPraise: 'Que constância! Você cumpriu sua leitura bíblica de hoje.',
    icon: Trophy,
  },
  prayer: {
    label: 'Oração registrada!',
    defaultPraise: 'Tempo precioso diante de Deus! Sua vida devocional foi fortalecida.',
    icon: Heart,
  },
  bibliomancy: {
    label: 'Palavra aplicada!',
    defaultPraise: 'Praticar a Palavra transforma o coração e fortalece a caminhada.',
    icon: Sparkles,
  },
  study: {
    label: 'Estudo concluído!',
    defaultPraise: 'Excelente constância! Conhecimento bíblico registrado com verificação.',
    icon: GraduationCap,
  },
  formation: {
    label: 'Formação Cristã',
    defaultPraise: 'Cada passo de caráter e prática edifica sua caminhada com Cristo.',
    icon: Sparkles,
  },
  collectible: {
    label: 'Novo Colecionável!',
    defaultPraise: 'Mais um cartão bíblico centralizado para suas revisões rápidas.',
    icon: Award,
  },
};

export const RewardModal: React.FC<RewardModalProps> = ({
  notification,
  onDismiss,
  onOpenRewards,
}) => {
  useEffect(() => {
    if (!notification) return;
    document.body.classList.add('teolearn-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onDismiss();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [notification, onDismiss]);

  if (!notification || typeof document === 'undefined') return null;

  const meta = KIND_META[notification.kind] ?? {
    label: 'Conquista realizada!',
    defaultPraise: 'Excelente evolução!',
    icon: Award,
  };
  const Icon = meta.icon;
  const pct = Math.max(0, Math.min(100, notification.progressPercent ?? 0));
  const showXpBar =
    typeof notification.progressPercent === 'number' &&
    Boolean(notification.rankTitle);

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-[#0C1829]/70 backdrop-blur-[3px] animate-teolearn-backdrop"
        onClick={onDismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={meta.label}
        className="fixed z-50 inset-x-3 top-1/2 -translate-y-1/2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md max-h-[90dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0C1829] text-white border border-gold-400/50 shadow-2xl overflow-hidden animate-teolearn-modal"
      >
        {/* Subtle radial celebration halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-gold-400/20 blur-3xl"
        />

        {/* Sticky top bar: discreet Share + Close */}
        <div className="relative shrink-0 flex items-center justify-between gap-2 px-4 pt-3 pb-1">
          <ShareStudyButton
            input={buildMilestoneShareInput(notification)}
            variant="dark"
            label="Compartilhar"
            testId="reward-modal-share-btn"
            className="!min-h-[38px] !px-3"
          />
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar modal de recompensa"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white bg-white/5 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative flex-1 min-h-0 overflow-y-auto px-6 sm:px-7 pb-6 sm:pb-7 pt-1 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-navy-950 flex items-center justify-center shadow-lg shadow-gold-500/25">
            <Icon className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/15 border border-gold-400/35 text-[11px] font-semibold text-gold-300">
              <Sparkles className="w-3 h-3" />
              {meta.label}
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-white leading-snug max-w-sm mx-auto">
              {notification.praise || meta.defaultPraise}
            </h2>
            <p className="text-sm font-medium text-gold-200">{notification.title}</p>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
              {notification.subtitle}
            </p>
          </div>

          {typeof notification.xpBonus === 'number' && notification.xpBonus > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-2xl bg-white/[0.06] border border-white/10 text-xs">
              <span className="font-mono text-base font-semibold text-gold-300 tabular-nums">
                +{notification.xpBonus} XP conquistados
              </span>
              {typeof notification.newXp === 'number' && (
                <span className="text-[11px] text-slate-300 font-mono tabular-nums">
                  Total acumulado: {notification.newXp} XP
                </span>
              )}
            </div>
          )}

          {showXpBar && (
            <div className="w-full space-y-1.5 text-left pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="font-medium text-gold-300">
                  {notification.rankBadge ? `${notification.rankBadge} · ` : ''}
                  {notification.rankTitle}
                </span>
                <span className="font-mono tabular-nums">{pct}%</span>
              </div>
              <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-gold-400 via-gold-300 to-emerald-400 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${Math.max(6, pct)}%` }}
                />
              </div>
              {notification.nextRankTitle && (
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>Próximo nível: <strong className="text-slate-200">{notification.nextRankTitle}</strong></span>
                  <span className="text-gold-300 font-mono">Progresso verificado</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative shrink-0 px-6 sm:px-7 pb-5 pt-3 border-t border-white/10 grid sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-semibold text-xs transition-colors cursor-pointer"
          >
            Continuar evoluindo
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onOpenRewards();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-white/20 hover:bg-white/10 text-white font-medium text-xs transition-colors cursor-pointer"
          >
            Ver evolução e ranks
          </button>
        </div>
      </div>
    </>,
    document.body
  );
};
