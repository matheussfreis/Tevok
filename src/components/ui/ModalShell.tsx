import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useModalViewportLock } from '../../hooks/useModalViewportLock';
import {
  getModalStackZIndex,
  isTopMostModal,
  registerModalInStack,
  subscribeModalStack,
  unregisterModalFromStack,
  updateModalEscapeHandler,
} from '../../utils/modalStack';
import { InteractiveIconButton } from './InteractiveIconButton';

export interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  /** Icon rendered cleanly alongside the modal title */
  headerIcon?: React.ReactNode;
  /** Max width Tailwind class (e.g. "max-w-lg", "max-w-2xl", "max-w-3xl") */
  maxWidthClass?: string;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  /** Optional stable data-testid applied to the outer modal overlay */
  testId?: string;
  /** Optional minimum z-index override (stack layering still keeps nested modals above) */
  minZIndex?: number;
  /** Allow closing when clicking backdrop (default true) */
  closeOnBackdrop?: boolean;
  /** Allow closing with Escape key (default true) */
  closeOnEscape?: boolean;
  /** Disable close button & backdrop dismissal during critical saves */
  dismissDisabled?: boolean;
  /** Render a dark editorial Navy & Gold shell surface instead of light/dark adaptive */
  tone?: 'adaptive' | 'navy';
  /** When true, omits default header/body padding wrapper so custom modal layouts still inherit exact portal + visualViewport centering + stack locking */
  bare?: boolean;
  /** Extra classes for the modal card panel */
  panelClassName?: string;
  /** Extra classes for the scrollable body container (when not bare) */
  bodyClassName?: string;
}

/**
 * Global Tevok Modal Shell (v0.6.4).
 *
 * Guarantees across desktop & mobile:
 *  - Portal rendering to `document.body` (never trapped by sidebar offset, scroll containers, or CSS transforms)
 *  - Exact horizontal & vertical centering via `.teolearn-modal-viewport` + `useModalViewportLock` (`visualViewport` + safe-area insets)
 *  - Deterministic nested modal z-index stacking and top-only Escape key dismissal
 *  - Always-visible sticky header + accessible close button + internal body scroll (`flex-1 min-h-0 overflow-y-auto`)
 *  - Full background scroll & touch-drag lock while open
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  title,
  subtitle,
  eyebrow,
  headerIcon,
  maxWidthClass = 'max-w-2xl',
  headerActions,
  footer,
  children,
  ariaLabel,
  ariaLabelledBy,
  testId,
  minZIndex = 80,
  closeOnBackdrop = true,
  closeOnEscape = true,
  dismissDisabled = false,
  tone = 'adaptive',
  bare = false,
  panelClassName = '',
  bodyClassName = '',
}) => {
  const modalId = useId();
  const titleId = useId();
  const viewportBounds = useModalViewportLock(open);
  const [zIndex, setZIndex] = useState(minZIndex);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const handleEscape = () => {
      if (closeOnEscape && !dismissDisabled) {
        onCloseRef.current();
      }
    };

    const assignedZ = registerModalInStack(modalId, handleEscape);
    setZIndex(Math.max(minZIndex, assignedZ));

    const unsubscribe = subscribeModalStack(() => {
      setZIndex(getModalStackZIndex(modalId, minZIndex));
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (!closeOnEscape || dismissDisabled) return;
      if (isTopMostModal(modalId)) {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unsubscribe();
      unregisterModalFromStack(modalId);
    };
  }, [open, modalId, minZIndex, closeOnEscape, dismissDisabled]);

  useEffect(() => {
    if (!open) return;
    updateModalEscapeHandler(modalId, () => {
      if (closeOnEscape && !dismissDisabled) onCloseRef.current();
    });
  }, [open, modalId, closeOnEscape, dismissDisabled]);

  if (!open || typeof document === 'undefined') return null;

  const isNavy = tone === 'navy';
  const surfaceClasses = isNavy
    ? 'bg-[#0C1829] border border-[#C89E3C]/30 text-white dark'
    : 'bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-white/12 text-slate-900 dark:text-white';
  const headerBorderClasses = isNavy
    ? 'border-white/10 bg-[#0A1424]'
    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1D33]';
  const footerBorderClasses = isNavy
    ? 'border-white/10 bg-[#091220]'
    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#091220]';

  const maxHStyle = viewportBounds ? `${viewportBounds.maxDialogHeight}px` : '90dvh';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (!ariaLabel && title ? titleId : undefined)}
      data-testid={testId}
      className="teolearn-modal-viewport bg-[#060E1B]/75 backdrop-blur-sm animate-teolearn-backdrop"
      style={{
        zIndex,
        ...(viewportBounds
          ? { top: `${viewportBounds.top}px`, height: `${viewportBounds.height}px` }
          : {}),
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && closeOnBackdrop && !dismissDisabled) {
          onClose();
        }
      }}
    >
      {bare ? (
        <div
          className={`w-full ${maxWidthClass} flex flex-col overflow-hidden animate-teolearn-modal ${panelClassName}`}
          style={{ maxHeight: maxHStyle }}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      ) : (
        <div
          className={`w-full ${maxWidthClass} flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl animate-teolearn-modal ${surfaceClasses} ${panelClassName}`}
          style={{ maxHeight: maxHStyle }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className={`shrink-0 px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b flex items-start justify-between gap-3 ${headerBorderClasses}`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {headerIcon && <div className="shrink-0 mt-0.5">{headerIcon}</div>}
              <div className="space-y-0.5 min-w-0">
                {eyebrow && (
                  <div className="text-[11px] font-semibold text-[#A77D20] dark:text-[#DFB858]">
                    {eyebrow}
                  </div>
                )}
                {title && (
                  <h2
                    id={titleId}
                    className={`font-editorial text-lg sm:text-xl font-semibold leading-snug break-words ${
                      isNavy ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <div
                    className={`text-xs leading-relaxed break-words ${
                      isNavy ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {subtitle}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {headerActions}
              <InteractiveIconButton
                label="Fechar janela"
                tooltipPlacement="bottom"
                disabled={dismissDisabled}
                onClick={onClose}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${
                  isNavy
                    ? 'text-slate-300 hover:text-white hover:bg-white/10'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <X className="w-4 h-4" />
              </InteractiveIconButton>
            </div>
          </div>

          <div
            className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5 ${bodyClassName}`}
          >
            {children}
          </div>

          {footer && (
            <div
              className={`shrink-0 px-4 sm:px-6 py-3 sm:py-3.5 border-t pb-safe ${footerBorderClasses}`}
            >
              {footer}
            </div>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
};
