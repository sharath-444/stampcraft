import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Shuffle,
  Bookmark,
  Sun,
  Moon,
  Link2,
  Image as ImageIcon,
  Sparkles,
  Stamp,
  Download,
  FileCode2,
  Copy,
  Printer,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Move,
} from 'lucide-react';
import { DeskTheme, ScanReport, StampState, VaultItem } from './types';
import {
  DEFAULT_STATE,
  DESK_THEMES,
  StarterTemplate,
  applyTemplate,
  createSurpriseState,
} from './presets';
import { buildPayloadString } from './payload';
import { generateQRMatrix, verifyCanvasScannability } from './qrEngine';
import { renderStampToCanvas } from './renderer';
import { exportStampToSvg } from './svgExport';
import { ContentTab } from './components/ContentTab';
import { ArtTab } from './components/ArtTab';
import { DotsTab } from './components/DotsTab';
import { StampTab } from './components/StampTab';
import { PrintModal } from './components/PrintModal';
import { VaultModal } from './components/VaultModal';
import { ScanModal } from './components/ScanModal';

const VAULT_KEY = 'stampcraft_vault_v1';
const DESK_KEY = 'stampcraft_desk_v1';
const DARK_KEY = 'stampcraft_dark_v1';

type TabId = 'link' | 'art' | 'dots' | 'stamp';

