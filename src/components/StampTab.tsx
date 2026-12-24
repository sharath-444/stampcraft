import React from 'react';
import { BorderStyle, PaperTexture, StampState } from '../types';
import { FONT_LIST, FRAME_LIST, PAPER_SWATCHES, POSTMARK_SWATCHES } from '../presets';

interface Props {
  state: StampState;
  onChange: (updater: (prev: StampState) => StampState) => void;
}

export const StampTab: React.FC<Props> = ({ state, onChange }) => {
  const { stamp } = state;
  const setStamp = (patch: Partial<StampState['stamp']>) =>
    onChange((prev) => ({ ...prev, stamp: { ...prev.stamp, ...patch } }));
  const setPm = (patch: Partial<StampState['stamp']['postmark']>) =>
    onChange((prev) => ({
      ...prev,
      stamp: { ...prev.stamp, postmark: { ...prev.stamp.postmark, ...patch } },
    }));

  return (
    <>
      <div>
        <h2>Make it a stamp</h2>
        <p className="pane-sub">Pick a frame, paper stock, fonts, and a vintage postmark seal.</p>
      </div>

      <div className="field">
        <span className="label">Frame style</span>
        <div className="seg-grid-3">
          {FRAME_LIST.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip ${stamp.frame === f.id ? 'active' : ''}`}
              onClick={() => setStamp({ frame: f.id })}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="label">Paper color</span>
        <div className="swatches">
          {PAPER_SWATCHES.map((sw) => (
            <button
              key={sw.color}
              type="button"
              title={sw.name}
              className={`swatch ${stamp.paperColor.toLowerCase() === sw.color ? 'active' : ''}`}
              style={{ background: sw.color }}
              onClick={() => setStamp({ paperColor: sw.color })}
            />
          ))}
          <label className="color-input-wrap" title="Custom paper color">
            <input
              type="color"
              value={stamp.paperColor}
              onChange={(e) => setStamp({ paperColor: e.target.value })}
            />
          </label>
        </div>
      </div>

      {stamp.frame === 'bare' ? (
        <label className="check-row">
          <input
            type="checkbox"
            checked={stamp.transparentBg}
            onChange={(e) => setStamp({ transparentBg: e.target.checked })}
          />
          Transparent background on export
        </label>
      ) : (
        <>
          <div className="field-row">
            <div className="field">
              <span className="label">Paper texture</span>
              <div className="seg" style={{ gap: 4 }}>
                {(['clean', 'grain', 'linen', 'kraft'] as PaperTexture[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${stamp.paperTexture === t ? 'active' : ''}`}
                    style={{ height: 29, fontSize: '0.73rem', padding: '0 8px' }}
                    onClick={() => setStamp({ paperTexture: t })}
                  >
                    {t[0].toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="label">Border style</span>
              <div className="seg" style={{ gap: 4 }}>
                {(['single', 'double', 'dashed', 'none'] as BorderStyle[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`chip ${stamp.borderStyle === b ? 'active' : ''}`}
                    style={{ height: 29, fontSize: '0.73rem', padding: '0 8px' }}
                    onClick={() => setStamp({ borderStyle: b })}
                  >
                    {b[0].toUpperCase() + b.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <span className="label">Top label (optional)</span>
            <input
              className="input"
              maxLength={22}
              placeholder="AIR MAIL · PAR AVION · VIP"
              value={stamp.topLabel}
              onChange={(e) => setStamp({ topLabel: e.target.value })}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <span className="label">Caption</span>
              <input
                className="input"
                maxLength={28}
                placeholder="scan me bestie"
                value={stamp.caption}
                onChange={(e) => setStamp({ caption: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Price tag</span>
              <input
                className="input"
                maxLength={6}
                placeholder="25¢"
                value={stamp.priceTag}
                onChange={(e) => setStamp({ priceTag: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <div className="label">
              <span>Caption font</span>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
                Border &amp; text
                <span className="color-input-wrap" style={{ background: stamp.borderColor, width: 22, height: 22 }}>
                  <input
                    type="color"
                    value={stamp.borderColor}
                    onChange={(e) => setStamp({ borderColor: e.target.value })}
                  />
                </span>
              </label>
            </div>
            <div className="seg-grid-4">
              {FONT_LIST.map((fn) => (
                <button
                  key={fn.id}
                  type="button"
                  className={`chip ${stamp.captionFont === fn.id ? 'active' : ''}`}
                  style={{ fontFamily: `"${fn.id}", sans-serif` }}
                  onClick={() => setStamp({ captionFont: fn.id })}
                >
                  {fn.label}
                </button>
              ))}
            </div>
          </div>

          {stamp.frame === 'stamp' && (
            <div className="field">
              <div className="label">
                <span>Perforation</span>
                <span className="label-val">{stamp.perforation} px</span>
              </div>
              <input
                className="slider"
                type="range"
                min={5}
                max={14}
                step={1}
                value={stamp.perforation}
                onChange={(e) => setStamp({ perforation: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="subbox">
            <label className="check-row">
              <input
                type="checkbox"
                checked={stamp.postmark.enabled}
                onChange={(e) => setPm({ enabled: e.target.checked })}
              />
              Add vintage postmark ink seal
            </label>
            {stamp.postmark.enabled && (
              <>
                <div className="field-row">
                  <div className="field">
                    <span className="label">City / Label</span>
                    <input
                      className="input"
                      maxLength={12}
                      value={stamp.postmark.city}
                      onChange={(e) => setPm({ city: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <span className="label">Date</span>
                    <input
                      className="input"
                      maxLength={12}
                      value={stamp.postmark.date}
                      onChange={(e) => setPm({ date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div className="swatches">
                    {POSTMARK_SWATCHES.map((sw) => (
                      <button
                        key={sw.color}
                        type="button"
                        title={sw.name}
                        className={`swatch ${stamp.postmark.color === sw.color ? 'active' : ''}`}
                        style={{ background: sw.color, width: 24, height: 24 }}
                        onClick={() => setPm({ color: sw.color })}
                      />
                    ))}
                  </div>
                  <div className="seg" style={{ gap: 4 }}>
                    {([
                      ['top-right', 'TR'],
                      ['top-left', 'TL'],
                      ['bottom-right', 'BR'],
                    ] as const).map(([pos, lbl]) => (
                      <button
                        key={pos}
                        type="button"
                        className={`chip ${stamp.postmark.position === pos ? 'active' : ''}`}
                        style={{ height: 26, fontSize: '0.7rem', padding: '0 8px' }}
                        onClick={() => setPm({ position: pos })}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="slider-grid">
                  <div className="field">
                    <div className="label">
                      <span>Opacity</span>
                      <span className="label-val">{Math.round(stamp.postmark.opacity * 100)}%</span>
                    </div>
                    <input
                      className="slider"
                      type="range"
                      min={0.2}
                      max={0.95}
                      step={0.05}
                      value={stamp.postmark.opacity}
                      onChange={(e) => setPm({ opacity: Number(e.target.value) })}
                    />
                  </div>
                  <div className="field">
                    <div className="label">
                      <span>Angle</span>
                      <span className="label-val">{stamp.postmark.angle}°</span>
                    </div>
                    <input
                      className="slider"
                      type="range"
                      min={-35}
                      max={35}
                      step={1}
                      value={stamp.postmark.angle}
                      onChange={(e) => setPm({ angle: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}

      <label className="check-row">
        <input
          type="checkbox"
          checked={stamp.tilt}
          onChange={(e) => setStamp({ tilt: e.target.checked })}
        />
        Tilt stamp on preview desk
      </label>
    </>
  );
};
