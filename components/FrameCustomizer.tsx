'use client';

import { useState } from 'react';
import { type FrameSettings, type FrameStyle } from '@/lib/stickerData';
import ColorPicker from './ColorPicker';

interface FrameCustomizerProps {
  settings: FrameSettings;
  onChange: (newSettings: FrameSettings) => void;
}

const FRAME_STYLES: { id: FrameStyle; label: string; renderIcon: () => React.ReactNode }[] = [
  {
    id: 'checkerboard',
    label: 'Checkered',
    renderIcon: () => (
      <div className="w-5 h-5 rounded border border-white/20 grid grid-cols-2 grid-rows-2 overflow-hidden">
        <div className="bg-white" />
        <div className="bg-black/50" />
        <div className="bg-black/50" />
        <div className="bg-white" />
      </div>
    ),
  },
  {
    id: 'solid',
    label: 'Plain Solid',
    renderIcon: () => (
      <div className="w-5 h-5 rounded border border-white/20 bg-[#F5D91B]" />
    ),
  },
  {
    id: 'double',
    label: 'Double Border',
    renderIcon: () => (
      <div className="w-5 h-5 rounded border-2 border-[#E91E8C] flex items-center justify-center">
        <div className="w-2.5 h-2.5 border border-white" />
      </div>
    ),
  },
];

export default function FrameCustomizer({ settings, onChange }: FrameCustomizerProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);

  return (
    <div className="space-y-4 p-4 border border-white/10 rounded-2xl bg-white/5 font-[family-name:var(--font-space-mono)] text-xs backdrop-blur-md">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-[#F5D91B] uppercase tracking-wider text-xs flex items-center gap-2">
          Frame Style &amp; Color
        </h3>
        <button
          type="button"
          onClick={() => setShowColorPicker((prev) => !prev)}
          className="text-white/60 hover:text-[#F5D91B] text-[10px] underline cursor-pointer"
        >
          {showColorPicker ? 'Hide Color Picker' : 'Open Color Picker'}
        </button>
      </div>

      {/* ── 3 Frame Style Options ────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-2">
        {FRAME_STYLES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => onChange({ ...settings, style: st.id })}
            className={[
              'px-3 py-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer select-none text-[11px] font-medium',
              settings.style === st.id
                ? 'border-[#F5D91B] bg-[#F5D91B]/20 text-[#F5D91B] font-bold shadow-md scale-[1.02]'
                : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30 hover:bg-white/10 hover:text-white',
            ].join(' ')}
          >
            {st.renderIcon()}
            <span className="truncate w-full">{st.label}</span>
          </button>
        ))}
      </div>

      {/* ── Color Picker Section ────────────────────────────────────────── */}
      {showColorPicker && (
        <div className="pt-2 border-t border-white/10 flex justify-center">
          <ColorPicker
            colorMode={settings.colorMode || 'solid'}
            solidColor={settings.primaryColor || '#533113'}
            gradientColor1={settings.gradientColor1 || '#E91E8C'}
            gradientColor2={settings.gradientColor2 || '#F5D91B'}
            opacity={settings.opacity ?? 100}
            onModeChange={(mode) => onChange({ ...settings, colorMode: mode })}
            onSolidColorChange={(hex) =>
              onChange({ ...settings, primaryColor: hex })
            }
            onGradientChange={(c1, c2) =>
              onChange({ ...settings, gradientColor1: c1, gradientColor2: c2 })
            }
            onOpacityChange={(op) => onChange({ ...settings, opacity: op })}
          />
        </div>
      )}
    </div>
  );
}
