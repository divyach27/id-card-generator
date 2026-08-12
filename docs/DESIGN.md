# HH Goa 2026 Builder ID Card Generator — Design Reference & Plan

## Brand colors
| Role | Hex (approx) | Usage |
|---|---|---|
| Background | `#0B4A38` | Deep forest/pine green — the base of everything |
| Primary accent | `#F5D91B` | Egg-yolk yellow — headline type, sun, key UI accents |
| Secondary accent | `#E91E8C` | Hot magenta/pink — badges, tags, sticker elements |
| Text/linework | `#FFFFFF` | Body copy, illustration outlines |
| Shadow | `#000000` | Hard offset drop-shadow behind yellow headline type only — never soft/blurred |
| Scenery (use sparingly) | `#C1602E` | Terracotta roof-tile orange — illustration detail, not a UI color |

Don't introduce colors outside this set. No gradients — the site is flat color blocks, not sunset gradients (correcting my earlier guess from before I'd seen the real site).

## Typography
- **Display serif** — tall, high-contrast, thick-thin stroke (fashion-editorial feel). Used only for big headline moments ("HACKER HOUSE", "Everything Intentional"). Always yellow or white fill, paired with a hard black offset shadow (offset by a few px down-right, no blur). Closest free equivalents: Playfair Display (bold/black weight) or Fraunces at high optical size — both have the tall condensed high-contrast look. Pick one and commit; don't mix.
- **Blocky monospace/pixel font** — everything else: labels, dates, nav, body copy, the day-schedule cards. Closest free equivalents: Space Mono, JetBrains Mono, or a true pixel font like Press Start 2P (Press Start 2P reads more "8-bit" than the site's mono, which looks more like a clean terminal font — Space Mono or JetBrains Mono is the safer match).

The contrast between these two fonts (editorial serif vs. terminal mono) is the brand voice. Never use the serif for small text or the mono for headlines.

## Visual motifs (in priority order)
- **Checkerboard trim border (red/white)** — Goan-Portuguese Azulejo tile pattern, seen on the APPLY button. This is the single most distinctly-Goa element on the site and should frame the photo slot or the whole card edge.
- **Sticker/badge treatment** — the pink "गोवा" Devanagari badge: tilted a few degrees, outlined, drop-shadowed, overlapping whatever it sits on top of. Model the "Builder Title" element on this.
- **Hanging-tag card shape** — the day-schedule cards (yellow/pink alternating rectangles "hanging" from a bamboo pole by string).
- **Flat illustrated beach scene (optional)** — thick black-outline palm silhouettes, radiating sun, white wave squiggles, striped umbrella.

## Layout concept — Solo ID card (1200×1200, square)
- Full-bleed forest-green background.
- Checkerboard border framing the photo slot.
- Photo slot: large, roughly center-upper, cover-fit cropped, checkerboard-framed.
- "HH GOA 2026" wordmark in the display serif (yellow, black offset shadow) below or above the photo.
- Date line "GOA, INDIA · 28–31 OCT 2026" in the mono font, small, under the wordmark.
- Name + Stack/Role in mono font, below the photo.
- Builder Title as a tilted pink sticker badge, overlapping the bottom corner of the photo or the card edge.
- Small palm/sun illustration accents in one or two corners only, kept subtle.

## Layout concept — Squad/combined frame (same generator, multi-photo)
- Same background, wordmark, checkerboard border treatment, and date line as solo mode.
- 2–4 photo slots arranged in a row or 2×2 grid, each individually cover-fit and checkerboard-framed.
- One shared team/squad name field in mono font, replacing individual name/role.
- No per-person builder title in this mode, optionally one shared "squad title" sticker badge.

## Project plan
Stack: Next.js (App Router) + TypeScript, deployed on Vercel. Native HTML5 Canvas for compositing (no canvas library needed). heic2any for iPhone photo conversion. @vercel/blob for public image storage (needed only for the X link-preview fallback, not for the main generation flow).

### File structure
```
/app
  /page.tsx                 → main flow: upload → fields → result
  /api/upload-share-image   → route: accepts generated PNG, stores it, returns public URL
  /id/[id]/page.tsx         → dynamic OG share page (meta tags point at stored PNG)
/components
  /UploadStep.tsx
  /FieldsStep.tsx           → name, stack/role, mode toggle (solo/squad)
  /CardCanvas.tsx           → shared renderer, takes a "layout" param (solo | squad)
  /ResultStep.tsx           → download + share buttons
/lib
  /coverFit.ts              → the cover-fit crop math, shared by solo and squad
  /builderTitles.ts         → the title string array + picker
  /heicConvert.ts
/docs
  /DESIGN.md                → this file
  /README.md
```

### Build order
1. Scaffold + deps + blank deploy live
2. Upload handling + HEIC conversion + cover-fit engine, proven with a placeholder card
3. Solo card renderer with full branding
4. Squad/combined frame mode, reusing the Part 3 renderer with a layout param
5. Download + Share-to-X (Web Share API primary, OG-image link fallback)
6. Mobile pass + visual QA against the reference screenshots
7. README + this file, filled in with whatever changed during the build
