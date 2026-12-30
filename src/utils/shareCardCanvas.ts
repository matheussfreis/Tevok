/**
 * Tevok — Local High-Resolution Visual Card Renderer & Native Share Orchestrator
 *
 * 100% local Canvas 2D renderer (zero external APIs / zero AI / zero remote generation)
 * supporting:
 * - 3 official formats: Quadrado 1:1 (1080×1080), Stories 9:16 (1080×1920), Feed 4:5 (1080×1350)
 * - 4 official Tevok visual templates: Clássico Navy & Gold, Minimalista,
 *   Destaque Versículo, Contemplativo
 * - 5 bespoke visual card layouts:
 *     1. `biblical`    — versículos, provérbios, devocionais, estudos, flashcards, termos, dons
 *     2. `achievement` — conquista desbloqueada individual ou vitrine selecionada (2–6 conquistas)
 *     3. `profile`     — cartão de identidade e progresso no Tevok (estritamente sem dados privados)
 *     4. `ranking`     — posição, medalha, XP e evolução no ranking
 *     5. `progress`    — jornadas, cursos, quizzes e marcos importantes de aprendizagem
 * - Official Tevok geometric TVK monogram emblem (`/public/icon.svg` coordinates)
 * - Centralized public host footer from `src/config/publicUrls.ts` (zero hardcoded URLs)
 * - Strict respect for `includeDescription` (unchecked by default -> image-only payload!)
 * - Honest platform capability detection & fallback without faking unsupported intents
 */

