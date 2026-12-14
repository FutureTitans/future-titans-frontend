// Student dashboard — redesign interactions (ported from the prototype app.js).
// initDashboard(root) wires every behaviour (greeting, counters, scroll reveals, 3D tilt,
// parallax, journey comet, marquee, scrollspy, toast/modal, confetti, Zunnova chat demo,
// Catch Zunnova game) against the already-rendered #yp-dash DOM, and returns a cleanup
// that cancels every loop / observer / listener so client-side navigation leaves nothing
// running. localStorage is accessed through try/catch so blocked storage never throws.
export function initDashboard(root, { onNav, onLogout } = {}) {
  if (!root) return () => {};
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

  let destroyed = false;
  const cleanups = [];
  const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); cleanups.push(() => t.removeEventListener(ev, fn, opt)); };

  /* Client-side navigation for the rail (and any in-content link to a real route),
     so moving between pages is an SPA transition instead of a full document reload. */
  if (onNav) {
    on(root, 'click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="/"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('//') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      onNav(href);
    });
  }
  if (onLogout) {
    on(root, 'click', (e) => {
      const b = e.target.closest && e.target.closest('[data-logout]');
      if (!b) return;
      e.preventDefault();
      onLogout();
    });
  }

  /* Greeting */
  const h = new Date().getHours();
  const greet = $('#greet-time');
  if (greet) greet.textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  /* Counters */
  const fmt = (v, el) => {
    const dec = +el.dataset.decimals || 0;
    let s = v.toFixed(dec);
    if (el.dataset.sep) s = Number(s).toLocaleString('en-IN');
    return s + (el.dataset.suffix || '');
  };
  const runCounter = (el) => {
    if (el._done) return; el._done = true;
    const end = parseFloat(el.dataset.count);
    if (reduce || !end) { el.textContent = fmt(end || 0, el); return; }
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      if (destroyed) return;
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * e, el);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      $$('[data-count]', el).forEach(runCounter);
      if (el.matches('[data-count]')) runCounter(el);
      $$('[data-gauge]', el).forEach((g) => { g.style.strokeDashoffset = 628.3 * (1 - parseFloat(g.dataset.gauge)); });
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());
  $$('[data-count]').forEach((el) => { if (!el.closest('.reveal')) runCounter(el); });

  /* Spotlight + 3D tilt + magnetic */
  if (fine && !reduce) {
    $$('[data-spot]').forEach((el) => on(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
    const tilt = (el, max) => {
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
      });
      on(el, 'pointerleave', () => { el.style.transform = ''; });
    };
    $$('.tilt').forEach((el) => tilt(el, 10));
    $$('.tilt-soft').forEach((el) => tilt(el, 3));
    $$('.magnetic').forEach((el) => {
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
      });
      on(el, 'pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* Week strip */
  const week = $('#week');
  if (week) {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const today = (new Date().getDay() + 6) % 7;
    days.forEach((d, i) => {
      const el = document.createElement('div');
      el.className = 'day' + (i === today ? ' today' : '');
      el.innerHTML = `<i>${i === today ? '<svg><use href="#i-flame"/></svg>' : ''}</i>${d}`;
      week.appendChild(el);
    });
  }

  /* Scroll-driven effects */
  const bar = $('.scroll-progress span');
  const para = $$('[data-parallax]');
  const paraLocal = $$('[data-parallax-local]');
  const marquee = $('#marquee');
  const jpDraw = $('.jp-draw');
  const journeyMap = $('.journey-map');
  const dockLinks = $$('.dock a[href^="#"]');
  const spyTargets = ['top', 'quests', 'journey', 'club', 'zunnova', 'game'].map((id) => $('#' + id) || document.getElementById(id));

  let comet, jpLen = 0;
  if (jpDraw && journeyMap) {
    jpLen = jpDraw.getTotalLength();
    jpDraw.style.strokeDasharray = jpLen;
    jpDraw.style.strokeDashoffset = jpLen * 0.985;
    comet = document.createElement('span');
    comet.className = 'comet';
    Object.assign(comet.style, {
      position: 'absolute', width: '14px', height: '14px', borderRadius: '50%', zIndex: 0,
      background: 'radial-gradient(circle,#fff7d6,#f5d76e 45%,transparent 70%)',
      boxShadow: '0 0 18px 6px rgba(245,215,110,.65)', pointerEvents: 'none', transform: 'translate(-50%,-50%)',
    });
    journeyMap.appendChild(comet);
  }

  let lastY = scrollY, velocity = 0, mqX = 0, ticking = false;
  const onScroll = () => {
    if (destroyed) return;
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    if (!reduce) {
      para.forEach((el) => { el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`; });
      paraLocal.forEach((el) => {
        const r = el.getBoundingClientRect();
        const off = r.top + r.height / 2 - innerHeight / 2;
        el.style.transform = `translate3d(0, ${off * parseFloat(el.dataset.parallaxLocal)}px, 0)`;
      });
    }
    if (comet) {
      const r = journeyMap.getBoundingClientRect();
      let p = 1 - (r.top + r.height / 2) / innerHeight;
      p = Math.max(0, Math.min(1, (p - 0.15) / 0.7));
      const pt = jpDraw.getPointAtLength(jpLen * p);
      const svgR = jpDraw.ownerSVGElement.getBoundingClientRect();
      comet.style.left = (svgR.left - r.left + (pt.x / 1000) * svgR.width) + 'px';
      comet.style.top = (svgR.top - r.top + (pt.y / 200) * svgR.height) + 'px';
      comet.style.opacity = p > 0.01 && p < 0.99 ? 1 : 0;
    }
    let cur = 0;
    spyTargets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    // The side rail now links out to real pages (Dashboard/Learn/Titan Journey/Club/Zunnova),
    // so it behaves like page navigation: keep "Dashboard" (the current page) statically
    // active instead of moving the highlight by scroll position. Only the footer dock below
    // still uses the scroll-spy for its in-page anchors.
    const id = spyTargets[cur]?.id;
    dockLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
    ticking = false;
  };
  on(window, 'scroll', () => {
    velocity += (scrollY - lastY) * 0.15; lastY = scrollY;
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  on(window, 'resize', onScroll);
  onScroll();

  if (!reduce && marquee) {
    const loop = () => {
      if (destroyed) return;
      velocity *= 0.92;
      mqX -= 0.5 + Math.abs(velocity) * 0.6;
      const w = marquee.scrollWidth / 3;
      if (-mqX > w) mqX += w;
      marquee.style.transform = `translate3d(${mqX}px,0,0) skewX(${Math.max(-10, Math.min(10, -velocity * 0.4))}deg)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* Club features light up in sequence */
  const featRoot = $('#features');
  if (featRoot) {
    const feats = $$('.feature');
    const fio = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || reduce) return;
      feats.forEach((f, i) => setTimeout(() => { f.classList.add('lit'); setTimeout(() => f.classList.remove('lit'), 900); }, 400 + i * 160));
    }, { threshold: 0.4 });
    fio.observe(featRoot);
    cleanups.push(() => fio.disconnect());
  }

  /* Toast + modal */
  const toast = $('#toast');
  let toastT;
  const showToast = (msg) => {
    if (!toast) return;
    $('span', toast).textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600);
  };
  $$('[data-toast]').forEach((el) => on(el, 'click', (e) => {
    if (el.classList.contains('locked')) { e.preventDefault(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    showToast(el.dataset.toast);
  }));
  const modal = $('#modal');
  $$('[data-modal]').forEach((el) => on(el, 'click', () => {
    if (!modal) return;
    $('#modal-title').textContent = el.dataset.modal;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  }));
  const closeModal = () => { if (modal) { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); } };
  if (modal) on(modal, 'click', (e) => { if (e.target === modal || e.target.closest('.modal-x')) closeModal(); });
  on(window, 'keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* Confetti */
  const cv = $('#confetti'), cx = cv && cv.getContext('2d');
  let parts = [], raf = 0;
  const size = () => { if (!cv) return; cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
  if (cv) { size(); on(window, 'resize', size); }
  const colors = ['#f5d76e', '#d4af37', '#e5c872', '#2e7d46', '#faf8f3', '#b8952e'];
  const draw = () => {
    if (destroyed || !cx) { raf = 0; return; }
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life > 0);
    parts.forEach((p) => {
      p.vy += 0.18; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.012;
      cx.save(); cx.globalAlpha = Math.max(0, p.life); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore();
    });
    raf = parts.length ? requestAnimationFrame(draw) : 0;
  };
  const burst = (x, y, n = 60, spread = 1) => {
    if (reduce || !cx) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (2 + Math.random() * 6) * spread;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, r: 3 + Math.random() * 4, c: colors[i % colors.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 1 });
    }
    if (!raf) raf = requestAnimationFrame(draw);
  };

  /* Zunnova chat demo */
  const chat = $('#chat');
  if (chat) {
    const scriptLines = [
      ['user', 'I want to start a business selling eco-friendly water bottles at school. Where do I begin?'],
      ['bot', 'Great idea! Let\'s build your <b>3-slide pitch</b>:<ul><li>Problem — plastic waste on campus</li><li>Solution — refill stations + your bottle</li><li>Market — 1,200 students, ₹299 each</li></ul>'],
      ['user', 'Can you write a quick market research summary?'],
      ['bot', 'On it. <b>Market snapshot:</b> reusable bottles are a fast-growing category in India. I\'ll compare 3 competitors and suggest a launch price…'],
    ];
    let ci = 0;
    const addMsg = (who, html) => {
      const m = document.createElement('div');
      m.className = 'msg ' + who; m.innerHTML = html; chat.appendChild(m);
      while (chat.children.length > 4) chat.firstElementChild.remove();
    };
    const chatStep = () => {
      if (destroyed) return;
      if (ci >= scriptLines.length) { ci = 0; setTimeout(() => { if (!destroyed) { chat.innerHTML = ''; chatStep(); } }, 3500); return; }
      const [who, html] = scriptLines[ci++];
      if (who === 'bot') {
        const t = document.createElement('div'); t.className = 'msg bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(t);
        setTimeout(() => { if (destroyed) return; t.remove(); addMsg(who, html); setTimeout(chatStep, 2600); }, 1400);
      } else { addMsg(who, html); setTimeout(chatStep, 900); }
    };
    const cio = new IntersectionObserver(([en]) => { if (en.isIntersecting) { chatStep(); cio.disconnect(); } }, { threshold: 0.3 });
    cio.observe(chat);
    cleanups.push(() => cio.disconnect());
  }

  /* Ambassador story videos — play on hover, reset on leave */
  if (!reduce) {
    $$('.story[data-story]').forEach((card) => {
      const vid = card.querySelector('video');
      if (!vid) return;
      on(card, 'pointerenter', () => { vid.play().catch(() => {}); });
      on(card, 'pointerleave', () => { vid.pause(); try { vid.currentTime = 0; } catch { /* noop */ } });
    });
  }

  /* Catch Zunnova game */
  const arena = $('#arena'), target = $('#target');
  if (arena && target) {
    const elTime = $('#g-time'), elCaught = $('#g-caught'), elPts = $('#g-pts'), elBar = $('#g-bar');
    const dayKey = 'yp-catch-best-' + new Date().toISOString().slice(0, 10);
    let best = +lsGet(dayKey) || 0;
    let running = false, caught = 0, pts = 0, endAt = 0, tickT, moveT;
    const DURATION = 20000;
    // Game best feeds the game HUD and the SSI-orb "Game pts" split only. The leaderboard
    // panel (#leader-list / .leader-you) now shows the real SSI ranking from the server.
    const renderBest = () => {
      const gb = $('#g-best'); if (gb) gb.textContent = best;
      const op = $('#orb-game-pts'); if (op) op.textContent = best;
    };
    renderBest();
    const move = () => {
      const pad = 60, hud = 80;
      const w = arena.clientWidth, hh = arena.clientHeight;
      target.style.left = (pad + Math.random() * (w - pad * 2)) + 'px';
      target.style.top = (hud + pad / 2 + Math.random() * (hh - hud - pad * 1.5)) + 'px';
      clearTimeout(moveT);
      if (running) moveT = setTimeout(move, Math.max(520, 1150 - caught * 55));
    };
    const tick = () => {
      if (destroyed) return;
      const left = Math.max(0, endAt - performance.now());
      elTime.textContent = '0:' + String(Math.ceil(left / 1000)).padStart(2, '0');
      elBar.style.transform = `scaleX(${left / DURATION})`;
      if (left <= 0) return end();
      tickT = requestAnimationFrame(tick);
    };
    const start = () => {
      running = true; caught = 0; pts = 0;
      elCaught.textContent = 0; elPts.textContent = 0;
      arena.classList.add('running');
      endAt = performance.now() + DURATION;
      move(); tick();
    };
    const end = () => {
      running = false; clearTimeout(moveT); cancelAnimationFrame(tickT);
      arena.classList.remove('running');
      const bonus = caught >= 8 ? 50 : caught >= 5 ? 20 : 0;
      const total = pts + bonus;
      elPts.textContent = total;
      const isBest = total > best;
      if (isBest) { best = total; lsSet(dayKey, best); renderBest(); }
      $('#g-title').textContent = total > 0 ? `${total} points!` : 'So close!';
      $('#g-msg').textContent = `${caught} catches` + (bonus ? ` · +${bonus} bonus` : '') + (isBest && total > 0 ? ' · New best today 🎉' : '');
      $('#g-start').lastChild.textContent = 'Play again';
      if (total > 0) { const r = arena.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, bonus ? 140 : 70, 1.3); }
    };
    on($('#g-start'), 'click', start);
    on(target, 'pointerdown', (e) => {
      if (!running) return;
      e.stopPropagation();
      caught++; pts += 5;
      elCaught.textContent = caught; elPts.textContent = pts;
      target.classList.add('hit');
      setTimeout(() => target.classList.remove('hit'), 160);
      const pop = document.createElement('span');
      pop.className = 'pop-pts';
      const r = arena.getBoundingClientRect();
      pop.style.left = (e.clientX - r.left - 14) + 'px'; pop.style.top = (e.clientY - r.top - 30) + 'px';
      pop.textContent = caught === 5 ? '+5 · BONUS!' : caught === 8 ? '+5 · MEGA!' : '+5';
      arena.appendChild(pop); setTimeout(() => pop.remove(), 900);
      burst(e.clientX, e.clientY, caught === 5 || caught === 8 ? 50 : 18, 0.7);
      setTimeout(move, 120);
    });
    cleanups.push(() => { clearTimeout(moveT); cancelAnimationFrame(tickT); });
  }

  return () => {
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(toastT);
    cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
  };
}
