/**
 * Pure, side-effect-free logic for Tevok's global interactive icon tooltip system (v0.6.4).
 *
 * Interaction contract:
 *  - Normal tap / click: executes button action immediately.
 *  - Long press (>= LONG_PRESS_DELAY_MS without dragging > MAX_DRAG_PX):
 *      reveals an explanatory tooltip and suppresses the synthetic click on release.
 *  - Desktop hover / keyboard focus-visible: displays the same concise tooltip without obstructing UI.
 */

export const INTERACTIVE_ICON_LONG_PRESS_MS = 460;
export const INTERACTIVE_ICON_MAX_DRAG_PX = 10;
export const INTERACTIVE_ICON_TOOLTIP_AUTO_HIDE_MS = 2600;
export const INTERACTIVE_ICON_HOVER_DELAY_MS = 380;

export interface RectBox {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}

export type TooltipPlacement = 'top' | 'bottom';

export interface ComputedTooltipCoords {
  readonly top: number;
  readonly left: number;
  readonly placement: TooltipPlacement;
  readonly arrowOffsetX: number;
}

/**
 * Computes viewport-clamped coordinates for a floating tooltip anchored to a button rect.
 * Prevents horizontal overflow on narrow mobile screens (320px-430px) and flips below
 * when the anchor is near the top safe area / app bar.
 */
export function computeInteractiveTooltipPosition(params: {
  readonly anchor: RectBox;
  readonly tooltipWidth: number;
  readonly tooltipHeight: number;
  readonly viewport: ViewportSize;
  readonly preferredPlacement?: TooltipPlacement;
  readonly marginPx?: number;
  readonly gapPx?: number;
}): ComputedTooltipCoords {
  const margin = Math.max(8, params.marginPx ?? 12);
  const gap = Math.max(6, params.gapPx ?? 8);
  const tipW = Math.max(40, Math.min(params.tooltipWidth, params.viewport.width - margin * 2));
  const tipH = Math.max(24, params.tooltipHeight);

  const anchorCenterX = params.anchor.left + params.anchor.width / 2;
  const rawLeft = anchorCenterX - tipW / 2;
  const minLeft = margin;
  const maxLeft = Math.max(margin, params.viewport.width - margin - tipW);
  const left = Math.round(Math.min(maxLeft, Math.max(minLeft, rawLeft)));

  const spaceAbove = params.anchor.top - margin;
  const spaceBelow = params.viewport.height - (params.anchor.top + params.anchor.height) - margin;

  let placement: TooltipPlacement = params.preferredPlacement ?? 'top';
  if (placement === 'top' && spaceAbove < tipH + gap && spaceBelow >= spaceAbove) {
    placement = 'bottom';
  } else if (placement === 'bottom' && spaceBelow < tipH + gap && spaceAbove > spaceBelow) {
    placement = 'top';
  }

  const rawTop =
    placement === 'top'
      ? params.anchor.top - tipH - gap
      : params.anchor.top + params.anchor.height + gap;

  const minTop = margin;
  const maxTop = Math.max(margin, params.viewport.height - margin - tipH);
  const top = Math.round(Math.min(maxTop, Math.max(minTop, rawTop)));

  const rawArrowX = anchorCenterX - left;
  const arrowOffsetX = Math.round(Math.min(tipW - 14, Math.max(14, rawArrowX)));

  return { top, left, placement, arrowOffsetX };
}

/**
 * Determines whether a touch/pointer movement exceeded drag tolerance,
 * canceling an in-flight long-press gesture so scrolling never triggers tooltips.
 */
export function hasExceededLongPressDrag(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  maxDragPx = INTERACTIVE_ICON_MAX_DRAG_PX,
): boolean {
  const dx = currentX - startX;
  const dy = currentY - startY;
  return dx * dx + dy * dy > maxDragPx * maxDragPx;
}
