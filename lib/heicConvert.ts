/**
 * heicConvert.ts
 * Client-side HEIC/HEIF → JPEG conversion using heic2any.
 * Only imported in browser context.
 */

/** Returns true if the file is a HEIC/HEIF image, by extension or MIME type. */
export function isHeic(file: File): boolean {
  const mimeTypes = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];
  if (mimeTypes.includes(file.type.toLowerCase())) return true;

  const ext = file.name.split('.').pop()?.toLowerCase();
  return ext === 'heic' || ext === 'heif';
}

/**
 * Converts a HEIC/HEIF File to a JPEG Blob using heic2any.
 * Must only be called in browser context.
 */
export async function convertHeic(file: File): Promise<Blob> {
  // Dynamic import keeps heic2any out of the SSR bundle
  const heic2any = (await import('heic2any')).default;

  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.92,
  });

  // heic2any can return a Blob or Blob[] (for sequences)
  return Array.isArray(result) ? result[0] : result;
}
