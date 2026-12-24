import {
  DotShape,
  EyeStyle,
  FrameMode,
  QRMatrixData,
  StampState,
} from './types';
import { loadImageCached, renderArtworkCanvas } from './artworks';

export interface StampGeometry {
  width: number;
  height: number;
  bodyX: number;
  bodyY: number;
  bodyW: number;
  bodyH: number;
  qrX: number;
  qrY: number;
  qrSize: number;
  pad: number;
}

export function getStampGeometry(frame: FrameMode, scale = 1): StampGeometry {
  if (frame === 'bare') {
    const s = 1200 * scale;
    const q = 1040 * scale;
    return {
      width: s,
      height: s,
      bodyX: 0,
      bodyY: 0,
      bodyW: s,
      bodyH: s,
      qrX: (s - q) / 2,
      qrY: (s - q) / 2,
      qrSize: q,
      pad: 80 * scale,
    };
  }
  const width = 1200 * scale;
  const height = 1480 * scale;
  const margin = frame === 'stamp' ? 56 * scale : 42 * scale;
  const bodyX = margin;
  const bodyY = margin;
  const bodyW = width - margin * 2;
  const bodyH = height - margin * 2;
  const qrSize = Math.round(bodyW * 0.84);
  const qrX = Math.round(bodyX + (bodyW - qrSize) / 2);
  const qrY = Math.round(bodyY + (frame === 'polaroid' ? 88 : 112) * scale);
  return {
    width,
    height,
    bodyX,
    bodyY,
    bodyW,
    bodyH,
    qrX,
    qrY,
    qrSize,
    pad: 40 * scale,
  };
}

export function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function traceStampPerforation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  toothRadius: number
) {
  // Trace outer box with semicircular notches along all 4 sides
  ctx.beginPath();
  const countX = Math.max(8, Math.round(w / (toothRadius * 3.1)));
  const countY = Math.max(10, Math.round(h / (toothRadius * 3.1)));
  const stepX = w / countX;
  const stepY = h / countY;
  const r = Math.min(toothRadius, stepX * 0.34, stepY * 0.34);

  // Top edge (left to right)
  ctx.moveTo(x, y);
  for (let i = 0; i < countX; i++) {
    const cx = x + (i + 0.5) * stepX;
    ctx.lineTo(cx - r, y);
    ctx.arc(cx, y, r, Math.PI, 0, true);
  }
  ctx.lineTo(x + w, y);

  // Right edge (top to bottom)
  for (let i = 0; i < countY; i++) {
    const cy = y + (i + 0.5) * stepY;
    ctx.lineTo(x + w, cy - r);
    ctx.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true);
  }
  ctx.lineTo(x + w, y + h);

  // Bottom edge (right to left)
  for (let i = countX - 1; i >= 0; i--) {
    const cx = x + (i + 0.5) * stepX;
    ctx.lineTo(cx + r, y + h);
    ctx.arc(cx, y + h, r, 0, Math.PI, true);
  }
  ctx.lineTo(x, y + h);

  // Left edge (bottom to top)
  for (let i = countY - 1; i >= 0; i--) {
    const cy = y + (i + 0.5) * stepY;
    ctx.lineTo(x, cy + r);
    ctx.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true);
  }
  ctx.closePath();
}

function traceTicketShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  notchY: number,
  notchR: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, notchY - notchR);
  ctx.arc(x + w, notchY, notchR, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, notchY + notchR);
  ctx.arc(x, notchY, notchR, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function traceArchShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bottomR: number
) {
  const archR = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + archR);
  ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - bottomR);
  ctx.quadraticCurveTo(x + w, y + h, x + w - bottomR, y + h);
  ctx.lineTo(x + bottomR, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bottomR);
  ctx.closePath();
}

