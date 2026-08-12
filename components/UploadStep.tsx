'use client';

import { useCallback, useState } from 'react';
import { isHeic, convertHeic } from '@/lib/heicConvert';

export type UploadedImage = {
  objectUrl: string;     // revocable object URL for preview
  element: HTMLImageElement;
  fileName: string;
};

interface UploadStepProps {
  onImageLoaded: (img: UploadedImage) => void;
}

type UploadState =
  | { status: 'idle' }
  | { status: 'converting' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

export default function UploadStep({ onImageLoaded }: UploadStepProps) {
  const [uploadState, setUploadState] = useState<UploadState>({ status: 'idle' });
  const [isDragOver, setIsDragOver] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      try {
        let blob: Blob = file;

        // Step 1 – HEIC conversion
        if (isHeic(file)) {
          setUploadState({ status: 'converting' });
          // Yield to main thread to allow React to paint the "converting" UI state
          await new Promise((resolve) => setTimeout(resolve, 50));
          blob = await convertHeic(file);
        } else {
          setUploadState({ status: 'loading' });
        }

        // Step 2 – Load into HTMLImageElement
        setUploadState({ status: 'loading' });
        const objectUrl = URL.createObjectURL(blob);

        const img = new window.Image();
        img.src = objectUrl;

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Failed to decode image'));
        });

        setUploadState({ status: 'idle' });
        onImageLoaded({ objectUrl, element: img, fileName: file.name });
      } catch (err) {
        setUploadState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    },
    [onImageLoaded]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      // Reset input value so picking the same file again triggers onChange
      e.target.value = '';
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const isBusy =
    uploadState.status === 'converting' || uploadState.status === 'loading';

  const statusLabel =
    uploadState.status === 'converting'
      ? 'Converting HEIC...'
      : uploadState.status === 'loading'
      ? 'Loading image...'
      : null;

  return (
    <div className="space-y-2">
      <label
        htmlFor="photo-upload"
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={[
          'flex flex-col items-center justify-center gap-3',
          'border-2 border-dashed rounded-lg p-8 cursor-pointer transition-all duration-150',
          'font-mono text-sm select-none',
          isDragOver
            ? 'border-[#F5D91B] bg-[#F5D91B]/10 scale-[1.01]'
            : 'border-white/40 hover:border-[#F5D91B]/70 hover:bg-white/5',
          isBusy ? 'pointer-events-none opacity-60' : '',
        ].join(' ')}
      >
        {/* Upload icon */}
        <svg
          width="40" height="40" viewBox="0 0 40 40" fill="none"
          className={`transition-transform ${isBusy ? 'animate-pulse' : ''}`}
        >
          <rect width="40" height="40" rx="8" fill="#F5D91B" fillOpacity="0.15" />
          <path
            d="M20 27V13M20 13L14 19M20 13L26 19"
            stroke="#F5D91B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          />
          <path d="M13 29H27" stroke="#F5D91B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        {isBusy ? (
          <span className="text-[#F5D91B] animate-pulse">{statusLabel}</span>
        ) : (
          <>
            <span className="text-white/80">
              <span className="text-[#F5D91B] font-bold">Click to upload</span> or drag &amp; drop
            </span>
            <span className="text-white/40 text-xs">
              JPG, PNG, WebP, HEIC/HEIF · portrait or landscape · any aspect ratio
            </span>
            <span className="text-white/30 text-xs italic">
              HEIC (iPhone) files auto-converted in your browser
            </span>
          </>
        )}

        <input
          id="photo-upload"
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={handleFileChange}
          disabled={isBusy}
          aria-label="Upload your photo"
        />
      </label>

      {uploadState.status === 'error' && (
        <p className="font-mono text-xs text-[#E91E8C] px-1">
          {uploadState.message}
        </p>
      )}
    </div>
  );
}
