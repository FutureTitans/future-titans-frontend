// Build an Idea — behaviour, ported from the approved Youngpreneurs-BuildIdea-Desktop
// prototype <script> and adapted to the app:
//   • everything is scoped to the mounted root (#yp-build); body-class state toggles
//     (focus / pv-open) move to the root element.
//   • the prototype's localStorage draft + simulated uploads + fake submit are replaced
//     by real callbacks passed in from page.js: onSaveDraft, onUpload, onSubmit, onNav.
//   • field keys are mapped to the IdeaSubmission schema at the backend boundary
//     (toBackend / fromBackend); the internal data model is the prototype's.
//   • the returned cleanup cancels every document/window listener, interval, timeout,
//     rAF and observer so client-side navigation leaves nothing running.

export function initBuild(root, opts = {}) {
  if (!root) return () => {};
  const { initialData = null, onSaveDraft = async () => {}, onSubmit = async () => {}, onUpload = async () => '', onNav = () => {}, onLogout = () => {} } = opts;

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;
  const initials = (n) => n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  // ---- cleanup trackers ----
  const removers = [];
  const on = (t, ev, fn, o) => { if (!t) return; t.addEventListener(ev, fn, o); removers.push(() => t.removeEventListener(ev, fn, o)); };
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const intervals = new Set();

  /* ============ FORM DEFINITION ============ */
  const IC = {
    users: '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-5-6.7"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2M7 6V4h10v2"/>',
    brain: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    clip: '<path d="M21 12.5 12.5 21a5.5 5.5 0 0 1-7.8-7.8L13.3 4.6a3.7 3.7 0 0 1 5.2 5.2L10 18.3a1.8 1.8 0 0 1-2.6-2.6L15.5 7.6"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  };
  const svg = (p, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

  const CATEGORIES = [['edu', 'Education', '📚'], ['health', 'Health & Wellbeing', '🩺'], ['env', 'Environment', '🌱'], ['agri', 'Agriculture & Food', '🌾'], ['fin', 'Finance', '💰'], ['tech', 'Technology & AI', '🤖'], ['social', 'Social Impact', '🤝'], ['other', 'Other', '✨']];

  const SECTIONS = [
    { id: 'team', title: 'Participant Details', icon: 'users', intro: 'Who is building this? Add up to 3 team members.', tip: 'Mix skills: one builder, one storyteller and one organiser make a strong team.',
      fields: [{ id: 'team', type: 'team', label: 'Team members', note: '(max 3)' }] },
    { id: 'overview', title: 'Project Overview', icon: 'target', intro: 'Give your idea a name and a one-breath pitch.', tip: 'A great elevator pitch answers: who has the problem, what you built, and why it matters, in under 30 seconds.',
      fields: [
        { id: 'title', type: 'text', label: 'Project title', req: true, ph: 'Enter your project title' },
        { id: 'category', type: 'cat', label: 'Category', req: true },
        { id: 'pitch', type: 'area', label: 'Elevator pitch', req: true, max: 100, ph: 'Describe your project in a compelling elevator pitch' }] },
    { id: 'problem', title: 'Problem Statement', icon: 'help', intro: 'Show that the problem is real before you solve it.', tip: 'Use one real example, such as a person, place or number. Specific beats general.',
      fields: [
        { id: 'problem', type: 'area', label: 'What problem are you solving?', req: true, max: 150, ph: 'Clearly describe the problem you’re addressing' },
        { id: 'gaps', type: 'area', label: 'Existing solutions & gaps', ph: 'What solutions already exist and what gaps do they have?' }] },
    { id: 'solution', title: 'Solution Overview', icon: 'bulb', intro: 'Your innovation, and any proof that it works.', tip: 'Explain what is new in one sentence first, then the details.',
      fields: [
        { id: 'innovation', type: 'area', label: 'Your innovation', req: true, max: 200, ph: 'Describe your innovative solution' },
        { id: 'prototype', type: 'area', label: 'Prototype / proof of concept', note: '(if applicable)', ph: 'Describe any prototypes or proof of concept you’ve developed' }] },
    { id: 'market', title: 'Market & Impact', icon: 'globe', intro: 'Who benefits, how you reach them, and what changes.', tip: 'Name your first 100 users. Who exactly are they and where do you find them?',
      fields: [
        { id: 'users', type: 'area', label: 'Who are your target users or beneficiaries?', ph: 'Describe the groups of people or organizations that will benefit from your solution' },
        { id: 'reach', type: 'area', label: 'How will you reach them?', ph: 'Channels, strategies, or partnerships you will use to reach your users' },
        { id: 'impact', type: 'area', label: 'What impact do you want to create?', ph: 'Explain the positive change your project will create in people’s lives or society' }] },
    { id: 'business', title: 'Business Model', icon: 'wallet', intro: 'How the project keeps going after the first launch.', tip: 'Even a small fee, sponsor or school partnership counts as a model.',
      fields: [
        { id: 'sustain', type: 'area', label: 'How will this project sustain itself financially?', ph: 'Explain how you will cover costs or generate revenue (if applicable)' },
        { id: 'costs', type: 'pair', label: 'What are your two biggest costs?', ph: ['Biggest cost #1', 'Biggest cost #2'] }] },
    { id: 'titan', title: 'Think Like a Titan', icon: 'brain', intro: 'Reflect on your team and how you want to grow.', tip: 'Be honest. Judges value self-awareness more than perfection.',
      fields: [
        { id: 'skills', type: 'area', label: 'What skills or strengths does your team have?', ph: 'Describe your team’s skills (technical, creative, leadership, etc.)' },
        { id: 'learn', type: 'area', label: 'What do you want to learn or improve through this challenge?', ph: 'Be honest about areas you want to grow in as an innovator or entrepreneur' },
        { id: 'improve', type: 'area', label: 'If selected, how will you improve your idea or pitch?', ph: 'Describe concrete steps you would take to strengthen your project and presentation' }] },
    { id: 'extra', title: 'Additional Info', icon: 'doc', intro: 'The story behind the idea.', tip: 'The moment that sparked your idea is often the best opening line for your pitch.',
      fields: [
        { id: 'inspired', type: 'area', label: 'What inspired this idea?', max: 50, ph: 'A short story or moment that sparked this project' },
        { id: 'previous', type: 'area', label: 'Previous work or supporting information', note: '(optional)', ph: 'Mention any earlier prototypes, experiments, or related work' }] },
    { id: 'files', title: 'File Uploads', icon: 'clip', intro: 'Attach your idea document and, if you like, a video pitch.', tip: 'Keep the PDF to 5 pages: problem, solution, users, model, team.',
      fields: [
        { id: 'pdf', type: 'file', label: 'Idea documentation PDF', req: true, note: '(max 5 pages, 10MB)', accept: 'application/pdf,.pdf', maxMB: 10, kind: 'PDF', icon: 'doc', btn: 'Choose PDF File' },
        { id: 'video', type: 'file', label: 'Video pitch', note: '(optional, max 100MB)', accept: 'video/*', maxMB: 100, kind: 'Video', icon: 'video', btn: 'Choose Video File' }] },
  ];
  const REQUIRED = [
    ['team', 'Team member 1: name & email', (d) => d.team[0] && d.team[0].name.trim() && /\S+@\S+\.\S+/.test(d.team[0].email)],
    ['overview', 'Project title', (d) => d.title.trim()],
    ['overview', 'Category', (d) => d.category],
    ['overview', 'Elevator pitch', (d) => words(d.pitch) > 0 && words(d.pitch) <= 100],
    ['problem', 'Problem statement', (d) => words(d.problem) > 0 && words(d.problem) <= 150],
    ['solution', 'Your innovation', (d) => words(d.innovation) > 0 && words(d.innovation) <= 200],
    ['files', 'Idea documentation PDF', (d) => !!(d.pdf && d.pdf.url)],
  ];
  const STARTERS = {
    pitch: ['___ is a ___ that helps ___ to ___.', 'Unlike ___, our idea ___.'],
    problem: ['Every day, ___ struggle with ___ because ___.', 'In our area, ___ out of ___ people ___.'],
    gaps: ['Today people use ___, but it fails because ___.'],
    innovation: ['We built ___ that ___.', 'What makes it new is ___.'],
    prototype: ['We tested a first version with ___ people and learned ___.'],
    users: ['Our first users are ___ aged ___ who ___.'],
    reach: ['We will reach them through ___ and partner with ___.'],
    impact: ['If we succeed, ___ will be able to ___.'],
    sustain: ['We will cover costs by ___.'],
    skills: ['Our team is strong at ___, ___ and ___.'],
    learn: ['We want to get better at ___.'],
    improve: ['If selected, we will ___ and test it with ___.'],
    inspired: ['It started when ___.'],
  };
  const PITCH_RULES = [
    ['who', 'Who it’s for', 'Name your users', /\b(for|students?|people|kids|children|farmers|families|schools?|users?|women|patients|communit\w*|teachers?|villagers?|youth|elderly|parents)\b/i],
    ['prob', 'The problem', 'Say what’s wrong', /\b(problem|struggle\w*|lack\w*|can.?t|cannot|hard|difficult|waste\w*|unsafe|without|no access|expensive|polluted|shortage|miss\w*)\b/i],
    ['sol', 'Your solution', 'Say what you built', /\b(app|device|kiosk|platform|tool|system|service|machine|kit|website|product|we built|we make|our idea|solution)\b/i],
    ['len', 'Sweet-spot length', '25–100 words', (t) => { const n = words(t); return n >= 25 && n <= 100; }],
  ];
  const PITCH_LV = [['Just started', ''], ['Getting there', 'l2'], ['Good', 'l2'], ['Strong', 'l3'], ['Titan-level', 'l4']];

  /* ============ STATE (from backend draft, not localStorage) ============ */
  const EMPTY = { team: [{ name: '', email: '', role: '' }], title: '', category: '', pitch: '', problem: '', gaps: '', innovation: '', prototype: '', users: '', reach: '', impact: '', sustain: '', costs: ['', ''], skills: '', learn: '', improve: '', inspired: '', previous: '', pdf: null, video: null };

  const fileName = (url) => { try { return decodeURIComponent(String(url).split('?')[0].split('/').pop()) || 'file'; } catch (_) { return 'file'; } };
  function fromBackend(sub) {
    const d = JSON.parse(JSON.stringify(EMPTY));
    if (!sub) return d;
    const team = Array.isArray(sub.teamMembers) && sub.teamMembers.length
      ? sub.teamMembers.map((m) => ({ name: m.name || '', email: m.email || '', role: m.role || '' }))
      : [{ name: '', email: '', role: '' }];
    d.team = team;
    d.title = sub.projectTitle || '';
    const cat = sub.primaryCategory || sub.category || '';
    const match = CATEGORIES.find((c) => c[1] === cat || c[0] === cat);
    d.category = match ? match[0] : cat;
    d.pitch = sub.elevatorPitch || '';
    d.problem = sub.problemStatement || '';
    d.gaps = sub.existingSolutions || '';
    d.innovation = sub.solutionOverview || '';
    d.prototype = sub.prototypeDescription || '';
    d.users = sub.userTypes || '';
    d.reach = sub.reachStrategy || '';
    d.impact = sub.impactDescription || '';
    d.sustain = sub.businessModel || '';
    d.costs = Array.isArray(sub.biggestCosts) ? [sub.biggestCosts[0] || '', sub.biggestCosts[1] || ''] : ['', ''];
    d.skills = sub.teamSkills || '';
    d.learn = sub.wantToLearn || '';
    d.improve = sub.improvementPlan || '';
    d.inspired = sub.inspiration || '';
    d.previous = sub.previousWork || '';
    d.pdf = sub.pdfFile ? { name: fileName(sub.pdfFile), size: 0, done: true, url: sub.pdfFile } : null;
    d.video = sub.videoFile ? { name: fileName(sub.videoFile), size: 0, done: true, url: sub.videoFile } : null;
    return d;
  }
  function toBackend(d) {
    const cat = CATEGORIES.find((c) => c[0] === d.category);
    return {
      teamMembers: d.team.map((m) => ({ name: m.name || '', email: m.email || '', role: m.role || '' })),
      projectTitle: d.title || '',
      // schema field is primaryCategory; store the human label (admin filters on it)
      primaryCategory: cat ? cat[1] : (d.category || ''),
      elevatorPitch: d.pitch || '',
      problemStatement: d.problem || '',
      existingSolutions: d.gaps || '',
      solutionOverview: d.innovation || '',
      prototypeDescription: d.prototype || '',
      userTypes: d.users || '',
      reachStrategy: d.reach || '',
      impactDescription: d.impact || '',
      businessModel: d.sustain || '',
      biggestCosts: [d.costs[0] || '', d.costs[1] || ''],
      teamSkills: d.skills || '',
      wantToLearn: d.learn || '',
      improvementPlan: d.improve || '',
      inspiration: d.inspired || '',
      previousWork: d.previous || '',
      pdfFile: d.pdf && d.pdf.url ? d.pdf.url : '',
      videoFile: d.video && d.video.url ? d.video.url : '',
    };
  }

  let data = fromBackend(initialData);
  let cur = 0, dirty = false, lastSaved = null, saveErr = false;

  /* section completion */
  function fieldFilled(f) {
    const v = data[f.id];
    if (f.type === 'team') return data.team.some((m) => m.name.trim()) ? 1 : 0;
    if (f.type === 'pair') return v.filter((x) => x.trim()).length / 2;
    if (f.type === 'file') return v ? 1 : 0;
    if (f.type === 'area' && f.max && words(v) > f.max) return 0.5;
    return (v && String(v).trim()) ? 1 : 0;
  }
  function secPct(i) { const fs = SECTIONS[i].fields; return fs.reduce((a, f) => a + fieldFilled(f), 0) / fs.length; }

  /* ============ RENDER: nav ============ */
  function renderNav() {
    $('#steps').innerHTML = SECTIONS.map((s, i) => {
      const p = secPct(i), cls = p >= 1 ? 'done' : p > 0 ? 'part' : '';
      const hasReq = REQUIRED.some((r) => r[0] === s.id);
      return `<button class="st ${cls} ${i === cur ? 'on' : ''}" data-go="${i}" style="--p:${Math.round(p * 100)}%" title="${esc(s.title)}"><span class="n hexv">${String(i + 1).padStart(2, '0')}</span><span class="stt">${s.title}</span>${hasReq ? '<span class="req" title="Has required fields">*</span>' : ''}<span class="mk"></span></button>`;
    }).join('') + '<span class="spine" id="spine"></span>';
    $$('[data-go]').forEach((b) => { b.onclick = () => go(+b.dataset.go); });
    requestAnimationFrame(spine);
    $('#dots').innerHTML = SECTIONS.map((_, i) => `<i class="${i === cur ? 'on' : secPct(i) >= 1 ? 'done' : ''}"></i>`).join('');
    const o = $('.st.on'); if (o && window.innerWidth <= 1100) o.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  /* ============ RENDER: current section ============ */
  function fieldHTML(f) {
    const lab = `<label>${f.label}${f.req ? ' <span class="rq">*</span>' : ''}${f.note ? ` <em>${f.note}</em>` : ''}${f.max ? `<span class="lim">MAX ${f.max} WORDS</span>` : ''}</label>`;
    if (f.type === 'text') return `<div class="field" data-f="${f.id}">${lab}<input class="input" data-k="${f.id}" placeholder="${esc(f.ph)}" value="${esc(data[f.id])}" maxlength="90"><div class="errmsg">This is required.</div></div>`;
    if (f.type === 'area') return `<div class="field" data-f="${f.id}">${lab}<textarea class="input" data-k="${f.id}" placeholder="${esc(f.ph)}">${esc(data[f.id])}</textarea><div class="wc" data-wc="${f.id}"></div><div class="errmsg">${f.max ? `Required, ${f.max} words max.` : 'This is required.'}</div>${STARTERS[f.id] ? `<div class="nudge"><span>${svg('<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>', 12)}Need a nudge?</span>${STARTERS[f.id].map((s, j) => `<button type="button" data-nudge="${f.id}" data-j="${j}">${esc(s.replace(/_+/g, '…'))}</button>`).join('')}</div>` : ''}${f.id === 'pitch' ? '<div class="pcheck" id="pcheck"></div>' : ''}</div>`;
    if (f.type === 'cat') return `<div class="field" data-f="category">${lab}<div class="cats">${CATEGORIES.map(([k, l, e]) => `<button type="button" class="cat ${data.category === k ? 'on' : ''}" data-cat="${k}"><span>${e}</span>${l}</button>`).join('')}</div><div class="errmsg">Pick a category.</div></div>`;
    if (f.type === 'pair') return `<div class="field" data-f="${f.id}">${lab}<div class="row2">${f.ph.map((p, j) => `<input class="input" data-pair="${j}" placeholder="${esc(p)}" value="${esc(data.costs[j])}">`).join('')}</div></div>`;
    if (f.type === 'team') return `<div class="field" data-f="team">${lab}<div class="team" id="team"></div><div class="errmsg">Add at least one member’s name and a valid email.</div></div>`;
    if (f.type === 'file') return `<div class="field" data-f="${f.id}">${lab}<div id="fz-${f.id}"></div><div class="errmsg">Please attach your ${f.kind}.</div></div>`;
    return '';
  }
  function renderTeam() {
    const t = $('#team'); if (!t) return;
    t.innerHTML = data.team.map((m, i) => `
      <div class="tm">
        <div class="tm-h"><span class="av hexv">${m.name.trim() ? esc(initials(m.name)) : i + 1}</span><div><b>Team Member ${i + 1}${i === 0 ? ' <span style="color:var(--gold-400)">*</span>' : ''}</b><small>${i === 0 ? 'Team lead' : 'Member'}</small></div>${i > 0 ? `<button class="x" data-rm="${i}" title="Remove" type="button">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 16)}</button>` : ''}</div>
        <div class="tm-f">
          <input class="input" data-tm="${i}" data-p="name" placeholder="Full Name" value="${esc(m.name)}">
          <input class="input" data-tm="${i}" data-p="email" type="email" placeholder="Email" value="${esc(m.email)}">
          <input class="input" data-tm="${i}" data-p="role" placeholder="Role" value="${esc(m.role)}">
        </div>
      </div>`).join('') + `<button class="addm" id="addM" type="button" ${data.team.length >= 3 ? 'disabled' : ''}>${svg('<path d="M12 5v14M5 12h14"/>', 16)}Add Team Member <span style="color:var(--dim);font-weight:600">${data.team.length}/3</span></button>`;
    $$('[data-tm]').forEach((inp) => { inp.oninput = () => { data.team[+inp.dataset.tm][inp.dataset.p] = inp.value; if (inp.dataset.p === 'name') { inp.closest('.tm').querySelector('.av').textContent = inp.value.trim() ? initials(inp.value) : (+inp.dataset.tm + 1); } changed(); }; });
    $$('[data-rm]').forEach((b) => { b.onclick = () => { data.team.splice(+b.dataset.rm, 1); renderTeam(); changed(); }; });
    const addM = $('#addM'); if (addM) addM.onclick = () => { if (data.team.length < 3) { data.team.push({ name: '', email: '', role: '' }); renderTeam(); changed(); const last = $$('[data-tm][data-p="name"]').pop(); if (last) last.focus(); } };
  }
  function renderFile(f) {
    const box = $('#fz-' + f.id); if (!box) return;
    const v = data[f.id];
    if (v) {
      const sizeStr = v.size ? `${(v.size / 1048576).toFixed(1)} MB · ` : '';
      box.innerHTML = `<div class="file"><span class="fi hexv">${f.kind === 'PDF' ? 'PDF' : svg(IC.video, 18)}</span><div class="nm"><b>${esc(v.name)}</b><small>${sizeStr}${v.done ? 'Uploaded' : 'Uploading…'}</small><div class="up"><i style="width:${v.done ? 100 : (v.progress || 0)}%"></i></div></div><button class="x" data-fx="${f.id}" title="Remove" type="button">${svg('<path d="M18 6 6 18M6 6l12 12"/>', 16)}</button></div>`;
      box.querySelector('[data-fx]').onclick = () => { data[f.id] = null; renderFile(f); changed(); };
      return;
    }
    box.innerHTML = `<label class="drop" data-drop="${f.id}"><span class="dic hexv">${svg(IC[f.icon], 26)}</span><b>Drag & drop your ${f.kind} here</b><small>or</small><span class="btn ${f.kind === 'PDF' ? 'btn-dark' : 'btn-gold'}">${f.btn}</span><small>${f.kind === 'PDF' ? 'PDF only · max 10MB · max 5 pages' : 'MP4, MOV, WEBM · max 100MB'}</small><input type="file" accept="${f.accept}"></label>`;
    const dz = box.querySelector('.drop'), inp = dz.querySelector('input');
    const take = (file) => {
      if (!file) return;
      if (f.kind === 'PDF' && !/pdf$/i.test(file.type || file.name)) return toast('Please choose a PDF file', '⚠️');
      if (f.kind === 'Video' && !/^video\//.test(file.type) && !/\.(mp4|mov|webm|m4v)$/i.test(file.name)) return toast('Please choose a video file', '⚠️');
      if (file.size > f.maxMB * 1048576) return toast(`File is over ${f.maxMB}MB`, '⚠️');
      // show uploading state, then upload for real
      data[f.id] = { name: file.name, size: file.size, done: false, progress: 0 };
      renderFile(f);
      Promise.resolve(onUpload(file, { kind: f.kind, onProgress: (p) => { const bar = $('#fz-' + f.id + ' .up i'); if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%'; } }))
        .then((url) => {
          if (!url) throw new Error('no url');
          data[f.id] = { name: file.name, size: file.size, done: true, url };
          renderFile(f); changed(); toast(`${f.kind} attached`, '📎');
        })
        .catch(() => { data[f.id] = null; renderFile(f); toast(`${f.kind} upload failed — try again`, '⚠️'); });
      return undefined;
    };
    inp.onchange = () => take(inp.files[0]);
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
  }
  function updateWC(id) {
    const el = $(`[data-wc="${id}"]`); if (!el) return;
    const f = SECTIONS.flatMap((s) => s.fields).find((x) => x.id === id), n = words(data[id]);
    if (f.max) {
      const r = n / f.max; el.className = 'wc' + (r > 1 ? ' over' : r > 0.85 ? ' warn' : '');
      el.innerHTML = `<span>${n}/${f.max} words</span><span class="cbar"><i style="width:${Math.min(r, 1) * 100}%"></i></span><span class="sp"></span>${r > 1 ? `<span>${n - f.max} over the limit</span>` : ''}`;
    } else el.innerHTML = `<span class="hint">${n} words</span>`;
  }
  function renderSection(dir = 1) {
    const s = SECTIONS[cur], fb = $('#fbody');
    fb.className = 'fbody' + (dir < 0 ? ' back' : ''); void fb.offsetWidth;
    fb.innerHTML = `
      <div class="fhead"><span class="wm">${String(cur + 1).padStart(2, '0')}</span><span class="ic hexv">${svg(IC[s.icon], 26)}</span><div><small>Section ${cur + 1} of ${SECTIONS.length}</small><h2>${s.title}</h2></div>
        <div class="fx"><span class="secmini"><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="rgba(15,42,28,.1)" stroke-width="4"/><circle id="secArc" cx="13" cy="13" r="10" fill="none" stroke="#1f9d57" stroke-width="4" stroke-linecap="round" stroke-dasharray="62.8" stroke-dashoffset="62.8" style="transition:stroke-dashoffset .5s"/></svg><span id="secTxt">0%</span></span>
        <button class="focusbtn" id="focusBtn" type="button" title="Hide everything except the form">${svg('<circle cx="12" cy="12" r="3"/><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>', 14)}<span>${root.classList.contains('focus') ? 'Exit focus' : 'Focus'}</span></button></div></div>
      <p class="fintro">${s.intro}</p>
      ${s.fields.map(fieldHTML).join('')}`;
    s.fields.forEach((f) => { if (f.type === 'area') updateWC(f.id); if (f.type === 'file') renderFile(f); });
    renderTeam();
    const grow = (el) => { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = Math.max(110, el.scrollHeight + 2) + 'px'; } };
    $$('#fbody [data-k]').forEach((el) => {
      grow(el);
      el.oninput = () => { data[el.dataset.k] = el.value; grow(el); updateWC(el.dataset.k); el.closest('.field').classList.remove('err'); if (el.dataset.k === 'pitch') pitchCheck(); changed(); };
    });
    $$('#fbody [data-nudge]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.nudge, ta = $(`[data-k="${id}"]`), add = STARTERS[id][+b.dataset.j];
        ta.value = (ta.value.trim() ? ta.value.replace(/\s*$/, ' ') : '') + add; ta.dispatchEvent(new Event('input'));
        ta.focus(); const p = ta.value.indexOf('___', ta.value.length - add.length); if (p > -1) ta.setSelectionRange(p, p + 3);
        b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 250 });
      };
    });
    $('#focusBtn').onclick = () => toggleFocus();
    pitchCheck(); secMini();
    $$('#fbody [data-pair]').forEach((el) => { el.oninput = () => { data.costs[+el.dataset.pair] = el.value; changed(); }; });
    $$('#fbody [data-cat]').forEach((b) => { b.onclick = () => { data.category = data.category === b.dataset.cat ? '' : b.dataset.cat; $$('#fbody [data-cat]').forEach((x) => x.classList.toggle('on', x.dataset.cat === data.category)); b.closest('.field').classList.remove('err'); changed(); }; });
    $('#prevBtn').disabled = cur === 0;
    const last = cur === SECTIONS.length - 1;
    $('#nextBtn').hidden = last; $('#submitBtn').hidden = !last;
    $('#tipText').textContent = s.tip;
    renderNav();
  }

  /* ============ PREVIEW / PROGRESS ============ */
  let doneSet = null, lastMile = null, lastCat = null;
  function renderSide() {
    const c = CATEGORIES.find((x) => x[0] === data.category);
    $('#pvCat').textContent = c ? c[1] : (data.category || 'No category'); $('#pvIcon').textContent = c ? c[2] : '💡';
    const t = $('#pvTitle'); t.textContent = data.title.trim() || 'Your project title'; t.classList.toggle('ph', !data.title.trim());
    const p = $('#pvPitch'); p.textContent = data.pitch.trim() || 'Your elevator pitch shows up here as you type it.'; p.classList.toggle('ph', !data.pitch.trim());
    const named = data.team.filter((m) => m.name.trim());
    $('#pvTeam').innerHTML = named.map((m) => `<span title="${esc(m.name)}">${esc(initials(m.name))}</span>`).join('') + `<small>${named.length ? named.length + ' member' + (named.length > 1 ? 's' : '') : 'No team yet'}</small>`;
    const okN = REQUIRED.filter((r) => r[2](data)).length;
    $('#ckCount').textContent = `${okN}/${REQUIRED.length}`;
    $('#ckList').innerHTML = REQUIRED.map((r) => `<button class="ck ${r[2](data) ? 'ok' : ''}" data-jump="${r[0]}" type="button"><i></i><span>${r[1]}</span></button>`).join('');
    $$('#ckList [data-jump]').forEach((b) => { b.onclick = () => { go(SECTIONS.findIndex((s) => s.id === b.dataset.jump)); root.classList.remove('pv-open'); }; });
    const all = SECTIONS.reduce((a, _, i) => a + secPct(i), 0) / SECTIONS.length;
    const pct = Math.round((okN / REQUIRED.length) * 70 + all * 30);
    $('#ringPct').textContent = pct + '%'; $('#ringArc').style.strokeDashoffset = 351.9 * (1 - pct / 100);
    $('#progPct').textContent = pct + '%'; $('#progBar').style.width = pct + '%';
    const nDone = SECTIONS.filter((_, i) => secPct(i) >= 1).length;
    $('#hsDone').textContent = `${nDone} / ${SECTIONS.length}`;
    const left = REQUIRED.length - okN; const hr = $('#hsReq'); hr.textContent = left || 'None'; hr.classList.toggle('ok', !left);
    $('#hsWords').textContent = Object.keys(EMPTY).filter((k) => typeof EMPTY[k] === 'string').reduce((a, k) => a + words(data[k]), 0);
    const bw = $('#bulbWrap'); bw.style.setProperty('--lit', (0.08 + pct / 100 * 0.92).toFixed(2));
    $$('#bulb .rays line').forEach((l, i) => l.classList.toggle('on', pct >= (i + 1) * 12.5));
    $$('.mile').forEach((m) => m.classList.toggle('on', pct >= +m.dataset.at));
    $('#mileFill').style.width = `calc((100% - 40px) * ${Math.min(pct, 100) / 100})`;
    const xp = nDone * 100 + okN * 25; const xe = $('#hsXP'); if (+xe.textContent !== xp) countTo(xe, xp);
    const snip = (k, ph) => { const e = $('#' + k[0]); const v = (data[k[1]] || '').trim(); e.textContent = v || ph; e.classList.toggle('ph', !v); };
    snip(['bkProblem', 'problem'], 'Fill in the Problem Statement');
    snip(['bkSolution', 'innovation'], 'Fill in Your Innovation');
    snip(['bkImpact', 'impact'], 'Fill in Market & Impact');
    if (lastCat !== null && data.category !== lastCat) { const ic = $('#pvIcon'); ic.classList.add('pop'); later(() => ic.classList.remove('pop'), 450); }
    lastCat = data.category;
    secMini(); celebrate(pct);
  }
  let navT;
  function changed() { dirty = true; saveErr = false; setSaved(); renderSide(); clearTimeout(navT); navT = later(() => { renderNavKeep(); autosave(); }, 500); }
  function renderNavKeep() {
    $$('.st').forEach((b, i) => { const p = secPct(i); b.classList.toggle('done', p >= 1); b.classList.toggle('part', p > 0 && p < 1); b.style.setProperty('--p', Math.round(p * 100) + '%'); });
    $$('#dots i').forEach((d, i) => { d.className = i === cur ? 'on' : secPct(i) >= 1 ? 'done' : ''; });
    spine();
  }
  function spine() { const sp = $('#spine'), st = $$('.st'); if (!sp || !st.length) return; const first = st[0], now = st[cur]; sp.style.height = (now.offsetTop - first.offsetTop) + 'px'; }
  function secMini() { const p = secPct(cur), a = $('#secArc'); if (!a) return; a.style.strokeDashoffset = 62.8 * (1 - p); $('#secTxt').textContent = Math.round(p * 100) + '% of this section'; $('#nextBtn').classList.toggle('ready', p >= 1); }
  function pitchCheck() {
    const box = $('#pcheck'); if (!box) return;
    const t = data.pitch || ''; const res = PITCH_RULES.map((r) => typeof r[3] === 'function' ? r[3](t) : r[3].test(t));
    const n = res.filter(Boolean).length, lv = PITCH_LV[n];
    box.innerHTML = `<div class="top">${svg('<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-6"/>', 18)}<b>Pitch check</b><span class="lvl ${lv[1]}">${lv[0]}</span></div>
      <div class="pbar">${res.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="pcrit">${PITCH_RULES.map((r, i) => `<div class="pc ${res[i] ? 'ok' : ''}"><i></i><div><b>${r[1]}</b>${res[i] ? 'Nice!' : r[2]}</div></div>`).join('')}</div>`;
  }
  function toggleFocus(onState) {
    const f = onState ?? !root.classList.contains('focus');
    root.classList.toggle('focus', f);
    const b = $('#focusBtn'); if (b) b.lastChild.textContent = f ? 'Exit focus' : 'Focus';
    if (f) { toast('Focus mode: just you and your idea', '🎯'); $('.fpanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function countTo(el, to) {
    const from = +el.textContent.replace(/\D/g, '') || 0; if (from === to) { el.textContent = to; return; }
    const t0 = performance.now(), d = 600;
    (function f(t) { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    el.parentElement.classList.remove('bump'); void el.offsetWidth; el.parentElement.classList.add('bump');
  }
  function celebrate(pct) {
    const now = new Set(SECTIONS.map((_, i) => i).filter((i) => secPct(i) >= 1));
    if (doneSet) {
      now.forEach((i) => { if (!doneSet.has(i)) { const b = $$('.st')[i]; if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); burst(b, 18); } toast(`${SECTIONS[i].title} complete! +100 XP`, '🎉'); } });
    }
    doneSet = now;
    const mile = [25, 50, 75, 100].filter((m) => pct >= m).pop() || 0;
    if (lastMile !== null && mile > lastMile) {
      const names = { 25: 'Spark', 50: 'Shape', 75: 'Polish', 100: 'Launch' };
      later(() => toast(`Milestone unlocked: ${names[mile]}! Your idea is ${mile}% lit`, '💡'), 900);
      const w = $('#bulbWrap'); w.classList.remove('zap'); void w.offsetWidth; w.classList.add('zap'); burst(w, 30);
    }
    lastMile = mile;
  }

  /* ============ SAVE (real draft API) ============ */
  async function save(manual) {
    setSaved();
    try {
      await onSaveDraft(toBackend(data));
      dirty = false; lastSaved = Date.now(); saveErr = false; setSaved();
      if (manual) toast('Draft saved', '💾');
    } catch (_) {
      saveErr = true; setSaved();
      if (manual) toast('Could not save draft — check your connection', '⚠️');
    }
  }
  let asT; function autosave() { clearTimeout(asT); asT = later(() => save(false), 1500); }
  function setSaved() {
    const el = $('#saved'); if (!el) return;
    if (saveErr) { el.className = 'saved dirty'; el.lastChild.textContent = 'Save failed — will retry'; return; }
    if (dirty) { el.className = 'saved dirty'; el.lastChild.textContent = 'Unsaved changes…'; return; }
    el.className = 'saved' + (lastSaved ? ' on' : '');
    el.lastChild.textContent = lastSaved ? 'Saved ' + ago(lastSaved) : 'Not saved yet';
  }
  const ago = (t) => { const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? s + 's ago' : s < 3600 ? Math.round(s / 60) + ' min ago' : new Date(t).toLocaleString(); };
  const savedInt = setInterval(setSaved, 15000); intervals.add(savedInt);

  /* ============ NAVIGATION ============ */
  function go(i) { if (i < 0 || i >= SECTIONS.length || i === cur) return; const d = i > cur ? 1 : -1; cur = i; renderSection(d); if (window.innerWidth <= 1100) $('.fpanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  $('#prevBtn').onclick = () => go(cur - 1);
  $('#nextBtn').onclick = () => { if (secPct(cur) >= 1) burst($('#nextBtn'), 14); go(cur + 1); };
  $('#saveBtn').onclick = () => save(true);
  on(document, 'keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(true); }
    if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    if (e.key === 'Escape') { closeModal(); root.classList.remove('pv-open'); if (root.classList.contains('focus')) toggleFocus(false); }
  });

  /* ============ SUBMIT (real API) ============ */
  function openModal(html) { $('#modal').innerHTML = html; $('#mdim').classList.add('show'); }
  function closeModal() { $('#mdim').classList.remove('show'); }
  $('#mdim').onclick = (e) => { if (e.target.id === 'mdim') closeModal(); };
  $('#submitBtn').onclick = () => {
    const missing = REQUIRED.filter((r) => !r[2](data));
    if (missing.length) {
      openModal(`<h3>Almost there!</h3><p>Finish these ${missing.length} required item${missing.length > 1 ? 's' : ''} to submit your idea. Tap one to jump to it.</p>
        ${missing.map((r) => `<button class="ck" data-mj="${r[0]}" type="button"><i></i><span>${r[1]}</span><span style="margin-left:auto;color:var(--gold-400)">Go →</span></button>`).join('')}
        <div class="acts"><button class="btn btn-glass" id="mClose" type="button">Keep editing</button></div>`);
      $$('[data-mj]').forEach((b) => { b.onclick = () => { closeModal(); const i = SECTIONS.findIndex((s) => s.id === b.dataset.mj); if (i !== cur) go(i); later(() => flagErrors(), 80); }; });
      $('#mClose').onclick = closeModal; return;
    }
    const catLabel = (CATEGORIES.find((c) => c[0] === data.category) || [null, data.category])[1];
    openModal(`<h3>Submit your idea?</h3><p>You can’t edit it after submitting. Here’s what the judges will see:</p>
      <div class="glass" style="padding:18px 20px;border-radius:20px"><span class="eyebrow" style="color:var(--gold-400)">${esc(catLabel)}</span><h3 style="font-size:20px;margin:6px 0">${esc(data.title)}</h3><p style="margin:0;font-size:14px">${esc(data.pitch)}</p></div>
      <div class="acts"><button class="btn btn-glass" id="mClose" type="button">Review again</button><button class="btn btn-gold" id="mGo" type="button">Submit Idea</button></div>`);
    $('#mClose').onclick = closeModal;
    $('#mGo').onclick = async () => {
      const g = $('#mGo'); g.disabled = true; g.textContent = 'Submitting…';
      try {
        await onSubmit(toBackend(data));
        confetti();
        openModal(`<div style="text-align:center"><div class="done-hx hexv">${svg('<path d="M20 6 9 17l-5-5"/>', 44)}</div><h3>Idea submitted!</h3><p>Great work, Titan. You’ll get an update on your dashboard once the judges review “${esc(data.title)}”.</p><div class="acts" style="justify-content:center"><button class="btn btn-gold" id="mDone" type="button">Back to my dashboard</button></div></div>`);
        $('#mDone').onclick = () => { closeModal(); onNav('/student/dashboard'); };
      } catch (_) {
        toast('Submit failed — please try again', '⚠️');
        g.disabled = false; g.textContent = 'Submit Idea';
      }
    };
  };
  function flagErrors() {
    const s = SECTIONS[cur];
    REQUIRED.filter((r) => r[0] === s.id && !r[2](data)).forEach((r) => {
      const id = { ['Team member 1: name & email']: 'team', ['Project title']: 'title', ['Category']: 'category', ['Elevator pitch']: 'pitch', ['Problem statement']: 'problem', ['Your innovation']: 'innovation', ['Idea documentation PDF']: 'pdf' }[r[1]];
      const fe = $(`[data-f="${id}"]`); if (fe) { fe.classList.add('err'); fe.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }

  /* ============ RAIL / PREVIEW / IDEA CARD / BULB ============ */
  $$('a[data-nav]').forEach((a) => on(a, 'click', (e) => { const href = a.getAttribute('href') || ''; if (href.startsWith('/')) { e.preventDefault(); onNav(href); } }));
  $$('[data-logout]').forEach((b) => on(b, 'click', (e) => { e.preventDefault(); onLogout(); }));
  const chat = $('.chat'); if (chat) chat.onclick = () => toast('Need a hand? Zunnova and your mentors are one tap away.', '✨');
  $('#pvBtn').onclick = () => root.classList.add('pv-open');
  $('#pvDim').onclick = () => root.classList.remove('pv-open');

  $('#flipBtn').onclick = () => {
    const c = $('#icard'), back = $('#iBack').hidden;
    c.classList.remove('flipping'); void c.offsetWidth; c.classList.add('flipping');
    later(() => { $('#iFront').hidden = back; $('#iBack').hidden = !back; $('#flipLbl').textContent = back ? 'Front' : 'Flip'; }, 250);
  };
  const icard = $('#icard');
  icard.addEventListener('mousemove', (e) => { if (icard.classList.contains('flipping')) return; const r = icard.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; icard.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
  icard.addEventListener('mouseleave', () => { icard.style.transform = ''; });

  const SPARKS = ['Great ideas solve a problem you have seen with your own eyes.', 'Talk to 5 real users before you polish anything.', 'Small and working beats big and imaginary.', 'Name your idea so a 10-year-old can remember it.', 'Every Titan started with a messy first draft.', 'Ask “why?” five times to find the real problem.'];
  let sparkI = 0;
  $('#bulbWrap').onclick = () => { const w = $('#bulbWrap'); w.classList.remove('zap'); void w.offsetWidth; w.classList.add('zap'); burst(w, 22); toast(SPARKS[sparkI++ % SPARKS.length], '💡'); };

  /* ============ FX ============ */
  let tt; function toast(msg, icn = '✓') { $('#toastMsg').textContent = msg; $('#toastIc').textContent = icn; $('#toast').classList.add('show'); clearTimeout(tt); tt = later(() => $('#toast').classList.remove('show'), 2600); }
  const orb = $('#cursorOrb');
  on(document, 'pointermove', (e) => {
    orb.style.opacity = 0.45; orb.style.left = e.clientX + 'px'; orb.style.top = e.clientY + 'px';
    const g = e.target.closest && e.target.closest('.glass');
    if (g && root.contains(g)) { const r = g.getBoundingClientRect(); g.style.setProperty('--x', (e.clientX - r.left) + 'px'); g.style.setProperty('--y', (e.clientY - r.top) + 'px'); }
  });
  const cv = $('#confetti'), cx = cv.getContext('2d'); let parts = [], raf = 0;
  const sizeCv = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; }; sizeCv(); on(window, 'resize', sizeCv);
  function spawn(x, y, n, spread) { const cols = ['#e7c860', '#d6ff3a', '#4fd387', '#f5e3a1', '#fff']; for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * spread, vy: -Math.random() * spread * 0.9 - 2, g: 0.25, s: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[i % cols.length], life: 90 + Math.random() * 40 }); if (!raf) tick(); }
  function tick() { cx.clearRect(0, 0, cv.width, cv.height); parts = parts.filter((p) => p.life-- > 0); for (const p of parts) { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 30); cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); } raf = parts.length ? requestAnimationFrame(tick) : 0; }
  function burst(el, n) { const r = el.getBoundingClientRect(); spawn(r.left + r.width / 2, r.top, n, 8); }
  function confetti() { spawn(window.innerWidth / 2, window.innerHeight * 0.4, 160, 22); }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });

  /* ============ INIT ============ */
  renderSection(); renderSide(); setSaved();
  $$('.reveal').forEach((el) => io.observe(el));

  /* ============ CLEANUP ============ */
  return () => {
    removers.forEach((fn) => { try { fn(); } catch (_) { /* noop */ } });
    timers.forEach((t) => clearTimeout(t)); timers.clear();
    intervals.forEach((i) => clearInterval(i)); intervals.clear();
    clearTimeout(navT); clearTimeout(asT); clearTimeout(tt);
    if (raf) cancelAnimationFrame(raf);
    try { io.disconnect(); } catch (_) { /* noop */ }
  };
}
