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

function isCanvasPrestigeStyle(style: ProfileFrameDefinition['ornamentStyle']): boolean {
  switch (style) {
    case 'lider_sovereign':
    case 'celestial_crown':
    case 'mestre_grand_2':
    case 'mestre_supreme_1':
    case 'subscriber_editorial':
    case 'subscriber_imperial':
    case 'community_alpha_relic':
    case 'community_beta_seal':
    case 'activity_constancy':
    case 'history_chronicle':
      return true;
    default:
      return false;
  }
}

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
  } else if (style === 'donor_sanctuary') {
    const hw = r * 0.2;
    ctx.strokeStyle = secondary;
    ctx.lineWidth = Math.max(1.2, r * 0.024);
    for (const ang of [-90, -120, -60, -145, -35]) {
      const rad = (ang * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, topEdge - r * 0.04);
      ctx.lineTo(cx + Math.cos(rad) * r * 0.34, topEdge + Math.sin(rad) * r * 0.34);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, topEdge + r * 0.04);
    ctx.bezierCurveTo(cx - hw, topEdge - r * 0.1, cx - hw * 1.15, topEdge - r * 0.28, cx, topEdge - r * 0.18);
    ctx.bezierCurveTo(cx + hw * 1.15, topEdge - r * 0.28, cx + hw, topEdge - r * 0.1, cx, topEdge + r * 0.04);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (style === 'diamond_crystal') {
    const cw = r * 0.24;
    const ch = r * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx, topEdge - ch);
    ctx.lineTo(cx + cw, topEdge - ch * 0.25);
    ctx.lineTo(cx + cw * 0.72, topEdge + r * 0.04);
    ctx.lineTo(cx - cw * 0.72, topEdge + r * 0.04);
    ctx.lineTo(cx - cw, topEdge - ch * 0.25);
    ctx.closePath();
    ctx.fillStyle = '#E0F2FE';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (style === 'platinum_chevron') {
    const cw = r * 0.26;
    ctx.beginPath();
    ctx.moveTo(cx - cw, topEdge + r * 0.02);
    ctx.lineTo(cx, topEdge - r * 0.22);
    ctx.lineTo(cx + cw, topEdge + r * 0.02);
    ctx.lineTo(cx + cw * 0.62, topEdge + r * 0.02);
    ctx.lineTo(cx, topEdge - r * 0.1);
    ctx.lineTo(cx - cw * 0.62, topEdge + r * 0.02);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.2;
    ctx.stroke();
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
 * Legacy avatar-circle ornamental frame renderer (kept exported for compatibility).
 * Strictly zero photo tint/obstruction: radial aura is intentionally omitted so no
 * gradient ever washes over the user's photograph pixels.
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

  const { primary, secondary, accent, innerTrack } = frame.palette;
  const level = frame.ornamentLevel;
  const style = frame.ornamentStyle;
  const bezelW = Math.max(4, r * (level >= 5 ? 0.115 : level >= 3 ? 0.095 : 0.08));
  const bezelR = r + bezelW * 0.62;

  ctx.save();

  // Metallic gradient (no radial glow painted over photo!)
  const metallicGrad = ctx.createLinearGradient(cx - bezelR, cy - bezelR, cx + bezelR, cy + bezelR);
  metallicGrad.addColorStop(0, secondary);
  metallicGrad.addColorStop(0.38, primary);
  metallicGrad.addColorStop(0.72, accent);
  metallicGrad.addColorStop(1, secondary);

  // Outer meridian dashed halo (Level 5-6)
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

  // Deep shadow groove behind metallic bezel
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.strokeStyle = innerTrack;
  ctx.lineWidth = bezelW + Math.max(3, r * 0.045);
  ctx.stroke();

  // Primary sculpted metallic ring
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.strokeStyle = metallicGrad;
  ctx.lineWidth = bezelW;
  ctx.stroke();

  // Specular highlight sheen arc (top-left)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, Math.PI * 1.05, Math.PI * 1.75);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(1.5, bezelW * 0.32);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Inner engraved hairline fillet strictly outside photo edge (r + 1.5)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = secondary;
  ctx.globalAlpha = level >= 4 ? 0.78 : 0.5;
  ctx.lineWidth = Math.max(1.2, r * 0.02);
  if (style === 'notched_crest' || style === 'achievement_seal') {
    ctx.setLineDash([4, 4]);
  }
  ctx.stroke();
  ctx.restore();

  // Diagonal rivets / style-specific facets
  if (style === 'diamond_crystal') {
    const rays = [22.5, 45, 67.5, 112.5, 135, 157.5, 202.5, 225, 247.5, 292.5, 315, 337.5];
    rays.forEach((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const isMajor = idx % 2 === 0;
      const fx = cx + Math.cos(rad) * (bezelR + bezelW * 0.45);
      const fy = cy + Math.sin(rad) * (bezelR + bezelW * 0.45);
      drawDiamond(
        ctx,
        fx,
        fy,
        Math.max(2.5, r * (isMajor ? 0.068 : 0.045)),
        Math.max(3.2, r * (isMajor ? 0.088 : 0.056)),
        isMajor ? '#FFFFFF' : '#BAE6FD',
        '#38BDF8',
        1,
      );
    });
  } else if (style === 'platinum_chevron') {
    const chevrons = [0, 45, 90, 135, 180, 225, 270, 315];
    for (const deg of chevrons) {
      const rad = (deg * Math.PI) / 180;
      const fx = cx + Math.cos(rad) * (bezelR + bezelW * 0.25);
      const fy = cy + Math.sin(rad) * (bezelR + bezelW * 0.25);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rad + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.065);
      ctx.lineTo(r * 0.072, r * 0.03);
      ctx.lineTo(0, -r * 0.01);
      ctx.lineTo(-r * 0.072, r * 0.03);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  } else if (style === 'faceted_prism') {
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

  // Flank ornaments
  if (style === 'donor_sanctuary') {
    drawLaurelFlankLeaves(ctx, cx, cy, r, 2, metallicGrad, secondary, innerTrack);
    drawSideArabesquesCanvas(ctx, cx, cy, r, true, metallicGrad, secondary, accent);
  } else if (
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

  // Cardinal east/west clasps & sculpted apex crown/crest
  drawDiamond(ctx, cx - bezelR - 2, cy, Math.max(3, r * 0.065), Math.max(2.6, r * 0.055), metallicGrad, secondary, 1);
  drawDiamond(ctx, cx + bezelR + 2, cy, Math.max(3, r * 0.065), Math.max(2.6, r * 0.055), metallicGrad, secondary, 1);
  drawApexFinialCanvas(ctx, cx, cy, r, frame, metallicGrad);

  // Optional discreet bottom ranking position badge (`#1`..`#100`)
  const badge = showRankingBadge ? formatRankingPositionBadge(rankingPosition) : null;
  if (badge) {
    const fontSize = Math.max(13, Math.round(r * 0.25));
    ctx.font = `700 ${fontSize}px ${fontFamily ?? '"IBM Plex Mono", monospace'}`;
    const textW = ctx.measureText(badge.label).width;
    const pillW = textW + fontSize * 1.1;
    const pillH = Math.round(fontSize * 1.48);
    const pillX = cx - pillW / 2;
    const pillY = cy + r + 2;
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

/**
 * Helper to create a material-matched diagonal metallic gradient across any bounding box.
 */
function createMaterialGradient(
  ctx: CanvasRenderingContext2D,
  frame: ProfileFrameDefinition,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): CanvasGradient {
  const { primary, secondary, accent } = frame.palette;
  const style = frame.ornamentStyle;
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  if (style === 'diamond_crystal') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.24, '#7DD3FC');
    grad.addColorStop(0.5, '#E0F2FE');
    grad.addColorStop(0.76, '#38BDF8');
    grad.addColorStop(1, '#FFFFFF');
  } else if (style === 'platinum_chevron') {
    grad.addColorStop(0, '#F8FAFC');
    grad.addColorStop(0.28, '#94A3B8');
    grad.addColorStop(0.52, '#E2E8F0');
    grad.addColorStop(0.78, '#475569');
    grad.addColorStop(1, '#CBD5E1');
  } else if (style === 'donor_sanctuary') {
    const dLevel = frame.donorLevel ?? 1;
    if (dLevel >= 10) {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.2, '#FBE08C');
      grad.addColorStop(0.42, '#D4574A');
      grad.addColorStop(0.64, '#FFF7D6');
      grad.addColorStop(0.84, '#F7D774');
      grad.addColorStop(1, '#FFFFFF');
    } else {
      grad.addColorStop(0, secondary);
      grad.addColorStop(0.3, primary);
      grad.addColorStop(0.6, accent);
      grad.addColorStop(0.85, primary);
      grad.addColorStop(1, secondary);
    }
  } else if (style === 'mestre_supreme_1') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.22, '#F7D774');
    grad.addColorStop(0.44, '#C94452');
    grad.addColorStop(0.64, '#FFFCE8');
    grad.addColorStop(0.84, '#ECC45E');
    grad.addColorStop(1, '#FFFFFF');
  } else if (style === 'mestre_grand_2' || style === 'celestial_crown' || style === 'lider_sovereign') {
    grad.addColorStop(0, '#FFF8D8');
    grad.addColorStop(0.26, primary);
    grad.addColorStop(0.52, accent);
    grad.addColorStop(0.78, secondary);
    grad.addColorStop(1, '#FFFFFF');
  } else if (style === 'subscriber_imperial' || style === 'community_beta_seal') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.26, primary);
    grad.addColorStop(0.54, accent);
    grad.addColorStop(0.82, secondary);
    grad.addColorStop(1, '#EFF6FF');
  } else if (style === 'history_chronicle' && (frame.historyLevel ?? 1) === 12) {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.2, '#F6D57A');
    grad.addColorStop(0.42, '#D95B43');
    grad.addColorStop(0.66, '#FFF9E6');
    grad.addColorStop(0.84, '#ECC460');
    grad.addColorStop(1, '#FFFFFF');
  } else if (style === 'activity_constancy' && (frame.activityLevel ?? 1) === 7) {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.24, '#F2CE6D');
    grad.addColorStop(0.5, '#10B981');
    grad.addColorStop(0.76, '#FFF8D2');
    grad.addColorStop(1, '#F2CE6D');
  } else {
    grad.addColorStop(0, secondary);
    grad.addColorStop(0.36, primary);
    grad.addColorStop(0.7, accent);
    grad.addColorStop(1, secondary);
  }
  return grad;
}