export const App: React.FC = () => {
  const [state, setState] = useState<StampState>(DEFAULT_STATE);
  const [history, setHistory] = useState<StampState[]>([DEFAULT_STATE]);
  const [histIdx, setHistIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>('link');
  const [exportScale, setExportScale] = useState<1 | 2 | 4>(2);
  const [deskTheme, setDeskTheme] = useState<DeskTheme>(() => {
    const saved = localStorage.getItem(DESK_KEY) as DeskTheme | null;
    return saved && ['butter', 'mint', 'lilac', 'slate'].includes(saved) ? saved : 'butter';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem(DARK_KEY) === 'true');
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() => {
    try {
      const raw = localStorage.getItem(VAULT_KEY);
      return raw ? (JSON.parse(raw) as VaultItem[]) : [];
    } catch {
      return [];
    }
  });

  const [printOpen, setPrintOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [scanReport, setScanReport] = useState<ScanReport>({
    status: 'pending',
    decodedText: null,
    matches: false,
    contrastScore: 95,
    finderScore: 95,
    densityRisk: 'medium',
    message: 'Checking scannability…',
    tips: [],
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const histPushTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Theme attributes
  useEffect(() => {
    document.documentElement.dataset.dark = String(darkMode);
    localStorage.setItem(DARK_KEY, String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dataset.desk = deskTheme;
    localStorage.setItem(DESK_KEY, deskTheme);
  }, [deskTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_KEY, JSON.stringify(vaultItems));
    } catch {
      // ignore quota errors
    }
  }, [vaultItems]);

  // Commit state change with debounced undo history
  const updateState = useCallback(
    (updater: (prev: StampState) => StampState, immediateHistory = false) => {
      setState((prev) => {
        const next = updater(prev);
        if (histPushTimer.current) window.clearTimeout(histPushTimer.current);
        const push = () => {
          setHistory((h) => {
            const sliced = h.slice(0, histIdx + 1);
            const updated = [...sliced, next].slice(-50);
            setHistIdx(updated.length - 1);
            return updated;
          });
        };
        if (immediateHistory) push();
        else histPushTimer.current = window.setTimeout(push, 240);
        return next;
      });
    },
    [histIdx]
  );

  const undo = useCallback(() => {
    if (histIdx <= 0) return;
    const nextIdx = histIdx - 1;
    setHistIdx(nextIdx);
    setState(history[nextIdx]);
    setBounceKey((k) => k + 1);
  }, [histIdx, history]);

  const redo = useCallback(() => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    setState(history[nextIdx]);
    setBounceKey((k) => k + 1);
  }, [histIdx, history]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target && ['INPUT', 'TEXTAREA'].includes(target.tagName);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !inInput) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  // Build QR Matrix synchronously
  const payloadString = useMemo(() => buildPayloadString(state.payload), [state.payload]);
  const matrix = useMemo(
    () => generateQRMatrix(payloadString, state.detail, state.ecLevel),
    [payloadString, state.detail, state.ecLevel]
  );

  // Render preview canvas & run debounced jsQR verification
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    let cancelled = false;
    let verifyTimer: number | undefined;

    (async () => {
      await renderStampToCanvas(cv, state, matrix, 0.85);
      if (cancelled) return;
      verifyTimer = window.setTimeout(() => {
        if (cancelled || !canvasRef.current) return;
        const rep = verifyCanvasScannability(
          canvasRef.current,
          matrix.encodedText,
          state.dots.dotSize,
          state.dots.scanSafety,
          state.stamp.paperColor,
          state.dots.inkColor,
          matrix.size,
          state.stamp.frame
        );
        setScanReport(rep);
      }, 280);
    })();

    return () => {
      cancelled = true;
      if (verifyTimer) window.clearTimeout(verifyTimer);
    };
  }, [state, matrix]);

  // Load image file into custom art
  const loadArtFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please drop or pick an image file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          updateState(
            (prev) => ({
              ...prev,
              art: { ...prev.art, preset: 'custom', customImageUrl: reader.result as string, zoom: 1, panX: 0, panY: 0 },
            }),
            true
          );
          setActiveTab('art');
          setBounceKey((k) => k + 1);
          showToast('Pic loaded! Drag on the stamp to reposition.');
        }
      };
      reader.readAsDataURL(file);
    },
    [showToast, updateState]
  );

  // Global clipboard paste support for images
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadArtFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadArtFile]);

  // Direct canvas pan & wheel zoom
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: state.art.panX,
      panY: state.art.panY,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStartRef.current) return;
    const dx = (e.clientX - panStartRef.current.x) / 140;
    const dy = (e.clientY - panStartRef.current.y) / 140;
    const nextX = Math.max(-1, Math.min(1, panStartRef.current.panX + dx));
    const nextY = Math.max(-1, Math.min(1, panStartRef.current.panY + dy));
    setState((prev) => ({
      ...prev,
      art: { ...prev.art, panX: Number(nextX.toFixed(2)), panY: Number(nextY.toFixed(2)) },
    }));
  };

  const onPointerUp = () => {
    if (panStartRef.current) {
      panStartRef.current = null;
      setIsPanning(false);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setState((prev) => ({
      ...prev,
      art: {
        ...prev.art,
        zoom: Number(Math.max(1, Math.min(3, prev.art.zoom + delta)).toFixed(2)),
      },
    }));
  };

  // Actions
  const handleSurprise = () => {
    updateState((prev) => createSurpriseState(prev), true);
    setBounceKey((k) => k + 1);
    showToast('Fresh remix! Undo if you liked the last one.');
  };

  const handleStartOver = () => {
    updateState(
      (prev) => ({
        ...DEFAULT_STATE,
        payload: prev.payload,
      }),
      true
    );
    setBounceKey((k) => k + 1);
    showToast('Fresh start, payload kept');
  };

  const handleAutoFix = () => {
    updateState(
      (prev) => ({
        ...prev,
        ecLevel: 'H',
        dots: {
          ...prev.dots,
          dotSize: Math.max(0.84, prev.dots.dotSize),
          scanSafety: Math.max(0.82, prev.dots.scanSafety),
          spotlightDotSize: Math.max(0.76, prev.dots.spotlightDotSize),
          haloStyle: 'box',
          inkColor: '#17141f',
          inkGradient: false,
          quietZone: Math.max(1.5, prev.dots.quietZone),
        },
        badge: {
          ...prev.badge,
          size: Math.min(0.17, prev.badge.size),
        },
      }),
      true
    );
    showToast('Boosted dot contrast for faster scanning!');
  };

  const handleSavePng = async () => {
    const out = document.createElement('canvas');
    await renderStampToCanvas(out, state, matrix, exportScale === 1 ? 0.65 : exportScale === 2 ? 1.15 : 2.1);
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = (state.stamp.caption || 'stamp').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = `stampcraft-${slug}-${exportScale}x.png`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Saved ${exportScale}× PNG!`);
    }, 'image/png');
  };

  const handleSaveSvg = async () => {
    const svg = await exportStampToSvg(state, matrix);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stampcraft-${(state.stamp.caption || 'stamp').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Saved vector SVG!');
  };

  const handleCopy = async () => {
    try {
      const out = document.createElement('canvas');
      await renderStampToCanvas(out, state, matrix, exportScale === 1 ? 0.65 : 1.0);
      out.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Copied. Paste it anywhere!');
      }, 'image/png');
    } catch {
      showToast('Copy blocked by browser — use Save PNG instead.');
    }
  };

  // Vault handlers
  const handleSaveToVault = async (name: string) => {
    const thumbCv = document.createElement('canvas');
    await renderStampToCanvas(thumbCv, state, matrix, 0.28);
    const item: VaultItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      thumbnail: thumbCv.toDataURL('image/png'),
      state: JSON.parse(JSON.stringify(state)) as StampState,
    };
    setVaultItems((prev) => [item, ...prev]);
    showToast(`Saved "${name}" to Vault!`);
  };

  const handleLoadVault = (item: VaultItem) => {
    updateState(() => item.state, true);
    setBounceKey((k) => k + 1);
    showToast(`Loaded "${item.name}"`);
  };

  const handleDuplicateVault = (id: string) => {
    const found = vaultItems.find((v) => v.id === id);
    if (!found) return;
    setVaultItems((prev) => [
      {
        ...found,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${found.name} copy`,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    showToast('Duplicated stamp in Vault');
  };

  const handleDeleteVault = (id: string) => {
    setVaultItems((prev) => prev.filter((v) => v.id !== id));
    showToast('Removed from Vault');
  };

  const handleApplyTemplate = (tpl: StarterTemplate) => {
    updateState((prev) => applyTemplate(prev, tpl), true);
    setBounceKey((k) => k + 1);
    showToast(`Applied "${tpl.name}" template!`);
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as VaultItem[];
      if (Array.isArray(parsed)) {
        setVaultItems((prev) => [...parsed, ...prev]);
        showToast(`Imported ${parsed.length} stamp(s)!`);
      } else {
        showToast('Invalid Vault JSON file.');
      }
    } catch {
      showToast('Could not parse JSON file.');
    }
  };

  return (
    <div className="studio">
      {/* Header */}
      <header className="topbar">
        <a
          className="brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
          }}
        >
          <svg className="brand-mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path
              d="M8 8h6a4 4 0 0 0 8 0h6a4 4 0 0 0 8 0h6a4 4 0 0 0 8 0h6v6a4 4 0 0 0 0 8v6a4 4 0 0 0 0 8v6a4 4 0 0 0 0 8v6h-6a4 4 0 0 0-8 0h-6a4 4 0 0 0-8 0h-6a4 4 0 0 0-8 0H8v-6a4 4 0 0 0 0-8v-6a4 4 0 0 0 0-8v-6a4 4 0 0 0 0-8V8z"
              fill="#ff5fa2"
              stroke="#17141f"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <rect x="17" y="17" width="10" height="10" rx="2" fill="#17141f" />
            <rect x="37" y="17" width="10" height="10" rx="2" fill="#17141f" />
            <rect x="17" y="37" width="10" height="10" rx="2" fill="#17141f" />
            <rect x="37" y="37" width="5" height="5" fill="#17141f" />
            <rect x="42" y="42" width="5" height="5" fill="#17141f" />
            <rect x="32" y="29" width="4" height="4" fill="#17141f" />
          </svg>
          <div>
            <h1 className="brand-title">
              StampCraft <span className="brand-pill">Pro</span>
            </h1>
            <p className="brand-sub">boring QR in, scannable art stamp out</p>
          </div>
        </a>

        <div className="top-actions">
          <button
            type="button"
            className="btn"
            disabled={histIdx <= 0}
            onClick={undo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={15} />
            <span className="hide-sm">Undo</span>
          </button>
          <button
            type="button"
            className="btn"
            disabled={histIdx >= history.length - 1}
            onClick={redo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={15} />
            <span className="hide-sm">Redo</span>
          </button>
          <button type="button" className="btn" onClick={() => setVaultOpen(true)}>
            <Bookmark size={15} />
            <span className="hide-sm">Vault</span>
            {vaultItems.length > 0 && <span className="btn-badge">{vaultItems.length}</span>}
          </button>
          <button
            type="button"
            className="btn btn-icon"
            onClick={() => setDarkMode((d) => !d)}
            title={darkMode ? 'Switch to light studio mode' : 'Switch to dark studio mode'}
            aria-label={darkMode ? 'Switch to light studio mode' : 'Switch to dark studio mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button type="button" className="btn btn-pink" onClick={handleSurprise}>
            <Shuffle size={15} />
            <span>Surprise me</span>
          </button>
        </div>
      </header>

      {/* Main Studio Grid */}
      <main className="workspace">
        {/* Left Desk */}
        <section
          className={`desk ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) loadArtFile(file);
          }}
        >
          <div className="desk-tag desk-tag-tl">drop or paste a pic anywhere here</div>

          <div className="desk-top-right">
            <button
              type="button"
              className={`scan-pill ${scanReport.status}`}
              onClick={() => setScanOpen(true)}
              title="Open live scanability checker"
            >
              {scanReport.status === 'good' && <CheckCircle2 size={14} />}
              {scanReport.status === 'warn' && <AlertTriangle size={14} />}
              {scanReport.status === 'bad' && <XCircle size={14} />}
              <span>
                {scanReport.status === 'good'
                  ? 'Scannable'
                  : scanReport.status === 'warn'
                  ? 'Tricky'
                  : scanReport.status === 'bad'
                  ? 'Hard to scan'
                  : 'Checking…'}
              </span>
            </button>
            <div className="desk-pill">
              {matrix.size} × {matrix.size}
            </div>
          </div>

          <div className="stamp-stage">
            <div
              key={bounceKey}
              className={`stamp-wrap ${state.stamp.tilt ? 'tilted' : ''} ${
                bounceKey > 0 ? 'bounce' : ''
              } ${isPanning ? 'panning' : ''}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
            >
              <canvas
                ref={canvasRef}
                className={`stamp-canvas ${
                  state.stamp.frame === 'bare' && state.stamp.transparentBg ? 'checker' : ''
                }`}
              />
            </div>
          </div>

          <div className="desk-bottom-bar">
            <div className="desk-swatch-row" title="Switch desk surface">
              {DESK_THEMES.map((dt) => (
                <button
                  key={dt.id}
                  type="button"
                  title={`${dt.label} desk`}
                  className={`desk-dot ${deskTheme === dt.id ? 'active' : ''}`}
                  style={{ background: dt.swatch }}
                  onClick={() => setDeskTheme(dt.id)}
                />
              ))}
            </div>
            <div className="desk-hint-chip">
              <Move size={12} /> Drag stamp to pan · Scroll to zoom
            </div>
          </div>
        </section>

        {/* Right Panel */}
        <section className="panel" aria-label="Controls">
          <div className="tabbar" role="tablist">
            {([
              ['link', 'Link', <Link2 size={14} />],
              ['art', 'Art', <ImageIcon size={14} />],
              ['dots', 'Dots', <Sparkles size={14} />],
              ['stamp', 'Stamp', <Stamp size={14} />],
            ] as [TabId, string, React.ReactNode][]).map(([id, lbl, icon]) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                type="button"
                className={`tabbtn ${activeTab === id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(id);
                  if (paneRef.current) paneRef.current.scrollTop = 0;
                }}
              >
                {icon}
                <span>{lbl}</span>
              </button>
            ))}
          </div>

          <div ref={paneRef} className="pane" role="tabpanel">
            {activeTab === 'link' && (
              <ContentTab
                state={state}
                matrix={matrix}
                onChange={updateState}
                onToast={showToast}
              />
            )}
            {activeTab === 'art' && (
              <ArtTab
                state={state}
                onChange={updateState}
                onUploadArtFile={loadArtFile}
              />
            )}
            {activeTab === 'dots' && <DotsTab state={state} onChange={updateState} />}
            {activeTab === 'stamp' && <StampTab state={state} onChange={updateState} />}
          </div>

          <div className="panel-foot">
            <span>All processing stays in your browser.</span>
            <button type="button" className="btn btn-sm" onClick={handleStartOver}>
              <RotateCcw size={12} /> Start over
            </button>
          </div>
        </section>

        {/* Export Bar */}
        <div className="export-bar">
          <div className="export-sizes">
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--soft)', marginRight: 2 }}>
              Size
            </span>
            {([1, 2, 4] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`chip chip-dark ${exportScale === s ? 'active' : ''}`}
                style={{ height: 32, padding: '0 10px' }}
                onClick={() => setExportScale(s)}
              >
                {s}×
              </button>
            ))}
          </div>

          <div className="export-actions">
            <button type="button" className="btn btn-pink" onClick={handleSavePng}>
              <Download size={15} /> Save PNG
            </button>
            <button type="button" className="btn" onClick={handleSaveSvg}>
              <FileCode2 size={15} /> SVG
            </button>
            <button type="button" className="btn" onClick={handleCopy}>
              <Copy size={15} /> Copy
            </button>
            <button type="button" className="btn btn-dark" onClick={() => setPrintOpen(true)}>
              <Printer size={15} /> Print sheet
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footbar">
        <span>Everything happens in your browser. Your pics and links never leave this page.</span>
        <a
          className="creator-pill"
          href="https://www.instagram.com/_sharath._.07"
          target="_blank"
          rel="noopener noreferrer"
        >
          Made with ❤️ by @_sharath._.07 ↗
        </a>
      </footer>

      {/* Modals */}
      <PrintModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        state={state}
        previewCanvas={canvasRef.current}
        vaultItems={vaultItems}
        onToast={showToast}
      />
      <VaultModal
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        items={vaultItems}
        onSaveCurrent={handleSaveToVault}
        onLoadItem={handleLoadVault}
        onDuplicateItem={handleDuplicateVault}
        onDeleteItem={handleDeleteVault}
        onApplyTemplate={handleApplyTemplate}
        onImportJson={handleImportJson}
        currentState={state}
      />
      <ScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        report={scanReport}
        expectedText={matrix.encodedText}
        onAutoFix={handleAutoFix}
      />

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};

export default App;
