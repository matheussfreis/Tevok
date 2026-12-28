/**
 * Tevok — High-Resolution Navy & Gold Visual Share Card Renderer
 *
 * Renders a crisp 1080×1080 (square) or 1080×1350 (portrait) PNG directly via Canvas 2D
 * using the official Tevok geometric keystone "T" emblem (`/public/icon.svg` coordinates),
 * with zero external network/CORS dependencies so it works reliably offline, on Android PWA,
 * iOS Safari, and desktop browsers.
 */

import type { NormalizedShareCardPayload } from './shareCardModel';

const NAVY_TOP = '#12243E';
const NAVY_MID = '#0C1829';
const NAVY_BOT = '#07101E';
const GOLD_BRIGHT = '#F7E5AE';
const GOLD_MID = '#DFB858';
const GOLD_DEEP = '#B9841E';
const INK_PRIMARY = '#F6F4EF';
const INK_SECONDARY = '#D3DBE8';
const INK_MUTED = '#95A5BD';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the official Tevok geometric keystone "T" emblem from `/public/icon.svg`
 * centered at `(x, y)` with side length `size`.
 */
function drawTevokEmblem(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 512;
  ctx.scale(scale, scale);

  // Badge background
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#132540');
  bgGrad.addColorStop(0.55, '#0B1628');
  bgGrad.addColorStop(1, '#070E1A');
  drawRoundedRect(ctx, 0, 0, 512, 512, 118);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle double gold border
  const frameGrad = ctx.createLinearGradient(0, 0, 512, 512);
  frameGrad.addColorStop(0, 'rgba(247,229,174,0.42)');
  frameGrad.addColorStop(1, 'rgba(185,132,30,0.18)');
  drawRoundedRect(ctx, 18, 18, 476, 476, 102);
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Gold metallic gradient for keystone T
  const goldGrad = ctx.createLinearGradient(0, 120, 0, 400);
  goldGrad.addColorStop(0, GOLD_BRIGHT);
  goldGrad.addColorStop(0.5, GOLD_MID);
  goldGrad.addColorStop(1, GOLD_DEEP);
  ctx.fillStyle = goldGrad;

  const drawPoly = (pts: [number, number][]) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
    ctx.fill();
  };

  // Crown beam
  drawPoly([
    [104, 128],
    [408, 128],
    [380, 194],
    [132, 194],
  ]);
  // Left pillar
  drawPoly([
    [176, 216],
    [244, 216],
    [244, 254],
    [206, 292],
    [244, 330],
    [244, 394],
    [176, 356],
  ]);
  // Right pillar
  drawPoly([
    [336, 216],
    [268, 216],
    [268, 254],
    [306, 292],
    [268, 330],
    [268, 394],
    [336, 356],
  ]);

  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  if (!text) return [];
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          lines[maxLines - 1] = truncateWithEllipsis(ctx, lines[maxLines - 1], maxWidth);
          return lines;
        }
      }
      current = word;
    }
  }
  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else if (lines.length > 0) {
      lines[lines.length - 1] = truncateWithEllipsis(ctx, lines[lines.length - 1], maxWidth);
    }
  }
  return lines;
}

function truncateWithEllipsis(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number,
  forceEllipsis = true,
): string {
  const clean = line.replace(/[,;:\-–—]+$/, '').trim();
  if (!forceEllipsis && ctx.measureText(clean).width <= maxWidth) {
    return clean;
  }
  let candidate = `${clean}…`;
  while (ctx.measureText(candidate).width > maxWidth && candidate.length > 4) {
    candidate = `${candidate.slice(0, -2).trim()}…`;
  }
  return candidate;
}

export interface RenderShareCardOptions {
  aspectOverride?: 'square' | 'portrait';
}

/**
 * Renders the visual Navy & Gold study card onto a high-res offscreen `<canvas>`.
 */
