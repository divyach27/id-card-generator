'use client';

import { useEffect, useRef } from 'react';
import { drawCoverFit } from '@/lib/coverFit';
import type { UploadedImage } from './UploadStep';

// Card canvas is always 1200×1200 px (the export size)
const CARD_W = 1200;
const CARD_H = 1200;

// Photo slot geometry (within the 1200×1200 canvas)
const SLOT_X = 100;
const SLOT_Y = 120;
const SLOT_W = 1000;
const SLOT_H = 700;

// Checkerboard square size (px on the 1200px canvas)
const CB_SIZE = 20;
// Checkerboard border thickness
const CB_BORDER = CB_SIZE * 2; // 2 checker rows

interface CardCanvasProps {
  uploadedImage: UploadedImage | null;
  /** 0–1 display scale for the preview. Defaults to fitting in the container. */
  displayScale?: number;
}

/** Draw the checkerboard border around a rectangle */
function drawCheckerboardBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  size: number,
  thickness: number,
  colorA: string,
  colorB: string
): void {
  const outerX = x - thickness;
  const outerY = y - thickness;
  const outerW = w + thickness * 2;
  const outerH = h + thickness * 2;

  // Draw the full outer rect with checkers, then punch out the inner rect
  ctx.save();
  ctx.beginPath();
  // outer rect
  ctx.rect(outerX, outerY, outerW, outerH);
  // inner rect (reverse winding = cutout)
  ctx.rect(x + w, y, -w, h);
  ctx.clip('evenodd');

  // Paint checkerboard in the border band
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

export default function CardCanvas({ uploadedImage }: CardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = CARD_W;
    canvas.height = CARD_H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // ── 1. Background ─────────────────────────────────────────────────────────
    ctx.fillStyle = '#0B4A38';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // ── 2. Photo slot (or placeholder) ────────────────────────────────────────
    if (uploadedImage) {
      // Draw photo with cover-fit
      drawCoverFit(ctx, uploadedImage.element, {
        x: SLOT_X,
        y: SLOT_Y,
        width: SLOT_W,
        height: SLOT_H,
      });
    } else {
      // Placeholder slot — subtle hatched pattern
      ctx.fillStyle = '#0D5A44';
      ctx.fillRect(SLOT_X, SLOT_Y, SLOT_W, SLOT_H);

      // Dashed outline
      ctx.strokeStyle = 'rgba(245,217,27,0.3)';
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 10]);
      ctx.strokeRect(SLOT_X + 1.5, SLOT_Y + 1.5, SLOT_W - 3, SLOT_H - 3);
      ctx.setLineDash([]);

      // Placeholder icon
      ctx.fillStyle = 'rgba(245,217,27,0.25)';
      ctx.font = 'bold 80px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📷  upload photo', SLOT_X + SLOT_W / 2, SLOT_Y + SLOT_H / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    // ── 3. Checkerboard border around the photo slot ───────────────────────────
    drawCheckerboardBorder(
      ctx,
      SLOT_X, SLOT_Y, SLOT_W, SLOT_H,
      CB_SIZE, CB_BORDER,
      '#FFFFFF', '#E91E8C'  // white + hot-pink
    );

    // ── 4. HH GOA 2026 wordmark (placeholder typography) ─────────────────────
    ctx.save();
    ctx.font = 'bold 96px Georgia, serif';
    ctx.textAlign = 'center';

    // Hard black offset shadow (no blur)
    ctx.fillStyle = '#000000';
    ctx.fillText('HH GOA 2026', CARD_W / 2 + 4, SLOT_Y + SLOT_H + CB_BORDER + 90 + 4);

    // Yellow fill
    ctx.fillStyle = '#F5D91B';
    ctx.fillText('HH GOA 2026', CARD_W / 2, SLOT_Y + SLOT_H + CB_BORDER + 90);
    ctx.restore();

    // ── 5. Date line ──────────────────────────────────────────────────────────
    ctx.save();
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText(
      'GOA, INDIA · 28–31 OCT 2026',
      CARD_W / 2,
      SLOT_Y + SLOT_H + CB_BORDER + 155
    );
    ctx.restore();

    // ── 6. Name / Role placeholder fields ─────────────────────────────────────
    ctx.save();
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillText('YOUR NAME', CARD_W / 2, SLOT_Y + SLOT_H + CB_BORDER + 245);
    ctx.font = '36px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillText('Stack / Role', CARD_W / 2, SLOT_Y + SLOT_H + CB_BORDER + 300);
    ctx.restore();
  }, [uploadedImage]);

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* aspect-square ensures correct preview size before canvas paints */}
      <div className="aspect-square w-full rounded-lg overflow-hidden shadow-2xl border border-white/10">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          aria-label="ID card preview"
          role="img"
        />
      </div>
      {uploadedImage && (
        <p className="font-mono text-xs text-white/40 text-center mt-2">
          {uploadedImage.fileName}
        </p>
      )}
    </div>
  );
}
