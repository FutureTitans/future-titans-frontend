'use client';

// Shared portal navbar (green/gold glass, always visible as a horizontal bar across the top on
// desktop; collapses to the bottom .dock on mobile), matching the nav on the dashboard / Learn /
// Build / Profile redesigns. Uses Next <Link>, so moving between pages is a client-side SPA
// transition (no full reload). Mount it as a sibling of a page's content and give that content
// `padding-top` (desktop) so it isn't covered.
//
// Props: active — which item to highlight ('dashboard'|'learn'|'journey'|'club'|'products'|'game'|'build');
//        streak, ssi — the student's real stats for the rail footer.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { ssiBandName } from '@/lib/ssiBand';

const ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  book: <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  flag: <path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  users: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2" /></g>,
  box: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></g>,
  trophy: <path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4m-4 4h8m-6-4h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  flame: <path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.3-5 .2 1.6 1 2.6 2 3C11 8.5 11.3 5 12 2z" fill="currentColor" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" />,
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
};
const Ico = ({ k }) => <svg viewBox="0 0 24 24">{ICONS[k]}</svg>;

const R = {
  dashboard: '/student/dashboard',
  modules: '/student/modules',
  profile: '/student/profile',
  club: '/student/innovation-club',
  products: '/products',
  submission: '/student/submission',
};

