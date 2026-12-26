import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  LayoutGrid,
  Star,
  X,
} from 'lucide-react';

interface GuidedIntroModalProps {
  open: boolean;
  onClose: () => void;
  onOpenSecondaryGuide?: () => void;
}

function useModalLifecycle(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('teolearn-modal-open');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);
}

/**
 * First guided presentation shown once per profile upon opening the Bible module.
 * Replaces the old header "?" button explaining why the journey begins with the 4 Gospels.
 */
export const BibleGospelsIntroModal: React.FC<GuidedIntroModalProps> = ({
  open,
  onClose,
  onOpenSecondaryGuide,
}) => {
  useModalLifecycle(open, onClose);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid="bible-gospels-intro-modal"
      className="fixed inset-0 z-[125] bg-navy-950/75 dark:bg-[#060D18]/85 backdrop-blur-sm flex items-center justify-center p-4 animate-teolearn-backdrop"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bible-gospels-intro-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-white/12 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] animate-teolearn-modal"
      >
        <div className="px-5 pt-5 pb-3.5 border-b border-slate-100 dark:border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300 block">
                Guia de leitura
              </span>
              <h2
                id="bible-gospels-intro-title"
                className="font-editorial text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug"
              >
                Por que começamos pelos 4 Evangelhos?
              </h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar guia de leitura"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3.5 overflow-y-auto text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            A Bíblia inteira é igualmente valiosa e inspirada. Nossa jornada inicia em{' '}
            <strong className="text-slate-900 dark:text-white">
              Mateus, Marcos, Lucas e João
            </strong>{' '}
            por uma razão pedagógica simples: conhecer primeiro a pessoa de Jesus Cristo.
          </p>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1424] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2.5 text-xs sm:text-[13px]">
            <div className="flex items-start gap-2.5">
              <Compass className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-white">Vida, obra e ressurreição:</strong>{' '}
                os Evangelhos apresentam seus ensinamentos, compaixão, morte e vitória sobre a morte.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-white">Chave para todas as Escrituras:</strong>{' '}
                quando você entende Cristo primeiro, tanto o Antigo quanto o Novo Testamento ganham unidade e clareza.
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Depois dos Evangelhos, siga naturalmente para Atos, as Cartas e todo o Antigo Testamento — você também pode escolher qualquer um dos 66 livros a qualquer momento.
          </p>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1729] flex flex-col gap-2">
          <button
            type="button"
            data-testid="bible-gospels-intro-confirm"
            onClick={onClose}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-[#0C1829] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Começar a leitura</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {onOpenSecondaryGuide && (
            <button
              type="button"
              onClick={onOpenSecondaryGuide}
              className="w-full py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
            >
              Ver também como funcionam os módulos e favoritos
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

/**
 * Second independent guided presentation explaining the default study hub organization
 * and how favorite modules work step by step.
 */
export const SchoolFavoritesIntroModal: React.FC<GuidedIntroModalProps> = ({
  open,
  onClose,
}) => {
  useModalLifecycle(open, onClose);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid="school-favorites-intro-modal"
      className="fixed inset-0 z-[125] bg-navy-950/75 dark:bg-[#060D18]/85 backdrop-blur-sm flex items-center justify-center p-4 animate-teolearn-backdrop"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="school-favorites-intro-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-white/12 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] animate-teolearn-modal"
      >
        <div className="px-5 pt-5 pb-3.5 border-b border-slate-100 dark:border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300 block">
                Organização e atalhos
              </span>
              <h2
                id="school-favorites-intro-title"
                className="font-editorial text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug"
              >
                Página padrão e módulos favoritos
              </h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar guia de módulos e favoritos"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 overflow-y-auto text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {/* A. Default page */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
              <span>A. Página padrão de estudo</span>
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Na aba <strong className="text-slate-900 dark:text-white">Aprender</strong>, todos os
              módulos de Bíblia, Escola, Atlas, Orações e ferramentas ficam organizados em uma
              grade compacta para você encontrar cada recurso rapidamente sem listas longas. Na
              Bíblia, o botão de opções reúne livros, traduções, busca, salvos e planos.
            </p>
          </div>

          {/* B. Favorite modules */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />
              <span>B. Módulos favoritos</span>
            </h3>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1424] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">Identifique os módulos:</strong>{' '}
                  cada ícone na grade abre uma apresentação rápida do recurso antes de entrar.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">Adicione aos favoritos:</strong>{' '}
                  toque na estrela <Star className="w-3 h-3 inline text-amber-500 fill-current -mt-0.5" />{' '}
                  no topo do cartão aberto — ou pressione e segure o ícone por meio segundo.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">Acesse com um toque:</strong>{' '}
                  os itens fixados aparecem destacados na seção <em>Meus Favoritos</em> no topo.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                  4
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">Remova quando quiser:</strong>{' '}
                  basta tocar novamente na estrela (ou segurar o ícone) para desfixar.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1729]">
          <button
            type="button"
            data-testid="school-favorites-intro-confirm"
            onClick={onClose}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-[#0C1829] text-sm font-bold transition-colors cursor-pointer"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
