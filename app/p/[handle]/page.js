import Link from 'next/link';
import PortfolioSite from '@/components/portfolio/PortfolioSite';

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
      <main className="min-h-screen bg-[#060D0A] text-[#F4F1E9] flex items-center justify-center px-5">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-extrabold text-[#E7C878]">Portfolio not available</h1>
          <p className="text-[#F4F1E9]/55 mt-2">
            This portfolio doesn&rsquo;t exist or hasn&rsquo;t been published.
          </p>
          <Link
            href="/"
            className="inline-block mt-6 px-6 py-3 rounded-full bg-[#E7C878] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37]"
          >
            Go to YoungPreneurs
          </Link>
        </div>
      </main>
    );
  }

  return <PortfolioSite data={data} />;
}
