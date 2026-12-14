'use client';

// Build an Idea — redesign (pixel-match of the approved prototype). The design lives in
// _prototype/: build.scoped.css (styling, scoped under #yp-build), markup.js (the prototype
// body with the dashboard rail swapped in) and behavior.js (all interactions + the real
// draft/upload/submit wiring). This page enforces access (paid + at least one module
// complete + not-yet-submitted), loads any existing draft, injects the markup and runs the
// behaviour against it, passing the real submission APIs as callbacks. The global Navbar and
// GlobalAIChat are both suppressed on /student/submission (they ship their own chrome here).
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { submission, payment, auth } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { buildMarkup } from './_prototype/markup';
import { initBuild } from './_prototype/behavior';
import './_prototype/build.scoped.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Saira:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap';

export default function StudentSubmissionPage() {
  const router = useRouter();
  const doLogout = useAuthStore((s) => s.logout);
  const rootRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [html, setHtml] = useState('');
  const initialDataRef = useRef(null);

  // ---- access check + load existing draft ----
  useEffect(() => {
    if (!isStudent()) { router.push('/login'); return undefined; }

    if (!document.querySelector('link[data-yp-build-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = FONTS; link.setAttribute('data-yp-build-fonts', '');
      document.head.appendChild(link);
    }

    let alive = true;
    (async () => {
      const [pay, profile] = await Promise.all([
        payment.getPaymentStatus().catch(() => null),
        auth.getProfile().catch(() => null),
      ]);
      if (!alive) return;

      if (!pay?.isPaid) { router.replace('/student/dashboard'); return; }

      // Module-completion gate — mirror the old page: prefer the dedicated endpoint,
      // fall back to the profile's modulesProgress[].
      let canSubmit = false;
      try {
        const cs = await auth.checkCompletionStatus();
        canSubmit = !!cs?.canSubmit;
      } catch (_) {
        const mp = Array.isArray(profile?.modulesProgress) ? profile.modulesProgress : [];
        canSubmit = mp.some((m) => (m.completionPercentage || 0) >= 100);
      }
      if (!alive) return;
      if (!canSubmit) { router.replace('/student/dashboard'); return; }

      const existing = await submission.get().catch(() => null);
      if (!alive) return;
      if (existing && existing.submissionStatus === 'submitted') { router.replace('/student/dashboard'); return; }
      initialDataRef.current = existing && Object.keys(existing).length ? existing : null;

      const user = getUser();
      const name = (user?.name || 'Titan').trim().split(' ')[0] || 'Titan';
      const initial = (name[0] || 'T').toUpperCase();
      const streak = Number(profile?.streak?.count) || 0;
      const ssi = Math.max(0, Math.min(100, Math.round(Number(profile?.ssiScore) || 0)));
      setHtml(buildMarkup({ name, initial, streak, ssi }));
      setReady(true);
    })();

    return () => { alive = false; };
  }, [router]);

  // ---- run the behaviour once the markup is in the DOM ----
  useEffect(() => {
    if (!html || !rootRef.current) return undefined;
    const cleanup = initBuild(rootRef.current, {
      initialData: initialDataRef.current,
      onSaveDraft: (payload) => submission.saveDraft(payload),
      onSubmit: (payload) => submission.submit(payload),
      onUpload: async (file, { kind, onProgress } = {}) => {
        const prefix = kind === 'Video' ? 'submission-video' : 'submission';
        const res = await upload(`${prefix}-${Date.now()}-${file.name}`, file, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          onUploadProgress: (e) => { if (onProgress && typeof e?.percentage === 'number') onProgress(e.percentage / 100); },
        });
        return res.url;
      },
      onNav: (href) => router.push(href),
      onLogout: async () => { try { await doLogout(); } catch (_) { /* ignore */ } router.push('/login'); },
    });
    return cleanup;
  }, [html, router, doLogout]);

  if (!ready) return <LoadingSpinner message="Loading your idea..." />;

  return <div id="yp-build" ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
