'use client';

// Student dashboard — redesign (pixel-match of the approved prototype). The design lives in
// _prototype/: dashboard.scoped.css (all styling, scoped under #yp-dash), markup.js (the
// prototype body, with real values interpolated) and behavior.js (all interactions). This
// page fetches the student's real data, builds the markup once, injects it, and runs the
// behaviour against the mounted DOM. The global Navbar is suppressed on this route
// (components/shared/Navbar.js) because the prototype ships its own top bar.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { modules as modulesApi, auth, aiChat, submission, payment } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import { hasInnovationClub } from '@/lib/tiers';
import { useAuthStore } from '@/store/useAuthStore';
import { dashboardMarkup } from './_prototype/markup';
import { initDashboard } from './_prototype/behavior';
import './_prototype/dashboard.scoped.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Oxanium:wght@500;600;700;800&family=Rajdhani:wght@500;600;700&display=swap';

export default function StudentDashboard() {
  const router = useRouter();
  const doLogout = useAuthStore((s) => s.logout);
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
      const [mods, profile, ssi, wordBal, sub, lb, payStatus] = await Promise.all([
        modulesApi.getAll().catch(() => []),
        auth.getProfile().catch(() => null),
        aiChat.getSSI().catch(() => null),
        aiChat.getWordBalance().catch(() => null),
        submission.get().catch(() => null),
        modulesApi.getLeaderboard(5).catch(() => null),
        payment.getPaymentStatus().catch(() => null),
      ]);
      if (!alive) return;

      const list = Array.isArray(mods) ? mods : [];
      const modsTotal = list.length || 3;
      // Count completed modules from both sources — getAll()'s per-module userProgress and
      // the profile's modulesProgress[] (the array the submission page itself gates on) —
      // so the "Submit your idea" unlock here matches what /student/submission allows.
      const progressList = Array.isArray(profile?.modulesProgress) ? profile.modulesProgress : [];
      const doneFromList = list.filter((m) => (m.userProgress?.completionPercentage || 0) >= 100).length;
      const doneFromProfile = progressList.filter((mp) => (mp.completionPercentage || 0) >= 100).length;
      const modsDone = Math.min(modsTotal, Math.max(doneFromList, doneFromProfile));
      const modPct = modsTotal ? Math.round((modsDone / modsTotal) * 100) : 0;

      const ssiScore = Math.round(profile?.ssiScore || ssi?.overallScore || 0);
      const ssiGauge = Math.max(0.01, Math.min(1, ssiScore / 100));
      const xpPct = Math.min(100, ssiScore);

      const totalWords = wordBal?.totalWords || 2000;
      const remainingWords = wordBal?.remainingWords ?? (totalWords - (wordBal?.usedWords || 0));
      const wordsPct = totalWords ? Math.max(0, Math.min(100, Math.round((remainingWords / totalWords) * 100))) : 100;

      const name = (user?.name || 'Titan').trim().split(' ')[0] || 'Titan';
      const initial = (name[0] || 'T').toUpperCase();

      // Time tracked — sum of per-module timeSpent (stored in seconds), shown in hours.
      const totalSeconds = progressList.reduce((acc, mp) => acc + (mp.timeSpent || 0), 0);
      const timeH = Math.round((totalSeconds / 3600) * 10) / 10;

      // Learning streak (from the User.streak the profile endpoint advances).
      const streak = profile?.streak?.count || 0;
      const streakGoal = 3;
      const streakGoalPct = Math.min(100, Math.round((Math.min(streak, streakGoal) / streakGoal) * 100));

      // Recent activity — one row per module touched, newest first. auth-service returns a
      // lean profile (moduleId not populated), so resolve titles from the modules list;
      // the backend monolith populates moduleId.title, so handle both shapes.
      const fmtDur = (sec) => {
        const s = Math.max(0, Math.round(sec || 0));
        if (s < 60) return `${s}s`;
        const m = Math.round(s / 60);
        if (m < 60) return `${m}m`;
        return `${Math.floor(m / 60)}h ${m % 60}m`;
      };
      const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—');
      const titleById = {};
      list.forEach((m) => { if (m?._id) titleById[String(m._id)] = m.title; });
      const activity = [...progressList]
        .filter((mp) => mp.lastAccessedAt || mp.timeSpent || mp.completionPercentage)
        .sort((a, b) => new Date(b.lastAccessedAt || 0) - new Date(a.lastAccessedAt || 0))
        .slice(0, 5)
        .map((mp) => {
          const mid = mp.moduleId?._id || mp.moduleId;
          const pct = Math.round(mp.completionPercentage || 0);
          return {
            lesson: mp.moduleId?.title || titleById[String(mid)] || 'Module',
            time: fmtDur(mp.timeSpent),
            done: pct >= 100,
            progress: `${pct}%`,
            date: fmtDate(mp.lastAccessedAt),
          };
        });

      // Leaderboard — real top students by SSI, plus this student's rank.
      const leaderboard = (Array.isArray(lb?.leaderboard) ? lb.leaderboard : []).slice(0, 5);
      const userRank = lb?.currentUser?.rank || null;
      const userSsi = lb?.currentUser?.ssiScore ?? ssiScore;

      // Derivable badges only (game/club have no live source yet → not earned).
      const badges = [modsDone >= 1, streak >= 3, !!sub, false, false, modsDone >= 3 && !!sub];
      const badgesEarned = badges.filter(Boolean).length;

      // Paid state — drives the "Unlock Full Access" banner (shown only to unpaid accounts).
      // payment status is the reliable source; fall back to profile/user flags, and if every
      // source is unknown treat as unpaid (same as the old dashboard) so the upsell still shows.
      const isPaid = !!(payStatus?.isPaid || profile?.isPaid || user?.isPaid);
      // Innovation Club access is tier-gated (Extended+), not merely "paid" — mirror the
      // backend requireTier('extended'). Grandfathered paid users with no tier fall back to
      // 'legacy', which hasInnovationClub() treats as having access.
      const userTier = payStatus?.tier || profile?.tier || user?.tier || (isPaid ? 'legacy' : null);
      // Extended-tier features (Innovation Club AND the shareable Portfolio) — both gate on
      // requireTier('extended'), so one flag drives both locks on the dashboard.
      const canExtended = hasInnovationClub(userTier);

      setHtml(dashboardMarkup({
        name, initial, ssi: ssiScore, ssiGauge, xpPct,
        modsDone, modsTotal, modPct,
        badgesEarned, badgesTotal: 6,
        words: remainingWords, wordsPct,
        streak, streakGoal, streakGoalPct,
        timeH, activity, leaderboard, userRank, userSsi,
        isPaid, canExtended,
      }));
    })();

    return () => { alive = false; };
  }, [router]);

  // Run the prototype behaviour once the markup is in the DOM; clean up on unmount.
  useEffect(() => {
    if (!html || !rootRef.current) return undefined;
    const cleanup = initDashboard(rootRef.current, {
      onNav: (href) => router.push(href),
      onLogout: async () => { try { await doLogout(); } catch (_) { /* ignore */ } router.push('/login'); },
    });
    return cleanup;
  }, [html, router, doLogout]);

  return <div id="yp-dash" ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
