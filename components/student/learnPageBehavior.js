// Behaviour for the Learn "Choose Your Level" page. Ported from the approved
// Youngpreneurs-Learn-Desktop prototype and adapted to the app: everything is scoped to
// the mounted root, navigation goes through onNav (client-side routing), localStorage is
// wrapped in try/catch, and the returned cleanup cancels every listener / rAF / observer /
// timeout so client-side navigation leaves nothing running.

import { IC, esc } from './learnPageMarkup';

const PLANS_ROUTE = '/student/plans';
const MODULE_ROUTE = (id) => `/student/modules/${id}`;

export function initLearnPage(root, { modules = [], onNav = () => {}, onLogout = () => {} } = {}) {
  if (!root) return () => {};
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];

  const cleanups = [];
  const on = (el, ev, fn, opts) => {
    if (!el) return;
    el.addEventListener(ev, fn, opts);
    cleanups.push(() => el.removeEventListener(ev, fn, opts));
  };
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

  /* ---- toast ---- */
  let toastTimer = null;
  function toast(msg, icn = '✓') {
    const t = $('#yl-toast');
    if (!t) return;
    $('#yl-toastMsg').textContent = msg;
    $('#yl-toastIc').textContent = icn;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
    timers.add(toastTimer);
  }

  /* ---- navigation (rail / dock / enter buttons) ---- */
  function go(href) { if (href) onNav(href); }

  $$('a[data-nav]').forEach((a) => on(a, 'click', (e) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/')) { e.preventDefault(); go(href); }
  }));

  $$('[data-logout]').forEach((b) => on(b, 'click', (e) => { e.preventDefault(); onLogout(); }));

  /* ---- linked highlight: node <-> card ---- */
  const nodes = $$('.node');
  const cards = $$('.mcard');
  function light(i, state) {
    nodes[i]?.classList.toggle('lit', state);
    cards[i]?.classList.toggle('lit', state);
  }

  nodes.forEach((node, i) => {
    on(node, 'mouseenter', () => light(i, true));
    on(node, 'mouseleave', () => light(i, false));
    on(node, 'click', () => {
      const card = cards[i];
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      card.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }],
        { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' }
      );
    });
  });

  cards.forEach((card, i) => {
    on(card, 'mouseenter', () => light(i, true));
    on(card, 'mouseleave', () => { light(i, false); card.style.transform = ''; });
    on(card, 'mousemove', (e) => {
      if (e.target.closest('.desc,.more,.chs')) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-6px)`;
    });
  });

  /* ---- read more ---- */
  $$('[data-more]').forEach((b) => on(b, 'click', () => {
    const card = b.closest('.mcard');
    const open = card.classList.toggle('open');
    b.firstChild.textContent = open ? 'Show less ' : 'Read more ';
  }));

  /* ---- enter buttons (ripple → navigate) ---- */
  function enterNav(btn, e) {
    const r = btn.getBoundingClientRect();
    const s = Math.max(r.width, r.height);
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = `width:${s}px;height:${s}px;left:${(e?.clientX ?? r.left + r.width / 2) - r.left - s / 2}px;top:${(e?.clientY ?? r.top + r.height / 2) - r.top - s / 2}px`;
    btn.appendChild(dot);
    later(() => dot.remove(), 650);
    const locked = btn.hasAttribute('data-locked');
    const id = btn.getAttribute('data-enter');
    later(() => go(locked ? PLANS_ROUTE : MODULE_ROUTE(id)), 180);
  }
  $$('.cards [data-enter]').forEach((b) => on(b, 'click', (e) => enterNav(b, e)));

  /* ---- class picker ---- */
  function pick(key) {
    const btns = $$('#yl-segPick button');
    const ind = $('#yl-pickInd');
    btns.forEach((b) => b.classList.toggle('on', b.dataset.c === key));
    const active = btns.find((b) => b.dataset.c === key);
    if (active && ind) {
      ind.style.opacity = 1;
      ind.style.width = `${active.offsetWidth}px`;
      ind.style.transform = `translateX(${active.offsetLeft - 5}px)`;
    } else if (ind) {
      ind.style.opacity = 0;
    }
    $('#yl-picker')?.classList.toggle('has', !!key);
    const idx = modules.findIndex((m) => m.classKey === key);
    $('#yl-cards')?.classList.toggle('focus', idx > -1);
    cards.forEach((c, i) => c.classList.toggle('rec', i === idx));
    nodes.forEach((n, i) => n.classList.toggle('rec', i === idx));
    try { key ? localStorage.setItem('yp-class', key) : localStorage.removeItem('yp-class'); } catch (_) { /* storage blocked */ }
    return idx;
  }

  const CLASS_OPTS = [['6-7', '6–7'], ['8-10', '8–10'], ['11-12', '11–12']];
  const segPick = $('#yl-segPick');
  if (segPick) {
    segPick.insertAdjacentHTML('beforeend', CLASS_OPTS.map(([k, l]) => `<button type="button" data-c="${k}">${l}</button>`).join(''));
    $$('#yl-segPick button').forEach((b) => on(b, 'click', () => {
      const i = pick(b.dataset.c);
      const m = modules[i];
      if (m) {
        toast(`Level ${m.level} · ${m.tier} is a great fit for Class ${m.classLabel}`, '🎯');
        later(() => cards[i]?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }), 250);
      } else {
        toast('No module for that class yet — explore any level you like.', '✨');
      }
    }));
  }
  on($('#yl-pickClear'), 'click', () => pick(null));
  let saved = null;
  try { saved = localStorage.getItem('yp-class'); } catch (_) { /* storage blocked */ }
  if (saved) requestAnimationFrame(() => pick(saved));

  /* ---- drawer ---- */
  function openDrawer(i) {
    const m = modules[i];
    const drawer = $('#yl-drawer');
    if (!m || !drawer) return;
    const coverInner = m.cover
      ? `<img src="${esc(m.cover)}" alt="">`
      : `<div class="cover-ph">MODULE</div>`;
    const avatarInner = m.avatar
      ? `<img src="${esc(m.avatar)}" alt="">`
      : `<div class="av-ph">${esc((m.by || 'Y').trim().charAt(0).toUpperCase() || 'Y')}</div>`;
    const firstUndone = m.chapterTitles.findIndex((c) => !c.done);
    const chapters = m.chapterTitles.map((c, ci) => {
      const isNext = !c.done && ci === firstUndone;
      const st = c.done ? 'Done' : isNext ? 'Up next' : 'Locked';
      return `<div class="ch${isNext ? ' next' : ''}"><span class="n hexv">${ci + 1}</span><div><b>${esc(c.title)}</b><small>Part ${ci + 1} of ${m.chapters}</small></div><span class="st">${st}</span></div>`;
    }).join('');
    const bossRow = m.aiBoss
      ? `<div class="ch"><span class="n hexv" style="background:var(--lime-l);color:var(--lime-d)">${IC.spark}</span><div><b>AI Boss</b><small>Final challenge of this module</small></div><span class="st">Locked</span></div>`
      : '';
    const enterLabel = m.done ? 'Review Stage' : m.chaptersDone > 0 ? 'Continue Stage' : 'Enter Stage';

    drawer.innerHTML = `
      <div class="dcover">${coverInner}<button class="dclose" id="yl-dclose" title="Close" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
      <div class="dbody">
        <span class="lvl-badge" style="position:static;align-self:flex-start"><i>L${m.level}</i>${esc(m.tier)}</span>
        <h2>${esc(m.title)}</h2>
        <div class="who">${avatarInner}<div><small>${esc(m.role)}</small><b>${esc(m.by)}</b></div></div>
        <div class="meta-row">
          ${m.classLabel ? `<span class="m recm">${IC.cap}Recommended for Class ${esc(m.classLabel)}</span>` : ''}
          <span class="m">${IC.clock}${m.minutes} min</span>
          <span class="m">${IC.book}${m.chapters} chapters</span>
          ${m.aiBoss ? `<span class="m boss">${IC.spark}AI boss available</span>` : ''}
        </div>
        <p class="full">${esc(m.desc)}</p>
        <div class="eyebrow" style="color:var(--gold-d)">Chapters</div>
        <div class="chlist">${chapters}${bossRow}</div>
        <button class="btn btn-gold enter" id="yl-dEnter" type="button">${IC.bolt}${enterLabel}${IC.arrow}</button>
      </div>`;
    root.classList.add('drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.scrollTop = 0;
    drawer.querySelector('#yl-dclose')?.addEventListener('click', closeDrawer, { once: true });
    const de = drawer.querySelector('#yl-dEnter');
    if (de) de.addEventListener('click', () => { closeDrawer(); go(m.id ? MODULE_ROUTE(m.id) : PLANS_ROUTE); }, { once: true });
  }
  function closeDrawer() {
    root.classList.remove('drawer-open');
    $('#yl-drawer')?.setAttribute('aria-hidden', 'true');
  }
  $$('[data-open]').forEach((el) => on(el, 'click', () => openDrawer(Number(el.dataset.open))));
  on($('#yl-drawerDim'), 'click', closeDrawer);
  on(document, 'keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  /* ---- help ---- */
  on($('.help'), 'click', () => toast('Stuck? Zunnova and your mentors are one chat away.', '✨'));

  /* ---- final challenge bar ---- */
  const doneCount = modules.filter((m) => m.done).length;
  later(() => { const bar = $('#yl-finalBar'); if (bar) bar.style.width = `${Math.min(doneCount, 1) * 100}%`; }, 400);

  /* ---- reveal on scroll ---- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());

  /* ---- cursor-reactive constellation ---- */
  let rafId = 0;
  const canvas = $('#yl-net');
  if (canvas && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, pts = [];
    const mouse = { x: -999, y: -999 };
    const size = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      const count = Math.min(70, Math.round((W * H) / 22000));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      }));
    };
    size();
    on(window, 'resize', size);
    on(window, 'pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 160) { p.x += (mouse.x - p.x) * 0.004; p.y += (mouse.y - p.y) * 0.004; }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(168,133,42,${(1 - d / 130) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 180) {
          ctx.strokeStyle = `rgba(47,107,72,${(1 - dm / 180) * 0.45})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = dm < 180 ? 'rgba(47,107,72,.85)' : 'rgba(168,133,42,.45)';
        ctx.beginPath(); ctx.arc(a.x, a.y, dm < 180 ? 2.2 : 1.5, 0, 7); ctx.fill();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  /* ---- cleanup ---- */
  return () => {
    cleanups.forEach((fn) => { try { fn(); } catch (_) { /* noop */ } });
    timers.forEach((t) => clearTimeout(t));
    timers.clear();
    clearTimeout(toastTimer);
    if (rafId) cancelAnimationFrame(rafId);
  };
}
