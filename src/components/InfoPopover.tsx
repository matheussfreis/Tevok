import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, X } from 'lucide-react';
import { TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';

interface InfoPopoverProps {
  title: string;
  body: string;
  footer?: string;
  label?: string;
  align?: 'left' | 'right' | 'center';
  variant?: 'icon' | 'text';
  translation?: TranslationId;
  onOpenBibleChapter?: (chapterId: string) => void;
  className?: string;
}

export const InfoPopover: React.FC<InfoPopoverProps> = ({
  title,
  body,
  footer,
  label = 'Saiba mais',
  variant = 'icon',
  translation,
  onOpenBibleChapter,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number }>({
    top: 80,
    left: 16,
    width: 300,
  });

  useLayoutEffect(() => {
    if (!open || typeof window === 'undefined') return;
    if (window.innerWidth < 640) return;

    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(320, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    const estimatedHeight = panelRef.current?.offsetHeight || 160;
    const openAbove = rect.bottom + 8 + estimatedHeight > window.innerHeight - 16 && rect.top > estimatedHeight + 16;
    const top = openAbove ? Math.max(12, rect.top - estimatedHeight - 8) : Math.min(window.innerHeight - estimatedHeight - 12, rect.bottom + 8);
    setPos({ top, left, width });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label={label}
        className={
          variant === 'text'
            ? 'inline-flex items-center gap-1.5 text-xs font-medium text-gold-700 dark:text-gold-300 hover:underline focus-ring rounded'
            : 'inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-gold-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors focus-ring'
        }
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0" />
        {variant === 'text' && <span>{label}</span>}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            {/* Click-outside backdrop */}
            <div
              className="fixed inset-0 z-50 bg-navy-950/40 sm:bg-transparent backdrop-blur-[1px] sm:backdrop-blur-0"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
            />

          {/* Mobile bottom sheet / Desktop clamped fixed popover */}
          <div
            ref={panelRef}
            role="dialog"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-50 inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-auto rounded-2xl sm:rounded-xl bg-white dark:bg-[#132036] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl p-4 text-left max-h-[75dvh] overflow-y-auto overscroll-contain pb-safe"
            style={
              typeof window !== 'undefined' && window.innerWidth >= 640
                ? { top: `${pos.top}px`, left: `${pos.left}px`, width: `${pos.width}px` }
                : undefined
            }
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-3 sm:hidden" />
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h4 className="font-semibold text-sm sm:text-xs text-navy-900 dark:text-gold-300 leading-snug">
                {title}
              </h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar recomendação"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 -m-1 rounded"
              >
                <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
            <div className="text-sm sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichBibleText text={body} translation={translation} onOpenBibleChapter={onOpenBibleChapter} />
            </div>
            {footer && (
              <div className="text-xs sm:text-[11px] text-slate-500 dark:text-slate-400 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <RichBibleText text={footer} translation={translation} onOpenBibleChapter={onOpenBibleChapter} />
              </div>
            )}
          </div>
        </>,
          document.body
        )}
    </span>
  );
};
