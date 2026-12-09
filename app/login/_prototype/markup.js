// Login page — redesign markup (ported verbatim from the approved prototype
// youngpreneurs-login/login.html body), injected inside <div id="yp-login"> on
// app/login/page.js. Styling lives in login.scoped.css, behaviour in behavior.js.
// The Google / Microsoft SSO buttons (and their now-orphaned "or with email" divider)
// are omitted per request; everything else is 1:1 with the prototype. Links point at the
// app's own routes.
export function loginMarkup() {
  return `
  <canvas id="field" aria-hidden="true"></canvas>
  <div class="aurora" id="aurora" aria-hidden="true"><span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span></div>
  <div class="grain" aria-hidden="true"></div>

  <main class="shell" id="shell">
    <!-- ============ Showcase ============ -->
    <section class="showcase" aria-hidden="true">
      <div class="rings"><span></span><span></span><span></span><span></span></div>

      <!-- Text on top -->
      <div class="top">
        <span class="chip"><span class="dot"></span>Innovation Program · Student Portal</span>
        <h2 class="headline" id="headline">Where curious students become <em>solution seekers.</em></h2>
      </div>

      <!-- Student photo underneath (image file: /login-hero.jpg) -->
      <figure class="photo" id="photo">
        <div class="hero-img" id="hero"></div>
        <figcaption class="journey">
          <div class="steps" id="steps">
            <span class="beam"></span>
            <div class="step on"><i>01</i>Ideate</div>
            <div class="step"><i>02</i>Build</div>
            <div class="step"><i>03</i>Pitch</div>
            <div class="step"><i>04</i>Launch</div>
          </div>
        </figcaption>
      </figure>
    </section>

    <!-- ============ Form panel ============ -->
    <section class="panel">
      <a href="/" class="back reveal" style="--d:0">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        Back to Home
      </a>

      <div class="brand reveal" style="--d:1">
        <span class="word">YOUNGPRENEURS</span>
        <span class="rule"></span>
        <span class="tag">Building Solution Seekers</span>
      </div>

      <h1 class="reveal" style="--d:2">Welcome <em>back</em></h1>
      <p class="sub reveal" style="--d:3">Log in to continue your innovation journey.</p>

      <form id="form" class="reveal" style="--d:4" novalidate>
        <div class="field" id="f-email">
          <span class="ico"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg></span>
          <input id="email" name="email" type="email" placeholder=" " autocomplete="email" required aria-describedby="h-email" />
          <label for="email">Email address</label>
          <span class="status" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        </div>
        <p class="hint" id="h-email" role="alert"></p>

        <div class="field" id="f-pw">
          <span class="ico"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10.5" width="16" height="10" rx="3"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg></span>
          <input id="password" name="password" type="password" placeholder=" " autocomplete="current-password" required aria-describedby="h-pw" />
          <label for="password">Password</label>
          <button type="button" class="eye" id="eye" aria-label="Show password" aria-pressed="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <g class="lid"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g>
              <path class="slash" d="M3.5 3.5l17 17"/>
            </svg>
          </button>
        </div>
        <p class="hint" id="h-pw" role="alert"></p>

        <div class="row">
          <label class="switch"><input type="checkbox" id="remember" /><span class="track"><span class="knob"></span></span>Remember me</label>
          <a href="/forgot-password" class="link">Forgot password?</a>
        </div>

        <button type="submit" class="cta" id="cta" data-ripple>
          <span class="cta-label">Log In</span>
          <svg class="cta-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          <span class="spinner"></span>
          <svg class="check" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
        </button>
      </form>

      <p class="foot reveal" style="--d:7">New here? <a href="/signup" class="gold-link">Create an account</a></p>
      <p class="secure reveal" style="--d:8">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="m9 12 2 2 4-4"/></svg>
        Protected with end-to-end encryption
      </p>
    </section>
  </main>

  <div class="toast" id="toast" role="status" aria-live="polite">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5ee39a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
    <span>Signed in — <b>taking you to your dashboard…</b></span>
  </div>
`;
}
