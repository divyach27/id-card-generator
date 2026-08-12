# 🌴 Hacker House Goa 2026 — Builder ID Card Generator

> An ultra-fast, client-side web application designed to generate high-resolution (1200×1200 px), custom-branded **Hacker House Goa 2026** Builder Badges. Built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and native **HTML5 Canvas 2D API**.

---

## 📌 Executive Summary & Purpose

### The Background
**Hacker House (HH) Goa 2026** is an exclusive gathering of builders, hackers, and creators held in Goa, India (28–31 October 2026). To build momentum, community engagement, and organic viral reach across X (formerly Twitter) and Farcaster, attendees require a distinct, visually striking **Builder ID Card** to announce their attendance.

### The Problem
Traditional image generator web apps often suffer from:
1. **Server-side Bottlenecks**: Uploading raw 12MB phone photos to a server for processing causes latency, high bandwidth costs, and privacy concerns.
2. **Device Incompatibilities**: Standard web input controls fail to render Apple **HEIC / HEIF** photos directly captured on modern iPhones.
3. **Aspect Ratio Distortion**: User photos come in various shapes (3:4 portrait, 16:9 landscape, 1:1 square, ultra-wide panoramas). Simple stretched image slots ruin photo aesthetics.
4. **Visual Inconsistency**: Generic web design breaks brand identity. The HH Goa 2026 brand relies on custom editorial typography, flat color blocks, and traditional Goan-Portuguese Azulejo tile motifs.

### The Solution
We engineered a **100% Client-Side ID Card Generation Engine**. Photos never leave the user's browser, eliminating privacy concerns and server overhead. It features automatic iPhone HEIC image conversion, smart aspect-ratio cover-fit cropping, procedural checkerboard tile rendering, and instant real-time canvas preview.

---

## 🎨 Design System & Visual Identity

The visual identity translates the official Hacker House Goa 2026 aesthetic into a digital badge generator.

### 1. Brand Color Palette
The application strictly enforces flat color blocks with high visual contrast. No soft gradients are used:

| Role | Hex Code | Usage |
|---|---|---|
| **Background Base** | `#0B4A38` | Deep Forest / Pine Green — core card & site background |
| **Primary Accent** | `#F5D91B` | Egg-Yolk Yellow — main headlines, dates, key UI focus |
| **Secondary Accent** | `#E91E8C` | Hot Magenta / Pink — badges, builder titles, checkerboard trim |
| **Text / Linework** | `#FFFFFF` | Primary body text, border highlights, icon details |
| **Hard Shadow** | `#000000` | 4px hard offset drop-shadow behind typography (no blur) |
| **Scenery Accent** | `#C1602E` | Terracotta tile orange (illustration accents only) |

