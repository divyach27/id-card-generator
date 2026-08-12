# HH Goa 2026 — Builder ID Generator

## Overview
This project is a web-based ID card and digital badge generator built for **Hacker House Goa 2026**. It allows attendees to upload a photo, customize their "Builder ID" with their name, role, and beach-themed digital charms, and export the result as a high-quality PNG. 

The primary goal is **viral sharing**. The application is designed to be highly engaging on mobile devices, outputting square (1:1) images optimized for Twitter/X, complete with automated Open Graph (OG) metadata previews when shared.

## How to Run Locally

### Prerequisites
- Node.js 18+
- npm or pnpm
- A Vercel Blob token (for the Twitter/X sharing feature to work)

### Setup
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the root directory and add your Vercel Blob token:
   ```env
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
   ```
   *(Note: The app will still run without this token, but the "Share to X" button will gracefully fall back to a text-only tweet without the image preview).*
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

### Deployment
This project is optimized for deployment on **Vercel**. Simply push to a GitHub repository, connect it to Vercel, and provision a **Vercel Blob** storage bucket in the project's Storage dashboard. The environment variables will be injected automatically.

---

## The User Flow

The application is heavily optimized for mobile users. The standard interaction loop looks like this:

1. **Upload**: The user taps the upload area. On mobile, this prompts the camera or camera roll. If an iPhone user uploads a HEIC photo, it is automatically converted to a browser-compatible format.
2. **Preview & Details**: As soon as the image loads, it appears in the live canvas preview. The user types their Name, Stack/Role, and Builder Title into standard text fields. The canvas updates instantly.
3. **Customize**: The user selects a frame style (e.g., Checkered, Solid) and drags-and-drops "Beach Charms" (stickers like shells and hibiscus flowers) onto their photo. 
4. **Squad Mode (Optional)**: If the user is attending with friends, they can toggle "Squad Mode", which updates the default share caption from "I built my..." to "We're going to...".
5. **Export & Share**:
   - **Download PNG**: Generates a high-res image directly on the user's device and triggers a file download.
   - **Share (Native)**: On supported mobile browsers (iOS Safari, Android Chrome), opens the OS-level share sheet with the image file directly attached.
   - **Share to X**: Uploads the image to the cloud, generates a unique share link, and opens the Twitter app with a pre-filled tweet and a rich image preview card.

---

## Architecture & Code Organization

The app is a **Next.js 14 App Router** application, heavily leveraging client-side React components for the interactive editor.

### Key Directories and Files

- **`app/page.tsx` & `layout.tsx`**
  The entry points. They load the global CSS, custom fonts (`Fraunces` and `Space Mono`), and render the main wrapper.

- **`components/PreviewSection.tsx`**
  *The Brain.* This is the primary state container. It holds the user's input variables, selected stickers, and layout states. It coordinates data flow between the form controls, the upload step, and the canvas renderer. It also handles the complex flex-ordering required to make the mobile UX intuitive.

- **`components/UploadStep.tsx`**
  Handles HTML5 Drag-and-Drop and standard file inputs. Includes the logic to detect HEIC files and trigger the client-side conversion process before passing the image blob up to the parent.

- **`components/CardCanvas.tsx`**
  *The Rendering Engine.* Instead of using standard HTML/CSS for the final image, everything is drawn natively onto a `<canvas>` context using `ctx.drawImage` and `ctx.fillText`. This guarantees that what the user sees is exactly what gets exported.

- **`components/StickerPicker.tsx` & `FrameCustomizer.tsx`**
  UI components for selecting border styles and adding interactive, draggable beach charms to the canvas.

- **`app/api/share/route.ts` & `app/id/[id]/page.tsx`**
  *The Sharing Backend.* The API route accepts a `multipart/form-data` upload and saves it to Vercel Blob. The dynamic `[id]` page is a minimal HTML route that serves the required `<meta property="og:image">` tags so Twitter's scraper can display the image card in the timeline.

---

## Non-Obvious Technical Decisions & The "Why"

### 1. Client-Side HEIC Conversion
**Why not let the backend handle it?**
Modern iPhones shoot in HEIC format, which standard HTML `<canvas>` and `<img>` tags cannot render. Sending a 15MB HEIC file to a serverless backend over a cellular network is slow, costs money in bandwidth, and risks hitting Vercel's execution timeouts. By using `heic2any` on the client, we offload the processing power to the user's A-series chip, saving bandwidth and keeping the backend entirely out of the standard generation loop.

### 2. Canvas Native Drawing vs. HTML-to-Image Libraries
**Why write complex `ctx` math instead of using `html2canvas`?**
Libraries that convert DOM nodes to images are notoriously brittle. They frequently fail on mobile Safari, struggle with custom web fonts (causing text to render as fallback sans-serif), and miscalculate CSS `border-radius`. Drawing directly to a 2D Canvas context requires writing layout math manually, but guarantees a 100% pixel-perfect, instantaneous PNG export across every browser in existence.

### 3. "Cover-Fit" Image Calculation
**Why does the canvas math look so complicated for drawing the photo?**
If a user uploads a 16:9 landscape photo or a 9:16 vertical selfie, naïvely drawing it into a 1200x1200px square will stretch and squish their face. The math in `CardCanvas.tsx` calculates the aspect ratio (`Math.max(renderW / imgW, renderH / imgH)`) to perform a proper "CSS `object-fit: cover`" crop inside the canvas context, ensuring portraits always look professional.

### 4. The Vercel Blob Share Backend
**Why do we need a backend at all if everything happens in the browser?**
When a user clicks "Share to X", we could just generate a `blob:` URL, but Twitter's link scraper is an automated bot. It does not execute JavaScript and cannot access local browser memory. To get a rich image preview (a Twitter Card) to appear in a tweet, we **must** provide a public HTTPS URL pointing to an HTML page with Open Graph `<meta>` tags. Therefore, the client uploads the finalized PNG to Vercel Blob, gets a unique ID (`/id/abc123`), and we send *that* URL to Twitter.

### 5. UI Thread Yielding during Upload
**Why is there a random 50ms `setTimeout` in the upload logic?**
WebAssembly-based libraries like `heic2any` are synchronous and block the browser's main thread. If we update React state to "Converting..." and immediately start the conversion, the browser freezes before the screen can paint the new text. Yielding the thread for 50ms allows the browser to paint the pulsing "Converting HEIC" UI, turning a frustrating "frozen screen" into a smooth loading experience.

---

## Known Limitations & Future Improvements

1. **Main Thread Blocking**: While we yield the thread so the UI paints the loading state, the actual HEIC conversion still blocks the main thread. A user cannot scroll the page while an iPhone photo is converting. Moving `heic2any` into a Web Worker would make the UI buttery smooth during processing.
2. **Sticker Manipulation**: The sticker engine allows dragging and deleting (via right-click/long press), but lacks pinch-to-zoom or rotate gestures on mobile. Currently, stickers spawn at a fixed scale and rotation.
3. **Canvas Performance on Low-End Devices**: Drawing a 1200x1200px canvas with high-res uploaded images and multiple transparency layers (stickers) is fast on modern phones, but could drop frames on older Android devices during fast text typing. We mitigated this by throttling the text input redraws to 150ms.
