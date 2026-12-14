'use client';

// My Profile — redesign (port of the approved Youngpreneurs-Profile-Design prototype). The
// design lives in _prototype/: profile.scoped.css (styling, scoped under #yp-profile),
// markup.js (the prototype body with the dashboard rail swapped in) and behavior.js (all
// dynamic rendering + the real profile load/save wiring). This page fetches the real profile,
// module progress, submission state and tier, maps them to the behaviour's initialData shape,
// injects the markup, and runs the behaviour — passing the real update-profile API and a
// Vercel Blob photo upload as callbacks. Interests and photo-removal are intentionally absent
// (no backend field / no clear-photo endpoint). The global Navbar + GlobalAIChat are
// suppressed on /student/profile (this page ships its own chrome).
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { auth, modules, payment, submission } from '@/lib/api';
import { isStudent, setUser as persistUser } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { hasInnovationClub } from '@/lib/tiers';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { buildMarkup } from './_prototype/markup';
import { initProfile } from './_prototype/behavior';
import './_prototype/profile.scoped.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Saira:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap';

// Build the behaviour's initialData from the real profile + module list + submission + tier.
function toInitialData(profile, modulesList, submitted, paidOverride) {
  const list = Array.isArray(modulesList) ? modulesList : [];
  const prog = (m) => {
    const chapters = Array.isArray(m.chapters) ? m.chapters.length : 0;
    const pct = Math.max(0, Math.min(100, Math.round(Number(m.userProgress?.completionPercentage) || 0)));
    const completed = Array.isArray(m.userProgress?.completedChapters) ? m.userProgress.completedChapters.length : 0;
    let done = completed || (pct > 0 && chapters ? Math.round((pct / 100) * chapters) : 0);
    done = Math.max(0, Math.min(chapters, done));
    return { chapters, pct, done };
  };
  let started = 0, completedMods = 0;
  list.forEach((m) => { const p = prog(m); if (p.pct > 0 || p.done > 0) started += 1; if (p.pct >= 100) completedMods += 1; });

  // "Current" module: first in progress, else first not started, else first.
  let current = list.find((m) => { const p = prog(m); return p.pct > 0 && p.pct < 100; })
    || list.find((m) => prog(m).pct === 0)
    || list[0]
    || null;
  let moduleData = { id: null, name: 'Module', lessonsTotal: 0, lessonsDone: 0, href: '/student/modules' };
  if (current) {
    const p = prog(current);
    const id = String(current._id || '');
    moduleData = { id, name: current.title || 'Module', lessonsTotal: p.chapters, lessonsDone: p.done, href: id ? `/student/modules/${id}` : '/student/modules' };
  }

  const joined = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '';
  const paid = typeof paidOverride === 'boolean' ? paidOverride : !!profile?.isPaid;
  const icAccess = paid && hasInnovationClub(profile?.tier || 'legacy');

  return {
    name: profile?.name || '',
    studentId: profile?.studentId || '',
    email: profile?.email || '',
    joined,
    paid,
    school: profile?.school || '',
    city: profile?.city || '',
    country: profile?.country || '',
    ssi: Math.max(0, Math.min(100, Math.round(Number(profile?.ssiScore) || 0))),
    streak: Number(profile?.streak?.count) || 0,
    bio: profile?.bio || '',
    photo: profile?.profilePicture || null,
    modulesStarted: started,
    modulesCompleted: completedMods,
    submitted: !!submitted,
    icAccess,
    module: moduleData,
  };
}

export default function StudentProfilePage() {
  const router = useRouter();
  const doLogout = useAuthStore((s) => s.logout);
  const rootRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [html, setHtml] = useState('');
  const dataRef = useRef(null);

  useEffect(() => {
    if (!isStudent()) { router.push('/login'); return undefined; }

    if (!document.querySelector('link[data-yp-profile-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = FONTS; link.setAttribute('data-yp-profile-fonts', '');
      document.head.appendChild(link);
    }

    let alive = true;
    (async () => {
      const [profile, modulesList, pay, sub] = await Promise.all([
        auth.getProfile().catch(() => null),
        modules.getAll().catch(() => []),
        payment.getPaymentStatus().catch(() => null),
        submission.get().catch(() => null),
      ]);
      if (!alive) return;

      const submitted = !!sub && sub.submissionStatus === 'submitted';
      const paid = typeof pay?.isPaid === 'boolean' ? pay.isPaid : undefined;
      dataRef.current = toInitialData(profile || {}, modulesList, submitted, paid);

      setHtml(buildMarkup({ streak: dataRef.current.streak, ssi: dataRef.current.ssi }));
      setReady(true);
    })();

    return () => { alive = false; };
  }, [router]);

  useEffect(() => {
    if (!html || !rootRef.current) return undefined;
    const cleanup = initProfile(rootRef.current, {
      initialData: dataRef.current,
      onSave: async (payload) => {
        const res = await auth.updateProfile(payload);
        // Keep the Zustand-backed stored user in step so the global chrome reflects edits.
        try { if (res?.user) persistUser(res.user); } catch (_) { /* non-fatal */ }
        return res;
      },
      onUploadPhoto: async (file) => {
        const res = await upload(`profile-${Date.now()}-${file.name}`, file, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        return res.url;
      },
      onNav: (href) => router.push(href),
      onLogout: async () => { try { await doLogout(); } catch (_) { /* ignore */ } router.push('/login'); },
    });
    return cleanup;
  }, [html, router, doLogout]);

  if (!ready) return <LoadingSpinner message="Loading your profile..." />;

  return <div id="yp-profile" ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
