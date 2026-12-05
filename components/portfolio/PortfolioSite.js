'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

const SSI_DIMS = [
  ['selfAwareness', 'Self-Awareness'],
  ['understandingOpportunities', 'Understanding Opportunities'],
  ['resilience', 'Resilience'],
  ['growthExecution', 'Growth & Execution'],
  ['entrepreneurialLeadership', 'Entrepreneurial Leadership'],
];

const pretty = (s) => (s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
};
const num = (v) => Math.round(Number(v) || 0);

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = root.querySelectorAll('[data-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

function Sparkline({ points }) {
  if (!points || points.length < 2) return null;
  const W = 600;
  const H = 150;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const step = W / (points.length - 1);
  const pts = points.map((v, i) => [i * step, H - ((v - min) / range) * (H - 16) - 8]);
  const line = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `0,${H} ${line} ${W},${H}`;
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="pf-spark">
      <defs>
        <linearGradient id="pfSparkStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9A24C" />
          <stop offset="100%" stopColor="#F3D98B" />
        </linearGradient>
        <linearGradient id="pfSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(231,200,120,0.22)" />
          <stop offset="100%" stopColor="rgba(231,200,120,0)" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#pfSparkFill)" />
      <polyline
        points={line}
        fill="none"
        stroke="url(#pfSparkStroke)"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="4" fill="#F3D98B" />
    </svg>
  );
}

