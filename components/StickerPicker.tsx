'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  STICKER_CATALOG,
  type ActiveSticker,
  type StickerDefinition,
} from '@/lib/stickerData';

interface StickerPickerProps {
  activeStickers: ActiveSticker[];
  onAddSticker: (stickerDef: StickerDefinition) => void;
  onUpdateSticker: (updated: ActiveSticker) => void;
  onRemoveSticker: (id: string) => void;
  onClearAll: () => void;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onReorderSticker?: (id: string, dir: 'front' | 'back') => void;
}

type CategoryTab = 'all' | 'flowers' | 'shells' | 'sealife' | 'coconuts';

const CATEGORIES: { id: CategoryTab; label: string }[] = [
  { id: 'all', label: 'All Charms' },
  { id: 'flowers', label: 'Flowers' },
  { id: 'shells', label: 'Shells' },
  { id: 'sealife', label: 'Sea Life' },
  { id: 'coconuts', label: 'Coconuts' },
];

export default function StickerPicker({
  activeStickers,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
  onClearAll,
  selectedStickerId,
  onSelectSticker,
  onReorderSticker,
}: StickerPickerProps) {
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');

  const filteredStickers = STICKER_CATALOG.filter(
    (s) => activeTab === 'all' || s.category === activeTab
  );

  const selectedSticker = activeStickers.find((s) => s.id === selectedStickerId);
  const selectedDef = selectedSticker
    ? STICKER_CATALOG.find((d) => d.id === selectedSticker.stickerId)
    : null;

  return (
    <div className="space-y-3 p-4 border border-white/10 rounded-2xl bg-white/5 font-[family-name:var(--font-space-mono)] text-xs backdrop-blur-md">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-[#F5D91B] uppercase tracking-wider text-xs flex items-center gap-2">
          Beach Charms &amp; Badges
        </h3>
        {activeStickers.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-white/40 hover:text-[#E91E8C] transition-colors cursor-pointer text-[10px]"
          >
            Clear All ({activeStickers.length})
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveTab(cat.id)}
            className={[
              'px-3 py-1 rounded-xl border shrink-0 transition-all cursor-pointer select-none text-[10px] font-medium',
              activeTab === cat.id
                ? 'border-[#F5D91B] bg-[#F5D91B]/20 text-[#F5D91B] font-bold'
                : 'border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10',
            ].join(' ')}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Sticker Catalog Grid */}
      <div className="grid grid-cols-5 gap-1.5 max-h-44 overflow-y-auto p-1.5 bg-black/20 rounded-xl border border-white/5">
        {filteredStickers.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            onClick={() => onAddSticker(sticker)}
            title={`Click to add ${sticker.name}`}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-[#F5D91B]/20 hover:border-[#F5D91B]/50
              flex flex-col items-center justify-center gap-1 transition-all cursor-pointer group hover:scale-105"
          >
            <div className="w-9 h-9 relative flex items-center justify-center">
              <Image
                src={sticker.src}
                alt={sticker.name}
                width={36}
                height={36}
                className="object-contain max-h-9 filter drop-shadow group-hover:rotate-6 transition-transform"
              />
            </div>
            <span className="text-[8px] text-white/60 truncate w-full text-center group-hover:text-white">
              {sticker.name}
            </span>
          </button>
        ))}
      </div>

      {/* Active Placed Charms */}
      {activeStickers.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {activeStickers.map((st, idx) => {
              const def = STICKER_CATALOG.find((d) => d.id === st.stickerId);
              const isSelected = st.id === selectedStickerId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectSticker(st.id)}
                  className={[
                    'px-2 py-0.5 rounded-full border text-[10px] flex items-center gap-1 transition-all cursor-pointer select-none',
                    isSelected
                      ? 'border-[#F5D91B] bg-[#F5D91B]/25 text-[#F5D91B] font-bold shadow'
                      : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/15',
                  ].join(' ')}
                >
                  {def && (
                    <Image src={def.src} alt={def.name} width={12} height={12} className="object-contain" />
                  )}
                  <span>{def?.name || `Charm ${idx + 1}`}</span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSticker(st.id);
                    }}
                    className="text-white/40 hover:text-red-400 ml-0.5 font-mono"
                    title="Remove charm"
                  >
                    ×
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Fine-Tuning Controls for Selected Charm */}
          {selectedSticker && selectedDef && (
            <div className="p-2.5 border border-[#F5D91B]/30 rounded-xl bg-[#F5D91B]/10 space-y-2 text-[10px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F5D91B] flex items-center gap-1 truncate">
                  <Image src={selectedDef.src} alt={selectedDef.name} width={14} height={14} />
                  Editing: {selectedDef.name}
                </span>
                <div className="flex items-center gap-1">
                  {onReorderSticker && (
                    <>
                      <button
                        type="button"
                        onClick={() => onReorderSticker(selectedSticker.id, 'front')}
                        className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 rounded text-[9px]"
                      >
                        Front
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorderSticker(selectedSticker.id, 'back')}
                        className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 rounded text-[9px]"
                      >
                        Back
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveSticker(selectedSticker.id)}
                    className="text-red-400 hover:text-red-300 font-bold ml-1"
                  >
                    Remove
                  </button>
                </div>
              </div>

              {/* Rotate & Scale Sliders */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-white/60 mb-0.5">
                    <span>Rotate</span>
                    <span>{Math.round(selectedSticker.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={selectedSticker.rotation}
                    onChange={(e) =>
                      onUpdateSticker({ ...selectedSticker, rotation: Number(e.target.value) })
                    }
                    className="w-full accent-[#F5D91B]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-white/60 mb-0.5">
                    <span>Scale</span>
                    <span>{selectedSticker.scale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="2.5"
                    step="0.05"
                    value={selectedSticker.scale}
                    onChange={(e) =>
                      onUpdateSticker({ ...selectedSticker, scale: Number(e.target.value) })
                    }
                    className="w-full accent-[#F5D91B]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