export default function PortalRail({ active = 'products', streak = 0, ssi = 0 }) {
  const router = useRouter();
  const doLogout = useAuthStore((s) => s.logout);
  const cls = (k) => `rail-link${active === k ? ' active' : ''}`;
  const handleLogout = async () => {
    try { await doLogout(); } catch (_) { /* ignore */ }
    router.push('/login');
  };
  return (
    <>
      <aside className="rail" aria-label="Main navigation">
        <nav>
          <Link className={cls('dashboard')} href={R.dashboard} title="Dashboard"><Ico k="home" /><span>Dashboard</span></Link>
          <Link className={cls('learn')} href={R.modules} title="Learn"><Ico k="book" /><span>Learn</span></Link>
          <Link className={cls('journey')} href={R.profile} title="Titan Journey"><Ico k="flag" /><span>Titan Journey</span></Link>
          <Link className={cls('club')} href={R.club} title="Innovation Club"><Ico k="users" /><span>Innovation Club</span></Link>
          <Link className={cls('products')} href={R.products} title="Products"><Ico k="box" /><span>Products</span></Link>
          <Link className={cls('game')} href={`${R.dashboard}#game`} title="Catch Zunnova"><Ico k="trophy" /><span>Catch Zunnova</span></Link>
          <div className="rail-sep" aria-hidden="true" />
          <Link className="rail-stat stat-streak" href={R.profile} title="Learning streak"><Ico k="flame" /><b>{streak}</b><span>Day streak</span></Link>
          <Link className="rail-stat stat-ssi" href={R.profile} title="Founder Path band"><Ico k="bolt" /><b>{ssiBandName(ssi)}</b><span>Founder Path</span></Link>
        </nav>
        <Link className={`rail-cta${active === 'build' ? ' on' : ''}`} href={R.submission} title="Build an Idea"><Ico k="bulb" /><span>Build an Idea</span></Link>
        <button type="button" className="rail-logout" onClick={handleLogout} title="Log out"><Ico k="logout" /><span>Log out</span></button>
      </aside>

      <nav className="dock" aria-label="Mobile navigation">
        <Link href={R.dashboard} className={active === 'dashboard' ? 'active' : ''}><Ico k="home" /><span>Home</span></Link>
        <Link href={R.modules} className={active === 'learn' ? 'active' : ''}><Ico k="book" /><span>Learn</span></Link>
        <Link href={R.submission} className="dock-main"><Ico k="bulb" /></Link>
        <Link href={R.club} className={active === 'club' ? 'active' : ''}><Ico k="users" /><span>Club</span></Link>
        <Link href={R.profile} className={active === 'journey' ? 'active' : ''}><Ico k="flag" /><span>Journey</span></Link>
      </nav>

      <style jsx>{`
        /* Horizontal top navbar: always visible, no hover-expand. Mobile falls back to .dock below. */
        .rail {
          position: fixed; top: 12px; left: 12px; right: 12px; height: 60px; z-index: 60;
          border-radius: 18px; display: flex; flex-direction: row; align-items: center;
          gap: 3px; padding: 0 10px 0 12px; overflow: visible;
          background: rgba(255, 255, 255, .82);
          backdrop-filter: blur(22px) saturate(170%); -webkit-backdrop-filter: blur(22px) saturate(170%);
          border: 1px solid rgba(15, 42, 28, .08);
          box-shadow: 0 18px 44px -24px rgba(15, 42, 28, .5), inset 0 1px 0 #fff;
        }
        .rail nav { display: flex; flex-direction: row; align-items: center; gap: 1px; flex: 1; min-width: 0; }
        .rail :global(.rail-link), .rail :global(.rail-cta), .rail :global(.rail-stat) {
          position: relative; display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 8px;
          border-radius: 11px; font-family: 'Rajdhani', system-ui, sans-serif; font-weight: 700; font-size: 14.5px;
          letter-spacing: .03em; color: #34493c; white-space: nowrap; text-decoration: none; transition: background .25s, color .25s, filter .25s;
        }
        .rail :global(svg) { width: 20px; height: 20px; flex: none; }
        .rail :global(.rail-link:hover) { background: rgba(14, 42, 27, .06); color: #0e2a1b; }
        .rail :global(.rail-link.active) { background: #0e2a1b; color: #e5c872; box-shadow: 0 8px 20px -8px rgba(14, 42, 27, .6); }
        .rail :global(.rail-link.active svg) { color: #e5c872; }
        .rail :global(.rail-cta) { background: linear-gradient(135deg, #f5d76e 0%, #d4af37 50%, #b8952e 100%); color: #0a1e13; box-shadow: 0 8px 20px -8px rgba(212, 175, 55, .8); height: 42px; }
        .rail :global(.rail-cta:hover) { filter: brightness(1.04); }
        .rail :global(.rail-logout) {
          position: relative; display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 8px;
          border-radius: 11px; font-family: 'Rajdhani', system-ui, sans-serif; font-weight: 700; font-size: 14.5px;
          letter-spacing: .03em; color: #34493c; white-space: nowrap; cursor: pointer; border: 0;
          background: none; transition: background .25s, color .25s;
        }
        .rail :global(.rail-logout svg) { width: 20px; height: 20px; flex: none; }
        .rail :global(.rail-logout:hover) { background: rgba(220, 38, 38, .1); color: #b91c1c; }
        .rail :global(.rail-sep) { flex: 1 1 auto; width: auto; height: 0; min-width: 6px; margin: 0; background: none; }
        .rail :global(.rail-stat) { height: 38px; gap: 7px; font-weight: 800; padding: 0 9px; }
        .rail :global(.rail-stat:hover) { background: rgba(14, 42, 27, .06); }
        .rail :global(.rail-stat svg) { width: 18px; height: 18px; }
        .rail :global(.rail-stat b) { font-size: 15px; color: #0e2a1b; min-width: 12px; }
        .rail :global(.rail-stat span) { font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: #6b7d71; font-weight: 700; }
        .rail :global(.stat-streak svg) { color: #c4683f; }
        .rail :global(.stat-ssi svg) { color: #a8852a; }
        /* stat captions stay hidden in the top bar (icon + value only) so a word-length
           Founder Path band never overflows under the Build-an-Idea CTA */
        .rail :global(.rail-stat span) { display: none; }
        /* As the bar narrows, shed the SECONDARY labels first (Founder Path word → Log out
           → Build an Idea) so the PRIMARY nav labels (Dashboard, Learn, …) stay visible on
           1366-class panels and display-scaled touch laptops (e.g. 1920px @ 150% = 1280 CSS px),
           which otherwise collapsed the whole bar to icons. */
        @media (max-width: 1300px) { .rail :global(.stat-ssi b) { display: none; } }
        @media (max-width: 1180px) { .rail :global(.rail-logout span) { display: none; } }
        @media (max-width: 1060px) { .rail :global(.rail-cta span) { display: none; } }
        @media (max-width: 940px)  { .rail :global(.rail-link span) { display: none; } }

        .dock { display: none; }
        @media (max-width: 760px) {
          .rail { display: none; }
          .dock {
            position: fixed; left: 12px; right: 12px; bottom: 12px; height: 66px; z-index: 60;
            display: flex; align-items: center; justify-content: space-around; padding: 6px;
            border-radius: 22px; background: rgba(255, 255, 255, .9);
            backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
            border: 1px solid rgba(15, 42, 28, .08); box-shadow: 0 18px 40px -18px rgba(15, 42, 28, .5);
          }
          .dock :global(a) { display: flex; flex-direction: column; align-items: center; gap: 2px; color: #34493c; text-decoration: none; font: 700 10px 'Rajdhani', system-ui, sans-serif; letter-spacing: .04em; text-transform: uppercase; padding: 6px 10px; border-radius: 14px; }
          .dock :global(svg) { width: 20px; height: 20px; }
          .dock :global(a.active) { color: #0e2a1b; }
          .dock :global(.dock-main) { background: linear-gradient(135deg, #f5d76e, #d4af37 60%, #b8952e); color: #0a1e13; width: 50px; height: 50px; border-radius: 16px; justify-content: center; box-shadow: 0 10px 24px -10px rgba(212, 175, 55, .9); }
          .dock :global(.dock-main svg) { width: 24px; height: 24px; }
        }
      `}</style>
    </>
  );
}
