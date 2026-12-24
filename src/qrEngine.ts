import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { DetailLevel, ECLevel, FrameMode, QRMatrixData, ScanReport } from './types';

// Standard QR alignment pattern centers per version (1..15)
const ALIGNMENT_CENTERS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
  15: [6, 26, 48, 70],
};

function getMinVersionForDetail(detail: DetailLevel): number {
  switch (detail) {
    case 'chunky':
      return 3; // 29x29
    case 'medium':
      return 6; // 41x41
    case 'fine':
      return 9; // 53x53
    default:
      return 0; // auto
  }
}

export function generateQRMatrix(
  text: string,
  detail: DetailLevel,
  ecLevel: ECLevel
): QRMatrixData {
  const safeText = text || 'https://example.com';
  const targetMin = getMinVersionForDetail(detail);
  let qr: ReturnType<typeof qrcode> | null = null;
  let usedVersion = Math.max(1, targetMin);
  let overflow = false;

  // Try target version first, ascending up to 15 if data doesn't fit
  for (let v = Math.max(1, targetMin); v <= 20; v++) {
    try {
      const candidate = qrcode(v as Parameters<typeof qrcode>[0], ecLevel);
      candidate.addData(safeText, 'Byte');
      candidate.make();
      qr = candidate;
      usedVersion = v;
      break;
    } catch {
      overflow = true;
    }
  }

  // Fallback with auto version 0 and lower EC if still overflowing
  if (!qr) {
    for (const fallbackEc of ['Q', 'M', 'L'] as ECLevel[]) {
      try {
        const candidate = qrcode(0, fallbackEc);
        candidate.addData(safeText, 'Byte');
        candidate.make();
        qr = candidate;
        usedVersion = Math.round((candidate.getModuleCount() - 17) / 4);
        break;
      } catch {
        // try next lower EC
      }
    }
  }

  if (!qr) {
    const fallback = qrcode(3, 'M');
    fallback.addData('https://example.com');
    fallback.make();
    qr = fallback;
    usedVersion = 3;
    overflow = true;
  }

  const size = qr.getModuleCount();
  const modules: boolean[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => qr!.isDark(r, c))
  );

  const isFinder: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );
  const isFinderCenter: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );
  const isAlignment: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );
  const isTiming: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );

  const finderOrigins: [number, number][] = [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ];

  for (const [or, oc] of finderOrigins) {
    for (let r = or; r < or + 7; r++) {
      for (let c = oc; c < oc + 7; c++) {
        if (r >= 0 && r < size && c >= 0 && c < size) {
          isFinder[r][c] = true;
          if (r >= or + 2 && r <= or + 4 && c >= oc + 2 && c <= oc + 4) {
            isFinderCenter[r][c] = true;
          }
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    isTiming[6][i] = true;
    isTiming[i][6] = true;
  }

  // Alignment patterns
  const centers = ALIGNMENT_CENTERS[usedVersion] || [];
  for (const cr of centers) {
    for (const cc of centers) {
      // Skip corners overlapping finder patterns
      if (
        (cr <= 8 && cc <= 8) ||
        (cr <= 8 && cc >= size - 9) ||
        (cr >= size - 9 && cc <= 8)
      ) {
        continue;
      }
      for (let r = cr - 2; r <= cr + 2; r++) {
        for (let c = cc - 2; c <= cc + 2; c++) {
          if (r >= 0 && r < size && c >= 0 && c < size) {
            isAlignment[r][c] = true;
          }
        }
      }
    }
  }

  return {
    size,
    version: usedVersion,
    ecLevel,
    modules,
    isFinder,
    isFinderCenter,
    isAlignment,
    isTiming,
    encodedText: safeText,
    overflow: overflow && usedVersion > Math.max(1, targetMin),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const s = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [23, 20, 31];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function colorLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return relativeLuminance(r, g, b);
}

export function verifyCanvasScannability(
  canvas: HTMLCanvasElement,
  expectedText: string,
  dotSize: number,
  scanSafety: number,
  paperColor: string,
  inkColor: string,
  matrixSize: number,
  frame: FrameMode = 'stamp'
): ScanReport {
  const tips: string[] = [];

  // Crop strictly to the QR square region with a crisp white quiet-zone border (mimics camera lock-on)
  const isBare = frame === 'bare';
  const baseW = 1200;
  const baseH = isBare ? 1200 : 1480;
  const margin = frame === 'stamp' ? 56 : 42;
  const bodyW = baseW - margin * 2;
  const qrSize = isBare ? 1040 : Math.round(bodyW * 0.84);
  const qrX = isBare ? 80 : Math.round(margin + (bodyW - qrSize) / 2);
  const qrY = isBare ? 80 : Math.round(margin + (frame === 'polaroid' ? 88 : 112));

  const sx = (qrX / baseW) * canvas.width;
  const sy = (qrY / baseH) * canvas.height;
  const sw = (qrSize / baseW) * canvas.width;
  const sh = (qrSize / baseH) * canvas.height;

  const tryDecode = (outSize: number, contrastBoost: boolean) => {
    const pad = Math.round(outSize * 0.08);
    const total = outSize + pad * 2;
    const probe = document.createElement('canvas');
    probe.width = total;
    probe.height = total;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) return null;

    pctx.fillStyle = '#ffffff';
    pctx.fillRect(0, 0, total, total);
    if (contrastBoost) {
      pctx.filter = 'grayscale(1) contrast(1.8) brightness(1.05)';
    }
    pctx.drawImage(canvas, sx, sy, sw, sh, pad, pad, outSize, outSize);
    pctx.filter = 'none';

    const img = pctx.getImageData(0, 0, total, total);
    return jsQR(img.data, img.width, img.height, {
      inversionAttempts: 'dontInvert',
    });
  };

  let decoded = tryDecode(440, false);
  if (!decoded) decoded = tryDecode(600, false);
  if (!decoded) decoded = tryDecode(460, true);
  if (!decoded) decoded = tryDecode(680, true);

  // Compute ink vs paper contrast score
  const lPaper = colorLuminance(paperColor);
  const lInk = colorLuminance(inkColor);
  const ratio = (Math.max(lPaper, lInk) + 0.05) / (Math.min(lPaper, lInk) + 0.05);
  const contrastScore = Math.min(100, Math.round((ratio / 12) * 100));
  const finderScore = Math.min(
    100,
    Math.round(contrastScore * 0.65 + (ratio >= 4.5 ? 35 : ratio * 7))
  );

  const densityRisk: 'low' | 'medium' | 'high' =
    matrixSize <= 33 ? 'low' : matrixSize <= 45 ? 'medium' : 'high';

  if (dotSize < 0.52) tips.push('Bump Dot size above 55% for faster phone lock-on.');
  if (scanSafety < 0.32) tips.push('Raise Scan safety so white backing dots pop against busy art.');
  if (ratio < 4.5) tips.push('Darken your Ink color or lighten your Paper color for stronger contrast.');
  if (matrixSize >= 49) tips.push('Use Medium or Chunky detail when printing small stamps.');

  const decodedText = decoded?.data ?? null;
  const matches = decodedText !== null && decodedText.trim() === expectedText.trim();

  if (matches) {
    const tight = dotSize < 0.5 || scanSafety < 0.25 || ratio < 4;
    return {
      status: tight ? 'warn' : 'good',
      decodedText,
      matches: true,
      contrastScore,
      finderScore,
      densityRisk,
      message: tight
        ? 'Decoded OK, though brighter/larger dots will scan faster.'
        : 'Scans cleanly right off the preview!',
      tips,
    };
  }

  return {
    status: decodedText ? 'warn' : 'bad',
    decodedText,
    matches: false,
    contrastScore,
    finderScore,
    densityRisk,
    message: decodedText
      ? 'Decoded different text — try reducing center badge or increasing safety.'
      : 'Hard for scanners right now. Hit Auto-Fix to boost legibility.',
    tips: tips.length
      ? tips
      : [
          'Increase Dot size to 68%+ and Scan safety to 55%+.',
          'Shrink the center spotlight or badge slightly.',
        ],
  };
}

export async function decodeQRFromImageFile(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1000;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(null);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const res = jsQR(data.data, data.width, data.height, {
        inversionAttempts: 'attemptBoth',
      });
      URL.revokeObjectURL(url);
      resolve(res?.data ?? null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}
