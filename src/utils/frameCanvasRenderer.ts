/**
 * Tevok v0.6.4 — Pure Canvas 2D Ornamental Profile Frame Renderer
 *
 * Paints the exact same multi-layer ornamental frame craftsmanship (metallic bevels,
 * specular sheen, arabesques, laurels, geometric prism facets, heraldic crests,
 * sovereign apex crown, and optional discreet `#N` ranking badge) directly onto
 * the exported Profile & Ranking Share Card PNG canvas.
 *
 * Strictly zero photo obstruction: every ornament is drawn at radius >= r (outer edge).
 */

import {
  formatRankingPositionBadge,
  getProfileFrameById,
  type ProfileFrameDefinition,
} from './profileFrames';

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - ry);
  ctx.lineTo(x + rx, y);
  ctx.lineTo(x, y + ry);
  ctx.lineTo(x - rx, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawLaurelFlankLeaves(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  density: 1 | 2 | 3,
  metallicGrad: CanvasGradient,
  secondary: string,
  innerTrack: string,
) {
  const leafSpecs =
    density === 1
      ? [
          { angleDeg: 155, rot: -25 },
          { angleDeg: 180, rot: -8 },
          { angleDeg: 205, rot: 14 },
        ]
      : density === 2
        ? [
            { angleDeg: 138, rot: -45 },
            { angleDeg: 158, rot: -26 },
            { angleDeg: 180, rot: -6 },
            { angleDeg: 202, rot: 16 },
            { angleDeg: 222, rot: 36 },
          ]
        : [
            { angleDeg: 126, rot: -58 },
            { angleDeg: 144, rot: -42 },
            { angleDeg: 162, rot: -24 },
            { angleDeg: 180, rot: -4 },
            { angleDeg: 198, rot: 16 },
            { angleDeg: 216, rot: 34 },
            { angleDeg: 234, rot: 52 },
          ];

  const orbitR = r * 1.15;
  const leafLen = Math.max(4.5, r * 0.14);
  const leafW = Math.max(2.4, r * 0.068);

  for (const spec of leafSpecs) {
    for (const mirror of [1, -1] as const) {
      const deg = mirror === 1 ? spec.angleDeg : 180 - spec.angleDeg;
      const rad = (deg * Math.PI) / 180;
      const lx = cx + Math.cos(rad) * orbitR;
      const ly = cy + Math.sin(rad) * orbitR;
      const rotRad = ((mirror === 1 ? spec.rot : -spec.rot) * Math.PI) / 180;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rotRad);
      ctx.beginPath();
      ctx.moveTo(0, -leafLen);
      ctx.bezierCurveTo(leafW, -leafLen * 0.45, leafW, leafLen * 0.45, 0, leafLen);
      ctx.bezierCurveTo(-leafW, leafLen * 0.45, -leafW, -leafLen * 0.45, 0, -leafLen);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = innerTrack;
      ctx.lineWidth = Math.max(0.8, r * 0.014);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -leafLen * 0.65);
      ctx.lineTo(0, leafLen * 0.65);
      ctx.strokeStyle = secondary;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(0.7, r * 0.011);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawSideArabesquesCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  ornate: boolean,
  metallicGrad: CanvasGradient,
  secondary: string,
  accent: string,
) {
  const spread = ornate ? r * 1.24 : r * 1.18;
  const topY = cy - r * (ornate ? 0.52 : 0.42);
  const botY = cy + r * (ornate ? 0.52 : 0.42);

  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + dir * r * 0.92, topY);
    ctx.bezierCurveTo(
      cx + dir * spread,
      cy - r * 0.34,
      cx + dir * spread,
      cy - r * 0.08,
      cx + dir * r * 1.07,
      cy,
    );
    ctx.bezierCurveTo(
      cx + dir * spread,
      cy + r * 0.08,
      cx + dir * spread,
      cy + r * 0.34,
      cx + dir * r * 0.92,
      botY,
    );
    ctx.strokeStyle = metallicGrad;
    ctx.lineWidth = Math.max(2, r * (ornate ? 0.048 : 0.036));
    ctx.lineCap = 'round';
    ctx.stroke();

    if (ornate) {
      ctx.fillStyle = secondary;
      for (const dy of [-r * 0.28, r * 0.28]) {
        ctx.beginPath();
        ctx.arc(cx + dir * (spread - r * 0.02), cy + dy, Math.max(1.8, r * 0.032), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawDiamond(
      ctx,
      cx + dir * r * 1.08,
      cy,
      Math.max(3, r * 0.07),
      Math.max(2.4, r * 0.055),
      accent,
      secondary,
      1,
    );
    ctx.restore();
  }
}

function drawApexFinialCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  frame: ProfileFrameDefinition,
  metallicGrad: CanvasGradient,
) {
  const { secondary, accent, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;
  const style = frame.ornamentStyle;
  const topEdge = cy - r * 1.04;

  ctx.save();
  if (style === 'celestial_crown' || level >= 6) {
    const cw = r * 0.34;
    const ch = r * 0.26;
    ctx.beginPath();
    ctx.moveTo(cx - cw, topEdge + r * 0.04);
    ctx.lineTo(cx - cw * 0.78, topEdge - ch * 0.65);
    ctx.lineTo(cx - cw * 0.34, topEdge - ch * 0.14);
    ctx.lineTo(cx, topEdge - ch * 1.02);
    ctx.lineTo(cx + cw * 0.34, topEdge - ch * 0.14);
    ctx.lineTo(cx + cw * 0.78, topEdge - ch * 0.65);
    ctx.lineTo(cx + cw, topEdge + r * 0.04);
    ctx.quadraticCurveTo(cx, topEdge - r * 0.04, cx - cw, topEdge + r * 0.04);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = innerTrack;
    ctx.lineWidth = Math.max(1.2, r * 0.018);
    ctx.stroke();

    drawDiamond(
      ctx,
      cx,
      topEdge - ch * 1.12,
      Math.max(3.2, r * 0.065),
      Math.max(4.6, r * 0.095),
      secondary,
      accent,
      1.2,
    );
  } else if (style === 'sovereign_halo' || level === 5) {
    const cw = r * 0.28;
    const ch = r * 0.21;
    ctx.beginPath();
    ctx.moveTo(cx - cw, topEdge + r * 0.03);
    ctx.quadraticCurveTo(cx - cw * 0.45, topEdge - ch * 0.55, cx, topEdge - ch * 0.95);
    ctx.quadraticCurveTo(cx + cw * 0.45, topEdge - ch * 0.55, cx + cw, topEdge + r * 0.03);
    ctx.quadraticCurveTo(cx, topEdge - r * 0.04, cx - cw, topEdge + r * 0.03);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = innerTrack;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawDiamond(
      ctx,
      cx,
      topEdge - ch * 0.45,
      Math.max(3, r * 0.06),
      Math.max(4, r * 0.085),
      secondary,
      accent,
      1.1,
    );
  } else if (style === 'faceted_prism' || level === 4) {
    drawDiamond(
      ctx,
      cx,
      topEdge - r * 0.03,
      Math.max(4.2, r * 0.11),
      Math.max(5.5, r * 0.13),
      metallicGrad,
      secondary,
      1.4,
    );
  } else if (level >= 3) {
    drawDiamond(
      ctx,
      cx,
      topEdge,
      Math.max(3.4, r * 0.085),
      Math.max(4.4, r * 0.105),
      metallicGrad,
      secondary,
      1.2,
    );
  } else {
    ctx.beginPath();
    ctx.arc(cx, topEdge, Math.max(2.4, r * 0.055), 0, Math.PI * 2);
    ctx.fillStyle = secondary;
    ctx.fill();
    ctx.strokeStyle = innerTrack;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws the user's equipped ornamental frame around an already-painted avatar circle
 * on the Share Card Canvas, plus optional discreet ranking position badge.
 */
export function drawCanvasOrnamentalFrame(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly frameId?: string | null;
  readonly rankingPosition?: number | null;
  readonly showRankingBadge?: boolean;
  readonly fontFamily?: string;
}): boolean {
  const { ctx, cx, cy, r, frameId, rankingPosition, showRankingBadge = false, fontFamily } = params;
  const frame = getProfileFrameById(frameId);
  if (!frame) return false;

  const { primary, secondary, accent, glow, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;
  const style = frame.ornamentStyle;
  const bezelW = Math.max(4, r * (level >= 5 ? 0.115 : level >= 3 ? 0.095 : 0.08));
  const bezelR = r + bezelW * 0.42;

  ctx.save();

  // 1. Subtle radial prestige aura
  const aura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.48);
  aura.addColorStop(0, glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2);
  ctx.fill();

  // 2. Metallic gradient
  const metallicGrad = ctx.createLinearGradient(cx - bezelR, cy - bezelR, cx + bezelR, cy + bezelR);
  metallicGrad.addColorStop(0, secondary);
  metallicGrad.addColorStop(0.38, primary);
  metallicGrad.addColorStop(0.72, accent);
  metallicGrad.addColorStop(1, secondary);

  // 3. Outer meridian dashed halo (Level 5-6)
  if (level >= 5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, bezelR + bezelW * 0.95, 0, Math.PI * 2);
    ctx.strokeStyle = primary;
    ctx.globalAlpha = level >= 6 ? 0.52 : 0.34;
    ctx.lineWidth = Math.max(1.5, r * 0.024);
    ctx.setLineDash(level >= 6 ? [10, 5, 2.5, 5] : [7, 7]);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Deep shadow groove behind metallic bezel
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.strokeStyle = innerTrack;
  ctx.lineWidth = bezelW + Math.max(3, r * 0.045);
  ctx.stroke();

  // 5. Primary sculpted metallic ring
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.strokeStyle = metallicGrad;
  ctx.lineWidth = bezelW;
  ctx.stroke();

  // 6. Specular highlight sheen arc (top-left)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, Math.PI * 1.05, Math.PI * 1.75);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(1.5, bezelW * 0.32);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // 7. Inner engraved hairline fillet
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = secondary;
  ctx.globalAlpha = level >= 4 ? 0.78 : 0.5;
  ctx.lineWidth = Math.max(1.4, r * 0.022);
  if (style === 'notched_crest' || style === 'achievement_seal') {
    ctx.setLineDash([4, 4]);
  }
  ctx.stroke();
  ctx.restore();

  // 8. Diagonal rivets / prism facets
  if (style === 'faceted_prism') {
    const octants = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
    for (const deg of octants) {
      const rad = (deg * Math.PI) / 180;
      const fx = cx + Math.cos(rad) * (bezelR + bezelW * 0.15);
      const fy = cy + Math.sin(rad) * (bezelR + bezelW * 0.15);
      drawDiamond(ctx, fx, fy, Math.max(3, r * 0.06), Math.max(3, r * 0.06), secondary, accent, 1);
    }
  } else {
    const diags = [45, 135, 225, 315];
    for (const deg of diags) {
      const rad = (deg * Math.PI) / 180;
      const rx = cx + Math.cos(rad) * bezelR;
      const ry = cy + Math.sin(rad) * bezelR;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.max(2, r * (level >= 4 ? 0.042 : 0.03)), 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
    }
  }

  // 9. Flank ornaments (laurels or baroque arabesques)
  if (
    style === 'imperial_laurel' ||
    style === 'ranking_laurel' ||
    style === 'celestial_crown' ||
    style === 'achievement_seal'
  ) {
    drawLaurelFlankLeaves(
      ctx,
      cx,
      cy,
      r,
      level >= 6 ? 3 : level >= 4 ? 2 : 1,
      metallicGrad,
      secondary,
      innerTrack,
    );
  } else if (
    style === 'filigree_arch' ||
    style === 'sovereign_halo' ||
    style === 'subscriber_velvet' ||
    style === 'community_sigil'
  ) {
    drawSideArabesquesCanvas(ctx, cx, cy, r, level >= 5, metallicGrad, secondary, accent);
  }

  // 10. Cardinal east/west clasps & sculpted apex crown/crest
  drawDiamond(ctx, cx - bezelR - 2, cy, Math.max(3, r * 0.065), Math.max(2.6, r * 0.055), metallicGrad, secondary, 1);
  drawDiamond(ctx, cx + bezelR + 2, cy, Math.max(3, r * 0.065), Math.max(2.6, r * 0.055), metallicGrad, secondary, 1);
  drawApexFinialCanvas(ctx, cx, cy, r, frame, metallicGrad);

  // 11. Optional discreet bottom ranking position badge (`#1`..`#100`)
  const badge = showRankingBadge ? formatRankingPositionBadge(rankingPosition) : null;
  if (badge) {
    const fontSize = Math.max(13, Math.round(r * 0.25));
    ctx.font = `700 ${fontSize}px ${fontFamily ?? '"IBM Plex Mono", monospace'}`;
    const textW = ctx.measureText(badge.label).width;
    const pillW = textW + fontSize * 1.1;
    const pillH = Math.round(fontSize * 1.48);
    const pillX = cx - pillW / 2;
    const pillY = cy + r - pillH * 0.32;
    const radius = pillH / 2;

    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, radius);
    ctx.fillStyle = badge.tier === 'rank1' ? '#E5C158' : '#0B1628';
    ctx.fill();
    ctx.strokeStyle = badge.tier === 'rank1' ? '#FFF6D6' : secondary;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = badge.tier === 'rank1' ? '#08101C' : '#F5DC8E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.label, cx, pillY + pillH / 2 + 0.5);
  }

  ctx.restore();
  return true;
}
