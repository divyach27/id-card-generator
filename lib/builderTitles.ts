/**
 * builderTitles.ts
 * Pool of fun, cheeky builder titles randomly assigned to each card.
 * Tone: confident, hacker-culture, a little irreverent.
 */

export const BUILDER_TITLES = [
  'Ships Fast, Breaks Nothing (Usually)',
  'Serial Shipper',
  'Vibe Architect',
  'Full-Stack Chaos Agent',
  'Prompt Whisperer',
  'Side-Project Hoarder',
  'Localhost Hero',
  'Demo-Day Survivor',
  'Edge-Case Enthusiast',
  '3 AM Deployer',
  'Zero-to-One Enjoyer',
  'Terminal Dweller',
  'Context-Window Pusher',
  'YOLO Releaser',
  'Scope Creep Champion',
  'Compiles on First Try™',
  'git push --force Advocate',
  'Chief Overthinking Officer',
  'Duct-Tape Architect',
  'Built Different (Literally)',
] as const;

export type BuilderTitle = (typeof BUILDER_TITLES)[number];

/** Returns a deterministic title based on a seed string (e.g. name + role). */
export function getTitleForSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return BUILDER_TITLES[hash % BUILDER_TITLES.length];
}

/** Returns a random title. */
export function getRandomTitle(): string {
  return BUILDER_TITLES[Math.floor(Math.random() * BUILDER_TITLES.length)];
}
