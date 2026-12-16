'use client';

// Social Impact Lab V1.7 — ported visual system (room, mission library, mission
// screen). Faithful to the approved prototype's final "room-home" design (green/
// teal liquid glass, illustrated covers, compact cards, SURGE phase grouping) but
// wired to the live IC5 backend. It deliberately reuses the SAME class names the
// Techverse pages emit (tv-hero, tv-kpi, tv-mission, tv-cover, tv-lab, …) and just
// re-themes them, scoped under `.six`, so the shared room/mission pages render the
// Social Impact look merely by switching the wrapper class + this stylesheet. The
// palette/detail values are taken from the prototype's rh-* stylesheet; fonts stay
// the shell's (Space Grotesk / Instrument Sans / JetBrains Mono) for cross-club
// consistency, exactly like the Techverse shell.

const CSS = `
.six{ --siink:#f3f7f6; --simut:#a4bab4; --simut2:#8ca4b0; --sigold:#e1bf76; --sigreen:#72d5b5; }
.six *{ box-sizing:border-box; }
.six h1,.six h2,.six h3,.six h4,.six p{ margin:0; }

/* ---------- Room hero ---------- */
.six .tv-hero{ position:relative; min-height:380px; display:flex; align-items:center; border-radius:28px;
  background:#09131a; overflow:hidden; border:1px solid rgba(255,255,255,.06); isolation:isolate;
  box-shadow:0 26px 70px rgba(0,0,0,.42); }
.six .tv-hero > img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center;
  opacity:.9; z-index:-2; }
.six .tv-hero:before{ content:''; position:absolute; inset:0; z-index:-1;
  background:linear-gradient(90deg,#071116 0%,#071116eb 34%,#07111650 64%,transparent 100%); }
.six .tv-hero-copy{ padding:40px; max-width:560px; }
.six .tv-hero h1{ font:650 clamp(40px,5.6vw,72px)/1.03 'Space Grotesk',sans-serif; letter-spacing:-.04em; color:#fff; margin:10px 0 16px; }
.six .tv-hero p{ color:#c7d9ce; max-width:460px; font-size:16px; line-height:1.6; }
.six .tv-label{ font:700 11px/1 'JetBrains Mono',monospace; letter-spacing:.2em; text-transform:uppercase; color:#d8c08d; }
.six .tv64-chip{ display:inline-block; margin-top:16px; padding:9px 14px; background:#15332e8c; border:1px solid #ffffff22;
  backdrop-filter:blur(16px); border-radius:30px; color:#e1f5ee; font-size:11.5px; }
.six .tv-hero-meta{ position:absolute; right:22px; bottom:22px; padding:12px 16px; background:#07131a8a;
  border:1px solid #ffffff22; border-radius:16px; backdrop-filter:blur(16px); font:600 11.5px/1 'JetBrains Mono',monospace;
  letter-spacing:.14em; color:#cfe6dc; }
.six .tv-hero-actions{ display:flex; gap:10px; flex-wrap:wrap; margin-top:22px; }

/* ---------- KPI strip ---------- */
.six .tv-kpis{ display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin:18px 0 28px; }
.six .tv-kpi{ position:relative; overflow:hidden; border-radius:18px; padding:17px 18px; backdrop-filter:blur(22px);
  background:linear-gradient(150deg,rgba(198,231,239,.1),rgba(63,113,126,.08) 40%,rgba(16,31,40,.42) 100%);
  border:1px solid rgba(201,229,234,.16); box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 14px 30px rgba(0,0,0,.18); }
.six .tv-kpi:after{ content:''; position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(120deg,rgba(255,255,255,.11),transparent 18%,transparent 80%,rgba(255,255,255,.04)); }
.six .tv-kpi small{ color:#a9bfcb; font-size:12px; }
.six .tv-kpi b{ display:block; font:650 24px/1.1 'Space Grotesk',sans-serif; letter-spacing:-.03em; color:#f0f7fc; margin-top:6px; }
.six .progress{ height:6px; margin-top:12px; background:rgba(255,255,255,.08); border-radius:20px; overflow:hidden; }
.six .progress > span{ display:block; height:100%; border-radius:20px;
  background:linear-gradient(90deg,#5dd1b8,#9be1d7,#e2c485); box-shadow:0 0 16px rgba(93,209,184,.4); }

/* ---------- Review banner ---------- */
.six .tv64-preview{ margin:4px 0 20px; padding:11px 15px; color:#ecdab0; border:1px solid #c9aa725a; border-radius:16px;
  background:linear-gradient(145deg,rgba(181,142,65,.12),rgba(161,121,48,.04)); font-size:12.5px; box-shadow:inset 0 1px 0 rgba(255,255,255,.06); }

/* ---------- Toolbar + filters ---------- */
.six .tv-toolbar{ display:flex; align-items:flex-end; justify-content:space-between; gap:14px; flex-wrap:wrap; margin:6px 0 14px; }
.six .tv-toolbar h2{ font:650 25px 'Space Grotesk',sans-serif; letter-spacing:-.02em; color:#fff; }
.six .tv-filters{ display:flex; gap:8px; flex-wrap:wrap; margin-bottom:6px; }
.six .tv-filter{ border-radius:999px; padding:9px 15px; font:600 12px 'Instrument Sans',sans-serif; cursor:pointer; color:#edf6f7;
  background:linear-gradient(145deg,rgba(217,242,242,.08),rgba(131,171,179,.03)); border:1px solid rgba(186,221,229,.16);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08); backdrop-filter:blur(14px); transition:background .15s,border-color .15s; }
.six .tv-filter:hover{ border-color:#8de0c45b; }
.six .tv-filter.active{ color:#fff; border-color:#8de0c46c;
  background:linear-gradient(145deg,rgba(116,199,177,.26),rgba(74,142,122,.16));
  box-shadow:0 10px 24px rgba(49,126,109,.14),inset 0 1px 0 rgba(255,255,255,.1); }

/* ---------- Phase heading ---------- */
.six .tv-phase{ display:flex; align-items:baseline; justify-content:space-between; gap:12px;
  border-bottom:1px solid rgba(167,206,212,.18); padding:10px 0; margin:26px 0 12px; }
.six .tv-phase b{ font:650 15px 'Space Grotesk',sans-serif; letter-spacing:.02em; color:#e6f5ee; }
.six .tv-phase .desc{ display:block; font-size:11.5px; color:#8aa2ae; letter-spacing:0; margin-top:3px; font-weight:500; }
.six .tv-phase small{ color:#9db1c0; font:500 12px 'JetBrains Mono',monospace; white-space:nowrap; }

/* ---------- Mission grid + card ---------- */
.six .tv-mission-grid{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; }
.six .tv-mission{ position:relative; display:flex; flex-direction:column; border-radius:18px; overflow:hidden; min-width:0; text-align:left;
  border:1px solid rgba(200,233,228,.16); backdrop-filter:blur(20px); cursor:pointer; padding:0;
  background:linear-gradient(160deg,rgba(184,221,233,.12),rgba(180,226,215,.05) 38%,rgba(9,22,31,.3) 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 14px 34px rgba(0,0,0,.22); transition:transform .2s,border-color .2s,box-shadow .2s; }
.six .tv-mission:before{ content:''; position:absolute; inset:0; pointer-events:none; z-index:1;
  background:linear-gradient(125deg,rgba(255,255,255,.08),transparent 18%,transparent 80%,rgba(255,255,255,.02)); }
.six .tv-mission:hover{ transform:translateY(-3px); border-color:#9fe5d366; box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 18px 36px rgba(0,0,0,.28); }
.six .tv-mission.locked{ opacity:.87; cursor:default; }
.six .tv-mission.locked:hover{ transform:none; border-color:rgba(200,233,228,.16); box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 14px 34px rgba(0,0,0,.22); }
.six .tv62-current{ border-color:#91e5c867; box-shadow:0 0 0 1px rgba(114,214,181,.16),0 16px 38px rgba(0,0,0,.24); }
.six .tv-art{ position:relative; aspect-ratio:2.58; background:#0b202a; overflow:hidden; }
.six .tv-art:after{ content:''; position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.05),transparent 28%,transparent 75%,rgba(0,0,0,.22)),linear-gradient(120deg,transparent 36%,rgba(255,255,255,.08) 49%,transparent 61%); }
.six .tv-art img{ width:100%; height:100%; display:block; object-fit:cover; object-position:center; filter:saturate(1.06) contrast(1.05); }
.six .tv62-art-label{ position:absolute; left:8px; top:7px; z-index:2; color:#eff5f6; font:600 10px/1 'JetBrains Mono',monospace; letter-spacing:.08em;
  background:linear-gradient(145deg,rgba(8,24,34,.82),rgba(8,24,34,.58)); border:1px solid rgba(206,233,227,.18); padding:3px 6px; border-radius:5px; }
.six .tv-art-status{ position:absolute; top:7px; right:7px; z-index:2; border-radius:999px; backdrop-filter:blur(15px); color:#eff5f6;
  background:linear-gradient(145deg,rgba(8,24,34,.82),rgba(8,24,34,.58)); border:1px solid rgba(206,233,227,.18); padding:4px 7px; font:600 9px/1 'Instrument Sans',sans-serif; }
.six .tv-mission-body{ display:flex; flex-direction:column; gap:6px; padding:12px; flex:1; position:relative; z-index:2; }
.six .tv-mission-body h3{ font:650 15px/1.15 'Space Grotesk',sans-serif; letter-spacing:-.01em; color:#f3f7f6; min-height:34px; }
.six .tv62-meta{ display:flex; justify-content:space-between; gap:5px; align-items:center; color:#c0d0d4; font-size:10.5px; }
.six .tv62-level{ color:#b7e8cf; font-weight:700; }
.six .tv62-level.medium{ color:#f0d095; }
.six .tv62-level.advanced{ color:#b4d4f4; }
.six .tv62-skills{ height:30px; overflow:hidden; color:#a7bdc4; font-size:11px; line-height:1.35; }
.six .tv62-lock{ font-size:11px; color:#97aeb4; min-height:32px; display:flex; align-items:center; gap:5px; }
.six .tv-cta{ display:inline-flex; align-items:center; justify-content:space-between; gap:7px; width:100%; margin-top:auto;
  padding:9px 12px; border-radius:11px; font:650 11.5px 'Space Grotesk',sans-serif; min-height:34px; cursor:pointer;
  background:linear-gradient(140deg,#2b6553,#1b443d); border:1px solid #78ad9566; color:#eaffff; box-shadow:inset 0 1px 0 rgba(255,255,255,.08); }
.six .tv-cta:hover{ filter:saturate(1.08); background:#326853; box-shadow:0 10px 22px rgba(13,126,95,.3); }
.six .tv-cta.light{ background:linear-gradient(145deg,rgba(255,255,255,.08),rgba(255,255,255,.04)); border:1px solid rgba(255,255,255,.18); color:#edf4f7; }

/* ---------- Mission detail ---------- */
.six .tv-back{ background:none; border:0; color:#a4bab4; cursor:pointer; font:500 13px 'Instrument Sans',sans-serif; margin-bottom:14px; }
.six .tv-back:hover{ color:#e6f5ee; }
.six .tv-detail{ max-width:820px; }
.six .tv-cover{ position:relative; border-radius:24px; overflow:hidden; border:1px solid rgba(201,229,234,.18); background:#0b202a;
  aspect-ratio:3.2; margin-bottom:18px; box-shadow:0 20px 55px rgba(0,0,0,.4); }
.six .tv-cover img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.six .tv-cover:after{ content:''; position:absolute; inset:0; background:linear-gradient(0deg,#071116e8,#07111622 55%,transparent); }
.six .tv-cover-cap{ position:absolute; left:20px; bottom:16px; right:20px; z-index:1; }
.six .tv-cover-cap .tv-label{ color:#d8c08d; }
.six .tv-cover-cap h1{ font:650 clamp(24px,4vw,36px) 'Space Grotesk',sans-serif; letter-spacing:-.02em; color:#fff; margin-top:6px; }
.six .tv-status-pill{ position:absolute; top:14px; right:14px; z-index:1; padding:5px 11px; border-radius:999px;
  font:600 11px 'Instrument Sans',sans-serif; background:#07131abb; backdrop-filter:blur(12px); }
.six .tv-chips{ display:flex; flex-wrap:wrap; gap:8px; margin:0 0 18px; }
.six .tv-chip{ display:inline-flex; align-items:center; padding:5px 12px; border-radius:999px; background:rgba(255,255,255,.03);
  font:600 11.5px 'Space Grotesk',sans-serif; letter-spacing:.01em; border:1px solid currentColor; }
.six .tv-section{ border:1px solid rgba(201,229,234,.14); border-top-color:rgba(255,255,255,.1); backdrop-filter:blur(15px);
  background:linear-gradient(135deg,rgba(29,46,62,.78),rgba(14,27,36,.92) 42%,rgba(11,22,31,.94));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 16px 42px rgba(0,0,0,.26); border-radius:22px; padding:20px; margin-bottom:16px; }
.six .tv-sec-label{ font:600 11.5px 'JetBrains Mono',monospace; letter-spacing:.14em; text-transform:uppercase; color:#8aa2ae; margin:0 0 10px; }
.six .tv-section p{ color:#d0dce4; font-size:15px; line-height:1.62; }
.six .tv-brief-block{ margin-top:16px; }
.six .tv-brief-block h4{ font:600 10.5px 'JetBrains Mono',monospace; letter-spacing:.14em; text-transform:uppercase; color:#8ca4b0; margin:0 0 6px; }
.six .tv-brief-block p{ font-size:14px; line-height:1.6; }
.six .tv-hint{ display:flex; gap:10px; align-items:flex-start; margin-top:16px; background:rgba(225,191,118,.08);
  border:1px solid #e1bf7666; border-radius:14px; padding:12px 14px; }
.six .tv-hint p{ font-size:13.5px; line-height:1.55; color:#ecdab0; }
.six .tv-input, .six .tv-textarea{ width:100%; background:#091e26; border:1px solid #8ab5a14d; border-radius:12px; color:#edf4f7;
  padding:12px; font:400 14px 'Instrument Sans',sans-serif; }
.six .tv-textarea{ resize:vertical; }
.six .tv-btn{ padding:11px 22px; border-radius:12px; border:0; cursor:pointer; font:700 14px 'Space Grotesk',sans-serif; }
.six .tv-btn.primary{ background:linear-gradient(135deg,#f0d6a1,#c7a36b); color:#172c26; }
.six .tv-btn.primary:disabled{ opacity:.5; cursor:not-allowed; }
.six .tv-btn.ghost{ background:#112433; border:1px solid #2d495d; color:#edf4f7; font-weight:600; }
.six .tv-done{ background:rgba(114,213,181,.08); border:1px solid #2b6553; }
.six .tv-done h3{ font:700 18px 'Space Grotesk',sans-serif; color:#72d5b5; }

/* ---------- Mission interior (lab / game) ---------- */
.six .tv-lab{ border:1px solid rgba(201,229,234,.14); border-top-color:rgba(255,255,255,.1); backdrop-filter:blur(15px);
  background:linear-gradient(135deg,rgba(29,46,62,.78),rgba(14,27,36,.92) 42%,rgba(11,22,31,.94));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 16px 42px rgba(0,0,0,.26); border-radius:22px; padding:20px; }
.six .tv-lab-prompt{ color:#d0dce4; font-size:15px; line-height:1.55; margin:0 0 16px; }
.six .tv-action{ display:inline-flex; align-items:center; justify-content:center; gap:7px; margin-top:16px;
  padding:11px 22px; border-radius:12px; cursor:pointer; font:650 13.5px 'Space Grotesk',sans-serif; min-height:40px;
  background:#132b2b; color:#dff4ea; border:1px solid #3a6157; }
.six .tv-action:hover:not(:disabled){ background:#1e3f38; }
.six .tv-action:disabled{ opacity:.45; cursor:not-allowed; }
.six .tv-action.primary{ background:linear-gradient(140deg,#2b6553,#1b443d); border:1px solid #78ad9566; color:#eaffff; }
.six .tv-action.primary:hover:not(:disabled){ filter:saturate(1.1); box-shadow:0 12px 26px rgba(13,126,95,.3); }
.six .tv-feedback{ margin-top:14px; padding:11px 14px; border-radius:14px; font:600 13.5px 'Instrument Sans',sans-serif;
  background:rgba(255,255,255,.04); border:1px solid rgba(186,221,229,.16); color:#d0dce4; }
.six .tv-feedback.good{ background:rgba(114,213,181,.1); border-color:#72d5b555; color:#8ff0cf; }
.six .tv-feedback.bad{ background:rgba(255,120,120,.08); border-color:#ff8a8a55; color:#ffb3b3; }
.six .tv-canvas{ border-radius:16px; background:#0c202a; border:1px solid rgba(186,221,229,.16); }

/* ---------- Responsive ---------- */
@media(max-width:1300px){ .six .tv-mission-grid{ grid-template-columns:repeat(4,minmax(0,1fr)); } }
@media(max-width:900px){
  .six .tv-mission-grid{ grid-template-columns:repeat(3,minmax(0,1fr)); }
  .six .tv-kpis{ grid-template-columns:repeat(2,1fr); }
  .six .tv-hero h1{ font-size:46px; }
}
@media(max-width:600px){
  .six .tv-mission-grid{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
  .six .tv-mission-body{ padding:9px; }
  .six .tv-mission-body h3{ font-size:13px; }
  .six .tv62-skills{ font-size:10px; }
  .six .tv-hero-copy{ padding:24px; }
  .six .tv-hero-meta{ display:none; }
  .six .tv-phase{ flex-direction:column; align-items:flex-start; gap:4px; }
  .six .tv-phase small{ white-space:normal; }
}

/* ============================================================
   Mission game interiors — faithful port of the vendor prototype's
   bespoke interactives (design lab, boards, graph, numgrid, …).
   These classes are Social-Impact-only; Techverse never emits them.
   ============================================================ */
.six{ --ink:#f3f7f6; --gold:#e1bf76; --muted:#a4bab4; --line:#557482; }
.six .sg-caps{ text-transform:uppercase; letter-spacing:2px; font-size:10px; font-weight:700; color:var(--gold); }
.six .sg-smalltext{ font-size:12px; color:var(--muted); }
.six .sg-row{ display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
.six .sg-row.wrap{ flex-wrap:wrap; }
.six .designlab{ display:grid; grid-template-columns:1.05fr 1fr; gap:14px; align-items:stretch; }
.six .previewpanel,.six .testcard,.six .evidencepanel{ background:#0e1b25; border:1px solid #55748255; border-radius:18px; padding:16px; }
.six .previewpanel svg,.six .evidencepanel svg{ width:100%; display:block; }
.six .partgroups{ display:grid; gap:14px; }
.six .partgroups .tile{ flex:1; font-size:13px; }
.six .tile{ min-height:48px; border:1px solid #a5d3bd32; border-radius:11px; color:#dfeee3; background:#27463f65; padding:10px; text-align:left; overflow-wrap:anywhere; cursor:pointer; font:inherit; }
.six button.tile{ font-size:13px; }
.six .tile:hover,.six .tile.active{ background:#346b58; border-color:#a6dfbb; }
.six .tile.active{ border-color:#d3bc82 !important; background:#244338 !important; }
.six .tile:focus-visible{ outline:3px solid #99c5e7; outline-offset:2px; }
.six .tile[disabled]{ opacity:.5; cursor:default; }
.six .tilegrid{ display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
.six .tray{ display:flex; gap:8px; flex-wrap:wrap; min-height:74px; padding:12px; border:1px dashed #9bcab675; border-radius:13px; background:#0d242b; margin:12px 0; color:var(--muted); align-items:flex-start; }
.six .tray .tile{ min-height:36px; padding:7px 10px; color:#dfeee3; }
.six .testcards{ display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:14px; }
.six .testcard h3{ margin:6px 0; font-size:17px; color:var(--ink); }
.six .testcard p{ color:var(--muted); font-size:13px; }
.six .testcard strong{ display:block; margin-top:10px; color:#dbcb9c; }
.six .numgrid{ display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
.six .field{ display:grid; gap:6px; margin:11px 0; }
.six .field label{ color:#d2e1d5; font-size:12px; }
.six .field input,.six .field select,.six .field textarea{ width:100%; color:var(--ink); background:#091e26; border:1px solid #8ab5a14d; padding:11px; border-radius:10px; font:inherit; }
.six .statsline{ display:flex; gap:6px; flex-wrap:wrap; margin:10px 0; }
.six .statsline span{ padding:7px 11px; background:#223d3d; border-radius:8px; font-size:12.5px; color:#cfe0d7; }
.six .statsline span.bad{ background:#4a2b2b; color:#f0cbbd; }
.six .gridboard{ display:grid; gap:6px; margin:10px 0; }
.six .cell{ min-height:56px; border:1px solid #7ba39750; border-radius:7px; background:#1a3738; color:#d5e2d9; padding:5px; font-size:11px; overflow-wrap:anywhere; cursor:pointer; font:inherit; }
.six .cell.route{ background:#39755d; border-color:#b0c6a5; }
.six .cell.block{ background:#5d4240; color:#f0cbbd; cursor:not-allowed; }
.six .cell.clear{ background:#1d4c46; border-style:dashed; }
.six .cell.placed{ background:#52694c; color:#faf5da; }
.six .workspace-graph{ padding:12px; border:1px solid var(--line); border-radius:17px; background:linear-gradient(140deg,#112433,#0b1620); margin:4px 0; }
.six .question{ margin:16px 0; padding-bottom:15px; border-bottom:1px solid var(--line); border-width:0 0 1px; }
.six .question legend{ font-weight:650; padding:0 0 8px; color:var(--ink); }
.six .question label{ display:flex; align-items:center; gap:9px; padding:8px; margin:5px 0; background:#1e3738; border-radius:8px; cursor:pointer; color:#dfeee3; }
.six .question input{ accent-color:#80c7aa; }
.six .timeline{ display:grid; grid-template-columns:repeat(6,1fr); gap:6px; margin-top:12px; }
.six .timeline .hour{ padding:8px 4px; text-align:center; border-radius:8px; background:#172a33; border:1px solid #2c4a4a; font-size:11px; color:#9fb3bd; }
.six .timeline .hour.lit{ background:#2e6a52; border-color:#7bd3b2; color:#eafaf1; }
.six .timeline .hour.need{ outline:2px dashed #d3bc82; }
.six .sg-ghost{ background:#1a2f38; border:1px solid var(--line); color:#cfe0d7; border-radius:9px; padding:7px 12px; cursor:pointer; font:inherit; font-size:12.5px; }
@media(max-width:640px){
  .six .designlab,.six .testcards,.six .numgrid,.six .tilegrid{ grid-template-columns:1fr; }
  .six .cell{ min-height:42px; font-size:10px; }
}
`;

// Scoped to `.six`; rendering it on more than one Social Impact page is harmless.
export function SocialStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
