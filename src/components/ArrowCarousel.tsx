import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ArrowCarouselProps<T> {
  items: T[];
  renderItem: (item: T, index: number, isActive: boolean) => React.ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  itemClassName?: string;
  /** Default false for cleaner, shorter pages */
  showDots?: boolean;
  initialIndex?: number;
  /** Controlled index support (optional) */
  controlledIndex?: number;
  onIndexChange?: (idx: number) => void;
  /** Hide top counter/arrow header if parent renders custom navigation */
  hideHeader?: boolean;
}

export function ArrowCarousel<T>({
  items,
  renderItem,
  title,
  subtitle,
  headerRight,
  ariaLabel = 'Carrossel',
  className = '',
  itemClassName = 'w-full',
  showDots = false,
  initialIndex = 0,
  controlledIndex,
  onIndexChange,
  hideHeader = false,
}: ArrowCarouselProps<T>) {
  const [internalIndex, setInternalIndex] = useState(
    Math.min(Math.max(0, initialIndex), Math.max(0, items.length - 1))
  );
  const index = controlledIndex !== undefined
    ? Math.min(Math.max(0, controlledIndex), Math.max(0, items.length - 1))
    : internalIndex;

  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const isHorizontalDrag = useRef(false);
  const didDragRef = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const lastDxRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const prevIndexRef = useRef(index);
  const [slideDir, setSlideDir] = useState<'next' | 'prev' | 'none'>('none');

  useEffect(() => {
    if (index !== prevIndexRef.current) {
      setSlideDir(index > prevIndexRef.current ? 'next' : 'prev');
      prevIndexRef.current = index;
    }
  }, [index]);

  useEffect(() => {
    if (controlledIndex === undefined && internalIndex >= items.length && items.length > 0) {
      setInternalIndex(items.length - 1);
    }
  }, [items.length, internalIndex, controlledIndex]);

  const goTo = useCallback(
    (next: number) => {
      if (items.length === 0) return;
      const clamped = ((next % items.length) + items.length) % items.length;
      setSlideDir(next >= index ? 'next' : 'prev');
      prevIndexRef.current = clamped;
      if (controlledIndex === undefined) {
        setInternalIndex(clamped);
      }
      onIndexChange?.(clamped);
    },
    [items.length, onIndexChange, controlledIndex, index]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      goTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      goTo(index - 1);
    }
  };

  const shouldIgnoreSwipeStart = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('input, textarea, select, [role="dialog"], [data-no-swipe="true"]'));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (items.length <= 1 || shouldIgnoreSwipeStart(e.target)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    activePointerId.current = e.pointerId;
    isHorizontalDrag.current = false;
    didDragRef.current = false;
    lastDxRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || dragStartY.current === null) return;
    if (activePointerId.current !== null && e.pointerId !== activePointerId.current) return;

    const dx = e.clientX - dragStartX.current;
    const dy = e.clientY - dragStartY.current;
    if (!isHorizontalDrag.current) {
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        isHorizontalDrag.current = true;
        didDragRef.current = true;
        e.stopPropagation();
        try {
          containerRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unsupported
        }
      } else if (Math.abs(dy) > 12) {
        dragStartX.current = null;
        dragStartY.current = null;
        activePointerId.current = null;
        return;
      }
    }
    if (isHorizontalDrag.current) {
      e.stopPropagation();
      lastDxRef.current = dx;
      setDragOffset(Math.max(-110, Math.min(110, dx * 0.65)));
    }
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const pointerId = activePointerId.current;
    if (dragStartX.current !== null && isHorizontalDrag.current) {
      e?.stopPropagation();
      const dx = lastDxRef.current;
      if (dx <= -42) {
        goTo(index + 1);
      } else if (dx >= 42) {
        goTo(index - 1);
      }
      // Keep didDragRef true briefly so the trailing click event gets suppressed
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    } else {
      didDragRef.current = false;
    }
    if (pointerId !== null) {
      try {
        if (containerRef.current?.hasPointerCapture(pointerId)) {
          containerRef.current.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore
      }
    }
    dragStartX.current = null;
    dragStartY.current = null;
    activePointerId.current = null;
    isHorizontalDrag.current = false;
    lastDxRef.current = 0;
    setDragOffset(0);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  if (items.length === 0) return null;

  return (
    <section
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`outline-none focus-visible:ring-2 focus-visible:ring-gold-400/50 rounded-2xl ${className}`}
    >
      {!hideHeader && (title || items.length > 1 || headerRight) && (
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="min-w-0">
            {title && (
              <h2 className="font-editorial text-lg sm:text-xl font-semibold leading-tight break-words">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5 break-words">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight}
            {items.length > 1 && (
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] p-1">
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  aria-label="Anterior"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 px-1.5 min-w-[38px] text-center">
                  {index + 1}/{items.length}
                </span>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  aria-label="Próximo"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={handleClickCapture}
        data-carousel-swipe-surface="true"
        className={`relative overflow-x-clip touch-pan-y select-none px-1 py-0.5 ${
          items.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div
          key={index}
          className={`${itemClassName} will-change-transform ${
            dragOffset === 0
              ? slideDir === 'next'
                ? 'animate-slide-right transition-[transform,opacity] duration-250 ease-out'
                : slideDir === 'prev'
                ? 'animate-slide-left transition-[transform,opacity] duration-250 ease-out'
                : 'animate-teolearn-fade transition-[transform,opacity] duration-250 ease-out'
              : ''
          }`}
          style={{
            transform: dragOffset ? `translateX(${dragOffset}px)` : undefined,
            opacity: dragOffset ? Math.max(0.68, 1 - Math.abs(dragOffset) / 260) : undefined,
          }}
        >
          {renderItem(items[index], index, true)}
        </div>
      </div>

      {showDots && items.length > 1 && items.length <= 12 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ir para item ${i + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index
                  ? 'w-5 bg-navy-900 dark:bg-gold-400'
                  : 'w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
