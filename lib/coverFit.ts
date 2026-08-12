/**
 * coverFit.ts
 * Reusable "cover-fit draw" utility for HTML5 Canvas.
 *
 * Behaviour: scales the source image so it fully covers the target rectangle
 * (like CSS `object-fit: cover`), centered, cropping the overflow.
 * Never stretches or squishes — aspect ratio of the source is always preserved.
 *
 * Works correctly for portrait, landscape, and square source images.
 */

export interface CoverFitRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Draws `image` into the `target` rectangle on `ctx` using cover-fit logic.
 *
 * @param ctx     - 2D canvas rendering context
 * @param image   - source image (HTMLImageElement or ImageBitmap)
 * @param target  - destination rectangle on the canvas
 */
export function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | ImageBitmap,
  target: CoverFitRect
): void {
  const srcW = 'naturalWidth' in image ? image.naturalWidth : image.width;
  const srcH = 'naturalHeight' in image ? image.naturalHeight : image.height;
  const { x, y, width: dstW, height: dstH } = target;

  // Scale factor: whichever axis needs to scale UP more wins
  const scale = Math.max(dstW / srcW, dstH / srcH);

  // Scaled source dimensions
  const scaledW = srcW * scale;
  const scaledH = srcH * scale;

  // Offset so the scaled image is centered inside the target rect
  const offsetX = (dstW - scaledW) / 2;
  const offsetY = (dstH - scaledH) / 2;

  // Clip to target rect so overflow is hidden
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, dstW, dstH);
  ctx.clip();

  ctx.drawImage(image, x + offsetX, y + offsetY, scaledW, scaledH);

  ctx.restore();
}

// ─── Test cases (run in browser console or a unit test harness) ─────────────

/**
 * Runs a set of assertion-style sanity checks against the cover-fit maths.
 * Returns an array of { label, passed, detail } results.
 *
 * Usage (browser console inside the app):
 *   import { runCoverFitTests } from '@/lib/coverFit';
 *   console.table(runCoverFitTests());
 */
export function runCoverFitTests(): Array<{ label: string; passed: boolean; detail: string }> {
  function computeCoverFit(
    srcW: number, srcH: number, dstW: number, dstH: number
  ): { scaledW: number; scaledH: number; offsetX: number; offsetY: number } {
    const scale = Math.max(dstW / srcW, dstH / srcH);
    const scaledW = srcW * scale;
    const scaledH = srcH * scale;
    const offsetX = (dstW - scaledW) / 2;
    const offsetY = (dstH - scaledH) / 2;
    return { scaledW, scaledH, offsetX, offsetY };
  }

  const results = [];

  // Case 1: Tall portrait photo (e.g. iPhone selfie 3:4) into a square slot
  {
    const { scaledW, scaledH } = computeCoverFit(900, 1200, 400, 400);
    const coversSlot = scaledW >= 400 && scaledH >= 400;
    const aspectPreserved = Math.abs(scaledW / scaledH - 900 / 1200) < 0.001;
    results.push({
      label: 'Portrait (3:4) → Square slot',
      passed: coversSlot && aspectPreserved,
      detail: `scaledW=${scaledW.toFixed(1)}, scaledH=${scaledH.toFixed(1)}`,
    });
  }

  // Case 2: Wide landscape photo (16:9) into a square slot
  {
    const { scaledW, scaledH } = computeCoverFit(1920, 1080, 400, 400);
    const coversSlot = scaledW >= 400 && scaledH >= 400;
    const aspectPreserved = Math.abs(scaledW / scaledH - 1920 / 1080) < 0.001;
    results.push({
      label: 'Landscape (16:9) → Square slot',
      passed: coversSlot && aspectPreserved,
      detail: `scaledW=${scaledW.toFixed(1)}, scaledH=${scaledH.toFixed(1)}`,
    });
  }

  // Case 3: Square source into a wide landscape slot
  {
    const { scaledW, scaledH } = computeCoverFit(800, 800, 600, 300);
    const coversSlot = scaledW >= 600 && scaledH >= 300;
    const aspectPreserved = Math.abs(scaledW / scaledH - 1) < 0.001;
    results.push({
      label: 'Square → Wide landscape slot',
      passed: coversSlot && aspectPreserved,
      detail: `scaledW=${scaledW.toFixed(1)}, scaledH=${scaledH.toFixed(1)}`,
    });
  }

  // Case 4: Extreme panorama (32:1) into portrait slot
  {
    const { scaledW, scaledH } = computeCoverFit(3200, 100, 200, 600);
    const coversSlot = scaledW >= 200 && scaledH >= 600;
    results.push({
      label: 'Extreme panorama (32:1) → Portrait slot',
      passed: coversSlot,
      detail: `scaledW=${scaledW.toFixed(1)}, scaledH=${scaledH.toFixed(1)}`,
    });
  }

  // Case 5: Extreme tall (1:32) into landscape slot
  {
    const { scaledW, scaledH } = computeCoverFit(100, 3200, 600, 200);
    const coversSlot = scaledW >= 600 && scaledH >= 200;
    results.push({
      label: 'Extreme tall (1:32) → Landscape slot',
      passed: coversSlot,
      detail: `scaledW=${scaledW.toFixed(1)}, scaledH=${scaledH.toFixed(1)}`,
    });
  }

  // Case 6: Source exactly matches dest — no-op case
  {
    const { scaledW, scaledH, offsetX, offsetY } = computeCoverFit(400, 400, 400, 400);
    results.push({
      label: 'Exact match (no scaling needed)',
      passed: scaledW === 400 && scaledH === 400 && offsetX === 0 && offsetY === 0,
      detail: `scaledW=${scaledW}, scaledH=${scaledH}, offsetX=${offsetX}, offsetY=${offsetY}`,
    });
  }

  return results;
}
