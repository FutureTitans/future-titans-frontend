'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { payment, auth } from '@/lib/api';
import { isStudent } from '@/lib/auth';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import PortalRail from '@/components/student/PortalRail';
import { PRODUCTS_HTML } from '@/components/landing/productsMarkup';

// Dark-green product/journey page built from the approved design export.
// Gated: logged-in PAID students only. Not a public page — unauthenticated users are sent to
// /login, logged-in-but-unpaid users to the /student/plans paywall. The markup lives in
// components/landing/productsMarkup.js (HTML string) and is injected per the marketing-page
// convention; in-page anchors resolve to section ids inside it.
export default function Products() {
  const router = useRouter();
  const [status, setStatus] = useState('checking'); // 'checking' | 'ok'
  const [railStats, setRailStats] = useState({ streak: 0, ssi: 0 });

  useEffect(() => {
    document.title = 'Products | Youngpreneurs';
    if (!isStudent()) { router.replace('/login'); return; }
    let cancelled = false;
    (async () => {
      try {
        const [data, profile] = await Promise.all([
          payment.getPaymentStatus(),
          auth.getProfile().catch(() => null),
        ]);
        if (cancelled) return;
        setRailStats({
          streak: Number(profile?.streak?.count) || 0,
          ssi: Math.max(0, Math.min(100, Math.round(Number(profile?.ssiScore) || 0))),
        });
        if (data?.isPaid) setStatus('ok');
        else router.replace('/student/plans');
      } catch {
        if (!cancelled) router.replace('/student/plans');
      }
    })();
    return () => { cancelled = true; };
  }, [router]);

  if (status !== 'ok') {
    return (
      <div style={{ minHeight: '100vh', background: '#071F1B', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#071F1B' }}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
      />
      <PortalRail active="products" streak={railStats.streak} ssi={railStats.ssi} />
      <div
        className="products-shell"
        style={{
          background: '#071F1B',
          color: '#ECFDF5',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          overflowX: 'clip',
        }}
        dangerouslySetInnerHTML={{ __html: PRODUCTS_HTML }}
      />
      <style jsx>{`
        .products-shell { padding-left: 84px; }
        @media (max-width: 760px) { .products-shell { padding-left: 0; padding-bottom: 96px; } }
      `}</style>
    </div>
  );
}