### 2. Typography Pairings
The brand voice relies on a strong contrast between editorial fashion serif and raw terminal monospace:
- **Display Serif**: [`Playfair Display`](https://fonts.google.com/specimen/Playfair+Display) (Bold 700 / Black 900) — Used exclusively for big, high-impact titles like `"HH GOA 2026"`. Paired with a hard `#000000` offset shadow.
- **Terminal Monospace**: [`Space Mono`](https://fonts.google.com/specimen/Space+Mono) (Regular 400 / Bold 700) — Used for labels, date callouts, name fields, step titles, and UI buttons.

### 3. Visual Motifs
- **Goan Azulejo Checkerboard Trim**: Alternating white (`#FFFFFF`) and hot-pink (`#E91E8C`) checkerboard pattern framing the builder photo.
- **Tilted Sticker Badges**: Overlapping pink badges containing fun, randomized builder titles.

---

## 🛠 Tech Stack & Dependencies

| Technology | Purpose |
|---|---|
| **[Next.js 15 (App Router)](https://nextjs.org)** | Modern React framework for high-performance server rendering & static client hydration |
| **[TypeScript](https://www.typescriptlang.org)** | Strict static typing for canvas math, image states, and props |
| **[Tailwind CSS](https://tailwindcss.com)** | Utility-first CSS for responsive, pixel-perfect UI layouts |
| **[HTML5 Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)** | Native 2D compositing engine for pixel-exact image generation (1200×1200 output) |
| **[heic2any](https://github.com/alexcorvi/heic2any)** | Client-side conversion library for Apple HEIC/HEIF image formats |
| **[`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts)** | Zero-CLS font optimization for Playfair Display & Space Mono |

---

## 🚀 Key Features & Implementation Architecture

```
                                  USER INTERFACE (Next.js App)
                                               │
             ┌─────────────────────────────────┴─────────────────────────────────┐
             ▼                                                                   ▼
    [ UploadStep.tsx ]                                                   [ FieldsStep.tsx ]
  Drag & drop or Click                                                   Name, Role, Seed Input
             │                                                                   │
             ▼                                                                   ▼
  Format Detection (`isHeic`)                                            [ builderTitles.ts ]
  Is `.heic` / `.heif`?                                                  Deterministic Title Hash
    ├─► YES: `heicConvert.ts` (heic2any dynamic import) ──► Blob (JPEG)              │
    └─► NO : Direct File Blob ───────────────────────────► Blob                    │
             │                                                                   │
             ▼                                                                   │
    `URL.createObjectURL(blob)`                                                 │
    Decoded into `HTMLImageElement`                                              │
             │                                                                   │
             └─────────────────────────────────┬─────────────────────────────────┘
                                               ▼
                                      [ CardCanvas.tsx ]
                            HTML5 Canvas 2D Compositing (1200×1200)
                                               │
       ┌───────────────────────────────────────┼───────────────────────────────────────┐
       ▼                                       ▼                                       ▼
 1. Base Fill                         2. Cover-Fit Image                       3. Procedural Border
 `#0B4A38` background                 `drawCoverFit` math                      `drawCheckerboardBorder`
                                      Aspect ratio preserved                   `clip('evenodd')`
       │                                       │                                       │
       └───────────────────────────────────────┼───────────────────────────────────────┘
                                               ▼
                                   4. Typography & Badges
                                   Playfair Display + Space Mono
                                   Hard offset text-shadows
                                               │
                                               ▼
                                    High-Res Render Output
```

---

## 📐 Deep-Dive: Core Technical Concepts & Math

### 1. The Aspect-Ratio Cover-Fit Algorithm (`lib/coverFit.ts`)
When a user uploads a photo of arbitrary dimensions (e.g. 4000×3000 landscape or 1080×1920 portrait) into a fixed photo slot (e.g. 1000×700 px), the photo must fill the slot completely without stretching or leaving empty margins.

#### The Mathematical Formula:
$$\text{scale} = \max\left(\frac{\text{dstW}}{\text{srcW}}, \frac{\text{dstH}}{\text{srcH}}\right)$$

$$\text{scaledW} = \text{srcW} \times \text{scale}, \quad \text{scaledH} = \text{srcH} \times \text{scale}$$

$$\text{offsetX} = \frac{\text{dstW} - \text{scaledW}}{2}, \quad \text{offsetY} = \frac{\text{dstH} - \text{scaledH}}{2}$$

#### Code Implementation ([lib/coverFit.ts](file:///c:/Users/Divya%20Chaudhary/Desktop/projects/hh-goa-id-card/lib/coverFit.ts)):
```typescript
export function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | ImageBitmap,
  target: { x: number; y: number; width: number; height: number }
): void {
  const srcW = 'naturalWidth' in image ? image.naturalWidth : image.width;
  const srcH = 'naturalHeight' in image ? image.naturalHeight : image.height;
  const { x, y, width: dstW, height: dstH } = target;

  // Scale factor: whichever axis needs to scale UP more wins
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const scaledW = srcW * scale;
  const scaledH = srcH * scale;

  // Offset so scaled image is centered inside the target rectangle
  const offsetX = (dstW - scaledW) / 2;
  const offsetY = (dstH - scaledH) / 2;

  // Clip to destination slot to crop overflow
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, dstW, dstH);
  ctx.clip();

  ctx.drawImage(image, x + offsetX, y + offsetY, scaledW, scaledH);
  ctx.restore();
}
```

---

### 2. Browser HEIC Conversion Pipeline ([lib/heicConvert.ts](file:///c:/Users/Divya%20Chaudhary/Desktop/projects/hh-goa-id-card/lib/heicConvert.ts))
Apple devices default to saving photos in High Efficiency Image Format (`.heic`/`.heif`). Standard HTML5 `<canvas>` elements cannot decode HEIC files natively.

To solve this without inflating the initial page bundle size:
1. We detect HEIC extensions (`.heic`, `.heif`) or MIME types (`image/heic`, `image/heif`).
2. We dynamically load `heic2any` using dynamic `import('heic2any')`. This ensures non-iPhone users never download the heavy HEIC decoder library (~200KB).
3. The file is converted in-memory to a JPEG Blob at 92% quality and passed directly to `URL.createObjectURL()`.

```typescript
export async function convertHeic(file: File): Promise<Blob> {
  const heic2any = (await import('heic2any')).default;
  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.92,
  });
  return Array.isArray(result) ? result[0] : result;
}
```

---

### 3. Procedural Checkerboard Border Rendering ([components/CardCanvas.tsx](file:///c:/Users/Divya%20Chaudhary/Desktop/projects/hh-goa-id-card/components/CardCanvas.tsx#L29-L65))
Instead of using static border PNG assets (which distort when scaled), the checkerboard frame is drawn procedurally on the canvas using vector paths:

```typescript
function drawCheckerboardBorder(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  size: number, thickness: number,
  colorA: string, colorB: string
): void {
  const outerX = x - thickness;
  const outerY = y - thickness;
  const outerW = w + thickness * 2;
  const outerH = h + thickness * 2;

  ctx.save();
  ctx.beginPath();
  // Outer rectangle
  ctx.rect(outerX, outerY, outerW, outerH);
  // Inner rectangle (reverse winding = hole cutout via evenodd)
  ctx.rect(x + w, y, -w, h);
  ctx.clip('evenodd');

  // Tile checkerboard grid inside the clipped border region
  const cols = Math.ceil(outerW / size);
  const rows = Math.ceil(outerH / size);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? colorA : colorB;
      ctx.fillRect(outerX + col * size, outerY + row * size, size, size);
    }
  }
  ctx.restore();
}
```

---

### 4. Memory Management & Object URL Revocation
Creating `URL.createObjectURL(blob)` allocates memory in the browser's internal URL registry. If photos are repeatedly uploaded without cleaning up old object URLs, browser memory leaks occur.

In [`components/PreviewSection.tsx`](file:///c:/Users/Divya%20Chaudhary/Desktop/projects/hh-goa-id-card/components/PreviewSection.tsx#L10-L16):
```typescript
const handleImageLoaded = useCallback((img: UploadedImage) => {
  setUploadedImage((prev) => {
    // Revoke previous object URL to free browser heap memory immediately
    if (prev) URL.revokeObjectURL(prev.objectUrl);
    return img;
  });
}, []);
```

---

### 5. Builder Title Seed Hashing ([lib/builderTitles.ts](file:///c:/Users/Divya%20Chaudhary/Desktop/projects/hh-goa-id-card/lib/builderTitles.ts#L30-L36))
To assign fun builder titles (e.g. `"Serial Shipper"`, `"Vibe Architect"`, `"3 AM Deployer"`, `"Prompt Whisperer"`), we implement a deterministic string hashing algorithm based on the user's name:

```typescript
export function getTitleForSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return BUILDER_TITLES[hash % BUILDER_TITLES.length];
}
```

---

## 📁 Complete Directory & File Structure

```
hh-goa-id-card/
├── app/
│   ├── globals.css           # Global CSS variables, font definitions, base styles
│   ├── layout.tsx            # Next.js RootLayout, Google Fonts initialization
│   ├── page.tsx              # Main application page layout & header/footer
│   └── favicon.ico           # Project favicon
├── components/
│   ├── UploadStep.tsx        # Drag & drop upload dropzone, HEIC handling & state
│   ├── CardCanvas.tsx        # HTML5 Canvas rendering engine (1200×1200 compositing)
│   ├── PreviewSection.tsx    # State orchestration between upload, fields & preview
│   ├── FieldsStep.tsx        # User text inputs (Name, Stack/Role, Builder Title)
│   └── ResultStep.tsx        # Action bar (High-Res PNG Download, Share to X)
├── lib/
│   ├── coverFit.ts           # Math calculations & canvas draw for object-fit cover
│   ├── heicConvert.ts        # Client-side HEIC dynamic decoder wrapper
│   └── builderTitles.ts      # Builder title pool & deterministic hashing helper
├── docs/
│   ├── DESIGN.md             # Complete brand specification & design reference
│   └── README.md             # Sub-documentation reference
├── package.json              # Project dependencies & scripts
├── tsconfig.json             # TypeScript compiler settings
├── tailwind.config.ts        # Tailwind configuration & design token mapping
└── README.md                 # ← This file (Project Master Documentation)
```

---

## 🚦 Step-by-Step Build Log: What We Did

### Phase 1: Foundation & Setup
1. Bootstrapped a Next.js 15 project with App Router, TypeScript, and Tailwind CSS.
2. Configured `@next/font` for `Playfair Display` and `Space Mono` fonts in `app/layout.tsx`.
3. Established design system tokens (`#0B4A38` forest green, `#F5D91B` yellow, `#E91E8C` pink) in `docs/DESIGN.md` and `globals.css`.

