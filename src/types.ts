export type QRType = 'url' | 'wifi' | 'upi' | 'vcard' | 'email' | 'sms' | 'geo';

export type DetailLevel = 'auto' | 'chunky' | 'medium' | 'fine';
export type ECLevel = 'L' | 'M' | 'Q' | 'H';

export type ArtPreset =
  | 'sunset'
  | 'daisy'
  | 'cherries'
  | 'wave'
  | 'disco'
  | 'matcha'
  | 'citrus'
  | 'noir'
  | 'gradient'
  | 'custom';

export type ArtFilter = 'normal' | 'vintage' | 'bw' | 'duotone' | 'pop';

export type DotShape =
  | 'circle'
  | 'rounded'
  | 'square'
  | 'diamond'
  | 'sparkle'
  | 'heart'
  | 'pixel';

export type EyeStyle = 'rounded' | 'square' | 'circle' | 'leaf' | 'ticket';
export type HaloStyle = 'soft' | 'tight' | 'box' | 'none';

export type FrameMode = 'stamp' | 'polaroid' | 'ticket' | 'sticker' | 'arch' | 'bare';
export type PaperTexture = 'clean' | 'grain' | 'linen' | 'kraft';
export type BorderStyle = 'single' | 'double' | 'dashed' | 'none';
export type CaptionFont = 'Figtree' | 'Bagel Fat One' | 'Space Mono' | 'Playfair Display';
export type DeskTheme = 'butter' | 'mint' | 'lilac' | 'slate';

export type BadgeMode = 'none' | 'emoji' | 'text' | 'logo';

export interface PayloadData {
  type: QRType;
  url: string;
  // Wi-Fi
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: 'WPA' | 'WEP' | 'nopass';
  wifiHidden: boolean;
  // UPI
  upiId: string;
  upiName: string;
  upiAmount: string;
  upiNote: string;
  // vCard
  vcName: string;
  vcPhone: string;
  vcEmail: string;
  vcOrg: string;
  vcUrl: string;
  // Email
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  // SMS
  smsPhone: string;
  smsMessage: string;
  // Geo
  geoLat: string;
  geoLng: string;
  geoLabel: string;
}

export interface ArtSettings {
  preset: ArtPreset;
  customImageUrl: string | null;
  gradientColors: [string, string, string];
  gradientAngle: number;
  gradientRadial: boolean;
  zoom: number;
  panX: number;
  panY: number;
  brightness: number;
  contrast: number;
  saturation: number;
  filter: ArtFilter;
  duotoneA: string;
  duotoneB: string;
}

export interface BadgeSettings {
  mode: BadgeMode;
  emoji: string;
  text: string;
  logoUrl: string | null;
  size: number; // 0.14 - 0.28 of QR size
  bg: string;
  fg: string;
  shape: 'circle' | 'rounded' | 'stamp';
}

export interface DotsSettings {
  shape: DotShape;
  eyeStyle: EyeStyle;
  inkColor: string;
  inkGradient: boolean;
  inkColor2: string;
  customEyeColor: boolean;
  eyeColor: string;
  dotSize: number; // 0.3 - 1.0
  scanSafety: number; // 0.0 - 0.9
  haloStyle: HaloStyle;
  spotlight: boolean;
  spotlightWidth: number; // 0.2 - 1.0
  spotlightHeight: number; // 0.2 - 1.0
  spotlightDotSize: number; // 0.15 - 1.0
  quietZone: number; // 0.5 - 3 modules
}

export interface PostmarkSettings {
  enabled: boolean;
  city: string;
  date: string;
  color: string;
  opacity: number; // 0.15 - 0.95
  angle: number; // -35 to 35 deg
  position: 'top-right' | 'bottom-right' | 'top-left';
}

export interface StampSettings {
  frame: FrameMode;
  paperColor: string;
  paperTexture: PaperTexture;
  borderStyle: BorderStyle;
  borderColor: string;
  topLabel: string;
  caption: string;
  priceTag: string;
  captionFont: CaptionFont;
  perforation: number; // 5 - 16
  tilt: boolean;
  postmark: PostmarkSettings;
  transparentBg: boolean;
}

export interface StampState {
  payload: PayloadData;
  detail: DetailLevel;
  ecLevel: ECLevel;
  art: ArtSettings;
  badge: BadgeSettings;
  dots: DotsSettings;
  stamp: StampSettings;
}

export interface QRMatrixData {
  size: number;
  version: number;
  ecLevel: ECLevel;
  modules: boolean[][];
  isFinder: boolean[][];
  isFinderCenter: boolean[][];
  isAlignment: boolean[][];
  isTiming: boolean[][];
  encodedText: string;
  overflow: boolean;
}

export interface ScanReport {
  status: 'good' | 'warn' | 'bad' | 'pending';
  decodedText: string | null;
  matches: boolean;
  contrastScore: number; // 0 - 100
  finderScore: number; // 0 - 100
  densityRisk: 'low' | 'medium' | 'high';
  message: string;
  tips: string[];
}

export interface VaultItem {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  thumbnail: string;
  state: StampState;
}

export type SheetMode = 'repeat' | 'single' | 'vault' | 'bulk';
export type SheetPaper = 'a4' | 'letter';

export interface SheetOptions {
  mode: SheetMode;
  paper: SheetPaper;
  stampWidthCm: number;
  gapCm: number;
  cutMarks: boolean;
  showTitle: boolean;
  sheetTitle: string;
  selectedVaultIds: string[];
  bulkLines: string;
}
