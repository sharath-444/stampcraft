import { DotShape, EyeStyle, QRMatrixData, StampState } from './types';
import { getStampGeometry } from './renderer';
import { renderArtworkCanvas } from './artworks';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStampPerfSvgPath(x: number, y: number, w: number, h: number, toothR: number): string {
  const countX = Math.max(8, Math.round(w / (toothR * 3.1)));
  const countY = Math.max(10, Math.round(h / (toothR * 3.1)));
  const stepX = w / countX;
  const stepY = h / countY;
  const r = Math.min(toothR, stepX * 0.34, stepY * 0.34);

  const d: string[] = [`M ${x} ${y}`];
  for (let i = 0; i < countX; i++) {
    const cx = x + (i + 0.5) * stepX;
    d.push(`L ${cx - r} ${y} A ${r} ${r} 0 0 0 ${cx + r} ${y}`);
  }
  d.push(`L ${x + w} ${y}`);
  for (let i = 0; i < countY; i++) {
    const cy = y + (i + 0.5) * stepY;
    d.push(`L ${x + w} ${cy - r} A ${r} ${r} 0 0 0 ${x + w} ${cy + r}`);
  }
  d.push(`L ${x + w} ${y + h}`);
  for (let i = countX - 1; i >= 0; i--) {
    const cx = x + (i + 0.5) * stepX;
    d.push(`L ${cx + r} ${y + h} A ${r} ${r} 0 0 0 ${cx - r} ${y + h}`);
  }
  d.push(`L ${x} ${y + h}`);
  for (let i = countY - 1; i >= 0; i--) {
    const cy = y + (i + 0.5) * stepY;
    d.push(`L ${x} ${cy + r} A ${r} ${r} 0 0 0 ${x} ${cy - r}`);
  }
  d.push('Z');
  return d.join(' ');
}

function buildDotSvg(cx: number, cy: number, size: number, shape: DotShape, fill: string): string {
  const r = size / 2;
  switch (shape) {
    case 'circle':
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"/>`;
    case 'rounded':
      return `<rect x="${(cx - r).toFixed(1)}" y="${(cy - r).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${(size * 0.28).toFixed(1)}" fill="${fill}"/>`;
    case 'square':
      return `<rect x="${(cx - r).toFixed(1)}" y="${(cy - r).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" fill="${fill}"/>`;
    case 'pixel': {
      const s = size * 1.06;
      return `<rect x="${(cx - s / 2).toFixed(1)}" y="${(cy - s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${fill}"/>`;
    }
    case 'diamond': {
      const k = r * 1.15;
      return `<polygon points="${cx},${cy - k} ${cx + k},${cy} ${cx},${cy + k} ${cx - k},${cy}" fill="${fill}"/>`;
    }
    case 'sparkle': {
      const k = r * 1.25;
      return `<path d="M ${cx} ${cy - k} Q ${cx} ${cy} ${cx + k} ${cy} Q ${cx} ${cy} ${cx} ${cy + k} Q ${cx} ${cy} ${cx - k} ${cy} Q ${cx} ${cy} ${cx} ${cy - k} Z" fill="${fill}"/>`;
    }
    case 'heart': {
      const hs = r * 1.05;
      return `<path d="M ${cx} ${cy + hs * 0.85} C ${cx - hs * 1.45} ${cy + hs * 0.1} ${cx - hs * 1.15} ${cy - hs * 1.15} ${cx} ${cy - hs * 0.35} C ${cx + hs * 1.15} ${cy - hs * 1.15} ${cx + hs * 1.45} ${cy + hs * 0.1} ${cx} ${cy + hs * 0.85} Z" fill="${fill}"/>`;
    }
  }
}

