'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { drawCoverFit } from '@/lib/coverFit';
import type { UploadedImage } from './UploadStep';
import {
  type FrameSettings,
  type ActiveSticker,
  type FrameStyle,
  STICKER_CATALOG,
} from '@/lib/stickerData';
import { getStickerImage } from '@/lib/stickerLoader';

// ── Canvas export resolution ────────────────────────────────────────────────
const CARD_W = 1200;
const CARD_H = 1200;

// ── Brand colors ────────────────────────────────────────────────────────────
const COL_BG = '#0B4A38';
const COL_YELLOW = '#F5D91B';
const COL_PINK = '#E91E8C';
const COL_WHITE = '#FFFFFF';
const COL_BLACK = '#000000';
const COL_BG_DARK = '#083D2E';

// ── Portrait Photo Slot Geometry (No overlap with top date line) ────────────
const SLOT_W = 640;
const SLOT_H = 520; // Reduced height to ensure generous distance between frame and text section
const SLOT_X = (CARD_W - SLOT_W) / 2; // 280
const SLOT_Y = 215;

// ── Checkerboard config for photo frame ────────────────────────────────────
const CB_SIZE = 16;
const CB_BORDER = CB_SIZE * 2; // 32px border -> top border starts at 230 - 32 = 198px

// ── Fonts ──────────────────────────────────────────────────────────────────
const FONT_DISPLAY = '"Playfair Display", Georgia, serif';
const FONT_MONO = '"Space Mono", "Courier New", monospace';

export interface CardCanvasProps {
  uploadedImage: UploadedImage | null;
  name: string;
  role: string;
  builderTitle: string;
  fontsReady: boolean;
  frameSettings: FrameSettings;
  activeStickers: ActiveSticker[];
  onUpdateSticker: (updated: ActiveSticker) => void;
  onRemoveSticker: (id: string) => void;
  onReorderSticker?: (id: string, dir: 'front' | 'back') => void;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
}

// ── Beach scene illustration helpers ────────────────────────────────────────

