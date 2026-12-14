'use client';

// Learn · "Choose Your Level" — white-glass redesign. The design lives in
// components/student/learnPageMarkup.js (styling + markup, scoped under #yp-learn) and
// learnPageBehavior.js (interactions). This page fetches the student's modules + payment
// status, normalises them, builds the markup once, injects it, and runs the behaviour.
// The nav is the app's dashboard rail (always visible, hover-to-expand); the global Navbar
// is suppressed on this route (components/shared/Navbar.js), and GlobalAIChat already is.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { modules, payment, auth } from '@/lib/api';
import { isStudent } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import {
  LEARN_PAGE_STYLE,
  normalizeModules,
  buildLearnHtml,
} from '@/components/student/learnPageMarkup';
import { initLearnPage } from '@/components/student/learnPageBehavior';

const FONTS = 'https://fonts.googleapis.com/css2?family=Saira:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap';

export default function StudentModulesPage() {
  const router = useRouter();
  const doLogout = useAuthStore((s) => s.logout);
  const [modulesList, setModulesList] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [railStats, setRailStats] = useState({ streak: 0, ssi: 0 });
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isStudent()) { router.push('/login'); return; }

    // Load the design's fonts once (Saira / Inter / Rajdhani).
    if (!document.querySelector('link[data-yp-learn-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = FONTS; link.setAttribute('data-yp-learn-fonts', '');
      document.head.appendChild(link);
    }

    let cancelled = false;
    (async () => {
      try {
        const [modulesData, paymentData, profileData] = await Promise.all([
          modules.getAll().catch(() => []),
          payment.getPaymentStatus().catch(() => null),
          auth.getProfile().catch(() => null),
        ]);
        if (cancelled) return;
        setModulesList(Array.isArray(modulesData) ? modulesData : []);
        setPaymentStatus(paymentData);
        setRailStats({
          streak: Number(profileData?.streak?.count) || 0,
          ssi: Math.max(0, Math.min(100, Math.round(Number(profileData?.ssiScore) || 0))),
        });
      } catch (err) {
        console.error('Failed to load learn page:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [router]);

  const normalized = useMemo(() => normalizeModules(modulesList), [modulesList]);

  const html = useMemo(() => {
    if (loading) return '';
    return buildLearnHtml(normalized, { isPaid: !!paymentStatus?.isPaid, streak: railStats.streak, ssi: railStats.ssi });
  }, [loading, normalized, paymentStatus, railStats]);

  useEffect(() => {
    if (loading) return undefined;
    const root = containerRef.current;
    if (!root) return undefined;
    const cleanup = initLearnPage(root, {
      modules: normalized,
      onNav: (href) => router.push(href),
      onLogout: async () => { try { await doLogout(); } catch (_) { /* ignore */ } router.push('/login'); },
    });
    return cleanup;
  }, [loading, html, normalized, router, doLogout]);

  if (loading) return <LoadingSpinner message="Loading modules..." />;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LEARN_PAGE_STYLE }} />
      <div id="yp-learn" ref={containerRef} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
