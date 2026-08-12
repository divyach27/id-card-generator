import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // BLOB_READ_WRITE_TOKEN is required for /api/share (Vercel Blob upload).
  // On Vercel, set it in your project's Environment Variables dashboard.
  // Locally, add it to .env.local:
  //   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
  //
  // NEXT_PUBLIC_BASE_URL is used to build absolute share page URLs.
  // Vercel sets VERCEL_URL automatically; this override is only needed
  // for custom domains or local dev.
  //   NEXT_PUBLIC_BASE_URL=https://your-domain.com
};

export default nextConfig;
