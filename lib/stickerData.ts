/**
 * stickerData.ts
 * Catalog of beach-themed stickers/charms and frame configuration.
 */

export interface StickerDefinition {
  id: string;
  name: string;
  category: 'flowers' | 'shells' | 'sealife' | 'coconuts';
  src: string;
  defaultScale: number;
}

export const STICKER_CATALOG: StickerDefinition[] = [
  // Flowers
  { id: 'cream_hibiscus', name: 'Cream Hibiscus', category: 'flowers', src: '/stickers/cream_hibiscus.png', defaultScale: 0.85 },
  { id: 'orange_hibiscus', name: 'Orange Hibiscus', category: 'flowers', src: '/stickers/orange_hibiscus.png', defaultScale: 0.85 },
  { id: 'pink_lily', name: 'Pink Lily', category: 'flowers', src: '/stickers/pink_lily.png', defaultScale: 0.8 },
  { id: 'yellow_lily', name: 'Yellow Lily', category: 'flowers', src: '/stickers/yellow_lily.png', defaultScale: 0.8 },
  { id: 'red_lily', name: 'Red Lily', category: 'flowers', src: '/stickers/red_lily.png', defaultScale: 0.8 },

  // Shells
  { id: 'conch_shell', name: 'Conch Shell', category: 'shells', src: '/stickers/conch_shell.png', defaultScale: 0.75 },
  { id: 'spiral_shell', name: 'Iridescent Spiral', category: 'shells', src: '/stickers/spiral_shell.png', defaultScale: 0.75 },
  { id: 'pink_fan_shell', name: 'Pink Scallop', category: 'shells', src: '/stickers/pink_fan_shell.png', defaultScale: 0.75 },
  { id: 'white_scallop', name: 'White Scallop', category: 'shells', src: '/stickers/white_scallop.png', defaultScale: 0.75 },
  { id: 'blue_oyster', name: 'Blue Pearl Oyster', category: 'shells', src: '/stickers/blue_oyster.png', defaultScale: 0.8 },
  { id: 'ammonite_shell', name: 'Ammonite Fossil', category: 'shells', src: '/stickers/ammonite_shell.png', defaultScale: 0.75 },
  { id: 'iridescent_nautilus', name: 'Iridescent Nautilus', category: 'shells', src: '/stickers/iridescent_nautilus.png', defaultScale: 0.75 },
  { id: 'sand_dollar', name: 'Sand Dollar', category: 'shells', src: '/stickers/sand_dollar.png', defaultScale: 0.7 },

  // Sea Life
  { id: 'blue_starfish', name: 'Blue Starfish', category: 'sealife', src: '/stickers/blue_starfish.png', defaultScale: 0.8 },
  { id: 'golden_starfish', name: 'Golden Starfish', category: 'sealife', src: '/stickers/golden_starfish.png', defaultScale: 0.8 },
  { id: 'iridescent_star', name: 'Shimmer Star', category: 'sealife', src: '/stickers/iridescent_star.png', defaultScale: 0.65 },
  { id: 'whale_shark', name: 'Whale Shark', category: 'sealife', src: '/stickers/whale_shark.png', defaultScale: 0.85 },
  { id: 'jellyfish', name: 'Iridescent Jellyfish', category: 'sealife', src: '/stickers/jellyfish.png', defaultScale: 0.8 },
  { id: 'beta_fish', name: 'Betta Fish', category: 'sealife', src: '/stickers/beta_fish.png', defaultScale: 0.8 },
  { id: 'cute_ray', name: 'Manta Ray', category: 'sealife', src: '/stickers/cute_ray.png', defaultScale: 0.75 },
  { id: 'pink_coral', name: 'Pink Coral', category: 'sealife', src: '/stickers/pink_coral.png', defaultScale: 0.75 },

  // Coconuts & Badges
  { id: 'coconut_half', name: 'Fresh Coconut', category: 'coconuts', src: '/stickers/coconut_half.png', defaultScale: 0.8 },
  { id: 'broken_coconut', name: 'Open Coconut', category: 'coconuts', src: '/stickers/broken_coconut.png', defaultScale: 0.8 },
  { id: 'in_waves_badge', name: '"in waves" Badge', category: 'coconuts', src: '/stickers/in_waves_badge.png', defaultScale: 0.8 },
];

export interface ActiveSticker {
  id: string; // unique instance id
  stickerId: string;
  x: number; // 0..1200
  y: number; // 0..1200
  scale: number; // 0.3 .. 2.5
  rotation: number; // degrees -180 .. 180
}

export type FrameStyle = 'checkerboard' | 'solid' | 'double';

export interface FrameSettings {
  style: FrameStyle;
  colorMode: 'solid' | 'gradient';
  primaryColor: string;
  secondaryColor: string;
  gradientColor1: string;
  gradientColor2: string;
  opacity: number;
}

export const DEFAULT_FRAME_SETTINGS: FrameSettings = {
  style: 'checkerboard',
  colorMode: 'solid',
  primaryColor: '#533113',
  secondaryColor: '#FFFFFF',
  gradientColor1: '#E91E8C',
  gradientColor2: '#F5D91B',
  opacity: 100,
};

export const COLOR_SWATCHES = [
  { name: 'Goa Pink', color: '#E91E8C' },
  { name: 'Egg-Yolk Yellow', color: '#F5D91B' },
  { name: 'Ocean Blue', color: '#0077BE' },
  { name: 'Classic Red', color: '#C62828' },
  { name: 'Mint Green', color: '#2EC4B6' },
  { name: 'Sunset Terracotta', color: '#C1602E' },
  { name: 'Gold', color: '#FFD700' },
  { name: 'White', color: '#FFFFFF' },
  { name: 'Black', color: '#000000' },
];
