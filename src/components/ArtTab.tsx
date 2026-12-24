import React, { useRef } from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';
import { ArtFilter, ArtPreset, BadgeMode, StampState } from '../types';
import { ART_PRESET_LIST, BADGE_EMOJIS, GRADIENT_PRESETS } from '../presets';

interface Props {
  state: StampState;
  onChange: (updater: (prev: StampState) => StampState) => void;
  onUploadArtFile: (file: File) => void;
}

export const ArtTab: React.FC<Props> = ({ state, onChange, onUploadArtFile }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const { art, badge } = state;

  const setArt = (patch: Partial<StampState['art']>) =>
    onChange((prev) => ({ ...prev, art: { ...prev.art, ...patch } }));

  const setBadge = (patch: Partial<StampState['badge']>) =>
    onChange((prev) => ({ ...prev, badge: { ...prev.badge, ...patch } }));

  const handleArtInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadArtFile(file);
    e.target.value = '';
  };

  const handleLogoInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange((prev) => ({
          ...prev,
          ecLevel: 'H',
          badge: { ...prev.badge, mode: 'logo', logoUrl: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <>
      <div>
        <h2>Pick the vibe</h2>
        <p className="pane-sub">Drag right on the stamp preview to pan, scroll to zoom.</p>
      </div>

      <div className="field">
        <div className="label">
          <span>Artwork</span>
          <button
            type="button"
            className="btn btn-sm btn-pink"
            style={{ height: 27, fontSize: '0.73rem' }}
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus size={13} /> Upload a pic
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleArtInput} />
        </div>
        <div className="seg">
          {ART_PRESET_LIST.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${art.preset === item.id ? 'active' : ''}`}
              onClick={() => {
                if (item.id === 'custom' && !art.customImageUrl) {
                  fileRef.current?.click();
                } else {
                  setArt({ preset: item.id as ArtPreset });
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {art.preset === 'gradient' && (
        <div className="subbox">
          <span className="label">Gradient colors</span>
          <div className="seg-grid-3">
            {GRADIENT_PRESETS.map((gp, idx) => (
              <button
                key={idx}
                type="button"
                className={`grad-preset ${
                  art.gradientColors.join(',') === gp.join(',') ? 'active' : ''
                }`}
                style={{
                  background: `linear-gradient(135deg, ${gp[0]}, ${gp[1]}, ${gp[2]})`,
                }}
                onClick={() => setArt({ gradientColors: gp })}
              />
            ))}
          </div>
          <div className="swatches" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {[0, 1, 2].map((idx) => (
                <label key={idx} className="color-input-wrap" style={{ background: art.gradientColors[idx] }}>
                  <input
                    type="color"
                    value={art.gradientColors[idx]}
                    onChange={(e) => {
                      const next: [string, string, string] = [...art.gradientColors] as [
                        string,
                        string,
                        string,
                      ];
                      next[idx] = e.target.value;
                      setArt({ gradientColors: next });
                    }}
                  />
                </label>
              ))}
            </div>
            <label className="check-row" style={{ fontSize: '0.78rem' }}>
              <input
                type="checkbox"
                checked={art.gradientRadial}
                onChange={(e) => setArt({ gradientRadial: e.target.checked })}
              />
              Radial glow
            </label>
          </div>
          {!art.gradientRadial && (
            <div className="field">
              <div className="label">
                <span>Angle</span>
                <span className="label-val">{art.gradientAngle}°</span>
              </div>
              <input
                className="slider"
                type="range"
                min={0}
                max={360}
                step={5}
                value={art.gradientAngle}
                onChange={(e) => setArt({ gradientAngle: Number(e.target.value) })}
              />
            </div>
          )}
        </div>
      )}

      <div className="field">
        <span className="label">Color filter</span>
        <div className="seg">
          {([
            ['normal', 'Normal'],
            ['vintage', 'Vintage'],
            ['bw', 'B&W'],
            ['duotone', 'Duotone'],
            ['pop', 'Pop'],
          ] as [ArtFilter, string][]).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`chip ${art.filter === id ? 'active' : ''}`}
              onClick={() => setArt({ filter: id })}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {art.filter === 'duotone' && (
        <div className="subbox" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="label">Duotone pair</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label className="color-input-wrap" style={{ background: art.duotoneA }} title="Shadow color">
              <input
                type="color"
                value={art.duotoneA}
                onChange={(e) => setArt({ duotoneA: e.target.value })}
              />
            </label>
            <span style={{ fontWeight: 800 }}>→</span>
            <label className="color-input-wrap" style={{ background: art.duotoneB }} title="Highlight color">
              <input
                type="color"
                value={art.duotoneB}
                onChange={(e) => setArt({ duotoneB: e.target.value })}
              />
            </label>
          </div>
        </div>
      )}

      <div className="slider-grid">
        <div className="field">
          <div className="label">
            <span>Zoom</span>
            <span className="label-val">{art.zoom.toFixed(2)}×</span>
          </div>
          <input
            className="slider"
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={art.zoom}
            onChange={(e) => setArt({ zoom: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Brightness</span>
            <span className="label-val">{Math.round(art.brightness * 100)}%</span>
          </div>
          <input
            className="slider"
            type="range"
            min={0.5}
            max={1.6}
            step={0.01}
            value={art.brightness}
            onChange={(e) => setArt({ brightness: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Slide sideways</span>
            <span className="label-val">{art.panX.toFixed(2)}</span>
          </div>
          <input
            className="slider"
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={art.panX}
            onChange={(e) => setArt({ panX: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Contrast</span>
            <span className="label-val">{Math.round(art.contrast * 100)}%</span>
          </div>
          <input
            className="slider"
            type="range"
            min={0.5}
            max={2}
            step={0.01}
            value={art.contrast}
            onChange={(e) => setArt({ contrast: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Slide up / down</span>
            <span className="label-val">{art.panY.toFixed(2)}</span>
          </div>
          <input
            className="slider"
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={art.panY}
            onChange={(e) => setArt({ panY: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <div className="label">
            <span>Colour pop</span>
            <span className="label-val">{Math.round(art.saturation * 100)}%</span>
          </div>
          <input
            className="slider"
            type="range"
            min={0}
            max={2}
            step={0.01}
            value={art.saturation}
            onChange={(e) => setArt({ saturation: Number(e.target.value) })}
          />
        </div>
      </div>

      <button
        type="button"
        className="btn btn-sm"
        style={{ alignSelf: 'flex-start' }}
        onClick={() =>
          setArt({ zoom: 1, panX: 0, panY: 0, brightness: 1, contrast: 1.1, saturation: 1.15, filter: 'normal' })
        }
      >
        <RotateCcw size={12} /> Reset photo adjustments
      </button>

      <div className="divider" />

      <div className="field">
        <span className="label">Center sticker badge</span>
        <div className="seg-grid-4">
          {([
            ['none', 'None'],
            ['emoji', 'Emoji'],
            ['text', 'Text'],
            ['logo', 'Logo'],
          ] as [BadgeMode, string][]).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              className={`chip ${badge.mode === m ? 'active' : ''}`}
              onClick={() => {
                if (m === 'logo' && !badge.logoUrl) {
                  logoRef.current?.click();
                } else {
                  onChange((prev) => ({
                    ...prev,
                    ecLevel: m === 'none' ? prev.ecLevel : 'H',
                    badge: { ...prev.badge, mode: m },
                  }));
                }
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
        <input ref={logoRef} type="file" accept="image/*" hidden onChange={handleLogoInput} />
      </div>

      {badge.mode !== 'none' && (
        <div className="subbox">
          {badge.mode === 'emoji' && (
            <div className="emoji-grid">
              {BADGE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`emoji-btn ${badge.emoji === em ? 'active' : ''}`}
                  onClick={() => setBadge({ emoji: em })}
                >
                  {em}
                </button>
              ))}
            </div>
          )}
          {badge.mode === 'text' && (
            <div className="field-row">
              <div className="field">
                <span className="label">Monogram (1–3 chars)</span>
                <input
                  className="input"
                  maxLength={3}
                  value={badge.text}
                  onChange={(e) => setBadge({ text: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="field">
                <span className="label">Text color</span>
                <label className="color-input-wrap" style={{ background: badge.fg, width: 42, height: 38, borderRadius: 10 }}>
                  <input
                    type="color"
                    value={badge.fg}
                    onChange={(e) => setBadge({ fg: e.target.value })}
                  />
                </label>
              </div>
            </div>
          )}
          {badge.mode === 'logo' && (
            <button type="button" className="btn btn-sm" onClick={() => logoRef.current?.click()}>
              <ImagePlus size={13} /> Change center logo
            </button>
          )}
          <div className="field-row" style={{ alignItems: 'center' }}>
            <div className="field">
              <div className="label">
                <span>Badge size</span>
                <span className="label-val">{Math.round(badge.size * 100)}%</span>
              </div>
              <input
                className="slider"
                type="range"
                min={0.14}
                max={0.25}
                step={0.01}
                value={badge.size}
                onChange={(e) => setBadge({ size: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <span className="label">Shape &amp; fill</span>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {(['circle', 'rounded', 'stamp'] as const).map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    className={`chip ${badge.shape === sh ? 'active' : ''}`}
                    style={{ height: 28, fontSize: '0.7rem', padding: '0 8px' }}
                    onClick={() => setBadge({ shape: sh })}
                  >
                    {sh}
                  </button>
                ))}
                <label className="color-input-wrap" style={{ background: badge.bg, width: 26, height: 26 }}>
                  <input
                    type="color"
                    value={badge.bg}
                    onChange={(e) => setBadge({ bg: e.target.value })}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
