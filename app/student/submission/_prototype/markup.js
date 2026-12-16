// Build an Idea — redesign markup (ported from the approved Youngpreneurs-BuildIdea-Desktop
// prototype body). ONE deliberate swap: the prototype's own rail is replaced by the app's
// dashboard rail (green/gold, always visible, hover-to-expand). Styling lives in
// build.scoped.css (scoped under #yp-build); behaviour (incl. all dynamic rendering of
// sections/form/checklist and the real draft/upload/submit wiring) lives in behavior.js.
// Only the user's name/initials are interpolated here; everything else is 1:1 with the
// prototype. Nav links point at the app's own routes.

import { ssiBandName, ssiBandDots } from '@/lib/ssiBand';

const R = {
  dashboard: '/student/dashboard',
  modules: '/student/modules',
  profile: '/student/profile',
  club: '/student/innovation-club',
  submission: '/student/submission',
  products: '/products',
};

// Inline rail icons (no sprite — one page mounts at a time).
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4m0 0h11l-2 4 2 4H5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4m-4 4h8m-6-4h4"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.3-5 .2 1.6 1 2.6 2 3C11 8.5 11.3 5 12 2z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function buildMarkup({ name = 'Titan', initial = 'T', streak = 0, ssi = 0 } = {}) {
  return `
<div class="scene"><div class="orb a"></div><div class="orb b"></div><div class="orb c"></div><div class="orb cursor" id="cursorOrb"></div><i class="fhx h1"></i><i class="fhx h2"></i><i class="fhx h3"></i><i class="fhx h4"></i><i class="fhx h5"></i></div>
<canvas id="confetti"></canvas>

<!-- ================= LEFT RAIL (app dashboard rail) ================= -->
<aside class="rail" id="rail" aria-label="Main navigation">
  <nav>
    <a class="rail-link" href="${R.dashboard}" data-nav title="Dashboard">${I.home}<span>Dashboard</span></a>
    <a class="rail-link" href="${R.modules}" data-nav title="Learn">${I.book}<span>Learn</span></a>
    <a class="rail-link" href="${R.profile}" data-nav title="Titan Journey">${I.flag}<span>Titan Journey</span></a>
    <a class="rail-link" href="${R.club}" data-nav title="Innovation Club">${I.users}<span>Innovation Club</span></a>
    <a class="rail-link" href="${R.products}" data-nav title="Products">${I.box}<span>Products</span></a>
    <a class="rail-link" href="${R.dashboard}#game" data-nav title="Catch Zunnova">${I.trophy}<span>Catch Zunnova</span></a>
    <div class="rail-sep" aria-hidden="true"></div>
    <a class="rail-stat stat-streak" href="${R.profile}" data-nav title="Learning streak">${I.flame}<b>${streak}</b><span>Day streak</span></a>
    <a class="rail-stat stat-ssi" href="${R.profile}" data-nav title="Founder Path: ${ssiBandName(ssi)}">${I.bolt}<b style="color:#c9a227;letter-spacing:2px;font-size:13px">${ssiBandDots(ssi)}</b><span>Founder Path</span></a>
  </nav>
  <a class="rail-cta on" href="${R.submission}" aria-current="page" title="Build an Idea">${I.bulb}<span>Build an Idea</span></a>
  <button class="rail-logout" data-logout type="button" title="Log out">${I.logout}<span>Log out</span></button>
</aside>
<nav class="dock" aria-label="Mobile navigation">
  <a href="${R.dashboard}" data-nav>${I.home}<span>Home</span></a>
  <a href="${R.modules}" data-nav>${I.book}<span>Learn</span></a>
  <a href="${R.submission}" class="dock-main" data-nav>${I.bulb}</a>
  <a href="${R.club}" data-nav>${I.users}<span>Club</span></a>
  <a href="${R.profile}" data-nav>${I.flag}<span>Journey</span></a>
</nav>

<main class="page">
  <div class="topbar">
    <div class="crumbs">Build like a Titan <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg> <b>Build an Idea</b></div>
    <div class="sp"></div>
    <div class="partner glass"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e7c860" stroke-width="1.8"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg><div><small>KNOWLEDGE PARTNER</small><br><b>IIT KHARAGPUR</b></div></div>
    <button class="icon-btn glass" title="Notifications" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><span class="badge-dot"></span></button>
    <a class="me glass" href="${R.profile}" data-nav style="text-decoration:none;color:inherit"><span class="mini hex">${esc(initial)}</span><span>${esc(name)}</span></a>
  </div>

  <!-- ================= HERO ================= -->
  <section class="glass ihero reveal">
    <div class="ring-wrap" id="bulbWrap" title="Click the bulb for a spark of inspiration">
      <svg width="132" height="132" viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="rgba(15,42,28,.08)" stroke-width="10"/><circle id="ringArc" cx="66" cy="66" r="56" fill="none" stroke="url(#rg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="351.9" stroke-dashoffset="351.9"/><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#b8932f"/><stop offset=".6" stop-color="#e7c860"/><stop offset="1" stop-color="#9ccf3a"/></linearGradient></defs></svg>
      <div class="rv">
        <svg class="bulb" id="bulb" viewBox="0 0 64 64" aria-hidden="true">
          <defs><radialGradient id="bulbG" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff7d1"/><stop offset=".55" stop-color="#f2cf5c"/><stop offset="1" stop-color="#c99a2a"/></radialGradient></defs>
          <g class="rays" stroke="#e0b543" stroke-width="2.6" stroke-linecap="round">
            <line x1="32" y1="2" x2="32" y2="-3"/><line x1="49" y1="9" x2="52.5" y2="5.5"/><line x1="56" y1="26" x2="61" y2="26"/><line x1="49" y1="43" x2="52.5" y2="46.5"/>
            <line x1="15" y1="43" x2="11.5" y2="46.5"/><line x1="8" y1="26" x2="3" y2="26"/><line x1="15" y1="9" x2="11.5" y2="5.5"/><line x1="32" y1="2" x2="32" y2="-3" transform="rotate(180 32 26)" opacity="0"/>
          </g>
          <path class="glassb" d="M32 8a18 18 0 0 0-10 33c2 1.6 3 3.6 3 6v3h14v-3c0-2.4 1-4.4 3-6A18 18 0 0 0 32 8z"/>
          <path class="lit" d="M32 8a18 18 0 0 0-10 33c2 1.6 3 3.6 3 6v3h14v-3c0-2.4 1-4.4 3-6A18 18 0 0 0 32 8z" fill="url(#bulbG)"/>
          <path d="M26.5 30l3 4.5 2.5-4.5 2.5 4.5 3-4.5" fill="none" stroke="#8a6a1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
          <rect x="24.5" y="51" width="15" height="4" rx="2" fill="#0f2a1c"/><rect x="26.5" y="56.5" width="11" height="3.5" rx="1.75" fill="#0f2a1c"/>
        </svg>
      </div>
      <span class="pctb"><b id="ringPct">0%</b> ready</span>
    </div>
    <div class="grow">
      <span class="pill"><span class="dot"></span>Build like a Titan · Idea submission</span>
      <h1><span class="w">Build your</span> <span class="gold-text">Idea</span></h1>
      <p>Nine short sections take you from your team to your pitch. Watch your idea light up as you go. It saves automatically.</p>
      <div class="miles" id="miles"><span class="mfill" id="mileFill"></span>
        <div class="mile" data-at="25"><i>✦</i><span>Spark</span></div>
        <div class="mile" data-at="50"><i>◆</i><span>Shape</span></div>
        <div class="mile" data-at="75"><i>★</i><span>Polish</span></div>
        <div class="mile" data-at="100"><i>🚀</i><span>Launch</span></div>
      </div>
    </div>
    <div class="hstats">
      <div class="hs"><small>Sections done</small><b id="hsDone">0 / 9</b></div>
      <div class="hs"><small>Required left</small><b id="hsReq">7</b></div>
      <div class="hs"><small>Words written</small><b id="hsWords">0</b></div>
      <div class="hs xp"><small>Titan XP</small><b><span id="hsXP">0</span><em> XP</em></b></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start">
      <span class="saved" id="saved"><i></i><span>Not saved yet</span></span>
      <button class="pv-btn" id="pvBtn" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Preview idea card</button>
    </div>
  </section>

  <div class="work">
    <!-- sections nav -->
    <nav class="glass snav" id="snav" aria-label="Sections">
      <div class="snav-h"><span class="hx hexv"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg></span><b>Sections</b></div>
      <div class="steps" id="steps"></div>
      <div class="sprog"><div class="t"><span>PROGRESS</span><b id="progPct">0%</b></div><div class="sbar"><i id="progBar"></i></div></div>
      <div class="kb"><kbd>Ctrl</kbd>+<kbd>S</kbd> save draft<br><kbd>Alt</kbd>+<kbd>←</kbd>/<kbd>→</kbd> switch section</div>
    </nav>

    <!-- form -->
    <section class="glass fpanel">
      <div id="fbody" class="fbody"></div>
      <div class="ffoot">
        <button class="btn btn-glass" id="prevBtn" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span class="lbl-s">Previous</span></button>
        <div class="sp"></div>
        <div class="stepdots" id="dots"></div>
        <div class="sp"></div>
        <button class="btn btn-glass" id="saveBtn" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg><span class="lbl-s">Save Draft</span></button>
        <button class="btn btn-dark" id="nextBtn" type="button">Next<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        <button class="btn btn-gold" id="submitBtn" type="button" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>Submit Idea</button>
      </div>
    </section>

    <!-- live idea card + checklist + tip -->
    <aside class="side" id="side">
      <div class="glass icard" id="icard">
        <div class="icover"><div class="tagrow"><span class="ctag" id="pvCat">No category</span><button class="flip" id="flipBtn" type="button" title="Flip the card"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/></svg><span id="flipLbl">Flip</span></button></div><div class="big" id="pvIcon">💡</div><span class="sheen"></span></div>
        <div class="ibody" id="iFront">
          <span class="eyebrow">Your idea card · front</span>
          <h3 id="pvTitle" class="ph">Your project title</h3>
          <p id="pvPitch" class="ph">Your elevator pitch shows up here as you type it.</p>
          <div class="iteam" id="pvTeam"></div>
        </div>
        <div class="ibody iback" id="iBack" hidden>
          <span class="eyebrow">Your idea card · back</span>
          <div class="bk"><b>Problem</b><p id="bkProblem"></p></div>
          <div class="bk"><b>Solution</b><p id="bkSolution"></p></div>
          <div class="bk"><b>Impact</b><p id="bkImpact"></p></div>
        </div>
      </div>
      <div class="glass checks">
        <h4>Required to submit <b id="ckCount">0/7</b></h4>
        <div id="ckList"></div>
      </div>
      <div class="tip">
        <span class="eyebrow"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>Titan tip</span>
        <p id="tipText"></p>
      </div>
    </aside>
  </div>
</main>
<div class="pv-dim" id="pvDim"></div>

<!-- review / success modal -->
<div class="mdim" id="mdim"><div class="modal" id="modal"></div></div>

<button class="chat glass" title="Chat with us" type="button"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L3 21l1.5-5.5A8.5 8.5 0 1 1 21 12z"/></svg></button>
<div class="toast" id="toast"><span id="toastIc">✓</span><span id="toastMsg">Saved</span></div>`;
}
