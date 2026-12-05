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

export default async function PublicPortfolioPage({ params }) {
  const data = await getPortfolio(params.handle);

  if (!data || !data.portfolio) {
    return (
      <main className="min-h-screen bg-[#08160D] text-white flex items-center justify-center px-5">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-extrabold text-[#E5C872]">Portfolio not available</h1>
          <p className="text-white/55 mt-2">
            This portfolio doesn&rsquo;t exist or hasn&rsquo;t been published.
          </p>
          <Link
            href="/"
            className="inline-block mt-6 px-6 py-3 rounded-full bg-[#E5C872] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37]"
          >
            Go to YoungPreneurs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08160D] text-white">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg,#E5C872 0,#E5C872 1px,transparent 1px,transparent 14px)',
        }}
      />
      {/* Brand bar */}
      <header className="relative border-b border-[#1E5233]/30">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
          <Link href="/" className="text-[#E5C872] font-extrabold tracking-tight">
            YoungPreneurs
          </Link>
          <span className="text-white/40 text-[11px] font-bold uppercase tracking-[0.18em]">
            Titan Portfolio
          </span>
        </div>
      </header>

      <div className="relative max-w-3xl mx-auto px-5 py-10">
        <PortfolioPreview data={data} visibility={data.visibility} editor={false} />

        {/* Footer CTA */}
        <div className="mt-10 rounded-2xl border border-[#1E5233]/40 bg-[linear-gradient(160deg,#123420,#0A1E13)] p-6 text-center">
          <p className="text-white/70 text-sm">Built with the YoungPreneurs Innovation platform.</p>
          <Link
            href="/signup"
            className="inline-block mt-4 px-6 py-3 rounded-full bg-[#E5C872] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37]"
          >
            Start your own journey
          </Link>
        </div>

        <p className="text-center text-white/30 text-[11px] mt-6">
          {data.portfolio.portfolioId} · youngpreneurs.ai
        </p>
      </div>
    </main>
  );
}
