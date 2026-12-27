import { useEffect, useState } from 'react';

export interface VisualViewportBounds {
  top: number;
  height: number;
  maxDialogHeight: number;
}

export interface ScrollPositionSnapshot {
  scrollX: number;
  scrollY: number;
}

/**
 * Computes safe fixed overlay coordinates and max dialog height respecting
 * mobile virtual keyboards (`window.visualViewport`) with safe fallback.
 */
export function computeVisualViewportBounds(input: {
  layoutHeight: number;
  visualHeight?: number | null;
  visualOffsetTop?: number | null;
  paddingPx?: number;
}): VisualViewportBounds {
  const padding = Math.max(16, input.paddingPx ?? 32);
  const rawLayoutH = Number.isFinite(input.layoutHeight) && input.layoutHeight > 0
    ? input.layoutHeight
    : 720;
  const rawVisualH =
    typeof input.visualHeight === 'number' &&
    Number.isFinite(input.visualHeight) &&
    input.visualHeight > 0
      ? Math.min(rawLayoutH, input.visualHeight)
      : rawLayoutH;
  const offsetTop =
    typeof input.visualOffsetTop === 'number' &&
    Number.isFinite(input.visualOffsetTop) &&
    input.visualOffsetTop >= 0
      ? input.visualOffsetTop
      : 0;

  const safeHeight = Math.max(240, Math.round(rawVisualH));
  const maxDialogHeight = Math.max(200, safeHeight - padding);

  return {
    top: Math.round(offsetTop),
    height: safeHeight,
    maxDialogHeight,
  };
}

export function normalizeScrollSnapshot(scrollX: number, scrollY: number): ScrollPositionSnapshot {
  return {
    scrollX: Number.isFinite(scrollX) && scrollX > 0 ? Math.round(scrollX) : 0,
    scrollY: Number.isFinite(scrollY) && scrollY > 0 ? Math.round(scrollY) : 0,
  };
}

interface SavedDomStyles {
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverflow: string;
  bodyOverscroll: string;
  htmlOverflow: string;
  htmlOverscroll: string;
  htmlScrollBehavior: string;
}

let activeModalLocks = 0;
let lockedScrollSnapshot: ScrollPositionSnapshot = { scrollX: 0, scrollY: 0 };
let savedStyles: SavedDomStyles | null = null;

function acquireGlobalScrollLock(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  activeModalLocks += 1;
  if (activeModalLocks > 1) return;

  const docEl = document.documentElement;
  const body = document.body;
  lockedScrollSnapshot = normalizeScrollSnapshot(window.scrollX, window.scrollY);

  savedStyles = {
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyOverflow: body.style.overflow,
    bodyOverscroll: body.style.overscrollBehavior,
    htmlOverflow: docEl.style.overflow,
    htmlOverscroll: docEl.style.overscrollBehavior,
    htmlScrollBehavior: docEl.style.scrollBehavior,
  };

  docEl.style.overflow = 'hidden';
  docEl.style.overscrollBehavior = 'none';

  body.classList.add('teolearn-modal-open');
  body.style.position = 'fixed';
  body.style.top = `-${lockedScrollSnapshot.scrollY}px`;
  body.style.left = `-${lockedScrollSnapshot.scrollX}px`;
  body.style.right = '0';
  body.style.width = '100%';
  body.style.overflow = 'hidden';
  body.style.overscrollBehavior = 'none';
}

function releaseGlobalScrollLock(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  activeModalLocks = Math.max(0, activeModalLocks - 1);
  if (activeModalLocks > 0) return;

  const docEl = document.documentElement;
  const body = document.body;
  const prev = savedStyles;
  const target = lockedScrollSnapshot;
  savedStyles = null;

  body.classList.remove('teolearn-modal-open');

  if (prev) {
    body.style.position = prev.bodyPosition;
    body.style.top = prev.bodyTop;
    body.style.left = prev.bodyLeft;
    body.style.right = prev.bodyRight;
    body.style.width = prev.bodyWidth;
    body.style.overflow = prev.bodyOverflow;
    body.style.overscrollBehavior = prev.bodyOverscroll;
    docEl.style.overflow = prev.htmlOverflow;
    docEl.style.overscrollBehavior = prev.htmlOverscroll;
    docEl.style.scrollBehavior = 'auto';
  } else {
    body.style.position = '';
    body.style.top = '';
    body.style.left = '';
    body.style.right = '';
    body.style.width = '';
    body.style.overflow = '';
    body.style.overscrollBehavior = '';
    docEl.style.overflow = '';
    docEl.style.overscrollBehavior = '';
  }

  window.scrollTo(target.scrollX, target.scrollY);
  if (prev) {
    docEl.style.scrollBehavior = prev.htmlScrollBehavior;
  }
}

/**
 * Locks background scrolling (preserving exact scrollX/scrollY and blocking
 * mobile touch drag / horizontal pan behind modals) and keeps modal wrappers
 * centered inside `window.visualViewport` even with an open soft keyboard.
 */
export function useModalViewportLock(open: boolean): VisualViewportBounds | null {
  const [bounds, setBounds] = useState<VisualViewportBounds | null>(null);

  useEffect(() => {
    if (!open) {
      setBounds(null);
      return;
    }

    acquireGlobalScrollLock();

    const syncBounds = () => {
      if (typeof window === 'undefined') return;
      const vv = window.visualViewport;
      setBounds(
        computeVisualViewportBounds({
          layoutHeight: window.innerHeight,
          visualHeight: vv?.height ?? null,
          visualOffsetTop: vv?.offsetTop ?? null,
        }),
      );
    };

    syncBounds();

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    vv?.addEventListener('resize', syncBounds);
    vv?.addEventListener('scroll', syncBounds);
    window.addEventListener('resize', syncBounds);

    return () => {
      vv?.removeEventListener('resize', syncBounds);
      vv?.removeEventListener('scroll', syncBounds);
      window.removeEventListener('resize', syncBounds);
      releaseGlobalScrollLock();
    };
  }, [open]);

  return bounds;
}
