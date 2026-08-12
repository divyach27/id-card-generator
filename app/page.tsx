import PreviewSection from '@/components/PreviewSection';

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-10 max-w-5xl mx-auto">
      {/* Header */}
      <header className="mb-10">
        <p className="font-[family-name:var(--font-space-mono)] text-xs tracking-widest text-white/40 uppercase mb-1">
          2:47 PM Studio · Goa, India · 28–31 Oct 2026
        </p>
        <h1
          className="font-[family-name:var(--font-playfair)] text-5xl md:text-7xl font-black text-[#F5D91B] leading-none"
          style={{ textShadow: '4px 4px 0px #000000' }}
        >
          HH GOA 2026
        </h1>
        <p className="font-[family-name:var(--font-space-mono)] text-sm text-white/60 mt-2">
          Builder ID Card Generator
        </p>
      </header>

      {/* Main upload + preview flow */}
      <PreviewSection />

      {/* Footer note */}
      <footer className="mt-12 font-[family-name:var(--font-space-mono)] text-xs text-white/30 text-center">
        Hacker House Goa 2026 · Everything Intentional.
      </footer>
    </main>
  );
}
