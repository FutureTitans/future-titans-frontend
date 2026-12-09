// Login page — redesign interactions (ported from the prototype login.html <script>).
// initLogin(root, { onSubmit, onNavigate }) wires the constellation canvas, 3D tilt/glare,
// field spotlights, ripple, magnetic CTA, journey stepper, floating labels, Caps-Lock hint,
// show/hide password, client validation and the submit flow against the already-rendered
// #yp-login DOM, and returns a cleanup that stops every loop / interval / listener.
//   onSubmit({ email, password, remember }) -> Promise<string redirectPath>; throw an Error
//     (message shown under the password field) on failure.
//   onNavigate(path) -> void; called ~1.1s after a successful submit.
export function initLogin(root, { onSubmit, onNavigate } = {}) {
  if (!root) return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];

  let destroyed = false;
  const cleanups = [];
  const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); cleanups.push(() => t.removeEventListener(ev, fn, opt)); };

  /* ---------- Hero photo detection ---------- */
  const probe = new Image();
  probe.onload = () => { if (!destroyed) root.classList.add('has-hero'); };
  probe.src = '/login-hero.jpg';

  /* ---------- Headline word-by-word reveal ---------- */
  const hl = $('#headline');
  let wi = 0;
  const wrap = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.append(t);
          const s = document.createElement('span');
          s.className = 'w'; s.style.setProperty('--i', wi++); s.textContent = t;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else wrap(n);
    });
  };
  if (hl) wrap(hl);

  /* ---------- Constellation canvas + gold sparks ---------- */
  const cvs = $('#field'), ctx = cvs && cvs.getContext('2d');
  let W, H, pts = [], sparks = [], raf = 0;
  const mouse = { x: -9999, y: -9999 };
  function resize() {
    if (!cvs) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cvs.width = W * dpr; cvs.height = H * dpr;
    cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(95, (W * H) / 15000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.5 + 0.4, ox: 0, oy: 0,
    }));
  }
  function draw() {
    if (destroyed || !ctx) { raf = 0; return; }
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      const push = d < 150 ? (1 - d / 150) * 26 : 0;
      p.ox += ((d ? (dx / d) * push : 0) - p.ox) * 0.08;
      p.oy += ((d ? (dy / d) * push : 0) - p.oy) * 0.08;
    }
    for (let a = 0; a < pts.length; a++) {
      const p = pts[a], px = p.x + p.ox, py = p.y + p.oy;
      for (let b = a + 1; b < pts.length; b++) {
        const q = pts[b], dx = px - (q.x + q.ox), dy = py - (q.y + q.oy), d2 = dx * dx + dy * dy;
        if (d2 < 13000) {
          ctx.strokeStyle = `rgba(214,178,94,${(1 - d2 / 13000) * 0.16})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(q.x + q.ox, q.y + q.oy); ctx.stroke();
        }
      }
      const md = Math.hypot(px - mouse.x, py - mouse.y);
      if (md < 190) {
        ctx.strokeStyle = `rgba(244,220,155,${(1 - md / 190) * 0.35})`;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = `rgba(244,220,155,${0.35 + p.r * 0.25})`;
      ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k];
      s.vy += 0.12; s.vx *= 0.985; s.x += s.vx; s.y += s.vy; s.life -= 0.016;
      if (s.life <= 0) { sparks.splice(k, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life * 1.5);
      ctx.fillStyle = s.c;
      ctx.translate(s.x, s.y); ctx.rotate(s.rot += s.vr);
      ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
      ctx.restore();
    }
    raf = requestAnimationFrame(draw);
  }
  if (cvs) {
    resize(); on(window, 'resize', resize);
    if (!reduce) draw();
    on(document, 'visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduce && !destroyed) draw();
    });
  }
  function burst(x, y) {
    if (reduce || !ctx) return;
    const cols = ['#f4dc9b', '#d6b25e', '#fff3cf', '#5ee39a', '#a8812f'];
    for (let n = 0; n < 90; n++) {
      const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 7;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, life: 1 + Math.random() * 0.8,
        w: 3 + Math.random() * 5, h: 2 + Math.random() * 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        c: cols[(Math.random() * cols.length) | 0] });
    }
    if (!raf && !destroyed) draw();
  }

  /* ---------- 3D tilt, glare, parallax ---------- */
  const shell = $('#shell'), aurora = $('#aurora'), hero = $('#hero');
  let tx = 0, ty = 0, cx = 0, cy = 0, typing = false, tiltRaf = 0;
  on(window, 'pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!fine || reduce || !shell) return;
    const r = shell.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    const k = typing ? 1.2 : 3.5;
    tx = Math.max(-1, Math.min(1, nx)) * k;
    ty = Math.max(-1, Math.min(1, ny)) * -k;
    shell.style.setProperty('--gx', ((nx + 0.5) * 100).toFixed(1) + '%');
    shell.style.setProperty('--gy', ((ny + 0.5) * 100).toFixed(1) + '%');
    shell.style.setProperty('--glare', 1);
    const gx = e.clientX / innerWidth - 0.5, gy = e.clientY / innerHeight - 0.5;
    if (aurora) aurora.style.transform = `translate(${gx * -50}px, ${gy * -50}px)`;
    if (hero) { hero.style.setProperty('--hx', `${gx * -18}px`); hero.style.setProperty('--hy', `${gy * -18}px`); }
  });
  on(document, 'pointerleave', () => { tx = ty = 0; mouse.x = mouse.y = -9999; if (shell) shell.style.setProperty('--glare', 0); });
  if (shell) {
    const tilt = () => {
      if (destroyed) return;
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      shell.style.setProperty('--ry', cx.toFixed(3) + 'deg');
      shell.style.setProperty('--rx', cy.toFixed(3) + 'deg');
      tiltRaf = requestAnimationFrame(tilt);
    };
    tilt();
  }

  /* ---------- Field spotlight ---------- */
  $$('.field').forEach((f) => on(f, 'pointermove', (e) => {
    const r = f.getBoundingClientRect();
    f.style.setProperty('--x', e.clientX - r.left + 'px');
    f.style.setProperty('--y', e.clientY - r.top + 'px');
  }));
  $$('.field input').forEach((inp) => {
    on(inp, 'focus', () => { typing = true; });
    on(inp, 'blur', () => { typing = false; });
  });

  /* ---------- Ripple ---------- */
  $$('[data-ripple]').forEach((b) => on(b, 'pointerdown', (e) => {
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
    b.append(s); setTimeout(() => s.remove(), 700);
  }));

  /* ---------- Magnetic CTA ---------- */
  const cta = $('#cta');
  if (cta && fine && !reduce) {
    on(cta, 'pointermove', (e) => {
      const r = cta.getBoundingClientRect();
      cta.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.06}px ${(e.clientY - r.top - r.height / 2) * 0.18}px`;
    });
    on(cta, 'pointerleave', () => { cta.style.translate = '0 0'; });
  }

  /* ---------- Journey stepper ---------- */
  const steps = $$('.step');
  let si = 0;
  const stepTimer = steps.length ? setInterval(() => {
    steps[si % steps.length].classList.remove('on');
    si++;
    steps[si % steps.length].classList.add('on');
  }, 4800) : 0;
  if (stepTimer) cleanups.push(() => clearInterval(stepTimer));

  /* ---------- Form behaviour ---------- */
  const form = $('#form'), email = $('#email'), pw = $('#password');
  const fE = $('#f-email'), fP = $('#f-pw'), hE = $('#h-email'), hP = $('#h-pw'), eye = $('#eye');
  const toast = $('#toast');
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const errIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>';

  const setHint = (el, msg, warn) => {
    if (!el) return;
    el.innerHTML = msg ? errIcon + '<span>' + msg + '</span>' : '';
    el.classList.toggle('on', !!msg);
    el.classList.toggle('warn', !!warn);
  };
  const fail = (field) => {
    if (!field) return;
    field.classList.add('invalid');
    field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
  };

  if (email) on(email, 'input', () => {
    fE.classList.toggle('valid', emailOk(email.value));
    if (fE.classList.contains('invalid')) { fE.classList.remove('invalid'); setHint(hE, ''); }
  });
  if (pw) on(pw, 'input', () => {
    if (fP.classList.contains('invalid')) { fP.classList.remove('invalid'); setHint(hP, ''); }
  });
  const caps = (e) => {
    if (!e.getModifierState) return;
    const capsOn = e.getModifierState('CapsLock');
    if (!fP.classList.contains('invalid')) setHint(hP, capsOn ? 'Caps Lock is on' : '', true);
  };
  if (pw) {
    on(pw, 'keydown', caps); on(pw, 'keyup', caps);
    on(pw, 'blur', () => { if (!fP.classList.contains('invalid')) setHint(hP, ''); });
  }

  if (eye && pw) on(eye, 'click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    eye.classList.toggle('shown', show);
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    pw.focus({ preventScroll: true });
    const len = pw.value.length; pw.setSelectionRange(len, len);
  });

  if (form) on(form, 'submit', async (e) => {
    e.preventDefault();
    let ok = true;
    if (!email.value.trim()) { fail(fE); setHint(hE, 'Please enter your email address'); ok = false; }
    else if (!emailOk(email.value)) { fail(fE); setHint(hE, 'That email doesn’t look quite right'); ok = false; }
    if (!pw.value) { fail(fP); setHint(hP, 'Please enter your password'); ok = false; }
    else if (pw.value.length < 6) { fail(fP); setHint(hP, 'Password must be at least 6 characters'); ok = false; }
    if (!ok) { (fE.classList.contains('invalid') ? email : pw).focus(); return; }

    cta.classList.add('loading');
    cta.style.translate = '0 0';

    try {
      const remember = $('#remember') ? $('#remember').checked : false;
      const redirect = await (onSubmit
        ? onSubmit({ email: email.value.trim(), password: pw.value, remember })
        : Promise.resolve('/student/dashboard'));
      if (destroyed) return;
      cta.classList.remove('loading');
      cta.classList.add('success');
      const r = cta.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
      if (toast) toast.classList.add('on');
      setTimeout(() => { if (!destroyed && onNavigate) onNavigate(redirect || '/student/dashboard'); }, 1100);
    } catch (err) {
      if (destroyed) return;
      cta.classList.remove('loading');
      const msg = (err && (err.message || err.error)) || 'Incorrect email or password';
      fail(fP); setHint(hP, msg);
    }
  });

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(tiltRaf);
    cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
  };
}
