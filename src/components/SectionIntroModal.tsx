import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Languages,
  LayoutGrid,
  Map as MapIcon,
  Mic,
  User,
  Users,
  X,
} from 'lucide-react';
import type { SectionIntroId, SectionIntroItem } from '../services/sectionIntros';

const INTRO_ICONS: Record<SectionIntroId, React.ComponentType<{ className?: string }>> = {
  inicio: Home,
  biblia: BookOpen,
  aprender: LayoutGrid,
  desafios: HelpCircle,
  perfil: User,
  atlas: MapIcon,
  escola: GraduationCap,
  oracoes: HeartHandshake,
  livros: BookOpen,
  personagens: Users,
  termos: Languages,
  pregador: Mic,
  laboratorio: FlaskConical,
};

interface SectionIntroModalProps {
  item: SectionIntroItem | null;
  open: boolean;
  onDismiss: () => void;
}

/**
 * Compact, non-blocking, dark-theme contextual introduction modal shown once per
 * section/module per active profile and reopenable anytime from inside the section.
 */
export const SectionIntroModal: React.FC<SectionIntroModalProps> = ({
  item,
  open,
  onDismiss,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onDismiss]);

  if (!open || !item || typeof document === 'undefined') return null;

  const Icon = INTRO_ICONS[item.id] ?? Compass;

  return createPortal(
    <div
      data-testid={`section-intro-modal-${item.id}`}
      className="fixed inset-0 z-[120] bg-[#040914]/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 sm:p-4 animate-teolearn-backdrop"
      onClick={onDismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`section-intro-title-${item.id}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#0E1A2E] border border-white/12 text-white shadow-2xl overflow-hidden animate-teolearn-modal"
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-3.5 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#C89E3C]/18 border border-[#C89E3C]/35 text-[#E5C66B] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DFB858] block">
                {item.badge}
              </span>
              <h2
                id={`section-intro-title-${item.id}`}
                className="font-editorial text-lg sm:text-xl font-semibold text-white leading-snug break-words"
              >
                {item.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={`Fechar apresentação: ${item.badge}`}
            className="min-w-[36px] min-h-[36px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-slate-300 cursor-pointer shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Concise body */}
        <div className="px-5 py-4 space-y-3.5">
          <p className="text-sm text-slate-200 leading-relaxed">
            {item.summary}
          </p>

          <ul className="space-y-2 rounded-2xl bg-[#091220] border border-white/8 p-3.5">
            {item.highlights.map((line) => (
              <li key={line} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-300 leading-snug">
                <CheckCircle2 className="w-4 h-4 text-[#DFB858] shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <p className="text-xs text-slate-400 leading-relaxed">
            {item.tip}
          </p>
        </div>

        {/* Clear action footer */}
        <div className="px-5 pb-5 pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/15 text-xs font-medium text-slate-300 hover:bg-white/[0.06] cursor-pointer transition"
          >
            Fechar
          </button>
          <button
            type="button"
            data-testid={`section-intro-confirm-${item.id}`}
            onClick={onDismiss}
            className="min-h-[44px] flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#C89E3C] hover:brightness-105 text-[#0B1628] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <span>{item.ctaLabel}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