function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  texture: StampState['stamp']['paperTexture'],
  w: number,
  h: number
) {
  if (texture === 'clean') return;
  if (texture === 'grain') {
    ctx.fillStyle = 'rgba(23,20,31,0.032)';
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const sz = 1 + rand() * 2.8;
      ctx.fillRect(px, py, sz, sz);
    }
  } else if (texture === 'linen') {
    ctx.strokeStyle = 'rgba(23,20,31,0.035)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < h; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 0; x < w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  } else if (texture === 'kraft') {
    ctx.fillStyle = 'rgba(138, 92, 42, 0.14)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(92, 54, 18, 0.08)';
    let seed = 99;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1600; i++) {
      ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 14, 1.4);
    }
  }
}

export function drawDotShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  shape: DotShape
) {
  const r = size / 2;
  ctx.beginPath();
  switch (shape) {
    case 'circle':
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;
    case 'rounded':
      traceRoundedRect(ctx, cx - r, cy - r, size, size, size * 0.28);
      break;
    case 'square':
      ctx.rect(cx - r, cy - r, size, size);
      break;
    case 'pixel':
      ctx.rect(cx - r * 1.06, cy - r * 1.06, size * 1.06, size * 1.06);
      break;
    case 'diamond':
      ctx.moveTo(cx, cy - r * 1.15);
      ctx.lineTo(cx + r * 1.15, cy);
      ctx.lineTo(cx, cy + r * 1.15);
      ctx.lineTo(cx - r * 1.15, cy);
      ctx.closePath();
      break;
    case 'sparkle': {
      const k = r * 1.25;
      ctx.moveTo(cx, cy - k);
      ctx.quadraticCurveTo(cx, cy, cx + k, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + k);
      ctx.quadraticCurveTo(cx, cy, cx - k, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - k);
      ctx.closePath();
      break;
    }
    case 'heart': {
      const hs = r * 1.05;
      ctx.moveTo(cx, cy + hs * 0.85);
      ctx.bezierCurveTo(cx - hs * 1.45, cy + hs * 0.1, cx - hs * 1.15, cy - hs * 1.15, cx, cy - hs * 0.35);
      ctx.bezierCurveTo(cx + hs * 1.15, cy - hs * 1.15, cx + hs * 1.45, cy + hs * 0.1, cx, cy + hs * 0.85);
      ctx.closePath();
      break;
    }
  }
  ctx.fill();
}

function drawFinderEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  style: EyeStyle,
  fg: string | CanvasGradient,
  bg: string
) {
  const outer = cell * 7;
  const innerCut = cell * 5;
  const center = cell * 3;

  const traceEyeBox = (bx: number, by: number, bs: number, factor: number) => {
    switch (style) {
      case 'square':
        ctx.beginPath();
        ctx.rect(bx, by, bs, bs);
        ctx.closePath();
        break;
      case 'circle':
        ctx.beginPath();
        ctx.arc(bx + bs / 2, by + bs / 2, bs / 2, 0, Math.PI * 2);
        ctx.closePath();
        break;
      case 'leaf': {
        const rad = bs * 0.42 * factor;
        ctx.beginPath();
        ctx.moveTo(bx + rad, by);
        ctx.lineTo(bx + bs, by);
        ctx.lineTo(bx + bs, by + bs - rad);
        ctx.quadraticCurveTo(bx + bs, by + bs, bx + bs - rad, by + bs);
        ctx.lineTo(bx, by + bs);
        ctx.lineTo(bx, by + rad);
        ctx.quadraticCurveTo(bx, by, bx + rad, by);
        ctx.closePath();
        break;
      }
      case 'ticket': {
        const rad = bs * 0.2;
        ctx.beginPath();
        ctx.moveTo(bx + rad, by);
        ctx.lineTo(bx + bs - rad, by);
        ctx.quadraticCurveTo(bx + bs - rad * 0.3, by + rad * 0.3, bx + bs, by + rad);
        ctx.lineTo(bx + bs, by + bs - rad);
        ctx.quadraticCurveTo(bx + bs - rad * 0.3, by + bs - rad * 0.3, bx + bs - rad, by + bs);
        ctx.lineTo(bx + rad, by + bs);
        ctx.quadraticCurveTo(bx + rad * 0.3, by + bs - rad * 0.3, bx, by + bs - rad);
        ctx.lineTo(bx, by + rad);
        ctx.quadraticCurveTo(bx + rad * 0.3, by + rad * 0.3, bx + rad, by);
        ctx.closePath();
        break;
      }
      case 'rounded':
      default:
        traceRoundedRect(ctx, bx, by, bs, bs, bs * 0.24);
        break;
    }
  };

  // White backing cushion slightly wider for crisp contrast
  ctx.fillStyle = bg;
  traceEyeBox(x - cell * 0.45, y - cell * 0.45, outer + cell * 0.9, 1);
  ctx.fill();

  // Outer ring
  ctx.fillStyle = fg;
  traceEyeBox(x, y, outer, 1);
  ctx.fill();

  // Inner cutout
  ctx.fillStyle = bg;
  traceEyeBox(x + cell, y + cell, innerCut, 0.85);
  ctx.fill();

  // Center pupil
  ctx.fillStyle = fg;
  traceEyeBox(x + cell * 2, y + cell * 2, center, 0.85);
  ctx.fill();
}

