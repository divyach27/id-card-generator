/**
 * stickerLoader.ts
 * Utility to preload and cache sticker HTMLImageElement objects for canvas rendering.
 */

const imageCache = new Map<string, HTMLImageElement>();
const loadingPromises = new Map<string, Promise<HTMLImageElement>>();

export function getStickerImage(src: string): HTMLImageElement | null {
  if (imageCache.has(src)) {
    return imageCache.get(src)!;
  }
  if (!loadingPromises.has(src)) {
    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      img.onload = () => {
        imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = () => {
        reject(new Error(`Failed to load sticker image: ${src}`));
      };
    });
    loadingPromises.set(src, promise);
  }
  return null;
}

export async function preloadStickerImages(sources: string[]): Promise<void> {
  const promises = sources.map((src) => {
    if (imageCache.has(src)) return Promise.resolve(imageCache.get(src)!);
    return getStickerImage(src) || loadingPromises.get(src) || Promise.resolve(null);
  });
  await Promise.all(promises);
}
