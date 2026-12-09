'use client';

// Student dashboard — redesign (pixel-match of the approved prototype). The design lives in
// _prototype/: dashboard.scoped.css (all styling, scoped under #yp-dash), markup.js (the
// prototype body, with real values interpolated) and behavior.js (all interactions). This
// page fetches the student's real data, builds the markup once, injects it, and runs the
// behaviour against the mounted DOM. The global Navbar is suppressed on this route
// (components/shared/Navbar.js) because the prototype ships its own top bar.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { modules as modulesApi, auth, aiChat, submission } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import { dashboardMarkup } from './_prototype/markup';
import { initDashboard } from './_prototype/behavior';
import './_prototype/dashboard.scoped.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Oxanium:wght@500;600;700;800&family=Rajdhani:wght@500;600;700&display=swap';

export default function StudentDashboard() {
  const router = useRouter();
  const rootRef = useRef(null);
  const [html, setHtml] = useState('');

  useEffect(() => {
    if (!isStudent()) { router.push('/login'); return; }

    // Load the prototype's fonts once (Oxanium / Rajdhani / Inter).
    if (!document.querySelector('link[data-yp-dash-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = FONTS; link.setAttribute('data-yp-dash-fonts', '');
      document.head.appendChild(link);
    }

    let alive = true;
    (async () => {
      const user = getUser();
      const [mods, profile, ssi, wordBal, sub] = await Promise.all([
        modulesApi.getAll().catch(() => []),
        auth.getProfile().catch(() => null),
        aiChat.getSSI().catch(() => null),
        aiChat.getWordBalance().catch(() => null),
        submission.get().catch(() => null),
      ]);
      if (!alive) return;

      const list = Array.isArray(mods) ? mods : [];
      const modsTotal = list.length || 3;
      const modsDone = list.filter((m) => (m.userProgress?.completionPercentage || 0) >= 100).length;
      const modPct = modsTotal ? Math.round((modsDone / modsTotal) * 100) : 0;

      const ssiScore = Math.round(profile?.ssiScore || ssi?.overallScore || 0);
      const ssiGauge = Math.max(0.01, Math.min(1, ssiScore / 100));
      const xpPct = Math.min(100, ssiScore);

      const totalWords = wordBal?.totalWords || 2000;
      const remainingWords = wordBal?.remainingWords ?? (totalWords - (wordBal?.usedWords || 0));
      const wordsPct = totalWords ? Math.max(0, Math.min(100, Math.round((remainingWords / totalWords) * 100))) : 100;

      const name = (user?.name || 'Titan').trim().split(' ')[0] || 'Titan';
      const initial = (name[0] || 'T').toUpperCase();

      // Derivable badges only (streak/game/club have no live source yet → not earned).
      const badges = [modsDone >= 1, false, !!sub, false, false, modsDone >= 3 && !!sub];
      const badgesEarned = badges.filter(Boolean).length;

      setHtml(dashboardMarkup({
        name, initial, ssi: ssiScore, ssiGauge, xpPct,
        modsDone, modsTotal, modPct,
        badgesEarned, badgesTotal: 6,
        words: remainingWords, wordsPct,
        streak: 0, streakGoal: 3, streakGoalPct: 0,
      }));
    })();

    return () => { alive = false; };
  }, [router]);

  // Run the prototype behaviour once the markup is in the DOM; clean up on unmount.
  useEffect(() => {
    if (!html || !rootRef.current) return undefined;
    const cleanup = initDashboard(rootRef.current);
    return cleanup;
  }, [html]);

  return <div id="yp-dash" ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