function drawPostmark(
  ctx: CanvasRenderingContext2D,
  geo: StampGeometry,
  pm: StampState['stamp']['postmark'],
  scale: number
) {
  if (!pm.enabled) return;
  ctx.save();
  let cx = geo.bodyX + geo.bodyW * 0.8;
  let cy = geo.bodyY + geo.bodyH * 0.14;
  if (pm.position === 'top-left') {
    cx = geo.bodyX + geo.bodyW * 0.2;
    cy = geo.bodyY + geo.bodyH * 0.14;
  } else if (pm.position === 'bottom-right') {
    cx = geo.bodyX + geo.bodyW * 0.78;
    cy = geo.bodyY + geo.bodyH * 0.86;
  }

  ctx.translate(cx, cy);
  ctx.rotate((pm.angle * Math.PI) / 180);
  ctx.globalAlpha = pm.opacity;
  ctx.strokeStyle = pm.color;
  ctx.fillStyle = pm.color;

  const r = 104 * scale;
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();

  // Inner horizontal date bands
  ctx.beginPath();
  ctx.moveTo(-r * 0.82, -r * 0.26);
  ctx.lineTo(r * 0.82, -r * 0.26);
  ctx.moveTo(-r * 0.82, r * 0.26);
  ctx.lineTo(r * 0.82, r * 0.26);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${21 * scale}px "Space Mono", monospace`;
  ctx.fillText((pm.city || 'AIR MAIL').slice(0, 12).toUpperCase(), 0, -r * 0.48);
  ctx.font = `700 ${17 * scale}px "Space Mono", monospace`;
  ctx.fillText((pm.date || '2026').slice(0, 12).toUpperCase(), 0, 0);
  ctx.font = `700 ${14 * scale}px "Space Mono", monospace`;
  ctx.fillText('★ STAMPED ★', 0, r * 0.5);

  // Wavy cancellation lines
  const dir = pm.position === 'top-left' ? -1 : 1;
  ctx.lineWidth = 3.6 * scale;
  for (let i = -2; i <= 2; i++) {
    const oy = i * 24 * scale;
    ctx.beginPath();
    for (let t = 0; t <= 12; t++) {
      const px = dir * (r * 0.92 + t * 18 * scale);
      const py = oy + Math.sin(t * 0.95) * 7 * scale;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export async function renderStampToCanvas(
  canvas: HTMLCanvasElement,
  state: StampState,
  matrix: QRMatrixData,
  scale = 1
): Promise<HTMLCanvasElement> {
  const { frame } = state.stamp;
  const geo = getStampGeometry(frame, scale);

  canvas.width = Math.round(geo.width);
  canvas.height = Math.round(geo.height);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // If bare code with solid paper background (when transparentBg is off)
  if (frame === 'bare') {
    if (!state.stamp.transparentBg) {
      ctx.fillStyle = state.stamp.paperColor;
      traceRoundedRect(ctx, 0, 0, canvas.width, canvas.height, 44 * scale);
      ctx.fill();
    }
  } else {
    // Draw frame shape & paper fill
    ctx.save();
    if (frame === 'stamp') {
      traceStampPerforation(
        ctx,
        geo.bodyX,
        geo.bodyY,
        geo.bodyW,
        geo.bodyH,
        state.stamp.perforation * 1.45 * scale
      );
    } else if (frame === 'ticket') {
      traceTicketShape(
        ctx,
        geo.bodyX,
        geo.bodyY,
        geo.bodyW,
        geo.bodyH,
        34 * scale,
        geo.qrY + geo.qrSize + 44 * scale,
        32 * scale
      );
    } else if (frame === 'arch') {
      traceArchShape(ctx, geo.bodyX, geo.bodyY, geo.bodyW, geo.bodyH, 40 * scale);
    } else if (frame === 'sticker') {
      traceRoundedRect(ctx, geo.bodyX, geo.bodyY, geo.bodyW, geo.bodyH, 86 * scale);
    } else {
      // Polaroid
      traceRoundedRect(ctx, geo.bodyX, geo.bodyY, geo.bodyW, geo.bodyH, 24 * scale);
    }

    ctx.fillStyle = state.stamp.paperColor;
    ctx.fill();

    // Subtle texture clipped inside the frame
    ctx.save();
    ctx.clip();
    drawPaperTexture(ctx, state.stamp.paperTexture, canvas.width, canvas.height);
    ctx.restore();

    // Crisp outer stroke for sticker/ticket/arch/polaroid
    if (frame === 'sticker') {
      ctx.strokeStyle = '#17141f';
      ctx.lineWidth = 7 * scale;
      ctx.stroke();
    } else if (frame !== 'stamp') {
      ctx.strokeStyle = 'rgba(23,20,31,0.12)';
      ctx.lineWidth = 3 * scale;
      ctx.stroke();
    }
    ctx.restore();

    // Inner decorative border
    if (state.stamp.borderStyle !== 'none') {
      const inset = 34 * scale;
      const bx = geo.bodyX + inset;
      const by = geo.bodyY + inset;
      const bw = geo.bodyW - inset * 2;
      const bh = geo.bodyH - inset * 2;
      ctx.save();
      ctx.strokeStyle = state.stamp.borderColor;
      ctx.lineWidth = 4.2 * scale;
      if (state.stamp.borderStyle === 'dashed') {
        ctx.setLineDash([18 * scale, 12 * scale]);
      }

      if (frame === 'arch') {
        traceArchShape(ctx, bx, by, bw, bh, 26 * scale);
      } else if (frame === 'sticker') {
        traceRoundedRect(ctx, bx, by, bw, bh, 60 * scale);
      } else {
        traceRoundedRect(ctx, bx, by, bw, bh, 18 * scale);
      }
      ctx.stroke();

      if (state.stamp.borderStyle === 'double') {
        ctx.lineWidth = 2.4 * scale;
        const inset2 = 46 * scale;
        traceRoundedRect(
          ctx,
          geo.bodyX + inset2,
          geo.bodyY + inset2,
          geo.bodyW - inset2 * 2,
          geo.bodyH - inset2 * 2,
          12 * scale
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Optional top label (e.g. AIR MAIL / GUEST ACCESS)
  if (frame !== 'bare' && state.stamp.topLabel.trim()) {
    ctx.save();
    ctx.fillStyle = state.stamp.borderColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${26 * scale}px "Space Mono", monospace`;
    ctx.fillText(
      state.stamp.topLabel.trim().toUpperCase(),
      geo.bodyX + geo.bodyW / 2,
      geo.bodyY + (frame === 'arch' ? 76 : 74) * scale
    );
    ctx.restore();
  }

  // Render artwork into offscreen canvas sized to qrSize
  const artPx = Math.max(256, Math.round(geo.qrSize));
  const artCanvas = await renderArtworkCanvas(state.art, artPx);
  const artCtx = artCanvas.getContext('2d', { willReadFrequently: true })!;
  const artData = artCtx.getImageData(0, 0, artPx, artPx).data;

  // Clip artwork area with rounded corners
  const qrRadius = frame === 'bare' ? 28 * scale : 24 * scale;
  ctx.save();
  traceRoundedRect(ctx, geo.qrX, geo.qrY, geo.qrSize, geo.qrSize, qrRadius);
  ctx.clip();
  ctx.drawImage(artCanvas, geo.qrX, geo.qrY, geo.qrSize, geo.qrSize);

  // Module grid sizing with quiet zone
  const qz = state.dots.quietZone;
  const totalUnits = matrix.size + qz * 2;
  const cell = geo.qrSize / totalUnits;
  const ox = geo.qrX + qz * cell;
  const oy = geo.qrY + qz * cell;

  // Prepare ink fill (solid or gradient)
  let inkFill: string | CanvasGradient = state.dots.inkColor;
  if (state.dots.inkGradient) {
    const g = ctx.createLinearGradient(
      geo.qrX,
      geo.qrY,
      geo.qrX + geo.qrSize,
      geo.qrY + geo.qrSize
    );
    g.addColorStop(0, state.dots.inkColor);
    g.addColorStop(1, state.dots.inkColor2);
    inkFill = g;
  }

  const eyeFill: string | CanvasGradient = state.dots.customEyeColor
    ? state.dots.eyeColor
    : inkFill;

  const isInSpotlight = (r: number, c: number) => {
    if (!state.dots.spotlight) return false;
    const nx = (c + 0.5) / matrix.size;
    const ny = (r + 0.5) / matrix.size;
    const dx = Math.abs(nx - 0.5) / (state.dots.spotlightWidth / 2);
    const dy = Math.abs(ny - 0.5) / (state.dots.spotlightHeight / 2);
    return dx * dx + dy * dy <= 1;
  };

  const sampleArtBrightness = (r: number, c: number): number => {
    const u = Math.min(artPx - 1, Math.max(0, Math.round(((c + 0.5 + qz) / totalUnits) * artPx)));
    const v = Math.min(artPx - 1, Math.max(0, Math.round(((r + 0.5 + qz) / totalUnits) * artPx)));
    const idx = (v * artPx + u) * 4;
    return (0.299 * artData[idx] + 0.587 * artData[idx + 1] + 0.114 * artData[idx + 2]) / 255;
  };

  const isInBadgeCutout = (r: number, c: number): boolean => {
    if (state.badge.mode === 'none') return false;
    const half = (state.badge.size * totalUnits) / 2 + 0.65;
    const mid = matrix.size / 2;
    return Math.abs(r + 0.5 - mid) <= half && Math.abs(c + 0.5 - mid) <= half;
  };

  // Helper to check if a module sits inside any alignment pattern (drawn crisply like mini finder eyes)
  const isAlignCell = (r: number, c: number) => matrix.isAlignment[r][c];

  // Draw light contrast backing dots/halos for non-finder modules
  const safety = state.dots.scanSafety;
  if (safety > 0.02 && state.dots.haloStyle !== 'none') {
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.isFinder[r][c] || isAlignCell(r, c) || isInBadgeCutout(r, c)) continue;
        const dark = matrix.modules[r][c];
        const lum = sampleArtBrightness(r, c);
        const cx = ox + (c + 0.5) * cell;
        const cy = oy + (r + 0.5) * cell;

        // Crisp white dot behind light modules so dark artwork (e.g. ocean) stays high-contrast
        if (!dark) {
          const boost = lum < 0.5 ? 0.32 * (1 - lum / 0.5) : 0;
          const alpha = Math.min(0.98, safety * (1.2 + (1 - lum) * 0.65) + boost);
          if (alpha > 0.08) {
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
            const haloSize =
              state.dots.haloStyle === 'tight'
                ? cell * (0.58 + safety * 0.28)
                : cell * (0.68 + safety * 0.34);
            if (state.dots.haloStyle === 'box') {
              ctx.fillRect(cx - haloSize / 2, cy - haloSize / 2, haloSize, haloSize);
            } else {
              ctx.beginPath();
              ctx.arc(cx, cy, haloSize / 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }
  }

  // Draw data modules
  ctx.fillStyle = inkFill;
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.isFinder[r][c] || isAlignCell(r, c) || isInBadgeCutout(r, c)) continue;
      if (!matrix.modules[r][c]) continue;
      const inSpot = isInSpotlight(r, c);
      const szFactor = inSpot
        ? Math.min(state.dots.dotSize, state.dots.spotlightDotSize)
        : state.dots.dotSize;

      const cx = ox + (c + 0.5) * cell;
      const cy = oy + (r + 0.5) * cell;
      drawDotShape(ctx, cx, cy, cell * szFactor, state.dots.shape);
    }
  }

  // Draw crisp alignment mini-eyes (5x5 patterns) with white cushions so cameras lock on instantly
  for (let r = 2; r < matrix.size - 2; r++) {
    for (let c = 2; c < matrix.size - 2; c++) {
      if (!matrix.isAlignment[r][c] || matrix.isFinder[r][c]) continue;
      // Detect center of 5x5 alignment pattern
      if (
        matrix.isAlignment[r - 2][c] &&
        matrix.isAlignment[r + 2][c] &&
        matrix.isAlignment[r][c - 2] &&
        matrix.isAlignment[r][c + 2] &&
        matrix.isAlignment[r - 2][c - 2] &&
        matrix.isAlignment[r + 2][c + 2]
      ) {
        const ax = ox + (c - 2) * cell;
        const ay = oy + (r - 2) * cell;
        const rad = state.dots.eyeStyle === 'square' ? 0 : state.dots.eyeStyle === 'circle' ? cell * 2.5 : cell * 0.9;
        // White cushion
        ctx.fillStyle = '#ffffff';
        traceRoundedRect(ctx, ax - cell * 0.35, ay - cell * 0.35, cell * 5.7, cell * 5.7, rad + cell * 0.35);
        ctx.fill();
        // Outer dark ring
        ctx.fillStyle = eyeFill;
        traceRoundedRect(ctx, ax, ay, cell * 5, cell * 5, rad);
        ctx.fill();
        // Inner white cutout
        ctx.fillStyle = '#ffffff';
        traceRoundedRect(ctx, ax + cell, ay + cell, cell * 3, cell * 3, rad * 0.65);
        ctx.fill();
        // Center dot
        ctx.fillStyle = eyeFill;
        traceRoundedRect(ctx, ax + cell * 2, ay + cell * 2, cell, cell, rad * 0.3);
        ctx.fill();
      }
    }
  }

  // Draw the 3 crisp finder eyes
  const eyeBg = '#ffffff';
  drawFinderEye(ctx, ox, oy, cell, state.dots.eyeStyle, eyeFill, eyeBg);
  drawFinderEye(ctx, ox + (matrix.size - 7) * cell, oy, cell, state.dots.eyeStyle, eyeFill, eyeBg);
  drawFinderEye(ctx, ox, oy + (matrix.size - 7) * cell, cell, state.dots.eyeStyle, eyeFill, eyeBg);

  // Center badge / emoji / monogram / logo
  if (state.badge.mode !== 'none') {
    const bSize = geo.qrSize * state.badge.size;
    const bx = geo.qrX + (geo.qrSize - bSize) / 2;
    const by = geo.qrY + (geo.qrSize - bSize) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(23,20,31,0.18)';
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetY = 4 * scale;
    if (state.badge.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(bx + bSize / 2, by + bSize / 2, bSize / 2, 0, Math.PI * 2);
    } else if (state.badge.shape === 'stamp') {
      traceStampPerforation(ctx, bx, by, bSize, bSize, 5 * scale);
    } else {
      traceRoundedRect(ctx, bx, by, bSize, bSize, bSize * 0.24);
    }
    ctx.fillStyle = state.badge.bg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4 * scale;
    ctx.strokeStyle = '#17141f';
    ctx.stroke();

    if (state.badge.mode === 'emoji') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${bSize * 0.54}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(state.badge.emoji || '💌', bx + bSize / 2, by + bSize / 2 + bSize * 0.04);
    } else if (state.badge.mode === 'text') {
      ctx.fillStyle = state.badge.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${bSize * 0.36}px "${state.stamp.captionFont}", sans-serif`;
      ctx.fillText((state.badge.text || 'HI').slice(0, 3), bx + bSize / 2, by + bSize / 2 + 2 * scale);
    } else if (state.badge.mode === 'logo' && state.badge.logoUrl) {
      try {
        const logo = await loadImageCached(state.badge.logoUrl);
        ctx.save();
        const pad = bSize * 0.16;
        if (state.badge.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(bx + bSize / 2, by + bSize / 2, bSize / 2 - pad * 0.6, 0, Math.PI * 2);
          ctx.clip();
        }
        const sc = Math.min((bSize - pad * 2) / logo.naturalWidth, (bSize - pad * 2) / logo.naturalHeight);
        const lw = logo.naturalWidth * sc;
        const lh = logo.naturalHeight * sc;
        ctx.drawImage(logo, bx + (bSize - lw) / 2, by + (bSize - lh) / 2, lw, lh);
        ctx.restore();
      } catch {
        // skip if broken
      }
    }
    ctx.restore();
  }

  ctx.restore(); // End QR artwork clip

  // Ticket dashed tear divider line
  if (frame === 'ticket') {
    const tearY = geo.qrY + geo.qrSize + 44 * scale;
    ctx.save();
    ctx.strokeStyle = 'rgba(23,20,31,0.35)';
    ctx.lineWidth = 4 * scale;
    ctx.setLineDash([14 * scale, 12 * scale]);
    ctx.beginPath();
    ctx.moveTo(geo.bodyX + 42 * scale, tearY);
    ctx.lineTo(geo.bodyX + geo.bodyW - 42 * scale, tearY);
    ctx.stroke();
    ctx.restore();
  }

  // Footer caption & price tag
  if (frame !== 'bare') {
    const footerCenterY =
      frame === 'ticket'
        ? geo.qrY + geo.qrSize + 150 * scale
        : geo.qrY + geo.qrSize + (geo.bodyY + geo.bodyH - (geo.qrY + geo.qrSize)) * 0.46;

    const captionFont = state.stamp.captionFont;
    const capWeight = captionFont === 'Bagel Fat One' ? '400' : '800';
    const capSize = captionFont === 'Space Mono' ? 40 * scale : 48 * scale;

    if (state.stamp.caption.trim()) {
      ctx.save();
      ctx.fillStyle = state.stamp.borderColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `${capWeight} ${capSize}px "${captionFont}", sans-serif`;
      const maxCapW = state.stamp.priceTag.trim() ? geo.qrSize * 0.68 : geo.qrSize;
      ctx.fillText(state.stamp.caption.trim(), geo.qrX + 8 * scale, footerCenterY, maxCapW);
      ctx.restore();
    }

    if (state.stamp.priceTag.trim()) {
      ctx.save();
      ctx.fillStyle = state.stamp.borderColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = `400 ${96 * scale}px "Bagel Fat One", sans-serif`;
      ctx.fillText(
        state.stamp.priceTag.trim().slice(0, 6),
        geo.qrX + geo.qrSize - 6 * scale,
        footerCenterY + 2 * scale,
        geo.qrSize * 0.34
      );
      ctx.restore();
    }

    // Postmark overlay
    drawPostmark(ctx, geo, state.stamp.postmark, scale);
  }

  return canvas;
}