export function renderShareCardCanvas(
  payload: NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): HTMLCanvasElement {
  const aspect = options?.aspectOverride ?? payload.aspect;
  const width = 1080;
  const height = aspect === 'portrait' ? 1350 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Deep Navy atmospheric canvas background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, NAVY_TOP);
  bgGrad.addColorStop(0.52, NAVY_MID);
  bgGrad.addColorStop(1, NAVY_BOT);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle warm gold ambient light at top-right & bottom-left
  const topGlow = ctx.createRadialGradient(width * 0.85, height * 0.1, 10, width * 0.85, height * 0.1, 460);
  topGlow.addColorStop(0, 'rgba(223, 184, 88, 0.14)');
  topGlow.addColorStop(1, 'rgba(223, 184, 88, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  const botGlow = ctx.createRadialGradient(width * 0.16, height * 0.88, 10, width * 0.16, height * 0.88, 420);
  botGlow.addColorStop(0, 'rgba(223, 184, 88, 0.08)');
  botGlow.addColorStop(1, 'rgba(223, 184, 88, 0)');
  ctx.fillStyle = botGlow;
  ctx.fillRect(0, 0, width, height);

  // Editorial gold outer hairline border
  const margin = 46;
  const borderGrad = ctx.createLinearGradient(margin, margin, width - margin, height - margin);
  borderGrad.addColorStop(0, 'rgba(247, 229, 174, 0.42)');
  borderGrad.addColorStop(0.5, 'rgba(223, 184, 88, 0.18)');
  borderGrad.addColorStop(1, 'rgba(247, 229, 174, 0.34)');
  drawRoundedRect(ctx, margin, margin, width - margin * 2, height - margin * 2, 34);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner subtle architectural frame
  drawRoundedRect(ctx, margin + 12, margin + 12, width - (margin + 12) * 2, height - (margin + 12) * 2, 26);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const padX = 104;
  const contentWidth = width - padX * 2;
  const headerY = 98;

  // 2. Top Brand & Module Header
  drawTevokEmblem(ctx, padX, headerY, 64);

  ctx.textBaseline = 'top';
  ctx.fillStyle = GOLD_MID;
  ctx.font = '700 22px "Inter", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(payload.moduleLabel.toUpperCase(), padX + 84, headerY + 6);

  if (payload.kicker) {
    ctx.fillStyle = INK_MUTED;
    ctx.font = '500 22px "Inter", "Segoe UI", system-ui, sans-serif';
    const kickerText = truncateWithEllipsis(ctx, payload.kicker, contentWidth - 110, false);
    ctx.fillText(kickerText, padX + 84, headerY + 36);
  } else {
    ctx.fillStyle = INK_MUTED;
    ctx.font = '500 20px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Formação Bíblica & Teológica', padX + 84, headerY + 36);
  }

  // Thin gold divider under header
  const dividerY = headerY + 88;
  const divGrad = ctx.createLinearGradient(padX, dividerY, padX + contentWidth, dividerY);
  divGrad.addColorStop(0, 'rgba(223, 184, 88, 0.55)');
  divGrad.addColorStop(0.5, 'rgba(223, 184, 88, 0.16)');
  divGrad.addColorStop(1, 'rgba(223, 184, 88, 0.04)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(padX, dividerY, contentWidth, 2);

  // 3. Measure Main Body Block for Balanced Vertical Rhythm
  const footerReserved = 132;
  const availableTop = dividerY + 46;
  const availableBottom = height - footerReserved;
  const availableHeight = availableBottom - availableTop;

  const serifFont = 'Georgia, "Times New Roman", "Palatino Linotype", serif';
  const sansFont = '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif';

  // Choose quote font size dynamically based on length
  const quoteLen = payload.quote.length;
  const quoteFontSize =
    quoteLen === 0
      ? 0
      : quoteLen <= 90
        ? 44
        : quoteLen <= 155
          ? 38
          : quoteLen <= 215
            ? 33
            : 29;
  const quoteLineHeight = Math.round(quoteFontSize * 1.42);

  // Title lines
  let titleLines: string[] = [];
  const titleFontSize = payload.quote ? 34 : 44;
  const titleLineHeight = Math.round(titleFontSize * 1.28);
  if (payload.title) {
    ctx.font = `700 ${titleFontSize}px ${serifFont}`;
    titleLines = wrapLines(ctx, payload.title, contentWidth, 2);
  }

  // Quote lines
  let quoteLines: string[] = [];
  if (payload.quote) {
    ctx.font = `italic 500 ${quoteFontSize}px ${serifFont}`;
    quoteLines = wrapLines(ctx, `“${payload.quote}”`, contentWidth - 28, aspect === 'portrait' ? 7 : 5);
  }

  // Reflection box lines
  let reflectionLines: string[] = [];
  const reflFontSize = aspect === 'portrait' ? 25 : 23;
  const reflLineHeight = Math.round(reflFontSize * 1.5);
  if (payload.reflection) {
    ctx.font = `400 ${reflFontSize}px ${sansFont}`;
    reflectionLines = wrapLines(ctx, payload.reflection, contentWidth - 64, aspect === 'portrait' ? 6 : 4);
  }

  // Compute total height to vertically center smoothly
  let totalHeight = 0;
  if (titleLines.length) totalHeight += titleLines.length * titleLineHeight + 22;
  if (quoteLines.length) totalHeight += quoteLines.length * quoteLineHeight + 22;
  if (payload.reference) totalHeight += 36 + (reflectionLines.length ? 36 : 0);
  const reflBoxHeight =
    reflectionLines.length > 0 ? 54 + reflectionLines.length * reflLineHeight + 28 : 0;
  if (reflBoxHeight) totalHeight += reflBoxHeight;

  let cursorY = availableTop + Math.max(0, Math.floor((availableHeight - totalHeight) * 0.42));

  // Render Title
  if (titleLines.length > 0) {
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = `700 ${titleFontSize}px ${serifFont}`;
    for (const line of titleLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += titleLineHeight;
    }
    cursorY += 22;
  }

  // Render Quote with left gold bar accent
  if (quoteLines.length > 0) {
    const quoteBlockHeight = quoteLines.length * quoteLineHeight;
    const barGrad = ctx.createLinearGradient(padX, cursorY, padX, cursorY + quoteBlockHeight);
    barGrad.addColorStop(0, GOLD_BRIGHT);
    barGrad.addColorStop(1, GOLD_DEEP);
    drawRoundedRect(ctx, padX, cursorY + 4, 6, Math.max(24, quoteBlockHeight - 10), 3);
    ctx.fillStyle = barGrad;
    ctx.fill();

    ctx.fillStyle = INK_PRIMARY;
    ctx.font = `italic 500 ${quoteFontSize}px ${serifFont}`;
    for (const line of quoteLines) {
      ctx.fillText(line, padX + 28, cursorY);
      cursorY += quoteLineHeight;
    }
    cursorY += 20;
  }

  // Render Reference
  if (payload.reference) {
    ctx.fillStyle = GOLD_MID;
    ctx.font = `700 24px ${sansFont}`;
    ctx.fillText(`— ${payload.reference}`, padX + (quoteLines.length > 0 ? 28 : 0), cursorY);
    cursorY += 36 + (reflectionLines.length > 0 ? 34 : 0);
  }

  // Render Reflection Card
  if (reflectionLines.length > 0) {
    drawRoundedRect(ctx, padX, cursorY, contentWidth, reflBoxHeight, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 184, 88, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = GOLD_MID;
    ctx.font = `700 18px ${sansFont}`;
    ctx.fillText(payload.reflectionLabel.toUpperCase(), padX + 32, cursorY + 24);

    ctx.fillStyle = INK_SECONDARY;
    ctx.font = `400 ${reflFontSize}px ${sansFont}`;
    let rY = cursorY + 56;
    for (const line of reflectionLines) {
      ctx.fillText(line, padX + 32, rY);
      rY += reflLineHeight;
    }
  }

  // 4. Footer Branding (clean & understated)
  const footerLineY = height - 118;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(padX, footerLineY, contentWidth, 1.5);

  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = `700 23px ${serifFont}`;
  ctx.fillText('Tevok', padX, footerLineY + 24);

  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 19px ${sansFont}`;
  ctx.fillText('Formação Bíblica & Teológica', padX + 82, footerLineY + 28);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(223, 184, 88, 0.65)';
  ctx.font = `600 18px ${sansFont}`;
  ctx.fillText('TEVOK APP', padX + contentWidth, footerLineY + 28);
  ctx.textAlign = 'left';

  return canvas;
}

export function renderShareCardDataUrl(
  payload: NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): string {
  const canvas = renderShareCardCanvas(payload, options);
  return canvas.toDataURL('image/png', 1.0);
}

export async function renderShareCardBlob(
  payload: NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<Blob | null> {
  const canvas = renderShareCardCanvas(payload, options);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

export type SmartShareResult =
  | { status: 'shared_image' }
  | { status: 'shared_text' }
  | { status: 'downloaded_image' }
  | { status: 'cancelled' }
  | { status: 'copied_text' };

export function canUseNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

export async function copyShareCardText(payload: NormalizedShareCardPayload): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(payload.shareText);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = payload.shareText;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function downloadShareCardPng(
  payload: NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<boolean> {
  try {
    const blob = await renderShareCardBlob(payload, options);
    const url = blob
      ? URL.createObjectURL(blob)
      : renderShareCardDataUrl(payload, options);
    const link = document.createElement('a');
    link.href = url;
    link.download = payload.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (blob) {
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Triggers native sharing with PNG image file when supported (Android / iOS / modern desktop),
 * gracefully falling back to native text share or PNG download.
 */
export async function triggerSmartShare(
  payload: NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<SmartShareResult> {
  const blob = await renderShareCardBlob(payload, options);

  if (canUseNativeShare()) {
    if (blob && typeof File !== 'undefined') {
      const file = new File([blob], payload.fileName, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
      if (canShareFiles) {
        try {
          await navigator.share({
            files: [file],
            title: `${payload.moduleLabel} — Tevok`,
            text: payload.shareText,
          });
          return { status: 'shared_image' };
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            return { status: 'cancelled' };
          }
          // Fall through to text share
        }
      }
    }

    try {
      await navigator.share({
        title: `${payload.moduleLabel} — Tevok`,
        text: payload.shareText,
      });
      return { status: 'shared_text' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { status: 'cancelled' };
      }
    }
  }

  const downloaded = await downloadShareCardPng(payload, options);
  if (downloaded) return { status: 'downloaded_image' };
  await copyShareCardText(payload);
  return { status: 'copied_text' };
}
