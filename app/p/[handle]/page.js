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
    data.profile.tagline || data.profile.aspiration || `${name}'s capability portfolio on YoungPreneurs.`;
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

const HEADER = '#0E3B2A';
const GOLD = '#C9A227';
const CANVAS = '#EEF1EB';

export default async function PublicPortfolioPage({ params }) {
  const data = await getPortfolio(params.handle);

  if (!data || !data.portfolio) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5" style={{ background: CANVAS }}>
        <div className="max-w-md text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: '#6B776F' }}>
            Error 404
          </p>
          <h1 className="mt-4 text-2xl font-extrabold" style={{ color: HEADER }}>
            Portfolio not available
          </h1>
          <p className="mt-3 text-sm" style={{ color: '#5C6B63' }}>
            This portfolio doesn&rsquo;t exist or hasn&rsquo;t been published.
          </p>
          <Link
            href="/"
            className="mt-7 inline-block rounded-full px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
            style={{ background: HEADER }}
          >
            Go to YoungPreneurs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* The published capability portfolio — full-width page */}
      <PortfolioPreview data={data} visibility={data.visibility} editor={false} fullBleed />

      {/* Build-your-own CTA strip */}
      <div style={{ background: CANVAS }}>
        <div className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-10">
          <div
            className="flex flex-col items-center justify-between gap-5 rounded-2xl border bg-white px-7 py-6 text-center sm:flex-row sm:text-left"
            style={{ borderColor: '#E3E8E2' }}
          >
            <div>
              <div className="text-[15px] font-bold" style={{ color: HEADER }}>
                Build your own capability portfolio
              </div>
              <div className="mt-0.5 text-[13.5px]" style={{ color: '#5C6B63' }}>
                Powered by the YoungPreneurs Innovation platform.
              </div>
            </div>
            <Link
              href="/signup"
              className="inline-block shrink-0 rounded-full px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              style={{ background: HEADER }}
            >
              Start your journey
            </Link>
          </div>
          <p className="mt-6 text-center text-[12px] tracking-wide" style={{ color: '#8A948C' }}>
            {data.portfolio.portfolioId} · youngpreneurs.ai
          </p>
        </div>
      </div>
    </main>
  );
}
