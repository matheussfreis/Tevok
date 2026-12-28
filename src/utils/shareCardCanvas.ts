/**
 * Tevok — Local High-Resolution Visual Card Renderer & Native Share Orchestrator
 *
 * 100% local Canvas 2D renderer (zero external APIs / zero AI / zero remote assets)
 * supporting:
 * - 3 official formats: Quadrado 1:1 (1080×1080), Stories 9:16 (1080×1920), Feed 4:5 (1080×1350)
 * - 4 official Tevok visual templates: Clássico Navy & Gold, Minimalista,
 *   Destaque Versículo, Contemplativo
 * - Official Tevok geometric keystone "T" emblem (`/public/icon.svg` coordinates)
 * - Adaptive typography & zero-clipping layout verification
 * - Strict respect for `includeDescription` (unchecked by default -> image-only payload!)
 * - Honest platform capability detection & fallback without faking unsupported intents
 */

import {
  composeShareCard,
  computeCardTypographyPlan,
  createShareStudioDraft,
  getShareTemplateDef,
  type ComposedShareCard,
  type NormalizedShareCardPayload,
  type ShareFormatId,
  type ShareTemplateId,
} from './shareCardModel';

const SERIF_FONT = 'Georgia, "Palatino Linotype", "Times New Roman", serif';
const SANS_FONT = '"Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif';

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
 * at `(x, y)` with side length `size`.
 */
function drawTevokEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  variant: 'dark' | 'light' = 'dark',
) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 512;
  ctx.scale(scale, scale);

  // Badge background — official deep Navy keeps the emblem crisp on both dark & light templates
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#132540');
  bgGrad.addColorStop(0.55, '#0B1628');
  bgGrad.addColorStop(1, '#070E1A');
  drawRoundedRect(ctx, 0, 0, 512, 512, 118);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  const frameGrad = ctx.createLinearGradient(0, 0, 512, 512);
  frameGrad.addColorStop(0, variant === 'light' ? 'rgba(185,132,30,0.62)' : 'rgba(247,229,174,0.45)');
  frameGrad.addColorStop(1, 'rgba(185,132,30,0.22)');
  drawRoundedRect(ctx, 18, 18, 476, 476, 102);
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 6;
  ctx.stroke();

  const goldGrad = ctx.createLinearGradient(0, 120, 0, 400);
  goldGrad.addColorStop(0, '#F7E5AE');
  goldGrad.addColorStop(0.5, '#DFB858');
  goldGrad.addColorStop(1, '#B9841E');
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

function clampSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  const clean = text.trim();
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let candidate = `${clean}…`;
  while (ctx.measureText(candidate).width > maxWidth && candidate.length > 4) {
    candidate = `${candidate.slice(0, -2).trim()}…`;
  }
  return candidate;
}

function isComposedCard(
  input: ComposedShareCard | NormalizedShareCardPayload,
): input is ComposedShareCard {
  return 'templateId' in input && 'width' in input && 'height' in input;
}

export interface RenderShareCardOptions {
  aspectOverride?: 'square' | 'portrait';
  formatOverride?: ShareFormatId;
  templateOverride?: ShareTemplateId;
}

function toComposedCard(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): ComposedShareCard {
  if (isComposedCard(payload)) {
    const format = options?.formatOverride ?? payload.format;
    const templateId = options?.templateOverride ?? payload.templateId;
    if (format === payload.format && templateId === payload.templateId) {
      return payload;
    }
    const width = 1080;
    const height = format === 'stories' ? 1920 : format === 'feed' ? 1350 : 1080;
    return { ...payload, format, templateId, width, height };
  }

  const format: ShareFormatId =
    options?.formatOverride ??
    (options?.aspectOverride === 'portrait'
      ? 'feed'
      : options?.aspectOverride === 'square'
        ? 'square'
        : payload.suggestedFormat);
  const draft = createShareStudioDraft(
    {
      origin: payload.origin,
      moduleLabel: payload.moduleLabel,
      kicker: payload.kicker,
      title: payload.title,
      quote: payload.quote,
      reference: payload.reference,
      reflection: payload.reflection,
      reflectionLabel: payload.reflectionLabel,
      prayer: payload.prayer,
      prayerLabel: payload.prayerLabel,
      extraText: payload.extra,
      extraLabel: payload.extraLabel,
    },
    {
      preferredFormat: format,
      preferredTemplate: options?.templateOverride ?? 'navy_gold',
    },
  );
  return composeShareCard(draft);
}

/**
 * Renders any composed Tevok Share Studio card onto a crisp high-res Canvas 2D.
 */
