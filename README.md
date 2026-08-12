# HH Goa 2026 — Builder ID Card Generator
 
A web tool that turns any uploaded photo into a branded HH Goa 2026 builder ID card — or a combined squad frame for your whole team — ready to download and share on X.
 
**Live link:** `[add your deployed Vercel URL here]`
 
---
 
## Why this exists
 
[HH Goa 2026](https://hhgoa.com/) is a hacker house/hackathon happening 28–31 Oct 2026 in Goa, India, run by 2:47 PM Studio. As part of their shortlisting process, they set an open build task: create a photo-frame or ID-card generator that's unmistakably *this* event's brand, not a generic "logo pasted on a badge" tool — and that people can actually use and share in one sitting, with no login wall and no waiting around.
 
This project is that submission. Instead of a static frame overlay (Format A in the brief), it goes with the ID-card route (Format B): a full event badge with your photo, name, role, and a bit of personality baked in via a randomly generated "builder title" — plus a second mode that combines a whole team into one shared card, which the actual task page calls out as a requirement beyond the base brief.
 
The goal wasn't just "meets the checklist" — it was to actually look like it belongs on hhgoa.com. The brand reference in [`/docs/DESIGN.md`](./docs/DESIGN.md) was pulled directly from screenshots of the live site: the forest-green base, the high-contrast drop-shadowed headline serif, the blocky terminal mono for body copy, and — the detail that actually makes this feel Goan rather than generically tropical — the red-and-white checkerboard trim that echoes traditional Azulejo tilework, borrowed from the site's own "APPLY" button styling.
 
---
 
## What it does
 
1. **Upload a photo** — jpg, png, or HEIC straight off an iPhone. No manual cropping required; the tool handles portrait, landscape, and off-center photos on its own.
2. **Pick a mode** — Solo ID (you, alone) or Squad Frame (your team, together).
3. **Fill in a couple of fields** — name and stack/role for solo mode, a team name for squad mode.
4. **Get your card instantly** — the tool composites everything client-side, so there's no upload-and-wait loading screen. A "builder title" (e.g. *"ships fast, breaks nothing (usually)"*) gets picked for you automatically, with a reroll button if you want a different one.
5. **Download or share** — save a real PNG, or hit Share to X for a pre-filled caption with `#FrameInGoa` and the card either attached directly (mobile) or shown as the link preview image (desktop fallback).
There's no login, no signup gate, and nothing blocking the result behind an account — upload to shareable image in one uninterrupted pass, which was one of the harder constraints in the brief: everything after the initial upload happens in the browser, not on a server, which is what keeps it fast.
 
---
 
## Tech stack
 
- **Next.js** (App Router) + TypeScript, deployed on Vercel
- **HTML5 Canvas** for client-side image compositing — no server round-trip needed for generation
- **heic2any** for in-browser HEIC → PNG/JPEG conversion (iPhone photos)
- **Vercel Blob** for public image storage, used only for the X link-preview fallback
- **Web Share API** for direct-attach sharing on supported mobile browsers
---
 
## How it works
 
**Upload & HEIC handling** — iPhones default to saving photos as HEIC, which almost no browser other than Safari can decode directly into a canvas or `<img>`. So the very first thing that happens on upload is a HEIC check by file extension/MIME type; if it matches, the file is converted client-side (via `heic2any`, which runs as WASM in the browser — no server involved) before anything else touches it. Everything downstream just works with a normal image from that point on.
 
**Cover-fit cropping** — Real photos are never the aspect ratio you want. Rather than stretching or squishing a photo to fit its slot on the card, the tool scales the image up until it fully covers the target rectangle and centers it, cropping off whatever spills over the edges — the same behavior as CSS `object-fit: cover`. That's what makes a random portrait selfie and a wide landscape shot both come out looking intentional instead of distorted, without asking the user to crop anything themselves first.
 
**Card rendering** — The full card — background, checkerboard photo-slot border, wordmark, the uploaded photo, name/role text, and the builder-title sticker badge — is drawn onto a single `<canvas>` element at a fixed export resolution (1200×1200). As you type into the name/role fields, the canvas redraws live so what you see in the preview is exactly what gets exported — no separate "generate" step that might look different from the preview.
 
**Download** — `canvas.toBlob()` turns the canvas into a real PNG file (not just a rendered on-screen element), which gets triggered as a browser download via a temporary `<a download>` link.
 
**Share to X** — Two paths, since there's no single API that reliably covers both mobile and desktop:
- On mobile browsers that support it, the **Web Share API** (`navigator.share` with a `files` array) opens the native share sheet with the generated PNG attached directly and the caption pre-filled — this is the ideal path, straight from browser to X app.
- As a fallback for browsers/desktops where that's not available, the generated PNG is uploaded to **Vercel Blob** to get a public URL, and a lightweight page at `/id/[id]` is served with Open Graph meta tags (`og:image`, `twitter:card`) pointing at that image. X's link-crawler reads that page's meta tags to build the tweet's preview card, so the share intent points at `/id/[id]` — not at the raw image URL, which a crawler can't render a preview from on its own.
---
 
## Project structure
 
```
/app
  /page.tsx                 → main flow: upload → fields → result
  /api/upload-share-image   → stores the generated PNG, returns a public URL
  /id/[id]/page.tsx         → dynamic OG share page for the X link preview
/components
  /UploadStep.tsx
  /FieldsStep.tsx           → name, stack/role, solo/squad mode toggle
  /CardCanvas.tsx           → shared card renderer (solo or squad layout)
  /ResultStep.tsx           → download + share buttons
/lib
  /coverFit.ts              → cover-fit crop logic, shared across modes
  /builderTitles.ts         → builder title list + picker
  /heicConvert.ts
/docs
  /DESIGN.md                → brand reference (colors, type, motifs, layout)
  /README.md                → this file
```
 
---
 
## Running locally
 
```bash
git clone https://github.com/divyach27/id-card-generator
cd id-card-generator
npm install
npm run dev
```
 
Open `http://localhost:3000`.
 
**Environment variables** (needed for the X share fallback):
```
BLOB_READ_WRITE_TOKEN=[your Vercel Blob token]
```
 
---
 
## Design reference
 
Full brand breakdown — colors, typography, and the Goan visual motifs (checkerboard Azulejo border, sticker badge, hanging-tag card shape) — lives in [`/docs/DESIGN.md`](./docs/DESIGN.md).
 
---

 
Built for **HH Goa 2026**, 28–31 Oct 2026, Goa, India.
 
