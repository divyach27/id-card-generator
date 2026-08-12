'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface ColorPickerProps {
  colorMode: 'solid' | 'gradient';
  solidColor: string;
  gradientColor1: string;
  gradientColor2: string;
  opacity: number;
  onModeChange: (mode: 'solid' | 'gradient') => void;
  onSolidColorChange: (hex: string) => void;
  onGradientChange: (c1: string, c2: string) => void;
  onOpacityChange: (opacity: number) => void;
}

// ── Color Utilities ──────────────────────────────────────────────────────────

function hsvToRgb(h: number, s: number, v: number) {
  s /= 100;
  v /= 100;
  let r = 0, g = 0, b = 0;
  const i = Math.floor((h / 60) % 6);
  const f = h / 60 - Math.floor(h / 60);
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hexToRgb(hex: string) {
  let c = hex.replace('#', '').trim();
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  if (c.length < 6) return { r: 0, g: 0, b: 0 };
  const num = parseInt(c.substring(0, 6), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

const PRESET_GRADIENTS = [
  { name: 'Sunset Terracotta', c1: '#C1602E', c2: '#F5D91B' },
  { name: 'Goa Pink & Gold', c1: '#E91E8C', c2: '#F5D91B' },
  { name: 'Ocean Cyan', c1: '#0077BE', c2: '#2EC4B6' },
  { name: 'Deep Forest', c1: '#0B4A38', c2: '#2EC4B6' },
  { name: 'Royal Purple', c1: '#7B1FA2', c2: '#E91E8C' },
  { name: 'Midnight Gold', c1: '#1A1A1A', c2: '#FFD700' },
];

export default function ColorPicker({
  colorMode,
  solidColor,
  gradientColor1,
  gradientColor2,
  opacity,
  onModeChange,
  onSolidColorChange,
  onGradientChange,
  onOpacityChange,
}: ColorPickerProps) {
  // Saturation / Value canvas state
  const satValRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const opacityRef = useRef<HTMLDivElement>(null);

  const initialRgb = hexToRgb(solidColor);
  const initialHsv = rgbToHsv(initialRgb.r, initialRgb.g, initialRgb.b);

  const [hue, setHue] = useState(initialHsv.h);
  const [sat, setSat] = useState(initialHsv.s);
  const [val, setVal] = useState(initialHsv.v);
  const [hexInput, setHexInput] = useState(solidColor.toUpperCase());

  // Sync state if solidColor prop changes externally
  useEffect(() => {
    const rgb = hexToRgb(solidColor);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    setHue(hsv.h);
    setSat(hsv.s);
    setVal(hsv.v);
    setHexInput(solidColor.toUpperCase());
  }, [solidColor]);

  // Emit color update
  const updateColorFromHsv = useCallback(
    (h: number, s: number, v: number) => {
      const rgb = hsvToRgb(h, s, v);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      setHexInput(hex);
      onSolidColorChange(hex);
    },
    [onSolidColorChange]
  );

  // Saturation/Value Drag Handlers
  const handleSatValPointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!satValRef.current) return;
      const rect = satValRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

      const newSat = Math.round((x / rect.width) * 100);
      const newVal = Math.round((1 - y / rect.height) * 100);

      setSat(newSat);
      setVal(newVal);
      updateColorFromHsv(hue, newSat, newVal);
    },
    [hue, updateColorFromHsv]
  );

  // Hue Drag Handler
  const handleHuePointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!hueRef.current) return;
      const rect = hueRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const newHue = Math.round((x / rect.width) * 360);

      setHue(newHue);
      updateColorFromHsv(newHue, sat, val);
    },
    [sat, val, updateColorFromHsv]
  );

  // Opacity Drag Handler
  const handleOpacityPointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!opacityRef.current) return;
      const rect = opacityRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const newOpacity = Math.round((x / rect.width) * 100);

      onOpacityChange(newOpacity);
    },
    [onOpacityChange]
  );

  // Hex Input Change Handler
  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valStr = e.target.value;
    setHexInput(valStr);
    if (/^#[0-9A-Fa-f]{6}$/.test(valStr)) {
      onSolidColorChange(valStr);
    }
  };

  // Eyedropper Tool Handler
  const handleEyeDropper = async () => {
    if ('EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          const hex = result.sRGBHex.toUpperCase();
          setHexInput(hex);
          onSolidColorChange(hex);
        }
      } catch {
        // User cancelled eyedropper
      }
    }
  };

  const pureHueRgb = hsvToRgb(hue, 100, 100);
  const pureHueHex = rgbToHex(pureHueRgb.r, pureHueRgb.g, pureHueRgb.b);

  return (
    <div className="w-full max-w-sm bg-white text-gray-900 rounded-3xl p-5 shadow-2xl border border-gray-200 font-sans select-none">
      {/* ── Mode Tabs (Solid color / Gradient) ──────────────────────────── */}
      <div className="flex border-b border-gray-200 mb-4 relative">
        <button
          type="button"
          onClick={() => onModeChange('solid')}
          className={`flex-1 py-2.5 text-center text-sm font-semibold transition-colors cursor-pointer relative ${
            colorMode === 'solid' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Solid color
          {colorMode === 'solid' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600 rounded-full" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onModeChange('gradient')}
          className={`flex-1 py-2.5 text-center text-sm font-semibold transition-colors cursor-pointer relative ${
            colorMode === 'gradient' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Gradient
          {colorMode === 'gradient' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600 rounded-full" />
          )}
        </button>
      </div>

      {colorMode === 'solid' ? (
        <div className="space-y-4">
          {/* ── 2D Saturation / Value Box ──────────────────────────────── */}
          <div
            ref={satValRef}
            onPointerDown={handleSatValPointer}
            onPointerMove={(e) => e.buttons === 1 && handleSatValPointer(e)}
            className="w-full h-40 rounded-2xl relative cursor-crosshair overflow-hidden touch-none"
            style={{
              backgroundColor: pureHueHex,
              backgroundImage: `
                linear-gradient(to top, #000, transparent),
                linear-gradient(to right, #fff, transparent)
              `,
            }}
          >
            {/* Handle Circle */}
            <div
              className="w-5 h-5 rounded-full border-2 border-white shadow-md absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `${sat}%`,
                top: `${100 - val}%`,
                backgroundColor: solidColor,
              }}
            />
          </div>

          {/* ── Hue Slider ────────────────────────────────────────────── */}
          <div
            ref={hueRef}
            onPointerDown={handleHuePointer}
            onPointerMove={(e) => e.buttons === 1 && handleHuePointer(e)}
            className="w-full h-4 rounded-full relative cursor-pointer touch-none"
            style={{
              background:
                'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
            }}
          >
            <div
              className="w-5 h-5 rounded-full border-2 border-white shadow-md bg-white absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${(hue / 360) * 100}%` }}
            />
          </div>

          {/* ── Opacity Slider ────────────────────────────────────────── */}
          <div
            ref={opacityRef}
            onPointerDown={handleOpacityPointer}
            onPointerMove={(e) => e.buttons === 1 && handleOpacityPointer(e)}
            className="w-full h-4 rounded-full relative cursor-pointer overflow-hidden touch-none bg-[length:12px_12px]"
            style={{
              backgroundImage: `
                linear-gradient(45deg, #ccc 25%, transparent 25%),
                linear-gradient(-45deg, #ccc 25%, transparent 25%),
                linear-gradient(45deg, transparent 75%, #ccc 75%),
                linear-gradient(-45deg, transparent 75%, #ccc 75%)
              `,
              backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to right, transparent, ${solidColor})`,
              }}
            />
            <div
              className="w-5 h-5 rounded-full border-2 border-white shadow-md bg-white absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${opacity}%` }}
            />
          </div>

          {/* ── Bottom Controls Bar ───────────────────────────────────── */}
          <div className="flex items-center gap-2 pt-1">
            {/* Color Circle Preview */}
            <div
              className="w-9 h-9 rounded-full border border-gray-300 shadow-inner shrink-0"
              style={{ backgroundColor: solidColor, opacity: opacity / 100 }}
            />

            {/* Hex Input */}
            <div className="flex-1 bg-gray-100 rounded-xl px-3 py-2 flex items-center border border-gray-200">
              <input
                type="text"
                value={hexInput}
                onChange={handleHexInputChange}
                className="w-full bg-transparent font-mono text-sm font-semibold text-gray-800 focus:outline-none uppercase"
                maxLength={7}
              />
            </div>

            {/* Opacity Percentage Input */}
            <div className="w-20 bg-gray-100 rounded-xl px-2.5 py-2 text-center border border-gray-200">
              <span className="font-mono text-sm font-semibold text-gray-700">
                {opacity} %
              </span>
            </div>

            {/* Eyedropper Button */}
            <button
              type="button"
              onClick={handleEyeDropper}
              className="w-9 h-9 rounded-xl border border-gray-200 bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Pick color from screen"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-700"
              >
                <path d="m2 22 1-1h3l9-9" />
                <path d="M3 21v-3l9-9" />
                <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9" />
                <path d="m13 8 3 3" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        /* ── Gradient Mode ──────────────────────────────────────────── */
        <div className="space-y-4">
          {/* Gradient Preview Bar */}
          <div
            className="w-full h-24 rounded-2xl border border-gray-200 shadow-md flex items-center justify-center text-white font-mono text-xs font-bold"
            style={{
              background: `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`,
              opacity: opacity / 100,
            }}
          >
            GRADIENT PREVIEW
          </div>

          {/* Color Stop Pickers */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-100 rounded-2xl border border-gray-200 space-y-1.5">
              <label className="text-xs text-gray-500 font-semibold block">Start Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={gradientColor1}
                  onChange={(e) => onGradientChange(e.target.value, gradientColor2)}
                  className="w-8 h-8 rounded-full border-0 bg-transparent cursor-pointer"
                />
                <span className="font-mono text-xs text-gray-700 font-bold uppercase">
                  {gradientColor1}
                </span>
              </div>
            </div>

            <div className="p-3 bg-gray-100 rounded-2xl border border-gray-200 space-y-1.5">
              <label className="text-xs text-gray-500 font-semibold block">End Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={gradientColor2}
                  onChange={(e) => onGradientChange(gradientColor1, e.target.value)}
                  className="w-8 h-8 rounded-full border-0 bg-transparent cursor-pointer"
                />
                <span className="font-mono text-xs text-gray-700 font-bold uppercase">
                  {gradientColor2}
                </span>
              </div>
            </div>
          </div>

          {/* Preset Gradients */}
          <div>
            <label className="text-xs text-gray-500 font-semibold block mb-2">Preset Gradients</label>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_GRADIENTS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => onGradientChange(p.c1, p.c2)}
                  className="h-9 rounded-xl border border-gray-200 shadow-sm cursor-pointer transition-transform hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${p.c1}, ${p.c2})`,
                  }}
                  title={p.name}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
