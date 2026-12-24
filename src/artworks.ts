import { ArtSettings } from './types';
import { hexToRgb } from './qrEngine';

const imageCache = new Map<string, HTMLImageElement>();

export function loadImageCached(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(url, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function drawSunset(ctx: CanvasRenderingContext2D, s: number) {
  // Sky gradient band
  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.63);
  sky.addColorStop(0, '#ff86c8');
  sky.addColorStop(0.55, '#ffb08e');
  sky.addColorStop(1, '#ffe478');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s * 0.64);

  // Fluffy retro cloud
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(s * 0.78, s * 0.2, s * 0.055, 0, Math.PI * 2);
  ctx.arc(s * 0.84, s * 0.19, s * 0.045, 0, Math.PI * 2);
  ctx.arc(s * 0.73, s * 0.21, s * 0.036, 0, Math.PI * 2);
  ctx.fill();

  // Sun with horizontal stripes
  ctx.save();
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.52, s * 0.3, 0, Math.PI * 2);
  ctx.clip();
  const sunGrad = ctx.createLinearGradient(0, s * 0.22, 0, s * 0.76);
  sunGrad.addColorStop(0, '#ff5f3d');
  sunGrad.addColorStop(0.55, '#ff8b2e');
  sunGrad.addColorStop(1, '#ffd942');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#ffe478';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(0, s * (0.43 + i * 0.036), s, s * (0.008 + i * 0.0025));
  }
  ctx.restore();

  // Ocean
  const sea = ctx.createLinearGradient(0, s * 0.62, 0, s);
  sea.addColorStop(0, '#1842e6');
  sea.addColorStop(1, '#0e28a8');
  ctx.fillStyle = sea;
  ctx.fillRect(0, s * 0.62, s, s * 0.38);

  // Sun reflection bars
  for (let i = 0; i < 7; i++) {
    const w = s * (0.42 - i * 0.048);
    ctx.fillStyle = i % 2 === 0 ? '#ff6f3c' : '#ffc94d';
    ctx.fillRect(s * 0.5 - w / 2, s * (0.655 + i * 0.042), w, s * 0.018);
  }
}

function drawDaisy(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#75b8ff';
  ctx.fillRect(0, 0, s, s);

  // Subtle sky radial glow
  const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.05, s * 0.5, s * 0.5, s * 0.65);
  g.addColorStop(0, '#bfe0ff');
  g.addColorStop(1, '#4c94f6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Corner mini sparkles
  const drawMini = (x: number, y: number, r: number, col: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.quadraticCurveTo(0, 0, Math.cos(a) * r, Math.sin(a) * r);
      const a2 = a + Math.PI / 2;
      ctx.quadraticCurveTo(0, 0, Math.cos(a2) * r, Math.sin(a2) * r);
    }
    ctx.fill();
    ctx.restore();
  };
  drawMini(s * 0.16, s * 0.25, s * 0.05, '#ffe45c');
  drawMini(s * 0.85, s * 0.72, s * 0.06, '#ffe45c');
  drawMini(s * 0.22, s * 0.78, s * 0.04, '#fff8ea');

  // Stem & leaf
  ctx.strokeStyle = '#1f9d55';
  ctx.lineWidth = s * 0.06;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.5, s * 0.6);
  ctx.quadraticCurveTo(s * 0.48, s * 0.82, s * 0.54, s * 1.05);
  ctx.stroke();

  ctx.fillStyle = '#25b864';
  ctx.beginPath();
  ctx.ellipse(s * 0.66, s * 0.84, s * 0.15, s * 0.075, -0.45, 0, Math.PI * 2);
  ctx.fill();

  // Petals
  ctx.save();
  ctx.translate(s * 0.5, s * 0.48);
  const petals = 10;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.fillStyle = '#fffdf9';
    ctx.strokeStyle = 'rgba(23,20,31,0.12)';
    ctx.lineWidth = s * 0.008;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.23, s * 0.092, s * 0.175, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Center
  ctx.fillStyle = '#ffbe2e';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.155, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff981a';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.115, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd942';
  ctx.beginPath();
  ctx.arc(-s * 0.03, -s * 0.03, s * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCherries(ctx: CanvasRenderingContext2D, s: number) {
  // Gingham cream & blush background
  ctx.fillStyle = '#fff4f8';
  ctx.fillRect(0, 0, s, s);
  const cell = s / 10;
  ctx.fillStyle = 'rgba(255, 130, 178, 0.24)';
  for (let r = 0; r < 10; r++) {
    if (r % 2 === 0) ctx.fillRect(0, r * cell, s, cell);
  }
  for (let c = 0; c < 10; c++) {
    if (c % 2 === 0) ctx.fillRect(c * cell, 0, cell, s);
  }

  // Stems
  ctx.strokeStyle = '#1d7a47';
  ctx.lineWidth = s * 0.032;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.34, s * 0.56);
  ctx.quadraticCurveTo(s * 0.38, s * 0.24, s * 0.55, s * 0.17);
  ctx.quadraticCurveTo(s * 0.62, s * 0.36, s * 0.66, s * 0.6);
  ctx.stroke();

  // Leaf
  ctx.fillStyle = '#26a95b';
  ctx.beginPath();
  ctx.ellipse(s * 0.67, s * 0.22, s * 0.16, s * 0.075, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#166a38';
  ctx.lineWidth = s * 0.014;
  ctx.beginPath();
  ctx.moveTo(s * 0.53, s * 0.26);
  ctx.lineTo(s * 0.78, s * 0.19);
  ctx.stroke();

  const drawBerry = (cx: number, cy: number, rad: number) => {
    const grad = ctx.createRadialGradient(
      cx - rad * 0.32,
      cy - rad * 0.32,
      rad * 0.08,
      cx,
      cy,
      rad
    );
    grad.addColorStop(0, '#ff4d6d');
    grad.addColorStop(0.55, '#d6133a');
    grad.addColorStop(1, '#8c0a26');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    // Gloss
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.35, cy - rad * 0.3, rad * 0.18, rad * 0.1, -0.7, 0, Math.PI * 2);
    ctx.fill();
  };

  drawBerry(s * 0.34, s * 0.64, s * 0.2);
  drawBerry(s * 0.66, s * 0.68, s * 0.2);
}

