import type { Metadata } from 'next';
import { list } from '@vercel/blob';
import { notFound } from 'next/navigation';
import Link from 'next/link';

// ── Helpers ──────────────────────────────────────────────────────────────────

function getBaseUrl(): string {
  // Prefer explicit override, then Vercel deployment URL, then localhost
  if (process.env.NEXT_PUBLIC_BASE_URL) return process.env.NEXT_PUBLIC_BASE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

async function getImageUrl(shareId: string): Promise<string | null> {
  try {
    const { blobs } = await list({ prefix: `hh-goa-shares/${shareId}` });
    if (blobs.length === 0) return null;
    return blobs[0].url;
  } catch {
    return null;
  }
}

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const imageUrl = await getImageUrl(id);
  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/id/${id}`;

  if (!imageUrl) {
    return {
      title: 'HH Goa 2026 · Builder ID Card',
      description: 'Generate your Hacker House Goa 2026 builder ID card.',
    };
  }

  const title = 'I built my HH Goa 2026 Builder ID! 🏖️';
  const description =
    '#FrameInGoa • Hacker House Goa 2026 • 28–31 Oct • Goa, India';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'HH Goa 2026 ID Card Generator',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 1200,
          alt: 'HH Goa 2026 Builder ID Card',
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const imageUrl = await getImageUrl(id);

  if (!imageUrl) {
    notFound();
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#0B4A38',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        fontFamily: 'system-ui, sans-serif',
        color: '#fff',
        gap: '2rem',
      }}
    >
      <h1
        style={{
          fontSize: 'clamp(1.5rem, 5vw, 3rem)',
          fontWeight: 900,
          color: '#F5D91B',
          textAlign: 'center',
          margin: 0,
          textShadow: '3px 3px 0 #000',
        }}
      >
        HH GOA 2026
      </h1>

      {/* ID Card Preview */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt="HH Goa 2026 Builder ID Card"
        style={{
          width: '100%',
          maxWidth: '480px',
          borderRadius: '16px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      />

      <p
        style={{
          fontSize: '0.875rem',
          color: 'rgba(255,255,255,0.6)',
          textAlign: 'center',
          margin: 0,
          fontFamily: '"Courier New", monospace',
          letterSpacing: '0.05em',
        }}
      >
        #FrameInGoa · Hacker House Goa 2026
      </p>

      <Link
        href="/"
        style={{
          display: 'inline-block',
          padding: '0.875rem 2rem',
          background: '#F5D91B',
          color: '#0B4A38',
          borderRadius: '12px',
          fontWeight: 700,
          fontSize: '0.875rem',
          textDecoration: 'none',
          fontFamily: '"Courier New", monospace',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}
      >
        Create Your Own ID Card →
      </Link>
    </main>
  );
}