import { getPublicShareHostLabel } from '../config/publicUrls';
import { TVK_BRAND_COLORS, TVK_MONOGRAM_VERTICES } from '../config/tvkBrandGeometry';
import { isSafeProfilePhotoUrl } from './profilePhoto';
import {
  drawCanvasCardOrnamentalFrame,
  drawCanvasPhotoBezel,
  drawCanvasTop100Badge,
} from './frameCanvasRenderer';
import {
  composeShareCard,
  computeCardTypographyPlan,
  createShareStudioDraft,
  getShareTemplateDef,
  wrapTextPure,
  type ComposedShareCard,
  type NormalizedShareCardPayload,
  type ShareBadgeIconKind,
  type ShareFormatId,
  type ShareMetricItem,
  type ShareTemplateDefinition,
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
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the official Tevok integrated geometric TVK monogram emblem
 * using the exact 17-vertex single-contour geometry from `src/config/tvkBrandGeometry.ts`.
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
  const scale = size / 1024;
  ctx.scale(scale, scale);

  // Official Navy #0A192E rounded app-icon container
  drawRoundedRect(ctx, 0, 0, 1024, 1024, 224);
  ctx.fillStyle = TVK_BRAND_COLORS.navy;
  ctx.fill();

  const rimGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  rimGrad.addColorStop(
    0,
    variant === 'light' ? 'rgba(212,172,51,0.62)' : 'rgba(232,203,107,0.48)',
  );
  rimGrad.addColorStop(1, 'rgba(179,137,31,0.34)');
  drawRoundedRect(ctx, 34, 34, 956, 956, 194);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 10;
  ctx.stroke();

  // Exact single-contour integrated TVK monogram (zero seams)
  const goldGrad = ctx.createLinearGradient(147, 147, 876, 876);
  goldGrad.addColorStop(0, TVK_BRAND_COLORS.goldHighlight);
  goldGrad.addColorStop(0.48, TVK_BRAND_COLORS.gold);
  goldGrad.addColorStop(1, TVK_BRAND_COLORS.goldDeep);

  ctx.save();
  ctx.translate(512, 520);
  ctx.scale(0.84, 0.84);
  ctx.translate(-511.5, -511.5);
  ctx.beginPath();
  TVK_MONOGRAM_VERTICES.forEach(([vx, vy], idx) => {
    if (idx === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  });
  ctx.closePath();
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws crisp vector geometric emblems locally on Canvas 2D (zero emoji rendering drift).
 */
function drawShareBadgeIcon(
  ctx: CanvasRenderingContext2D,
  kind: ShareBadgeIconKind,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 48;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (kind) {
    case 'trophy': {
      // Cup
      ctx.beginPath();
      ctx.moveTo(-13, -15);
      ctx.lineTo(13, -15);
      ctx.lineTo(10, 0);
      ctx.quadraticCurveTo(0, 10, -10, 0);
      ctx.closePath();
      ctx.stroke();
      // Handles
      ctx.beginPath();
      ctx.moveTo(-13, -11);
      ctx.quadraticCurveTo(-21, -11, -20, -3);
      ctx.quadraticCurveTo(-19, 3, -11, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(13, -11);
      ctx.quadraticCurveTo(21, -11, 20, -3);
      ctx.quadraticCurveTo(19, 3, 11, 2);
      ctx.stroke();
      // Stem + base
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 15);
      ctx.moveTo(-10, 15);
      ctx.lineTo(10, 15);
      ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(-16, 12);
      ctx.lineTo(-19, -8);
      ctx.lineTo(-7, 1);
      ctx.lineTo(0, -13);
      ctx.lineTo(7, 1);
      ctx.lineTo(19, -8);
      ctx.lineTo(16, 12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-15, 17);
      ctx.lineTo(15, 17);
      ctx.stroke();
      break;
    }
    case 'award': {
      ctx.beginPath();
      ctx.arc(0, -5, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-7, 6);
      ctx.lineTo(-10, 19);
      ctx.lineTo(0, 14);
      ctx.lineTo(10, 19);
      ctx.lineTo(7, 6);
      ctx.stroke();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(14, -6, 16, 10, 0, 18);
      ctx.bezierCurveTo(-16, 10, -14, -6, 0, -18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(6, 2, 6, 10, 0, 14);
      ctx.bezierCurveTo(-6, 10, -6, 2, 0, -4);
      ctx.stroke();
      break;
    }
    case 'book': {
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.quadraticCurveTo(-9, -15, -18, -11);
      ctx.lineTo(-18, 12);
      ctx.quadraticCurveTo(-9, 8, 0, 13);
      ctx.quadraticCurveTo(9, 8, 18, 12);
      ctx.lineTo(18, -11);
      ctx.quadraticCurveTo(9, -15, 0, -11);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 13);
      ctx.stroke();
      break;
    }
    case 'graduation': {
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(20, -4);
      ctx.lineTo(0, 6);
      ctx.lineTo(-20, -4);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, 1);
      ctx.lineTo(-12, 11);
      ctx.quadraticCurveTo(0, 17, 12, 11);
      ctx.lineTo(12, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(19, -3);
      ctx.lineTo(19, 10);
      ctx.stroke();
      break;
    }
    case 'target': {
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(15, -11);
      ctx.lineTo(15, 1);
      ctx.quadraticCurveTo(15, 13, 0, 19);
      ctx.quadraticCurveTo(-15, 13, -15, 1);
      ctx.lineTo(-15, -11);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(-1, 6);
      ctx.lineTo(7, -4);
      ctx.stroke();
      break;
    }
    case 'sparkles': {
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(2, -2, 18, 0);
      ctx.quadraticCurveTo(2, 2, 0, 18);
      ctx.quadraticCurveTo(-2, 2, -18, 0);
      ctx.quadraticCurveTo(-2, -2, 0, -18);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'star':
    default: {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const r = i % 2 === 0 ? 17 : 7.5;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
  }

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

function drawPillTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  maxWidth: number,
  pal: ShareTemplateDefinition['palette'],
  options?: { fontSize?: number; padX?: number; height?: number; emphasized?: boolean },
): number {
  const fontSize = options?.fontSize ?? 20;
  const padX = options?.padX ?? 24;
  const height = options?.height ?? 44;
  ctx.font = `700 ${fontSize}px ${SANS_FONT}`;
  const label = clampSingleLine(ctx, text, maxWidth - padX * 2);
  const w = Math.min(maxWidth, Math.ceil(ctx.measureText(label).width) + padX * 2);
  const x = Math.round(cx - w / 2);

  drawRoundedRect(ctx, x, y, w, height, height / 2);
  ctx.fillStyle = options?.emphasized
    ? pal.isLight
      ? 'rgba(185,132,30,0.14)'
      : 'rgba(223,184,88,0.18)'
    : pal.cardFill;
  ctx.fill();
  ctx.strokeStyle = options?.emphasized ? pal.accent : pal.cardStroke;
  ctx.lineWidth = options?.emphasized ? 1.8 : 1.4;
  ctx.stroke();

  ctx.fillStyle = options?.emphasized ? (pal.isLight ? pal.accentDeep : pal.accentBright) : pal.inkSecondary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, y + height / 2 + 1);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  return height;
}

function drawMetricTiles(
  ctx: CanvasRenderingContext2D,
  metrics: ShareMetricItem[],
  padX: number,
  startY: number,
  contentWidth: number,
  availableBottom: number,
  pal: ShareTemplateDefinition['palette'],
  compact: boolean,
): number {
  const enabled = metrics.filter((m) => m.enabled).slice(0, 6);
  if (enabled.length === 0) return startY;

  const cols =
    enabled.length === 1
      ? 1
      : enabled.length === 2 || enabled.length === 4
        ? 2
        : enabled.length === 3
          ? 3
          : 3;
  const gap = compact ? 14 : 18;
  const tileH = compact ? 92 : 108;
  const rows = Math.ceil(enabled.length / cols);
  const neededH = rows * tileH + (rows - 1) * gap;
  if (startY + neededH > availableBottom) {
    // Fit single row if vertical room is tight
    const singleRow = enabled.slice(0, cols);
    if (startY + tileH > availableBottom) return startY;
    const tileW = (contentWidth - gap * (singleRow.length - 1)) / singleRow.length;
    singleRow.forEach((m, idx) => {
      const tx = padX + idx * (tileW + gap);
      drawRoundedRect(ctx, tx, startY, tileW, tileH, 20);
      ctx.fillStyle = pal.cardFill;
      ctx.fill();
      ctx.strokeStyle = pal.cardStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.font = `700 ${compact ? 26 : 30}px ${SANS_FONT}`;
      ctx.fillText(clampSingleLine(ctx, m.value, tileW - 24), tx + tileW / 2, startY + 20);

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `600 ${compact ? 16 : 17}px ${SANS_FONT}`;
      ctx.fillText(
        clampSingleLine(ctx, m.label.toUpperCase(), tileW - 24),
        tx + tileW / 2,
        startY + (compact ? 56 : 64),
      );
    });
    ctx.textAlign = 'left';
    return startY + tileH;
  }

  for (let r = 0; r < rows; r += 1) {
    const rowItems = enabled.slice(r * cols, r * cols + cols);
    const tileW = (contentWidth - gap * (rowItems.length - 1)) / rowItems.length;
    const ty = startY + r * (tileH + gap);

    rowItems.forEach((m, c) => {
      const tx = padX + c * (tileW + gap);
      drawRoundedRect(ctx, tx, ty, tileW, tileH, 20);
      ctx.fillStyle = pal.cardFill;
      ctx.fill();
      ctx.strokeStyle = pal.cardStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.font = `700 ${compact ? 27 : 31}px ${SANS_FONT}`;
      ctx.fillText(clampSingleLine(ctx, m.value, tileW - 24), tx + tileW / 2, ty + (compact ? 18 : 22));

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `600 ${compact ? 16 : 17}px ${SANS_FONT}`;
      ctx.fillText(
        clampSingleLine(ctx, m.label.toUpperCase(), tileW - 24),
        tx + tileW / 2,
        ty + (compact ? 56 : 66),
      );
    });
  }
  ctx.textAlign = 'left';
  return startY + neededH;
}

function drawNoteBox(
  ctx: CanvasRenderingContext2D,
  label: string,
  text: string,
  padX: number,
  y: number,
  contentWidth: number,
  availableBottom: number,
  pal: ShareTemplateDefinition['palette'],
  italic = false,
): number {
  if (!text.trim()) return y;
  const maxLines = availableBottom - y > 220 ? 4 : 2;
  const fontSize = 22;
  const lineH = 31;
  const padBoxX = 28;
  const padBoxY = 20;
  ctx.font = `${italic ? 'italic ' : ''}400 ${fontSize}px ${italic ? SERIF_FONT : SANS_FONT}`;
  const lines = wrapTextPure(text, contentWidth - padBoxX * 2, maxLines, (s) => ctx.measureText(s).width);
  if (lines.length === 0) return y;
  const boxH = padBoxY * 2 + 34 + lines.length * lineH;
  if (y + boxH > availableBottom) return y;

  drawRoundedRect(ctx, padX, y, contentWidth, boxH, 22);
  ctx.fillStyle = pal.cardFill;
  ctx.fill();
  ctx.strokeStyle = pal.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = pal.accent;
  ctx.font = `700 16px ${SANS_FONT}`;
  ctx.fillText(label.toUpperCase(), padX + padBoxX, y + padBoxY);

  ctx.fillStyle = pal.inkSecondary;
  ctx.font = `${italic ? 'italic ' : ''}400 ${fontSize}px ${italic ? SERIF_FONT : SANS_FONT}`;
  let ly = y + padBoxY + 34;
  for (const line of lines) {
    ctx.fillText(line, padX + padBoxX, ly);
    ly += lineH;
  }
  return y + boxH;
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
  /** Optional preloaded HTMLImageElement for safe profile photo rendering */
  preloadedAvatarImage?: HTMLImageElement | null;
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
      visualKind: payload.visualKind,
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
 * Safely attempts to load a remote profile avatar image with CORS anonymity
 * and a strict timeout. Never throws; falls back cleanly to avatar symbol.
 */
export async function loadSafeAvatarImage(url: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!url || typeof Image === 'undefined') return null;
  const trimmed = url.trim();
  if (!isSafeProfilePhotoUrl(trimmed)) return null;

  return new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    if (/^https:\/\//i.test(trimmed)) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 2400);
    img.onload = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(img.naturalWidth > 0 ? img : null);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = trimmed;
  });
}

function renderAchievementBody(
  ctx: CanvasRenderingContext2D,
  card: ComposedShareCard,
  pal: ShareTemplateDefinition['palette'],
  padX: number,
  contentWidth: number,
  availableTop: number,
  availableBottom: number,
) {
  const { width } = card;
  const isStories = card.format === 'stories';
  const isSquare = card.format === 'square';
  const vd = card.visualData;
  const isCollection = vd.items.length >= 2;
  const centerX = width / 2;

  if (isCollection) {
    // Multi-achievement selected showcase (2..6 unlocked badges)
    const items = vd.items.slice(0, 6);
    let y = availableTop + (isStories ? 28 : 4);

    // Compact top gold crest + pill
    const crestR = isStories ? 50 : 40;
    const crestY = y + crestR;
    const halo = ctx.createRadialGradient(centerX, crestY, 6, centerX, crestY, crestR + 28);
    halo.addColorStop(0, pal.glowPrimary);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(centerX, crestY, crestR + 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, crestY, crestR, 0, Math.PI * 2);
    ctx.fillStyle = pal.cardFill;
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawShareBadgeIcon(ctx, vd.badgeIcon || 'trophy', centerX, crestY, crestR * 1.05, pal.isLight ? pal.accentDeep : pal.accentBright);
    y = crestY + crestR + (isStories ? 28 : 18);

    if (card.title) {
      ctx.font = `700 ${isStories ? 42 : 34}px ${SERIF_FONT}`;
      const titleLines = wrapTextPure(card.title, contentWidth, 2, (s) => ctx.measureText(s).width);
      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.textAlign = 'center';
      for (const line of titleLines) {
        ctx.fillText(line, centerX, y);
        y += isStories ? 52 : 42;
      }
      ctx.textAlign = 'left';
      y += 8;
    }

    if (card.quote) {
      ctx.font = `400 ${isStories ? 24 : 21}px ${SANS_FONT}`;
      const subLines = wrapTextPure(card.quote, contentWidth - 40, 2, (s) => ctx.measureText(s).width);
      ctx.fillStyle = pal.inkSecondary;
      ctx.textAlign = 'center';
      for (const line of subLines) {
        ctx.fillText(line, centerX, y);
        y += isStories ? 32 : 28;
      }
      ctx.textAlign = 'left';
      y += isStories ? 28 : 18;
    }

    // Selected unlocked badges grid / stack
    const useTwoCols = !isStories && items.length >= 4;
    const cols = useTwoCols ? 2 : 1;
    const gap = useTwoCols ? 16 : isStories ? 18 : 12;
    const rows = Math.ceil(items.length / cols);
    const metricsReserve = vd.metrics.some((m) => m.enabled) ? (isSquare ? 104 : 126) : 0;
    const maxListH = Math.max(220, availableBottom - y - metricsReserve);
    const rowH = Math.min(isStories ? 114 : useTwoCols ? 108 : 92, Math.floor((maxListH - gap * (rows - 1)) / rows));
    const colW = (contentWidth - gap * (cols - 1)) / cols;

    items.forEach((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const bx = padX + c * (colW + gap);
      const by = y + r * (rowH + gap);
      if (by + rowH > availableBottom) return;

      drawRoundedRect(ctx, bx, by, colW, rowH, 20);
      ctx.fillStyle = pal.cardFill;
      ctx.fill();
      ctx.strokeStyle = pal.cardStroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Gold badge dot on left
      const iconBox = Math.min(52, rowH - 28);
      const ix = bx + 20 + iconBox / 2;
      const iy = by + rowH / 2;
      ctx.beginPath();
      ctx.arc(ix, iy, iconBox / 2, 0, Math.PI * 2);
      ctx.fillStyle = pal.isLight ? 'rgba(185,132,30,0.14)' : 'rgba(223,184,88,0.16)';
      ctx.fill();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      drawShareBadgeIcon(ctx, 'award', ix, iy, iconBox * 0.56, pal.isLight ? pal.accentDeep : pal.accentBright);

      const textX = bx + 34 + iconBox;
      const textMaxW = colW - (textX - bx) - 20;
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.inkPrimary;
      ctx.font = `700 ${useTwoCols ? 22 : isStories ? 25 : 23}px ${SANS_FONT}`;
      const titleY = item.subtitle ? by + rowH / 2 - 24 : by + rowH / 2 - 12;
      ctx.fillText(clampSingleLine(ctx, item.title, textMaxW), textX, titleY);

      if (item.subtitle) {
        ctx.fillStyle = pal.accent;
        ctx.font = `600 ${useTwoCols ? 16 : 18}px ${SANS_FONT}`;
        ctx.fillText(clampSingleLine(ctx, item.subtitle, textMaxW), textX, titleY + (useTwoCols ? 28 : 30));
      }
    });

    y += rows * rowH + (rows - 1) * gap + 22;
    if (vd.metrics.some((m) => m.enabled) && y + 92 <= availableBottom) {
      drawMetricTiles(ctx, vd.metrics, padX, y, contentWidth, availableBottom, pal, true);
    }
    return;
  }

  // Single Unlocked Achievement Hero Card
  const availableH = availableBottom - availableTop;
  const medallionR = isStories ? 86 : isSquare ? 68 : 76;
  const hasReflection = Boolean(card.reflection);
  const enabledMetrics = vd.metrics.filter((m) => m.enabled);

  // Estimate total height to vertically balance cleanly
  let estH = medallionR * 2 + 28 + 44 + 26 + 96 + (card.quote ? 112 : 0) + (card.reference ? 40 : 0);
  if (enabledMetrics.length > 0) estH += 112;
  if (hasReflection) estH += 130;
  let y = availableTop + Math.max(8, Math.floor((availableH - estH) * 0.36));

  // Radiant golden medallion
  const medY = y + medallionR;
  const aura = ctx.createRadialGradient(centerX, medY, 12, centerX, medY, medallionR + 68);
  aura.addColorStop(0, pal.glowPrimary);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(centerX, medY, medallionR + 68, 0, Math.PI * 2);
  ctx.fill();

  // Outer dashed/subtle ring
  ctx.beginPath();
  ctx.arc(centerX, medY, medallionR + 12, 0, Math.PI * 2);
  ctx.strokeStyle = pal.outerBorder;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Main medallion circle
  const medGrad = ctx.createLinearGradient(centerX - medallionR, medY - medallionR, centerX + medallionR, medY + medallionR);
  medGrad.addColorStop(0, pal.isLight ? '#F8F2E4' : '#182C4A');
  medGrad.addColorStop(1, pal.isLight ? '#ECE0C6' : '#0A1424');
  ctx.beginPath();
  ctx.arc(centerX, medY, medallionR, 0, Math.PI * 2);
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  drawShareBadgeIcon(
    ctx,
    vd.badgeIcon || 'trophy',
    centerX,
    medY,
    medallionR * 1.04,
    pal.isLight ? pal.accentDeep : pal.accentBright,
  );
  y = medY + medallionR + (isStories ? 38 : 26);

  // Rarity / Unlocked tag pill
  const pillLabel = vd.rarity || vd.badgeLabel || 'Conquista Desbloqueada';
  y += drawPillTag(ctx, pillLabel.toUpperCase(), centerX, y, contentWidth - 80, pal, {
    fontSize: 18,
    height: 40,
    emphasized: true,
  });
  y += isStories ? 34 : 22;

  // Achievement Title
  if (card.title) {
    const titleSize = isStories ? 50 : isSquare ? 40 : 44;
    ctx.font = `700 ${titleSize}px ${SERIF_FONT}`;
    const titleLines = wrapTextPure(card.title, contentWidth - 24, 2, (s) => ctx.measureText(s).width);
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.textAlign = 'center';
    for (const line of titleLines) {
      ctx.fillText(line, centerX, y);
      y += Math.round(titleSize * 1.24);
    }
    ctx.textAlign = 'left';
    y += 14;
  }

  // Ornamental gold hairline
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.6;
  ctx.fillRect(centerX - 48, y, 96, 3);
  ctx.globalAlpha = 1;
  y += 22;

  // Description / Quote
  if (card.quote) {
    const quoteSize = isStories ? 30 : 25;
    ctx.font = `400 ${quoteSize}px ${SANS_FONT}`;
    const quoteLines = wrapTextPure(card.quote, contentWidth - 56, isStories ? 4 : 3, (s) =>
      ctx.measureText(s).width,
    );
    ctx.fillStyle = pal.inkSecondary;
    ctx.textAlign = 'center';
    for (const line of quoteLines) {
      ctx.fillText(line, centerX, y);
      y += Math.round(quoteSize * 1.4);
    }
    ctx.textAlign = 'left';
    y += 16;
  }

  // Reference / unlock date line
  const refLine = card.reference || vd.dateLabel;
  if (refLine) {
    ctx.fillStyle = pal.accent;
    ctx.font = `600 20px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(clampSingleLine(ctx, refLine, contentWidth - 40), centerX, y);
    ctx.textAlign = 'left';
    y += 38;
  }

  // Metrics
  if (enabledMetrics.length > 0) {
    y += 6;
    y = drawMetricTiles(ctx, vd.metrics, padX, y, contentWidth, availableBottom, pal, isSquare);
    y += 20;
  }

  // Optional reflection
  if (card.reflection && y + 100 <= availableBottom) {
    drawNoteBox(ctx, card.reflectionLabel, card.reflection, padX, y, contentWidth, availableBottom, pal);
  }
}

function drawProfileAvatarCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  displayName: string,
  pal: ShareTemplateDefinition['palette'],
  avatarImg: HTMLImageElement | null,
  frameOptions?: {
    frameId?: string | null;
    rankingPosition?: number | null;
    showRankingBadge?: boolean;
  },
) {
  const hasOrnamentalFrame = Boolean(frameOptions?.frameId);

  if (!hasOrnamentalFrame) {
    // Subtle ambient halo
    const aura = ctx.createRadialGradient(cx, cy, Math.max(4, r * 0.2), cx, cy, r + 36);
    aura.addColorStop(0, pal.glowPrimary);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 36, 0, Math.PI * 2);
    ctx.fill();

    // Outer refined gold hairline ring
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = pal.outerBorder;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  if (avatarImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max((r * 2) / avatarImg.width, (r * 2) / avatarImg.height);
    const dw = avatarImg.width * scale;
    const dh = avatarImg.height * scale;
    ctx.drawImage(avatarImg, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
    if (!hasOrnamentalFrame) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else {
    // Neutral, dignified Navy & Gold monogram initials (never legacy emoji)
    const avGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    avGrad.addColorStop(0, pal.isLight ? '#F2E7D2' : '#1A3256');
    avGrad.addColorStop(1, pal.isLight ? '#E0CFAF' : '#0B172B');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = avGrad;
    ctx.fill();
    if (!hasOrnamentalFrame) {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    const initials = (displayName || 'TV')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.font = `700 ${Math.round(r * 0.72)}px ${SERIF_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials || 'T', cx, cy + 2);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
  }

  if (hasOrnamentalFrame) {
    // Dedicated sculpted medallion bezel strictly outside photo radius r
    // (0% tint, glow, or color overlay over the user's photograph pixels!)
    drawCanvasPhotoBezel({
      ctx,
      cx,
      cy,
      r,
      frameId: frameOptions?.frameId,
    });
  }

  // Progressive Top 100 nameplate badge integrated strictly BELOW the photo bezel
  if (
    frameOptions?.showRankingBadge &&
    typeof frameOptions.rankingPosition === 'number' &&
    frameOptions.rankingPosition >= 1 &&
    frameOptions.rankingPosition <= 100
  ) {
    const bezelOuterBottom = hasOrnamentalFrame ? cy + r + Math.max(8, r * 0.14) : cy + r + 4;
    drawCanvasTop100Badge({
      ctx,
      cx,
      anchorY: bezelOuterBottom,
      avatarRadius: r,
      rankingPosition: frameOptions.rankingPosition,
      fontFamily: SANS_FONT,
    });
  }
}

function renderProfileBody(
  ctx: CanvasRenderingContext2D,
  card: ComposedShareCard,
  pal: ShareTemplateDefinition['palette'],
  padX: number,
  contentWidth: number,
  availableTop: number,
  availableBottom: number,
  avatarImg: HTMLImageElement | null,
) {
  const { width } = card;
  const isStories = card.format === 'stories';
  const isSquare = card.format === 'square';
  const vd = card.visualData;
  const centerX = width / 2;
  const availableH = availableBottom - availableTop;

  const hasLevelHero = Boolean(vd.rankTitle || vd.rankBadge);
  const hasXpSection = Boolean(vd.xpLabel);
  const hasRanking = Boolean(vd.positionNumber && vd.positionLabel);
  const featured = vd.items.slice(0, 4);
  const hasFeatured = featured.length > 0;
  const enabledMetrics = vd.metrics.filter((m) => m.enabled).slice(0, isSquare ? 4 : 4);
  const hasMetrics = enabledMetrics.length > 0;
  const hasNote = Boolean(isStories && (card.quote || card.reflection));

  const hasAvatarTopBadge = Boolean(
    vd.avatarRankingPosition &&
      vd.avatarRankingPosition >= 1 &&
      vd.avatarRankingPosition <= 100 &&
      vd.positionNumber,
  );
  // Deterministic block height budget per format (guarantees zero overlap/clipping)
  const gap = isStories ? 28 : isSquare ? 15 : 20;
  const avatarR = isStories ? 76 : isSquare ? 48 : 62;
  const badgeExtraH = hasAvatarTopBadge ? (isStories ? 34 : isSquare ? 26 : 28) : 0;
  const identityH = isSquare
    ? avatarR * 2 + 12 + badgeExtraH
    : avatarR * 2 + (isStories ? 112 : 96) + badgeExtraH;
  const heroH = hasLevelHero
    ? hasXpSection
      ? isStories
        ? 250
        : isSquare
          ? 182
          : 210
      : isStories
        ? 142
        : isSquare
          ? 110
          : 124
    : 0;
  const rankingH = hasRanking ? (isStories ? 104 : isSquare ? 74 : 86) : 0;
  const achRows = hasFeatured ? (featured.length <= 2 ? 1 : 2) : 0;
  const achChipH = isStories ? 86 : isSquare ? 58 : 72;
  const achGap = isStories ? 16 : isSquare ? 10 : 12;
  const achHeadingH = isStories ? 34 : isSquare ? 24 : 28;
  const featuredH = hasFeatured ? achHeadingH + achRows * achChipH + (achRows - 1) * achGap : 0;
  const metricsH = hasMetrics ? (isStories ? 98 : isSquare ? 72 : 84) : 0;
  const noteReserveH = hasNote ? 106 : 0;

  let plannedBlocks = 1; // identity
  let totalH = identityH;
  if (heroH > 0) {
    totalH += gap + heroH;
    plannedBlocks += 1;
  }
  if (rankingH > 0) {
    totalH += gap + rankingH;
    plannedBlocks += 1;
  }
  if (featuredH > 0) {
    totalH += gap + featuredH;
    plannedBlocks += 1;
  }
  const showMetricsRow = hasMetrics && totalH + gap + metricsH <= availableH;
  if (showMetricsRow) {
    totalH += gap + metricsH;
    plannedBlocks += 1;
  }
  const showNoteBox = hasNote && totalH + gap + noteReserveH <= availableH;
  if (showNoteBox) {
    totalH += gap + noteReserveH;
  }

  // Gracefully center the full editorial composition inside safe bounds
  let y = availableTop + Math.max(0, Math.floor((availableH - totalH) * (plannedBlocks >= 4 ? 0.42 : 0.48)));

  // ── 1. IDENTITY HEADER (Photo or Navy & Gold monogram + Name + Since date) ──
  const avatarFrameOpts = {
    frameId: vd.avatarFrameId,
    rankingPosition: vd.avatarRankingPosition,
    showRankingBadge: Boolean(vd.avatarRankingPosition && vd.positionNumber),
  };

  if (isSquare) {
    const avCx = padX + avatarR + 6;
    const avCy = y + avatarR + 6;
    drawProfileAvatarCircle(ctx, avCx, avCy, avatarR, card.title, pal, avatarImg, avatarFrameOpts);

    const tx = avCx + avatarR + 28;
    const tw = Math.max(200, padX + contentWidth - tx);
    let ty = y + (vd.dateLabel ? 14 : 28);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.font = `700 40px ${SERIF_FONT}`;
    ctx.fillText(clampSingleLine(ctx, card.title || 'Estudante Tevok', tw), tx, ty);
    ty += 48;

    const metaParts = [vd.dateLabel, !hasRanking && card.moduleLabel ? 'Perfil de Estudo' : '']
      .filter(Boolean)
      .join(' · ');
    if (metaParts) {
      ctx.fillStyle = pal.inkMuted;
      ctx.font = `500 20px ${SANS_FONT}`;
      ctx.fillText(clampSingleLine(ctx, metaParts, tw), tx, ty);
    }
    y += identityH + gap;
  } else {
    const avCy = y + avatarR + 6;
    drawProfileAvatarCircle(ctx, centerX, avCy, avatarR, card.title, pal, avatarImg, avatarFrameOpts);
    let ty = avCy + avatarR + (isStories ? 26 : 18) + badgeExtraH;

    if (card.title) {
      const nameSize = isStories ? 48 : 42;
      ctx.font = `700 ${nameSize}px ${SERIF_FONT}`;
      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.textAlign = 'center';
      ctx.fillText(clampSingleLine(ctx, card.title, contentWidth - 24), centerX, ty);
      ty += Math.round(nameSize * 1.18);
    }
    if (vd.dateLabel) {
      ctx.fillStyle = pal.inkMuted;
      ctx.font = `500 ${isStories ? 22 : 19}px ${SANS_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(clampSingleLine(ctx, vd.dateLabel, contentWidth - 40), centerX, ty);
    }
    ctx.textAlign = 'left';
    y += identityH + gap;
  }

  // ── 2. HERO LEVEL & XP PROGRESS CARD (Primary Visual Centerpiece) ──
  if (hasLevelHero) {
    const cardPadX = isStories ? 36 : 28;
    const cardPadY = isStories ? 28 : isSquare ? 20 : 24;
    const innerW = contentWidth - cardPadX * 2;

    drawRoundedRect(ctx, padX, y, contentWidth, heroH, 24);
    const heroGrad = ctx.createLinearGradient(padX, y, padX + contentWidth, y + heroH);
    if (pal.isLight) {
      heroGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
      heroGrad.addColorStop(1, 'rgba(235, 223, 198, 0.65)');
    } else {
      heroGrad.addColorStop(0, 'rgba(223, 184, 88, 0.14)');
      heroGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.045)');
      heroGrad.addColorStop(1, 'rgba(11, 23, 43, 0.62)');
    }
    ctx.fillStyle = heroGrad;
    ctx.fill();
    ctx.strokeStyle = pal.outerBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top row: Emblem seal + Eyebrow & Rank Title + Gold Rank Badge Chip
    const sealSize = isStories ? 64 : isSquare ? 50 : 56;
    const sealX = padX + cardPadX;
    const sealY = y + cardPadY;
    drawRoundedRect(ctx, sealX, sealY, sealSize, sealSize, 16);
    ctx.fillStyle = pal.isLight ? 'rgba(185, 132, 30, 0.14)' : 'rgba(223, 184, 88, 0.18)';
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawShareBadgeIcon(
      ctx,
      'award',
      sealX + sealSize / 2,
      sealY + sealSize / 2,
      Math.round(sealSize * 0.62),
      pal.isLight ? pal.accent : pal.accentBright,
    );

    const badgeChipText = (vd.rankBadge || 'NÍVEL').toUpperCase();
    ctx.font = `700 ${isStories ? 18 : 16}px ${SANS_FONT}`;
    const chipW = Math.min(180, ctx.measureText(badgeChipText).width + 32);
    const chipH = isStories ? 38 : 32;
    const chipX = padX + contentWidth - cardPadX - chipW;
    const chipY = sealY + Math.floor((sealSize - chipH) / 2);

    drawRoundedRect(ctx, chipX, chipY, chipW, chipH, chipH / 2);
    ctx.fillStyle = pal.isLight ? 'rgba(185, 132, 30, 0.16)' : 'rgba(223, 184, 88, 0.22)';
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = pal.isLight ? pal.accent : pal.accentBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeChipText, chipX + chipW / 2, chipY + chipH / 2 + 1);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const titleX = sealX + sealSize + 20;
    const titleMaxW = Math.max(180, chipX - titleX - 14);
    ctx.fillStyle = pal.accent;
    ctx.font = `700 ${isStories ? 16 : 14}px ${SANS_FONT}`;
    ctx.fillText('NÍVEL DE FORMAÇÃO', titleX, sealY + 1);

    ctx.fillStyle = pal.inkPrimary;
    ctx.font = `700 ${isStories ? 40 : isSquare ? 31 : 35}px ${SERIF_FONT}`;
    ctx.fillText(
      clampSingleLine(ctx, vd.rankTitle || vd.rankBadge || 'Estudante', titleMaxW),
      titleX,
      sealY + (isStories ? 22 : 18),
    );

    // XP & Progression Bar section (strictly optional via showProfileXp toggle)
    if (hasXpSection) {
      const ruleY = sealY + sealSize + (isStories ? 24 : isSquare ? 15 : 19);
      ctx.fillStyle = pal.footerRule;
      ctx.fillRect(padX + cardPadX, ruleY, innerW, 1.5);

      const xpRowY = ruleY + (isStories ? 20 : isSquare ? 13 : 16);
      const pct = vd.levelProgressPercent !== null ? vd.levelProgressPercent : 0;

      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.font = `700 ${isStories ? 32 : isSquare ? 25 : 28}px ${SANS_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(vd.xpLabel, padX + cardPadX, xpRowY);

      if (vd.levelProgressPercent !== null) {
        ctx.fillStyle = pal.accent;
        ctx.font = `700 ${isStories ? 24 : 20}px ${SANS_FONT}`;
        ctx.textAlign = 'right';
        ctx.fillText(`${pct}%`, padX + contentWidth - cardPadX, xpRowY + 4);
      }
      ctx.textAlign = 'left';

      const barY = xpRowY + (isStories ? 46 : isSquare ? 36 : 40);
      const barH = isStories ? 18 : isSquare ? 13 : 15;
      drawRoundedRect(ctx, padX + cardPadX, barY, innerW, barH, barH / 2);
      ctx.fillStyle = pal.isLight ? 'rgba(15, 23, 42, 0.10)' : 'rgba(255, 255, 255, 0.11)';
      ctx.fill();

      if (pct > 0) {
        const fillW = Math.max(barH, Math.round((innerW * pct) / 100));
        const barGrad = ctx.createLinearGradient(padX + cardPadX, barY, padX + cardPadX + fillW, barY);
        barGrad.addColorStop(0, pal.accentDeep);
        barGrad.addColorStop(0.55, pal.accent);
        barGrad.addColorStop(1, pal.accentBright);
        drawRoundedRect(ctx, padX + cardPadX, barY, fillW, barH, barH / 2);
        ctx.fillStyle = barGrad;
        ctx.fill();
      }

      const subRowY = barY + barH + (isStories ? 14 : isSquare ? 9 : 11);
      const leftHint = vd.xpRemainingLabel || 'Progresso contínuo';
      const rightHint =
        !vd.isMaxLevel && !vd.blockedByMastery && vd.nextLevelLabel
          ? `Próximo: ${vd.nextLevelLabel}`
          : '';

      ctx.font = `600 ${isStories ? 19 : isSquare ? 15 : 17}px ${SANS_FONT}`;
      ctx.fillStyle = pal.inkSecondary;
      ctx.textAlign = 'left';
      ctx.fillText(
        clampSingleLine(ctx, leftHint, rightHint ? innerW * 0.48 : innerW),
        padX + cardPadX,
        subRowY,
      );

      if (rightHint) {
        ctx.fillStyle = pal.inkMuted;
        ctx.textAlign = 'right';
        ctx.fillText(
          clampSingleLine(ctx, rightHint, innerW * 0.50),
          padX + contentWidth - cardPadX,
          subRowY,
        );
      }
      ctx.textAlign = 'left';
    }

    y += heroH + gap;
  }

  // ── 3. DISTINCT GLOBAL RANKING CARD (Completely omitted if absent/hidden/anonymous) ──
  if (hasRanking) {
    drawRoundedRect(ctx, padX, y, contentWidth, rankingH, 20);
    ctx.fillStyle = pal.isLight ? 'rgba(12, 24, 41, 0.045)' : 'rgba(255, 255, 255, 0.055)';
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const posNumText = `#${vd.positionNumber}`;
    ctx.font = `700 ${isStories ? 38 : isSquare ? 30 : 34}px ${SERIF_FONT}`;
    const numColW = Math.max(isSquare ? 88 : 104, ctx.measureText(posNumText).width + 32);

    // Subtle left position chamber visually separating Ranking from XP Level
    drawRoundedRect(ctx, padX + 10, y + 10, numColW, rankingH - 20, 14);
    ctx.fillStyle = pal.isLight ? 'rgba(12, 24, 41, 0.07)' : 'rgba(223, 184, 88, 0.16)';
    ctx.fill();
    ctx.strokeStyle = pal.isLight ? 'rgba(185, 132, 30, 0.28)' : 'rgba(223, 184, 88, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(posNumText, padX + 10 + numColW / 2, y + rankingH / 2 + 1);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const infoX = padX + 10 + numColW + 20;
    const rightTierText = vd.rankingTierLabel || '';
    let tierPillW = 0;
    if (rightTierText) {
      ctx.font = `700 ${isStories ? 18 : 15}px ${SANS_FONT}`;
      tierPillW = Math.min(188, ctx.measureText(rightTierText).width + 30);
      const pillH = isStories ? 36 : 30;
      const pillX = padX + contentWidth - 20 - tierPillW;
      const pillY = y + Math.floor((rankingH - pillH) / 2) - (vd.rankingUpdatedLabel ? 7 : 0);

      drawRoundedRect(ctx, pillX, pillY, tierPillW, pillH, pillH / 2);
      ctx.fillStyle = pal.isLight ? 'rgba(185, 132, 30, 0.14)' : 'rgba(223, 184, 88, 0.16)';
      ctx.fill();
      ctx.strokeStyle = pal.divider;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = pal.isLight ? pal.accent : pal.accentBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(clampSingleLine(ctx, rightTierText, tierPillW - 18), pillX + tierPillW / 2, pillY + pillH / 2 + 1);
      ctx.textBaseline = 'top';

      if (vd.rankingUpdatedLabel) {
        ctx.fillStyle = pal.inkMuted;
        ctx.font = `500 ${isStories ? 13 : 12}px ${SANS_FONT}`;
        ctx.fillText(vd.rankingUpdatedLabel, pillX + tierPillW / 2, pillY + pillH + 5);
      }
      ctx.textAlign = 'left';
    }

    const infoMaxW = Math.max(160, contentWidth - (infoX - padX) - (tierPillW > 0 ? tierPillW + 34 : 24));
    const titleY = y + Math.floor(rankingH * (isStories ? 0.24 : 0.21));
    ctx.fillStyle = pal.inkPrimary;
    ctx.font = `700 ${isStories ? 24 : isSquare ? 20 : 22}px ${SANS_FONT}`;
    ctx.fillText('Ranking Global', infoX, titleY);

    const subText = vd.medalName || 'Classificação por XP de estudo';
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `500 ${isStories ? 19 : isSquare ? 15 : 17}px ${SANS_FONT}`;
    ctx.fillText(clampSingleLine(ctx, subText, infoMaxW), infoX, titleY + (isStories ? 32 : isSquare ? 25 : 28));

    y += rankingH + gap;
  }

  // ── 4. UP TO 4 FEATURED ACHIEVEMENTS (Balanced 2×2 Grid Across ALL 3 Formats) ──
  if (hasFeatured) {
    const heading = (vd.itemsHeading || 'Conquistas em destaque').toUpperCase();
    ctx.fillStyle = pal.accent;
    ctx.font = `700 ${isStories ? 18 : 15}px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(heading, centerX, y);
    ctx.textAlign = 'left';
    y += achHeadingH;

    const cols = featured.length === 1 ? 1 : 2;
    const colW = (contentWidth - achGap * (cols - 1)) / cols;

    featured.forEach((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      // Symmetrically center orphan 3rd item across the row
      const isCenteredLast = featured.length === 3 && idx === 2;
      const itemW = isCenteredLast ? Math.min(contentWidth, colW * 1.15) : colW;
      const ix = isCenteredLast
        ? Math.round(padX + (contentWidth - itemW) / 2)
        : padX + c * (colW + achGap);
      const iy = y + r * (achChipH + achGap);

      drawRoundedRect(ctx, ix, iy, itemW, achChipH, 16);
      ctx.fillStyle = pal.cardFill;
      ctx.fill();
      ctx.strokeStyle = pal.cardStroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const iconBox = isStories ? 44 : isSquare ? 34 : 40;
      const iconX = ix + (isStories ? 16 : 12);
      const iconY = iy + Math.floor((achChipH - iconBox) / 2);
      drawRoundedRect(ctx, iconX, iconY, iconBox, iconBox, 11);
      ctx.fillStyle = pal.isLight ? 'rgba(185, 132, 30, 0.14)' : 'rgba(223, 184, 88, 0.16)';
      ctx.fill();

      const achIcon: ShareBadgeIconKind =
        item.badge === 'Lendária' ? 'crown' : item.badge === 'Épica' ? 'trophy' : 'star';
      drawShareBadgeIcon(
        ctx,
        achIcon,
        iconX + iconBox / 2,
        iconY + iconBox / 2,
        Math.round(iconBox * 0.56),
        pal.accent,
      );

      const textX = iconX + iconBox + 12;
      const textMaxW = Math.max(80, itemW - (textX - ix) - 12);
      const showRarity = Boolean(item.badge && !isSquare);

      if (showRarity) {
        ctx.fillStyle = pal.inkPrimary;
        ctx.font = `700 ${isStories ? 21 : 18}px ${SANS_FONT}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(
          clampSingleLine(ctx, item.title, textMaxW),
          textX,
          iy + Math.floor(achChipH * 0.20),
        );
        ctx.fillStyle = pal.inkMuted;
        ctx.font = `500 ${isStories ? 16 : 14}px ${SANS_FONT}`;
        ctx.fillText(
          clampSingleLine(ctx, item.badge ?? '', textMaxW),
          textX,
          iy + Math.floor(achChipH * 0.56),
        );
      } else {
        ctx.fillStyle = pal.inkPrimary;
        ctx.font = `600 18px ${SANS_FONT}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(clampSingleLine(ctx, item.title, textMaxW), textX, iy + achChipH / 2 + 1);
        ctx.textBaseline = 'top';
      }
    });

    y += achRows * achChipH + (achRows - 1) * achGap + gap;
  }

  // ── 5. COMPACT STUDY INDICATORS ROW (Secondary to Level & Achievements) ──
  if (showMetricsRow) {
    const mGap = 12;
    const cols = enabledMetrics.length;
    const tileW = (contentWidth - mGap * (cols - 1)) / cols;
    enabledMetrics.forEach((m, idx) => {
      const tx = padX + idx * (tileW + mGap);
      drawRoundedRect(ctx, tx, y, tileW, metricsH, 16);
      ctx.fillStyle = pal.cardFill;
      ctx.fill();
      ctx.strokeStyle = pal.footerRule;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
      ctx.font = `700 ${isStories ? 32 : isSquare ? 24 : 28}px ${SERIF_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        clampSingleLine(ctx, m.value, tileW - 14),
        tx + tileW / 2,
        y + Math.floor(metricsH * 0.16),
      );

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `600 ${isStories ? 16 : isSquare ? 13 : 15}px ${SANS_FONT}`;
      ctx.fillText(
        clampSingleLine(ctx, m.label.toUpperCase(), tileW - 14),
        tx + tileW / 2,
        y + Math.floor(metricsH * 0.62),
      );
      ctx.textAlign = 'left';
    });
    y += metricsH + gap;
  }

  // ── 6. OPTIONAL PERSONAL JOURNEY NOTE (Stories format when ample room exists) ──
  if (showNoteBox && y + 96 <= availableBottom) {
    const noteText = card.quote || card.reflection;
    drawNoteBox(
      ctx,
      card.quote ? 'Jornada no Tevok' : card.reflectionLabel,
      noteText,
      padX,
      y,
      contentWidth,
      availableBottom,
      pal,
    );
  }
}

function renderRankingBody(
  ctx: CanvasRenderingContext2D,
  card: ComposedShareCard,
  pal: ShareTemplateDefinition['palette'],
  padX: number,
  contentWidth: number,
  availableTop: number,
  availableBottom: number,
  avatarImg: HTMLImageElement | null = null,
) {
  const { width } = card;
  const isStories = card.format === 'stories';
  const isSquare = card.format === 'square';
  const vd = card.visualData;
  const centerX = width / 2;
  const availableH = Math.max(320, availableBottom - availableTop);

  // Placement hierarchy: 1º (primary gold), 2º (secondary silver), 3º (tertiary bronze), 4+ (Navy & Gold)
  const posNum = typeof vd.positionNumber === 'number' && vd.positionNumber > 0 ? Math.floor(vd.positionNumber) : null;
  const isFirst = posNum === 1;
  const isSecond = posNum === 2;
  const isThird = posNum === 3;
  const isPodium = isFirst || isSecond || isThird;

  const placementTone = isFirst
    ? {
        accent: pal.isLight ? '#9A6B12' : '#F4D27A',
        stroke: pal.isLight ? 'rgba(185,132,30,0.82)' : 'rgba(244,210,122,0.82)',
        fillStart: pal.isLight ? 'rgba(212,167,58,0.20)' : 'rgba(223,184,88,0.22)',
        fillEnd: pal.isLight ? 'rgba(245,232,198,0.42)' : 'rgba(16,30,52,0.88)',
        glow: pal.isLight ? 'rgba(185,132,30,0.20)' : 'rgba(244,210,122,0.24)',
        badgeLabel: '1º LUGAR · PÓDIO',
        icon: 'crown' as ShareBadgeIconKind,
        numSize: isStories ? 86 : isSquare ? 68 : 76,
      }
    : isSecond
      ? {
          accent: pal.isLight ? '#475569' : '#E2E8F0',
          stroke: pal.isLight ? 'rgba(100,116,139,0.72)' : 'rgba(203,213,225,0.68)',
          fillStart: pal.isLight ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.16)',
          fillEnd: pal.isLight ? 'rgba(226,232,240,0.34)' : 'rgba(15,29,50,0.88)',
          glow: pal.isLight ? 'rgba(100,116,139,0.16)' : 'rgba(203,213,225,0.16)',
          badgeLabel: '2º LUGAR · PÓDIO',
          icon: 'star' as ShareBadgeIconKind,
          numSize: isStories ? 80 : isSquare ? 64 : 72,
        }
      : isThird
        ? {
            accent: pal.isLight ? '#8C4D1E' : '#E5AE78',
            stroke: pal.isLight ? 'rgba(165,103,52,0.72)' : 'rgba(217,149,89,0.68)',
            fillStart: pal.isLight ? 'rgba(197,132,74,0.18)' : 'rgba(197,132,74,0.18)',
            fillEnd: pal.isLight ? 'rgba(242,219,196,0.34)' : 'rgba(20,26,44,0.88)',
            glow: pal.isLight ? 'rgba(165,103,52,0.16)' : 'rgba(217,149,89,0.16)',
            badgeLabel: '3º LUGAR · PÓDIO',
            icon: 'star' as ShareBadgeIconKind,
            numSize: isStories ? 76 : isSquare ? 62 : 68,
          }
        : {
            accent: pal.isLight ? pal.accentDeep : pal.accentBright,
            stroke: pal.cardStroke,
            fillStart: pal.isLight ? 'rgba(185,132,30,0.11)' : 'rgba(223,184,88,0.12)',
            fillEnd: pal.cardFill,
            glow: pal.glowPrimary,
            badgeLabel: vd.medalName ? vd.medalName.toUpperCase() : 'RANKING GLOBAL',
            icon: 'trophy' as ShareBadgeIconKind,
            numSize: isStories ? 72 : isSquare ? 58 : 66,
          };

  const posDisplay = posNum !== null ? (isPodium ? `${posNum}º` : `#${posNum}`) : 'Top';
  const crestSubRaw = vd.medalName && !isPodium ? vd.medalName : 'Ranking Global Tevok';
  const displayName = card.title || 'Estudante Tevok';
  const rankTagText = vd.rankBadge || vd.rankTitle || card.reference || '';
  const hasBestPill = Boolean(vd.bestPositionLabel);
  const enabledMetrics = vd.metrics.filter((m) => m.enabled).slice(0, 4);
  const hasMetrics = enabledMetrics.length > 0;
  const summaryText = card.quote || card.reflection;

  // Format-specific vertical budgets (zero clipping, zero overlapping)
  const gap = isStories ? 42 : isSquare ? 18 : 26;
  const crestH = isStories ? 286 : isSquare ? 182 : 220;
  const crestW = Math.min(contentWidth, isStories ? 700 : isSquare ? 560 : 620);
  const avatarR = isStories ? 92 : isSquare ? 46 : 64;
  const nameFontSize = isStories ? 52 : isSquare ? 34 : 42;
  const rankPillH = isStories ? 46 : isSquare ? 34 : 40;
  const bestPillH = isStories ? 38 : isSquare ? 30 : 34;
  const hasAvatarTopBadge = Boolean(
    vd.avatarRankingPosition &&
      vd.avatarRankingPosition >= 1 &&
      vd.avatarRankingPosition <= 100,
  );
  const badgeExtraH = hasAvatarTopBadge ? (isStories ? 32 : isSquare ? 20 : 24) : 0;
  const identityBlockH =
    avatarR * 2 +
    badgeExtraH +
    (isStories ? 28 : isSquare ? 12 : 18) +
    Math.round(nameFontSize * 1.2) +
    (rankTagText ? (isStories ? 14 : 8) + rankPillH : 0) +
    (hasBestPill ? (isStories ? 14 : 8) + bestPillH : 0);
  const metricTileH = isStories ? 132 : isSquare ? 82 : 102;
  const metricsCols = enabledMetrics.length <= 2 ? Math.max(1, enabledMetrics.length) : isSquare ? enabledMetrics.length : 2;
  const metricsRows = hasMetrics ? Math.ceil(enabledMetrics.length / metricsCols) : 0;
  const metricsGap = isStories ? 18 : 12;
  const metricsBlockH = hasMetrics ? metricsRows * metricTileH + (metricsRows - 1) * metricsGap : 0;
  const showNote = Boolean(summaryText && (isStories || !isSquare));
  const estNoteH = showNote ? (isStories ? 160 : 120) : 0;

  const totalEstH =
    crestH +
    gap +
    identityBlockH +
    (hasMetrics ? gap + metricsBlockH : 0) +
    (showNote ? gap + estNoteH : 0);

  let y = availableTop + Math.max(4, Math.floor((availableH - totalEstH) * (isStories ? 0.44 : 0.44)));
  const prevBaseline = ctx.textBaseline;
  ctx.textBaseline = 'top';

  // ── 1. Refined Position Crest Card ──
  const crestX = Math.round(centerX - crestW / 2);

  // Contained ambient glow
  const aura = ctx.createRadialGradient(
    centerX,
    y + crestH / 2,
    18,
    centerX,
    y + crestH / 2,
    Math.min(crestW * 0.62, 380),
  );
  aura.addColorStop(0, placementTone.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(padX, Math.max(availableTop - 16, y - 24), contentWidth, crestH + 48);

  drawRoundedRect(ctx, crestX, y, crestW, crestH, isSquare ? 24 : 28);
  const crestGrad = ctx.createLinearGradient(crestX, y, crestX + crestW, y + crestH);
  crestGrad.addColorStop(0, placementTone.fillStart);
  crestGrad.addColorStop(1, placementTone.fillEnd);
  ctx.fillStyle = crestGrad;
  ctx.fill();
  ctx.strokeStyle = placementTone.stroke;
  ctx.lineWidth = isFirst ? 2.6 : 1.9;
  ctx.stroke();

  if (isFirst) {
    // Subtle inner hairline reserved for 1st place (refined, never oversized)
    drawRoundedRect(ctx, crestX + 7, y + 7, crestW - 14, crestH - 14, isSquare ? 19 : 23);
    ctx.strokeStyle = pal.isLight ? 'rgba(185,132,30,0.34)' : 'rgba(244,210,122,0.36)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Balanced icon + kicker row inside crest (explicit middle baseline)
  const topRowY = y + Math.round(crestH * (isSquare ? 0.21 : 0.20));
  const iconSize = isStories ? 36 : isSquare ? 24 : 28;
  ctx.font = `700 ${isStories ? 20 : isSquare ? 14 : 16}px ${SANS_FONT}`;
  const crestKicker = clampSingleLine(ctx, placementTone.badgeLabel, crestW - 120);
  const kickerW = ctx.measureText(crestKicker).width;
  const comboW = iconSize + 10 + kickerW;
  const comboX = centerX - comboW / 2;

  drawShareBadgeIcon(ctx, placementTone.icon, comboX + iconSize / 2, topRowY, iconSize, placementTone.accent);
  ctx.fillStyle = placementTone.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(crestKicker, comboX + iconSize + 10, topRowY + 1);

  // Short, strictly clamped hero position number (e.g. "1º", "2º", "3º", "#12")
  const numCenterY = y + Math.round(crestH * 0.53);
  ctx.font = `700 ${placementTone.numSize}px ${SERIF_FONT}`;
  ctx.fillStyle = pal.isLight ? pal.inkPrimary : placementTone.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clampSingleLine(ctx, posDisplay, crestW - 64), centerX, numCenterY);

  // Clean bottom subtitle inside crest (never overlaps hero number or border!)
  const subCenterY = y + crestH - Math.round(crestH * (isSquare ? 0.17 : 0.16));
  ctx.font = `600 ${isStories ? 20 : isSquare ? 14 : 16}px ${SANS_FONT}`;
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText(
    clampSingleLine(ctx, crestSubRaw.toUpperCase(), crestW - 56),
    centerX,
    subCenterY,
  );
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  y += crestH + gap;

  // ── 2. Privacy-Safe Profile Identity Block (Real Photo OR Dignified Monogram + Ornamental Frame) ──
  const avatarCy = y + avatarR;
  drawProfileAvatarCircle(ctx, centerX, avatarCy, avatarR, displayName, pal, avatarImg, {
    frameId: vd.avatarFrameId,
    rankingPosition: vd.avatarRankingPosition,
    showRankingBadge: hasAvatarTopBadge,
  });
  y = avatarCy + avatarR + (isStories ? 22 : isSquare ? 12 : 16) + badgeExtraH;

  ctx.font = `700 ${nameFontSize}px ${SERIF_FONT}`;
  ctx.fillStyle = pal.inkPrimary;
  ctx.textAlign = 'center';
  ctx.fillText(clampSingleLine(ctx, displayName, contentWidth - 28), centerX, y);
  ctx.textAlign = 'left';
  y += Math.round(nameFontSize * 1.2);

  if (rankTagText) {
    y += isStories ? 12 : 8;
    y += drawPillTag(ctx, rankTagText.toUpperCase(), centerX, y, contentWidth - 80, pal, {
      fontSize: isStories ? 19 : isSquare ? 15 : 17,
      height: rankPillH,
      padX: isSquare ? 20 : 26,
      emphasized: true,
    });
  }

  if (hasBestPill && y + bestPillH + 16 < availableBottom) {
    y += isStories ? 12 : 8;
    y += drawPillTag(ctx, vd.bestPositionLabel, centerX, y, contentWidth - 80, pal, {
      fontSize: isStories ? 17 : isSquare ? 14 : 15,
      height: bestPillH,
      padX: 20,
      emphasized: false,
    });
  }

  y += gap;

  // ── 3. Balanced Metrics Grid ──
  if (hasMetrics && y + metricTileH <= availableBottom) {
    const useSingleRow = isSquare && enabledMetrics.length >= 3;
    const cols = useSingleRow ? enabledMetrics.length : enabledMetrics.length === 1 ? 1 : 2;
    const rows = Math.ceil(enabledMetrics.length / cols);
    const maxRowsFit = Math.max(1, Math.floor((availableBottom - y + metricsGap) / (metricTileH + metricsGap)));
    const visibleRows = Math.min(rows, maxRowsFit);

    for (let r = 0; r < visibleRows; r += 1) {
      const rowItems = enabledMetrics.slice(r * cols, r * cols + cols);
      const tileW = (contentWidth - metricsGap * (rowItems.length - 1)) / rowItems.length;
      const ty = y + r * (metricTileH + metricsGap);

      rowItems.forEach((m, c) => {
        const tx = padX + c * (tileW + metricsGap);
        drawRoundedRect(ctx, tx, ty, tileW, metricTileH, 18);
        ctx.fillStyle = pal.cardFill;
        ctx.fill();
        ctx.strokeStyle = r === 0 && c === 0 ? placementTone.stroke : pal.cardStroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
        ctx.font = `700 ${isStories ? 32 : isSquare ? (useSingleRow ? 22 : 26) : 28}px ${SANS_FONT}`;
        ctx.fillText(
          clampSingleLine(ctx, m.value, tileW - 20),
          tx + tileW / 2,
          ty + Math.round(metricTileH * 0.37),
        );

        ctx.fillStyle = pal.inkMuted;
        ctx.font = `600 ${isStories ? 16 : isSquare ? 13 : 15}px ${SANS_FONT}`;
        ctx.fillText(
          clampSingleLine(ctx, m.label.toUpperCase(), tileW - 18),
          tx + tileW / 2,
          ty + Math.round(metricTileH * 0.72),
        );
      });
    }
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    y += visibleRows * metricTileH + (visibleRows - 1) * metricsGap + gap;
  }

  // ── 4. Optional Contextual Summary Box (strictly inside safe margin) ──
  if (showNote && summaryText && y + 104 <= availableBottom) {
    drawNoteBox(
      ctx,
      card.quote ? 'Evolução no Ranking' : card.reflectionLabel,
      summaryText,
      padX,
      y,
      contentWidth,
      availableBottom,
      pal,
    );
  }

  ctx.textBaseline = prevBaseline;
}

function renderProgressBody(
  ctx: CanvasRenderingContext2D,
  card: ComposedShareCard,
  pal: ShareTemplateDefinition['palette'],
  padX: number,
  contentWidth: number,
  availableTop: number,
  availableBottom: number,
) {
  const { width } = card;
  const isStories = card.format === 'stories';
  const isSquare = card.format === 'square';
  const vd = card.visualData;
  const centerX = width / 2;
  const pct = vd.progressPercent !== null ? Math.max(0, Math.min(100, Math.round(vd.progressPercent))) : null;

  const availableH = availableBottom - availableTop;
  let y = availableTop + Math.max(8, Math.floor((availableH - (isStories ? 760 : 540)) * 0.3));

  // Progress Hero Panel
  const panelH = pct !== null ? (isStories ? 226 : isSquare ? 186 : 204) : 134;
  drawRoundedRect(ctx, padX, y, contentWidth, panelH, 28);
  ctx.fillStyle = pal.cardFill;
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  const innerPadX = 36;
  // Top row inside progress panel: Icon + badgeLabel on left, large % on right
  const iconCx = padX + innerPadX + 26;
  const iconCy = y + 48;
  ctx.beginPath();
  ctx.arc(iconCx, iconCy, 28, 0, Math.PI * 2);
  ctx.fillStyle = pal.isLight ? 'rgba(185,132,30,0.14)' : 'rgba(223,184,88,0.16)';
  ctx.fill();
  drawShareBadgeIcon(
    ctx,
    vd.badgeIcon || 'graduation',
    iconCx,
    iconCy,
    30,
    pal.isLight ? pal.accentDeep : pal.accentBright,
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.accent;
  ctx.font = `700 18px ${SANS_FONT}`;
  ctx.fillText(
    clampSingleLine(ctx, (vd.badgeLabel || 'Progresso de Estudo').toUpperCase(), contentWidth - 260),
    padX + innerPadX + 68,
    y + 30,
  );

  if (vd.progressLabel) {
    ctx.fillStyle = pal.inkSecondary;
    ctx.font = `600 22px ${SANS_FONT}`;
    ctx.fillText(
      clampSingleLine(ctx, vd.progressLabel, contentWidth - 260),
      padX + innerPadX + 68,
      y + 56,
    );
  }

  if (pct !== null) {
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.font = `700 ${isSquare ? 56 : 64}px ${SERIF_FONT}`;
    ctx.fillText(`${pct}%`, padX + contentWidth - innerPadX, y + 22);
    ctx.textAlign = 'left';

    // Gold progress track + bar
    const barX = padX + innerPadX;
    const barY = y + panelH - 52;
    const barW = contentWidth - innerPadX * 2;
    const barH = 22;

    drawRoundedRect(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = pal.isLight ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.10)';
    ctx.fill();

    if (pct > 0) {
      const fillW = Math.max(barH, Math.round((barW * pct) / 100));
      const barGrad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
      barGrad.addColorStop(0, pal.accentDeep);
      barGrad.addColorStop(0.55, pal.accent);
      barGrad.addColorStop(1, pal.accentBright);
      drawRoundedRect(ctx, barX, barY, fillW, barH, barH / 2);
      ctx.fillStyle = barGrad;
      ctx.fill();
    }
  }

  y += panelH + (isStories ? 36 : 24);

  // Journey / Course Title
  if (card.title) {
    const titleSize = isStories ? 44 : isSquare ? 34 : 38;
    ctx.font = `700 ${titleSize}px ${SERIF_FONT}`;
    const titleLines = wrapTextPure(card.title, contentWidth, 2, (s) => ctx.measureText(s).width);
    ctx.fillStyle = pal.isLight ? pal.inkPrimary : pal.accentBright;
    ctx.textAlign = 'center';
    for (const line of titleLines) {
      ctx.fillText(line, centerX, y);
      y += Math.round(titleSize * 1.24);
    }
    ctx.textAlign = 'left';
    y += 12;
  }

  // Highlight / summary quote
  if (card.quote) {
    const qSize = isStories ? 27 : 23;
    ctx.font = `400 ${qSize}px ${SANS_FONT}`;
    const qLines = wrapTextPure(card.quote, contentWidth - 36, isStories ? 4 : 3, (s) =>
      ctx.measureText(s).width,
    );
    ctx.fillStyle = pal.inkSecondary;
    ctx.textAlign = 'center';
    for (const line of qLines) {
      ctx.fillText(line, centerX, y);
      y += Math.round(qSize * 1.4);
    }
    ctx.textAlign = 'left';
    y += 16;
  }

  if (card.reference) {
    ctx.fillStyle = pal.accent;
    ctx.font = `700 20px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`— ${clampSingleLine(ctx, card.reference, contentWidth - 40)}`, centerX, y);
    ctx.textAlign = 'left';
    y += 34;
  }

  // Enabled metrics
  if (vd.metrics.some((m) => m.enabled)) {
    y += 4;
    y = drawMetricTiles(ctx, vd.metrics, padX, y, contentWidth, availableBottom, pal, isSquare);
    y += 18;
  }

  // Optional reflection or extra
  const noteText = card.reflection || card.extra;
  const noteLabel = card.reflection ? card.reflectionLabel : card.extraLabel;
  if (noteText && y + 96 <= availableBottom) {
    drawNoteBox(ctx, noteLabel, noteText, padX, y, contentWidth, availableBottom, pal);
  }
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
    height * (card.templateId === 'contemplative' ? 0.22 : 0.1),
    12,
    width * (card.templateId === 'contemplative' ? 0.5 : 0.84),
    height * (card.templateId === 'contemplative' ? 0.22 : 0.1),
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

  // Decorative architectural framing tailored by template (suppressed when full-card ornamental frame is active)
  const hasCardOrnamentalFrame =
    (card.visualKind === 'profile' || card.visualKind === 'ranking') &&
    Boolean(card.visualData.avatarFrameId);
  const margin = isStories ? 48 : 44;

  if (!hasCardOrnamentalFrame) {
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
  }

  // 2. Measure & Safe Layout Bounds
  const canvasMeasure = (text: string, fontSize: number, bold = false, serif = false): number => {
    ctx.font = `${bold ? 700 : 400} ${fontSize}px ${serif ? SERIF_FONT : SANS_FONT}`;
    return ctx.measureText(text).width;
  };
  const plan = computeCardTypographyPlan(card, canvasMeasure);
  const { padX, contentWidth, availableTop, availableBottom } = plan;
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

  // 4. Render Body According to Visual Kind
  if (card.visualKind === 'achievement') {
    renderAchievementBody(ctx, card, pal, padX, contentWidth, availableTop, availableBottom);
  } else if (card.visualKind === 'profile') {
    renderProfileBody(
      ctx,
      card,
      pal,
      padX,
      contentWidth,
      availableTop,
      availableBottom,
      options?.preloadedAvatarImage ?? null,
    );
  } else if (card.visualKind === 'ranking') {
    renderRankingBody(
      ctx,
      card,
      pal,
      padX,
      contentWidth,
      availableTop,
      availableBottom,
      options?.preloadedAvatarImage ?? null,
    );
  } else if (card.visualKind === 'progress') {
    renderProgressBody(ctx, card, pal, padX, contentWidth, availableTop, availableBottom);
  } else {
    // Classic Biblical / Editorial Card Body
    if (template.showWatermarkQuote && plan.quoteLines.length > 0) {
      ctx.save();
      ctx.fillStyle = pal.accent;
      ctx.globalAlpha = 0.08;
      ctx.font = `700 ${isStories ? 280 : 220}px ${SERIF_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('“', width / 2, Math.max(dividerY + 12, plan.startY - 96));
      ctx.restore();
    }

    let cursorY = plan.startY;
    const centered = template.quoteCentered;
    const blockGap = Math.max(16, Math.round(24 * plan.scale));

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

    if (plan.quoteLines.length > 0) {
      const quoteBlockHeight = plan.quoteLines.length * plan.quoteLineHeight;

      if (centered) {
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

    for (let i = 0; i < plan.sections.length; i += 1) {
      const sec = plan.sections[i];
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
  }

  // 5. Discrete Official Tevok Footer Branding (centralized public host)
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

  const footerHost = card.displayHost || getPublicShareHostLabel();
  ctx.textAlign = 'right';
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.85;
  ctx.font = `600 18px ${SANS_FONT}`;
  ctx.fillText(footerHost, padX + contentWidth, footerLineY + 28);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  // 6. Final Layer 5: Full-Card Ornamental Frame Border wrapping the entire exported card
  if (hasCardOrnamentalFrame) {
    drawCanvasCardOrnamentalFrame({
      ctx,
      width,
      height,
      margin: isStories ? 50 : 44,
      radius: 30,
      frameId: card.visualData.avatarFrameId,
      rankingPosition: card.visualData.avatarRankingPosition,
      showRankingBadge: false,
      fontFamily: SANS_FONT,
    });
  }

  return canvas;
}

export function renderShareCardDataUrl(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): string {
  const canvas = renderShareCardCanvas(payload, options);
  return canvas.toDataURL('image/png', 1.0);
}

export async function renderShareCardDataUrlAsync(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<string> {
  const card = toComposedCard(payload, options);
  const shouldLoadAvatar =
    (card.visualKind === 'profile' || card.visualKind === 'ranking') &&
    Boolean(card.visualData.avatarPhotoUrl) &&
    !options?.preloadedAvatarImage;
  const avatarImg = shouldLoadAvatar
    ? await loadSafeAvatarImage(card.visualData.avatarPhotoUrl)
    : options?.preloadedAvatarImage ?? null;
  const canvas = renderShareCardCanvas(card, { ...options, preloadedAvatarImage: avatarImg });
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

export async function renderShareCardBlobAsync(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<Blob | null> {
  const card = toComposedCard(payload, options);
  const shouldLoadAvatar =
    (card.visualKind === 'profile' || card.visualKind === 'ranking') &&
    Boolean(card.visualData.avatarPhotoUrl) &&
    !options?.preloadedAvatarImage;
  const avatarImg = shouldLoadAvatar
    ? await loadSafeAvatarImage(card.visualData.avatarPhotoUrl)
    : options?.preloadedAvatarImage ?? null;
  const canvas = renderShareCardCanvas(card, { ...options, preloadedAvatarImage: avatarImg });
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
  clipboardImage: boolean;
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
  const clipboardImage =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined';
  return { nativeShare, nativeFileShare, clipboard, clipboardImage };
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

export async function copyShareCardLink(
  payload: ComposedShareCard | NormalizedShareCardPayload,
): Promise<boolean> {
  const card = toComposedCard(payload);
  return copyPlainText(card.shareUrl);
}

export async function copyShareCardImageToClipboard(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.clipboard?.write !== 'function' ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  try {
    const blob = await renderShareCardBlobAsync(payload, options);
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

export async function downloadShareCardPng(
  payload: ComposedShareCard | NormalizedShareCardPayload,
  options?: RenderShareCardOptions,
): Promise<boolean> {
  try {
    const blob = await renderShareCardBlobAsync(payload, options);
    const url = blob
      ? URL.createObjectURL(blob)
      : await renderShareCardDataUrlAsync(payload, options);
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
  const blob = await renderShareCardBlobAsync(card, options);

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
