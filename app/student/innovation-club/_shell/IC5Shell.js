'use client';

// Innovation Club 5.0 — dark "gaming" shell (bottle-green / gold identity).
// Palette harvested from the IC 5.0 Ultra Gaming UI mockup.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { getUser } from '@/lib/auth';

export const IC5_FONTS =
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';

export const T = {
  bg: '#071116', panel: '#0e1b24', panel2: '#112433', card: '#0d1923',
  line: '#1e3443', line2: '#2d495d', ink: '#edf4f7', text: '#dce9ee',
  muted: '#8ca4b0', muted2: '#6f8692', gold: '#f2c779', gold2: '#ba8331',
  green: '#18c58a', green2: '#0e7f60', blue: '#42a8ff', purple: '#a770ff',
  radius: 22,
};

const BASE = '/student/innovation-club';
const NAV = [
  { key: 'profile', href: `${BASE}`, label: 'Profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 4-6 8-6s8 2 8 6' },
  { key: 'rooms', href: `${BASE}/rooms`, label: 'Rooms', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { key: 'missions', href: `${BASE}/missions`, label: 'Missions', icon: 'M12 2v4M12 18v4M2 12h4M18 12h4M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  { key: 'community', href: `${BASE}/community`, label: 'Community', icon: 'M7 8h10M7 12h6M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12z' },
  { key: 'calendar', href: `${BASE}/calendar`, label: 'Calendar', icon: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4' },
  { key: 'live', href: `${BASE}/live`, label: 'Live', icon: 'M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.1 8.1a5 5 0 0 0 0 7.8M15.9 8.1a5 5 0 0 1 0 7.8' },
  { key: 'roadmap', href: `${BASE}/roadmap`, label: 'Roadmap', icon: 'M4 20l4-10 4 6 4-14 4 18' },
  { key: 'badges', href: `${BASE}/badges`, label: 'Badges', icon: 'M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 17l-5.5 2.5 1-6.3L3 8.9 9 8z' },
];

const activeKey = (p) => {
  if (p === BASE) return 'profile';
  for (const n of NAV) if (n.key !== 'profile' && p.startsWith(n.href)) return n.key;
  if (p.startsWith(`${BASE}/clubs`)) return 'rooms';
  return 'profile';
};

export default function IC5Shell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = activeKey(pathname);
  const [user, setUser] = useState(null);
  const [journey, setJourney] = useState(null);

  useEffect(() => {
    setUser(getUser());
    studentIC.getJourney().then(setJourney).catch((e) => {
      // The Innovation Club is an Extended-tier (Titan Core / Titan+) feature. If the API
      // gates us out (403 with requiredTier), send the student to the plans page to upgrade
      // instead of leaving them on a broken/empty Club shell.
      if (e?.requiredTier) router.replace('/student/plans');
    });
  }, [pathname, router]);

  const xp = journey?.xp || 0;
  const level = journey?.level || 1;
  const initial = (user?.name || user?.email || 'S')[0]?.toUpperCase();

  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={IC5_FONTS} />
      <style>{`
        .ic5, .ic5 *, .ic5 *::before, .ic5 *::after { box-sizing: border-box; }
        .ic5 a { text-decoration: none; color: inherit; }
        .ic5 ::-webkit-scrollbar { width: 9px; height: 9px; }
        .ic5 ::-webkit-scrollbar-thumb { background: ${T.line2}; border-radius: 9px; }
        .ic5 button:focus-visible, .ic5 a:focus-visible, .ic5 input:focus-visible, .ic5 textarea:focus-visible { outline: 2px solid ${T.gold}; outline-offset: 2px; }
        @keyframes ic5rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ic5fade { from { opacity: 0; } to { opacity: 1; } }
        .ic5-nav-item:hover { background: rgba(242,199,121,.10); color: ${T.gold} !important; }
        @media (min-width: 900px) { .ic5-burger { display: none !important; } }
        @media (max-width: 899px) { .ic5-side { display: none !important; } }
      `}</style>

      <div className="ic5" style={{
        fontFamily: "'Instrument Sans', system-ui, sans-serif",
        background: T.bg, color: T.text, minHeight: '100dvh', display: 'flex',
      }}>
        {/* Sidebar */}
        <nav className="ic5-side" aria-label="Innovation Club" style={{
          width: 96, flex: 'none', background: '#060e13', borderRight: `1px solid ${T.line}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0', gap: 2,
          position: 'sticky', top: 0, height: '100dvh',
        }}>
          <Link href="/student/dashboard" aria-label="Back to dashboard" style={{
            width: 44, height: 44, borderRadius: 13, display: 'grid', placeItems: 'center',
            font: "700 14px 'Space Grotesk', sans-serif", color: '#071116', background: T.gold, marginBottom: 14,
          }}>FT</Link>
          {NAV.map((n) => {
            const on = active === n.key;
            return (
              <Link key={n.key} href={n.href} title={n.label} className="ic5-nav-item" style={{
                width: 76, borderRadius: 14, padding: '10px 0 8px', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 6, transition: 'background .15s, color .15s',
                background: on ? 'rgba(242,199,121,.14)' : 'transparent',
                color: on ? T.gold : 'rgba(220,233,238,.62)',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
                <span style={{ font: "600 12px/1 'Instrument Sans', sans-serif" }}>{n.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Main */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header style={{
            height: 64, flex: 'none', borderBottom: `1px solid ${T.line}`, background: 'rgba(7,17,22,.9)',
            backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', gap: 12,
            padding: '0 clamp(14px,2.4vw,26px)', position: 'sticky', top: 0, zIndex: 30,
          }}>
            <span style={{ font: "700 16px 'Space Grotesk', sans-serif", color: T.ink, letterSpacing: '-.01em' }}>
              Innovation <span style={{ color: T.gold }}>Club</span>
            </span>
            <div style={{ flex: 1 }} />
            <span style={{
              display: 'flex', alignItems: 'center', gap: 7, border: `1px solid ${T.line2}`,
              background: T.panel, borderRadius: 999, padding: '8px 14px',
            }}>
              <span style={{ color: T.gold }}>⚡</span>
              <span style={{ font: "600 14px/1 'JetBrains Mono', monospace", color: T.gold }}>{xp} XP</span>
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 6, border: `1px solid ${T.line2}`,
              background: T.panel, borderRadius: 999, padding: '8px 14px',
              font: "600 13px 'Space Grotesk', sans-serif", color: T.green,
            }}>Level {level}</span>
            <Link href="/student/profile" aria-label="Profile" style={{
              width: 40, height: 40, borderRadius: 12, background: T.panel2, border: `1px solid ${T.line2}`,
              color: T.gold, font: "600 13px 'Space Grotesk', sans-serif", display: 'grid', placeItems: 'center',
            }}>{initial}</Link>
          </header>

          {/* Mobile tab bar */}
          <div className="ic5-burger" style={{
            display: 'flex', gap: 4, overflowX: 'auto', padding: '10px 12px',
            borderBottom: `1px solid ${T.line}`, background: T.panel,
          }}>
            {NAV.map((n) => (
              <Link key={n.key} href={n.href} style={{
                flex: 'none', padding: '7px 13px', borderRadius: 999,
                font: "600 13px 'Instrument Sans', sans-serif",
                background: active === n.key ? 'rgba(242,199,121,.16)' : 'transparent',
                color: active === n.key ? T.gold : T.muted,
              }}>{n.label}</Link>
            ))}
          </div>

          <main style={{ flex: 1, overflow: 'auto' }}>
            <div style={{ maxWidth: 1180, margin: '0 auto', padding: 'clamp(18px,3vw,34px) clamp(14px,3vw,34px) 90px', animation: 'ic5fade .3s ease both' }}>
              {children}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
