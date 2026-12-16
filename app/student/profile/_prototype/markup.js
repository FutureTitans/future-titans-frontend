// My Profile — redesign markup (ported from the approved Youngpreneurs-Profile-Design
// prototype body). ONE deliberate swap: the prototype's own rail → the app's dashboard rail
// (green/gold, always visible, hover-to-expand). Styling lives in profile.scoped.css (scoped
// under #yp-profile); behaviour (all dynamic rendering + real profile load/save) in
// behavior.js. Per the project rule "don't build things that don't exist", the Interests
// editor (no backend field) and the Remove-photo control (backend can't clear a photo) are
// omitted. Nav links point at the app's own routes.

import { ssiBandName, ssiBandDots } from '@/lib/ssiBand';

const R = {
  dashboard: '/student/dashboard',
  modules: '/student/modules',
  profile: '/student/profile',
  club: '/student/innovation-club',
  submission: '/student/submission',
  products: '/products',
};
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

export function buildMarkup({ streak = 0, ssi = 0 } = {}) {
  return `
<div class="scene"><div class="orb a"></div><div class="orb b"></div><div class="orb c"></div><div class="orb cursor" id="cursorOrb"></div></div>

<!-- ================= LEFT RAIL (app dashboard rail) ================= -->
<aside class="rail" id="rail" aria-label="Main navigation">
  <nav>
    <a class="rail-link" href="${R.dashboard}" data-nav title="Dashboard">${I.home}<span>Dashboard</span></a>
    <a class="rail-link" href="${R.modules}" data-nav title="Learn">${I.book}<span>Learn</span></a>
    <a class="rail-link active" href="${R.profile}" data-nav aria-current="page" title="Titan Journey">${I.flag}<span>Titan Journey</span></a>
    <a class="rail-link" href="${R.club}" data-nav title="Innovation Club">${I.users}<span>Innovation Club</span></a>
    <a class="rail-link" href="${R.products}" data-nav title="Products">${I.box}<span>Products</span></a>
    <a class="rail-link" href="${R.dashboard}#game" data-nav title="Catch Zunnova">${I.trophy}<span>Catch Zunnova</span></a>
    <div class="rail-sep" aria-hidden="true"></div>
    <a class="rail-stat stat-streak" href="${R.profile}" data-nav title="Learning streak">${I.flame}<b>${streak}</b><span>Day streak</span></a>
    <a class="rail-stat stat-ssi" href="${R.profile}" data-nav title="Founder Path: ${ssiBandName(ssi)}">${I.bolt}<b style="color:#c9a227;letter-spacing:2px;font-size:13px">${ssiBandDots(ssi)}</b><span>Founder Path</span></a>
  </nav>
  <a class="rail-cta" href="${R.submission}" data-nav title="Build an Idea">${I.bulb}<span>Build an Idea</span></a>
  <button class="rail-logout" data-logout type="button" title="Log out">${I.logout}<span>Log out</span></button>
</aside>
<nav class="dock" aria-label="Mobile navigation">
  <a href="${R.dashboard}" data-nav>${I.home}<span>Home</span></a>
  <a href="${R.modules}" data-nav>${I.book}<span>Learn</span></a>
  <a href="${R.submission}" class="dock-main" data-nav>${I.bulb}</a>
  <a href="${R.club}" data-nav>${I.users}<span>Club</span></a>
  <a href="${R.profile}" class="active" data-nav>${I.flag}<span>Journey</span></a>
</nav>

<main class="page">

  <div class="topbar">
    <div class="crumbs">My Titan Journey <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg> <b>My Profile</b></div>
    <div class="sp"></div>
    <div class="partner glass"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a8852a" stroke-width="1.8"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg><div><small>KNOWLEDGE PARTNER</small><br><b>IIT KHARAGPUR</b></div></div>
    <button class="icon-btn glass" title="Notifications" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><span class="badge-dot"></span></button>
    <button class="me glass" id="meBtn" type="button"><span class="mini hex" id="navMini">CS</span><span id="navName">You</span></button>
  </div>

  <!-- ================= HERO ================= -->
  <section class="glass hero reveal" id="hero">
    <div class="hero-top">
      <div>
        <span class="pill"><span class="dot"></span><span id="greet">Welcome</span> · Titan Profile</span>
        <h1 class="hello"><span class="w" id="heroFirst">Your</span> <span class="gold-text" id="heroLast">Name</span></h1>
        <p class="bio-line empty" id="heroBio">Add a short bio so your Innovation Club teammates know who you are →</p>
        <div class="meta">
          <button class="chip id" id="copyId" title="Click to copy" type="button"><small>STUDENT ID</small><b id="sid">—</b><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
          <span class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg><span id="email">—</span></span>
          <span class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>Joined <span id="joined">—</span></span>
          <span class="chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-7.6 8-13a8 8 0 0 0-16 0c0 5.4 8 13 8 13z"/><circle cx="12" cy="9" r="3"/></svg><span id="heroLoc">—</span></span>
          <span class="chip paid" id="paidChip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>Payment: <span id="paidTxt">—</span></span>
        </div>
        <div class="meta" id="heroTags"></div>

        <div class="level-card">
          <div class="lvl-hex hex" id="lvlNum">1</div>
          <div style="flex:1;min-width:0;width:100%">
            <div class="t"><div id="lvlName">Level 1 · Rookie Titan</div><span><b id="lvlSsi">—</b> · Founder Path</span></div>
            <div class="lbar"><i id="lvlBar"></i></div>
            <p id="lvlNext">Finish a module to level up</p>
          </div>
        </div>

        <div class="cta-row">
          <a class="btn btn-gold" href="${R.modules}" data-nav><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4v16l14-8z"/></svg>Continue Learning</a>
          <button class="btn btn-glass" id="shareBtn" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share Profile</button>
        </div>
      </div>

      <div class="orbit" id="avatarWrap" title="Change profile picture">
        <div class="tick"></div><div class="halo"></div><div class="sat"></div>
        <svg class="ring" viewBox="0 0 230 230">
          <circle cx="115" cy="115" r="108" fill="none" stroke="#eef1ea" stroke-width="7"/>
          <circle id="ringArc" cx="115" cy="115" r="108" fill="none" stroke="url(#rg)" stroke-width="7" stroke-linecap="round" stroke-dasharray="678.6" stroke-dashoffset="678.6" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)"/>
          <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#d1ad45"/><stop offset="1" stop-color="#8fbf1f"/></linearGradient></defs>
        </svg>
        <div class="avatar hex"><div class="avatar-in hex" id="avatarIn"><span class="initials gold-text">CS</span></div></div>
        <div class="avatar-over hex"><span>📷<br>Change<br>photo</span></div>
        <div class="avatar-pct" id="avatarPct">Profile <b>0%</b></div>
      </div>
    </div>

    <div class="journey" id="journey">
      <div class="journey-head"><div class="eyebrow">My Titan Journey</div><span id="journeyNote"></span></div>
      <div class="track" id="track"><div class="fill" id="trackFill"></div></div>
    </div>
  </section>

  <section class="stats" id="stats"></section>

  <div class="grid">
    <div class="stack">

      <section class="glass pad reveal" id="edit">
        <div class="sec-head">
          <div class="ic hex"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.9 5.8L20 10l-5 3.6L16.8 20 12 16.4 7.2 20 9 13.6 4 10l6.1-1.2z"/></svg></div>
          <h2>Edit Profile</h2><div class="sp"></div>
          <span class="dirty" id="dirty">Unsaved changes</span>
        </div>
        <div class="tabs" role="tablist">
          <button class="tab on" data-tab="about" type="button">About you</button>
          <button class="tab" data-tab="photo" type="button">Photo</button>
          <button class="tab" data-tab="place" type="button">School &amp; Location</button>
        </div>

        <div class="panel on" data-panel="about">
          <div class="field"><label for="fName">Name</label><input class="input" id="fName" maxlength="60" autocomplete="name" /></div>
          <div class="field">
            <label for="fBio">Bio <em>(optional)</em></label>
            <textarea class="input" id="fBio" maxlength="500" placeholder="Tell us about yourself…"></textarea>
            <div class="counter"><span><b id="bioCount" style="color:var(--gold-ink)">0</b>/500 characters</span><span class="cbar"><i id="bioBar"></i></span></div>
            <div class="prompts">
              <button class="prompt" type="button">+ A problem I want to solve…</button>
              <button class="prompt" type="button">+ My dream startup is…</button>
              <button class="prompt" type="button">+ I'm good at…</button>
            </div>
          </div>
        </div>
        <div class="panel" data-panel="photo">
          <div class="field">
            <label>Profile picture <em>(optional)</em></label>
            <div class="drop" id="drop">
              <div class="pv hexv" id="dropPv"><span>CS</span></div>
              <div><b>Drag &amp; drop a photo, or click to browse</b><p>Leave empty to keep your current picture. JPG, JPEG, PNG, or WebP. Max 5MB.</p></div>
            </div>
            <input type="file" id="fFile" accept="image/jpeg,image/png,image/webp" hidden />
          </div>
        </div>
        <div class="panel" data-panel="place">
          <div class="field"><label for="fSchool">School</label><input class="input" id="fSchool" /></div>
          <div class="row2">
            <div class="field"><label for="fCity">City</label><input class="input" id="fCity" /></div>
            <div class="field"><label for="fCountry">Country</label><input class="input" id="fCountry" /></div>
          </div>
        </div>

        <div class="form-foot">
          <button class="btn btn-gold sm" id="saveBtn" type="button"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>Save Changes</button>
          <span>Changes preview live in your profile card above.</span>
        </div>
      </section>

      <section class="glass pad reveal" id="progress">
        <div class="sec-head">
          <div class="ic hex"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg></div>
          <h2>Module Progress</h2>
        </div>
        <div class="mod">
          <div class="mod-top">
            <div><h3 id="modName">Module</h3><p id="modSub">0 of 0 lessons complete</p></div>
            <div class="mod-pct gold-text" id="modPct">0%</div>
          </div>
          <div class="segs" id="segs"></div>
          <div class="mod-foot">
            <div class="next-up"><div class="n hexv" id="nextN">1</div><div><small>Up next</small><b id="nextName">Lesson 1</b></div></div>
            <a class="btn btn-glass sm" id="resumeBtn" href="${R.modules}" data-nav>Resume module <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          </div>
        </div>
      </section>

      <section class="glass pad reveal">
        <div class="sec-head">
          <div class="ic hex"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg></div>
          <h2>Where I'm from</h2>
        </div>
        <div class="places">
          <div class="place"><div class="ic hexv"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5h6v5M10 10h4"/></svg></div><div><span class="eyebrow">School</span><b id="pSchool">—</b></div></div>
          <div class="place"><div class="ic hexv"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-7.6 8-13a8 8 0 0 0-16 0c0 5.4 8 13 8 13z"/><circle cx="12" cy="9" r="3"/></svg></div><div><span class="eyebrow">City</span><b id="pCity">—</b></div></div>
          <div class="place"><div class="ic hexv"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg></div><div><span class="eyebrow">Country</span><b id="pCountry">—</b></div></div>
        </div>
      </section>
    </div>

    <aside class="stack aside">
      <section class="glass pad reveal">
        <div class="strength-head">
          <div class="ring-sm">
            <svg width="90" height="90" viewBox="0 0 90 90"><circle cx="45" cy="45" r="38" fill="none" stroke="#eef1ea" stroke-width="8"/><circle id="strArc" cx="45" cy="45" r="38" fill="none" stroke="url(#rg2)" stroke-width="8" stroke-linecap="round" stroke-dasharray="238.8" stroke-dashoffset="238.8" style="transition:stroke-dashoffset .8s"/><defs><linearGradient id="rg2" x1="0" x2="1"><stop offset="0" stop-color="#d1ad45"/><stop offset="1" stop-color="#8fbf1f"/></linearGradient></defs></svg>
            <b id="strPct">0%</b>
          </div>
          <div><h3>Profile strength</h3><p id="strMsg">A few quick wins and you're all set.</p></div>
        </div>
        <div class="checks" id="checks"></div>
      </section>

      <section class="glass pad reveal ssi">
        <div class="sec-head" style="align-self:stretch">
          <div class="ic hex"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 15 9l7 .7-5.3 4.7L18 22l-6-3.6L6 22l1.3-7.6L2 9.7 9 9z"/></svg></div>
          <h2>Founder Path</h2>
        </div>
        <div class="gauge">
          <svg viewBox="0 0 250 136" width="250" height="136">
            <path d="M20 126 A105 105 0 0 1 230 126" fill="none" stroke="#eef1ea" stroke-width="16" stroke-linecap="round"/>
            <path id="gArc" d="M20 126 A105 105 0 0 1 230 126" fill="none" stroke="url(#gg)" stroke-width="16" stroke-linecap="round" stroke-dasharray="329.9" stroke-dashoffset="329.9" style="transition:stroke-dashoffset 1.2s"/>
            <defs><linearGradient id="gg"><stop offset="0" stop-color="#d1ad45"/><stop offset="1" stop-color="#8fbf1f"/></linearGradient></defs>
          </svg>
          <b id="ssiNum" style="font-size:30px">—</b>
        </div>
        <div class="scale"><span>Spark</span><span>Trailblazer</span></div>
        <p>Your Founder Path advances as you finish modules and build ideas. Finish your first lesson to get on the board.</p>
      </section>

      <section class="glass pad reveal">
        <div class="sec-head">
          <div class="ic hex"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg></div>
          <h2>Achievements</h2><div class="sp"></div><span class="eyebrow" id="achCount">0 / 6</span>
        </div>
        <div class="badges" id="badges"></div>
      </section>
    </aside>
  </div>
</main>

<button class="chat glass" title="Chat with us" type="button"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L3 21l1.5-5.5A8.5 8.5 0 1 1 21 12z"/></svg></button>
<div class="toast" id="toast"><span id="toastIc">✓</span><span id="toastMsg">Saved</span></div>
<canvas id="confetti"></canvas>`;
}
