'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { payment, auth } from '@/lib/api';
import { isStudent } from '@/lib/auth';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import PortalRail from '@/components/student/PortalRail';

// Animated product page. The design is a self-contained canvas export (React runtime +
// Mustache bindings + scroll/carousel animation) that can't be inlined as a plain string, so
// its own files are served statically from public/products-design/ (with the design's own top
// nav stripped) and embedded in a frame. We keep the app's PortalRail on the left — the frame
// fills the area beside it. All of the design's links are in-page (#) anchors / mailto:.
// Gated: logged-in PAID students only (unauth → /login, unpaid → /student/plans).
const DESIGN_SRC = '/products-design/index.html';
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
      <div style={{ minHeight: '100vh', background: '#ffffff', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', overflow: 'hidden', background: '#ffffff' }}>
      <PortalRail active="products" streak={railStats.streak} ssi={railStats.ssi} />
      <div className="pd-frame-wrap">
        <iframe title="Youngpreneurs product tour" src={DESIGN_SRC} loading="eager" />
      </div>
      <style jsx>{`
        .pd-frame-wrap { position: fixed; inset: 0; padding-left: 84px; background: #ffffff; }
        .pd-frame-wrap iframe { width: 100%; height: 100%; border: 0; display: block; background: #ffffff; }
        @media (max-width: 760px) { .pd-frame-wrap { padding-left: 0; padding-bottom: 72px; } }
      `}</style>
    </div>
  );
}
