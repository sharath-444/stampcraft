import {
  ArtPreset,
  CaptionFont,
  DeskTheme,
  DotShape,
  EyeStyle,
  FrameMode,
  StampState,
} from './types';

export const INK_SWATCHES = [
  { name: 'Ink', color: '#17141f' },
  { name: 'Cobalt', color: '#2340d8' },
  { name: 'Berry', color: '#b3124c' },
  { name: 'Pine', color: '#0d5745' },
  { name: 'Grape', color: '#4a2a8c' },
  { name: 'Rust', color: '#9c2c12' },
  { name: 'Espresso', color: '#3b2416' },
];

export const PAPER_SWATCHES = [
  { name: 'White', color: '#ffffff' },
  { name: 'Cream', color: '#fff8ea' },
  { name: 'Butter', color: '#fff1c4' },
  { name: 'Blush', color: '#ffe0ec' },
  { name: 'Sky', color: '#dfeeff' },
  { name: 'Mint', color: '#e0f7d8' },
  { name: 'Lilac', color: '#efe4ff' },
];

export const POSTMARK_SWATCHES = [
  { name: 'Ink', color: '#17141f' },
  { name: 'Airmail Red', color: '#d12c46' },
  { name: 'Navy', color: '#1e3a8a' },
  { name: 'Teal', color: '#0f766e' },
];

export const BADGE_EMOJIS = [
  '💌', '☕', '🌸', '✨', '🎵', '📍', '🔥', '🍰', '🐾', '🎨', '⚡', '💎', '🦋', '🍜', '🎉', '🪩',
];

export const ART_PRESET_LIST: { id: ArtPreset; label: string }[] = [
  { id: 'sunset', label: 'Sunset' },
  { id: 'daisy', label: 'Daisy' },
  { id: 'cherries', label: 'Cherries' },
  { id: 'wave', label: 'Wave' },
  { id: 'disco', label: 'Disco' },
  { id: 'matcha', label: 'Matcha' },
  { id: 'citrus', label: 'Citrus' },
  { id: 'noir', label: 'Noir' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'custom', label: 'Your pic' },
];

export const DOT_SHAPE_LIST: { id: DotShape; label: string }[] = [
  { id: 'circle', label: 'Dots' },
  { id: 'rounded', label: 'Soft' },
  { id: 'square', label: 'Squares' },
  { id: 'diamond', label: 'Diamonds' },
  { id: 'sparkle', label: 'Sparkles' },
  { id: 'heart', label: 'Hearts' },
  { id: 'pixel', label: 'Pixels' },
];

export const EYE_STYLE_LIST: { id: EyeStyle; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'ticket', label: 'Ticket' },
];

export const FRAME_LIST: { id: FrameMode; label: string }[] = [
  { id: 'stamp', label: 'Stamp' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'sticker', label: 'Sticker' },
  { id: 'arch', label: 'Arch' },
  { id: 'bare', label: 'Code only' },
];

export const FONT_LIST: { id: CaptionFont; label: string }[] = [
  { id: 'Figtree', label: 'Figtree' },
  { id: 'Bagel Fat One', label: 'Bagel' },
  { id: 'Space Mono', label: 'Mono' },
  { id: 'Playfair Display', label: 'Serif' },
];

export const DESK_THEMES: { id: DeskTheme; label: string; swatch: string }[] = [
  { id: 'butter', label: 'Butter', swatch: '#ffe45c' },
  { id: 'mint', label: 'Mint', swatch: '#9ef0c8' },
  { id: 'lilac', label: 'Lilac', swatch: '#dbc6ff' },
  { id: 'slate', label: 'Slate', swatch: '#272336' },
];

export const GRADIENT_PRESETS: [string, string, string][] = [
  ['#ff5fa2', '#ffc15e', '#ffe45c'],
  ['#38bdf8', '#818cf8', '#f472b6'],
  ['#34d399', '#a7f3d0', '#fef08a'],
  ['#fb7185', '#c084fc', '#60a5fa'],
  ['#ffedd5', '#fdba74', '#fb7185'],
  ['#1e293b', '#334155', '#64748b'],
];