### Phase 2: Client-Side Upload & HEIC Engine
1. Implemented a responsive drag-and-drop dropzone in `components/UploadStep.tsx`.
2. Created `lib/heicConvert.ts` with `heic2any` to enable seamless iPhone HEIC conversion inside the browser.
3. Added loading states, error boundaries, and object URL memory cleanup in `components/PreviewSection.tsx`.

### Phase 3: Canvas Rendering & Mathematical Cover-Fit Engine
1. Developed `lib/coverFit.ts` to compute aspect ratio scaling (`Math.max`), centering offsets, and canvas clipping.
2. Built unit test suite (`runCoverFitTests()`) covering portrait (3:4), landscape (16:9), square (1:1), and extreme panoramic aspect ratios.
3. Built `components/CardCanvas.tsx` with a fixed 1200×1200 pixel rendering resolution.
4. Implemented procedural Goan Azulejo checkerboard border rendering with `clip('evenodd')`.
5. Applied authentic brand typography with hard offset `#000000` text-shadows.

---

## 💻 Local Development & Setup Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher (or `pnpm` / `yarn` / `bun`)

### 1. Clone the repository & install dependencies
```bash
git clone https://github.com/your-username/hh-goa-id-card.git
cd hh-goa-id-card
npm install
```

### 2. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## 🧪 Verification & Testing

