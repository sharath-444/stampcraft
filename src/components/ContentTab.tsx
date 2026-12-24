import React, { useRef } from 'react';
import { QrCode, Wifi, IndianRupee, UserRound, Mail, MessageSquare, MapPin, Upload } from 'lucide-react';
import { DetailLevel, ECLevel, PayloadData, QRMatrixData, QRType, StampState } from '../types';
import { QR_TYPE_META } from '../payload';
import { decodeQRFromImageFile } from '../qrEngine';

interface Props {
  state: StampState;
  matrix: QRMatrixData;
  onChange: (updater: (prev: StampState) => StampState) => void;
  onToast: (msg: string) => void;
}

const TYPE_ICONS: Record<QRType, React.ReactNode> = {
  url: <QrCode size={13} />,
  wifi: <Wifi size={13} />,
  upi: <IndianRupee size={13} />,
  vcard: <UserRound size={13} />,
  email: <Mail size={13} />,
  sms: <MessageSquare size={13} />,
  geo: <MapPin size={13} />,
};

export const ContentTab: React.FC<Props> = ({ state, matrix, onChange, onToast }) => {
  const qrFileRef = useRef<HTMLInputElement>(null);
  const p = state.payload;

  const setP = (patch: Partial<PayloadData>) =>
    onChange((prev) => ({ ...prev, payload: { ...prev.payload, ...patch } }));

  const switchType = (t: QRType) => {
    const meta = QR_TYPE_META[t];
    onChange((prev) => ({
      ...prev,
      payload: { ...prev.payload, type: t },
      stamp: {
        ...prev.stamp,
        caption: meta.defaultCaption,
        priceTag: meta.defaultTag,
      },
    }));
  };

  const handleImportQr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await decodeQRFromImageFile(file);
    if (text) {
      onChange((prev) => ({
        ...prev,
        payload: { ...prev.payload, type: 'url', url: text },
      }));
      onToast('Imported QR text into your stamp!');
    } else {
      onToast('Could not detect a QR code in that image.');
    }
    e.target.value = '';
  };

  return (
    <>
      <div>
        <h2>What should it open?</h2>
        <p className="pane-sub">{QR_TYPE_META[p.type].hint}</p>
      </div>

      <div className="field">
        <span className="label">QR Type</span>
        <div className="seg">
          {(['url', 'wifi', 'upi', 'vcard', 'email', 'sms', 'geo'] as QRType[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`chip ${p.type === t ? 'active' : ''}`}
              onClick={() => switchType(t)}
            >
              {TYPE_ICONS[t]}
              {QR_TYPE_META[t].short}
            </button>
          ))}
        </div>
      </div>

      {p.type === 'url' && (
        <div className="field">
          <div className="label">
            <span>Link or text</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => qrFileRef.current?.click()}
              style={{ height: 26, fontSize: '0.72rem' }}
            >
              <Upload size={12} /> Import boring QR
            </button>
            <input
              ref={qrFileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImportQr}
            />
          </div>
          <input
            className="input"
            type="text"
            inputMode="url"
            placeholder="https://your.link"
            value={p.url}
            onChange={(e) => setP({ url: e.target.value })}
          />
        </div>
      )}

      {p.type === 'wifi' && (
        <div className="subbox">
          <div className="field-row">
            <div className="field">
              <span className="label">Network name (SSID)</span>
              <input
                className="input"
                value={p.wifiSsid}
                placeholder="Cafe_Guest"
                onChange={(e) => setP({ wifiSsid: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Password</span>
              <input
                className="input"
                value={p.wifiPassword}
                disabled={p.wifiEncryption === 'nopass'}
                placeholder="••••••••"
                onChange={(e) => setP({ wifiPassword: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <span className="label">Security</span>
            <div className="seg">
              {(['WPA', 'WEP', 'nopass'] as const).map((enc) => (
                <button
                  key={enc}
                  type="button"
                  className={`chip ${p.wifiEncryption === enc ? 'active' : ''}`}
                  onClick={() => setP({ wifiEncryption: enc })}
                >
                  {enc === 'nopass' ? 'Open' : enc}
                </button>
              ))}
            </div>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={p.wifiHidden}
              onChange={(e) => setP({ wifiHidden: e.target.checked })}
            />
            Hidden network
          </label>
        </div>
      )}

      {p.type === 'upi' && (
        <div className="subbox">
          <div className="field-row">
            <div className="field">
              <span className="label">UPI ID</span>
              <input
                className="input"
                value={p.upiId}
                placeholder="name@upi"
                onChange={(e) => setP({ upiId: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Payee name</span>
              <input
                className="input"
                value={p.upiName}
                placeholder="Your Shop"
                onChange={(e) => setP({ upiName: e.target.value })}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <span className="label">Amount (₹ optional)</span>
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                value={p.upiAmount}
                placeholder="Leave blank to let payer choose"
                onChange={(e) => setP({ upiAmount: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Note</span>
              <input
                className="input"
                value={p.upiNote}
                placeholder="Thank you!"
                onChange={(e) => setP({ upiNote: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {p.type === 'vcard' && (
        <div className="subbox">
          <div className="field-row">
            <div className="field">
              <span className="label">Full name</span>
              <input
                className="input"
                value={p.vcName}
                onChange={(e) => setP({ vcName: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Brand / Org</span>
              <input
                className="input"
                value={p.vcOrg}
                onChange={(e) => setP({ vcOrg: e.target.value })}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <span className="label">Phone</span>
              <input
                className="input"
                value={p.vcPhone}
                onChange={(e) => setP({ vcPhone: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Email</span>
              <input
                className="input"
                value={p.vcEmail}
                onChange={(e) => setP({ vcEmail: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <span className="label">Website</span>
            <input
              className="input"
              value={p.vcUrl}
              onChange={(e) => setP({ vcUrl: e.target.value })}
            />
          </div>
        </div>
      )}

      {p.type === 'email' && (
        <div className="subbox">
          <div className="field">
            <span className="label">To email</span>
            <input
              className="input"
              value={p.emailTo}
              onChange={(e) => setP({ emailTo: e.target.value })}
            />
          </div>
          <div className="field">
            <span className="label">Subject</span>
            <input
              className="input"
              value={p.emailSubject}
              onChange={(e) => setP({ emailSubject: e.target.value })}
            />
          </div>
          <div className="field">
            <span className="label">Message</span>
            <textarea
              className="textarea"
              value={p.emailBody}
              onChange={(e) => setP({ emailBody: e.target.value })}
            />
          </div>
        </div>
      )}

      {p.type === 'sms' && (
        <div className="subbox">
          <div className="field">
            <span className="label">Phone number</span>
            <input
              className="input"
              value={p.smsPhone}
              onChange={(e) => setP({ smsPhone: e.target.value })}
            />
          </div>
          <div className="field">
            <span className="label">Pre-filled SMS (leave empty for direct call)</span>
            <textarea
              className="textarea"
              value={p.smsMessage}
              onChange={(e) => setP({ smsMessage: e.target.value })}
            />
          </div>
        </div>
      )}

      {p.type === 'geo' && (
        <div className="subbox">
          <div className="field-row">
            <div className="field">
              <span className="label">Latitude</span>
              <input
                className="input"
                value={p.geoLat}
                onChange={(e) => setP({ geoLat: e.target.value })}
              />
            </div>
            <div className="field">
              <span className="label">Longitude</span>
              <input
                className="input"
                value={p.geoLng}
                onChange={(e) => setP({ geoLng: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <span className="label">Place label</span>
            <input
              className="input"
              value={p.geoLabel}
              onChange={(e) => setP({ geoLabel: e.target.value })}
            />
          </div>
        </div>
      )}

      <div className="divider" />

      <div className="field">
        <span className="label">Dot detail</span>
        <div className="seg-grid-4">
          {([
            ['auto', 'Auto'],
            ['chunky', 'Chunky'],
            ['medium', 'Medium'],
            ['fine', 'Fine'],
          ] as [DetailLevel, string][]).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`chip ${state.detail === id ? 'active' : ''}`}
              onClick={() => onChange((prev) => ({ ...prev, detail: id }))}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="label">
          <span>Error correction</span>
          <span className="label-val">Higher = safer with art &amp; badges</span>
        </span>
        <div className="seg-grid-4">
          {([
            ['L', 'L · 7%'],
            ['M', 'M · 15%'],
            ['Q', 'Q · 25%'],
            ['H', 'H · 30%'],
          ] as [ECLevel, string][]).map(([lvl, lbl]) => (
            <button
              key={lvl}
              type="button"
              className={`chip ${state.ecLevel === lvl ? 'active' : ''}`}
              onClick={() => onChange((prev) => ({ ...prev, ecLevel: lvl }))}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="info-note">
        <strong>
          {matrix.size} × {matrix.size} grid
        </strong>{' '}
        (Version {matrix.version}, EC {matrix.ecLevel}). Static encoding — works forever with no
        subscriptions or redirects.
        {matrix.overflow && (
          <div style={{ marginTop: 4, color: 'var(--warn)' }}>
            Auto-expanded grid size to fit all your data cleanly.
          </div>
        )}
      </div>
    </>
  );
};
