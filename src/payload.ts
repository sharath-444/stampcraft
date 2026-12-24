import { PayloadData, QRType } from './types';

function escWifi(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

export function buildPayloadString(p: PayloadData): string {
  switch (p.type) {
    case 'url': {
      const t = p.url.trim();
      return t || 'https://example.com';
    }
    case 'wifi': {
      const ssid = escWifi(p.wifiSsid.trim() || 'MyWiFi');
      const enc = p.wifiEncryption;
      const pass = enc === 'nopass' ? '' : `P:${escWifi(p.wifiPassword)};`;
      const hid = p.wifiHidden ? 'H:true;' : '';
      return `WIFI:T:${enc};S:${ssid};${pass}${hid};`;
    }
    case 'upi': {
      const pa = encodeURIComponent(p.upiId.trim() || 'name@upi');
      const pn = encodeURIComponent(p.upiName.trim() || 'Stamp Shop');
      const params = [`pa=${pa}`, `pn=${pn}`, 'cu=INR'];
      const amt = p.upiAmount.trim();
      if (amt && !Number.isNaN(Number(amt)) && Number(amt) > 0) {
        params.push(`am=${encodeURIComponent(amt)}`);
      }
      if (p.upiNote.trim()) {
        params.push(`tn=${encodeURIComponent(p.upiNote.trim())}`);
      }
      return `upi://pay?${params.join('&')}`;
    }
    case 'vcard': {
      const name = p.vcName.trim() || 'Alex Rivera';
      const parts = name.split(/\s+/);
      const first = parts[0] || '';
      const last = parts.slice(1).join(' ');
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${last};${first};;;`,
        `FN:${name}`,
      ];
      if (p.vcOrg.trim()) lines.push(`ORG:${p.vcOrg.trim()}`);
      if (p.vcPhone.trim()) lines.push(`TEL:${p.vcPhone.trim()}`);
      if (p.vcEmail.trim()) lines.push(`EMAIL:${p.vcEmail.trim()}`);
      if (p.vcUrl.trim()) lines.push(`URL:${p.vcUrl.trim()}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'email': {
      const to = p.emailTo.trim() || 'hello@example.com';
      const q: string[] = [];
      if (p.emailSubject.trim()) q.push(`subject=${encodeURIComponent(p.emailSubject.trim())}`);
      if (p.emailBody.trim()) q.push(`body=${encodeURIComponent(p.emailBody.trim())}`);
      return `mailto:${to}${q.length ? `?${q.join('&')}` : ''}`;
    }
    case 'sms': {
      const phone = p.smsPhone.trim() || '+15551234567';
      const msg = p.smsMessage.trim();
      return msg ? `SMSTO:${phone}:${msg}` : `tel:${phone}`;
    }
    case 'geo': {
      const lat = p.geoLat.trim() || '35.6762';
      const lng = p.geoLng.trim() || '139.6503';
      const lbl = p.geoLabel.trim();
      return lbl
        ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(lbl)})`
        : `geo:${lat},${lng}`;
    }
  }
}

export const QR_TYPE_META: Record<
  QRType,
  { label: string; short: string; hint: string; defaultCaption: string; defaultTag: string }
> = {
  url: {
    label: 'Link / Text',
    short: 'Link',
    hint: 'Opens a website, social profile, or displays plain text.',
    defaultCaption: 'scan me bestie',
    defaultTag: '25¢',
  },
  wifi: {
    label: 'Wi-Fi',
    short: 'Wi-Fi',
    hint: 'Phones join your network in one tap — great for cafés and guests.',
    defaultCaption: 'free wifi inside',
    defaultTag: 'WIFI',
  },
  upi: {
    label: 'UPI Pay',
    short: 'UPI',
    hint: 'Works with GPay, PhonePe, Paytm, BHIM, and all UPI apps.',
    defaultCaption: 'buy me a chai',
    defaultTag: '₹50',
  },
  vcard: {
    label: 'Contact Card',
    short: 'vCard',
    hint: 'Saves your name, phone, email, and link directly to contacts.',
    defaultCaption: 'save my number',
    defaultTag: 'VIP',
  },
  email: {
    label: 'Email',
    short: 'Email',
    hint: 'Opens a pre-filled email draft to your address.',
    defaultCaption: 'drop a note',
    defaultTag: 'MAIL',
  },
  sms: {
    label: 'Call / SMS',
    short: 'SMS',
    hint: 'Starts a text message (or phone call when message is empty).',
    defaultCaption: 'text me later',
    defaultTag: 'TXT',
  },
  geo: {
    label: 'Location Pin',
    short: 'Map',
    hint: 'Opens your pinned coordinates in Apple or Google Maps.',
    defaultCaption: 'meet me here',
    defaultTag: 'PIN',
  },
};

export function summarizePayload(p: PayloadData): string {
  switch (p.type) {
    case 'url':
      return p.url.trim().replace(/^https?:\/\//, '') || 'example.com';
    case 'wifi':
      return `Wi-Fi: ${p.wifiSsid.trim() || 'MyWiFi'}`;
    case 'upi':
      return p.upiAmount.trim()
        ? `₹${p.upiAmount.trim()} → ${p.upiId.trim() || 'upi'}`
        : `UPI: ${p.upiId.trim() || 'name@upi'}`;
    case 'vcard':
      return p.vcName.trim() || 'Contact Card';
    case 'email':
      return p.emailTo.trim() || 'Email draft';
    case 'sms':
      return p.smsPhone.trim() || 'SMS / Call';
    case 'geo':
      return p.geoLabel.trim() || `${p.geoLat}, ${p.geoLng}`;
  }
}
