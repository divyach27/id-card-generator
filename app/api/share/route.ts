import { put } from '@vercel/blob';
import { NextRequest } from 'next/server';

// POST /api/share
// Accepts multipart/form-data with:
//   - file: PNG Blob
//   - name: builder name (optional)
//   - mode: 'solo' | 'squad' (optional)
// Returns: { shareId: string; imageUrl: string }

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof Blob)) {
      return Response.json(
        { error: 'Missing file field (expected a Blob/File)' },
        { status: 400 }
      );
    }

    const name = (formData.get('name') as string | null) ?? 'builder';
    const safeName = name.trim().replace(/[^a-z0-9-]/gi, '-').toLowerCase().slice(0, 30);

    // Generate a share ID: random 10-char base36 string
    const shareId = Math.random().toString(36).slice(2, 12);
    const pathname = `hh-goa-shares/${shareId}-${safeName}.png`;

    const blob = await put(pathname, file, {
      access: 'public',
      contentType: 'image/png',
    });

    return Response.json({
      shareId,
      imageUrl: blob.url,
    });
  } catch (err: unknown) {
    console.error('[/api/share] Upload error:', err);

    // If Vercel Blob token is missing, return a clear error
    if (err instanceof Error && err.message.includes('token')) {
      return Response.json(
        {
          error:
            'Vercel Blob not configured. Add BLOB_READ_WRITE_TOKEN to your environment.',
        },
        { status: 503 }
      );
    }

    return Response.json(
      { error: 'Upload failed. Please try again.' },
      { status: 500 }
    );
  }
}