function drawWave(ctx: CanvasRenderingContext2D, s: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, '#fef3c7');
  bg.addColorStop(1, '#bae6fd');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  // Rising coral disc
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(s * 0.72, s * 0.28, s * 0.16, 0, Math.PI * 2);
  ctx.fill();

  const layers = [
    { y: 0.42, amp: 0.08, color: '#38bdf8' },
    { y: 0.56, amp: 0.09, color: '#0284c7' },
    { y: 0.7, amp: 0.085, color: '#1d4ed8' },
    { y: 0.84, amp: 0.075, color: '#1e3a8a' },
  ];

  layers.forEach((l, idx) => {
    ctx.beginPath();
    ctx.moveTo(0, s);
    for (let x = 0; x <= s; x += s / 36) {
      const t = (x / s) * Math.PI * 2 + idx * 1.1;
      const y = s * l.y + Math.sin(t) * s * l.amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(s, s);
    ctx.closePath();
    ctx.fillStyle = l.color;
    ctx.fill();

    // Cream foam edge
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = s * 0.015;
    ctx.beginPath();
    for (let x = 0; x <= s; x += s / 36) {
      const t = (x / s) * Math.PI * 2 + idx * 1.1;
      const y = s * l.y + Math.sin(t) * s * l.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

function drawDisco(ctx: CanvasRenderingContext2D, s: number) {
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#ff80df');
  g.addColorStop(0.5, '#9d8dff');
  g.addColorStop(1, '#5de6ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Soft aurora blobs
  const blobs = [
    { x: 0.25, y: 0.25, r: 0.35, c: 'rgba(255, 228, 92, 0.55)' },
    { x: 0.8, y: 0.78, r: 0.4, c: 'rgba(255, 95, 162, 0.65)' },
    { x: 0.75, y: 0.2, r: 0.3, c: 'rgba(110, 255, 210, 0.45)' },
  ];
  for (const b of blobs) {
    const rg = ctx.createRadialGradient(b.x * s, b.y * s, 0, b.x * s, b.y * s, b.r * s);
    rg.addColorStop(0, b.c);
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, s, s);
  }

  // Shiny stars
  const stars = [
    [0.24, 0.32, 0.08],
    [0.74, 0.28, 0.1],
    [0.52, 0.58, 0.12],
    [0.26, 0.76, 0.06],
    [0.8, 0.72, 0.07],
  ];
  for (const [x, y, r] of stars) {
    ctx.save();
    ctx.translate(x * s, y * s);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -r * s);
    ctx.quadraticCurveTo(0, 0, r * s, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * s);
    ctx.quadraticCurveTo(0, 0, -r * s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * s);
    ctx.fill();
    ctx.restore();
  }
}

function drawMatcha(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#d9f2b4';
  ctx.fillRect(0, 0, s, s);

  const g = ctx.createRadialGradient(s * 0.5, s * 0.45, s * 0.05, s * 0.5, s * 0.5, s * 0.72);
  g.addColorStop(0, '#ecfccb');
  g.addColorStop(1, '#84cc6b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Botanical leaves
  const leaves: [number, number, number, number, string][] = [
    [0.25, 0.35, 0.24, -0.5, '#3f8f4e'],
    [0.76, 0.3, 0.22, 0.6, '#2f7a3f'],
    [0.28, 0.78, 0.22, -2.3, '#5ea85a'],
    [0.74, 0.74, 0.26, 2.2, '#3a8648'],
    [0.5, 0.5, 0.2, 0.2, '#a3e688'],
  ];
  for (const [x, y, sz, rot, col] of leaves) {
    ctx.save();
    ctx.translate(x * s, y * s);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, sz * s, sz * 0.52 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = s * 0.012;
    ctx.beginPath();
    ctx.moveTo(-sz * 0.85 * s, 0);
    ctx.lineTo(sz * 0.85 * s, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCitrus(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#fff5d6';
  ctx.fillRect(0, 0, s, s);

  const drawSlice = (cx: number, cy: number, r: number, outer: string, inner: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    const segs = 8;
    for (let i = 0; i < segs; i++) {
      const a0 = (i * Math.PI * 2) / segs + 0.09;
      const a1 = ((i + 1) * Math.PI * 2) / segs - 0.09;
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 0.8, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  drawSlice(s * 0.25, s * 0.28, s * 0.26, '#fb923c', '#ffad42');
  drawSlice(s * 0.78, s * 0.68, s * 0.29, '#fb7185', '#ff99aa');
  drawSlice(s * 0.28, s * 0.82, s * 0.2, '#facc15', '#fde047');
  drawSlice(s * 0.78, s * 0.16, s * 0.16, '#4ade80', '#86efac');
}

function drawNoir(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#f3f2f6';
  ctx.fillRect(0, 0, s, s);
  const grad = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.05, s * 0.5, s * 0.5, s * 0.72);
  grad.addColorStop(0, '#d6d4e0');
  grad.addColorStop(1, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Subtle architectural stripes
  ctx.fillStyle = 'rgba(23,20,31,0.08)';
  for (let i = -s; i < s * 2; i += s * 0.09) {
    ctx.save();
    ctx.translate(i, 0);
    ctx.rotate(Math.PI / 6);
    ctx.fillRect(0, -s, s * 0.032, s * 3);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(23,20,31,0.16)';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

function drawGradient(ctx: CanvasRenderingContext2D, s: number, art: ArtSettings) {
  const [c1, c2, c3] = art.gradientColors;
  if (art.gradientRadial) {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.04, s * 0.5, s * 0.5, s * 0.72);
    g.addColorStop(0, c1);
    g.addColorStop(0.55, c2);
    g.addColorStop(1, c3);
    ctx.fillStyle = g;
  } else {
    const rad = (art.gradientAngle * Math.PI) / 180;
    const dx = Math.cos(rad) * s * 0.5;
    const dy = Math.sin(rad) * s * 0.5;
    const g = ctx.createLinearGradient(
      s * 0.5 - dx,
      s * 0.5 - dy,
      s * 0.5 + dx,
      s * 0.5 + dy
    );
    g.addColorStop(0, c1);
    g.addColorStop(0.5, c2);
    g.addColorStop(1, c3);
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, s, s);
}

export async function renderArtworkCanvas(
  art: ArtSettings,
  size: number
): Promise<HTMLCanvasElement> {
  const raw = document.createElement('canvas');
  raw.width = size;
  raw.height = size;
  const rctx = raw.getContext('2d')!;

  rctx.fillStyle = '#ffffff';
  rctx.fillRect(0, 0, size, size);

  rctx.save();
  // Apply pan + zoom around center
  const panOffsetX = art.panX * size * 0.35;
  const panOffsetY = art.panY * size * 0.35;
  rctx.translate(size / 2 + panOffsetX, size / 2 + panOffsetY);
  rctx.scale(art.zoom, art.zoom);
  rctx.translate(-size / 2, -size / 2);

  if (art.preset === 'custom' && art.customImageUrl) {
    try {
      const img = await loadImageCached(art.customImageUrl);
      const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      rctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    } catch {
      drawSunset(rctx, size);
    }
  } else {
    switch (art.preset) {
      case 'daisy':
        drawDaisy(rctx, size);
        break;
      case 'cherries':
        drawCherries(rctx, size);
        break;
      case 'wave':
        drawWave(rctx, size);
        break;
      case 'disco':
        drawDisco(rctx, size);
        break;
      case 'matcha':
        drawMatcha(rctx, size);
        break;
      case 'citrus':
        drawCitrus(rctx, size);
        break;
      case 'noir':
        drawNoir(rctx, size);
        break;
      case 'gradient':
        drawGradient(rctx, size, art);
        break;
      case 'sunset':
      default:
        drawSunset(rctx, size);
        break;
    }
  }
  rctx.restore();

  // Apply brightness/contrast/saturation + preset filter
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const octx = out.getContext('2d')!;

  let extraFilter = '';
  if (art.filter === 'vintage') extraFilter = ' sepia(0.32)';
  else if (art.filter === 'bw') extraFilter = ' grayscale(1)';
  else if (art.filter === 'pop') extraFilter = ' contrast(1.22) saturate(1.45)';

  octx.filter = `brightness(${art.brightness}) contrast(${art.contrast}) saturate(${art.saturation})${extraFilter}`;
  octx.drawImage(raw, 0, 0);
  octx.filter = 'none';

  // Duotone pixel mapping
  if (art.filter === 'duotone') {
    const imgData = octx.getImageData(0, 0, size, size);
    const d = imgData.data;
    const [ar, ag, ab] = hexToRgb(art.duotoneA);
    const [br, bg, bb] = hexToRgb(art.duotoneB);
    for (let i = 0; i < d.length; i += 4) {
      const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      d[i] = ar + (br - ar) * lum;
      d[i + 1] = ag + (bg - ag) * lum;
      d[i + 2] = ab + (bb - ab) * lum;
    }
    octx.putImageData(imgData, 0, 0);
  }

  return out;
}