### Automated Cover-Fit Sanity Suite
You can verify the mathematical correctness of the canvas cover-fit engine by invoking `runCoverFitTests()` in the browser developer console:

```typescript
import { runCoverFitTests } from '@/lib/coverFit';
console.table(runCoverFitTests());
```

**Output Matrix**:
- `Portrait (3:4) → Square slot`: **PASSED** (Aspect ratio preserved, slot covered)
- `Landscape (16:9) → Square slot`: **PASSED** (Aspect ratio preserved, slot covered)
- `Square → Wide landscape slot`: **PASSED** (Aspect ratio preserved, slot covered)
- `Extreme panorama (32:1) → Portrait slot`: **PASSED** (Fully covered)
- `Exact match (no scaling needed)`: **PASSED** (Zero offset, exact fit)

---

## 🗺 Roadmap & Planned Enhancements

- [x] **Phase 1**: Base app structure & brand design system
- [x] **Phase 2**: Universal photo upload + HEIC browser conversion pipeline
- [x] **Phase 3**: 1200×1200 high-res canvas render engine + cover-fit math + Azulejo tile frame
- [ ] **Phase 4**: Reactive user detail input form (Name, Role, Custom Title selector)
- [ ] **Phase 5**: Squad / Combined Multi-Photo Frame Mode (2-4 builders on a single card)
- [ ] **Phase 6**: High-Res PNG Download button + Web Share API & Twitter/X direct link sharing integration

---

## 📄 License & Attribution

Designed & Developed for **Hacker House Goa 2026**.  
*Everything Intentional.*
