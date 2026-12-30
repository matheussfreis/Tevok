import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  computeInteractiveTooltipPosition,
  hasExceededLongPressDrag,
  INTERACTIVE_ICON_HOVER_DELAY_MS,
  INTERACTIVE_ICON_LONG_PRESS_MS,
  INTERACTIVE_ICON_TOOLTIP_AUTO_HIDE_MS,
  type ComputedTooltipCoords,
  type TooltipPlacement,
} from '../../utils/interactiveIconTooltip';

// Global singleton closer so only one interactive icon tooltip is visible at once
let closeActiveTooltipFn: (() => void) | null = null;

export interface InteractiveIconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  /** Concise accessible name & tooltip label (e.g. "Molduras do perfil"). */
  label: string;
  /** Optional short secondary explanation shown inside the tooltip on long-press/hover. */
  description?: string;
  /** Optional alias for tooltip text when distinct from `label`. */
  tooltip?: string;
  /** Preferred tooltip placement relative to the button. */
  tooltipPlacement?: TooltipPlacement;
  /** Optional visual badge dot or compact count displayed cleanly at corner. */
  badgeCount?: number | null;
  /** Optional icon element alias when `children` is not provided. */
  icon?: React.ReactNode;
  /** Children should be the icon element (e.g. <Sparkles className="w-4 h-4" />). */
  children?: React.ReactNode;
}

/**
 * Global Tevok Interactive Icon Button (v0.6.4).
 *
 * Behavior:
 *  - Tap / click: executes `onClick` immediately with crisp visual feedback.
 *  - Long press (touch or mouse hold >= 460ms): reveals an explanatory floating tooltip
 *    without firing the click action on release.
 *  - Desktop hover / keyboard focus-visible: shows the same concise tooltip without blocking clicks.
 *  - Accessible: always exposes `aria-label` and `aria-describedby` while tooltip is open.
 */
export const InteractiveIconButton: React.FC<InteractiveIconButtonProps> = ({
  label,
  description,
  tooltip,
  tooltipPlacement = 'top',
  badgeCount = null,
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  icon,
  children,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onContextMenu,
  ...rest
}) => {
  const tooltipId = useId();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [coords, setCoords] = useState<ComputedTooltipCoords | null>(null);

  const longPressTimerRef = useRef<number | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const autoHideTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const clearTimers = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  const hideTooltip = useCallback(() => {
    clearTimers();
    setTooltipOpen(false);
  }, [clearTimers]);

  const positionTooltip = useCallback(() => {
    if (typeof window === 'undefined' || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const measuredW = tooltipRef.current?.offsetWidth ?? Math.min(240, Math.max(120, label.length * 7.5 + 24));
    const measuredH = tooltipRef.current?.offsetHeight ?? (description ? 52 : 34);
    const next = computeInteractiveTooltipPosition({
      anchor: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      },
      tooltipWidth: measuredW,
      tooltipHeight: measuredH,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      preferredPlacement: tooltipPlacement,
    });
    setCoords(next);
  }, [description, label, tooltipPlacement]);

  const openTooltip = useCallback(
    (autoHide: boolean) => {
      if (closeActiveTooltipFn && closeActiveTooltipFn !== hideTooltip) {
        closeActiveTooltipFn();
      }
      closeActiveTooltipFn = hideTooltip;
      positionTooltip();
      setTooltipOpen(true);

      if (autoHideTimerRef.current !== null) {
        window.clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
      if (autoHide) {
        autoHideTimerRef.current = window.setTimeout(() => {
          setTooltipOpen(false);
        }, INTERACTIVE_ICON_TOOLTIP_AUTO_HIDE_MS);
      }
    },
    [hideTooltip, positionTooltip],
  );

  // Re-measure right after tooltip mounts so exact rendered dimensions are clamped
  useEffect(() => {
    if (!tooltipOpen) return;
    const raf = window.requestAnimationFrame(() => {
      positionTooltip();
    });
    const dismiss = () => setTooltipOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTooltipOpen(false);
    };
    window.addEventListener('scroll', dismiss, { passive: true, capture: true });
    window.addEventListener('resize', dismiss, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [tooltipOpen, positionTooltip]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (closeActiveTooltipFn === hideTooltip) {
        closeActiveTooltipFn = null;
      }
    };
  }, [clearTimers, hideTooltip]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(e);
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    longPressTriggeredRef.current = false;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };

    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
    }
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      openTooltip(true);
    }, INTERACTIVE_ICON_LONG_PRESS_MS);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(e);
    if (!pointerStartRef.current || longPressTimerRef.current === null) return;
    if (
      hasExceededLongPressDrag(
        pointerStartRef.current.x,
        pointerStartRef.current.y,
        e.clientX,
        e.clientY,
      )
    ) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
      pointerStartRef.current = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerUp?.(e);
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pointerStartRef.current = null;
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerCancel?.(e);
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pointerStartRef.current = null;
    longPressTriggeredRef.current = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (longPressTriggeredRef.current) {
      // Release immediately after long press: keep tooltip visible and do NOT execute action
      e.preventDefault();
      e.stopPropagation();
      longPressTriggeredRef.current = false;
      return;
    }
    hideTooltip();
    onClick?.(e);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseEnter?.(e);
    if (disabled) return;
    // Only schedule hover tooltip on fine pointers (desktop mouse)
    if (typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches) {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = window.setTimeout(() => {
        openTooltip(false);
      }, INTERACTIVE_ICON_HOVER_DELAY_MS);
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(e);
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (!longPressTriggeredRef.current) {
      setTooltipOpen(false);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    onFocus?.(e);
    if (disabled) return;
    if (e.currentTarget.matches(':focus-visible')) {
      openTooltip(false);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
    onBlur?.(e);
    hideTooltip();
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Prevent native mobile long-press context menu from interrupting our explanatory tooltip
    e.preventDefault();
    onContextMenu?.(e);
  };

  const showBadge = typeof badgeCount === 'number' && badgeCount > 0;
  const effectiveDescription =
    description ?? (tooltip && tooltip.trim() !== label.trim() ? tooltip : undefined);

  return (
    <>
      <button
        ref={btnRef}
        type={type}
        disabled={disabled}
        aria-label={label}
        aria-describedby={tooltipOpen ? tooltipId : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
        className={`relative inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed select-none touch-manipulation transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89E3C] ${className}`}
        {...rest}
      >
        {children ?? icon}
        {showBadge && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C89E3C] text-[#08101C] border border-[#0B1628] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center leading-none shadow-sm"
          >
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
      </button>

      {tooltipOpen &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            data-testid="interactive-icon-tooltip"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              zIndex: 10000,
            }}
            className="pointer-events-none max-w-[240px] rounded-xl bg-[#0B1628]/96 text-white border border-[#C89E3C]/45 px-3 py-1.5 shadow-xl backdrop-blur-md animate-pop-in"
          >
            <div className="text-[11px] font-semibold leading-snug text-[#F5DC8E] whitespace-normal">
              {label}
            </div>
            {effectiveDescription && (
              <div className="text-[10px] text-slate-300 leading-snug mt-0.5 whitespace-normal">
                {effectiveDescription}
              </div>
            )}
            <span
              aria-hidden="true"
              style={{ left: `${coords.arrowOffsetX}px` }}
              className={`absolute -translate-x-1/2 w-2 h-2 rotate-45 bg-[#0B1628] border-[#C89E3C]/45 ${
                coords.placement === 'top'
                  ? '-bottom-1 border-r border-b'
                  : '-top-1 border-l border-t'
              }`}
            />
          </div>,
          document.body,
        )}
    </>
  );
};
