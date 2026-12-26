// Smart Magnet Viewport Focus engine for Teolearn
// Smoothly centers priority content into view when switching views or opening items, respecting accessibility (prefers-reduced-motion).

import { useEffect, useRef } from 'react';

export function useScrollMagnet(triggerKey: any, enabled = true, block: ScrollLogicalPosition = 'center') {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Small delay to ensure rendering and layout settle
    const timer = setTimeout(() => {
      try {
        el.scrollIntoView({
          behavior: 'smooth',
          block,
          inline: 'nearest',
        });
      } catch {
        // Fallback for older browsers
        el.scrollIntoView();
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [triggerKey, enabled, block]);

  return ref;
}