function buildEyeSvg(x: number, y: number, cell: number, style: EyeStyle, fg: string, bg: string): string {
  const outer = cell * 7;
  const inner = cell * 5;
  const center = cell * 3;
  const rx = (s: number) =>
    style === 'circle' ? s / 2 : style === 'square' ? 0 : style === 'leaf' ? s * 0.32 : s * 0.24;

  return [
    `<rect x="${x - cell * 0.4}" y="${y - cell * 0.4}" width="${outer + cell * 0.8}" height="${outer + cell * 0.8}" rx="${rx(outer + cell * 0.8)}" fill="${bg}"/>`,
    `<rect x="${x}" y="${y}" width="${outer}" height="${outer}" rx="${rx(outer)}" fill="${fg}"/>`,
    `<rect x="${x + cell}" y="${y + cell}" width="${inner}" height="${inner}" rx="${rx(inner)}" fill="${bg}"/>`,
    `<rect x="${x + cell * 2}" y="${y + cell * 2}" width="${center}" height="${center}" rx="${rx(center)}" fill="${fg}"/>`,
  ].join('');
}

export async function exportStampToSvg(
  state: StampState,
  matrix: QRMatrixData
): Promise<string> {
  const geo = getStampGeometry(state.stamp.frame, 1);
  const artPx = 720;
  const artCanvas = await renderArtworkCanvas(state.art, artPx);
  const artUrl = artCanvas.toDataURL('image/png');
  const artCtx = artCanvas.getContext('2d', { willReadFrequently: true })!;
  const artData = artCtx.getImageData(0, 0, artPx, artPx).data;

  const qz = state.dots.quietZone;
  const totalUnits = matrix.size + qz * 2;
  const cell = geo.qrSize / totalUnits;
  const ox = geo.qrX + qz * cell;
  const oy = geo.qrY + qz * cell;

  const inkRef = state.dots.inkGradient ? 'url(#inkGrad)' : state.dots.inkColor;
  const eyeRef = state.dots.customEyeColor ? state.dots.eyeColor : inkRef;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${geo.width} ${geo.height}" width="${geo.width}" height="${geo.height}">`
  );

  // Defs
  parts.push('<defs>');
  parts.push(
    `<clipPath id="qrClip"><rect x="${geo.qrX}" y="${geo.qrY}" width="${geo.qrSize}" height="${geo.qrSize}" rx="24"/></clipPath>`
  );
  if (state.dots.inkGradient) {
    parts.push(
      `<linearGradient id="inkGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${state.dots.inkColor}"/><stop offset="100%" stop-color="${state.dots.inkColor2}"/></linearGradient>`
    );
  }
  parts.push('</defs>');

  // Frame
  const { frame } = state.stamp;
  if (frame === 'bare') {
    if (!state.stamp.transparentBg) {
      parts.push(`<rect width="${geo.width}" height="${geo.height}" rx="44" fill="${state.stamp.paperColor}"/>`);
    }
  } else {
    if (frame === 'stamp') {
      const p = buildStampPerfSvgPath(
        geo.bodyX,
        geo.bodyY,
        geo.bodyW,
        geo.bodyH,
        state.stamp.perforation * 1.45
      );
      parts.push(`<path d="${p}" fill="${state.stamp.paperColor}"/>`);
    } else if (frame === 'arch') {
      const r = geo.bodyW / 2;
      const d = `M ${geo.bodyX} ${geo.bodyY + r} A ${r} ${r} 0 0 1 ${geo.bodyX + geo.bodyW} ${geo.bodyY + r} L ${geo.bodyX + geo.bodyW} ${geo.bodyY + geo.bodyH - 40} Q ${geo.bodyX + geo.bodyW} ${geo.bodyY + geo.bodyH} ${geo.bodyX + geo.bodyW - 40} ${geo.bodyY + geo.bodyH} L ${geo.bodyX + 40} ${geo.bodyY + geo.bodyH} Q ${geo.bodyX} ${geo.bodyY + geo.bodyH} ${geo.bodyX} ${geo.bodyY + geo.bodyH - 40} Z`;
      parts.push(`<path d="${d}" fill="${state.stamp.paperColor}"/>`);
    } else if (frame === 'sticker') {
      parts.push(
        `<rect x="${geo.bodyX}" y="${geo.bodyY}" width="${geo.bodyW}" height="${geo.bodyH}" rx="86" fill="${state.stamp.paperColor}" stroke="#17141f" stroke-width="7"/>`
      );
    } else {
      parts.push(
        `<rect x="${geo.bodyX}" y="${geo.bodyY}" width="${geo.bodyW}" height="${geo.bodyH}" rx="28" fill="${state.stamp.paperColor}" stroke="rgba(23,20,31,0.14)" stroke-width="3"/>`
      );
    }

    if (state.stamp.borderStyle !== 'none') {
      const dash = state.stamp.borderStyle === 'dashed' ? ' stroke-dasharray="18 12"' : '';
      parts.push(
        `<rect x="${geo.bodyX + 34}" y="${geo.bodyY + 34}" width="${geo.bodyW - 68}" height="${geo.bodyH - 68}" rx="18" fill="none" stroke="${state.stamp.borderColor}" stroke-width="4.2"${dash}/>`
      );
      if (state.stamp.borderStyle === 'double') {
        parts.push(
          `<rect x="${geo.bodyX + 46}" y="${geo.bodyY + 46}" width="${geo.bodyW - 92}" height="${geo.bodyH - 92}" rx="12" fill="none" stroke="${state.stamp.borderColor}" stroke-width="2.4"/>`
        );
      }
    }
  }

  // Clipped QR group
  parts.push('<g clip-path="url(#qrClip)">');
  parts.push(`<image href="${artUrl}" x="${geo.qrX}" y="${geo.qrY}" width="${geo.qrSize}" height="${geo.qrSize}" preserveAspectRatio="xMidYMid slice"/>`);

  const isInSpot = (r: number, c: number) => {
    if (!state.dots.spotlight) return false;
    const nx = (c + 0.5) / matrix.size;
    const ny = (r + 0.5) / matrix.size;
    const dx = Math.abs(nx - 0.5) / (state.dots.spotlightWidth / 2);
    const dy = Math.abs(ny - 0.5) / (state.dots.spotlightHeight / 2);
    return dx * dx + dy * dy <= 1;
  };
  const isInBadge = (r: number, c: number) => {
    if (state.badge.mode === 'none') return false;
    const half = (state.badge.size * totalUnits) / 2 + 0.65;
    const mid = matrix.size / 2;
    return Math.abs(r + 0.5 - mid) <= half && Math.abs(c + 0.5 - mid) <= half;
  };

  // Halos
  const safety = state.dots.scanSafety;
  if (safety > 0.02 && state.dots.haloStyle !== 'none') {
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.isFinder[r][c] || isInBadge(r, c) || matrix.modules[r][c]) continue;
        const u = Math.min(artPx - 1, Math.max(0, Math.round(((c + 0.5 + qz) / totalUnits) * artPx)));
        const v = Math.min(artPx - 1, Math.max(0, Math.round(((r + 0.5 + qz) / totalUnits) * artPx)));
        const idx = (v * artPx + u) * 4;
        const lum = (0.299 * artData[idx] + 0.587 * artData[idx + 1] + 0.114 * artData[idx + 2]) / 255;
        const alpha = Math.min(0.95, safety * (1.28 - lum * 0.72));
        if (alpha > 0.08) {
          const cx = ox + (c + 0.5) * cell;
          const cy = oy + (r + 0.5) * cell;
          const hs = cell * (0.58 + safety * 0.32);
          parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(hs / 2).toFixed(1)}" fill="rgba(255,255,255,${alpha.toFixed(2)})"/>`);
        }
      }
    }
  }

  // Modules
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.isFinder[r][c] || isInBadge(r, c) || !matrix.modules[r][c]) continue;
      const inSpot = isInSpot(r, c);
      const isAlign = matrix.isAlignment[r][c];
      const szFactor = isAlign
        ? Math.max(0.78, state.dots.dotSize)
        : inSpot
        ? Math.min(state.dots.dotSize, state.dots.spotlightDotSize)
        : state.dots.dotSize;
      parts.push(
        buildDotSvg(
          ox + (c + 0.5) * cell,
          oy + (r + 0.5) * cell,
          cell * szFactor,
          isAlign ? 'rounded' : state.dots.shape,
          inkRef
        )
      );
    }
  }

  // Finder eyes
  parts.push(buildEyeSvg(ox, oy, cell, state.dots.eyeStyle, eyeRef, '#ffffff'));
  parts.push(buildEyeSvg(ox + (matrix.size - 7) * cell, oy, cell, state.dots.eyeStyle, eyeRef, '#ffffff'));
  parts.push(buildEyeSvg(ox, oy + (matrix.size - 7) * cell, cell, state.dots.eyeStyle, eyeRef, '#ffffff'));

  // Badge
  if (state.badge.mode !== 'none') {
    const bSize = geo.qrSize * state.badge.size;
    const bx = geo.qrX + (geo.qrSize - bSize) / 2;
    const by = geo.qrY + (geo.qrSize - bSize) / 2;
    const rx = state.badge.shape === 'circle' ? bSize / 2 : bSize * 0.24;
    parts.push(`<rect x="${bx}" y="${by}" width="${bSize}" height="${bSize}" rx="${rx}" fill="${state.badge.bg}" stroke="#17141f" stroke-width="4"/>`);
    if (state.badge.mode === 'emoji') {
      parts.push(
        `<text x="${bx + bSize / 2}" y="${by + bSize / 2}" font-size="${bSize * 0.52}" text-anchor="middle" dominant-baseline="central">${esc(state.badge.emoji)}</text>`
      );
    } else if (state.badge.mode === 'text') {
      parts.push(
        `<text x="${bx + bSize / 2}" y="${by + bSize / 2}" font-size="${bSize * 0.36}" font-weight="800" font-family="${state.stamp.captionFont}, sans-serif" fill="${state.badge.fg}" text-anchor="middle" dominant-baseline="central">${esc((state.badge.text || 'HI').slice(0, 3))}</text>`
      );
    }
  }
  parts.push('</g>');

  // Labels
  if (frame !== 'bare') {
    if (state.stamp.topLabel.trim()) {
      parts.push(
        `<text x="${geo.bodyX + geo.bodyW / 2}" y="${geo.bodyY + 74}" font-size="26" font-weight="800" font-family="Space Mono, monospace" fill="${state.stamp.borderColor}" text-anchor="middle" dominant-baseline="central">${esc(state.stamp.topLabel.trim().toUpperCase())}</text>`
      );
    }
    const footerY =
      frame === 'ticket'
        ? geo.qrY + geo.qrSize + 150
        : geo.qrY + geo.qrSize + (geo.bodyY + geo.bodyH - (geo.qrY + geo.qrSize)) * 0.46;

    if (state.stamp.caption.trim()) {
      parts.push(
        `<text x="${geo.qrX + 8}" y="${footerY}" font-size="48" font-weight="800" font-family="${state.stamp.captionFont}, sans-serif" fill="${state.stamp.borderColor}" dominant-baseline="central">${esc(state.stamp.caption.trim())}</text>`
      );
    }
    if (state.stamp.priceTag.trim()) {
      parts.push(
        `<text x="${geo.qrX + geo.qrSize - 6}" y="${footerY}" font-size="96" font-family="Bagel Fat One, sans-serif" fill="${state.stamp.borderColor}" text-anchor="end" dominant-baseline="central">${esc(state.stamp.priceTag.trim().slice(0, 6))}</text>`
      );
    }
  }

  parts.push('</svg>');
  return parts.join('\n');
}
