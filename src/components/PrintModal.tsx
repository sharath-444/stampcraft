import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Printer, Upload } from 'lucide-react';
import { SheetMode, SheetOptions, SheetPaper, StampState, VaultItem } from '../types';
import { computeSheetLayout, generateSheetPdf, parseBulkLines } from '../pdfExport';

interface Props {
  open: boolean;
  onClose: () => void;
  state: StampState;
  previewCanvas: HTMLCanvasElement | null;
  vaultItems: VaultItem[];
  onToast: (msg: string) => void;
}

const WIDTH_OPTIONS = [2.5, 3.5, 5, 7];

export const PrintModal: React.FC<Props> = ({
  open,
  onClose,
  state,
  previewCanvas,
  vaultItems,
  onToast,
}) => {
  const sheetCvRef = useRef<HTMLCanvasElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const [opts, setOpts] = useState<SheetOptions>({
    mode: 'repeat',
    paper: 'a4',
    stampWidthCm: 3.5,
    gapCm: 0.4,
    cutMarks: true,
    showTitle: false,
    sheetTitle: 'StampCraft Sheet',
    selectedVaultIds: [],
    bulkLines:
      'https://example.com/table-1, table one, #1\nhttps://example.com/table-2, table two, #2\nhttps://example.com/table-3, table three, #3\nhttps://example.com/table-4, table four, #4',
  });

  useEffect(() => {
    if (open && opts.selectedVaultIds.length === 0 && vaultItems.length > 0) {
      setOpts((o) => ({ ...o, selectedVaultIds: vaultItems.map((v) => v.id) }));
    }
  }, [open, vaultItems]);

  const aspect = state.stamp.frame === 'bare' ? 1 : 1480 / 1200;
  const layout = useMemo(() => computeSheetLayout(opts, aspect), [opts, aspect]);
  const bulkCount = useMemo(() => parseBulkLines(opts.bulkLines).length, [opts.bulkLines]);

  // Draw live sheet preview
  useEffect(() => {
    if (!open || !sheetCvRef.current || !previewCanvas) return;
    const cv = sheetCvRef.current;
    const scalePx = opts.mode === 'single' ? 280 / layout.pageW : 320 / Math.max(layout.pageW, layout.pageH);
    cv.width = Math.round(layout.pageW * scalePx);
    cv.height = Math.round(layout.pageH * scalePx);
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);

    if (opts.mode === 'single') {
      ctx.drawImage(previewCanvas, 0, 0, cv.width, cv.height);
      return;
    }

    if (opts.showTitle) {
      ctx.fillStyle = '#17141f';
      ctx.font = `700 ${Math.max(10, Math.round(0.42 * scalePx))}px Figtree, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(opts.sheetTitle || 'StampCraft Sheet', cv.width / 2, 1.15 * scalePx);
    }

    const totalSlots =
      opts.mode === 'repeat'
        ? layout.perPage
        : opts.mode === 'vault'
        ? Math.min(layout.perPage, Math.max(1, opts.selectedVaultIds.length || 1))
        : Math.min(layout.perPage, Math.max(1, bulkCount));

    for (let idx = 0; idx < totalSlots; idx++) {
      const r = Math.floor(idx / layout.cols);
      const c = idx % layout.cols;
      const x = (layout.startX + c * (layout.stampW + layout.gap)) * scalePx;
      const y = (layout.startY + r * (layout.stampH + layout.gap)) * scalePx;
      const w = layout.stampW * scalePx;
      const h = layout.stampH * scalePx;
      ctx.drawImage(previewCanvas, x, y, w, h);

      if (opts.cutMarks) {
        ctx.strokeStyle = 'rgba(120,114,132,0.75)';
        ctx.lineWidth = 1;
        const mk = 4;
        ctx.beginPath();
        ctx.moveTo(x - mk, y);
        ctx.lineTo(x - 1, y);
        ctx.moveTo(x, y - mk);
        ctx.lineTo(x, y - 1);
        ctx.moveTo(x + w + 1, y);
        ctx.lineTo(x + w + mk, y);
        ctx.moveTo(x + w, y - mk);
        ctx.lineTo(x + w, y - 1);
        ctx.moveTo(x - mk, y + h);
        ctx.lineTo(x - 1, y + h);
        ctx.moveTo(x, y + h + 1);
        ctx.lineTo(x, y + h + mk);
        ctx.moveTo(x + w + 1, y + h);
        ctx.lineTo(x + w + mk, y + h);
        ctx.moveTo(x + w, y + h + 1);
        ctx.lineTo(x + w, y + h + mk);
        ctx.stroke();
      }
    }
  }, [open, opts, layout, previewCanvas, bulkCount]);

  if (!open) return null;

  const handleCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOpts((o) => ({ ...o, bulkLines: reader.result as string, mode: 'bulk' }));
        onToast('Loaded bulk list!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownload = async () => {
    setBusy(true);
    try {
      await generateSheetPdf(state, vaultItems, opts);
      onToast('PDF saved and ready to print!');
      onClose();
    } catch {
      onToast('Could not build PDF — try a smaller sheet.');
    } finally {
      setBusy(false);
    }
  };

  const summary =
    opts.mode === 'single'
      ? `One stamp, ${opts.stampWidthCm} cm wide. The page is the stamp — ready for a print shop.`
      : opts.mode === 'repeat'
      ? `${layout.perPage} stamps on ${opts.paper === 'a4' ? 'A4' : 'US Letter'}, ${opts.stampWidthCm} cm wide each`
      : opts.mode === 'vault'
      ? `${Math.max(1, opts.selectedVaultIds.length)} saved stamps · up to ${layout.perPage}/page`
      : `${bulkCount} unique stamps · ${Math.max(1, Math.ceil(bulkCount / layout.perPage))} page(s)`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Print a stamp sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Print a stamp sheet</h3>
          <button type="button" className="btn btn-icon btn-sm" aria-label="Close print sheet dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="sheet-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <span className="label">Sheet mode</span>
                <div className="seg-grid-2">
                  {([
                    ['repeat', 'Full sheet'],
                    ['single', 'Only the stamp'],
                    ['vault', `Mix Vault (${vaultItems.length})`],
                    ['bulk', 'Bulk list / CSV'],
                  ] as [SheetMode, string][]).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      className={`chip ${opts.mode === id ? 'active' : ''}`}
                      onClick={() => setOpts((o) => ({ ...o, mode: id }))}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {opts.mode !== 'single' && (
                <div className="field-row">
                  <div className="field">
                    <span className="label">Paper</span>
                    <div className="seg-grid-2">
                      {([
                        ['a4', 'A4'],
                        ['letter', 'US Letter'],
                      ] as [SheetPaper, string][]).map(([p, lbl]) => (
                        <button
                          key={p}
                          type="button"
                          className={`chip ${opts.paper === p ? 'active' : ''}`}
                          onClick={() => setOpts((o) => ({ ...o, paper: p }))}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="field">
                    <div className="label">
                      <span>Gap</span>
                      <span className="label-val">{opts.gapCm.toFixed(1)} cm</span>
                    </div>
                    <input
                      className="slider"
                      type="range"
                      min={0}
                      max={1.2}
                      step={0.1}
                      value={opts.gapCm}
                      onChange={(e) => setOpts((o) => ({ ...o, gapCm: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <span className="label">Stamp width</span>
                <div className="seg-grid-4">
                  {WIDTH_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={`chip ${opts.stampWidthCm === w ? 'active' : ''}`}
                      onClick={() => setOpts((o) => ({ ...o, stampWidthCm: w }))}
                    >
                      {w} cm
                    </button>
                  ))}
                </div>
              </div>

              {opts.mode !== 'single' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={opts.cutMarks}
                      onChange={(e) => setOpts((o) => ({ ...o, cutMarks: e.target.checked }))}
                    />
                    Add cut marks
                  </label>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={opts.showTitle}
                      onChange={(e) => setOpts((o) => ({ ...o, showTitle: e.target.checked }))}
                    />
                    Show sheet title header
                  </label>
                  {opts.showTitle && (
                    <input
                      className="input"
                      value={opts.sheetTitle}
                      placeholder="My Event Stamps"
                      onChange={(e) => setOpts((o) => ({ ...o, sheetTitle: e.target.value }))}
                    />
                  )}
                </div>
              )}

              {opts.mode === 'vault' && (
                <div className="subbox">
                  <span className="label">Pick saved stamps to print together</span>
                  {vaultItems.length === 0 ? (
                    <div style={{ fontSize: '0.78rem', color: 'var(--soft)' }}>
                      Save a few stamps to your Vault first to mix them on one sheet.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 130, overflowY: 'auto' }}>
                      {vaultItems.map((item) => {
                        const checked = opts.selectedVaultIds.includes(item.id);
                        return (
                          <label key={item.id} className="check-row" style={{ fontSize: '0.8rem' }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setOpts((o) => ({
                                  ...o,
                                  selectedVaultIds: checked
                                    ? o.selectedVaultIds.filter((id) => id !== item.id)
                                    : [...o.selectedVaultIds, item.id],
                                }))
                              }
                            />
                            {item.name}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {opts.mode === 'bulk' && (
                <div className="subbox">
                  <div className="label">
                    <span>One per line: URL, caption, tag</span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ height: 24, fontSize: '0.7rem' }}
                      onClick={() => csvRef.current?.click()}
                    >
                      <Upload size={11} /> Load CSV
                    </button>
                    <input ref={csvRef} type="file" accept=".csv,.txt" hidden onChange={handleCsv} />
                  </div>
                  <textarea
                    className="textarea"
                    style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.74rem', minHeight: 100 }}
                    value={opts.bulkLines}
                    onChange={(e) => setOpts((o) => ({ ...o, bulkLines: e.target.value }))}
                  />
                </div>
              )}
            </div>

            <div className="sheet-preview-box">
              <canvas ref={sheetCvRef} />
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textAlign: 'center', color: 'var(--soft)' }}>
                {summary}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-pink" disabled={busy} onClick={handleDownload}>
            <Printer size={15} /> {busy ? 'Building PDF…' : 'Save PDF'}
          </button>
        </div>
      </div>
    </div>
  );
};
