'use client';

// Techverse 6.4 — ported visual system (room, mission library, mission screen).
// Faithful to the approved 6.4 prototype (liquid glass, circuit covers, compact
// cards, SURGE phase grouping) but wired to the live IC5 backend instead of the
// prototype's localStorage. All selectors are scoped under `.tvx` so nothing
// leaks into the shared IC5 shell. Fonts reuse the shell's (Space Grotesk /
// Instrument Sans / JetBrains Mono) to stay consistent across the three clubs.

// --- SURGE week grouping (library shows letters only, per 6.4) ----------------
export const PHASES = [
  { key: 'S', letter: 'S', name: 'S — Spot & Shift', lo: 1, hi: 10, desc: 'Notice what matters, identify problems and build confidence through guided starts.' },
  { key: 'U', letter: 'U', name: 'U — Unbundle & Understand', lo: 11, hi: 20, desc: 'Break systems into parts, read evidence and understand how technology behaves.' },
  { key: 'R', letter: 'R', name: 'R — Reframe & Run', lo: 21, hi: 30, desc: 'Experiment with alternatives, test ideas and run your own versions.' },
  { key: 'G', letter: 'G', name: 'G — Generate & Go', lo: 31, hi: 41, desc: 'Generate and build real things, from apps and levels to AI and systems.' },
  { key: 'E', letter: 'E', name: 'E — Evaluate & Empower', lo: 42, hi: 52, desc: 'Evaluate, optimise and lead — ship, measure and empower others.' },
];

// SURGE week-grouping letter from the backend `surgeStage` key.
export const STAGE_LETTER = {
  'spot-shift': 'S',
  'unbundle-understand': 'U',
  'reframe-run': 'R',
  'generate-go': 'G',
  'evaluate-empower': 'E',
};
export const STAGE_NAME = {
  'spot-shift': 'Spot & Shift',
  'unbundle-understand': 'Unbundle & Understand',
  'reframe-run': 'Reframe & Run',
  'generate-go': 'Generate & Go',
  'evaluate-empower': 'Evaluate & Empower',
};
export const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Advanced' };
export const DIFF_CLASS = { easy: 'easy', medium: 'medium', hard: 'advanced' };

export const phaseIndexFor = (week) => PHASES.findIndex((p) => week >= p.lo && week <= p.hi);

// 6.4 difficulty ramp: Guided/Easy 1–10, Medium 11–30, Advanced 31–52. Used as a
// fallback for locked cards, whose difficulty field the backend withholds.
export const diffForWeek = (w) => (w <= 10 ? 'easy' : w <= 30 ? 'medium' : 'hard');

// Per-club hero copy + art. Techverse is the 6.4 reference; the other two clubs
// fall back to their own backend name/tagline and club art.
export const CLUB_HERO = {
  techverse: {
    kicker: 'WORLD 01 / TECHNOLOGY & INNOVATION',
    title: 'Techverse',
    blurb: 'Decode. Build. Innovate. Explore code, AI, logic and digital systems. Develop your thinking, one mission at a time.',
    meta: 'CODE / AI / SYSTEMS / CREATION',
    art: '/ic5/tech.webp',
  },
  'social-impact': {
    kicker: 'WORLD 02 / SOCIAL IMPACT & SUSTAINABILITY',
    title: 'Social Impact Lab',
    blurb: 'Spot real problems, prototype kinder solutions and take action. Turn empathy into design, one mission at a time.',
    meta: 'PEOPLE / PLANET / DESIGN / ACTION',
    art: '/ic5/impact.webp',
  },
};
export const clubArt = (clubKey) =>
  ({ techverse: '/ic5/tech.webp', 'social-impact': '/ic5/impact.webp', 'creator-studio': '/ic5/creator.webp' }[clubKey] ||
    '/ic5/hero.webp');

// Per-club week cover art, shipped to /public/ic5/<clubKey>/W01.svg … W52.svg
// (Techverse circuit covers; Social Impact Lab illustrated covers).
export const coverSrc = (week, clubKey = 'techverse') => `/ic5/${clubKey}/W${String(week).padStart(2, '0')}.svg`;
// Clubs that have per-week cover art shipped (others fall back to a gradient tile).
export const CLUBS_WITH_COVERS = new Set(['techverse', 'social-impact']);
export const pad2 = (n) => String(n).padStart(2, '0');

