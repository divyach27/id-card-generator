/**
 * builderTitles.ts
 * Pool of fun builder titles randomly assigned to each card.
 */

export const BUILDER_TITLES = [
  'Serial Shipper',
  'Vibe Architect',
  'Full-Stack Chaos',
  'Prompt Whisperer',
  'Side-Project Hoarder',
  'Token Economist',
  'Localhost Hero',
  'Demo-Day Survivor',
  'Edge-Case Enthusiast',
  'Idea Executor',
  'Async All The Way',
  'Zero-to-One Enjoyer',
  '3 AM Deployer',
  'Terminal Dweller',
  'Context-Window Pusher',
  'Type-Safe Maximalist',
  'YOLO Releaser',
  'Scope Creep Champ',
  'Hackathon Regular',
  'Ship It, Figure It Out',
];

/** Returns a deterministic title based on a seed string (e.g. name) */
export function getTitleForSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return BUILDER_TITLES[hash % BUILDER_TITLES.length];
}

/** Returns a random title */
export function getRandomTitle(): string {
  return BUILDER_TITLES[Math.floor(Math.random() * BUILDER_TITLES.length)];
}
