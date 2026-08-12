'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import UploadStep, { type UploadedImage } from '@/components/UploadStep';
import CardCanvas from '@/components/CardCanvas';
import FrameCustomizer from '@/components/FrameCustomizer';
import StickerPicker from '@/components/StickerPicker';
import {
  type FrameSettings,
  type ActiveSticker,
  type StickerDefinition,
  DEFAULT_FRAME_SETTINGS,
} from '@/lib/stickerData';
import { preloadStickerImages } from '@/lib/stickerLoader';

// Default placement positions around the portrait photo frame
const PORTRAIT_PLACEMENT_SLOTS = [
  { x: 280, y: 230, rotation: -12 },  // Photo Top-Left
  { x: 920, y: 230, rotation: 12 },   // Photo Top-Right
  { x: 280, y: 890, rotation: -15 },  // Photo Bottom-Left
  { x: 920, y: 890, rotation: 15 },   // Photo Bottom-Right
  { x: 900, y: 1040, rotation: 8 },   // Title Badge Right
  { x: 300, y: 1040, rotation: -8 },  // Title Badge Left
];

// ── Types ────────────────────────────────────────────────────────────────────

type ShareStatus = 'idle' | 'uploading' | 'done' | 'error';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Promisified canvas.toBlob() */
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('canvas.toBlob() returned null'));
    }, 'image/png');
  });
}