const TODAY_SHORT = (() => {
  const d = new Date();
  const m = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${String(d.getDate()).padStart(2, '0')} ${m} ${d.getFullYear()}`;
})();

export const DEFAULT_STATE: StampState = {
  payload: {
    type: 'url',
    url: 'https://example.com',
    wifiSsid: 'Cafe_Guest',
    wifiPassword: 'freshcoffee',
    wifiEncryption: 'WPA',
    wifiHidden: false,
    upiId: 'stampcraft@upi',
    upiName: 'StampCraft Studio',
    upiAmount: '50',
    upiNote: 'Thank you!',
    vcName: 'Maya Lin',
    vcPhone: '+1 555 204 8899',
    vcEmail: 'maya@stampcraft.studio',
    vcOrg: 'StampCraft Press',
    vcUrl: 'https://example.com',
    emailTo: 'hello@example.com',
    emailSubject: 'Hey there!',
    emailBody: 'Scanned your cute stamp!',
    smsPhone: '+15551234567',
    smsMessage: 'Hi! I just scanned your stamp!',
    geoLat: '35.6762',
    geoLng: '139.6503',
    geoLabel: 'Tokyo Station',
  },
  detail: 'medium',
  ecLevel: 'H',
  art: {
    preset: 'sunset',
    customImageUrl: null,
    gradientColors: ['#ff5fa2', '#ffc15e', '#ffe45c'],
    gradientAngle: 135,
    gradientRadial: false,
    zoom: 1,
    panX: 0,
    panY: 0,
    brightness: 1,
    contrast: 1.1,
    saturation: 1.15,
    filter: 'normal',
    duotoneA: '#2340d8',
    duotoneB: '#ffcf5c',
  },
  badge: {
    mode: 'none',
    emoji: '💌',
    text: 'HI',
    logoUrl: null,
    size: 0.19,
    bg: '#ffffff',
    fg: '#17141f',
    shape: 'circle',
  },
  dots: {
    shape: 'circle',
    eyeStyle: 'rounded',
    inkColor: '#17141f',
    inkGradient: false,
    inkColor2: '#ff2f8c',
    customEyeColor: false,
    eyeColor: '#2340d8',
    dotSize: 0.72,
    scanSafety: 0.52,
    haloStyle: 'soft',
    spotlight: true,
    spotlightWidth: 0.52,
    spotlightHeight: 0.54,
    spotlightDotSize: 0.56,
    quietZone: 1.5,
  },
  stamp: {
    frame: 'stamp',
    paperColor: '#ffffff',
    paperTexture: 'clean',
    borderStyle: 'single',
    borderColor: '#17141f',
    topLabel: '',
    caption: 'scan me bestie',
    priceTag: '25¢',
    captionFont: 'Figtree',
    perforation: 9,
    tilt: true,
    postmark: {
      enabled: false,
      city: 'AIR MAIL',
      date: TODAY_SHORT,
      color: '#d12c46',
      opacity: 0.68,
      angle: -16,
      position: 'top-right',
    },
    transparentBg: false,
  },
};

export interface StarterTemplate {
  id: string;
  name: string;
  tag: string;
  state: Partial<Omit<StampState, 'payload' | 'art' | 'dots' | 'badge' | 'stamp'>> & {
    payload?: Partial<StampState['payload']>;
    art?: Partial<StampState['art']>;
    dots?: Partial<StampState['dots']>;
    badge?: Partial<StampState['badge']>;
    stamp?: Partial<Omit<StampState['stamp'], 'postmark'>> & {
      postmark?: Partial<StampState['stamp']['postmark']>;
    };
  };
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'cafe-wifi',
    name: 'Café Wi-Fi Stamp',
    tag: 'Wi-Fi',
    state: {
      payload: { type: 'wifi', wifiSsid: 'Matcha_House', wifiPassword: 'oatmilkplease', wifiEncryption: 'WPA' },
      art: { preset: 'matcha', brightness: 1.05, contrast: 1.08, saturation: 1.1 },
      dots: { shape: 'rounded', eyeStyle: 'leaf', inkColor: '#0d5745', dotSize: 0.66, scanSafety: 0.45 },
      badge: { mode: 'emoji', emoji: '🍵', size: 0.18, bg: '#fff8ea', shape: 'circle' },
      stamp: {
        frame: 'stamp',
        paperColor: '#fff8ea',
        paperTexture: 'linen',
        topLabel: 'GUEST ACCESS',
        caption: 'free wifi inside',
        priceTag: 'FREE',
        captionFont: 'Playfair Display',
        postmark: { enabled: true, city: 'CAFE PRESS', color: '#0f766e', opacity: 0.6, angle: -18 },
      },
    },
  },
  {
    id: 'upi-tip',
    name: 'UPI Chai Tip Jar',
    tag: 'UPI',
    state: {
      payload: { type: 'upi', upiId: 'chai@upi', upiName: 'Corner Chai', upiAmount: '50', upiNote: 'Masala chai' },
      art: { preset: 'citrus', saturation: 1.2 },
      dots: { shape: 'circle', eyeStyle: 'circle', inkColor: '#9c2c12', dotSize: 0.64, scanSafety: 0.48 },
      badge: { mode: 'emoji', emoji: '☕', size: 0.19, bg: '#fff1c4', shape: 'circle' },
      stamp: {
        frame: 'ticket',
        paperColor: '#fff1c4',
        paperTexture: 'grain',
        borderStyle: 'double',
        topLabel: 'INSTANT PAY',
        caption: 'buy me a chai',
        priceTag: '₹50',
        captionFont: 'Bagel Fat One',
        postmark: { enabled: false },
      },
    },
  },
  {
    id: 'airmail-sunset',
    name: 'Vintage Airmail',
    tag: 'Link',
    state: {
      payload: { type: 'url', url: 'https://example.com' },
      art: { preset: 'sunset', filter: 'vintage', saturation: 1.05 },
      dots: { shape: 'diamond', eyeStyle: 'ticket', inkColor: '#17141f', dotSize: 0.64, scanSafety: 0.42 },
      badge: { mode: 'none' },
      stamp: {
        frame: 'stamp',
        paperColor: '#fff8ea',
        paperTexture: 'grain',
        borderStyle: 'double',
        topLabel: 'PAR AVION',
        caption: 'wish you were here',
        priceTag: '45¢',
        captionFont: 'Space Mono',
        postmark: { enabled: true, city: 'TOKYO JP', color: '#d12c46', opacity: 0.72, angle: -15 },
      },
    },
  },
  {
    id: 'polaroid-cherries',
    name: 'Cherry Polaroid',
    tag: 'Link',
    state: {
      payload: { type: 'url', url: 'https://example.com' },
      art: { preset: 'cherries', contrast: 1.12, saturation: 1.2 },
      dots: { shape: 'heart', eyeStyle: 'circle', inkColor: '#b3124c', dotSize: 0.68, scanSafety: 0.44 },
      badge: { mode: 'none' },
      stamp: {
        frame: 'polaroid',
        paperColor: '#ffe0ec',
        paperTexture: 'clean',
        borderStyle: 'single',
        topLabel: '',
        caption: 'summer playlist',
        priceTag: '♥',
        captionFont: 'Playfair Display',
        postmark: { enabled: false },
      },
    },
  },
  {
    id: 'disco-sticker',
    name: 'Disco Die-Cut',
    tag: 'Event',
    state: {
      payload: { type: 'url', url: 'https://example.com' },
      art: { preset: 'disco', saturation: 1.25 },
      dots: {
        shape: 'sparkle',
        eyeStyle: 'rounded',
        inkColor: '#2340d8',
        inkGradient: true,
        inkColor2: '#b3124c',
        dotSize: 0.7,
        scanSafety: 0.5,
      },
      badge: { mode: 'emoji', emoji: '🪩', size: 0.19, bg: '#ffffff', shape: 'circle' },
      stamp: {
        frame: 'sticker',
        paperColor: '#efe4ff',
        paperTexture: 'clean',
        borderStyle: 'dashed',
        topLabel: 'ADMIT ONE',
        caption: 'afterparty link',
        priceTag: 'VIP',
        captionFont: 'Bagel Fat One',
        postmark: { enabled: false },
      },
    },
  },
  {
    id: 'wave-vcard',
    name: 'Studio vCard',
    tag: 'vCard',
    state: {
      payload: { type: 'vcard', vcName: 'Maya Lin', vcOrg: 'StampCraft', vcEmail: 'hi@example.com' },
      art: { preset: 'wave' },
      dots: { shape: 'pixel', eyeStyle: 'square', inkColor: '#17141f', dotSize: 0.68, scanSafety: 0.46 },
      badge: { mode: 'text', text: 'ML', size: 0.18, bg: '#dfeeff', fg: '#17141f', shape: 'rounded' },
      stamp: {
        frame: 'arch',
        paperColor: '#dfeeff',
        paperTexture: 'linen',
        borderStyle: 'single',
        topLabel: 'CONTACT',
        caption: 'save my card',
        priceTag: 'PRO',
        captionFont: 'Space Mono',
        postmark: { enabled: false },
      },
    },
  },
];

export function applyTemplate(base: StampState, tpl: StarterTemplate): StampState {
  return {
    ...base,
    ...tpl.state,
    payload: { ...base.payload, ...(tpl.state.payload || {}) },
    art: { ...base.art, ...(tpl.state.art || {}) },
    badge: { ...base.badge, ...(tpl.state.badge || {}) },
    dots: { ...base.dots, ...(tpl.state.dots || {}) },
    stamp: {
      ...base.stamp,
      ...(tpl.state.stamp || {}),
      postmark: {
        ...base.stamp.postmark,
        ...(tpl.state.stamp?.postmark || {}),
      },
    },
  };
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const SURPRISE_CAPTIONS = [
  'scan me bestie',
  'link in stamp',
  'special delivery',
  'you got mail!',
  'tap or scan',
  'handle w/ care',
  'certified cute',
  'secret link',
  'priority mail',
  'good vibes only',
];

const SURPRISE_TAGS = ['25¢', '₹10', '99¢', 'AIR', 'VIP', 'NEW', '50¢', '♥', '1ST', 'WOW'];
const SURPRISE_TOP = ['', 'AIR MAIL', 'PAR AVION', 'FIRST CLASS', 'LIMITED', 'EXPRESS'];
const SURPRISE_CITIES = ['AIR MAIL', 'TOKYO JP', 'PARIS FR', 'MUMBAI IN', 'NYC USA', 'SEOUL KR'];

export function createSurpriseState(prev: StampState): StampState {
  const artPool: ArtPreset[] = [
    'sunset', 'daisy', 'cherries', 'wave', 'disco', 'matcha', 'citrus', 'gradient',
  ];
  const preset = pick(artPool);
  const shape = pick<DotShape>(['circle', 'rounded', 'square', 'diamond', 'sparkle', 'heart']);
  const eyeStyle = pick<EyeStyle>(['rounded', 'square', 'circle', 'leaf', 'ticket']);
  const frame = pick<FrameMode>(['stamp', 'polaroid', 'ticket', 'sticker', 'arch']);
  const ink = pick(INK_SWATCHES).color;
  const ink2 = pick(INK_SWATCHES).color;
  const paper = pick(PAPER_SWATCHES).color;
  const font = pick<CaptionFont>(['Figtree', 'Bagel Fat One', 'Space Mono', 'Playfair Display']);
  const grad = pick(GRADIENT_PRESETS);
  const usePostmark = Math.random() > 0.45;
  const useBadge = Math.random() > 0.55;

  return {
    ...prev,
    art: {
      ...prev.art,
      preset: prev.art.preset === 'custom' && Math.random() > 0.5 ? 'custom' : preset,
      gradientColors: grad,
      gradientAngle: Math.floor(Math.random() * 12) * 30,
      gradientRadial: Math.random() > 0.65,
      filter: Math.random() > 0.7 ? pick(['vintage', 'pop']) : 'normal',
      saturation: 1.05 + Math.random() * 0.25,
      contrast: 1.05 + Math.random() * 0.15,
    },
    badge: {
      ...prev.badge,
      mode: useBadge ? 'emoji' : 'none',
      emoji: pick(BADGE_EMOJIS),
      bg: paper,
      shape: pick(['circle', 'rounded']),
    },
    dots: {
      ...prev.dots,
      shape,
      eyeStyle,
      inkColor: ink,
      inkGradient: Math.random() > 0.65 && ink !== ink2,
      inkColor2: ink2,
      customEyeColor: Math.random() > 0.7,
      eyeColor: pick(INK_SWATCHES).color,
      dotSize: Number((0.58 + Math.random() * 0.18).toFixed(2)),
      scanSafety: Number((0.36 + Math.random() * 0.2).toFixed(2)),
      spotlight: !useBadge && Math.random() > 0.25,
      spotlightDotSize: Number((0.42 + Math.random() * 0.14).toFixed(2)),
    },
    stamp: {
      ...prev.stamp,
      frame,
      paperColor: paper,
      paperTexture: pick(['clean', 'grain', 'linen']),
      borderStyle: pick(['single', 'double', 'dashed']),
      topLabel: pick(SURPRISE_TOP),
      caption: pick(SURPRISE_CAPTIONS),
      priceTag: pick(SURPRISE_TAGS),
      captionFont: font,
      perforation: Math.floor(7 + Math.random() * 5),
      postmark: {
        ...prev.stamp.postmark,
        enabled: usePostmark,
        city: pick(SURPRISE_CITIES),
        color: pick(POSTMARK_SWATCHES).color,
        angle: -22 + Math.floor(Math.random() * 14),
        position: pick(['top-right', 'bottom-right']),
      },
    },
  };
}
