import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  maxWidthClass?: string;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Accessible, reusable Navy & Gold modal primitive.
 * Centralizes portal rendering, Escape key closing, backdrop click, and body scroll locking.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  title,
  subtitle,
  eyebrow,
  maxWidthClass = 'sm:max-w-3xl',
  headerActions,
  footer,
  children,
  ariaLabel,
}) => {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('teolearn-modal-open');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-[#08101C]/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`fixed z-50 inset-x-2 bottom-2 top-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[95vw] ${maxWidthClass} max-h-[calc(100dvh-1.25rem)] sm:max-h-[90dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden`}
      >
        <div className="shrink-0 px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1D33] flex items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            {eyebrow && (
              <div className="text-[11px] font-semibold text-[#A77D20] dark:text-[#DFB858]">
                {eyebrow}
              </div>
            )}
            <h2 className="font-editorial text-lg sm:text-2xl font-semibold leading-snug text-slate-900 dark:text-white break-words">
              {title}
            </h2>
            {subtitle && (
              <div className="text-xs text-slate-600 dark:text-slate-300 break-words">{subtitle}</div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#091220] pb-safe">
            {footer}
          </div>
        )}
      </div>
    </>,
    document.body,
  );
};
