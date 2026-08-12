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

export default function PreviewSection() {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [builderTitle, setBuilderTitle] = useState('FULL-STACK ARCHITECT');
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

  // PNG Download Handler
  const handleDownload = useCallback(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      'canvas[aria-label="ID card preview"]'
    );
    if (!canvas) return;

    const link = document.createElement('a');
    const safeName = (name.trim() || 'builder').replace(/\s+/g, '-').toLowerCase();
    link.download = `hh-goa-2026-${safeName}-badge.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [name]);

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      {/* ── Left Column: Form & Customizers ─────────────────────────────── */}
      <div className="space-y-4">
        {/* Upload Photo Panel */}
        <div className="p-4 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md space-y-2">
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

        {/* Builder Details Panel */}
        <div className="p-4 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md space-y-3 font-[family-name:var(--font-space-mono)] text-xs">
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
          </div>
        </div>

        {/* Frame Customizer Panel */}
        <FrameCustomizer settings={frameSettings} onChange={setFrameSettings} />

        {/* Beach Charms Catalog */}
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

        {/* Download Button */}
        <button
          type="button"
          onClick={handleDownload}
          className="w-full px-6 py-3.5 bg-[#F5D91B] text-[#0B4A38] rounded-xl
            font-[family-name:var(--font-space-mono)] font-bold text-sm uppercase tracking-wider
            hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer select-none
            shadow-lg shadow-[#F5D91B]/10 flex items-center justify-center gap-2"
        >
          <span>Download ID Card (PNG)</span>
        </button>
      </div>

      {/* ── Right Column: Sticky Canvas Preview ────────────────────────────── */}
      <div className="space-y-2 lg:sticky lg:top-8">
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
      </div>
    </div>
  );
}
