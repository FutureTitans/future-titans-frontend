// My Profile — ported prototype behaviour, wired to the real backend.
//
//   initProfile(root, { initialData, onSave, onUploadPhoto, onNav }) -> cleanup()
//
// All queries are scoped to `root`. Every listener / timeout / rAF / observer is tracked and
// torn down by the returned cleanup, so client-side navigation leaves nothing running.
//
// Deviations from the static prototype (project rule: don't build things that don't exist):
//   - No Interests editor — there's no interests field on the backend.
//   - No "Remove photo" — the update-profile endpoint can't clear a photo.
//   - Save calls the real `onSave` (PUT /auth/profile) instead of localStorage; a chosen photo
//     uploads via `onUploadPhoto` (Vercel Blob) first and the returned URL is persisted.
//   - BASE is the real profile passed in as `initialData`. Journey stages and achievement
//     badges are derived from real state (modules started/completed, idea submitted, IC access).

import { ssiBandName } from '@/lib/ssiBand';

const BADGES = [
  { k: 'story', t: 'Storyteller', d: 'Write a bio of 60+ characters', ic: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>' },
  { k: 'face', t: 'Face of a Titan', d: 'Upload a profile photo', ic: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>' },
  { k: 'pro', t: 'Profile Pro', d: 'Reach 100% profile strength', ic: '<path d="M12 2 15 9l7 .7-5.3 4.7L18 22l-6-3.6L6 22l1.3-7.6L2 9.7 9 9z"/>' },
  { k: 'first', t: 'First Module', d: 'Start your first Learn module', ic: '<path d="M7 4v16l13-8z"/>' },
  { k: 'idea', t: 'Idea Builder', d: 'Submit an idea in Build an Idea', ic: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>' },
  { k: 'club', t: 'Club Member', d: 'Join the Innovation Club', ic: '<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>' },
];
const STAGES = [
  { t: 'Joined', d: 'Welcome aboard, Titan!', ic: '<path d="M20 6 9 17l-5-5"/>' },
  { t: 'First Module', d: 'Start your first Learn module', ic: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 17h16"/>' },
  { t: 'Module Done', d: 'Finish a module', ic: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>' },
  { t: 'Build an Idea', d: 'Submit your first startup idea', ic: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>' },
  { t: 'Innovation Club', d: 'Unlock the Innovation Club', ic: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>' },
  { t: 'Future Titan', d: 'Complete the full journey', ic: '<path d="M2 18h20l-2-11-5 4-3-7-3 7-5-4z"/>' },
];
const LEVELS = [
  { max: 25, n: 'Rookie Titan', next: 'Builder' },
  { max: 50, n: 'Builder', next: 'Innovator' },
  { max: 75, n: 'Innovator', next: 'Trailblazer' },
  { max: 101, n: 'Trailblazer', next: null },
];

export function initProfile(root, opts = {}) {
  const { initialData = {}, onSave, onUploadPhoto, onNav, onLogout } = opts;

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (n) => ((n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()) || '?';

  // ---- teardown bookkeeping -------------------------------------------------
  const removers = [];
  const timers = new Set();
  const rafs = new Set();
  let io = null;
  let dead = false;
  const on = (el, ev, fn, o) => { if (!el) return; el.addEventListener(ev, fn, o); removers.push(() => el.removeEventListener(ev, fn, o)); };
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const frame = (fn) => { const id = requestAnimationFrame((t) => { rafs.delete(id); if (!dead) fn(t); }); rafs.add(id); return id; };

  // ---- state ----------------------------------------------------------------
  const BASE = {
    name: '', studentId: '', email: '', joined: '', paid: false,
    school: '', city: '', country: '', ssi: 0,
    modulesStarted: 0, modulesCompleted: 0,
    bio: '', photo: null, submitted: false, icAccess: false,
    module: { id: null, name: 'Module', lessonsTotal: 0, lessonsDone: 0, href: '/student/modules' },
  };
  let state = Object.assign({}, BASE, initialData);
  state.bio = state.bio || '';
  state.module = Object.assign({}, BASE.module, initialData.module || {});
  const serial = (o) => JSON.stringify({ name: o.name, bio: o.bio, photo: o.photo, school: o.school, city: o.city, country: o.country });
  const cloneDraft = () => ({ name: state.name, bio: state.bio, photo: state.photo, school: state.school, city: state.city, country: state.country, _photoFile: null });
  let draft = cloneDraft();

  // ---- greeting -------------------------------------------------------------
  const hr = new Date().getHours();
  const greet = $('#greet');
  if (greet) greet.textContent = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

  // ---- rail (dashboard rail; links handled by onNav) ------------------------
  $$('[data-nav]').forEach((a) => on(a, 'click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('http')) return;
    e.preventDefault();
    const [path, hash] = href.split('#');
    if (hash && (path === '' || path === location.pathname)) { const t = $('#' + hash); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } }
    if (onNav) onNav(href);
  }));

  $$('[data-logout]').forEach((b) => on(b, 'click', (e) => { e.preventDefault(); if (onLogout) onLogout(); }));

  // ---- hero / identity ------------------------------------------------------
  function renderIdentity(src) {
    const ini = initials(src.name);
    const parts = (src.name || '').trim().split(/\s+/).filter(Boolean);
    $('#heroFirst').textContent = parts[0] || 'Your';
    $('#heroLast').textContent = parts.length > 1 ? parts.slice(1).join(' ') : (parts.length ? '' : 'Name');
    $('#navName').textContent = src.name || 'You';
    const pic = src.photo ? `<img src="${esc(src.photo)}" alt="">` : null;
    $('#avatarIn').innerHTML = pic || `<span class="initials gold-text">${esc(ini)}</span>`;
    $('#navMini').innerHTML = pic || esc(ini);
    $('#dropPv').innerHTML = pic || `<span>${esc(ini)}</span>`;
    const bio = $('#heroBio');
    if ((src.bio || '').trim()) { bio.textContent = src.bio; bio.classList.remove('empty'); }
    else { bio.textContent = 'Add a short bio so your Innovation Club teammates know who you are →'; bio.classList.add('empty'); }
    $('#heroLoc').textContent = [src.city, src.country].filter(Boolean).join(', ') || '—';
    $('#pSchool').textContent = src.school || '—';
    $('#pCity').textContent = src.city || '—';
    $('#pCountry').textContent = src.country || '—';
    renderStrength(src);
  }
  function renderStatic() {
    $('#sid').textContent = state.studentId || '—';
    $('#email').textContent = state.email || '—';
    $('#joined').textContent = state.joined || '—';
    $('#heroLoc').textContent = [state.city, state.country].filter(Boolean).join(', ') || '—';
    const paidTxt = $('#paidTxt'); const chip = $('#paidChip');
    paidTxt.textContent = state.paid ? 'Paid' : 'Free';
    chip.classList.toggle('paid', !!state.paid);
  }
  function renderLevel() {
    const lvlIdx = LEVELS.findIndex((l) => state.ssi < l.max);
    const idx = lvlIdx === -1 ? LEVELS.length - 1 : lvlIdx;
    const lv = LEVELS[idx];
    $('#lvlNum').textContent = idx + 1;
    $('#lvlName').textContent = `Level ${idx + 1} · ${lv.n}`;
    $('#lvlNext').innerHTML = lv.next ? `Keep going to reach <b>Level ${idx + 2} · ${lv.next}</b>` : 'You’ve reached the top level. Keep building!';
    $('#lvlSsi').textContent = ssiBandName(state.ssi);
    later(() => { $('#lvlBar').style.width = state.ssi + '%'; }, 500);
  }

  // ---- journey --------------------------------------------------------------
  function stageIndex() {
    const flags = [true, state.modulesStarted > 0, state.modulesCompleted > 0, !!state.submitted, !!state.icAccess];
    const i = flags.findIndex((f) => !f);
    return i === -1 ? 5 : i;
  }
  function renderJourney() {
    const cur = stageIndex(), track = $('#track');
    track.querySelectorAll('.stop').forEach((e) => e.remove());
    STAGES.forEach((s, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'stop' + (i < cur ? ' done' : i === cur ? ' now' : '');
      const status = i < cur ? 'Completed ✓' : i === cur ? 'You are here' : 'Locked';
      el.innerHTML = `<div class="dot hexv"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">${s.ic}</svg></div><b>${s.t}</b><small>${status}</small><div class="stop-tip">${s.d}</div>`;
      track.appendChild(el);
    });
    $('#journeyNote').textContent = `Stage ${Math.min(cur + 1, STAGES.length)} of ${STAGES.length} · next up: ${STAGES[cur + 1] ? STAGES[cur + 1].t : 'you made it!'}`;
    later(() => { $('#trackFill').style.width = `calc((100% - 100%/6) * ${cur / (STAGES.length - 1)})`; }, 400);
  }

  // ---- stats ----------------------------------------------------------------
  function renderStats() {
    const ach = unlockedBadges().length;
    const m = state.module, remain = Math.max(0, (m.lessonsTotal || 0) - (m.lessonsDone || 0));
    const items = [
      { n: state.modulesStarted, l: 'Modules Started', h: 'Keep the streak going →', ic: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>', go: '#progress', p: 100 },
      { n: state.modulesCompleted, l: 'Modules Completed', h: remain ? `${remain} lessons to your next finish →` : 'Nice work, keep it up →', ic: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', go: '#progress', p: m.lessonsTotal ? (m.lessonsDone / m.lessonsTotal) * 100 : 0 },
      { n: ach, l: 'Achievements', h: 'See what you can unlock →', ic: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>', go: '#badges', p: (ach / BADGES.length) * 100 },
      { text: ssiBandName(state.ssi), l: 'Founder Path', h: 'How your Founder Path grows →', ic: '<path d="M12 2 15 9l7 .7-5.3 4.7L18 22l-6-3.6L6 22l1.3-7.6L2 9.7 9 9z"/>', go: '.ssi', p: state.ssi, gold: true },
    ];
    $('#stats').innerHTML = items.map((s, i) => `
      <div class="glass stat reveal ${s.gold ? 'gold' : ''}" data-go="${s.go}" style="transition-delay:${i * 70}ms,${i * 70}ms,0s">
        <div class="top"><div class="num"${s.text ? ' style="font-size:22px;line-height:1.15"' : ` data-to="${s.n}"`}>${s.text || '0'}</div><div class="ic hex"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${s.ic}</svg></div></div>
        <div class="lbl">${s.l}</div>
        <div class="hint">${s.h}</div>
        <div class="bar" data-w="${s.p}"></div>
      </div>`).join('');
    $$('.stat').forEach((el) => {
      on(el, 'click', () => { const t = root.querySelector(el.dataset.go); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(t); } });
      on(el, 'mousemove', (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
      });
      on(el, 'mouseleave', () => { el.style.transform = ''; });
    });
    observe();
  }
  function countUp(el) {
    const to = +el.dataset.to; if (!to) { el.textContent = '0'; return; }
    let s = null; const step = (t) => { s = s || t; const p = Math.min((t - s) / 900, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) frame(step); }; frame(step);
  }

  // ---- module progress ------------------------------------------------------
  function renderModule() {
    const m = state.module, d = m.lessonsDone || 0, T = m.lessonsTotal || 0, pct = T ? Math.round(d / T * 100) : 0;
    $('#modName').textContent = m.name || 'Module';
    $('#modPct').textContent = pct + '%';
    $('#modSub').textContent = `${d} of ${T} lessons complete`;
    $('#segs').innerHTML = Array.from({ length: T }, (_, i) => {
      const cls = i < d ? 'done' : i === d ? 'next' : '';
      const tip = i < d ? `Lesson ${i + 1} · done` : i === d ? `Lesson ${i + 1} · up next` : `Lesson ${i + 1} · locked`;
      return `<div class="seg ${cls}"><span class="seg-tip">${tip}</span></div>`;
    }).join('');
    $('#nextN').textContent = Math.min(d + 1, Math.max(T, 1));
    $('#nextName').textContent = T && d < T ? `Lesson ${d + 1}` : T ? 'Module complete 🎉' : 'Start learning';
    const resume = $('#resumeBtn');
    if (resume && m.href) resume.setAttribute('href', m.href);
  }

  // ---- strength + badges ----------------------------------------------------
  function checksFor(src) {
    return [
      { t: 'Add your name', ok: !!(src.name || '').trim(), go: ['about', '#fName'] },
      { t: 'Upload a profile photo', ok: !!src.photo, go: ['photo', '#drop'] },
      { t: 'Write a bio (60+ characters)', ok: (src.bio || '').trim().length >= 60, go: ['about', '#fBio'] },
      { t: 'Confirm school & location', ok: !!(src.school && src.city && src.country), go: ['place', '#fSchool'] },
      { t: 'Start a module', ok: state.modulesStarted > 0, go: [null, '#progress'] },
    ];
  }
  function renderStrength(src) {
    const cs = checksFor(src), done = cs.filter((c) => c.ok).length, pct = Math.round(done / cs.length * 100);
    $('#strPct').textContent = pct + '%';
    $('#strArc').style.strokeDashoffset = 238.8 * (1 - pct / 100);
    $('#ringArc').style.strokeDashoffset = 678.6 * (1 - pct / 100);
    $('#avatarPct').innerHTML = `Profile <b>${pct}%</b>`;
    $('#strMsg').textContent = pct === 100 ? 'Your profile is complete. Looking sharp, Titan!' : pct >= 66 ? 'Almost there, just a couple more.' : "A few quick wins and you're all set.";
    $('#checks').innerHTML = cs.map((c) => `<button type="button" class="check ${c.ok ? 'ok' : ''}" data-tab="${c.go[0] || ''}" data-go="${c.go[1]}"><span class="bx"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path d="M20 6 9 17l-5-5"/></svg></span><span>${c.t}</span><span class="go">Do it →</span></button>`).join('');
    $$('.check').forEach((b) => on(b, 'click', () => {
      if (b.dataset.tab) setTab(b.dataset.tab);
      const t = $(b.dataset.go); if (!t) return;
      t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      later(() => { if (t.focus) t.focus({ preventScroll: true }); flash(t.closest('.field') || t); }, 450);
    }));
  }
  function unlockedBadges(src = state) {
    const cs = checksFor(src);
    return BADGES.filter((b) =>
      (b.k === 'story' && (src.bio || '').trim().length >= 60) ||
      (b.k === 'face' && !!src.photo) ||
      (b.k === 'pro' && cs.every((c) => c.ok)) ||
      (b.k === 'first' && state.modulesStarted > 0) ||
      (b.k === 'idea' && !!state.submitted) ||
      (b.k === 'club' && !!state.icAccess)
    ).map((b) => b.k);
  }
  function renderBadges() {
    const on2 = unlockedBadges();
    $('#achCount').textContent = `${on2.length} / ${BADGES.length}`;
    $('#badges').innerHTML = BADGES.map((b) => `<button type="button" class="bdg ${on2.includes(b.k) ? 'on' : ''}"><div class="bh hexv"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${b.ic}</svg><span class="lock"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9fb3a6" stroke-width="3"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span></div><b>${b.t}</b><span class="tip">${on2.includes(b.k) ? 'Unlocked! ' : '🔒 '}${b.d}</span></button>`).join('');
  }
  function renderSSI() {
    $('#ssiNum').textContent = ssiBandName(state.ssi);
    later(() => { $('#gArc').style.strokeDashoffset = 329.9 * (1 - state.ssi / 100); }, 400);
  }

  // ---- form -----------------------------------------------------------------
  function fillForm() {
    $('#fName').value = draft.name || '';
    $('#fBio').value = draft.bio || '';
    $('#fSchool').value = draft.school || '';
    $('#fCity').value = draft.city || '';
    $('#fCountry').value = draft.country || '';
    updateBioCount();
  }
  function markDirty() {
    $('#dirty').classList.toggle('show', serial(draft) !== serial(state));
    renderIdentity(draft);
  }
  function updateBioCount() {
    const n = (draft.bio || '').length; $('#bioCount').textContent = n;
    const bar = $('#bioBar'); bar.style.width = (n / 500 * 100) + '%';
    bar.style.background = n >= 450 ? '#e0734a' : n >= 60 ? 'var(--ok)' : 'var(--gold-500)';
  }
  [['#fName', 'name'], ['#fSchool', 'school'], ['#fCity', 'city'], ['#fCountry', 'country'], ['#fBio', 'bio']].forEach(([sel, key]) => {
    on($(sel), 'input', (e) => { draft[key] = e.target.value; if (key === 'bio') updateBioCount(); markDirty(); });
  });
  $$('.prompt').forEach((p) => on(p, 'click', () => {
    const ta = $('#fBio'), txt = p.textContent.replace('+ ', '').replace('…', ' ');
    ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + txt; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    draft.bio = ta.value; updateBioCount(); markDirty();
  }));
  function setTab(name) {
    $$('.tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    $$('.panel').forEach((p) => p.classList.toggle('on', p.dataset.panel === name));
  }
  $$('.tab').forEach((t) => on(t, 'click', () => setTab(t.dataset.tab)));

  // ---- photo (preview now, upload on save) ----------------------------------
  function readPhoto(file) {
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type)) return toast('Use a JPG, PNG or WebP image', '!');
    if (file.size > 5 * 1024 * 1024) return toast('That image is over 5MB', '!');
    draft._photoFile = file;
    const r = new FileReader();
    r.onload = () => { if (dead) return; draft.photo = r.result; markDirty(); toast('Looking good! Hit Save to keep it', '📷'); };
    r.readAsDataURL(file);
  }
  on($('#drop'), 'click', () => $('#fFile').click());
  on($('#avatarWrap'), 'click', () => $('#fFile').click());
  on($('#fFile'), 'change', (e) => readPhoto(e.target.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => on($('#drop'), ev, (e) => { e.preventDefault(); $('#drop').classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => on($('#drop'), ev, (e) => { e.preventDefault(); $('#drop').classList.remove('over'); }));
  on($('#drop'), 'drop', (e) => readPhoto(e.dataTransfer.files[0]));
  on($('#heroBio'), 'click', () => { if ($('#heroBio').classList.contains('empty')) { setTab('about'); $('#edit').scrollIntoView({ behavior: 'smooth' }); later(() => $('#fBio').focus({ preventScroll: true }), 500); } });

  // ---- save (real) ----------------------------------------------------------
  let saving = false;
  on($('#saveBtn'), 'click', async () => {
    if (saving) return;
    if (!(draft.name || '').trim()) { setTab('about'); $('#fName').focus(); return toast('Your name can’t be empty', '!'); }
    const btn = $('#saveBtn');
    saving = true; btn.disabled = true; btn.classList.add('is-saving');
    try {
      const before = unlockedBadges(state);
      let photoUrl = state.photo;
      if (draft._photoFile && onUploadPhoto) {
        toast('Uploading photo…', '📷');
        photoUrl = await onUploadPhoto(draft._photoFile);
      }
      const payload = { name: draft.name.trim(), bio: draft.bio || '', school: draft.school || '', city: draft.city || '', country: draft.country || '' };
      if (photoUrl) payload.profilePicture = photoUrl;
      if (onSave) await onSave(payload);
      if (dead) return;
      draft.photo = photoUrl || draft.photo; draft._photoFile = null;
      state = Object.assign({}, state, { name: draft.name, bio: draft.bio, school: draft.school, city: draft.city, country: draft.country, photo: draft.photo });
      const fresh = unlockedBadges(state).filter((k) => !before.includes(k));
      markDirty(); renderBadges(); renderStats(); renderIdentity(state); renderLevel();
      if (fresh.length) { const b = BADGES.find((x) => x.k === fresh[fresh.length - 1]); toast(`Achievement unlocked: ${b.t}!`, '🏆'); confetti(); }
      else toast('Profile saved', '✓');
    } catch (e) {
      toast('Could not save — please try again', '!');
    } finally {
      saving = false; if (!dead) { btn.disabled = false; btn.classList.remove('is-saving'); }
    }
  });

  // ---- misc actions ---------------------------------------------------------
  function copy(txt, msg) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(msg, '⧉')).catch(() => toast(txt, '⧉')); }
  on($('#copyId'), 'click', () => copy(state.studentId || '', 'Student ID copied'));
  on($('#shareBtn'), 'click', () => { if (onNav) onNav('/student/portfolio'); });
  on($('#meBtn'), 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---- fx -------------------------------------------------------------------
  let tt; function toast(msg, ic = '✓') { $('#toastMsg').textContent = msg; $('#toastIc').textContent = ic; $('#toast').classList.add('show'); clearTimeout(tt); tt = later(() => $('#toast').classList.remove('show'), 2600); }
  function flash(el) { if (!el || !el.animate) return; el.animate([{ boxShadow: '0 0 0 0 rgba(231,200,96,0)' }, { boxShadow: '0 0 0 6px rgba(231,200,96,.45)' }, { boxShadow: '0 0 0 0 rgba(231,200,96,0)' }], { duration: 1100 }); }

  const orb = $('#cursorOrb');
  on(root, 'pointermove', (e) => {
    if (orb) { orb.style.opacity = 0.5; orb.style.left = e.clientX + 'px'; orb.style.top = e.clientY + 'px'; }
    const g = e.target.closest && e.target.closest('.glass');
    if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--x', (e.clientX - r.left) + 'px'); g.style.setProperty('--y', (e.clientY - r.top) + 'px'); }
  });
  on(root, 'pointerleave', () => { if (orb) orb.style.opacity = 0; });

  function observe() {
    io = io || new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.num[data-to]').forEach(countUp);
      e.target.querySelectorAll('.bar[data-w]').forEach((b) => { b.style.width = b.dataset.w + '%'; });
      io.unobserve(e.target);
    }), { threshold: 0.12 });
    $$('.reveal:not(.in)').forEach((el) => io.observe(el));
  }

  function confetti() {
    const c = $('#confetti'); if (!c) return; const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#d1ad45', '#e7c860', '#d6ff3a', '#4fd387', '#ffffff'];
    const ps = Array.from({ length: 170 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 4, s: Math.random() * 8 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[Math.random() * cols.length | 0] }));
    let f = 0;
    (function loop() {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => { p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x.lineTo(Math.cos(a) * p.s / 2, Math.sin(a) * p.s / 2); } x.fill(); x.restore(); });
      if (++f < 170) frame(loop); else x.clearRect(0, 0, c.width, c.height);
    })();
  }

  // ---- init -----------------------------------------------------------------
  renderStatic();
  fillForm();
  renderIdentity(state);
  renderLevel();
  renderJourney();
  renderStats();
  renderModule();
  renderBadges();
  renderSSI();
  observe();

  // ---- cleanup --------------------------------------------------------------
  return function cleanup() {
    dead = true;
    removers.forEach((r) => { try { r(); } catch (e) {} });
    removers.length = 0;
    timers.forEach((id) => clearTimeout(id)); timers.clear();
    rafs.forEach((id) => cancelAnimationFrame(id)); rafs.clear();
    if (io) { try { io.disconnect(); } catch (e) {} io = null; }
  };
}
