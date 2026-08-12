import type { Metadata } from 'next';
import { Playfair_Display, Space_Mono } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-playfair',
  display: 'swap',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HH Goa 2026 · Builder ID Card Generator',
  description:
    'Generate your Hacker House Goa 2026 builder ID card. Upload your photo and download a shareable card.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${spaceMono.variable} h-full`}>
      <body className="min-h-full bg-[#0B4A38] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