/** True when the Web Share API supports sharing files */
function canShareFiles(file: File): boolean {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** Build the Twitter intent URL */
function buildXIntentUrl(text: string, pageUrl: string): string {
  const params = new URLSearchParams({ text, url: pageUrl });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function PreviewSection() {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [builderTitle, setBuilderTitle] = useState('FULL-STACK ARCHITECT');
  const [isSquadMode, setIsSquadMode] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  // Frame settings
  const [frameSettings, setFrameSettings] = useState<FrameSettings>(DEFAULT_FRAME_SETTINGS);

  // Active beach charms/stickers
  const [activeStickers, setActiveStickers] = useState<ActiveSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  // Throttled values for text redraws
  const [throttledName, setThrottledName] = useState('');
  const [throttledRole, setThrottledRole] = useState('');
  const [throttledTitle, setThrottledTitle] = useState('FULL-STACK ARCHITECT');
  const throttleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Share state
  const [shareStatus, setShareStatus] = useState<ShareStatus>('idle');
  const [shareError, setShareError] = useState<string | null>(null);
  const [nativeShareSupported, setNativeShareSupported] = useState(false);

  useEffect(() => {
    if (throttleTimer.current) clearTimeout(throttleTimer.current);
    throttleTimer.current = setTimeout(() => {
      setThrottledName(name);
      setThrottledRole(role);
      setThrottledTitle(builderTitle);
    }, 150);
    return () => {
      if (throttleTimer.current) clearTimeout(throttleTimer.current);
    };
  }, [name, role, builderTitle]);

  // Wait for custom fonts
  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  // Feature-detect Web Share with file support using a dummy PNG file
  useEffect(() => {
    const dummyFile = new File([''], 'test.png', { type: 'image/png' });
    setNativeShareSupported(canShareFiles(dummyFile));
  }, []);

  const handleImageLoaded = useCallback((img: UploadedImage) => {
    setUploadedImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.objectUrl);
      return img;
    });
  }, []);

  // Sticker Handlers
  const handleAddSticker = useCallback(
    async (stickerDef: StickerDefinition) => {
      await preloadStickerImages([stickerDef.src]);

      const slotIndex = activeStickers.length % PORTRAIT_PLACEMENT_SLOTS.length;
      const slot = PORTRAIT_PLACEMENT_SLOTS[slotIndex];

      const newSticker: ActiveSticker = {
        id: `sticker_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        stickerId: stickerDef.id,
        x: slot.x,
        y: slot.y,
        scale: stickerDef.defaultScale,
        rotation: slot.rotation,
      };

      setActiveStickers((prev) => [...prev, newSticker]);
      setSelectedStickerId(newSticker.id);
    },
    [activeStickers.length]
  );

  const handleUpdateSticker = useCallback((updated: ActiveSticker) => {
    setActiveStickers((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  }, []);

  const handleRemoveSticker = useCallback((id: string) => {
    setActiveStickers((prev) => prev.filter((s) => s.id !== id));
    setSelectedStickerId((prev) => (prev === id ? null : prev));
  }, []);

  const handleReorderSticker = useCallback((id: string, dir: 'front' | 'back') => {
    setActiveStickers((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = prev[idx];
      const rest = prev.filter((s) => s.id !== id);
      return dir === 'front' ? [...rest, target] : [target, ...rest];
    });
  }, []);

  const handleClearAllStickers = useCallback(() => {
    setActiveStickers([]);
    setSelectedStickerId(null);
  }, []);

  // ── Get canvas & produce blob ───────────────────────────────────────────────

  const getCanvasBlob = useCallback(async (): Promise<{ blob: Blob; file: File; safeName: string } | null> => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      'canvas[aria-label="ID card preview"]'
    );
    if (!canvas) return null;

    const blob = await canvasToBlob(canvas);
    const safeName = (name.trim() || 'builder').replace(/\s+/g, '-').toLowerCase();
    const file = new File([blob], `hh-goa-2026-${safeName}-badge.png`, { type: 'image/png' });
    return { blob, file, safeName };
  }, [name]);

  // ── 1. Download PNG via canvas.toBlob() → <a download> ───────────────────

  const handleDownload = useCallback(async () => {
    const result = await getCanvasBlob();
    if (!result) return;

    const { file, safeName } = result;
    const objectUrl = URL.createObjectURL(file);

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `hh-goa-2026-${safeName}-badge.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Revoke after a short delay to let the download start
    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
  }, [getCanvasBlob]);

  // ── 2. Native Web Share API (mobile) ──────────────────────────────────────

  const shareCaption = isSquadMode
    ? "We're going to HH Goa 2026! #FrameInGoa 🏖️"
    : "I built my HH Goa 2026 Builder ID! #FrameInGoa 🏖️";

  const handleNativeShare = useCallback(async () => {
    const result = await getCanvasBlob();
    if (!result) return;

    const { file } = result;

    try {
      await navigator.share({
        title: 'HH Goa 2026 Builder ID',
        text: shareCaption,
        files: [file],
      });
    } catch (err) {
      // AbortError means user cancelled — not a real error
      if (err instanceof Error && err.name !== 'AbortError') {
        console.warn('Web Share failed:', err);
      }
    }
  }, [getCanvasBlob, shareCaption]);

  // ── 3. X / Twitter Share (upload to Vercel Blob → open intent URL) ────────

  const handleXShare = useCallback(async () => {
    setShareStatus('uploading');
    setShareError(null);

    try {
      const result = await getCanvasBlob();
      if (!result) throw new Error('Could not render canvas');

      const { file, safeName } = result;

      // Upload to Vercel Blob via our API route
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', safeName);
      formData.append('mode', isSquadMode ? 'squad' : 'solo');

      const response = await fetch('/api/share', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error ?? `Upload failed (${response.status})`);
      }

      const { shareId } = await response.json() as { shareId: string; imageUrl: string };

      // Build the share page URL
      const baseUrl = window.location.origin;
      const sharePageUrl = `${baseUrl}/id/${shareId}`;

      const intentUrl = buildXIntentUrl(shareCaption, sharePageUrl);

      setShareStatus('done');
      window.open(intentUrl, '_blank', 'noopener,noreferrer');

      // Reset after 4s
      setTimeout(() => setShareStatus('idle'), 4000);
    } catch (err) {
      console.error('[handleXShare]', err);
      const message = err instanceof Error ? err.message : 'Unknown error';
      setShareError(message);
      setShareStatus('error');

      // Fallback: open Twitter intent without URL if blob upload failed
      const intentUrl = buildXIntentUrl(shareCaption, '');
      setTimeout(() => {
        window.open(intentUrl, '_blank', 'noopener,noreferrer');
        setShareStatus('idle');
        setShareError(null);
      }, 2500);
    }
  }, [getCanvasBlob, shareCaption, isSquadMode]);

  // ── Render ────────────────────────────────────────────────────────────────

  const isSharing = shareStatus === 'uploading';

  const renderActionButtons = () => (
    <div className="space-y-2">
      {/* Share error notice */}
      {shareStatus === 'error' && shareError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 font-[family-name:var(--font-space-mono)] text-xs text-red-300"
        >
          <span className="font-bold">Share error:</span> {shareError}
          <br />
          <span className="text-red-400/70">Opening X anyway (without image preview)…</span>
        </div>
      )}

      {shareStatus === 'done' && (
        <div
          role="status"
          className="p-3 rounded-xl bg-[#F5D91B]/10 border border-[#F5D91B]/30 font-[family-name:var(--font-space-mono)] text-xs text-[#F5D91B]"
        >
          ✓ Card uploaded! X share tab opened.
        </div>
      )}

      {/* Row: Download + Native Share (if supported) */}
      <div className="flex gap-2">
        {/* Download PNG */}
        <button
          id="download-btn"
          type="button"
          onClick={handleDownload}
          className="flex-1 px-4 py-3.5 bg-[#F5D91B] text-[#0B4A38] rounded-xl
            font-[family-name:var(--font-space-mono)] font-bold text-xs uppercase tracking-wider
            hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer select-none
            shadow-lg shadow-[#F5D91B]/10 flex items-center justify-center gap-2"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download PNG
        </button>

        {/* Native Share (mobile only — feature-detected) */}
        {nativeShareSupported && (
          <button
            id="native-share-btn"
            type="button"
            onClick={handleNativeShare}
            title="Share via native share sheet"
            className="px-4 py-3.5 bg-white/10 border border-white/20 text-white rounded-xl
              font-[family-name:var(--font-space-mono)] font-bold text-xs uppercase tracking-wider
              hover:bg-white/20 active:scale-[0.98] transition-all cursor-pointer select-none
              flex items-center justify-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
        )}
      </div>

      {/* Share to X button */}
      <button
        id="share-x-btn"
        type="button"
        onClick={handleXShare}
        disabled={isSharing}
        className={`w-full px-6 py-3.5 rounded-xl
          font-[family-name:var(--font-space-mono)] font-bold text-sm uppercase tracking-wider
          transition-all select-none flex items-center justify-center gap-2
          ${isSharing
            ? 'bg-white/5 border border-white/10 text-white/40 cursor-wait'
            : 'bg-[#1DA1F2]/10 border border-[#1DA1F2]/40 text-[#1DA1F2] hover:bg-[#1DA1F2]/20 active:scale-[0.98] cursor-pointer shadow-lg shadow-[#1DA1F2]/5'
          }`}
      >
        {isSharing ? (
          <>
            {/* Spinner */}
            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            Uploading card…
          </>
        ) : (
          <>
            {/* X / Twitter icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Share to X
          </>
        )}
      </button>

      {/* Caption preview */}
      <p className="font-[family-name:var(--font-space-mono)] text-[10px] text-white/30 text-center px-2">
        Caption: &ldquo;{shareCaption}&rdquo;
      </p>
    </div>
  );

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 lg:gap-8 items-start">
      
      {/* 1. Upload Photo Panel (Mobile & Desktop: Top Left) */}
      <div className="order-1 lg:col-start-1 lg:row-start-1 w-full p-4 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md space-y-2">
        <label className="block font-[family-name:var(--font-space-mono)] text-xs font-bold uppercase tracking-wider text-[#F5D91B]">
          Upload Photo
        </label>
        <UploadStep onImageLoaded={handleImageLoaded} />
        {uploadedImage && (
          <div className="font-[family-name:var(--font-space-mono)] text-xs text-white/50 space-y-0.5 pt-1">
            <p className="text-[#F5D91B] font-bold">Image loaded successfully</p>
            <p className="truncate">
              File: <span className="text-white/70">{uploadedImage.fileName}</span> ({uploadedImage.element.naturalWidth}×{uploadedImage.element.naturalHeight} px)
            </p>
          </div>
        )}
      </div>

      {/* 2. Live Preview Panel (Mobile: Under Upload | Desktop: Right Column, Sticky) */}
      <div className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-5 lg:sticky lg:top-8 w-full space-y-2">
        <p className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-widest text-white/50">
          Live preview
        </p>
        <CardCanvas
          uploadedImage={uploadedImage}
          name={throttledName}
          role={throttledRole}
          builderTitle={throttledTitle}
          fontsReady={fontsReady}
          frameSettings={frameSettings}
          activeStickers={activeStickers}
          onUpdateSticker={handleUpdateSticker}
          onRemoveSticker={handleRemoveSticker}
          onReorderSticker={handleReorderSticker}
          selectedStickerId={selectedStickerId}
          onSelectSticker={setSelectedStickerId}
        />
        <p className="font-[family-name:var(--font-space-mono)] text-xs text-white/30 text-center mt-1">
          Standard ID Card Badge • Interactive Drag &amp; Right-Click
        </p>
        
        {/* Action Buttons: Visible here only on Desktop */}
        <div className="hidden lg:block pt-4">
          {renderActionButtons()}
        </div>
      </div>

      {/* 3. Builder Details Panel (Mobile: Under Preview | Desktop: Under Upload) */}
      <div className="order-3 lg:col-start-1 lg:row-start-2 w-full p-4 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md space-y-3 font-[family-name:var(--font-space-mono)] text-xs">
        <h3 className="font-bold text-[#F5D91B] uppercase tracking-wider text-xs">
          Builder Details
        </h3>
        <div className="space-y-3">
          <div>
            <label
              htmlFor="builder-name"
              className="block text-white/60 text-[11px] mb-1"
            >
              Name
            </label>
            <input
              id="builder-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Divya Chaudhary"
              maxLength={30}
              className="w-full px-3.5 py-2.5 bg-black/20 border border-white/15 rounded-xl
                text-white text-xs placeholder:text-white/25 focus:outline-none focus:border-[#F5D91B]
                focus:ring-1 focus:ring-[#F5D91B]/30 transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="builder-role"
              className="block text-white/60 text-[11px] mb-1"
            >
              Stack / Role
            </label>
            <input
              id="builder-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Full-Stack · AI · Web3"
              maxLength={40}
              className="w-full px-3.5 py-2.5 bg-black/20 border border-white/15 rounded-xl
                text-white text-xs placeholder:text-white/25 focus:outline-none focus:border-[#F5D91B]
                focus:ring-1 focus:ring-[#F5D91B]/30 transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="builder-title"
              className="block text-white/60 text-[11px] mb-1"
            >
              Builder Title
            </label>
            <input
              id="builder-title"
              type="text"
              value={builderTitle}
              onChange={(e) => setBuilderTitle(e.target.value)}
              placeholder="FULL-STACK ARCHITECT"
              maxLength={35}
              className="w-full px-3.5 py-2.5 bg-black/20 border border-[#E91E8C]/40 rounded-xl
                text-[#E91E8C] text-xs font-semibold placeholder:text-[#E91E8C]/30 focus:outline-none focus:border-[#E91E8C]
                focus:ring-1 focus:ring-[#E91E8C]/30 transition-colors"
            />
          </div>

          {/* Squad Mode Toggle - Fixed Tap Target */}
          <label className="flex items-center gap-3 pt-2 pb-1 cursor-pointer w-fit select-none">
            <button
              id="squad-mode-toggle"
              type="button"
              role="switch"
              aria-checked={isSquadMode}
              onClick={() => setIsSquadMode((v) => !v)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#F5D91B]/50 pointer-events-none ${
                isSquadMode ? 'border-[#E91E8C] bg-[#E91E8C]' : 'border-white/20 bg-white/10'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
                  isSquadMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
            <span className="text-white/60 text-[11px]">
              Squad Mode{' '}
              <span className={isSquadMode ? 'text-[#E91E8C]' : 'text-white/30'}>
                {isSquadMode ? '(ON — squad caption)' : '(OFF — solo caption)'}
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* 4. Frame Customizer Panel */}
      <div className="order-4 lg:col-start-1 lg:row-start-3 w-full">
        <FrameCustomizer settings={frameSettings} onChange={setFrameSettings} />
      </div>

      {/* 5. Beach Charms Catalog */}
      <div className="order-5 lg:col-start-1 lg:row-start-4 w-full">
        <StickerPicker
          activeStickers={activeStickers}
          onAddSticker={handleAddSticker}
          onUpdateSticker={handleUpdateSticker}
          onRemoveSticker={handleRemoveSticker}
          onClearAll={handleClearAllStickers}
          selectedStickerId={selectedStickerId}
          onSelectSticker={setSelectedStickerId}
          onReorderSticker={handleReorderSticker}
        />
      </div>

      {/* 6. Action Buttons: Visible here only on Mobile (at the very bottom) */}
      <div className="order-6 lg:hidden w-full mt-2">
        {renderActionButtons()}
      </div>
    </div>
  );
}
