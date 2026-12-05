import Link from 'next/link';
import PortfolioPreview from '@/components/student/PortfolioPreview';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

async function getPortfolio(handle) {
  try {
    const res = await fetch(`${API_URL}/public/portfolio/${encodeURIComponent(handle)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const data = await getPortfolio(params.handle);
  if (!data || !data.profile) {
    return { title: 'Portfolio · YoungPreneurs', robots: { index: false, follow: false } };
  }
  const name = data.profile.displayName || 'Young innovator';
  const description =
    data.profile.tagline || data.profile.aspiration || `${name}'s innovation portfolio on YoungPreneurs.`;
  return {
    title: `${name} · YoungPreneurs Portfolio`,
    description,
    robots: { index: true, follow: true },
    openGraph: {
      title: `${name} · YoungPreneurs Portfolio`,
      description,
      type: 'profile',
      images: data.profile.profilePicture ? [{ url: data.profile.profilePicture }] : undefined,
    },
  };
}

const GOLD = '#E5C872';

export default async function PublicPortfolioPage({ params }) {
  const data = await getPortfolio(params.handle);

  if (!data || !data.portfolio) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#060708] px-5 text-white">
        <div className="max-w-md text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/35">Error 404</p>
          <h1 className="mt-4 text-2xl font-bold" style={{ fontFamily: 'var(--font-oxanium), sans-serif', color: GOLD }}>
            Portfolio not available
          </h1>
          <p className="mt-3 text-sm text-white/50">
            This portfolio doesn&rsquo;t exist or hasn&rsquo;t been published.
          </p>
          <Link
            href="/"
            className="mt-7 inline-block rounded-full px-6 py-3 text-sm font-bold text-[#0E2A1B] transition-opacity hover:opacity-90"
            style={{ background: GOLD }}
          >
            Go to YoungPreneurs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#060708] text-white">
      {/* Page grid backdrop */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black, transparent 80%)',
        }}
      />

      {/* Brand bar */}
      <header className="relative border-b border-white/[0.07]">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
          <Link
            href="/"
            className="text-sm font-bold tracking-tight"
            style={{ fontFamily: 'var(--font-oxanium), sans-serif', color: GOLD }}
          >
            YoungPreneurs
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/35">
            Titan Portfolio
          </span>
        </div>
      </header>

      <div className="relative mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <PortfolioPreview data={data} visibility={data.visibility} editor={false} />

        {/* Footer CTA */}
        <div className="mt-10 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#08090B] p-8 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/35">Built with</p>
          <p className="mt-3 text-lg text-white/80">
            The YoungPreneurs Innovation platform.
          </p>
          <Link
            href="/signup"
            className="mt-6 inline-block rounded-full px-7 py-3 text-sm font-bold text-[#0E2A1B] transition-opacity hover:opacity-90"
            style={{ background: GOLD, boxShadow: '0 0 40px -10px rgba(229,200,114,0.5)' }}
          >
            Start your own journey
          </Link>
        </div>

        <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
          {data.portfolio.portfolioId} · youngpreneurs.ai
        </p>
      </div>
    </main>
  );
}