export default function PortfolioSite({ data }) {
  const ref = useReveal();
  const profile = data?.profile || {};
  const vis = data?.visibility || {};
  const ssi = data?.ssi || {};
  const timeline = Array.isArray(ssi.timeline) ? ssi.timeline : [];
  const journey = data?.journey || null;
  const missions = Array.isArray(data?.missionsSolved) ? data.missionsSolved : [];
  const achievements = Array.isArray(data?.achievements) ? data.achievements : [];
  const pid = data?.portfolio?.portfolioId || '';

  const fullName = profile.displayName || 'A YoungPreneur';
  const words = fullName.trim().split(/\s+/);
  const nameHead = words.length > 1 ? words.slice(0, -1).join(' ') : '';
  const nameTail = words.length > 1 ? words[words.length - 1] : words[0];

  const showJourney = vis.journey && journey;
  const showMissions = vis.missions && missions.length > 0;
  const showSSI = vis.ssi && ssi.assessed;
  const showAch = vis.achievements && achievements.length > 0;
  const growthDims =
    vis.growth && timeline.length >= 2
      ? SSI_DIMS.map(([k, label]) => ({
          label,
          d: num(timeline[timeline.length - 1].scores?.[k]) - num(timeline[0].scores?.[k]),
        }))
      : [];
  const interests = (vis.growth && journey?.interests) || [];
  const goals = (vis.growth && journey?.growthGoals) || [];

  let sectionNo = 0;
  const next = () => String(++sectionNo).padStart(2, '0');

  return (
    <div className="pf" ref={ref}>
      {/* ===================== HERO ===================== */}
      <header className="pf-hero">
        <div className="pf-hero-bg" aria-hidden />
        <div className="pf-grain" aria-hidden />
        <div className="pf-monogram" aria-hidden>
          {(nameTail || 'Y').charAt(0)}
        </div>

        <div className="pf-top">
          <span className="pf-mono">YOUNGPRENEURS<span className="pf-dot">·</span>PORTFOLIO</span>
          {pid && <span className="pf-mono pf-dim">{pid}</span>}
        </div>

        <div className="pf-hero-body">
          {journey?.level && (
            <div className="pf-eyebrow" data-reveal>
              <span className="pf-tick" /> {journey.level}
            </div>
          )}
          <h1 className="pf-name disp" data-reveal>
            {nameHead && <span className="pf-name-head">{nameHead}</span>}
            <span className="pf-name-tail">{nameTail}</span>
          </h1>
          {profile.tagline && (
            <p className="pf-tagline" data-reveal>
              {profile.tagline}
            </p>
          )}
          {profile.aspiration && (
            <p className="pf-lead" data-reveal>
              {profile.aspiration}
            </p>
          )}
        </div>

        <div className="pf-scroll" aria-hidden>
          <span className="pf-mono pf-dim">SCROLL</span>
          <span className="pf-scroll-line" />
        </div>
      </header>

      {/* ===================== STATS ===================== */}
      {showJourney && (
        <section className="pf-sec pf-stats" data-reveal>
          {[
            ['XP', journey.xp ?? 0],
            ['Missions', journey.counters?.missionsCompleted ?? missions.length],
            ['Week streak', journey.weeklyStreak ?? 0],
          ].map(([label, value]) => (
            <div className="pf-stat" key={label}>
              <div className="pf-stat-num disp">{value}</div>
              <div className="pf-stat-label pf-mono">{label}</div>
            </div>
          ))}
        </section>
      )}

      {/* ===================== MISSIONS ===================== */}
      {showMissions && (
        <section className="pf-sec">
          <div className="pf-sec-head" data-reveal>
            <span className="pf-sec-no disp">{next()}</span>
            <h2 className="pf-sec-title disp">Work</h2>
            <span className="pf-sec-meta pf-mono">{missions.length} projects solved</span>
          </div>
          <ul className="pf-work">
            {missions.map((m, i) => (
              <li className="pf-work-row" data-reveal key={m.missionId || i}>
                <span className="pf-work-idx disp">{String(i + 1).padStart(3, '0')}</span>
                <div className="pf-work-main">
                  <h3 className="pf-work-title disp">{m.title || 'Untitled project'}</h3>
                  {(m.caption || m.content) && (
                    <p className="pf-work-blurb">{m.caption || m.content}</p>
                  )}
                  <div className="pf-work-tags">
                    {[m.clubKey, m.surgeStage, m.difficulty].filter(Boolean).map((t) => (
                      <span className="pf-chip pf-mono" key={t}>
                        {pretty(t)}
                      </span>
                    ))}
                    {m.url && (
                      <a className="pf-work-link pf-mono" href={m.url} target="_blank" rel="noopener noreferrer">
                        Link ↗
                      </a>
                    )}
                    {m.fileUrl && (
                      <a className="pf-work-link pf-mono" href={m.fileUrl} target="_blank" rel="noopener noreferrer">
                        File ↗
                      </a>
                    )}
                  </div>
                </div>
                <div className="pf-work-aside pf-mono">
                  {m.xpAwarded > 0 && <span className="pf-work-xp">+{m.xpAwarded} XP</span>}
                  {m.completedAt && <span className="pf-dim">{fmtDate(m.completedAt)}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===================== SSI ===================== */}
      {showSSI && (
        <section className="pf-sec">
          <div className="pf-sec-head" data-reveal>
            <span className="pf-sec-no disp">{next()}</span>
            <h2 className="pf-sec-title disp">Character</h2>
            <span className="pf-sec-meta pf-mono">SSI™ Profile</span>
          </div>

          <div className="pf-ssi">
            <div className="pf-ssi-score" data-reveal>
              <div className="pf-ssi-big disp">{num(ssi.score)}</div>
              <div className="pf-ssi-of pf-mono">/ 100 overall</div>
              {timeline.length >= 2 && <Sparkline points={timeline.map((t) => t.overall)} />}
              {timeline.length >= 2 && (
                <div className="pf-ssi-range pf-mono pf-dim">
                  <span>{fmtDate(timeline[0].date)}</span>
                  <span>Today</span>
                </div>
              )}
            </div>

            <div className="pf-ssi-bars" data-reveal>
              {SSI_DIMS.map(([key, label]) => {
                const v = num(ssi.breakdown?.[key]);
                return (
                  <div className="pf-bar" key={key}>
                    <div className="pf-bar-top">
                      <span className="pf-bar-label">{label}</span>
                      <span className="pf-bar-val pf-mono">{v}</span>
                    </div>
                    <div className="pf-bar-track">
                      <span className="pf-bar-fill" style={{ '--w': `${Math.min(100, v)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===================== GROWTH ===================== */}
      {(growthDims.length > 0 || interests.length > 0 || goals.length > 0) && (
        <section className="pf-sec">
          <div className="pf-sec-head" data-reveal>
            <span className="pf-sec-no disp">{next()}</span>
            <h2 className="pf-sec-title disp">Growth</h2>
            <span className="pf-sec-meta pf-mono">Since first assessment</span>
          </div>
          <div className="pf-growth" data-reveal>
            {growthDims.length > 0 && (
              <div className="pf-growth-deltas">
                {growthDims.map((g) => (
                  <div className="pf-delta-row" key={g.label}>
                    <span className="pf-delta-label">{g.label}</span>
                    <span className={`pf-delta disp ${g.d > 0 ? 'up' : g.d < 0 ? 'down' : ''}`}>
                      {g.d > 0 ? `+${g.d}` : g.d}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {(interests.length > 0 || goals.length > 0) && (
              <div className="pf-growth-side">
                {interests.length > 0 && (
                  <div className="pf-growth-block">
                    <div className="pf-mono pf-dim pf-block-label">Interests</div>
                    <div className="pf-chips">
                      {interests.map((t) => (
                        <span className="pf-chip pf-mono" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {goals.length > 0 && (
                  <div className="pf-growth-block">
                    <div className="pf-mono pf-dim pf-block-label">Goals</div>
                    <ul className="pf-goals">
                      {goals.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================== RECOGNITION ===================== */}
      {showAch && (
        <section className="pf-sec">
          <div className="pf-sec-head" data-reveal>
            <span className="pf-sec-no disp">{next()}</span>
            <h2 className="pf-sec-title disp">Recognition</h2>
            <span className="pf-sec-meta pf-mono">{achievements.length} earned</span>
          </div>
          <ul className="pf-ach" data-reveal>
            {achievements.map((a) => (
              <li className="pf-ach-row" key={a._id}>
                <span className="pf-ach-dot" />
                <span className="pf-ach-title">{a.title}</span>
                {a.rarity && <span className="pf-ach-rarity pf-mono pf-dim">{a.rarity}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===================== FOOTER ===================== */}
      <footer className="pf-footer">
        <div className="pf-footer-grain" aria-hidden />
        <p className="pf-footer-eyebrow pf-mono pf-dim" data-reveal>
          Built on the YoungPreneurs Innovation Platform
        </p>
        <Link href="/signup" className="pf-footer-cta disp" data-reveal>
          Start your own <span className="pf-arrow">→</span>
        </Link>
        <div className="pf-footer-meta pf-mono pf-dim" data-reveal>
          <span>youngpreneurs.ai</span>
          <span>{pid}</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </footer>

      <style jsx global>{`
        .pf {
          --ink: #F4F1E9;
          --bg: #060D0A;
          --gold: #E7C878;
          --muted: rgba(244, 241, 233, 0.52);
          --faint: rgba(244, 241, 233, 0.10);
          --hair: rgba(244, 241, 233, 0.12);
          background: var(--bg);
          color: var(--ink);
          font-family: var(--font-inter), system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }
        .pf .disp { font-family: var(--font-oxanium), var(--font-inter), sans-serif; }
        .pf .pf-mono {
          font-family: var(--font-rajdhani), var(--font-inter), monospace;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          font-size: 11px;
          font-weight: 600;
        }
        .pf .pf-dim { color: var(--muted); }
        .pf .pf-dot { margin: 0 0.5em; color: var(--gold); }

        [data-reveal] {
          opacity: 0;
          transform: translate3d(0, 26px, 0);
          transition: opacity 0.9s cubic-bezier(0.2, 0.7, 0.2, 1),
            transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        [data-reveal].is-in { opacity: 1; transform: none; }

        /* ---------- HERO ---------- */
        .pf-hero {
          position: relative;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: clamp(22px, 4vw, 48px);
          overflow: hidden;
        }
        .pf-hero-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(90% 60% at 15% 0%, rgba(21, 74, 54, 0.55), transparent 60%),
            radial-gradient(70% 50% at 100% 100%, rgba(231, 200, 120, 0.12), transparent 55%),
            linear-gradient(180deg, #071511, #060D0A 70%);
        }
        .pf-grain {
          position: absolute;
          inset: 0;
          opacity: 0.05;
          mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        .pf-monogram {
          position: absolute;
          right: -4vw;
          bottom: -14vh;
          font-family: var(--font-oxanium), sans-serif;
          font-weight: 800;
          font-size: 64vh;
          line-height: 1;
          color: rgba(231, 200, 120, 0.04);
          pointer-events: none;
          user-select: none;
        }
        .pf-top {
          position: relative;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .pf-hero-body { position: relative; max-width: 1100px; padding: 6vh 0; }
        .pf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--gold);
          font-family: var(--font-rajdhani), sans-serif;
          text-transform: uppercase;
          letter-spacing: 0.28em;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: clamp(18px, 3vw, 30px);
        }
        .pf-tick { width: 26px; height: 1px; background: var(--gold); display: inline-block; }
        .pf-name {
          font-weight: 800;
          line-height: 0.86;
          letter-spacing: -0.03em;
          font-size: clamp(3rem, 12vw, 9rem);
          margin: 0;
        }
        .pf-name-head { display: block; color: var(--ink); }
        .pf-name-tail {
          display: block;
          background: linear-gradient(100deg, #F3D98B, #C9A24C 60%, #8A6D24);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .pf-tagline {
          margin: clamp(22px, 3vw, 34px) 0 0;
          font-size: clamp(1.15rem, 2.4vw, 1.9rem);
          font-weight: 300;
          color: var(--ink);
          max-width: 24ch;
          line-height: 1.25;
        }
        .pf-lead {
          margin: clamp(18px, 2vw, 26px) 0 0;
          font-size: clamp(1rem, 1.25vw, 1.15rem);
          color: var(--muted);
          max-width: 56ch;
          line-height: 1.6;
        }
        .pf-scroll {
          position: relative;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .pf-scroll-line {
          width: 64px;
          height: 1px;
          background: var(--hair);
          position: relative;
          overflow: hidden;
        }
        .pf-scroll-line::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 40%;
          background: var(--gold);
          animation: pfSlide 2.6s cubic-bezier(0.6, 0, 0.2, 1) infinite;
        }
        @keyframes pfSlide {
          0% { transform: translateX(-100%); }
          60%, 100% { transform: translateX(260%); }
        }

        /* ---------- SECTION SHELL ---------- */
        .pf-sec {
          position: relative;
          max-width: 1180px;
          margin: 0 auto;
          padding: clamp(64px, 11vw, 150px) clamp(22px, 4vw, 48px);
        }
        .pf-sec-head {
          display: flex;
          align-items: baseline;
          gap: clamp(14px, 2vw, 26px);
          border-top: 1px solid var(--hair);
          padding-top: 26px;
          margin-bottom: clamp(36px, 5vw, 64px);
        }
        .pf-sec-no {
          font-size: clamp(0.9rem, 1.1vw, 1.1rem);
          color: var(--gold);
          font-weight: 700;
          letter-spacing: 0.05em;
        }
        .pf-sec-title {
          font-size: clamp(2rem, 5.2vw, 4rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1;
          margin: 0;
          flex: 1;
        }
        .pf-sec-meta { color: var(--muted); white-space: nowrap; }

        /* ---------- STATS ---------- */
        .pf-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: clamp(20px, 4vw, 60px);
          padding-top: clamp(40px, 7vw, 90px);
          padding-bottom: 0;
        }
        .pf-stat { border-top: 1px solid var(--hair); padding-top: 22px; }
        .pf-stat-num {
          font-size: clamp(2.6rem, 7vw, 5.5rem);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.03em;
          background: linear-gradient(170deg, #FFFDF6, #E7C878);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .pf-stat-label { margin-top: 12px; color: var(--muted); }

        /* ---------- WORK ---------- */
        .pf-work { list-style: none; margin: 0; padding: 0; }
        .pf-work-row {
          display: grid;
          grid-template-columns: auto 1fr auto;
          gap: clamp(16px, 3vw, 44px);
          align-items: start;
          padding: clamp(26px, 3.4vw, 42px) 0;
          border-top: 1px solid var(--hair);
          transition: background 0.5s ease;
        }
        .pf-work-row:last-child { border-bottom: 1px solid var(--hair); }
        .pf-work-row:hover { background: linear-gradient(90deg, rgba(231, 200, 120, 0.04), transparent 70%); }
        .pf-work-idx {
          font-size: clamp(0.85rem, 1vw, 1rem);
          color: var(--gold);
          font-weight: 700;
          padding-top: 0.5em;
          letter-spacing: 0.05em;
        }
        .pf-work-title {
          font-size: clamp(1.5rem, 3.4vw, 2.7rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.04;
          margin: 0;
          transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .pf-work-row:hover .pf-work-title { transform: translateX(10px); }
        .pf-work-blurb {
          margin: 14px 0 0;
          color: var(--muted);
          font-size: clamp(0.95rem, 1.1vw, 1.08rem);
          line-height: 1.6;
          max-width: 60ch;
        }
        .pf-work-tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; align-items: center; }
        .pf-chip {
          border: 1px solid var(--hair);
          border-radius: 999px;
          padding: 5px 12px;
          color: var(--muted);
          font-size: 10.5px;
        }
        .pf-work-link { color: var(--gold); text-decoration: none; }
        .pf-work-link:hover { text-decoration: underline; }
        .pf-work-aside { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; text-align: right; padding-top: 0.6em; }
        .pf-work-xp { color: var(--gold); font-weight: 700; letter-spacing: 0.1em; }

        /* ---------- SSI ---------- */
        .pf-ssi {
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          gap: clamp(32px, 6vw, 90px);
          align-items: start;
        }
        .pf-ssi-big {
          font-size: clamp(5rem, 16vw, 12rem);
          font-weight: 800;
          line-height: 0.8;
          letter-spacing: -0.04em;
          background: linear-gradient(165deg, #FFFDF6, #E7C878 55%, #B8902E);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .pf-ssi-of { margin-top: 14px; color: var(--muted); }
        .pf-spark { width: 100%; height: auto; margin-top: clamp(22px, 3vw, 36px); display: block; }
        .pf-ssi-range { display: flex; justify-content: space-between; margin-top: 10px; }
        .pf-ssi-bars { display: flex; flex-direction: column; gap: clamp(18px, 2.4vw, 30px); padding-top: 1vh; }
        .pf-bar-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 11px; }
        .pf-bar-label { font-size: clamp(0.95rem, 1.3vw, 1.2rem); font-weight: 500; }
        .pf-bar-val { color: var(--gold); font-size: 13px; }
        .pf-bar-track { height: 2px; background: var(--faint); position: relative; overflow: hidden; }
        .pf-bar-fill {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 0;
          background: linear-gradient(90deg, #C9A24C, #F3D98B);
          transition: width 1.3s cubic-bezier(0.2, 0.7, 0.2, 1) 0.15s;
        }
        [data-reveal].is-in .pf-bar-fill { width: var(--w); }

        /* ---------- GROWTH ---------- */
        .pf-growth { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(32px, 6vw, 80px); align-items: start; }
        .pf-delta-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding: clamp(14px, 1.6vw, 20px) 0;
          border-top: 1px solid var(--hair);
        }
        .pf-delta-row:last-child { border-bottom: 1px solid var(--hair); }
        .pf-delta-label { font-size: clamp(1rem, 1.4vw, 1.3rem); font-weight: 500; }
        .pf-delta { font-size: clamp(1.3rem, 2.4vw, 2rem); font-weight: 800; color: var(--muted); letter-spacing: -0.02em; }
        .pf-delta.up { color: #7FD4A3; }
        .pf-delta.down { color: #E58B7B; }
        .pf-growth-side { display: flex; flex-direction: column; gap: 32px; }
        .pf-block-label { margin-bottom: 14px; }
        .pf-chips { display: flex; flex-wrap: wrap; gap: 10px; }
        .pf-goals { list-style: none; margin: 0; padding: 0; }
        .pf-goals li {
          padding: 12px 0;
          border-top: 1px solid var(--hair);
          color: var(--ink);
          font-size: clamp(0.95rem, 1.1vw, 1.08rem);
          line-height: 1.5;
        }

        /* ---------- RECOGNITION ---------- */
        .pf-ach { list-style: none; margin: 0; padding: 0; column-gap: 60px; }
        .pf-ach-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: clamp(14px, 1.6vw, 20px) 0;
          border-top: 1px solid var(--hair);
        }
        .pf-ach-row:last-child { border-bottom: 1px solid var(--hair); }
        .pf-ach-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--gold); flex: none; }
        .pf-ach-title { font-size: clamp(1.05rem, 1.6vw, 1.45rem); font-weight: 500; flex: 1; letter-spacing: -0.01em; }
        .pf-ach-rarity { font-size: 10px; }

        /* ---------- FOOTER ---------- */
        .pf-footer {
          position: relative;
          overflow: hidden;
          text-align: center;
          padding: clamp(80px, 14vw, 180px) clamp(22px, 4vw, 48px) clamp(40px, 6vw, 70px);
          background: radial-gradient(70% 90% at 50% 120%, rgba(21, 74, 54, 0.6), transparent 60%);
          border-top: 1px solid var(--hair);
        }
        .pf-footer-eyebrow { margin-bottom: 26px; }
        .pf-footer-cta {
          display: inline-block;
          font-size: clamp(2.2rem, 7vw, 5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--ink);
          text-decoration: none;
          line-height: 1;
        }
        .pf-footer-cta .pf-arrow {
          display: inline-block;
          color: var(--gold);
          transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .pf-footer-cta:hover .pf-arrow { transform: translateX(14px); }
        .pf-footer-meta {
          display: flex;
          justify-content: center;
          gap: clamp(16px, 4vw, 40px);
          margin-top: clamp(40px, 7vw, 80px);
          flex-wrap: wrap;
        }

        /* ---------- RESPONSIVE ---------- */
        @media (max-width: 760px) {
          .pf-ssi, .pf-growth { grid-template-columns: 1fr; }
          .pf-stats { grid-template-columns: 1fr; gap: 0; }
          .pf-stat { padding: 22px 0; }
          .pf-work-row { grid-template-columns: auto 1fr; }
          .pf-work-aside { grid-column: 2; flex-direction: row; justify-content: flex-start; gap: 16px; padding-top: 4px; }
          .pf-sec-head { flex-wrap: wrap; }
          .pf-sec-meta { flex-basis: 100%; }
        }
      `}</style>
    </div>
  );
}