/**
 * Dedicated Canvas 2D Photo Medallion Bezel (v0.6.6).
 *
 * Strictly guarantees 0% modification, tinting, glow, or overlay on any pixel
 * inside the photograph circle (`radius <= r`). Every ring, dark gutter,
 * hairline fillet, specular arc, and miniature clasp is painted at `radius > r + 0.5`.
 */
export function drawCanvasPhotoBezel(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly frameId?: string | null;
}): boolean {
  const { ctx, cx, cy, r, frameId } = params;
  const frame = getProfileFrameById(frameId);
  if (!frame) return false;

  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;

  const gapR = r + 2.0; // Clean dark channel separating photo from metal
  const bezelW = Math.max(4.5, r * (level >= 6 ? 0.105 : level >= 4 ? 0.092 : 0.08));
  const bezelR = gapR + bezelW * 0.5 + 0.9; // Inner edge strictly >= r + 2.9!
  const hairlineR = r + 1.1; // Strictly outside photo pixels!

  ctx.save();

  const metallicGrad = createMaterialGradient(
    ctx,
    frame,
    cx - bezelR,
    cy - bezelR,
    cx + bezelR,
    cy + bezelR,
  );

  // Optional delicate outer meridian hairline for high-tier medallions
  if (level >= 5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, bezelR + bezelW * 0.5 + 4.8, 0, Math.PI * 2);
    ctx.strokeStyle = style === 'diamond_crystal' ? '#BAE6FD' : primary;
    ctx.globalAlpha = level >= 6 ? 0.55 : 0.36;
    ctx.lineWidth = 1.2;
    ctx.setLineDash(level >= 6 ? [7, 4, 2, 4] : [5, 5]);
    ctx.stroke();
    ctx.restore();
  }

  // 1. Deep outer recessed housing groove behind bezel (outside r!)
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR + 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = innerTrack;
  ctx.lineWidth = bezelW + 3.2;
  ctx.stroke();

  // 2. Primary sculpted chamfered metallic bezel ring
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.strokeStyle = metallicGrad;
  ctx.lineWidth = bezelW;
  ctx.stroke();

  // 3. Turned-metal specular chamfer sheen arc (top-left)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, Math.PI * 1.05, Math.PI * 1.72);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1.4, bezelW * 0.3);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // 4. Recessed dark inner channel separating metal bezel from photo aperture
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.85, 0, Math.PI * 2);
  ctx.strokeStyle = '#060C16';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // 5. Delicate inner engraved hairline fillet (strictly outside photo edge)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, hairlineR, 0, Math.PI * 2);
  ctx.strokeStyle = style === 'diamond_crystal' ? '#FFFFFF' : secondary;
  ctx.globalAlpha = level >= 4 ? 0.85 : 0.55;
  ctx.lineWidth = 1.0;
  if (style === 'notched_crest' || style === 'achievement_seal') {
    ctx.setLineDash([4, 3]);
  }
  ctx.stroke();
  ctx.restore();

  // 6. Miniature style-matched architectural clasps directly on the rim
  const cardinals = [0, 90, 180, 270];
  const diags = [45, 135, 225, 315];

  if (style === 'diamond_crystal') {
    for (const deg of cardinals) {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
      ctx.rotate(rad + Math.PI / 2);
      drawDiamond(ctx, 0, 0, Math.max(3.2, r * 0.065), Math.max(4.6, r * 0.095), '#FFFFFF', '#38BDF8', 0.9);
      ctx.restore();
    }
    for (const deg of diags) {
      const rad = (deg * Math.PI) / 180;
      drawDiamond(
        ctx,
        cx + Math.cos(rad) * bezelR,
        cy + Math.sin(rad) * bezelR,
        Math.max(2.4, r * 0.045),
        Math.max(2.4, r * 0.045),
        '#BAE6FD',
        '#FFFFFF',
        0.7,
      );
    }
  } else if (style === 'platinum_chevron') {
    for (const deg of cardinals) {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
      ctx.rotate(rad + Math.PI / 2);
      const cw = Math.max(4.5, r * 0.09);
      const ch = Math.max(3.5, r * 0.065);
      ctx.beginPath();
      ctx.moveTo(0, -ch);
      ctx.lineTo(cw, ch * 0.45);
      ctx.lineTo(cw * 0.52, ch * 0.45);
      ctx.lineTo(0, -ch * 0.25);
      ctx.lineTo(-cw * 0.52, ch * 0.45);
      ctx.lineTo(-cw, ch * 0.45);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
    for (const deg of diags) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR, Math.max(2.0, r * 0.036), 0, Math.PI * 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  } else if (style === 'donor_sanctuary') {
    const dLevel = frame.donorLevel ?? 1;
    if (dLevel <= 2) {
      // Delicate apex pearl + subtle olive pips for I & II
      ctx.beginPath();
      ctx.arc(cx, cy - bezelR, Math.max(2.6, r * (dLevel === 2 ? 0.052 : 0.044)), 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + bezelR, Math.max(2.0, r * 0.036), 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
      if (dLevel === 2) {
        ctx.beginPath();
        ctx.arc(cx - bezelR, cy, Math.max(2.0, r * 0.036), 0, Math.PI * 2);
        ctx.arc(cx + bezelR, cy, Math.max(2.0, r * 0.036), 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
      }
    } else if (dLevel <= 6) {
      for (const deg of cardinals) {
        const rad = (deg * Math.PI) / 180;
        const px = cx + Math.cos(rad) * bezelR;
        const py = cy + Math.sin(rad) * bezelR;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2.8, r * (dLevel >= 5 ? 0.062 : 0.052)), 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.strokeStyle = '#FFFDF5';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
      if (dLevel >= 4) {
        for (const deg of diags) {
          const rad = (deg * Math.PI) / 180;
          if (dLevel >= 5) {
            drawDiamond(
              ctx,
              cx + Math.cos(rad) * bezelR,
              cy + Math.sin(rad) * bezelR,
              Math.max(2.6, r * 0.048),
              Math.max(2.6, r * 0.048),
              metallicGrad,
              innerTrack,
              0.7,
            );
          } else {
            ctx.beginPath();
            ctx.arc(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR, Math.max(1.9, r * 0.034), 0, Math.PI * 2);
            ctx.fillStyle = secondary;
            ctx.fill();
          }
        }
      }
    } else {
      // VII..X: Sculpted diamond cardinal clasps, pearl/starburst diagonals
      for (const deg of cardinals) {
        const rad = ((deg - 90) * Math.PI) / 180;
        ctx.save();
        ctx.translate(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
        ctx.rotate(rad + Math.PI / 2);
        drawDiamond(
          ctx,
          0,
          0,
          Math.max(3.6, r * (dLevel >= 9 ? 0.072 : 0.062)),
          Math.max(4.8, r * (dLevel >= 9 ? 0.098 : 0.082)),
          dLevel >= 10 ? '#FFFFFF' : metallicGrad,
          dLevel >= 10 ? accent : '#FFFDF5',
          1.0,
        );
        ctx.restore();
      }
      for (const deg of diags) {
        const rad = (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(rad) * bezelR,
          cy + Math.sin(rad) * bezelR,
          Math.max(2.4, r * (dLevel >= 9 ? 0.048 : 0.04)),
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = dLevel >= 9 ? '#FFFFFF' : secondary;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  } else if (isCanvasPrestigeStyle(style)) {
    if (level <= 2) {
      ctx.beginPath();
      ctx.arc(cx, cy - bezelR, Math.max(2.0, r * 0.036), 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    } else {
      for (const deg of cardinals) {
        const rad = ((deg - 90) * Math.PI) / 180;
        ctx.save();
        ctx.translate(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
        ctx.rotate(rad + Math.PI / 2);
        drawDiamond(
          ctx,
          0,
          0,
          Math.max(3.2, r * (level >= 6 ? 0.068 : 0.056)),
          Math.max(4.4, r * (level >= 6 ? 0.095 : 0.078)),
          level >= 6 ? '#FFFFFF' : metallicGrad,
          accent,
          0.95,
        );
        ctx.restore();
      }
      if (level >= 4) {
        for (const deg of diags) {
          const rad = (deg * Math.PI) / 180;
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(rad) * bezelR,
            cy + Math.sin(rad) * bezelR,
            Math.max(2.1, r * (level >= 6 ? 0.044 : 0.036)),
            0,
            Math.PI * 2,
          );
          ctx.fillStyle = secondary;
          ctx.fill();
          ctx.strokeStyle = innerTrack;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
  } else if (style === 'celestial_crown' || style === 'sovereign_halo') {
    for (const deg of cardinals) {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR);
      ctx.rotate(rad + Math.PI / 2);
      drawDiamond(ctx, 0, 0, Math.max(3.0, r * 0.058), Math.max(4.0, r * 0.08), metallicGrad, secondary, 0.9);
      ctx.restore();
    }
  } else if (!(style === 'classic_bezel' && level === 1)) {
    for (const deg of diags) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(rad) * bezelR, cy + Math.sin(rad) * bezelR, Math.max(2.0, r * (level >= 4 ? 0.038 : 0.03)), 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
      ctx.strokeStyle = innerTrack;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  ctx.restore();
  return true;
}

/**
 * Progressive Top 100 nameplate badge rendered directly BELOW the profile photo medallion bezel
 * on exported Share Card PNGs (v0.6.7).
 *
 * Strictly zero overlap over photograph pixels: `anchorY` is always >= `cy + r`.
 */
export function drawCanvasTop100Badge(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly cx: number;
  readonly anchorY: number;
  readonly avatarRadius: number;
  readonly rankingPosition?: number | null;
  readonly fontFamily?: string;
}): boolean {
  const { ctx, cx, anchorY, avatarRadius, rankingPosition, fontFamily } = params;
  const badge = formatRankingPositionBadge(rankingPosition);
  if (!badge) return false;

  ctx.save();
  const fontSize = Math.max(13, Math.round(avatarRadius * (badge.prestigeLevel >= 5 ? 0.27 : 0.24)));
  const family = fontFamily ?? '"IBM Plex Mono", ui-monospace, monospace';
  ctx.font = `800 ${fontSize}px ${family}`;

  const textW = ctx.measureText(badge.label).width;
  const padX = Math.round(fontSize * 0.62);
  const pillH = Math.round(fontSize * 1.56);

  // Width allowance for micro-ornament integrated inside plaque
  const leftOrnW =
    badge.ornament === 'crown'
      ? Math.round(fontSize * 1.15)
      : badge.ornament === 'twin_diamonds' ||
          badge.ornament === 'diamond' ||
          badge.ornament === 'crest_gem' ||
          badge.ornament === 'chevron'
        ? Math.round(fontSize * 0.85)
        : badge.ornament === 'bar_gold'
          ? Math.round(fontSize * 0.62)
          : badge.ornament === 'pip'
            ? Math.round(fontSize * 0.6)
            : 0;
  const rightOrnW = badge.ornament === 'twin_diamonds' ? Math.round(fontSize * 0.85) : 0;

  const pillW = Math.round(padX * 2 + leftOrnW + textW + rightOrnW);
  const pillX = Math.round(cx - pillW / 2);
  // Vertically centered slightly below the bottom bezel edge so it clasps neatly onto the rim
  const pillY = Math.round(anchorY - pillH * 0.22);
  const cornerR =
    badge.tier === 'rank1' || badge.tier === 'rank2' || badge.tier === 'rank3'
      ? Math.round(pillH * 0.34)
      : badge.tier === 'rank10'
        ? Math.round(pillH * 0.28)
        : pillH / 2;

  // Ambient prestige glow strictly behind plaque (never over face)
  if (badge.glow) {
    ctx.shadowColor = badge.glow;
    ctx.shadowBlur = badge.prestigeLevel >= 5 ? 16 : 10;
    ctx.shadowOffsetY = 3;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
  }

  const grad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY + pillH);
  grad.addColorStop(0, badge.bg);
  if (badge.bgMid) grad.addColorStop(0.5, badge.bgMid);
  grad.addColorStop(1, badge.bgEnd);

  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, cornerR);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = badge.border;
  ctx.lineWidth = badge.prestigeLevel >= 5 ? 2.4 : badge.prestigeLevel >= 3 ? 1.9 : 1.5;
  ctx.stroke();

  // Subtle top specular highlight strictly inside plaque
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pillX + 1.5, pillY + 1.5, pillW - 3, pillH * 0.42, Math.max(2, cornerR - 1));
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.restore();

  const midY = pillY + pillH / 2;
  const contentStartX = pillX + padX;

  // Left micro-ornament per tier
  if (badge.ornament === 'crown') {
    const cw = fontSize * 0.92;
    const ch = fontSize * 0.62;
    const ox = contentStartX;
    ctx.beginPath();
    ctx.moveTo(ox, midY + ch * 0.45);
    ctx.lineTo(ox + cw * 0.14, midY - ch * 0.25);
    ctx.lineTo(ox + cw * 0.36, midY + ch * 0.1);
    ctx.lineTo(ox + cw * 0.5, midY - ch * 0.52);
    ctx.lineTo(ox + cw * 0.64, midY + ch * 0.1);
    ctx.lineTo(ox + cw * 0.86, midY - ch * 0.25);
    ctx.lineTo(ox + cw, midY + ch * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#09111E';
    ctx.fill();
    ctx.strokeStyle = '#FFFDF2';
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else if (badge.ornament === 'twin_diamonds') {
    drawDiamond(ctx, contentStartX + fontSize * 0.24, midY, fontSize * 0.21, fontSize * 0.21, '#0A1526', '#FFFFFF', 1.2);
    drawDiamond(
      ctx,
      pillX + pillW - padX - fontSize * 0.24,
      midY,
      fontSize * 0.21,
      fontSize * 0.21,
      '#0A1526',
      '#FFFFFF',
      1.2,
    );
  } else if (badge.ornament === 'diamond') {
    drawDiamond(ctx, contentStartX + fontSize * 0.25, midY, fontSize * 0.22, fontSize * 0.22, '#2D1407', '#FFE0C2', 1.2);
  } else if (badge.ornament === 'crest_gem') {
    drawDiamond(ctx, contentStartX + fontSize * 0.24, midY, fontSize * 0.21, fontSize * 0.21, badge.accent, undefined, 0);
  } else if (badge.ornament === 'chevron') {
    const ox = contentStartX;
    const w = fontSize * 0.56;
    const h = fontSize * 0.26;
    ctx.beginPath();
    ctx.moveTo(ox, midY + h * 0.65);
    ctx.lineTo(ox + w / 2, midY - h * 0.65);
    ctx.lineTo(ox + w, midY + h * 0.65);
    ctx.strokeStyle = badge.accent;
    ctx.lineWidth = Math.max(1.8, fontSize * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else if (badge.ornament === 'bar_gold') {
    ctx.fillStyle = badge.accent;
    ctx.beginPath();
    ctx.roundRect(contentStartX, midY - fontSize * 0.34, Math.max(3.5, fontSize * 0.22), fontSize * 0.68, 2);
    ctx.fill();
  } else if (badge.ornament === 'pip') {
    ctx.fillStyle = badge.accent;
    ctx.beginPath();
    ctx.arc(contentStartX + fontSize * 0.18, midY, Math.max(2.6, fontSize * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }

  // Sharp single-line `TOP N` label
  ctx.fillStyle = badge.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.label, contentStartX + leftOrnW, midY + 0.5);

  ctx.restore();
  return true;
}

/**
 * Draws a single fixed-proportion corner flourish mirroring `ProfileFrameCard.tsx`
 * at `(ox, oy)` scaled cleanly with `flipX` / `flipY`.
 */
function drawCardCornerFlourish(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  size: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  frame: ProfileFrameDefinition,
  metallicGrad: CanvasGradient,
) {
  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale((size / 36) * flipX, (size / 36) * flipY);

  if (style === 'diamond_crystal') {
    ctx.beginPath();
    ctx.moveTo(2, 22);
    ctx.lineTo(2, 8);
    ctx.lineTo(8, 2);
    ctx.lineTo(22, 2);
    ctx.lineTo(16, 7);
    ctx.lineTo(7, 16);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.1;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(9.5, 5);
    ctx.lineTo(14.5, 7.5);
    ctx.lineTo(9.5, 10);
    ctx.lineTo(7, 15);
    ctx.lineTo(4.5, 10);
    ctx.lineTo(-0.5, 7.5);
    ctx.lineTo(4.5, 5);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  } else if (style === 'platinum_chevron') {
    ctx.beginPath();
    ctx.moveTo(1.5, 24);
    ctx.lineTo(1.5, 6);
    ctx.lineTo(6, 1.5);
    ctx.lineTo(24, 1.5);
    ctx.lineTo(24, 5.5);
    ctx.lineTo(8.5, 5.5);
    ctx.lineTo(5.5, 8.5);
    ctx.lineTo(5.5, 24);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(7, 4.2);
    ctx.lineTo(9.4, 5.6);
    ctx.lineTo(9.4, 8.4);
    ctx.lineTo(7, 9.8);
    ctx.lineTo(4.6, 8.4);
    ctx.lineTo(4.6, 5.6);
    ctx.closePath();
    ctx.fillStyle = innerTrack;
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, 7, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
  } else if (style === 'donor_sanctuary') {
    const dLevel = frame.donorLevel ?? 1;
    // Escalating structural donor corner geometry I -> X
    if (dLevel <= 2) {
      ctx.beginPath();
      ctx.moveTo(2.5, dLevel === 2 ? 22 : 18);
      ctx.bezierCurveTo(2.5, 9, 4.5, 4.5, dLevel === 2 ? 22 : 18, 2.5);
      ctx.strokeStyle = metallicGrad;
      ctx.lineWidth = dLevel === 2 ? 2.2 : 1.9;
      ctx.lineCap = 'round';
      ctx.stroke();
      if (dLevel === 2) {
        ctx.beginPath();
        ctx.moveTo(6, 18);
        ctx.bezierCurveTo(7, 10, 10, 7, 18, 6);
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(13.5, 4.2);
      ctx.rotate(-0.24);
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.9, 1.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(4.2, 13.5);
      ctx.rotate(0.24);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.3, 2.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.restore();
      if (dLevel === 2) {
        drawDiamond(ctx, 5.5, 5.5, 3.2, 3.2, secondary, accent, 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(5.5, 5.5, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = secondary;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    } else if (dLevel <= 4) {
      ctx.beginPath();
      ctx.moveTo(1.8, 25);
      ctx.lineTo(1.8, 8);
      ctx.lineTo(8, 1.8);
      ctx.lineTo(25, 1.8);
      ctx.lineTo(22, 5.5);
      ctx.lineTo(9.5, 5.5);
      ctx.lineTo(5.5, 9.5);
      ctx.lineTo(5.5, 22);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = innerTrack;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      if (dLevel === 4) {
        drawDiamond(ctx, 6.5, 6.5, 5.2, 5.2, innerTrack, secondary, 0.9);
      }
      ctx.beginPath();
      ctx.arc(6.5, 6.5, dLevel === 4 ? 2.4 : 3.1, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    } else if (dLevel <= 7) {
      ctx.beginPath();
      ctx.moveTo(1.6, 28);
      ctx.bezierCurveTo(1.6, 12, 4.5, 4.5, 28, 1.6);
      ctx.strokeStyle = metallicGrad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 22);
      ctx.bezierCurveTo(7, 11, 11, 7, 22, 6);
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.save();
      ctx.translate(15, 4.4);
      ctx.rotate(-0.24);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 1.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(4.4, 15);
      ctx.rotate(0.24);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.6, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.restore();
      if (dLevel === 7) {
        drawDiamond(ctx, 7, 7, 6, 6, accent, '#FFFDF5', 1.0);
        ctx.beginPath();
        ctx.arc(7, 7, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFDF5';
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(6.8, 6.8, 3.9, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.strokeStyle = '#FFFDF5';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
    } else {
      // VIII..X: Grand baroque rosette / starburst corner crowns
      ctx.beginPath();
      ctx.moveTo(-3, 28);
      ctx.bezierCurveTo(-3, 4, 4, -3, 28, -3);
      ctx.strokeStyle = dLevel >= 10 ? '#FFFFFF' : primary;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, 32);
      ctx.lineTo(1, 10);
      ctx.quadraticCurveTo(1, 1, 10, 1);
      ctx.lineTo(32, 1);
      ctx.strokeStyle = metallicGrad;
      ctx.lineWidth = 4.0;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6.5, 25);
      ctx.bezierCurveTo(7, 13, 12, 8, 25, 6.5);
      ctx.strokeStyle = dLevel >= 10 ? '#FFFFFF' : secondary;
      ctx.lineWidth = 1.35;
      ctx.stroke();
      // 8-point starburst diamond
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? (dLevel >= 10 ? 10.5 : 8.2) : 3.6;
        const px = 7.2 + Math.cos(ang) * rad;
        const py = 7.2 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = dLevel >= 10 ? '#FFFFFF' : secondary;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7.2, 7.2, 2.9, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  } else if (isCanvasPrestigeStyle(style)) {
    const isSupreme = style === 'mestre_supreme_1' || (style === 'history_chronicle' && (frame.historyLevel ?? 1) === 12);
    if (level <= 2) {
      ctx.beginPath();
      ctx.moveTo(2.5, 19);
      ctx.bezierCurveTo(2.5, 8, 8, 2.5, 19, 2.5);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6.2, 6.2, 1.35, 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
    } else if (level <= 4) {
      ctx.beginPath();
      ctx.moveTo(1.8, 25);
      ctx.lineTo(1.8, 8);
      ctx.quadraticCurveTo(1.8, 1.8, 8, 1.8);
      ctx.lineTo(25, 1.8);
      ctx.strokeStyle = metallicGrad;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6.2, 18);
      ctx.quadraticCurveTo(7.5, 7.5, 18, 6.2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawDiamond(ctx, 6.5, 6.5, 4.4, 4.4, accent, secondary, 0.85);
    } else {
      ctx.beginPath();
      ctx.moveTo(1, 31);
      ctx.lineTo(1, 9.5);
      ctx.quadraticCurveTo(1, 1, 9.5, 1);
      ctx.lineTo(31, 1);
      ctx.strokeStyle = metallicGrad;
      ctx.lineWidth = isSupreme ? 3.8 : 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 24);
      ctx.bezierCurveTo(6.5, 12, 12, 6.5, 24, 6);
      ctx.strokeStyle = isSupreme ? '#FFFFFF' : secondary;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      drawDiamond(ctx, 7.2, 7.2, 5.8, 5.8, isSupreme ? '#FFFFFF' : accent, secondary, 0.95);
      ctx.beginPath();
      ctx.arc(7.2, 7.2, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }
  } else if (style === 'celestial_crown' || style === 'sovereign_halo') {
    ctx.beginPath();
    ctx.moveTo(2, 26);
    ctx.lineTo(2, 9);
    ctx.quadraticCurveTo(2, 2, 9, 2);
    ctx.lineTo(26, 2);
    ctx.strokeStyle = metallicGrad;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5.5, 20);
    ctx.bezierCurveTo(6, 12, 9, 9, 14, 8);
    ctx.bezierCurveTo(10, 6, 12, 4.5, 20, 5.5);
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    drawDiamond(ctx, 6.5, 6.5, 5, 5, metallicGrad, secondary, 0.9);
    ctx.beginPath();
    ctx.arc(6.5, 6.5, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
  } else if (style === 'imperial_laurel' || style === 'ranking_laurel') {
    ctx.beginPath();
    ctx.moveTo(2.5, 23);
    ctx.lineTo(2.5, 9);
    ctx.quadraticCurveTo(2.5, 2.5, 9, 2.5);
    ctx.lineTo(23, 2.5);
    ctx.strokeStyle = metallicGrad;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.save();
    ctx.translate(14.5, 3.8);
    ctx.rotate(-0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(3.8, 14.5);
    ctx.rotate(0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.restore();

    if (level >= 4) {
      ctx.beginPath();
      ctx.arc(6.2, 6.2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = secondary;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  } else if (style === 'filigree_arch' || style === 'community_sigil' || style === 'subscriber_velvet') {
    ctx.beginPath();
    ctx.moveTo(2.5, 21);
    ctx.lineTo(2.5, 10);
    ctx.quadraticCurveTo(2.5, 2.5, 10, 2.5);
    ctx.lineTo(21, 2.5);
    ctx.strokeStyle = metallicGrad;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(6, 14);
    ctx.quadraticCurveTo(7.5, 7.5, 14, 6);
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(5.8, 5.8, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = secondary;
    ctx.fill();
  } else if (style === 'notched_crest' || style === 'achievement_seal') {
    ctx.beginPath();
    ctx.moveTo(2, 18);
    ctx.lineTo(2, 6.5);
    ctx.lineTo(6.5, 2);
    ctx.lineTo(18, 2);
    ctx.strokeStyle = metallicGrad;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawDiamond(ctx, 5.5, 5.5, 3.5, 3.5, secondary, innerTrack, 0.6);
  } else if (level === 1 && style === 'classic_bezel') {
    ctx.beginPath();
    ctx.moveTo(2.5, 11);
    ctx.lineTo(2.5, 6);
    ctx.quadraticCurveTo(2.5, 2.5, 6, 2.5);
    ctx.lineTo(11, 2.5);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(2.5, 14);
    ctx.lineTo(2.5, 6.5);
    ctx.quadraticCurveTo(2.5, 2.5, 6.5, 2.5);
    ctx.lineTo(14, 2.5);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5.5, 5.5, level >= 3 ? 1.8 : 1.35, 0, Math.PI * 2);
    ctx.fillStyle = secondary;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Full-Card Ornamental Frame Border for Exported Share Card PNGs (v0.6.6).
 *
 * Rendered strictly as the FINAL outer layer (Layer 5) of the share card composition
 * across all 58 frames, rarities, and formats (`1:1`, `9:16`, `4:5`), mirroring
 * `ProfileFrameCard.tsx` visually with zero clipping, leaks, or photo interference.
 */
export function drawCanvasCardOrnamentalFrame(params: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly margin?: number;
  readonly radius?: number;
  readonly frameId?: string | null;
  readonly rankingPosition?: number | null;
  readonly showRankingBadge?: boolean;
  readonly showDonorHallmark?: boolean;
  readonly fontFamily?: string;
}): boolean {
  const {
    ctx,
    width,
    height,
    margin = 38,
    radius = 30,
    frameId,
    rankingPosition,
    showRankingBadge = false,
    showDonorHallmark = true,
    fontFamily,
  } = params;
  const frame = getProfileFrameById(frameId);
  if (!frame) return false;

  const { primary, secondary, accent, innerTrack } = frame.palette;
  const style = frame.ornamentStyle;
  const level = frame.ornamentLevel;
  const isDonor = style === 'donor_sanctuary';

  const fx = margin;
  const fy = margin;
  const fw = width - margin * 2;
  const fh = height - margin * 2;
  const rimW = level >= 6 ? 8.5 : level >= 4 ? 7.0 : level >= 2 ? 5.6 : 4.2;

  ctx.save();

  const metallicGrad = createMaterialGradient(ctx, frame, fx, fy, fx + fw, fy + fh);

  // 1. Subtle outer dashed meridian halo for high-tier cards (level >= 5)
  if (level >= 5) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx - 12, fy - 12, fw + 24, fh + 24, radius + 10);
    ctx.strokeStyle = style === 'diamond_crystal' ? 'rgba(186,230,253,0.58)' : primary;
    ctx.globalAlpha = level >= 6 ? 0.56 : 0.4;
    ctx.lineWidth = 2.0;
    ctx.setLineDash(level >= 6 ? [12, 6, 3, 6] : [9, 8]);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Dark outer recessed groove behind the metallic rim
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, radius);
  ctx.strokeStyle = innerTrack;
  ctx.lineWidth = rimW + 6.0;
  ctx.stroke();

  // 3. Main sculpted metallic beveled card border
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, radius);
  ctx.strokeStyle = metallicGrad;
  ctx.lineWidth = rimW;
  ctx.stroke();

  // 4. Inner recessed gutter + engraved hairline fillet
  const innerInset = rimW * 0.5 + 6.5;
  ctx.beginPath();
  ctx.roundRect(
    fx + innerInset,
    fy + innerInset,
    fw - innerInset * 2,
    fh - innerInset * 2,
    Math.max(12, radius - innerInset),
  );
  ctx.strokeStyle = secondary;
  ctx.globalAlpha = level >= 4 ? 0.65 : 0.42;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 5. Fixed-proportion sculpted corner flourishes (mirrored from ProfileFrameCard)
  const cornerSize = level >= 6 ? 78 : level >= 4 ? 68 : 58;
  const cOff = 7;
  drawCardCornerFlourish(ctx, fx - cOff, fy - cOff, cornerSize, 1, 1, frame, metallicGrad);
  drawCardCornerFlourish(ctx, fx + fw + cOff, fy - cOff, cornerSize, -1, 1, frame, metallicGrad);
  drawCardCornerFlourish(ctx, fx - cOff, fy + fh + cOff, cornerSize, 1, -1, frame, metallicGrad);
  drawCardCornerFlourish(ctx, fx + fw + cOff, fy + fh + cOff, cornerSize, -1, -1, frame, metallicGrad);

  // 6. Left & right midpoint diamond clasps for level >= 3
  if (level >= 3) {
    const claspColor = style === 'diamond_crystal' ? '#E0F2FE' : secondary;
    const claspStroke = style === 'platinum_chevron' ? '#334155' : innerTrack;
    drawDiamond(ctx, fx, fy + fh / 2, 10, 12, claspColor, claspStroke, 2.0);
    drawDiamond(ctx, fx + fw, fy + fh / 2, 10, 12, claspColor, claspStroke, 2.0);
  }

  // 7. Centered top apex crest anchored neatly on the top rim (inside canvas bounds!)
  const cx = width / 2;
  const crestScale =
    style === 'celestial_crown' ||
    style === 'donor_sanctuary' ||
    style === 'diamond_crystal' ||
    style === 'mestre_supreme_1' ||
    style === 'mestre_grand_2' ||
    style === 'lider_sovereign' ||
    (isCanvasPrestigeStyle(style) && level >= 5)
      ? 1.75
      : 1.5;
  ctx.save();
  ctx.translate(cx, fy + 2);
  ctx.scale(crestScale, crestScale);

  if (isCanvasPrestigeStyle(style)) {
    if (
      style === 'mestre_supreme_1' ||
      (style === 'history_chronicle' && (frame.historyLevel ?? 1) === 12) ||
      (style === 'activity_constancy' && (frame.activityLevel ?? 1) === 7)
    ) {
      // Supreme 7-point heirloom crown + wings + rays + center gem
      ctx.beginPath();
      ctx.arc(0, 4, 30, Math.PI, 0, false);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      for (const [x1, y1, x2, y2] of [
        [0, -10, 0, -21],
        [-9, -8, -15, -17],
        [9, -8, 15, -17],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-36, 4);
      ctx.bezierCurveTo(-26, -10, -14, -10, -6, -1);
      ctx.bezierCurveTo(-16, 4, -26, 6, -36, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(36, 4);
      ctx.bezierCurveTo(26, -10, 14, -10, 6, -1);
      ctx.bezierCurveTo(16, 4, 26, 6, 36, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-26, 5);
      ctx.lineTo(-21, -7);
      ctx.lineTo(-13, -1);
      ctx.lineTo(-7, -11);
      ctx.lineTo(-3, -3);
      ctx.lineTo(0, -16);
      ctx.lineTo(3, -3);
      ctx.lineTo(7, -11);
      ctx.lineTo(13, -1);
      ctx.lineTo(21, -7);
      ctx.lineTo(26, 5);
      ctx.quadraticCurveTo(0, 1, -26, 5);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      drawDiamond(ctx, 0, -18, 4.8, 6.2, '#FFFFFF', accent, 0.85);
      drawDiamond(ctx, 0, -2.5, 3.2, 4.4, accent, '#FFFFFF', 0.75);
    } else if (
      style === 'lider_sovereign' ||
      style === 'celestial_crown' ||
      style === 'mestre_grand_2' ||
      style === 'subscriber_imperial'
    ) {
      // Sovereign / Imperial Winged Crown + Sapphire/Gold Keystone
      ctx.beginPath();
      ctx.moveTo(-34, 4);
      ctx.bezierCurveTo(-24, -8, -14, -8, -5, 0);
      ctx.bezierCurveTo(-14, 3.5, -24, 5, -34, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(34, 4);
      ctx.bezierCurveTo(24, -8, 14, -8, 5, 0);
      ctx.bezierCurveTo(14, 3.5, 24, 5, 34, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-22, 5);
      ctx.lineTo(-16, -8);
      ctx.lineTo(-8, -1);
      ctx.lineTo(0, -13);
      ctx.lineTo(8, -1);
      ctx.lineTo(16, -8);
      ctx.lineTo(22, 5);
      ctx.quadraticCurveTo(0, 1, -22, 5);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFF8D8';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      drawDiamond(ctx, 0, -14.5, 3.8, 5.2, accent, '#FFFFFF', 0.8);
      drawDiamond(ctx, 0, -2, 2.8, 3.8, accent, '#FFFFFF', 0.7);
    } else if (style === 'community_alpha_relic' || style === 'community_beta_seal') {
      const symbol = style === 'community_alpha_relic' ? 'α' : 'β';
      ctx.beginPath();
      ctx.moveTo(-28, 4);
      ctx.bezierCurveTo(-20, -6, -12, -7, -6, 0);
      ctx.bezierCurveTo(-12, 3, -20, 4.5, -28, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(28, 4);
      ctx.bezierCurveTo(20, -6, 12, -7, 6, 0);
      ctx.bezierCurveTo(12, 3, 20, 4.5, 28, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-12, -11);
      ctx.lineTo(12, -11);
      ctx.lineTo(13, 0);
      ctx.quadraticCurveTo(11, 8, 0, 11);
      ctx.quadraticCurveTo(-11, 8, -13, 0);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = innerTrack;
      ctx.font = '800 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, 0, 0);
    } else if (style === 'subscriber_editorial') {
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(10, -10);
      ctx.lineTo(10, 4);
      ctx.lineTo(0, 10);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFF8DE';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      drawDiamond(ctx, 0, -2, 3.6, 4.8, innerTrack, '#FFF8DE', 0.8);
    } else if (level >= 5) {
      // Activity V-VI / History VII-XI winged seal crest
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.bezierCurveTo(-18, -6, -10, -7, -5, 0);
      ctx.bezierCurveTo(-11, 3, -18, 4, -26, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(26, 4);
      ctx.bezierCurveTo(18, -6, 10, -7, 5, 0);
      ctx.bezierCurveTo(11, 3, 18, 4, 26, 4);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -1, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      drawDiamond(ctx, 0, -1, 3.6, 4.8, accent, '#FFFDF5', 0.75);
    } else if (level >= 3) {
      drawDiamond(ctx, 0, -1, 8.2, 8.2, metallicGrad, secondary, 1.0);
      ctx.beginPath();
      ctx.arc(0, -1, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  } else if (
    style === 'celestial_crown' ||
    (level >= 6 && style !== 'donor_sanctuary' && style !== 'diamond_crystal')
  ) {
    ctx.beginPath();
    ctx.moveTo(-26, 5);
    ctx.lineTo(-19, -9);
    ctx.lineTo(-10, -2);
    ctx.lineTo(0, -14);
    ctx.lineTo(10, -2);
    ctx.lineTo(19, -9);
    ctx.lineTo(26, 5);
    ctx.quadraticCurveTo(0, 1, -26, 5);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = innerTrack;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawDiamond(ctx, 0, -15, 3.8, 5, '#FFFDF5', secondary, 0.8);
    ctx.beginPath();
    ctx.arc(-19, -9.5, 1.8, 0, Math.PI * 2);
    ctx.arc(19, -9.5, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = secondary;
    ctx.fill();
  } else if (style === 'donor_sanctuary') {
    const dLevel = frame.donorLevel ?? 1;
    if (dLevel <= 2) {
      // Delicate sanctuary pearl / diamond knot + olive leaves
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.bezierCurveTo(-12, -3, -6, -3, -2, 0);
      ctx.bezierCurveTo(-7, 3, -13, 3, -18, 2);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, 2);
      ctx.bezierCurveTo(12, -3, 6, -3, 2, 0);
      ctx.bezierCurveTo(7, 3, 13, 3, 18, 2);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      if (dLevel === 2) {
        drawDiamond(ctx, 0, -2, 7.5, 8.2, metallicGrad, secondary, 1.1);
        ctx.beginPath();
        ctx.arc(0, -2, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = secondary;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, -1, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = secondary;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
    } else if (dLevel <= 6) {
      if (dLevel >= 5) {
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        const rays =
          dLevel === 6
            ? [
                [0, -7, 0, -17],
                [-7, -5, -13, -13],
                [7, -5, 13, -13],
                [-13, -1, -21, -6],
                [13, -1, 21, -6],
              ]
            : [
                [0, -7, 0, -15],
                [-7, -5, -12, -12],
                [7, -5, 12, -12],
              ];
        for (const [x1, y1, x2, y2] of rays) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      if (dLevel >= 4) {
        ctx.beginPath();
        ctx.moveTo(-28, 3);
        ctx.bezierCurveTo(-20, -4, -12, -5, -7, -1);
        ctx.bezierCurveTo(-12, 3, -20, 4, -28, 3);
        ctx.closePath();
        ctx.fillStyle = metallicGrad;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(28, 3);
        ctx.bezierCurveTo(20, -4, 12, -5, 7, -1);
        ctx.bezierCurveTo(12, 3, 20, 4, 28, 3);
        ctx.closePath();
        ctx.fillStyle = metallicGrad;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.bezierCurveTo(0, 7, -10.5, 0.8, -10.5, -5.2);
      ctx.bezierCurveTo(-10.5, -9, -7.2, -11.5, -4.1, -11.5);
      ctx.bezierCurveTo(-2.1, -11.5, -0.8, -10.4, 0, -9);
      ctx.bezierCurveTo(0.8, -10.4, 2.1, -11.5, 4.1, -11.5);
      ctx.bezierCurveTo(7.2, -11.5, 10.5, -9, 10.5, -5.2);
      ctx.bezierCurveTo(10.5, 0.8, 0, 7, 0, 7);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawDiamond(ctx, 0, -3.2, 2.6, 3.6, accent, '#FFFDF5', 0.7);
    } else {
      // VII..X: Cathedral, Aureole, Imperial & Legado TEVOK Masterpiece Crest
      ctx.beginPath();
      ctx.arc(0, 4, dLevel >= 10 ? 32 : 24, Math.PI, 0, false);
      ctx.strokeStyle = dLevel >= 9 ? '#FFFFFF' : secondary;
      ctx.lineWidth = dLevel >= 9 ? 1.4 : 1.1;
      ctx.stroke();

      if (dLevel >= 9) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        for (const [x1, y1, x2, y2] of [
          [0, -10, 0, -21],
          [-9, -8, -15, -17],
          [9, -8, 15, -17],
          [-17, -4, -25, -11],
          [17, -4, 25, -11],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      if (dLevel >= 8) {
        ctx.beginPath();
        ctx.moveTo(-36, 4);
        ctx.bezierCurveTo(-26, -10, -14, -10, -6, -1);
        ctx.bezierCurveTo(-16, 4, -26, 6, -36, 4);
        ctx.closePath();
        ctx.fillStyle = metallicGrad;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(36, 4);
        ctx.bezierCurveTo(26, -10, 14, -10, 6, -1);
        ctx.bezierCurveTo(16, 4, 26, 6, 36, 4);
        ctx.closePath();
        ctx.fillStyle = metallicGrad;
        ctx.fill();
      }

      // 7-point heirloom crown for X, 5-point royal crown for VII..IX
      ctx.beginPath();
      if (dLevel === 10) {
        ctx.moveTo(-26, 5);
        ctx.lineTo(-21, -7);
        ctx.lineTo(-13, -1);
        ctx.lineTo(-7, -11);
        ctx.lineTo(-3, -3);
        ctx.lineTo(0, -16);
        ctx.lineTo(3, -3);
        ctx.lineTo(7, -11);
        ctx.lineTo(13, -1);
        ctx.lineTo(21, -7);
        ctx.lineTo(26, 5);
      } else {
        ctx.moveTo(-24, 5);
        ctx.lineTo(-17, -8);
        ctx.lineTo(-8, -1);
        ctx.lineTo(0, -13);
        ctx.lineTo(8, -1);
        ctx.lineTo(17, -8);
        ctx.lineTo(24, 5);
      }
      ctx.quadraticCurveTo(0, 1, dLevel === 10 ? -26 : -24, 5);
      ctx.closePath();
      ctx.fillStyle = metallicGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      drawDiamond(
        ctx,
        0,
        dLevel === 10 ? -18 : -14,
        dLevel === 10 ? 5.2 : 3.8,
        dLevel === 10 ? 6.5 : 5,
        '#FFFFFF',
        dLevel === 10 ? primary : accent,
        0.85,
      );
      drawDiamond(ctx, 0, -2.2, 3.2, 4.4, accent, '#FFFFFF', 0.75);
    }
  } else if (style === 'diamond_crystal') {
    ctx.beginPath();
    ctx.moveTo(-24, 4);
    ctx.lineTo(-14, -7);
    ctx.lineTo(0, -16);
    ctx.lineTo(14, -7);
    ctx.lineTo(24, 4);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fillStyle = '#E0F2FE';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(0, 2);
    ctx.lineTo(14, -7);
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 2);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  } else if (style === 'platinum_chevron') {
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.lineTo(-14, -6);
    ctx.lineTo(0, -11);
    ctx.lineTo(14, -6);
    ctx.lineTo(26, 4);
    ctx.lineTo(14, 1);
    ctx.lineTo(0, -4.5);
    ctx.lineTo(-14, 1);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    drawDiamond(ctx, 0, -2, 6, 6, innerTrack, '#F1F5F9', 0.9);
  } else if (style === 'sovereign_halo') {
    ctx.beginPath();
    ctx.moveTo(-22, 5);
    ctx.bezierCurveTo(-15, -4, -7, -6, 0, -12);
    ctx.bezierCurveTo(7, -6, 15, -4, 22, 5);
    ctx.quadraticCurveTo(0, 1, -22, 5);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = innerTrack;
    ctx.lineWidth = 1.0;
    ctx.stroke();
    drawDiamond(ctx, 0, -6.5, 4.5, 6.2, '#FFFDF5', secondary, 0.9);
  } else if (style === 'community_sigil') {
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(11, -10);
    ctx.lineTo(11, -1);
    ctx.quadraticCurveTo(11, 6, 0, 10);
    ctx.quadraticCurveTo(-11, 6, -11, -1);
    ctx.closePath();
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    drawDiamond(ctx, 0, -1, 3.6, 4.8, innerTrack, undefined, 0);
  } else if (style === 'achievement_seal') {
    ctx.beginPath();
    ctx.arc(0, -1, 9, 0, Math.PI * 2);
    ctx.fillStyle = metallicGrad;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    drawDiamond(ctx, 0, -1, 4.5, 4.5, innerTrack, undefined, 0);
  } else if (level >= 3) {
    drawDiamond(ctx, 0, -1, 9.5, 9.5, metallicGrad, secondary, 1.1);
    ctx.beginPath();
    ctx.arc(0, -1, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = secondary;
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.lineTo(10, -3);
    ctx.lineTo(6, 4);
    ctx.lineTo(-6, 4);
    ctx.closePath();
    ctx.fillStyle = level >= 2 ? metallicGrad : primary;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();

  // 8. Bottom rim hallmark (`DOADOR DO TEVOK`, `LÍDER I`, `MESTRE I`, `10 ANOS TEVOK`, etc.) and/or ranking badge pill
  const rankingBadge = showRankingBadge ? formatRankingPositionBadge(rankingPosition) : null;
  const showHallmarkPill = (isDonor && showDonorHallmark) || (!isDonor && Boolean(frame.hallmarkLabel));
  if (showHallmarkPill || rankingBadge) {
    const pills: Array<{ label: string; w: number; fill: string; stroke: string; textColor: string; diamond?: boolean }> = [];
    ctx.font = `700 17px ${fontFamily ?? '"IBM Plex Mono", sans-serif'}`;
    if (showHallmarkPill) {
      const label = (frame.hallmarkLabel ?? 'DOADOR DO TEVOK').toUpperCase();
      const w = ctx.measureText(label).width + 44;
      const isSupreme =
        (isDonor && (frame.donorLevel ?? 1) >= 9) ||
        style === 'mestre_supreme_1' ||
        (style === 'history_chronicle' && (frame.historyLevel ?? 1) === 12) ||
        (style === 'activity_constancy' && (frame.activityLevel ?? 1) === 7);
      pills.push({
        label,
        w,
        fill: innerTrack,
        stroke: isSupreme ? '#FFFFFF' : secondary,
        textColor: isSupreme ? '#FFFFFF' : secondary,
        diamond: true,
      });
    }
    if (rankingBadge) {
      const w = Math.max(66, ctx.measureText(rankingBadge.label).width + 32);
      pills.push({
        label: rankingBadge.label,
        w,
        fill: rankingBadge.bgMid ?? rankingBadge.bg,
        stroke: rankingBadge.border,
        textColor: rankingBadge.text,
      });
    }
    const gap = 12;
    const totalW = pills.reduce((sum, p) => sum + p.w, 0) + gap * (pills.length - 1);
    const pillH = 30;
    const pillY = fy + fh - pillH * 0.5;
    let curX = cx - totalW / 2;

    for (const p of pills) {
      ctx.beginPath();
      ctx.roundRect(curX, pillY, p.w, pillH, pillH / 2);
      ctx.fillStyle = p.fill;
      ctx.fill();
      ctx.strokeStyle = p.stroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = p.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (p.diamond) {
        drawDiamond(ctx, curX + 16, pillY + pillH / 2, 4, 4, '#E6B964');
        ctx.fillText(p.label, curX + p.w / 2 + 6, pillY + pillH / 2 + 0.5);
      } else {
        ctx.fillText(p.label, curX + p.w / 2, pillY + pillH / 2 + 0.5);
      }
      curX += p.w + gap;
    }
  }

  ctx.restore();
  return true;
}

