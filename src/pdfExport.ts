import { jsPDF } from 'jspdf';
import { SheetOptions, StampState, VaultItem } from './types';
import { buildPayloadString } from './payload';
import { generateQRMatrix } from './qrEngine';
import { renderStampToCanvas } from './renderer';

export interface SheetLayout {
  pageW: number; // cm
  pageH: number; // cm
  cols: number;
  rows: number;
  stampW: number;
  stampH: number;
  gap: number;
  startX: number;
  startY: number;
  perPage: number;
}

export function getPaperSizeCm(paper: SheetOptions['paper']): [number, number] {
  return paper === 'a4' ? [21.0, 29.7] : [21.59, 27.94];
}

export function computeSheetLayout(
  opts: SheetOptions,
  aspectRatio: number // height / width
): SheetLayout {
  const stampW = opts.stampWidthCm;
  const stampH = stampW * aspectRatio;

  if (opts.mode === 'single') {
    return {
      pageW: stampW,
      pageH: stampH,
      cols: 1,
      rows: 1,
      stampW,
      stampH,
      gap: 0,
      startX: 0,
      startY: 0,
      perPage: 1,
    };
  }

  const [pageW, pageH] = getPaperSizeCm(opts.paper);
  const marginX = 1.0;
  const marginTop = opts.showTitle ? 2.1 : 1.0;
  const marginBottom = 1.0;
  const gap = opts.gapCm;

  const availW = Math.max(stampW, pageW - marginX * 2);
  const availH = Math.max(stampH, pageH - marginTop - marginBottom);

  const cols = Math.max(1, Math.floor((availW + gap) / (stampW + gap)));
  const rows = Math.max(1, Math.floor((availH + gap) / (stampH + gap)));

  const gridW = cols * stampW + (cols - 1) * gap;
  const gridH = rows * stampH + (rows - 1) * gap;

  return {
    pageW,
    pageH,
    cols,
    rows,
    stampW,
    stampH,
    gap,
    startX: (pageW - gridW) / 2,
    startY: marginTop + (availH - gridH) / 2,
    perPage: cols * rows,
  };
}

export function parseBulkLines(raw: string): { url: string; caption?: string; tag?: string }[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[,\t|]/).map((p) => p.trim());
      return {
        url: parts[0],
        caption: parts[1] || undefined,
        tag: parts[2] || undefined,
      };
    });
}

async function renderStateToDataUrl(state: StampState, scale = 1): Promise<string> {
  const payload = buildPayloadString(state.payload);
  const matrix = generateQRMatrix(payload, state.detail, state.ecLevel);
  const cv = document.createElement('canvas');
  await renderStampToCanvas(cv, state, matrix, scale);
  return cv.toDataURL('image/png');
}

export async function generateSheetPdf(
  currentState: StampState,
  vaultItems: VaultItem[],
  opts: SheetOptions
): Promise<void> {
  const aspect = currentState.stamp.frame === 'bare' ? 1 : 1480 / 1200;
  const layout = computeSheetLayout(opts, aspect);

  const doc = new jsPDF({
    orientation: layout.pageW > layout.pageH ? 'landscape' : 'portrait',
    unit: 'cm',
    format: opts.mode === 'single' ? [layout.pageW, layout.pageH] : opts.paper,
  });

  if (opts.mode === 'single') {
    const imgUrl = await renderStateToDataUrl(currentState, 1.5);
    doc.addImage(imgUrl, 'PNG', 0, 0, layout.stampW, layout.stampH);
    doc.save(`stampcraft-single-${layout.stampW}cm.pdf`);
    return;
  }

  // Build ordered list of stamp image URLs
  let stampImgs: string[] = [];
  if (opts.mode === 'repeat') {
    const url = await renderStateToDataUrl(currentState, 1.1);
    stampImgs = Array(layout.perPage).fill(url);
  } else if (opts.mode === 'vault') {
    const chosen = vaultItems.filter((v) => opts.selectedVaultIds.includes(v.id));
    if (chosen.length === 0) {
      const url = await renderStateToDataUrl(currentState, 1.1);
      stampImgs = Array(layout.perPage).fill(url);
    } else {
      for (const item of chosen) {
        stampImgs.push(await renderStateToDataUrl(item.state, 1.0));
      }
    }
  } else if (opts.mode === 'bulk') {
    const rows = parseBulkLines(opts.bulkLines);
    const list = rows.length ? rows : [{ url: buildPayloadString(currentState.payload) }];
    for (const row of list) {
      const st: StampState = {
        ...currentState,
        payload: { ...currentState.payload, type: 'url', url: row.url },
        stamp: {
          ...currentState.stamp,
          caption: row.caption ?? currentState.stamp.caption,
          priceTag: row.tag ?? currentState.stamp.priceTag,
        },
      };
      stampImgs.push(await renderStateToDataUrl(st, 1.0));
    }
  }

  const totalPages = Math.max(1, Math.ceil(stampImgs.length / layout.perPage));
  for (let p = 0; p < totalPages; p++) {
    if (p > 0) doc.addPage();

    if (opts.showTitle) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(23, 20, 31);
      const title = opts.sheetTitle.trim() || 'StampCraft Print Sheet';
      doc.text(title, layout.pageW / 2, 1.15, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(98, 91, 109);
      doc.text(
        `${layout.stampW} cm wide  ·  Page ${p + 1} of ${totalPages}`,
        layout.pageW / 2,
        1.58,
        { align: 'center' }
      );
    }

    const slice = stampImgs.slice(p * layout.perPage, (p + 1) * layout.perPage);
    slice.forEach((imgUrl, idx) => {
      const r = Math.floor(idx / layout.cols);
      const c = idx % layout.cols;
      const x = layout.startX + c * (layout.stampW + layout.gap);
      const y = layout.startY + r * (layout.stampH + layout.gap);
      doc.addImage(imgUrl, 'PNG', x, y, layout.stampW, layout.stampH);

      if (opts.cutMarks) {
        doc.setDrawColor(140, 134, 152);
        doc.setLineWidth(0.02);
        const mk = 0.22;
        // Corner ticks
        doc.line(x - mk, y, x - 0.05, y);
        doc.line(x, y - mk, x, y - 0.05);
        doc.line(x + layout.stampW + 0.05, y, x + layout.stampW + mk, y);
        doc.line(x + layout.stampW, y - mk, x + layout.stampW, y - 0.05);
        doc.line(x - mk, y + layout.stampH, x - 0.05, y + layout.stampH);
        doc.line(x, y + layout.stampH + 0.05, x, y + layout.stampH + mk);
        doc.line(
          x + layout.stampW + 0.05,
          y + layout.stampH,
          x + layout.stampW + mk,
          y + layout.stampH
        );
        doc.line(
          x + layout.stampW,
          y + layout.stampH + 0.05,
          x + layout.stampW,
          y + layout.stampH + mk
        );
      }
    });
  }

  doc.save(`stampcraft-${opts.mode}-${opts.paper}.pdf`);
}