export function renderShareCardCanvas(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): HTMLCanvasElement {
  const card = toComposedCard(payload, options);
  const template = getShareTemplateDef(card.templateId);
  const pal = template.palette;
  const { width, height } = card;
  const isStories = card.format === 'stories';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Background Atmosphere per Template
  const bgGrad = ctx.createLinearGradient(0, 0, width * 0.85, height);
  bgGrad.addColorStop(0, pal.bgTop);
  bgGrad.addColorStop(0.52, pal.bgMid);
  bgGrad.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient radial highlights
  const topGlow = ctx.createRadialGradient(
    width * (card.templateId === 'contemplative' ? 0.5 : 0.84),
    height * (card.templateId === 'contemplative' ? 0.22 : 0.10),
    12,
    width * (card.templateId === 'contemplative' ? 0.5 : 0.84),
    height * (card.templateId === 'contemplative' ? 0.22 : 0.10),
    isStories ? 640 : 480,
  );
  topGlow.addColorStop(0, pal.glowPrimary);
  topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  const botGlow = ctx.createRadialGradient(
    width * 0.18,
    height * 0.88,
    12,
    width * 0.18,
    height * 0.88,
    isStories ? 540 : 420,
  );
  botGlow.addColorStop(0, pal.glowSecondary);
  botGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = botGlow;
  ctx.fillRect(0, 0, width, height);

  // Decorative architectural framing tailored by template
  const margin = isStories ? 48 : 44;
  drawRoundedRect(ctx, margin, margin, width - margin * 2, height - margin * 2, 34);
  ctx.strokeStyle = pal.outerBorder;
  ctx.lineWidth = card.templateId === 'minimalist' ? 1.5 : 2;
  ctx.stroke();

  if (card.templateId !== 'minimalist') {
    drawRoundedRect(
      ctx,
      margin + 12,
      margin + 12,
      width - (margin + 12) * 2,
      height - (margin + 12) * 2,
      26,
    );
    ctx.strokeStyle = pal.innerBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Contemplative template subtle corner brackets
  if (card.templateId === 'contemplative') {
    const cInset = margin + 26;
    const cLen = 30;
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    const corners: Array<[number, number, number, number]> = [
      [cInset, cInset, 1, 1],
      [width - cInset, cInset, -1, 1],
      [cInset, height - cInset, 1, -1],
      [width - cInset, height - cInset, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cLen, cy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // 2. Measure with Real Canvas Font Metrics via Adaptive Planner
  const canvasMeasure = (text: string, fontSize: number, bold = false, serif = false): number => {
    ctx.font = `${bold ? 700 : 400} ${fontSize}px ${serif ? SERIF_FONT : SANS_FONT}`;
    return ctx.measureText(text).width;
  };
  const plan = computeCardTypographyPlan(card, canvasMeasure);

  const { padX, contentWidth } = plan;
  const headerY = isStories ? 124 : 92;

  // 3. Header with Official Discrete Tevok Emblem + Module Label
  drawTevokEmblem(ctx, padX, headerY, 64, pal.isLight ? 'light' : 'dark');

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = pal.accent;
  ctx.font = `700 22px ${SANS_FONT}`;
  ctx.fillText(
    clampSingleLine(ctx, card.moduleLabel.toUpperCase(), contentWidth - 90),
    padX + 84,
    headerY + 6,
  );

  ctx.fillStyle = pal.inkMuted;
  ctx.font = `500 21px ${SANS_FONT}`;
  const subHeader = card.kicker || 'Formação Bíblica & Teológica';
  ctx.fillText(clampSingleLine(ctx, subHeader, contentWidth - 90), padX + 84, headerY + 36);

  // Subtle header hairline divider
  const dividerY = headerY + 90;
  const divGrad = ctx.createLinearGradient(padX, dividerY, padX + contentWidth, dividerY);
  divGrad.addColorStop(0, pal.divider);
  divGrad.addColorStop(0.55, pal.footerRule);
  divGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(padX, dividerY, contentWidth, 2);

  // Verse Focus Watermark Quote Ornament
  if (template.showWatermarkQuote && plan.quoteLines.length > 0) {
    ctx.save();
    ctx.fillStyle = pal.accent;
    ctx.globalAlpha = 0.08;
    ctx.font = `700 ${isStories ? 280 : 220}px ${SERIF_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('“', width / 2, Math.max(dividerY + 12, plan.startY - 96));
    ctx.restore();
  }

  // 4. Render Adaptive Body Blocks (strictly within [availableTop, availableBottom])
  let cursorY = plan.startY;
  const centered = template.quoteCentered;
  const blockGap = Math.max(16, Math.round(24 * plan.scale));

  // Title
  if (plan.titleLines.length > 0) {
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.font = `700 ${plan.titleFontSize}px ${SERIF_FONT}`;
    ctx.textAlign = centered ? 'center' : 'left';
    const titleX = centered ? width / 2 : padX;
    for (const line of plan.titleLines) {
      ctx.fillText(line, titleX, cursorY);
      cursorY += plan.titleLineHeight;
    }
    cursorY += blockGap;
  }

  // Primary Quote / Verse
  if (plan.quoteLines.length > 0) {
    const quoteBlockHeight = plan.quoteLines.length * plan.quoteLineHeight;

    if (centered) {
      // Top ornamental gold hairline rule
      ctx.fillStyle = pal.accent;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(width / 2 - 44, cursorY - 14, 88, 3);
      ctx.globalAlpha = 1;

      ctx.fillStyle = pal.inkPrimary;
      ctx.font = `${card.quoteIsScripture ? 'italic ' : ''}500 ${plan.quoteFontSize}px ${SERIF_FONT}`;
      ctx.textAlign = 'center';
      for (const line of plan.quoteLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += plan.quoteLineHeight;
      }
      ctx.textAlign = 'left';
    } else {
      // Refined left gold vertical accent bar
      const barGrad = ctx.createLinearGradient(padX, cursorY, padX, cursorY + quoteBlockHeight);
      barGrad.addColorStop(0, pal.accentBright);
      barGrad.addColorStop(1, pal.accentDeep);
      drawRoundedRect(ctx, padX, cursorY + 4, 6, Math.max(24, quoteBlockHeight - 10), 3);
      ctx.fillStyle = barGrad;
      ctx.fill();

      ctx.fillStyle = pal.inkPrimary;
      ctx.font = `${card.quoteIsScripture ? 'italic ' : ''}500 ${plan.quoteFontSize}px ${SERIF_FONT}`;
      ctx.textAlign = 'left';
      for (const line of plan.quoteLines) {
        ctx.fillText(line, padX + 28, cursorY);
        cursorY += plan.quoteLineHeight;
      }
    }
    cursorY += card.reference ? Math.round(18 * plan.scale) : blockGap;
  }

  // Biblical Reference
  if (card.reference) {
    ctx.fillStyle = pal.accent;
    ctx.font = `700 ${plan.referenceFontSize}px ${SANS_FONT}`;
    if (centered) {
      ctx.textAlign = 'center';
      ctx.fillText(`— ${card.reference}`, width / 2, cursorY);
      ctx.textAlign = 'left';
    } else {
      const refX = padX + (plan.quoteLines.length > 0 ? 28 : 0);
      ctx.fillText(`— ${card.reference}`, refX, cursorY);
    }
    cursorY += plan.referenceFontSize + (plan.sections.length > 0 ? Math.round(28 * plan.scale) : 8);
  }

  // Secondary Sections (Reflection, Prayer, Extra / Practical Step / Context)
  for (let i = 0; i < plan.sections.length; i += 1) {
    const sec = plan.sections[i];
    // Safety clamp: never overlap footer even in extreme inputs
    if (cursorY + sec.boxHeight > plan.availableBottom + 8) break;

    drawRoundedRect(ctx, padX, cursorY, contentWidth, sec.boxHeight, 22);
    ctx.fillStyle = pal.cardFill;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.accent;
    ctx.font = `700 ${plan.sectionLabelFontSize}px ${SANS_FONT}`;
    ctx.fillText(sec.label.toUpperCase(), padX + plan.sectionPadX, cursorY + plan.sectionPadY);

    ctx.fillStyle = pal.inkSecondary;
    ctx.font = `${sec.italic ? 'italic 400' : '400'} ${plan.sectionFontSize}px ${
      sec.italic ? SERIF_FONT : SANS_FONT
    }`;

    let lineY = cursorY + plan.sectionPadY + plan.sectionLabelFontSize + Math.round(12 * plan.scale);
    for (const line of sec.lines) {
      ctx.fillText(line, padX + plan.sectionPadX, lineY);
      lineY += plan.sectionLineHeight;
    }

    cursorY += sec.boxHeight + plan.sectionGap;
  }

  // 5. Discrete Official Tevok Footer Branding
  const footerLineY = height - (isStories ? 142 : 114);
  ctx.fillStyle = pal.footerRule;
  ctx.fillRect(padX, footerLineY, contentWidth, 1.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
  ctx.font = `700 23px ${SERIF_FONT}`;
  ctx.fillText('Tevok', padX, footerLineY + 24);

  ctx.fillStyle = pal.inkMuted;
  ctx.font = `500 19px ${SANS_FONT}`;
  ctx.fillText('Formação Bíblica', padX + 82, footerLineY + 28);

  ctx.textAlign = 'right';
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.78;
  ctx.font = `600 17px ${SANS_FONT}`;
  ctx.fillText('TEVOK APP', padX + contentWidth, footerLineY + 29);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  return canvas;
}

export function renderShareCardDataUrl(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): string {
  const canvas = renderShareCardCanvas(payload, options);
  return canvas.toDataURL('image/png', 1.0);
}

export async function renderShareCardBlob(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<Blob | null> {
  const canvas = renderShareCardCanvas(payload, options);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

export type SmartShareStatus =
  | 'shared_image_only'
  | 'shared_image_with_description'
  | 'shared_image_description_copied'
  | 'shared_text'
  | 'downloaded_image'
  | 'downloaded_image_description_copied'
  | 'copied_text'
  | 'cancelled';

export interface SmartShareResult {
  status: SmartShareStatus;
  /** True when user asked for image + description, and the description was also copied as fallback */
  descriptionCopied?: boolean;
}

export interface SharePlatformCapabilities {
  nativeShare: boolean;
  nativeFileShare: boolean;
  clipboard: boolean;
}

export function detectShareCapabilities(): SharePlatformCapabilities {
  const nativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  let nativeFileShare = false;
  if (nativeShare && typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
    try {
      const probe = new File([new Uint8Array([137, 80, 78, 71])], 'tevok-probe.png', {
        type: 'image/png',
      });
      nativeFileShare = navigator.canShare({ files: [probe] });
    } catch {
      nativeFileShare = false;
    }
  }
  const clipboard =
    typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function';
  return { nativeShare, nativeFileShare, clipboard };
}

export function canUseNativeShare(): boolean {
  return detectShareCapabilities().nativeShare;
}

export async function copyPlainText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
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

export async function copyShareCardText(
  payload: ComposedShareCard | NormalizedShareCardPayload,
): Promise<boolean> {
  const text = isComposedCard(payload) ? payload.copyableText : payload.shareText;
  return copyPlainText(text);
}

export async function downloadShareCardPng(
  payload: ComposedShareCard | NormalizedShareCardPayload,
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
 * Pure helper building the exact Web Share API payload according to `includeDescription`.
 * - When `includeDescription === false` (default): sends ONLY `{ files: [file] }` (NO caption/text!).
 * - When `includeDescription === true`: includes `text: card.companionDescription`.
 */
export function buildNativeImageShareData(
  file: File,
  card: Pick<ComposedShareCard, 'includeDescription' | 'companionDescription' | 'moduleLabel'>,
): ShareData {
  if (!card.includeDescription) {
    return { files: [file] };
  }
  return {
    files: [file],
    title: `${card.moduleLabel} — Tevok`,
    text: card.companionDescription,
  };
}

/**
 * Shares ONLY the clean plain text via native share menu or clipboard fallback.
 */
export async function triggerTextOnlyShare(card: ComposedShareCard): Promise<SmartShareResult> {
  if (canUseNativeShare()) {
    try {
      await navigator.share({
        title: `${card.moduleLabel} — Tevok`,
        text: card.copyableText,
      });
      return { status: 'shared_text' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { status: 'cancelled' };
      }
    }
  }
  await copyPlainText(card.copyableText);
  return { status: 'copied_text' };
}

/**
 * Triggers smart native image sharing respecting `card.includeDescription`:
 * - If `includeDescription` is `false` (default): shares ONLY the PNG file (zero extra text).
 * - If `includeDescription` is `true`: tries image + companion text; if the OS/browser rejects
 *   combined file+text or falls back to download, automatically copies the description to the
 *   clipboard and reports honestly so the user can paste it where desired.
 */
export async function triggerSmartShare(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<SmartShareResult> {
  const card = toComposedCard(payload, options);
  const blob = await renderShareCardBlob(card, options);

  if (canUseNativeShare() && blob && typeof File !== 'undefined') {
    const file = new File([blob], card.fileName, { type: 'image/png' });
    const canShareFiles =
      typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

    if (canShareFiles) {
      const shareData = buildNativeImageShareData(file, card);
      try {
        await navigator.share(shareData);
        return {
          status: card.includeDescription ? 'shared_image_with_description' : 'shared_image_only',
        };
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return { status: 'cancelled' };
        }
        // If image + text failed on this OS/browser, retry image-only and copy description as honest fallback
        if (card.includeDescription) {
          try {
            const copied = await copyPlainText(card.companionDescription);
            await navigator.share({ files: [file] });
            return {
              status: 'shared_image_description_copied',
              descriptionCopied: copied,
            };
          } catch (retryErr) {
            if (retryErr instanceof Error && retryErr.name === 'AbortError') {
              return { status: 'cancelled' };
            }
          }
        }
      }
    }
  }

  // Fallback when native file sharing is unavailable (e.g., desktop browsers)
  const downloaded = await downloadShareCardPng(card, options);
  if (downloaded) {
    if (card.includeDescription) {
      const copied = await copyPlainText(card.companionDescription);
      return {
        status: 'downloaded_image_description_copied',
        descriptionCopied: copied,
      };
    }
    return { status: 'downloaded_image' };
  }

  await copyPlainText(card.copyableText);
  return { status: 'copied_text' };
}