function drawSun(ctx: CanvasRenderingContext2D) {
  const cx = 1060;
  const cy = 100;
  const rayCount = 16;
  const innerR = 30;
  const outerR = 80;

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = COL_YELLOW;
  ctx.lineWidth = 3;

  for (let i = 0; i < rayCount; i++) {
    const angle = (Math.PI * 2 * i) / rayCount;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.stroke();
  }

  ctx.fillStyle = COL_YELLOW;
  ctx.globalAlpha = 0.15;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPalm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flip: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-scale, scale);
  else ctx.scale(scale, scale);

  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = COL_WHITE;
  ctx.lineWidth = 4 / scale;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-15, -80, 5, -160);
  ctx.stroke();

  const fronds = [
    { cp1x: 40, cp1y: -200, cp2x: 90, cp2y: -180, ex: 120, ey: -140 },
    { cp1x: 20, cp1y: -210, cp2x: 60, cp2y: -220, ex: 100, ey: -210 },
    { cp1x: -10, cp1y: -200, cp2x: -60, cp2y: -190, ex: -80, ey: -150 },
    { cp1x: -5, cp1y: -210, cp2x: -50, cp2y: -230, ex: -70, ey: -220 },
    { cp1x: 10, cp1y: -210, cp2x: 30, cp2y: -250, ex: 20, ey: -260 },
  ];

  for (const f of fronds) {
    ctx.beginPath();
    ctx.moveTo(5, -160);
    ctx.bezierCurveTo(f.cp1x, f.cp1y, f.cp2x, f.cp2y, f.ex, f.ey);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWaves(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = COL_WHITE;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';

  for (let row = 0; row < 3; row++) {
    const baseY = 1130 + row * 22;
    ctx.beginPath();
    for (let x = 60; x < CARD_W - 60; x += 40) {
      const yOff = Math.sin((x + row * 30) * 0.08) * 8;
      if (x === 60) ctx.moveTo(x, baseY + yOff);
      else ctx.lineTo(x, baseY + yOff);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/** Draw the single photo frame around the vertical photo slot */
function drawPhotoFrame(
  ctx: CanvasRenderingContext2D,
  frameSettings: FrameSettings
) {
  const { style, colorMode, primaryColor, secondaryColor, gradientColor1, gradientColor2, opacity } = frameSettings;
  const size = CB_SIZE;
  const thickness = CB_BORDER;

  const outerX = SLOT_X - thickness;
  const outerY = SLOT_Y - thickness;
  const outerW = SLOT_W + thickness * 2;
  const outerH = SLOT_H + thickness * 2;

  ctx.save();
  ctx.globalAlpha = (opacity ?? 100) / 100;

  // Primary fill / stroke setup
  let fillStyleA: string | CanvasGradient = primaryColor || '#533113';
  let fillStyleB: string | CanvasGradient = secondaryColor || '#FFFFFF';

  if (colorMode === 'gradient') {
    const grad = ctx.createLinearGradient(outerX, outerY, outerX + outerW, outerY + outerH);
    grad.addColorStop(0, gradientColor1 || '#E91E8C');
    grad.addColorStop(1, gradientColor2 || '#F5D91B');
    fillStyleA = grad;
    fillStyleB = '#FFFFFF';
  }

  if (style === 'checkerboard') {
    ctx.beginPath();
    ctx.rect(outerX, outerY, outerW, outerH);
    ctx.rect(SLOT_X + SLOT_W, SLOT_Y, -SLOT_W, SLOT_H);
    ctx.clip('evenodd');

    const cols = Math.ceil(outerW / size);
    const rows = Math.ceil(outerH / size);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? fillStyleA : fillStyleB;
        ctx.fillRect(outerX + c * size, outerY + r * size, size, size);
      }
    }
  } else if (style === 'solid') {
    ctx.beginPath();
    ctx.rect(outerX, outerY, outerW, outerH);
    ctx.rect(SLOT_X + SLOT_W, SLOT_Y, -SLOT_W, SLOT_H);
    ctx.clip('evenodd');
    ctx.fillStyle = fillStyleA;
    ctx.fillRect(outerX, outerY, outerW, outerH);
  } else if (style === 'double') {
    ctx.strokeStyle = fillStyleA;
    ctx.lineWidth = 10;
    ctx.strokeRect(outerX + 5, outerY + 5, outerW - 10, outerH - 10);
    ctx.strokeStyle = fillStyleB;
    ctx.lineWidth = 10;
    ctx.strokeRect(SLOT_X - 6, SLOT_Y - 6, SLOT_W + 12, SLOT_H + 12);
  }

  ctx.restore();
}

/** Draw the tilted builder badge */
function drawBuilderBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  ctx.font = `bold 28px ${FONT_MONO}`;
  const metrics = ctx.measureText(text);
  const textW = metrics.width;
  const padX = 28;
  const padY = 16;
  const badgeW = textW + padX * 2;
  const badgeH = 48 + padY;
  const rx = 10;

  // Drop shadow
  ctx.save();
  ctx.translate(4, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  drawRoundRect(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, rx);
  ctx.fill();
  ctx.restore();

  // Badge fill
  ctx.fillStyle = COL_PINK;
  drawRoundRect(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, rx);
  ctx.fill();

  // Badge outline
  ctx.strokeStyle = COL_WHITE;
  ctx.lineWidth = 3;
  drawRoundRect(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, rx);
  ctx.stroke();

  // Text
  ctx.fillStyle = COL_WHITE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);

  ctx.restore();
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Draw beach charms/stickers (Clean rendering without any yellow selection outline) */
function drawStickers(
  ctx: CanvasRenderingContext2D,
  activeStickers: ActiveSticker[]
) {
  for (const sticker of activeStickers) {
    const def = STICKER_CATALOG.find((s) => s.id === sticker.stickerId);
    if (!def) continue;
    const img = getStickerImage(def.src);
    if (!img) continue;

    ctx.save();
    ctx.translate(sticker.x, sticker.y);
    ctx.rotate((sticker.rotation * Math.PI) / 180);

    const renderW = img.width * sticker.scale;
    const renderH = img.height * sticker.scale;

    // Drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(img, -renderW / 2, -renderH / 2, renderW, renderH);
    ctx.restore();

    ctx.restore();
  }
}

// ── Render function ─────────────────────────────────────────────────────────

export function renderCard(
  canvas: HTMLCanvasElement,
  uploadedImage: UploadedImage | null,
  name: string,
  role: string,
  builderTitle: string,
  frameSettings: FrameSettings,
  activeStickers: ActiveSticker[]
): void {
  canvas.width = CARD_W;
  canvas.height = CARD_H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // ── 1. Clean Background ──────────────────────────────────────────────────
  ctx.fillStyle = COL_BG;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ── 2. Subtle beach texture ───────────────────────────────────────────────
  drawSun(ctx);
  drawPalm(ctx, 80, 1120, 0.7, false);
  drawPalm(ctx, 1140, 1100, 0.55, true);
  drawWaves(ctx);

  // ── 3. Wordmark (Positioned higher at Y = 110) ───────────────────────────
  ctx.save();
  ctx.font = `900 92px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';

  ctx.fillStyle = COL_BLACK;
  ctx.fillText('HH GOA 2026', CARD_W / 2 + 4, 110 + 4);

  ctx.fillStyle = COL_YELLOW;
  ctx.fillText('HH GOA 2026', CARD_W / 2, 110);
  ctx.restore();

  // ── 4. Date line (Positioned cleanly at Y = 152, well above frame top at 198)
  ctx.save();
  ctx.font = `400 20px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('GOA, INDIA  ·  28–31 OCT 2026', CARD_W / 2, 152);
  ctx.restore();

  // ── 5. Vertical Portrait Photo Slot ───────────────────────────────────────
  if (uploadedImage) {
    drawCoverFit(ctx, uploadedImage.element, {
      x: SLOT_X,
      y: SLOT_Y,
      width: SLOT_W,
      height: SLOT_H,
    });
  } else {
    ctx.fillStyle = COL_BG_DARK;
    ctx.fillRect(SLOT_X, SLOT_Y, SLOT_W, SLOT_H);

    ctx.strokeStyle = 'rgba(245,217,27,0.25)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 10]);
    ctx.strokeRect(SLOT_X + 1.5, SLOT_Y + 1.5, SLOT_W - 3, SLOT_H - 3);
    ctx.setLineDash([]);

    ctx.save();
    const iconCx = SLOT_X + SLOT_W / 2;
    const iconCy = SLOT_Y + SLOT_H / 2 - 20;
    ctx.strokeStyle = 'rgba(245,217,27,0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(iconCx, iconCy, 45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(iconCx, iconCy + 20);
    ctx.lineTo(iconCx, iconCy - 18);
    ctx.moveTo(iconCx - 15, iconCy - 5);
    ctx.lineTo(iconCx, iconCy - 18);
    ctx.lineTo(iconCx + 15, iconCy - 5);
    ctx.stroke();

    ctx.fillStyle = 'rgba(245,217,27,0.25)';
    ctx.font = `bold 28px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UPLOAD PHOTO', iconCx, iconCy + 80);
    ctx.restore();
  }

  // ── 6. Single Photo Frame ─────────────────────────────────────────────────
  drawPhotoFrame(ctx, frameSettings);

  // ── 7. Beach Charms & Stickers Layer (Rendered underneath text) ───────────
  drawStickers(ctx, activeStickers);

  // ── 8. Name ───────────────────────────────────────────────────────────────
  const nameText = name.trim() || 'YOUR NAME';
  const nameAlpha = name.trim() ? 1 : 0.3;
  ctx.save();
  ctx.font = `bold 44px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.globalAlpha = nameAlpha;

  // Strong text shadow so name is clearly readable over any background or sticker
  ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = COL_WHITE;
  let displayName = nameText;
  while (ctx.measureText(displayName).width > CARD_W - 160 && displayName.length > 1) {
    displayName = displayName.slice(0, -1);
  }
  ctx.fillText(displayName, CARD_W / 2, SLOT_Y + SLOT_H + CB_BORDER + 110);
  ctx.restore();

  // ── 9. Stack / Role ───────────────────────────────────────────────────────
  const roleText = role.trim() || 'Stack / Role';
  const roleAlpha = role.trim() ? 0.7 : 0.2;
  ctx.save();
  ctx.font = `400 30px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.globalAlpha = roleAlpha;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = COL_YELLOW;
  let displayRole = roleText;
  while (ctx.measureText(displayRole).width > CARD_W - 200 && displayRole.length > 1) {
    displayRole = displayRole.slice(0, -1);
  }
  ctx.fillText(displayRole, CARD_W / 2, SLOT_Y + SLOT_H + CB_BORDER + 155);
  ctx.restore();

  // ── 10. Builder Title Badge ────────────────────────────────────────────────
  if (builderTitle) {
    drawBuilderBadge(
      ctx,
      builderTitle,
      CARD_W / 2,
      SLOT_Y + SLOT_H + CB_BORDER + 215,
      -0.05
    );
  }

  // ── 11. Bottom Tagline ────────────────────────────────────────────────────
  ctx.save();
  ctx.font = `400 18px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillText('Everything Intentional.', CARD_W / 2, CARD_H - 15);
  ctx.restore();
}

// ── Interactive Canvas Component (With Dragging & Right-Click Controls) ───

export default function CardCanvas({
  uploadedImage,
  name,
  role,
  builderTitle,
  fontsReady,
  frameSettings,
  activeStickers,
  onUpdateSticker,
  onRemoveSticker,
  onReorderSticker,
  selectedStickerId,
  onSelectSticker,
}: CardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const draggingStickerRef = useRef<ActiveSticker | null>(null);

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    stickerId: string;
  } | null>(null);

  // Helper to convert mouse/touch event into 0..1200 canvas coordinates
  const getCanvasCoords = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 600, y: 600 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CARD_W / rect.width;
    const scaleY = CARD_H / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  // Hit test stickers from top to bottom
  const findStickerAt = useCallback(
    (canvasX: number, canvasY: number): ActiveSticker | null => {
      for (let i = activeStickers.length - 1; i >= 0; i--) {
        const st = activeStickers[i];
        const def = STICKER_CATALOG.find((d) => d.id === st.stickerId);
        if (!def) continue;
        const img = getStickerImage(def.src);
        const w = (img ? img.width : 100) * st.scale;
        const h = (img ? img.height : 100) * st.scale;
        const radius = Math.max(w, h) / 2 + 10;

        const dx = canvasX - st.x;
        const dy = canvasY - st.y;
        if (dx * dx + dy * dy <= radius * radius) {
          return st;
        }
      }
      return null;
    },
    [activeStickers]
  );

  // Pointer Down (Select & start dragging sticker)
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0) return;
      setContextMenu(null);
      const coords = getCanvasCoords(e.clientX, e.clientY);
      const hit = findStickerAt(coords.x, coords.y);

      if (hit) {
        onSelectSticker(hit.id);
        setIsDragging(true);
        draggingStickerRef.current = hit;
        dragOffsetRef.current = {
          x: coords.x - hit.x,
          y: coords.y - hit.y,
        };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      } else {
        onSelectSticker(null);
        draggingStickerRef.current = null;
      }
    },
    [getCanvasCoords, findStickerAt, onSelectSticker]
  );

  // Pointer Move (Drag sticker across canvas)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDragging || !draggingStickerRef.current) return;

      const coords = getCanvasCoords(e.clientX, e.clientY);
      const selected = draggingStickerRef.current;

      const newX = Math.round(coords.x - dragOffsetRef.current.x);
      const newY = Math.round(coords.y - dragOffsetRef.current.y);

      const updatedSticker = {
        ...selected,
        x: Math.max(30, Math.min(CARD_W - 30, newX)),
        y: Math.max(30, Math.min(CARD_H - 30, newY)),
      };

      // Update ref immediately for smooth dragging
      draggingStickerRef.current = updatedSticker;

      onUpdateSticker(updatedSticker);
    },
    [isDragging, getCanvasCoords, onUpdateSticker]
  );

  // Pointer Up (Stop dragging)
  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (isDragging) {
        setIsDragging(false);
        draggingStickerRef.current = null;
        try {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
          // ignore if capture released automatically
        }
      }
    },
    [isDragging]
  );

  // Context menu handler (Right Click on Sticker)
  const handleContextMenu = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const coords = getCanvasCoords(e.clientX, e.clientY);
      const hit = findStickerAt(coords.x, coords.y);

      if (hit && containerRef.current) {
        onSelectSticker(hit.id);
        const rect = containerRef.current.getBoundingClientRect();
        setContextMenu({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          stickerId: hit.id,
        });
      } else {
        setContextMenu(null);
      }
    },
    [getCanvasCoords, findStickerAt, onSelectSticker]
  );

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderCard(
      canvas,
      uploadedImage,
      name,
      role,
      builderTitle,
      frameSettings,
      activeStickers
    );
  }, [
    uploadedImage,
    name,
    role,
    builderTitle,
    frameSettings,
    activeStickers,
  ]);

  useEffect(() => {
    if (!fontsReady) return;
    redraw();
  }, [fontsReady, redraw]);

  const selectedSticker = activeStickers.find((s) => s.id === selectedStickerId);
  const selectedDef = selectedSticker
    ? STICKER_CATALOG.find((d) => d.id === selectedSticker.stickerId)
    : null;

  return (
    <div ref={containerRef} className="w-full max-w-md mx-auto relative select-none">
      {/* Canvas Wrapper */}
      <div className="aspect-square w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onContextMenu={handleContextMenu}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
          aria-label="ID card preview"
          role="img"
        />
      </div>

      {/* Right-Click Context Menu Floating Popover (No AI Emojis) */}
      {contextMenu && selectedSticker && selectedDef && (
        <div
          className="absolute z-50 bg-[#083D2E] border border-[#F5D91B]/50 rounded-xl p-3 shadow-2xl font-[family-name:var(--font-space-mono)] text-xs text-white space-y-2.5 w-60 backdrop-blur-lg"
          style={{
            left: Math.min(contextMenu.x, 220),
            top: Math.min(contextMenu.y, 300),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
            <span className="font-bold text-[#F5D91B] truncate text-[11px]">
              {selectedDef.name}
            </span>
            <button
              type="button"
              onClick={() => setContextMenu(null)}
              className="text-white/40 hover:text-white font-mono"
            >
              ×
            </button>
          </div>

          {/* Rotate Controls */}
          <div>
            <label className="text-white/60 text-[10px] block mb-1">
              Rotate: {Math.round(selectedSticker.rotation)}°
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSticker({
                    ...selectedSticker,
                    rotation: (selectedSticker.rotation - 15) % 360,
                  })
                }
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
              >
                -15°
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSticker({
                    ...selectedSticker,
                    rotation: (selectedSticker.rotation + 15) % 360,
                  })
                }
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
              >
                +15°
              </button>
              <input
                type="range"
                min="-180"
                max="180"
                value={selectedSticker.rotation}
                onChange={(e) =>
                  onUpdateSticker({
                    ...selectedSticker,
                    rotation: Number(e.target.value),
                  })
                }
                className="w-16 accent-[#F5D91B]"
              />
            </div>
          </div>

          {/* Scale Controls */}
          <div>
            <label className="text-white/60 text-[10px] block mb-1">
              Size: {selectedSticker.scale.toFixed(2)}x
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSticker({
                    ...selectedSticker,
                    scale: Math.max(0.3, selectedSticker.scale - 0.15),
                  })
                }
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
              >
                Smaller
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSticker({
                    ...selectedSticker,
                    scale: Math.min(2.5, selectedSticker.scale + 0.15),
                  })
                }
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
              >
                Larger
              </button>
            </div>
          </div>

          {/* Layer order & delete */}
          <div className="flex items-center justify-between pt-1 border-t border-white/10">
            {onReorderSticker && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => onReorderSticker(selectedSticker.id, 'front')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
                  title="Bring to Front"
                >
                  Bring Front
                </button>
                <button
                  type="button"
                  onClick={() => onReorderSticker(selectedSticker.id, 'back')}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-[10px]"
                  title="Send to Back"
                >
                  Send Back
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                onRemoveSticker(selectedSticker.id);
                setContextMenu(null);
              }}
              className="text-red-400 hover:text-red-300 font-bold text-[10px] ml-auto"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