// Human countdown to an ISO unlock date.
export const countdown = (iso) => {
  if (!iso) return '—';
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'now';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d}d ${h}h` : `${h}h`;
};
export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'soon';

// Card status label from the backend status + draft flag.
export const stateLabel = (m) => {
  switch (m.status) {
    case 'complete': return 'Complete';
    case 'under_review': return 'In review';
    case 'needs_revision': return 'Revise';
    case 'in_progress': return 'Resume';
    case 'locked': return 'Locked';
    default: return m.hasDraft ? 'Resume' : 'Ready';
  }
};

// One stylesheet, injected once. Ported from prototype style-01→03/06 cascade,
// resolved to the final values and scoped under `.tvx`.
const CSS = `
.tvx{ --tvink:#f3f8f9; --tvmut:#9db3bc; --tvmut2:#7f99a4; --tvgold:#f0c56a; --tvgreen:#55d5a6; --tvblue:#8ac9e9; }
.tvx *{ box-sizing:border-box; }
.tvx h1,.tvx h2,.tvx h3,.tvx h4,.tvx p{ margin:0; }

/* ---------- Room hero (tv64) ---------- */
.tvx .tv-hero{ position:relative; min-height:365px; display:flex; align-items:center; border-radius:30px;
  background:#08151f; overflow:hidden; border:1px solid rgba(255,255,255,.07); isolation:isolate;
  box-shadow:0 26px 70px rgba(0,0,0,.42); }
.tvx .tv-hero > img{ position:absolute; inset:0 0 0 auto; width:77%; height:100%; object-fit:cover;
  object-position:75% 50%; z-index:-2; }
.tvx .tv-hero:before{ content:''; position:absolute; inset:0; z-index:-1;
  background:linear-gradient(90deg,#07151ffb 0%,#08151fe8 33%,#08151f55 59%,#08151f08 100%); }
.tvx .tv-hero-copy{ padding:38px; max-width:560px; }
.tvx .tv-hero h1{ font:700 clamp(44px,6vw,80px)/1 'Space Grotesk',sans-serif; letter-spacing:-.045em; color:#fff; margin:8px 0 14px; }
.tvx .tv-hero p{ color:#c6dce5; max-width:400px; font-size:15px; line-height:1.6; }
.tvx .tv-label{ font:700 10px/1 'JetBrains Mono',monospace; letter-spacing:.22em; text-transform:uppercase; color:#a3d9e8; }
.tvx .tv64-chip{ display:inline-block; margin-top:16px; padding:8px 13px; background:#142e3a8c; border:1px solid #ffffff25;
  backdrop-filter:blur(16px); border-radius:30px; color:#e1f5fd; font-size:11.5px; }
.tvx .tv-hero-meta{ position:absolute; right:22px; bottom:22px; padding:12px 16px; background:#0618228a;
  border:1px solid #ffffff25; border-radius:16px; backdrop-filter:blur(16px); font:600 11.5px/1 'JetBrains Mono',monospace;
  letter-spacing:.14em; color:#cfe6f1; }
.tvx .tv-hero-actions{ display:flex; gap:10px; flex-wrap:wrap; margin-top:20px; }

/* ---------- KPI strip ---------- */
.tvx .tv-kpis{ display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin:18px 0 28px; }
.tvx .tv-kpi{ background:linear-gradient(145deg,#c0e4e516,#a8dbdf07); border:1px solid #badde523; backdrop-filter:blur(18px);
  box-shadow:inset 0 1px 0 #ffffff10; border-radius:18px; padding:16px 18px; }
.tvx .tv-kpi small{ color:#9bb0bd; font-size:12px; }
.tvx .tv-kpi b{ display:block; font:650 24px/1.1 'Space Grotesk',sans-serif; letter-spacing:-.03em; color:#f0f7fc; margin-top:6px; }
.tvx .progress{ height:8px; margin-top:12px; background:rgba(255,255,255,.07); border-radius:20px; overflow:hidden; border:1px solid rgba(255,255,255,.05); }
.tvx .progress > span{ display:block; height:100%; border-radius:20px;
  background:linear-gradient(90deg,#14bf86,#56b8ff 58%,#efc56c 100%); box-shadow:0 0 16px rgba(24,197,138,.4); }

/* ---------- Review banner ---------- */
.tvx .tv64-preview{ margin:4px 0 20px; padding:10px 14px; color:#e8d6ac; border:1px solid #bca06a55;
  border-radius:14px; background:#a7863610; font-size:12.5px; }

/* ---------- Toolbar + filters ---------- */
.tvx .tv-toolbar{ display:flex; align-items:flex-end; justify-content:space-between; gap:14px; flex-wrap:wrap; margin:6px 0 14px; }
.tvx .tv-toolbar h2{ font:650 25px 'Space Grotesk',sans-serif; letter-spacing:-.02em; color:#fff; }
.tvx .tv-filters{ display:flex; gap:7px; flex-wrap:wrap; margin-bottom:6px; }
.tvx .tv-filter{ border-radius:999px; padding:9px 15px; font:600 12.5px 'Instrument Sans',sans-serif; cursor:pointer;
  background:#d9f2f20c; border:1px solid #badde526; color:#e6f2f3; transition:background .15s,border-color .15s; }
.tvx .tv-filter:hover{ border-color:#8de0c45b; }
.tvx .tv-filter.active{ background:#74c7b12a; border-color:#8de0c45b; color:#fff; }

/* ---------- Phase heading ---------- */
.tvx .tv-phase{ display:flex; align-items:baseline; justify-content:space-between; gap:12px;
  border-bottom:1px solid #a7ced424; padding:10px 0; margin:26px 0 12px; }
.tvx .tv-phase b{ font:650 15px 'Space Grotesk',sans-serif; letter-spacing:.02em; color:#e6f5fe; }
.tvx .tv-phase .desc{ display:block; font-size:11.5px; color:#8aa2ae; letter-spacing:0; margin-top:3px; font-weight:500; }
.tvx .tv-phase small{ color:#9db1c0; font:500 12px 'JetBrains Mono',monospace; white-space:nowrap; }

/* ---------- Mission grid + card ---------- */
.tvx .tv-mission-grid{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; }
.tvx .tv-mission{ display:flex; flex-direction:column; border-radius:18px; overflow:hidden; min-width:0; text-align:left;
  border:1px solid #c8e9e424; background:linear-gradient(150deg,#b8dde917,#b4e2d705);
  box-shadow:inset 0 1px 0 #ffffff12,0 12px 30px #0003; backdrop-filter:blur(20px);
  transition:transform .18s,border-color .18s; cursor:pointer; padding:0; }
.tvx .tv-mission:hover{ transform:translateY(-2px); border-color:#9fe5d366; }
.tvx .tv-mission.locked{ opacity:.85; cursor:default; }
.tvx .tv-mission.locked:hover{ transform:none; border-color:#c8e9e424; }
.tvx .tv62-current{ border-color:#91e5c867; box-shadow:0 0 0 1px #72d6b52a,0 14px 35px #0004; }
.tvx .tv-art{ position:relative; aspect-ratio:2.58; background:#0b202a; overflow:hidden; }
.tvx .tv-art img{ width:100%; height:100%; display:block; object-fit:cover; }
.tvx .tv62-art-label{ position:absolute; left:8px; top:7px; color:#d8e9ed; font:600 10px/1 'JetBrains Mono',monospace;
  letter-spacing:.08em; background:#081822a0; padding:4px 6px; border-radius:5px; }
.tvx .tv-art-status{ position:absolute; top:7px; right:7px; border-radius:999px; background:#081822aa; backdrop-filter:blur(15px);
  border:1px solid #cee9e32d; color:#eff5f6; padding:4px 8px; font:600 9.5px/1 'Instrument Sans',sans-serif; }
.tvx .tv-mission-body{ display:flex; flex-direction:column; gap:6px; padding:12px; flex:1; }
.tvx .tv-mission-body h3{ font:650 15px/1.15 'Space Grotesk',sans-serif; letter-spacing:-.01em; color:#f3f8f9; min-height:34px; }
.tvx .tv62-meta{ display:flex; justify-content:space-between; gap:5px; align-items:center; color:#b8c9cc; font-size:10.5px; }
.tvx .tv62-level{ color:#b4dfc8; font-weight:700; }
.tvx .tv62-level.medium{ color:#e9c98a; }
.tvx .tv62-level.advanced{ color:#a7cbef; }
.tvx .tv62-skills{ height:30px; overflow:hidden; color:#9fb8be; font-size:11px; line-height:1.35; }
.tvx .tv62-lock{ font-size:11px; color:#91a8ae; min-height:32px; display:flex; align-items:center; gap:5px; }
.tvx .tv-cta{ display:inline-flex; align-items:center; justify-content:space-between; gap:7px; width:100%; margin-top:auto;
  padding:9px 12px; border-radius:11px; font:650 11.5px 'Space Grotesk',sans-serif; min-height:34px; cursor:pointer;
  background:linear-gradient(135deg,#338b75,#1b6658); border:1px solid #83dbb950; color:#eaffff; }
.tvx .tv-cta:hover{ filter:saturate(1.08); box-shadow:0 10px 22px rgba(13,126,95,.3); }
.tvx .tv-cta.light{ background:#c1e2e312; border:1px solid #badde530; color:#dff4ff; }

/* ---------- Mission detail ---------- */
.tvx .tv-back{ background:none; border:0; color:#9db3bc; cursor:pointer; font:500 13px 'Instrument Sans',sans-serif; margin-bottom:14px; }
.tvx .tv-back:hover{ color:#e6f5fe; }
.tvx .tv-detail{ max-width:820px; }
.tvx .tv-cover{ position:relative; border-radius:24px; overflow:hidden; border:1px solid #c8e9e42e; background:#0b202a;
  aspect-ratio:3.2; margin-bottom:18px; box-shadow:0 20px 55px rgba(0,0,0,.4); }
.tvx .tv-cover img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.tvx .tv-cover:after{ content:''; position:absolute; inset:0; background:linear-gradient(0deg,#08151fe8,#08151f22 55%,transparent); }
.tvx .tv-cover-cap{ position:absolute; left:20px; bottom:16px; right:20px; z-index:1; }
.tvx .tv-cover-cap .tv-label{ color:#a3d9e8; }
.tvx .tv-cover-cap h1{ font:700 clamp(24px,4vw,36px) 'Space Grotesk',sans-serif; letter-spacing:-.02em; color:#fff; margin-top:6px; }
.tvx .tv-status-pill{ position:absolute; top:14px; right:14px; z-index:1; padding:5px 11px; border-radius:999px;
  font:600 11px 'Instrument Sans',sans-serif; background:#081822bb; backdrop-filter:blur(12px); }
.tvx .tv-chips{ display:flex; flex-wrap:wrap; gap:8px; margin:0 0 18px; }
.tvx .tv-chip{ display:inline-flex; align-items:center; padding:5px 12px; border-radius:999px; background:rgba(255,255,255,.03);
  font:600 11.5px 'Space Grotesk',sans-serif; letter-spacing:.01em; border:1px solid currentColor; }
.tvx .tv-section{ background:linear-gradient(145deg,#c0e4e514,#a8dbdf06); border:1px solid #badde523; backdrop-filter:blur(16px);
  box-shadow:inset 0 1px 0 #ffffff0e; border-radius:22px; padding:20px; margin-bottom:16px; }
.tvx .tv-sec-label{ font:600 11.5px 'JetBrains Mono',monospace; letter-spacing:.14em; text-transform:uppercase; color:#8aa2ae; margin:0 0 10px; }
.tvx .tv-section p{ color:#dce9ee; font-size:15px; line-height:1.62; }
.tvx .tv-brief-block{ margin-top:16px; }
.tvx .tv-brief-block h4{ font:600 10.5px 'JetBrains Mono',monospace; letter-spacing:.14em; text-transform:uppercase; color:#7f99a4; margin:0 0 6px; }
.tvx .tv-brief-block p{ font-size:14px; line-height:1.6; }
.tvx .tv-hint{ display:flex; gap:10px; align-items:flex-start; margin-top:16px; background:rgba(240,197,106,.08);
  border:1px solid #f0c56a66; border-radius:14px; padding:12px 14px; }
.tvx .tv-hint p{ font-size:13.5px; line-height:1.55; color:#e9dcc0; }
.tvx .tv-input, .tvx .tv-textarea{ width:100%; background:#0b1b24; border:1px solid #2d495d; border-radius:12px; color:#edf4f7;
  padding:12px; font:400 14px 'Instrument Sans',sans-serif; }
.tvx .tv-textarea{ resize:vertical; }
.tvx .tv-btn{ padding:11px 22px; border-radius:12px; border:0; cursor:pointer; font:700 14px 'Space Grotesk',sans-serif; }
.tvx .tv-btn.primary{ background:#f0c56a; color:#071116; }
.tvx .tv-btn.primary:disabled{ opacity:.5; cursor:not-allowed; }
.tvx .tv-btn.ghost{ background:#112433; border:1px solid #2d495d; color:#edf4f7; font-weight:600; }
.tvx .tv-done{ background:rgba(85,213,166,.08); border:1px solid #0e7f60; }
.tvx .tv-done h3{ font:700 18px 'Space Grotesk',sans-serif; color:#55d5a6; }

/* ---------- Mission interior (lab / game) ---------- */
.tvx .tv-lab{ background:linear-gradient(145deg,#c0e4e514,#a8dbdf06); border:1px solid #badde523; backdrop-filter:blur(18px);
  box-shadow:inset 0 1px 0 #ffffff0e; border-radius:22px; padding:20px; }
.tvx .tv-lab-prompt{ color:#dce9ee; font-size:15px; line-height:1.55; margin:0 0 16px; }
.tvx .tv-action{ display:inline-flex; align-items:center; justify-content:center; gap:7px; margin-top:16px;
  padding:11px 22px; border-radius:12px; cursor:pointer; font:650 13.5px 'Space Grotesk',sans-serif; letter-spacing:0;
  background:#163648; color:#dff4ff; border:1px solid #35617a; min-height:40px; }
.tvx .tv-action:hover:not(:disabled){ background:#24516a; }
.tvx .tv-action:disabled{ opacity:.45; cursor:not-allowed; }
.tvx .tv-action.primary{ background:linear-gradient(135deg,#338b75,#1b6658); border:1px solid #83dbb950; color:#eaffff; }
.tvx .tv-action.primary:hover:not(:disabled){ filter:saturate(1.1); box-shadow:0 12px 26px rgba(13,126,95,.3); }
.tvx .tv-feedback{ margin-top:14px; padding:11px 14px; border-radius:14px; font:600 13.5px 'Instrument Sans',sans-serif;
  background:rgba(255,255,255,.04); border:1px solid #badde526; color:#dce9ee; }
.tvx .tv-feedback.good{ background:rgba(85,213,166,.1); border-color:#55d5a655; color:#8ff0cf; }
.tvx .tv-feedback.bad{ background:rgba(255,120,120,.08); border-color:#ff8a8a55; color:#ffb3b3; }
.tvx .tv-canvas{ border-radius:16px; background:#0c202a; border:1px solid #badde523; }

/* ---------- Responsive ---------- */
@media(max-width:1300px){ .tvx .tv-mission-grid{ grid-template-columns:repeat(4,minmax(0,1fr)); } }
@media(max-width:900px){
  .tvx .tv-mission-grid{ grid-template-columns:repeat(3,minmax(0,1fr)); }
  .tvx .tv-kpis{ grid-template-columns:repeat(2,1fr); }
  .tvx .tv-hero h1{ font-size:48px; }
}
@media(max-width:600px){
  .tvx .tv-mission-grid{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
  .tvx .tv-mission-body{ padding:9px; }
  .tvx .tv-mission-body h3{ font-size:13px; }
  .tvx .tv62-skills{ font-size:10px; }
  .tvx .tv-hero-copy{ padding:24px; }
  .tvx .tv-hero-meta{ display:none; }
  .tvx .tv-phase{ flex-direction:column; align-items:flex-start; gap:4px; }
  .tvx .tv-phase small{ white-space:normal; }
}
`;

// Scoped to `.tvx`; rendering it on more than one Techverse page is harmless.
export function TechverseStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
