'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { payment, auth } from '@/lib/api';
import { isStudent } from '@/lib/auth';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import PortalRail from '@/components/student/PortalRail';
import { mountProductsDesign } from '@/components/student/productsDesign';

// Animated product page. The design is a canvas export with its own React runtime (Mustache
// bindings, scroll/carousel animation); it's inlined into the page and driven by its own runtime
// (see productsDesign.js) rather than framed — the app sets X-Frame-Options: DENY, which blocks
// even same-origin iframes. Its own top nav was stripped; we keep the app's PortalRail on the
// left and the design fills the area beside it. All design links are in-page (#) / mailto:.
// Gated: logged-in PAID students only (unauth → /login, unpaid → /student/plans).
export default function Products() {
  const router = useRouter();
  const [status, setStatus] = useState('checking'); // 'checking' | 'ok'
  const [railStats, setRailStats] = useState({ streak: 0, ssi: 0 });
  const hostRef = useRef(null);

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

  // Inline the animated design + run its own runtime once the page is authorized.
  useEffect(() => {
    if (status !== 'ok' || !hostRef.current) return undefined;
    let cancelled = false;
    let detach = () => {};
    mountProductsDesign(hostRef.current)
      .then((d) => { if (cancelled) d(); else detach = d; })
      .catch(() => { /* runtime/network failure — host stays empty */ });
    return () => { cancelled = true; detach(); };
  }, [status]);

  if (status !== 'ok') {
    return (
      <div style={{ minHeight: '100vh', background: '#ffffff', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff' }}>
      <PortalRail active="products" streak={railStats.streak} ssi={railStats.ssi} />
      <div ref={hostRef} className="pd-host-wrap" />
      <style jsx>{`
        .pd-host-wrap { padding-left: 84px; background: #ffffff; min-height: 100vh; }
        @media (max-width: 760px) { .pd-host-wrap { padding-left: 0; padding-bottom: 72px; } }
      `}</style>
    </div>
  );
}
