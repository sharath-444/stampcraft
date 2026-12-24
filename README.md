<div align="center">

```
  ╔═══════════════════════════════════╗
  ║   ┌───┐                     ┌───┐ ║
  ║   │ ■ │    S T A M P        │ ■ │ ║
  ║   └───┘     C R A F T       └───┘ ║
  ║                                   ║
  ║   boring QR in, cute stamp out    ║
  ║   ─────────────────────────  25¢  ║
  ╚═══════════════════════════════════╝
```

# StampCraft · QR Stamp Studio

**Turn any link, Wi-Fi login, UPI payment, contact card, or pin into a scannable piece of mail art — 100% in your browser.**

![Client-side](https://img.shields.io/badge/100%25-client--side-ff5fa2?style=for-the-badge&labelColor=17141f)
![Zero Tracking](https://img.shields.io/badge/zero-uploads%20%2F%20tracking-ffe45c?style=for-the-badge&labelColor=17141f)
![Stack](https://img.shields.io/badge/React%20%2B%20Vite-TypeScript-9ef0c8?style=for-the-badge&labelColor=17141f)
![Export](https://img.shields.io/badge/Export-PNG%20·%20SVG%20·%20PDF-dbc6ff?style=for-the-badge&labelColor=17141f)

</div>

---

## Why StampCraft?

Most QR generators hand you a lifeless black-and-white square and ask you to pay for a "dynamic" redirect. **StampCraft** stamps static, permanent QR codes directly onto illustrated postage stamps, polaroids, event tickets, die-cut stickers, and arch cards — complete with perforated teeth, vintage cancellation postmarks, and a live decoder that actually *proves* your stamp scans before you print it.

Everything runs locally in your browser. Your photos, Wi-Fi passwords, UPI IDs, and links never leave your machine.

---

## What's Inside the Studio

| Station | What You Can Do |
| :--- | :--- |
| **Content** | Build 7 smart static QR types: **Link / Text**, **Wi-Fi**, **UPI Pay**, **Contact Card (vCard)**, **Email**, **Call / SMS**, and **Location Pin**. Plus **Import boring QR** to drop in an existing QR image and restyle it. |
| **Live Scan Checker** | Real-time in-browser **`jsQR` decoder** inspects the actual rendered artwork and displays `Scannable` / `Tricky` / `Hard to scan`, Ink Contrast & Finder scores, exact decoded text, and one-click **Auto-Fix Scannability**. |
| **Art Studio** | 8 procedural artworks (**Sunset**, **Daisy**, **Cherries**, **Wave**, **Disco**, **Matcha**, **Citrus**, **Noir**), a 3-stop linear/radial **Gradient Maker**, image upload/drag-drop/clipboard paste, **direct drag-to-pan & scroll-to-zoom** right on the stamp, 5 color filters (`Normal`, `Vintage`, `B&W`, `Duotone`, `Pop`), and a **center sticker badge** (Emoji, monogram, or custom logo). |
| **Dots & Eyes** | 7 dot shapes (**Dots**, **Soft**, **Squares**, **Diamonds**, **Sparkles**, **Hearts**, **Pixels**), 5 finder eye styles (**Rounded**, **Square**, **Circle**, **Leaf**, **Ticket**), crisp white-backed 5×5 alignment eyes, gradient ink, custom color pickers, quiet zone control, halo styles, and center art spotlight sliders. |
| **Frames & Postmark** | 6 frame styles (**Stamp**, **Polaroid**, **Ticket**, **Sticker**, **Arch**, **Code only** with transparent export), 4 paper textures (`Clean`, `Grain`, `Linen`, `Kraft`), 4 border styles, 4 caption fonts, top label + caption + price tag, and a rotatable **vintage postmark ink seal**. |
| **Vault & Themes** | Save unlimited stamps locally in your browser with live thumbnails, load/duplicate/delete, import/export JSON collections, jumpstart from 6 **Starter Templates**, switch between 4 desk surfaces (`Butter`, `Mint`, `Lilac`, `Slate`), and toggle **Dark Studio Mode**. |
| **Print & Export** | `1×` / `2×` / `4×` PNG, true vector **SVG**, one-click clipboard **Copy**, and a multi-mode **PDF Print Sheet** generator (`A4` / `US Letter`, custom widths & gaps, cut marks, optional title header) that can repeat one stamp, print a single standalone stamp, **mix designs from Vault**, or **bulk-generate unique stamps from a pasted list / CSV**. |

---

## Shortcuts & Tactile Tricks

- **Drag & drop** (or **`Ctrl/Cmd + V`** paste) any photo anywhere on the yellow desk to drop it inside the stamp.
- **Hold & drag** right on the stamp preview to reposition your photo; **scroll** over it to zoom.
- **`Ctrl/Cmd + Z`** to Undo and **`Ctrl/Cmd + Shift + Z`** to Redo across up to 50 steps.
- Hit **Surprise me** when you want an instant remixed stamp.

---

## Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/sharath-444/stampcraft.git
cd stampcraft

# 2. Install dependencies
npm install

# 3. Start the studio
npm run dev
```

To build for production (ready for Vercel, Netlify, Cloudflare Pages, or any static host):

```bash
npm run build
npm run preview
```

---

## Project Layout

```text
src/
├── App.tsx                 # Studio shell, desk interactions, history & exports
├── payload.ts              # 7 smart QR payload builders (URL, Wi-Fi, UPI, vCard, ...)
├── qrEngine.ts             # qrcode-generator matrix + live jsQR scanability verifier
├── artworks.ts             # 8 procedural artworks, gradient builder & photo filters
├── renderer.ts             # High-res Canvas renderer (frames, postmark, dots & eyes)
├── svgExport.ts            # Vector SVG exporter with embedded processed artwork
├── pdfExport.ts            # jsPDF sheet builder (single, repeat, Vault mix, bulk CSV)
├── presets.ts              # Swatches, templates, defaults & Surprise me generator
├── styles.css              # Neo-brutalist theme tokens (light/dark + 4 desk surfaces)
└── components/
    ├── ContentTab.tsx
    ├── ArtTab.tsx
    ├── DotsTab.tsx
    ├── StampTab.tsx
    ├── PrintModal.tsx
    ├── VaultModal.tsx
    └── ScanModal.tsx
```

---

## Tech Stack

- **React 18** + **TypeScript** + **Vite 6**
- **[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)** — deterministic static QR matrices (Versions 1–20, EC `L/M/Q/H`)
- **[jsQR](https://github.com/cozmo/jsQR)** — in-browser QR decoding for live scanability verification & QR image import
- **[jsPDF](https://github.com/parallax/jsPDF)** — multi-page printable stamp sheets & bulk CSV PDFs
- **[lucide-react](https://lucide.dev/)** — studio iconography

---

<div align="center">

Made with ❤️ by [**@_sharath._.07**](https://www.instagram.com/_sharath._.07)

*No backend. No accounts. Just cute scannable mail.*

</div>
