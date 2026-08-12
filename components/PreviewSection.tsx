'use client';

import { useState, useCallback } from 'react';
import UploadStep, { type UploadedImage } from '@/components/UploadStep';
import CardCanvas from '@/components/CardCanvas';

export default function PreviewSection() {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const handleImageLoaded = useCallback((img: UploadedImage) => {
    // Revoke previous object URL to avoid memory leaks
    setUploadedImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.objectUrl);
      return img;
    });
  }, []);

  return (
    <div className="grid md:grid-cols-2 gap-8 items-start">
      {/* Left: Upload + test results */}
      <div className="space-y-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-white/50 mb-2">
            Step 1 — Upload photo
          </p>
          <UploadStep onImageLoaded={handleImageLoaded} />
        </div>

        {uploadedImage && (
          <div className="font-mono text-xs text-white/50 space-y-1 p-3 border border-white/10 rounded-lg bg-white/5">
            <p className="text-[#F5D91B] font-bold mb-1">✓ Image loaded</p>
            <p>File: <span className="text-white/70">{uploadedImage.fileName}</span></p>
            <p>
              Dimensions:{' '}
              <span className="text-white/70">
                {uploadedImage.element.naturalWidth} × {uploadedImage.element.naturalHeight} px
              </span>
            </p>
            <p>
              Aspect ratio:{' '}
              <span className="text-white/70">
                {(uploadedImage.element.naturalWidth / uploadedImage.element.naturalHeight).toFixed(3)}
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Right: Live card preview */}
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-white/50">
          Preview card
        </p>
        <CardCanvas uploadedImage={uploadedImage} />
      </div>
    </div>
  );
}
