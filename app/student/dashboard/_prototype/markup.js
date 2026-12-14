// Student dashboard — redesign markup (ported verbatim from the approved prototype,
// index.html body). Injected via dangerouslySetInnerHTML inside <div id="yp-dash"> on
// app/student/dashboard/page.js; styling lives in dashboard.scoped.css, behaviour in
// behavior.js. Only the handful of real-data values are interpolated; everything else is
// 1:1 with the prototype. Links point at the app's own routes.
const ROUTES = {
  modules: '/student/modules',
  submission: '/student/submission',
  club: '/student/innovation-club',
  portfolio: '/student/portfolio',
  profile: '/student/profile',
  dashboard: '/student/dashboard',
  plans: '/student/plans',
  products: '/products',
};

export function dashboardMarkup(d = {}) {
  const {
    name = 'Titan', initial = 'T', ssi = 0, ssiGauge = 0.04, xpPct = 0,
    modsDone = 0, modsTotal = 3, modPct = 0, badgesEarned = 0, badgesTotal = 6,
    words = 2000, wordsPct = 100, streak = 0, streakGoalPct = 0, streakGoal = 3,
    timeH = 0, activity = [], leaderboard = [], userRank = null, userSsi = 0,
    isPaid = true, canExtended = true,
  } = d;
  const R = ROUTES;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Progress-driven states (so nothing contradicts the student's real data).
  const canSubmit = modsDone >= 1;                 // idea submission unlocks after any module
  const remaining = Math.max(0, modsTotal - modsDone);
  const plural = (n) => (n === 1 ? '' : 's');
  const heroSub = remaining > 0
    ? `What's your next move? ${remaining} module${plural(remaining)} stand${remaining === 1 ? 's' : ''} between you and your first idea launch.`
    : `You've finished every module — time to submit your idea and launch.`;
  const q1Tag = remaining > 0 ? `${remaining} module${plural(remaining)} waiting` : 'All modules done';
  const q1Label = modsDone > 0 ? 'Continue' : 'Start here';
  // Journey: Start (n0) + one node per module (n1..n3) + Titan (n4, "final").
  const nodeCls = (i) => (i <= modsDone ? ' active' : '');
  const nodeSmall = (i) => (i <= modsDone ? 'Completed' : `Milestone ${i}`);
  return `
<!-- ambient -->
<div class="ambient" aria-hidden="true">
  <div class="blob b1" data-parallax="-0.15"></div>
  <div class="blob b2" data-parallax="0.1"></div>
  <div class="blob b3" data-parallax="-0.08"></div>
  <div class="hexgrid" data-parallax="0.05"></div>
</div>
<div class="scroll-progress" aria-hidden="true"><span></span></div>
<canvas id="confetti" aria-hidden="true"></canvas>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d76e"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#b8952e"/></linearGradient>
    <linearGradient id="greenGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2e7d46"/><stop offset="100%" stop-color="#1e5233"/></linearGradient>
  </defs>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-flag" viewBox="0 0 24 24"><path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></symbol>
  <symbol id="i-flame" viewBox="0 0 24 24"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.3-5 .2 1.6 1 2.6 2 3C11 8.5 11.3 5 12 2z" fill="currentColor"/></symbol>
  <symbol id="i-trophy" viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4m-4 4h8m-6-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-medal" viewBox="0 0 24 24"><circle cx="12" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m8 3 2.5 7M16 3l-2.5 7M7 3h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" fill="currentColor"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-4.2-4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/></symbol>
  <symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 2c.6 4.6 2.4 7.4 8 8-5.6.6-7.4 3.4-8 8-.6-4.6-2.4-7.4-8-8 5.6-.6 7.4-3.4 8-8z" fill="currentColor"/></symbol>
  <symbol id="i-box" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-portfolio" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-rocket" viewBox="0 0 24 24"><path d="M14 4c3-1 5.5-1 6-.5s.5 3-.5 6L13 16l-5-5zM8 11l-4 1 2-4 4-1M13 16l-1 4 4-2 1-4M6.5 17.5 4 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="bot" viewBox="0 0 64 64">
    <line x1="32" y1="4" x2="32" y2="12" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="4" r="3.5" fill="#f5d76e"/>
    <rect x="8" y="12" width="48" height="40" rx="16" fill="url(#greenGrad)" stroke="#e5c872" stroke-width="2"/>
    <rect x="14" y="22" width="36" height="18" rx="9" fill="#0a1e13"/>
    <circle cx="24" cy="31" r="4" fill="#f5d76e"/><circle cx="40" cy="31" r="4" fill="#f5d76e"/>
    <path d="M26 46q6 4 12 0" stroke="#e5c872" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="3" y="26" width="5" height="12" rx="2.5" fill="#d4af37"/><rect x="56" y="26" width="5" height="12" rx="2.5" fill="#d4af37"/>
  </symbol>
</svg>

<!-- TOP BAR -->
<header class="topbar glass">
  <a class="brand" href="${R.dashboard}" aria-label="Youngpreneurs home">
    <img src="/images/yp/dashboard-logo-white.png" alt="Youngpreneurs" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'brand-text',textContent:'YOUNGPRENEURS'}))" />
  </a>
  <label class="search">
    <svg><use href="#i-search"/></svg>
    <input type="text" placeholder="Search modules, mentors, challenges…" />
    <kbd>/</kbd>
  </label>
  <div class="top-actions">
    <div class="chip chip-streak" title="Learning streak"><svg><use href="#i-flame"/></svg><b>${streak}</b><span>day streak</span></div>
    <div class="chip chip-xp" title="SSI points"><svg><use href="#i-bolt"/></svg><b data-count="${ssi}">0</b><span>SSI</span></div>
    <button class="icon-btn" aria-label="Notifications"><svg><use href="#i-bell"/></svg><i class="ping"></i></button>
    <a class="avatar" href="${R.profile}" aria-label="My profile">
      <span>${initial}</span>
      <svg class="avatar-ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>
    </a>
  </div>
</header>

<!-- SIDE RAIL -->
<aside class="rail glass" aria-label="Main navigation">
  <nav>
    <a href="${R.dashboard}" class="rail-link active" data-spy="top"><svg><use href="#i-home"/></svg><span>Dashboard</span></a>
    <a href="${R.modules}" class="rail-link" data-spy="quests"><svg><use href="#i-book"/></svg><span>Learn</span></a>
    <a href="${R.profile}" class="rail-link" data-spy="journey"><svg><use href="#i-flag"/></svg><span>Titan Journey</span></a>
    <a href="${R.club}" class="rail-link" data-spy="club"><svg><use href="#i-users"/></svg><span>Innovation Club</span></a>
    <a href="${R.products}" class="rail-link"><svg><use href="#i-box"/></svg><span>Products</span></a>
    <a href="#game" class="rail-link" data-spy="game"><svg><use href="#i-trophy"/></svg><span>Catch Zunnova</span></a>
  </nav>
  <a href="${R.submission}" class="rail-cta"><svg><use href="#i-bulb"/></svg><span>Build an Idea</span></a>
</aside>

<main id="top">

  <!-- HERO -->
  <section class="hero">
    <div class="hero-panel glass-dark tilt-soft" data-spot>
      <div class="hero-grid-lines" aria-hidden="true"></div>
      <div class="hero-left">
        <div class="eyebrow reveal"><span class="live-dot"></span><span id="greet-time">Good day</span> · Season 1</div>
        <h1 class="reveal" style="--d:1">Hey, <span class="name-shine">${name}</span></h1>
        <p class="hero-sub reveal" style="--d:2">${heroSub}</p>

        <div class="level-card reveal" style="--d:3">
          <div class="level-hex"><span>1</span></div>
          <div class="level-info">
            <div class="level-row">
              <b>Level 1 · Rookie Titan</b>
              <span><b data-count="${ssi}">0</b> / 100 SSI</span>
            </div>
            <div class="xp-bar"><i style="--w:${xpPct}%"></i><span class="xp-glow"></span></div>
            <small>Finish Module 01 to reach <b>Level 2 · Builder</b></small>
          </div>
        </div>

        <div class="hero-ctas reveal" style="--d:4">
          <a href="${R.modules}" class="btn btn-gold magnetic"><svg><use href="#i-play"/></svg>Click Me First</a>
          <button class="btn btn-ghost-light magnetic" data-toast="Zunnova is ready to answer your questions"><svg><use href="#i-chat"/></svg>Got Questions?</button>
        </div>
      </div>

      <div class="hero-right reveal" style="--d:2">
        <div class="ssi-orb" data-parallax-local="0.06">
          <svg class="orb-ring-outer" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" /></svg>
          <svg class="orb-gauge" viewBox="0 0 240 240">
            <circle class="track" cx="120" cy="120" r="100"/>
            <circle class="ticks" cx="120" cy="120" r="112"/>
            <circle class="fill" cx="120" cy="120" r="100" data-gauge="${ssiGauge}"/>
          </svg>
          <div class="orbit o1"><i></i></div>
          <div class="orbit o2"><i></i></div>
          <div class="orb-core">
            <small>YOUR SSI SCORE</small>
            <strong data-count="${ssi}">0</strong>
            <span>POINTS</span>
          </div>
        </div>
        <p class="orb-caption">SSI adds up module progress, badges and Catch Zunnova points.</p>
        <div class="orb-split">
          <div><b>Modules</b><span>${modsDone} / ${modsTotal}</span></div>
          <div><b>Badges</b><span>${badgesEarned}</span></div>
          <div><b>Game pts</b><span id="orb-game-pts">0</span></div>
        </div>
      </div>
    </div>

    <div class="stat-strip">
      <div class="stat glass tilt reveal" data-spot style="--d:1">
        <div class="stat-ico"><svg><use href="#i-clock"/></svg></div>
        <div><strong data-count="${timeH}" data-decimals="1" data-suffix="h">0h</strong><span>Time tracked</span></div>
        <svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0 26 L15 24 L30 25 L45 18 L60 20 L75 12 L90 14 L100 6"/></svg>
      </div>
      <div class="stat glass tilt reveal" data-spot style="--d:2">
        <div class="stat-ico"><svg><use href="#i-layers"/></svg></div>
        <div><strong><span data-count="${modsDone}">0</span><em>/${modsTotal}</em></strong><span>Modules</span></div>
        <div class="mini-ring" style="--p:${modPct}"></div>
      </div>
      <div class="stat glass tilt reveal" data-spot style="--d:3">
        <div class="stat-ico"><svg><use href="#i-flag"/></svg></div>
        <div><strong><span data-count="${modsDone}">0</span><em>/${modsTotal}</em></strong><span>Milestones</span></div>
        <div class="mini-ring" style="--p:${modPct}"></div>
      </div>
      <div class="stat glass tilt reveal" data-spot style="--d:4">
        <div class="stat-ico gold"><svg><use href="#i-medal"/></svg></div>
        <div><strong data-count="${badgesEarned}">0</strong><span>Badges</span></div>
        <div class="mini-badges"><i></i><i></i><i></i></div>
      </div>
    </div>
  </section>
${isPaid ? '' : `
  <!-- UNLOCK FULL ACCESS (shown only when the account is not paid) -->
  <section class="section" style="padding-top:0">
    <div class="glass-dark reveal" data-spot style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 28px;padding:clamp(22px,3vw,34px);position:relative;overflow:hidden;border:1px solid rgba(201,168,76,.28)">
      <div aria-hidden="true" style="position:absolute;inset:0;background:radial-gradient(circle at 88% 120%,rgba(201,168,76,.16),transparent 55%);pointer-events:none"></div>
      <div style="position:relative;display:flex;align-items:flex-start;gap:16px;max-width:640px">
        <span style="flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;background:rgba(201,168,76,.16);color:#E5C872"><svg style="width:22px;height:22px"><use href="#i-lock"/></svg></span>
        <div>
          <h3 style="font-family:'Oxanium',sans-serif;color:#E5C872;font-size:clamp(20px,2.4vw,26px);font-weight:800;letter-spacing:-.01em;margin:0 0 6px">Unlock Full Access</h3>
          <p style="color:#9FB5A6;font-size:14.5px;line-height:1.6;margin:0">All modules, unlimited Zunnova AI, the Innovation Club and IIT mentorship — everything below is waiting for you.</p>
        </div>
      </div>
      <a href="${R.plans}" class="btn btn-gold magnetic" style="position:relative;flex:none"><svg><use href="#i-bolt"/></svg>Choose your plan</a>
    </div>
  </section>`}

  <!-- MARQUEE -->
  <div class="marquee" aria-hidden="true">
    <div class="marquee-track" id="marquee">
      <span>THINK</span><i>✦</i><span>BUILD</span><i>✦</i><span>CREATE</span><i>✦</i><span>LAUNCH</span><i>✦</i><span>LEAD</span><i>✦</i>
      <span>THINK</span><i>✦</i><span>BUILD</span><i>✦</i><span>CREATE</span><i>✦</i><span>LAUNCH</span><i>✦</i><span>LEAD</span><i>✦</i>
      <span>THINK</span><i>✦</i><span>BUILD</span><i>✦</i><span>CREATE</span><i>✦</i><span>LAUNCH</span><i>✦</i><span>LEAD</span><i>✦</i>
    </div>
  </div>

  <!-- QUESTS -->
  <section id="quests" class="section">
    <div class="section-head reveal">
      <div><span class="kicker">Your next move</span><h2>Active quests</h2></div>
      <p>Complete quests to earn SSI points, unlock badges and level up.</p>
    </div>
    <div class="quest-grid">
      <a href="${R.modules}" class="quest glass tilt reveal featured" data-spot style="--d:1">
        <div class="quest-top"><span class="hex-num">01</span><span class="quest-tag">${q1Tag}</span></div>
        <div class="quest-ico"><svg><use href="#i-book"/></svg></div>
        <h3>Learn something new</h3>
        <p>Three modules, from founder mindset to launch.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-bolt"/></svg>Earn SSI</span><span class="go"><svg><use href="#i-arrow"/></svg></span></div>
        <div class="quest-progress"><i style="--w:${modPct}%"></i></div>
        <span class="recommended">${q1Label}</span>
      </a>
      ${canSubmit ? `
      <a href="${R.submission}" class="quest glass tilt reveal" data-spot style="--d:2">
        <div class="quest-top"><span class="hex-num">02</span><span class="quest-tag">Unlocked · ready to submit</span></div>
        <div class="quest-ico"><svg><use href="#i-bulb"/></svg></div>
        <h3>Submit your idea</h3>
        <p>You've completed a module — put your idea out there and get it scored.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-bolt"/></svg>Submit now</span><span class="go"><svg><use href="#i-arrow"/></svg></span></div>
      </a>` : `
      <div class="quest glass tilt reveal locked" data-spot style="--d:2" data-toast="Complete any one module to unlock idea submission">
        <div class="quest-top"><span class="hex-num">02</span><span class="quest-tag">Unlocks after any module</span></div>
        <div class="quest-ico"><svg><use href="#i-bulb"/></svg></div>
        <h3>Submit your idea</h3>
        <p>Ready to put your idea out there? Complete any one module to unlock your submission.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-lock"/></svg>Locked</span><span class="go"><svg><use href="#i-lock"/></svg></span></div>
        <div class="lock-veil"><div><svg><use href="#i-lock"/></svg><span>Finish 1 module</span></div></div>
      </div>`}
      ${canExtended ? `
      <a href="${R.club}" class="quest glass tilt reveal" data-spot style="--d:3">
        <div class="quest-top"><span class="hex-num">03</span><span class="quest-tag">Mentors &amp; community</span></div>
        <div class="quest-ico"><svg><use href="#i-users"/></svg></div>
        <h3>Explore the Club</h3>
        <p>Mentorship, incubation and the wider Youngpreneurs community.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-star"/></svg>Meet mentors</span><span class="go"><svg><use href="#i-arrow"/></svg></span></div>
      </a>` : `
      <div class="quest glass tilt reveal locked" data-spot style="--d:3" data-toast="The Innovation Club is included with Titan Core &amp; Titan+">
        <div class="quest-top"><span class="hex-num">03</span><span class="quest-tag">Titan Core &amp; Titan+</span></div>
        <div class="quest-ico"><svg><use href="#i-users"/></svg></div>
        <h3>Explore the Club</h3>
        <p>Mentorship, incubation and the wider Youngpreneurs community.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-lock"/></svg>Locked</span><span class="go"><svg><use href="#i-lock"/></svg></span></div>
        <div class="lock-veil"><div><svg><use href="#i-lock"/></svg><span>Full access only</span></div></div>
      </div>`}
      ${canExtended ? `
      <a href="${R.portfolio}" class="quest glass tilt reveal" data-spot style="--d:4">
        <div class="quest-top"><span class="hex-num">04</span><span class="quest-tag">Your digital portfolio</span></div>
        <div class="quest-ico"><svg><use href="#i-portfolio"/></svg></div>
        <h3>Build your portfolio</h3>
        <p>Your missions, SSI and achievements — as one shareable page.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-sparkle"/></svg>Shareable</span><span class="go"><svg><use href="#i-arrow"/></svg></span></div>
      </a>` : `
      <div class="quest glass tilt reveal locked" data-spot style="--d:4" data-toast="Your shareable portfolio unlocks with Titan Core &amp; Titan+">
        <div class="quest-top"><span class="hex-num">04</span><span class="quest-tag">Titan Core &amp; Titan+</span></div>
        <div class="quest-ico"><svg><use href="#i-portfolio"/></svg></div>
        <h3>Build your portfolio</h3>
        <p>Your missions, SSI and achievements — as one shareable page.</p>
        <div class="quest-foot"><span class="reward"><svg><use href="#i-lock"/></svg>Locked</span><span class="go"><svg><use href="#i-lock"/></svg></span></div>
        <div class="lock-veil"><div><svg><use href="#i-lock"/></svg><span>Full access only</span></div></div>
      </div>`}
    </div>
  </section>

  <!-- TITAN JOURNEY -->
  <section id="journey" class="section">
    <div class="journey glass reveal" data-spot>
      <div class="section-head inside">
        <div><span class="kicker">My Titan Journey</span><h2>The road to Titan</h2></div>
        <a href="${R.profile}" class="btn btn-outline magnetic">View details<svg><use href="#i-arrow"/></svg></a>
      </div>
      <div class="journey-map">
        <svg class="journey-path" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path class="jp-base" d="M20 150 C 180 150, 200 50, 330 60 S 520 160, 660 130 S 860 40, 980 60"/>
          <path class="jp-draw" d="M20 150 C 180 150, 200 50, 330 60 S 520 160, 660 130 S 860 40, 980 60"/>
        </svg>
        <div class="node n0 active"><span class="node-dot"><svg><use href="#i-rocket"/></svg></span><b>Start</b><small>${modsDone > 0 ? 'Begun' : 'You are here'}</small></div>
        <div class="node n1${nodeCls(1)}"><span class="node-dot">01</span><b>Module 01</b><small>${nodeSmall(1)}</small></div>
        <div class="node n2${nodeCls(2)}"><span class="node-dot">02</span><b>Module 02</b><small>${nodeSmall(2)}</small></div>
        <div class="node n3${nodeCls(3)}"><span class="node-dot">03</span><b>Module 03</b><small>${nodeSmall(3)}</small></div>
        <div class="node n4 final${modsDone >= modsTotal ? ' active' : ''}"><span class="node-dot"><svg><use href="#i-trophy"/></svg></span><b>Titan</b><small>${modsDone >= modsTotal ? 'Unlocked' : 'Launch ready'}</small></div>
      </div>
      <div class="journey-foot">
        <div class="jf-item"><span>Modules</span><b><span data-count="${modPct}">0</span>%</b></div>
        <div class="jf-item"><span>Milestones</span><b>${modsDone} / ${modsTotal}</b></div>
        <div class="jf-item"><span>Next reward</span><b class="gold-text">Builder badge</b></div>
      </div>
    </div>
  </section>

  <!-- STREAK + BADGES -->
  <section class="section two-col">
    <div class="streak glass-dark tilt reveal" data-spot>
      <div class="streak-head">
        <div>
          <span class="kicker light">Learning streak</span>
          <h3><span data-count="${streak}">0</span> days</h3>
          <p>Keep going! Consistency is the key to success.</p>
        </div>
        <div class="flame-wrap"><svg class="flame"><use href="#i-flame"/></svg><svg class="flame f2"><use href="#i-flame"/></svg></div>
      </div>
      <div class="week" id="week"></div>
      <div class="streak-goal">
        <span>Goal: ${streakGoal}-day streak</span>
        <div class="xp-bar dark"><i style="--w:${streakGoalPct}%"></i></div>
        <b>${Math.min(streak, streakGoal)} / ${streakGoal}</b>
      </div>
    </div>

    <div class="badges glass reveal" data-spot style="--d:1">
      <div class="badges-head">
        <div><span class="kicker">Trophy cabinet</span><h3>Badges</h3></div>
        <span class="pill">${badgesEarned} / ${badgesTotal} earned</span>
      </div>
      <div class="badge-grid">
        <button class="badge-slot" data-toast="Complete Module 01 to earn this badge"><span class="b-hex"><svg><use href="#i-rocket"/></svg></span><small>First steps</small></button>
        <button class="badge-slot" data-toast="Keep a 3-day streak to earn this badge"><span class="b-hex"><svg><use href="#i-flame"/></svg></span><small>On fire</small></button>
        <button class="badge-slot" data-toast="Submit your first idea to earn this badge"><span class="b-hex"><svg><use href="#i-bulb"/></svg></span><small>Idea maker</small></button>
        <button class="badge-slot" data-toast="Score 50+ in Catch Zunnova to earn this badge"><span class="b-hex"><svg><use href="#i-bolt"/></svg></span><small>Quick hands</small></button>
        <button class="badge-slot" data-toast="Join a Club session to earn this badge"><span class="b-hex"><svg><use href="#i-users"/></svg></span><small>Connector</small></button>
        <button class="badge-slot" data-toast="Complete all 3 modules to earn this badge"><span class="b-hex"><svg><use href="#i-trophy"/></svg></span><small>Titan</small></button>
      </div>
    </div>
  </section>

  <!-- RECENT ACTIVITY -->
  <section class="section">
    <div class="activity glass reveal" data-spot>
      <div class="section-head inside">
        <div><span class="kicker">Recent activity</span><h2>Your log</h2></div>
        <a href="${R.modules}" class="link-arrow">View all<svg><use href="#i-arrow"/></svg></a>
      </div>
      <div class="table">
        <div class="tr th"><span>Lesson</span><span>Time</span><span>Status</span><span>Progress</span><span>Last active</span></div>
        ${activity.length ? activity.map((a) => `
        <div class="tr"><span>${esc(a.lesson)}</span><span>${esc(a.time)}</span><span class="st ${a.done ? 'done' : 'prog'}">${a.done ? 'Completed' : 'In progress'}</span><span>${esc(a.progress)}</span><span>${esc(a.date)}</span></div>`).join('') : `
        <div class="empty">
          <div class="empty-art"><svg><use href="#bot"/></svg></div>
          <b>No activity yet</b>
          <p>Start a module to begin your journey — every lesson lands here with the points you earned.</p>
          <a href="${R.modules}" class="btn btn-gold btn-sm magnetic">Start Module 01<svg><use href="#i-arrow"/></svg></a>
        </div>`}
      </div>
    </div>
  </section>

  <!-- VISION VIDEO -->
  <section class="section">
    <div class="vision reveal" data-spot>
      <div class="vision-bg" data-parallax-local="-0.08">
        <iframe class="vision-iframe" src="https://www.youtube.com/embed/J2CXXOB7eGs?autoplay=1&mute=1&loop=1&playlist=J2CXXOB7eGs&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&disablekb=1" title="A Vision for the Future — Prof. Suman Chakraborty" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>
      </div>
      <div class="vision-content">
        <span class="kicker light">A vision for the future</span>
        <h2>Professor Suman Chakraborty</h2>
        <p class="vision-role">Director, IIT Kharagpur</p>
        <p>A video message sharing his insights on the Youngpreneurs and Future Titans initiative.</p>
      </div>
      <a class="play-big magnetic" href="https://www.youtube.com/watch?v=J2CXXOB7eGs" target="_blank" rel="noopener" aria-label="Watch with sound on YouTube">
        <span class="pulse"></span><span class="pulse p2"></span><svg><use href="#i-play"/></svg>
      </a>
    </div>
  </section>

  <!-- STORIES -->
  <section class="section">
    <div class="section-head reveal">
      <div><span class="kicker">Inside the journey of young builders</span><h2>Brand ambassadors</h2></div>
      <p>Hear how they got started — and get inspired to build something of your own.</p>
    </div>
    <div class="stories" id="stories">
      <button class="story tilt reveal" style="--d:1" data-story="/images/yp/naishaVoice.mp4"><div class="story-media s1"><video class="story-vid" src="/images/yp/naishaVoice.mp4" muted loop playsinline preload="metadata"></video><span class="story-play"><svg><use href="#i-play"/></svg></span></div><div class="story-meta"><small>Success story 01</small><b>Naisha Kapoor</b></div></button>
      <button class="story tilt reveal" style="--d:2" data-story="/images/yp/ShivayVoice.mp4"><div class="story-media s2"><video class="story-vid" src="/images/yp/ShivayVoice.mp4" muted loop playsinline preload="metadata"></video><span class="story-play"><svg><use href="#i-play"/></svg></span></div><div class="story-meta"><small>Success story 02</small><b>Shivay Dhar</b></div></button>
      <button class="story tilt reveal" style="--d:3" data-story="/images/yp/KrishikaVoice.mp4"><div class="story-media s3"><video class="story-vid" src="/images/yp/KrishikaVoice.mp4" muted loop playsinline preload="metadata"></video><span class="story-play"><svg><use href="#i-play"/></svg></span></div><div class="story-meta"><small>Success story 03</small><b>Krishika Shaw</b></div></button>
    </div>
  </section>

  <!-- INNOVATION CLUB -->
  <section id="club" class="club">
    <div class="club-inner">
      <div class="club-head reveal">
        <span class="kicker light">Innovation Club</span>
        <h2>From idea to venture — <span class="gold-text">the innovation ecosystem</span></h2>
        <p>The Club is where the learning turns into a venture — mentor circles, live builds and a cohort that ships alongside you.</p>
      </div>
      <div class="club-tour glass-dark reveal" data-spot>
        <div class="tour-media"><iframe class="tour-iframe" src="https://www.youtube.com/embed/pMNwufBUUrg?autoplay=1&mute=1&loop=1&playlist=pMNwufBUUrg&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&disablekb=1" title="From idea to venture — the innovation ecosystem" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe><span class="tour-badge">2 min tour</span><a class="play-mid" href="https://www.youtube.com/watch?v=pMNwufBUUrg" target="_blank" rel="noopener" aria-label="Watch with sound"><svg><use href="#i-play"/></svg></a></div>
        <div class="tour-text"><small>Innovation Club · The Tour</small><h3>See what a week in the Club looks like</h3><p>Mentor circles, build sessions and demo day — filmed inside the last cohort.</p></div>
      </div>
      <h3 class="club-sub reveal">What you get inside</h3>
      <div class="feature-grid" id="features">
        <div class="feature reveal" data-spot style="--d:1"><span>01</span><b>Pick your space</b><p>Choose what pulls you in — Build, Future, Create, Think, Life or Explore.</p></div>
        <div class="feature reveal" data-spot style="--d:2"><span>02</span><b>Follow your interests</b><p>Discover ideas, topics and opportunities around what you love.</p></div>
        <div class="feature reveal" data-spot style="--d:3"><span>03</span><b>Go live</b><p>Join live sessions, webinars and conversations with people doing the work.</p></div>
        <div class="feature reveal" data-spot style="--d:4"><span>04</span><b>Meet global leaders</b><p>Hear from founders, creators, innovators and changemakers from around the world.</p></div>
        <div class="feature reveal" data-spot style="--d:1"><span>05</span><b>Hear young builders</b><p>Discover young entrepreneurs who are already turning ideas into action.</p></div>
        <div class="feature reveal" data-spot style="--d:2"><span>06</span><b>Take on challenges</b><p>Compete, experiment, solve and put your ideas to the test.</p></div>
        <div class="feature reveal" data-spot style="--d:3"><span>07</span><b>Build &amp; share</b><p>Turn your ideas into something real — and show the world what you've made.</p></div>
        <div class="feature reveal" data-spot style="--d:4"><span>08</span><b>Grow your journey</b><p>Track what you explore, build and achieve as you grow.</p></div>
      </div>
      <div class="club-cta reveal">
        <span>${canExtended ? 'Included with your plan' : 'Included with Titan Core &amp; Titan+'}</span>
        ${canExtended
          ? `<a href="${R.club}" class="btn btn-gold magnetic">Explore the Club<svg><use href="#i-arrow"/></svg></a>`
          : `<a href="${R.plans}" class="btn btn-gold magnetic">Unlock the Club<svg><use href="#i-arrow"/></svg></a>`}
      </div>
    </div>
  </section>

  <!-- ZUNNOVA AI -->
  <section id="zunnova" class="section zunnova">
    <div class="z-left reveal">
      <span class="kicker">Zunnova AI · Our own AI <em class="pill-dark">Members only</em></span>
      <h2>Your AI co-founder, <span class="gold-text">on command</span></h2>
      <p>Watch Zunnova build pitch decks, business plans and market research in seconds. Full members get unlimited word balance.</p>
      <div class="z-balance glass tilt" data-spot>
        <div class="z-ring" style="--p:${wordsPct}"><span>${wordsPct}%</span></div>
        <div>
          <small>Word balance</small>
          <strong data-count="${words}" data-sep="1">0</strong>
          <span>${wordsPct}% asks left on free plan</span>
        </div>
        <a href="${R.modules}" class="link-arrow">View packages<svg><use href="#i-arrow"/></svg></a>
      </div>
      <a href="${R.modules}" class="btn btn-dark magnetic"><svg><use href="#i-chat"/></svg>Chat with Zunnova</a>
    </div>
    <div class="z-chat glass reveal" style="--d:2" data-spot>
      <div class="z-chat-head">
        <div class="z-avatar"><svg><use href="#bot"/></svg><i></i></div>
        <div><b>Zunnova AI</b><small>AI co-founder · online</small></div>
        <a href="${R.modules}" class="link-arrow sm">See all messages</a>
      </div>
      <div class="z-chat-body" id="chat"></div>
      <div class="z-chat-input"><span id="chat-ghost">Ask Zunnova anything…</span><button class="send" aria-label="Send"><svg><use href="#i-arrow"/></svg></button></div>
    </div>
  </section>

  <!-- CATCH ZUNNOVA GAME -->
  <section id="game" class="section game-sec">
    <div class="section-head reveal">
      <div><span class="kicker">Mini game</span><h2>Catch Zunnova</h2></div>
      <p>Press Start, then click Zunnova before it slips away. Every catch is 5 points.</p>
    </div>
    <div class="game-wrap">
      <div class="arena glass-dark reveal" id="arena">
        <div class="arena-hud">
          <div class="hud-item"><small>Time</small><b id="g-time">0:20</b></div>
          <div class="hud-item"><small>Caught</small><b id="g-caught">0</b></div>
          <div class="hud-item"><small>Points</small><b id="g-pts">0</b></div>
        </div>
        <div class="arena-timer"><i id="g-bar"></i></div>
        <button class="target" id="target" aria-label="Catch Zunnova" tabindex="-1"><svg><use href="#bot"/></svg></button>
        <div class="arena-overlay" id="g-overlay">
          <svg class="overlay-bot"><use href="#bot"/></svg>
          <h3 id="g-title">Ready, Titan?</h3>
          <p id="g-msg">20 seconds. Catch as many as you can.</p>
          <button class="btn btn-gold magnetic" id="g-start"><svg><use href="#i-play"/></svg>Start</button>
        </div>
      </div>
      <div class="game-side">
        <div class="rules glass reveal" style="--d:1">
          <div class="rule"><span class="r-ico"><svg><use href="#bot"/></svg></span><b>1 catch</b><em>5 pts</em></div>
          <div class="rule"><span class="r-ico gold"><svg><use href="#i-bolt"/></svg></span><b>5 catches</b><em>+20 bonus</em></div>
          <div class="rule"><span class="r-ico gold"><svg><use href="#i-star"/></svg></span><b>8+ catches</b><em>+50 bonus</em></div>
          <div class="best">Best today <b id="g-best">0</b></div>
        </div>
        <div class="leader glass reveal" style="--d:2">
          <div class="leader-head"><b>Top Titans</b><span class="pill">By SSI</span></div>
          <div id="leader-list" class="leader-list">${leaderboard.length ? leaderboard.map((l) => `
            <div class="leader-row"><span>${l.rank}</span><b>${esc(l.name)}</b><em>${l.ssiScore} pts</em></div>`).join('') : `
            <div class="leader-empty">No rankings yet<br /><small>Earn SSI to climb the leaderboard</small></div>`}</div>
          <div class="leader-you"><span>${userRank || '–'}</span><b>You</b><em>${userSsi} pts</em></div>
          <small class="leader-note">Complete modules and chat with Zunnova to raise your SSI.</small>
        </div>
      </div>
    </div>
  </section>

  <!-- LATEST FROM US -->
  <section class="section">
    <div class="section-head reveal">
      <div><span class="kicker"><span class="live-dot"></span>Live · auto-updates from our socials</span><h2>Latest from us</h2></div>
      <a href="${R.club}" class="link-arrow">See all posts<svg><use href="#i-arrow"/></svg></a>
    </div>
    <div class="feed">
      <a class="post glass tilt reveal" data-spot style="--d:1" href="https://www.instagram.com/youngpreneurs.ai?igsh=MWtlMW9weHU0NnUwOA==" target="_blank" rel="noopener"><div class="post-media pm1"><span class="platform">Instagram</span><svg class="post-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none"/></svg></div><b>Follow our builders on Instagram</b><small>@youngpreneurs.ai</small></a>
      <a class="post glass tilt reveal" data-spot style="--d:2" href="https://www.facebook.com/share/16jUKyEemq/?mibextid=wwXIfr" target="_blank" rel="noopener"><div class="post-media pm2"><span class="platform">Facebook</span><svg class="post-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7h2.3l.4-2.9h-2.7V9.3c0-.8.3-1.4 1.5-1.4H16.3V5.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v1.9H7.7V14h2.5v7z"/></svg></div><b>Join the community on Facebook</b><small>Youngpreneurs</small></a>
      <a class="post glass tilt reveal" data-spot style="--d:3" href="https://www.linkedin.com/company/youngpreneurs-ai/" target="_blank" rel="noopener"><div class="post-media pm3"><span class="platform">LinkedIn</span><svg class="post-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.82-2.05 3.75-2.05C20.1 8.65 21 11 21 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3-2 0-2.3 1.57-2.3 3.2V21H9z"/></svg></div><b>Mentor AMAs &amp; updates on LinkedIn</b><small>youngpreneurs-ai</small></a>
    </div>
  </section>

  <footer class="foot"><span>YOUNGPRENEURS · Building Solution Seekers</span><span>© 2026</span></footer>
</main>

<!-- Mobile dock -->
<nav class="dock glass" aria-label="Mobile navigation">
  <a href="#top" class="active"><svg><use href="#i-home"/></svg><span>Home</span></a>
  <a href="#quests"><svg><use href="#i-book"/></svg><span>Learn</span></a>
  <a href="${R.submission}" class="dock-main"><svg><use href="#i-bulb"/></svg></a>
  <a href="#club"><svg><use href="#i-users"/></svg><span>Club</span></a>
  <a href="#game"><svg><use href="#i-trophy"/></svg><span>Play</span></a>
</nav>

<!-- Modal + toast -->
<div class="modal" id="modal" aria-hidden="true">
  <div class="modal-card glass-dark">
    <button class="modal-x" aria-label="Close"><svg><use href="#i-x"/></svg></button>
    <div class="modal-video"><svg><use href="#i-play"/></svg></div>
    <b id="modal-title">Video</b>
    <small>The real video plugs in here.</small>
  </div>
</div>
<div class="toast" id="toast"><svg><use href="#i-sparkle"/></svg><span></span></div>
`;
}
