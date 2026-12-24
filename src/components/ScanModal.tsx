import React from 'react';
import { X, CheckCircle2, AlertTriangle, XCircle, Wand2 } from 'lucide-react';
import { ScanReport } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  report: ScanReport;
  expectedText: string;
  onAutoFix: () => void;
}

export const ScanModal: React.FC<Props> = ({
  open,
  onClose,
  report,
  expectedText,
  onAutoFix,
}) => {
  if (!open) return null;

  const icon =
    report.status === 'good' ? (
      <CheckCircle2 size={22} color="#1f9d55" />
    ) : report.status === 'warn' ? (
      <AlertTriangle size={22} color="#b45309" />
    ) : (
      <XCircle size={22} color="#e2402b" />
    );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-narrow" role="dialog" aria-modal="true" aria-label="Live Scan Checker" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Live Scan Checker</h3>
          <button type="button" className="btn btn-icon btn-sm" aria-label="Close scan checker dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div
            className="subbox"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              background:
                report.status === 'good'
                  ? 'var(--good-bg)'
                  : report.status === 'warn'
                  ? 'var(--warn-bg)'
                  : 'var(--bad-bg)',
            }}
          >
            {icon}
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                {report.status === 'good'
                  ? 'Verified Scannable'
                  : report.status === 'warn'
                  ? 'Scannable — Could Be Stronger'
                  : 'Needs Scanability Boost'}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.85 }}>
                {report.message}
              </div>
            </div>
          </div>

          <div className="scan-metrics">
            <div className="metric-card">
              <div className="metric-val">{report.contrastScore}%</div>
              <div className="metric-lbl">Ink Contrast</div>
            </div>
            <div className="metric-card">
              <div className="metric-val">{report.finderScore}%</div>
              <div className="metric-lbl">Finder Score</div>
            </div>
            <div className="metric-card">
              <div className="metric-val" style={{ textTransform: 'capitalize' }}>
                {report.densityRisk}
              </div>
              <div className="metric-lbl">Density Risk</div>
            </div>
          </div>

          <div className="subbox">
            <span className="label">Expected payload</span>
            <code
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.76rem',
                wordBreak: 'break-all',
              }}
            >
              {expectedText}
            </code>
            <div className="divider" />
            <span className="label">Decoded from preview canvas</span>
            <code
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.76rem',
                wordBreak: 'break-all',
                color: report.matches ? 'var(--good)' : 'var(--bad)',
              }}
            >
              {report.decodedText ?? 'Not detected by jsQR decoder'}
            </code>
          </div>

          {report.tips.length > 0 && (
            <div className="field">
              <span className="label">Tips to scan even faster</span>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', lineHeight: 1.55, color: 'var(--soft)', fontWeight: 600 }}>
                {report.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="modal-foot">
          <button
            type="button"
            className="btn btn-pink"
            onClick={() => {
              onAutoFix();
              onClose();
            }}
          >
            <Wand2 size={15} /> Auto-Fix Scannability
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
