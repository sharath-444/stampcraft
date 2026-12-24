import React from 'react';
import { HaloStyle, StampState } from '../types';
import { DOT_SHAPE_LIST, EYE_STYLE_LIST, INK_SWATCHES } from '../presets';

interface Props {
  state: StampState;
  onChange: (updater: (prev: StampState) => StampState) => void;
}

export const DotsTab: React.FC<Props> = ({ state, onChange }) => {
  const { dots } = state;
  const setDots = (patch: Partial<StampState['dots']>) =>
    onChange((prev) => ({ ...prev, dots: { ...prev.dots, ...patch } }));

  return (
    <>
      <div>
        <h2>Dot drip</h2>
        <p className="pane-sub">Customize shapes, corner eyes, ink gradients, and art spotlight.</p>
      </div>

      <div className="field">
        <span className="label">Dot shape</span>
        <div className="seg">
          {DOT_SHAPE_LIST.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`chip ${dots.shape === d.id ? 'active' : ''}`}
              onClick={() => setDots({ shape: d.id })}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="label">Finder eye style</span>
        <div className="seg">
          {EYE_STYLE_LIST.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`chip ${dots.eyeStyle === e.id ? 'active' : ''}`}
              onClick={() => setDots({ eyeStyle: e.id })}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <div className="label">
          <span>Ink color</span>
          <label className="check-row" style={{ fontSize: '0.75rem' }}>
            <input
              type="checkbox"
              checked={dots.inkGradient}
              onChange={(e) => setDots({ inkGradient: e.target.checked })}
            />
            Gradient ink
          </label>
        </div>
        <div className="swatches">
          {INK_SWATCHES.map((sw) => (
            <button
              key={sw.color}
              type="button"
              title={sw.name}
              className={`swatch ${dots.inkColor.toLowerCase() === sw.color ? 'active' : ''}`}
              style={{ background: sw.color }}
              onClick={() => setDots({ inkColor: sw.color })}
            />
          ))}
          <label className="color-input-wrap" title="Custom ink color">
            <input
              type="color"
              value={dots.inkColor}
              onChange={(e) => setDots({ inkColor: e.target.value })}
            />
          </label>
          {dots.inkGradient && (
            <>
              <span style={{ fontWeight: 800, fontSize: '0.8rem' }}>→</span>
              <label
                className="color-input-wrap"
                title="Second gradient color"
                style={{ background: dots.inkColor2 }}
              >
                <input
                  type="color"
                  value={dots.inkColor2}
                  onChange={(e) => setDots({ inkColor2: e.target.value })}
                />
              </label>
            </>
          )}
        </div>
      </div>

      <div className="field" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <label className="check-row">
          <input
            type="checkbox"
            checked={dots.customEyeColor}
            onChange={(e) => setDots({ customEyeColor: e.target.checked })}
          />
          Separate eye color
        </label>
        {dots.customEyeColor && (
          <label className="color-input-wrap" style={{ background: dots.eyeColor }} title="Finder eye color">
            <input
              type="color"
              value={dots.eyeColor}
              onChange={(e) => setDots({ eyeColor: e.target.value })}
            />
          </label>
        )}
      </div>

      <div className="slider-grid">
        <div className="field">
          <div className="label">
            <span>Dot size</span>
            <span className="label-val">{Math.round(dots.dotSize * 100)}%</span>
          </div>
          <input
            className="slider"
            type="range"
            min={0.3}
            max={1}
            step={0.01}
            value={dots.dotSize}
            onChange={(e) => setDots({ dotSize: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Scan safety</span>
            <span className="label-val">{Math.round(dots.scanSafety * 100)}%</span>
          </div>
          <input
            className="slider"
            type="range"
            min={0}
            max={0.9}
            step={0.01}
            value={dots.scanSafety}
            onChange={(e) => setDots({ scanSafety: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="field">
        <span className="label">Contrast halo style</span>
        <div className="seg-grid-4">
          {([
            ['soft', 'Soft dot'],
            ['tight', 'Tight'],
            ['box', 'Crisp box'],
            ['none', 'Off'],
          ] as [HaloStyle, string][]).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`chip ${dots.haloStyle === id ? 'active' : ''}`}
              onClick={() => setDots({ haloStyle: id })}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <div className="label">
          <span>Quiet zone (inner breathing room)</span>
          <span className="label-val">{dots.quietZone.toFixed(1)}</span>
        </div>
        <input
          className="slider"
          type="range"
          min={0.4}
          max={2.6}
          step={0.1}
          value={dots.quietZone}
          onChange={(e) => setDots({ quietZone: Number(e.target.value) })}
        />
      </div>

      <div className="subbox">
        <label className="check-row">
          <input
            type="checkbox"
            checked={dots.spotlight}
            onChange={(e) => setDots({ spotlight: e.target.checked })}
          />
          Spotlight the middle of the art
        </label>
        {dots.spotlight && (
          <div className="field" style={{ gap: 10 }}>
            <div className="slider-grid">
              <div className="field">
                <div className="label">
                  <span>Spotlight width</span>
                  <span className="label-val">{Math.round(dots.spotlightWidth * 100)}%</span>
                </div>
                <input
                  className="slider"
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.01}
                  value={dots.spotlightWidth}
                  onChange={(e) => setDots({ spotlightWidth: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <div className="label">
                  <span>Spotlight height</span>
                  <span className="label-val">{Math.round(dots.spotlightHeight * 100)}%</span>
                </div>
                <input
                  className="slider"
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.01}
                  value={dots.spotlightHeight}
                  onChange={(e) => setDots({ spotlightHeight: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="field">
              <div className="label">
                <span>Dots inside the spotlight</span>
                <span className="label-val">{Math.round(dots.spotlightDotSize * 100)}%</span>
              </div>
              <input
                className="slider"
                type="range"
                min={0.18}
                max={1}
                step={0.01}
                value={dots.spotlightDotSize}
                onChange={(e) => setDots({ spotlightDotSize: Number(e.target.value) })}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
