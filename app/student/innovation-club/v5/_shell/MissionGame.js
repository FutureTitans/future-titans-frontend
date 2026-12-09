'use client';

// Interactive mission games (Techverse). Server grades via /play — these just
// collect the student's answer and render feedback. Engines: sequence, choice, categorize.
import { useState, useEffect, useRef } from 'react';
import { studentIC } from '@/lib/api';
import { T as BASE_T } from './IC5Shell';
import { TVKitStyles, TVSvg, TVText, TVBox, TVLine, TVMetrics, TVRange, TVSelect, TVButton, TVActions, TVTwo } from './TVKit';

// Game-surface palette, retuned to the Techverse 6.4 prototype's blue-forward "lab" look
// (tv-* design system): blue-tinted panels, teal/blue accents, gold kept as a highlight.
// Overriding here flows through every game component without touching the rest of the shell.
const T = {
  ...BASE_T,
  card: '#0a151e', // .tv-lab
  panel: '#142735', // .tv-metric / .tv-feedback (raised card)
  panel2: '#112633', // .tv-option / .tv-input
  line: '#253b48',
  line2: '#2e4a59', // .tv-metric border
  ink: '#edf6fc',
  text: '#e2eef5',
  muted: '#bdd3df', // .tv-feedback text
  muted2: '#8fb3c4',
  green: '#55d7ab', // --tv-green
  blue: '#71caff', // --tv-blue
  gold: '#e8c27b', // --tv-gold
};

function SequenceGame({ cfg, onAnswer }) {
  const [order, setOrder] = useState(cfg.items.map((i) => i.id));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next);
    onAnswer(next);
  };
  const label = (id) => cfg.items.find((i) => i.id === id)?.text;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {order.map((id, i) => (
        <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '10px 12px' }}>
          <span style={{ font: "700 13px 'JetBrains Mono', monospace", color: T.gold, width: 22 }}>{i + 1}</span>
          <span style={{ flex: 1, fontSize: 14, color: T.ink }}>{label(id)}</span>
          <button onClick={() => move(i, -1)} disabled={i === 0} style={arrowBtn}>↑</button>
          <button onClick={() => move(i, 1)} disabled={i === order.length - 1} style={arrowBtn}>↓</button>
        </div>
      ))}
    </div>
  );
}

function ChoiceGame({ cfg, onAnswer }) {
  const [sel, setSel] = useState(cfg.multi ? [] : null);
  const pick = (i) => {
    if (cfg.multi) {
      const next = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
      setSel(next); onAnswer(next);
    } else { setSel(i); onAnswer(i); }
  };
  const on = (i) => cfg.multi ? sel.includes(i) : sel === i;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {cfg.multi && <p style={{ color: T.muted2, fontSize: 12, margin: 0 }}>Select all that apply.</p>}
      {cfg.options.map((opt, i) => (
        <button key={i} onClick={() => pick(i)} style={{
          textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          background: on(i) ? 'rgba(242,199,121,.14)' : T.panel, border: `1px solid ${on(i) ? T.gold : T.line2}`,
          borderRadius: 12, padding: '12px 14px', color: T.ink, font: "400 14px 'Instrument Sans'",
        }}>
          <span style={{ width: 20, height: 20, borderRadius: cfg.multi ? 6 : 999, border: `2px solid ${on(i) ? T.gold : T.line2}`, background: on(i) ? T.gold : 'transparent', flex: 'none' }} />
          {opt}
        </button>
      ))}
    </div>
  );
}

function CategorizeGame({ cfg, onAnswer }) {
  const [placed, setPlaced] = useState({}); // itemId -> bucket
  const assign = (itemId, bucket) => {
    const next = { ...placed, [itemId]: bucket };
    setPlaced(next); onAnswer(next);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {cfg.items.map((it) => (
        <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ flex: '1 1 120px', fontSize: 14, color: T.ink }}>{it.text}</span>
          {cfg.buckets.map((b) => (
            <button key={b} onClick={() => assign(it.id, b)} style={{
              padding: '7px 13px', borderRadius: 999, cursor: 'pointer',
              background: placed[it.id] === b ? 'rgba(242,199,121,.16)' : T.panel,
              border: `1px solid ${placed[it.id] === b ? T.gold : T.line2}`,
              color: placed[it.id] === b ? T.gold : T.muted, font: "600 12.5px 'Space Grotesk'",
            }}>{b}</button>
          ))}
        </div>
      ))}
    </div>
  );
}

// Multi-question quiz: each card has its own options + optional evidence panel.
// One choice per card; the whole set must be correct to complete (retries allowed).
function QuizGame({ cfg, onAnswer }) {
  const [picks, setPicks] = useState({}); // itemId -> option index
  const choose = (itemId, idx) => {
    const next = { ...picks, [itemId]: idx };
    setPicks(next);
    // Only hand a submittable answer up once every card has a pick.
    const complete = cfg.items.every((it) => next[it.id] != null);
    onAnswer(complete ? next : null);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {cfg.items.map((it, qi) => (
        <div key={it.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 14, padding: '14px 15px' }}>
          <p style={{ color: T.ink, fontSize: 14.5, lineHeight: 1.5, margin: 0, fontWeight: 600 }}>
            <span style={{ color: T.gold, fontFamily: "'JetBrains Mono', monospace", marginRight: 8 }}>{qi + 1}.</span>{it.text}
          </p>
          {it.evidence && (
            <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.5, margin: '8px 0 0', paddingLeft: 10, borderLeft: `2px solid ${T.line2}` }}>
              <b style={{ color: T.muted2 }}>Evidence:</b> {it.evidence}
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {it.options.map((opt, oi) => {
              const on = picks[it.id] === oi;
              return (
                <button key={oi} onClick={() => choose(it.id, oi)} style={{
                  textAlign: 'left', cursor: 'pointer', padding: '9px 13px', borderRadius: 10,
                  background: on ? 'rgba(242,199,121,.14)' : T.panel2, border: `1px solid ${on ? T.gold : T.line2}`,
                  color: on ? T.gold : T.ink, font: "500 13.5px 'Instrument Sans'",
                }}>{opt}</button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// Shared chrome for the reflex arcades: canvas + win/score readout.
function ArcadeShell({ title, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {title && <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', margin: 0 }}>{title}</p>}
      {children}
    </div>
  );
}

// Gravity Breaker (wk2) — exact replica of the prototype's TV_ENG[2] arcade lab:
// metric row + grid SVG with START/LANDING-ZONE platforms, dashed predicted-trajectory arc,
// two-column Movement speed / Jump power / Gravity sliders. Grading stays server-side
// (reports {won, score:3} once all three levels are cleared in real play).
function GravityGame({ onAnswer }) {
  const PARAMS = [{ gap: 150, width: 140 }, { gap: 185, width: 110 }, { gap: 212, width: 100 }];
  const [speed, setSpeed] = useState(5);
  const [jump, setJump] = useState(9);
  const [gravity, setGravity] = useState(7);
  const [level, setLevel] = useState(0);
  const [anim, setAnim] = useState(null); // 0..1 while a jump plays
  const [msg, setMsg] = useState(null);
  const raf = useRef(null);
  const p = PARAMS[level];
  const range = 2 * speed * jump / gravity * 10;
  const peak = jump * jump / (2 * gravity) * 3;
  const land = 70 + range;
  const pass = land >= 70 + p.gap && land <= 70 + p.gap + p.width;
  const path = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return `${i ? 'L' : 'M'} ${70 + range * t} ${178 - 4 * peak * t * (1 - t)}`; }).join(' ');
  const px = anim != null ? 70 + range * anim - 8 : 62;
  const py = anim != null ? 178 - 4 * peak * anim * (1 - anim) - 20 : 158;

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const doJump = () => {
    if (anim != null) return;
    setMsg(null);
    let t = 0;
    const step = () => {
      t += 0.025;
      if (t >= 1) {
        setAnim(1); raf.current = null;
        if (range >= p.gap && range <= p.gap + p.width) {
          const next = level + 1;
          if (next >= 3) { setMsg({ ok: true, t: 'Landing successful — every level cleared.' }); onAnswer({ won: true, score: 3 }); }
          else { setMsg({ ok: true, t: 'Landing successful — level cleared. Next challenge unlocked.' }); setTimeout(() => { setLevel(next); setAnim(null); }, 900); }
        } else {
          setMsg({ ok: false, t: range < p.gap ? 'The jump fell short. Increase speed or jump power, or reduce gravity.' : 'The landing overshot. Reduce the jump reach.' });
          setTimeout(() => setAnim(null), 900);
        }
        return;
      }
      setAnim(t); raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const practice = () => { setGravity(Math.round(1920 / (p.gap + p.width / 2))); setSpeed(8); setJump(12); setMsg({ ok: true, t: 'Practice settings loaded. Run a jump and inspect the landing.' }); };

  return (
    <div>
      <TVMetrics items={[['Level', `${level + 1}/3`], ['Jump reach', `${Math.round(range)} units`], ['Landing', pass ? 'In target' : 'Adjust settings']]} />
      <TVSvg w={480} h={240} label="Gravity Breaker">
        <rect x="0" y="180" width="90" height="40" fill="#2a5c5e" />
        <rect x={70 + p.gap} y="180" width={p.width} height="40" fill="#287d68" />
        <rect x={70 + p.gap} y="176" width={p.width} height="5" fill="#76dfb8" />
        <path d={path} stroke="#ebce87" fill="none" strokeWidth="2" strokeDasharray="4 5" />
        <rect x={px} y={py} width="16" height="20" rx="3" fill="#edc37a" />
        <TVText x={70 + p.gap + p.width / 2} y={165} color="#a5ead5">LANDING ZONE</TVText>
        <TVText x={32} y={232}>START</TVText>
        <TVText x={70 + p.gap / 2} y={205}>{`GAP ${p.gap}`}</TVText>
      </TVSvg>
      <TVTwo>
        <div>
          <TVRange label="Movement speed" value={speed} min={2} max={12} onChange={setSpeed} />
          <TVRange label="Jump power" value={jump} min={5} max={15} onChange={setJump} />
        </div>
        <div>
          <TVRange label="Gravity" value={gravity} min={4} max={12} onChange={setGravity} />
          <p className="tv-muted" style={{ marginTop: 8 }}>Adjust one variable, then launch. Dashed line shows predicted trajectory. No time pressure.</p>
        </div>
      </TVTwo>
      <TVActions>
        <TVButton primary onClick={doJump} disabled={anim != null && anim < 1}>Jump / test landing</TVButton>
        <TVButton onClick={practice}>Practice settings</TVButton>
      </TVActions>
      {msg && <p style={{ marginTop: 10, fontSize: 12.5, fontWeight: 600, color: msg.ok ? '#78e1b7' : '#ff9a9a' }}>{msg.t}</p>}
    </div>
  );
}

// Pong 2.0 (wk7): tune ball speed, then rally. Mouse moves the left paddle. 5 returns to win.
function PongGame({ cfg, onAnswer }) {
  const target = cfg.target || 5;
  const W = 340, H = 180, pad = 46, pw = 8;
  const canvasRef = useRef(null);
  const st = useRef(null);
  const raf = useRef(null);
  const speedRef = useRef(50);
  const wonRef = useRef(false);
  const [returns, setReturns] = useState(0);
  const [ballSpeed, setBallSpeed] = useState(50);
  const [msg, setMsg] = useState('Move the green paddle with your mouse. Rally 5 returns.');
  useEffect(() => {
    st.current = { bx: W / 2, by: H / 2, vx: -1, vy: 0.55, py: H / 2, ay: H / 2, returns: 0 };
    const loop = () => {
      const s = st.current; const spd = 1 + speedRef.current * 0.045;
      s.bx += s.vx * spd; s.by += s.vy * spd;
      if (s.by < 6) { s.by = 6; s.vy *= -1; } if (s.by > H - 6) { s.by = H - 6; s.vy *= -1; }
      if (s.ay < s.by) s.ay = Math.min(s.ay + 2.6, s.by); else s.ay = Math.max(s.ay - 2.6, s.by);
      s.ay = Math.max(pad / 2, Math.min(H - pad / 2, s.ay));
      if (s.bx < 16 && s.vx < 0) {
        if (Math.abs(s.by - s.py) < pad / 2) { s.vx *= -1; s.bx = 16; s.returns += 1; setReturns(s.returns); if (s.returns >= target && !wonRef.current) { wonRef.current = true; setMsg('Great rally — five returns!'); onAnswer({ won: true, score: s.returns }); } }
        else { s.bx = W / 2; s.by = H / 2; s.vx = -1; s.vy = (Math.random() - 0.5) * 1.1; setMsg('Missed! Line the paddle up and keep rallying.'); }
      }
      if (s.bx > W - 16 && s.vx > 0) { if (Math.abs(s.by - s.ay) < pad / 2) { s.vx *= -1; s.bx = W - 16; } else { s.bx = W / 2; s.by = H / 2; s.vx = 1; s.vy = (Math.random() - 0.5) * 1.1; } }
      const ctx = canvasRef.current && canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#0C202A'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#6bd68f'; ctx.fillRect(8, s.py - pad / 2, pw, pad);
        ctx.fillStyle = '#78aaff'; ctx.fillRect(W - 8 - pw, s.ay - pad / 2, pw, pad);
        ctx.fillStyle = '#f2c779'; ctx.beginPath(); ctx.arc(s.bx, s.by, 5, 0, 7); ctx.fill();
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, []); // eslint-disable-line
  const onMove = (e) => { const r = canvasRef.current.getBoundingClientRect(); const y = (e.clientY - r.top) * (H / r.height); if (st.current) st.current.py = Math.max(pad / 2, Math.min(H - pad / 2, y)); };
  return (
    <ArcadeShell title={`Returns ${returns} of ${target}`}>
      <canvas ref={canvasRef} width={W} height={H} onMouseMove={onMove} style={{ width: '100%', maxWidth: W, borderRadius: 12, border: `1px solid ${T.line2}`, background: '#0C202A', cursor: 'none', touchAction: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 70, fontSize: 12.5, color: T.muted }}>Ball speed</span>
        <input type="range" min={20} max={90} value={ballSpeed} onChange={(e) => { const v = Number(e.target.value); setBallSpeed(v); speedRef.current = v; }} style={{ flex: 1, accentColor: T.gold }} />
      </div>
      <span style={{ fontSize: 12.5, color: T.muted }}>{msg}</span>
    </ArcadeShell>
  );
}

// Infinite Runner (wk16): jump the obstacles, survive to the target distance. Speed caps.
function RunnerGame({ cfg, onAnswer }) {
  const target = cfg.target || 500;
  const W = 360, H = 160, ground = 120, charX = 42;
  const canvasRef = useRef(null);
  const st = useRef(null);
  const raf = useRef(null);
  const wonRef = useRef(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | playing | over | won
  const jump = () => { const s = st.current; if (s && s.alive && s.y >= ground) s.vy = -7.6; };
  const start = () => {
    wonRef.current = false;
    st.current = { y: ground, vy: 0, obstacles: [], score: 0, spawn: 40, speed: 3, alive: true };
    setStatus('playing'); setScore(0);
    const loop = () => {
      const s = st.current; if (!s || !s.alive) return;
      s.vy += 0.42; s.y += s.vy; if (s.y > ground) { s.y = ground; s.vy = 0; }
      s.score += 1;
      if (s.score % 150 === 0) s.speed = Math.min(6.2, s.speed + 0.5);
      s.spawn -= 1; if (s.spawn <= 0) { s.obstacles.push({ x: W + 10, w: 12 + Math.random() * 10, h: 16 + Math.random() * 14 }); s.spawn = Math.round(68 - (s.speed - 3) * 7); }
      s.obstacles.forEach((o) => { o.x -= s.speed; }); s.obstacles = s.obstacles.filter((o) => o.x > -30);
      for (const o of s.obstacles) { if (o.x < charX + 11 && o.x + o.w > charX - 11 && s.y > ground - o.h) { s.alive = false; setStatus('over'); setScore(s.score); return; } }
      if (s.score >= target && !wonRef.current) { wonRef.current = true; s.alive = false; setStatus('won'); setScore(s.score); onAnswer({ won: true, score: s.score }); return; }
      if (s.score % 6 === 0) setScore(s.score);
      const ctx = canvasRef.current && canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#0C202A'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#1b3326'; ctx.fillRect(0, ground + 12, W, H - ground);
        ctx.fillStyle = '#6bd68f'; ctx.fillRect(charX - 11, s.y - 22, 22, 22);
        ctx.fillStyle = '#ff8a8a'; s.obstacles.forEach((o) => ctx.fillRect(o.x, ground - o.h + 12, o.w, o.h));
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);
  return (
    <ArcadeShell title={`Distance ${score} of ${target}`}>
      <canvas ref={canvasRef} width={W} height={H} onClick={() => (status === 'playing' ? jump() : start())} style={{ width: '100%', maxWidth: W, borderRadius: 12, border: `1px solid ${T.line2}`, background: '#0C202A', cursor: 'pointer' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => (status === 'playing' ? jump() : start())} style={{ padding: '9px 18px', borderRadius: 9, cursor: 'pointer', background: '#163648', border: '1px solid #35617a', color: '#dff4ff', font: "700 13px 'Space Grotesk'" }}>
          {status === 'playing' ? 'Jump' : status === 'idle' ? 'Start' : 'Restart'}
        </button>
        <span style={{ fontSize: 12.5, color: status === 'won' ? T.green : status === 'over' ? '#ff8a8a' : T.muted }}>
          {status === 'won' ? 'You reached the target — run complete!' : status === 'over' ? 'Hit an obstacle — click to run again.' : status === 'idle' ? 'Click the canvas or Start, then click / tap to jump.' : 'Tap to jump — speed rises at milestones.'}
        </span>
      </div>
    </ArcadeShell>
  );
}

// Reflex arcade dispatcher (wk2/7/16): a real playable canvas game, client-scored.
function ArcadeGame({ cfg, onAnswer }) {
  if (cfg.game === 'pong') return <PongGame cfg={cfg} onAnswer={onAnswer} />;
  if (cfg.game === 'runner') return <RunnerGame cfg={cfg} onAnswer={onAnswer} />;
  return <GravityGame cfg={cfg} onAnswer={onAnswer} />;
}

// Recommendation ranking: tune weights (sum 100); live top-5 feed vs goals.
function RankingGame({ cfg, onAnswer }) {
  const [w, setW] = useState({ relevance: 100, recency: 0, diversity: 0 });
  useEffect(() => { onAnswer(w); }, [w]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = {};
  cfg.items.forEach((it) => { counts[it.topic] = (counts[it.topic] || 0) + 1; });
  const sum = w.relevance + w.recency + w.diversity;
  const score = (it) => w.relevance * (it.relevance / 100) + w.recency * (it.recent ? 1 : 0) + w.diversity * (1 / counts[it.topic]);
  const top = [...cfg.items].sort((x, y) => score(y) - score(x) || y.relevance - x.relevance || (x.id < y.id ? -1 : 1)).slice(0, 5);
  const topics = new Set(top.map((it) => it.topic)).size;
  const avgRel = Math.round(top.reduce((s, it) => s + it.relevance, 0) / top.length);
  const recent = top.filter((it) => it.recent).length;
  const g = cfg.goals || { minTopics: 3, minAvgRel: 60, minRecent: 1 };
  const chip = (ok, label) => <span style={{ fontSize: 12, color: ok ? T.green : '#ff8a8a' }}>{ok ? '✓' : '○'} {label}</span>;
  const wrow = (label, key) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 78, fontSize: 12.5, color: T.muted }}>{label}</span>
      <input type="range" min={0} max={100} step={5} value={w[key]} onChange={(e) => setW((s) => ({ ...s, [key]: Number(e.target.value) }))} style={{ flex: 1, accentColor: T.gold }} />
      <span style={{ width: 34, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: T.ink }}>{w[key]}</span>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        {wrow('Relevance', 'relevance')}
        {wrow('Recency', 'recency')}
        {wrow('Diversity', 'diversity')}
        <div style={{ font: "700 12px 'JetBrains Mono'", color: sum === 100 ? T.green : '#ff8a8a' }}>weights sum {sum} / 100</div>
      </div>
      <div>
        <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', margin: '0 0 8px' }}>Top 5 feed</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {top.map((it, i) => (
            <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 9, padding: '7px 11px' }}>
              <span style={{ fontSize: 13, color: T.ink }}><span style={{ color: T.gold, fontFamily: "'JetBrains Mono',monospace", marginRight: 6 }}>{i + 1}</span>{it.title}</span>
              <span style={{ font: "600 11.5px 'JetBrains Mono'", color: T.muted2 }}>{it.topic} · rel {it.relevance}{it.recent ? ' · new' : ''}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 10 }}>
          {chip(topics >= g.minTopics, `${topics} topics`)}
          {chip(avgRel >= g.minAvgRel, `avg relevance ${avgRel}`)}
          {chip(recent >= g.minRecent, `${recent} recent`)}
        </div>
      </div>
    </div>
  );
}

// Automation factory: set a size threshold to route parcels; jam + restart toggles.
function FactoryGame({ cfg, onAnswer }) {
  const maxSize = Math.max(...cfg.parcels.map((p) => p.size));
  const [state, setState] = useState({ threshold: Math.ceil(maxSize / 2), jamPriority: false, safeRestart: false });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const pill = (active, label, onClick) => (
    <button onClick={onClick} style={{
      padding: '7px 12px', borderRadius: 8, cursor: 'pointer', font: "600 12.5px 'Space Grotesk'",
      background: active ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${active ? T.gold : T.line2}`, color: active ? T.gold : T.muted,
    }}>{active ? `✓ ${label}` : label}</button>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 12.5, color: T.muted, whiteSpace: 'nowrap' }}>size ≤ threshold → Lane A, else Lane B</span>
        <input type="range" min={1} max={maxSize} step={1} value={state.threshold} onChange={(e) => setState((s) => ({ ...s, threshold: Number(e.target.value) }))} style={{ flex: 1, accentColor: T.gold }} />
        <span style={{ width: 40, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: T.ink }}>{state.threshold}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {cfg.parcels.map((p) => {
          const lane = p.size <= state.threshold ? 'A' : 'B';
          return (
            <span key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 9px', borderRadius: 8, background: T.panel2, border: `1px solid ${T.line2}`, font: "600 12px 'JetBrains Mono'", color: T.muted }}>
              {p.id}·{p.size}kg <span style={{ color: lane === 'A' ? T.green : T.blue }}>→ {lane}</span>
            </span>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {pill(state.jamPriority, 'jam stops belt first', () => setState((s) => ({ ...s, jamPriority: !s.jamPriority })))}
        {pill(state.safeRestart, 'resume only after clear & reset', () => setState((s) => ({ ...s, safeRestart: !s.safeRestart })))}
      </div>
    </div>
  );
}

// App Foundry: a working task app; it reports the operations it performed.
function AppGame({ cfg, onAnswer }) {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');
  const [stats, setStats] = useState({ created: 0, completed: 0, deleted: 0 });
  useEffect(() => { onAnswer({ ...stats, progressOk: true }); }, [stats]); // eslint-disable-line react-hooks/exhaustive-deps
  const add = () => {
    if (!input.trim()) return;
    setTasks((t) => [...t, { id: Date.now() + Math.random(), text: input.trim(), done: false }]);
    setStats((s) => ({ ...s, created: s.created + 1 }));
    setInput('');
  };
  const toggle = (id) => {
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
    const task = tasks.find((x) => x.id === id);
    if (task && !task.done) setStats((s) => ({ ...s, completed: s.completed + 1 }));
  };
  const del = (id) => { setTasks((t) => t.filter((x) => x.id !== id)); setStats((s) => ({ ...s, deleted: s.deleted + 1 })); };
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const progress = total ? Math.round((done / total) * 100) : 0; // empty handled: 0, no NaN
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={input} placeholder="New task…" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} style={{ flex: 1, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8, padding: '8px 10px', font: "500 14px 'Instrument Sans'" }} />
        <button onClick={add} style={{ padding: '8px 14px', borderRadius: 8, cursor: 'pointer', background: '#163648', border: '1px solid #35617a', color: '#dff4ff', font: "600 13px 'Space Grotesk'" }}>Add</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1, height: 7, borderRadius: 5, background: T.panel2, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: T.green }} />
        </div>
        <span style={{ font: "700 12px 'JetBrains Mono'", color: T.muted }}>{progress}%</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {tasks.length === 0 && <p style={{ color: T.muted2, fontSize: 13, margin: 0 }}>No tasks yet — add one above.</p>}
        {tasks.map((t) => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 9, padding: '8px 11px' }}>
            <button onClick={() => toggle(t.id)} style={{ width: 18, height: 18, borderRadius: 4, cursor: 'pointer', background: t.done ? T.green : T.panel2, border: `1px solid ${t.done ? T.green : T.line2}`, color: '#06220f', fontSize: 12 }}>{t.done ? '✓' : ''}</button>
            <span style={{ flex: 1, fontSize: 14, color: T.ink, textDecoration: t.done ? 'line-through' : 'none', opacity: t.done ? 0.6 : 1 }}>{t.text}</span>
            <button onClick={() => del(t.id)} style={{ ...arrowBtn, color: '#ff8a8a' }}>✕</button>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, font: "600 11.5px 'JetBrains Mono'", color: T.muted2 }}>created {stats.created} · completed {stats.completed} · deleted {stats.deleted}</p>
    </div>
  );
}

// Robot League scripted drill: assign roles + enable rules; live drill outcome.
function RobotGame({ cfg, onAnswer }) {
  const [state, setState] = useState({ role1: '', role2: '', passRule: false, boundaryRule: false });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const roleSep = state.role1 && state.role2 && state.role1 !== state.role2;
  const goal = roleSep && state.passRule && state.boundaryRule;
  const roleBtn = (robot, role) => {
    const key = robot === 1 ? 'role1' : 'role2';
    const on = state[key] === role;
    return (
      <button onClick={() => setState((s) => ({ ...s, [key]: role }))} style={{
        padding: '6px 12px', borderRadius: 8, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
        background: on ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
      }}>{role}</button>
    );
  };
  const pill = (active, label, onClick) => (
    <button onClick={onClick} style={{
      padding: '7px 12px', borderRadius: 8, cursor: 'pointer', font: "600 12.5px 'Space Grotesk'",
      background: active ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${active ? T.gold : T.line2}`, color: active ? T.gold : T.muted,
    }}>{active ? `✓ ${label}` : label}</button>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <div><p style={{ color: T.muted2, fontSize: 12, margin: '0 0 6px' }}>Robot 1 role</p><div style={{ display: 'flex', gap: 6 }}>{roleBtn(1, 'Attacker')}{roleBtn(1, 'Support')}</div></div>
        <div><p style={{ color: T.muted2, fontSize: 12, margin: '0 0 6px' }}>Robot 2 role</p><div style={{ display: 'flex', gap: 6 }}>{roleBtn(2, 'Attacker')}{roleBtn(2, 'Support')}</div></div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {pill(state.passRule, 'pass to open teammate', () => setState((s) => ({ ...s, passRule: !s.passRule })))}
        {pill(state.boundaryRule, 'stay in bounds', () => setState((s) => ({ ...s, boundaryRule: !s.boundaryRule })))}
      </div>
      <div style={{ background: T.panel, border: `1px solid ${goal ? T.green : T.line2}`, borderRadius: 10, padding: '11px 13px', fontSize: 13, color: goal ? T.green : T.muted }}>
        {goal ? 'Drill: the attacker advances, passes to the open support robot, who scores. Goal!'
          : !roleSep ? 'Both robots would chase the ball — give them different roles.'
          : !state.passRule ? 'No pass rule: the attacker holds the ball and the drill stalls.'
          : 'Add boundary logic so the robots stay in the arena during the drill.'}
      </div>
    </div>
  );
}

// Optimisation sim: tune controls to cut a computed objective by a target % within limits.
function OptimizeGame({ cfg, onAnswer }) {
  const [state, setState] = useState(() => Object.fromEntries(cfg.scenarios.map((sc) => [sc.id, Object.fromEntries(sc.controls.map((c) => [c.key, c.baseline]))])));
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const objOf = (sc, vals) => (sc.model === 'sumRatio'
    ? sc.controls.reduce((s, c) => s + c.demand / (Number(vals[c.key]) || c.min), 0)
    : sc.controls.reduce((s, c) => s + (c.weight || 1) * Number(vals[c.key] || 0), 0));
  const patch = (sid, key, v) => setState((prev) => ({ ...prev, [sid]: { ...prev[sid], [key]: v } }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.scenarios.map((sc) => {
        const vals = state[sc.id];
        const base = {}; sc.controls.forEach((c) => { base[c.key] = c.baseline; });
        const baseObj = objOf(sc, base);
        const obj = objOf(sc, vals);
        const reduction = (1 - obj / baseObj) * 100;
        const target = sc.reductionPct * 100;
        const hit = reduction >= target - 1e-9;
        const sum = sc.controls.reduce((s, c) => s + Number(vals[c.key] || 0), 0);
        const sumOk = sc.sumMax == null || sum <= sc.sumMax;
        return (
          <div key={sc.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{sc.label}</span>
              <span style={{ font: "700 12.5px 'JetBrains Mono'", color: hit && sumOk ? T.green : '#ff8a8a' }}>
                {cfg.objectiveLabel || 'objective'} {obj.toFixed(1)} · −{reduction.toFixed(0)}% / −{target.toFixed(0)}% {hit ? '✓' : ''}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sc.controls.map((c) => {
                const v = Number(vals[c.key]);
                return (
                  <div key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 120, fontSize: 12.5, color: T.muted }}>{c.label}{c.demand != null ? <span style={{ color: T.muted2 }}> · demand {c.demand}</span> : null}</span>
                    <input type="range" min={c.min} max={c.max} step={1} value={v} onChange={(e) => patch(sc.id, c.key, Number(e.target.value))} style={{ flex: 1, accentColor: T.gold }} />
                    <span style={{ width: 58, textAlign: 'right', font: "700 12.5px 'JetBrains Mono'", color: T.ink }}>{v}<span style={{ color: T.muted2, fontSize: 10 }}> /{c.max}</span></span>
                  </div>
                );
              })}
            </div>
            {sc.sumMax != null && (
              <div style={{ marginTop: 9, font: "600 12px 'JetBrains Mono'", color: sumOk ? T.muted : '#ff8a8a' }}>total {sum} / {sc.sumMax} {sumOk ? '' : '✗ over limit'}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Startup strategy: allocate credits across areas; live computed indices vs targets.
function StrategyGame({ cfg, onAnswer }) {
  const fields = cfg.fields || ['D', 'T', 'S', 'M', 'C'];
  const [state, setState] = useState(() => Object.fromEntries(cfg.rounds.map((r) => [r.id, Object.fromEntries(fields.map((f) => [f, 0]))])));
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (rid, f, v) => setState((prev) => ({ ...prev, [rid]: { ...prev[rid], [f]: v } }));
  const indices = (a, mod) => ({
    quality: Math.min(100, Math.round(1.6 * a.D + 2 * a.T)) + (mod.quality || 0),
    trust: Math.min(100, Math.round(2.5 * a.S + 2 * a.C)) + (mod.trust || 0),
    growth: Math.min(100, Math.round(2.5 * a.M + 0.7 * a.D)) + (mod.growth || 0),
  });
  const bar = (label, val, target) => (
    <div style={{ flex: '1 1 110px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 3 }}>
        <span style={{ color: T.muted }}>{label}</span>
        <span style={{ font: "700 11.5px 'JetBrains Mono'", color: val >= target ? T.green : '#ff8a8a' }}>{val}/{target}</span>
      </div>
      <div style={{ height: 6, borderRadius: 4, background: T.panel2, overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(100, val)}%`, height: '100%', background: val >= target ? T.green : '#ff8a8a' }} />
      </div>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.rounds.map((r) => {
        const a = state[r.id];
        const sum = fields.reduce((s, f) => s + Number(a[f] || 0), 0);
        const idx = indices({ D: +a.D, T: +a.T, S: +a.S, M: +a.M, C: +a.C }, r.modifiers || {});
        return (
          <div key={r.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{r.label}</span>
              <span style={{ font: "700 12.5px 'JetBrains Mono'", color: sum > cfg.budget ? '#ff8a8a' : T.green }}>{sum} / {cfg.budget} credits</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {fields.map((f) => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, color: T.muted, width: 16 }}>{f}</span>
                  <input type="number" min={0} value={a[f]} onChange={(e) => patch(r.id, f, e.target.value)} style={{ width: 54, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8, padding: '6px 7px', font: "600 13px 'JetBrains Mono'" }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {bar('Quality', idx.quality, cfg.targets.quality)}
              {bar('Trust', idx.trust, cfg.targets.trust)}
              {bar('Growth', idx.growth, cfg.targets.growth)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Escape-room designer: paint a room; live key/door/exit reachability (two-phase BFS).
function EscapeGame({ cfg, onAnswer }) {
  const { cols, rows } = cfg;
  const [grid, setGrid] = useState(() => Array(cols * rows).fill('Floor'));
  const [paint, setPaint] = useState('Wall');
  const baseWalk = new Set(['Floor', 'Start', 'Exit', 'Key', 'Checkpoint', 'Collectible']);
  const bfs = (g, doorsOpen) => {
    const starts = g.reduce((a, t, i) => (t === 'Start' ? (a.push(i), a) : a), []);
    const reach = new Set();
    if (starts.length !== 1) return reach;
    const walk = (t) => baseWalk.has(t) || (doorsOpen && t === 'Door');
    const q = [starts[0]]; reach.add(starts[0]);
    while (q.length) {
      const cur = q.shift(); const r = Math.floor(cur / cols); const c = cur % cols;
      for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        const ni = nr * cols + nc;
        if (reach.has(ni) || !walk(g[ni])) continue;
        reach.add(ni); q.push(ni);
      }
    }
    return reach;
  };
  const paintCell = (i) => {
    const next = [...grid];
    next[i] = next[i] === paint ? 'Floor' : paint;
    setGrid(next);
    const ok = next.filter((t) => t === 'Start').length === 1 && next.filter((t) => t === 'Exit').length === 1;
    onAnswer(ok ? { grid: next } : null);
  };
  const count = (n) => grid.filter((t) => t === n).length;
  const closed = bfs(grid, false);
  const open = bfs(grid, true);
  const exitIdx = grid.indexOf('Exit');
  const chk = (ok, label) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: ok ? T.green : T.muted2 }}>
      <span style={{ color: ok ? T.green : '#ff7878' }}>{ok ? '✓' : '○'}</span>{label}
    </span>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
        {cfg.palette.map((name) => {
          const m = TILE_META[name] || { t: T.muted };
          const on = paint === name;
          return (
            <button key={name} onClick={() => setPaint(name)} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
              font: "600 12px 'Space Grotesk'", background: on ? 'rgba(242,199,121,.14)' : T.panel2,
              border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
            }}>
              <span style={{ width: 14, height: 14, borderRadius: 3, background: m.c === 'transparent' ? T.panel : m.c, border: `1px solid ${T.line2}`, color: m.t, fontSize: 10, textAlign: 'center', lineHeight: '13px' }}>{m.g}</span>
              {name}
            </button>
          );
        })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 3, maxWidth: cols * 42 }}>
        {grid.map((t, i) => {
          const m = TILE_META[t] || { g: '', c: 'transparent', t: T.muted };
          const onPath = closed.has(i) && baseWalk.has(t);
          return (
            <button key={i} onClick={() => paintCell(i)} title={t} style={{
              aspectRatio: '1', borderRadius: 5, cursor: 'pointer', font: "700 14px 'JetBrains Mono'",
              color: m.t, background: m.c === 'transparent' ? (onPath ? 'rgba(107,214,143,.08)' : T.panel) : m.c,
              border: `1px solid ${onPath ? 'rgba(107,214,143,.4)' : T.line2}`,
            }}>{m.g}</button>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: '10px 12px', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10 }}>
        {chk(count('Start') === 1 && count('Exit') === 1 && count('Key') >= 1 && count('Door') >= 1, 'valid map')}
        {chk(grid.some((t, i) => t === 'Key' && closed.has(i)), 'key reachable')}
        {chk(count('Exit') === 1 && !closed.has(exitIdx), 'exit locked until key')}
        {chk(count('Exit') === 1 && open.has(exitIdx), 'exit reachable after key')}
      </div>
    </div>
  );
}

// Labelling: assign a category to each example; need at least the threshold correct.
function LabelGame({ cfg, onAnswer }) {
  const [placed, setPlaced] = useState({});
  const assign = (id, cat) => {
    const next = { ...placed, [id]: cat };
    setPlaced(next);
    onAnswer(cfg.items.every((it) => next[it.id]) ? next : null);
  };
  const done = cfg.items.filter((it) => placed[it.id]).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <p style={{ margin: 0, font: "600 12.5px 'JetBrains Mono'", color: T.muted2 }}>
        labelled {done}/{cfg.items.length}{cfg.threshold ? ` · need ≥ ${cfg.threshold} correct` : ''}
      </p>
      {cfg.items.map((it) => (
        <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, padding: '8px 11px' }}>
          <span style={{ flex: '1 1 160px', fontSize: 13.5, color: T.ink }}>{it.text}</span>
          {cfg.categories.map((c) => (
            <button key={c} onClick={() => assign(it.id, c)} style={{
              padding: '6px 11px', borderRadius: 999, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
              background: placed[it.id] === c ? 'rgba(242,199,121,.16)' : T.panel2,
              border: `1px solid ${placed[it.id] === c ? T.gold : T.line2}`, color: placed[it.id] === c ? T.gold : T.muted,
            }}>{c}</button>
          ))}
        </div>
      ))}
    </div>
  );
}

// ML dataset balance: add training examples to the weak group; live per-group accuracy.
function MLBalanceGame({ cfg, onAnswer }) {
  const [adds, setAdds] = useState(() => Object.fromEntries(cfg.groups.map((g) => [g.key, 0])));
  useEffect(() => { onAnswer(adds); }, [adds]); // eslint-disable-line react-hooks/exhaustive-deps
  const correctOf = (g) => Math.max(0, Math.min(g.testSize, Math.round(g.baselineCorrect + (adds[g.key] || 0) * (g.correctPerAdd || 0))));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {cfg.groups.map((g) => {
        const correct = correctOf(g);
        const pct = Math.round((correct / g.testSize) * 100);
        return (
          <div key={g.key} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{g.label}</span>
              <span style={{ font: "700 13px 'JetBrains Mono'", color: pct >= 70 ? T.green : pct >= 40 ? T.gold : '#ff8a8a' }}>{correct}/{g.testSize} correct · {pct}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 5, background: T.panel2, border: `1px solid ${T.line2}`, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{ width: `${pct}%`, height: '100%', background: pct >= 70 ? T.green : pct >= 40 ? T.gold : '#ff8a8a' }} />
            </div>
            {g.maxAdd > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12.5, color: T.muted, whiteSpace: 'nowrap' }}>add examples</span>
                <input type="range" min={0} max={g.maxAdd} step={1} value={adds[g.key]} onChange={(e) => setAdds((s) => ({ ...s, [g.key]: Number(e.target.value) }))} style={{ flex: 1, accentColor: T.gold }} />
                <span style={{ width: 86, textAlign: 'right', font: "700 12.5px 'JetBrains Mono'", color: T.ink }}>+{adds[g.key]} / {g.maxAdd}</span>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>{g.baselineTrainLabel || 'training set fixed'}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Generative design: parameter-driven art with a live SVG render.
function GenerativeGame({ cfg, onAnswer }) {
  const palette = cfg.palette || ['#f2c779', '#6bd68f', '#78aaff', '#ff8a8a'];
  const [state, setState] = useState({ sides: 3, copies: 1, color: cfg.defaultColor || palette[0], scale: cfg.defaultScale || 60 });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const { sides, copies, color, scale } = state;
  const cx = 110;
  const cy = 110;
  const polyPoints = () => {
    const pts = [];
    for (let i = 0; i < sides; i += 1) {
      const ang = (i / sides) * 2 * Math.PI - Math.PI / 2;
      pts.push(`${(cx + scale * Math.cos(ang)).toFixed(1)},${(cy + scale * Math.sin(ang)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const pts = sides >= 3 ? polyPoints() : '';
  const slider = (label, key, min, max, unit) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 60, fontSize: 12.5, color: T.muted }}>{label}</span>
      <input type="range" min={min} max={max} step={1} value={state[key]} onChange={(e) => setState((s) => ({ ...s, [key]: Number(e.target.value) }))} style={{ flex: 1, accentColor: T.gold }} />
      <span style={{ width: 44, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: T.ink }}>{state[key]}{unit}</span>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      <svg width="220" height="220" style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, flexShrink: 0 }}>
        {sides >= 3 && Array.from({ length: Math.max(1, copies) }, (_, i) => (
          <polygon key={i} points={pts} fill="none" stroke={color} strokeWidth="1.5" opacity={0.35 + 0.65 * (1 - i / Math.max(1, copies))}
            transform={`rotate(${(i * 360) / Math.max(1, copies)} ${cx} ${cy})`} />
        ))}
      </svg>
      <div style={{ flex: '1 1 230px', display: 'flex', flexDirection: 'column', gap: 11 }}>
        {slider('Sides', 'sides', 1, 12, '')}
        {slider('Copies', 'copies', 1, 12, '')}
        {slider('Scale', 'scale', 20, 95, '')}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 60, fontSize: 12.5, color: T.muted }}>Colour</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {palette.map((c) => (
              <button key={c} onClick={() => setState((s) => ({ ...s, color: c }))} style={{
                width: 24, height: 24, borderRadius: 6, cursor: 'pointer', background: c,
                border: `2px solid ${color === c ? T.ink : 'transparent'}`,
              }} />
            ))}
          </div>
        </div>
        <p style={{ margin: '2px 0 0', fontSize: 12, color: sides >= 3 ? T.muted2 : '#ff8a8a' }}>
          {sides >= 3 ? `Closed ${sides}-gon, ${copies} rotated ${copies > 1 ? 'copies' : 'copy'}.` : 'A polygon needs at least 3 sides to close.'}
        </p>
      </div>
    </div>
  );
}

// Packet routing: build each packet's path by clicking connected nodes; live move counter.
function RouteGame({ cfg, onAnswer }) {
  const adj = {};
  (cfg.links || []).forEach((l) => {
    (adj[l.a] = adj[l.a] || []).push(l.b);
    (adj[l.b] = adj[l.b] || []).push(l.a);
  });
  const [paths, setPaths] = useState(() => Object.fromEntries(cfg.packets.map((p) => [p.id, [cfg.origin]])));
  useEffect(() => { onAnswer(paths); }, [paths]); // eslint-disable-line react-hooks/exhaustive-deps
  const extend = (pid, node) => setPaths((prev) => ({ ...prev, [pid]: [...prev[pid], node] }));
  const reset = (pid) => setPaths((prev) => ({ ...prev, [pid]: [cfg.origin] }));
  const moves = cfg.packets.reduce((s, p) => s + (paths[p.id].length - 1), 0);
  const over = moves > cfg.moveBudget;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ font: "600 12.5px 'JetBrains Mono'", color: over ? '#ff8a8a' : T.muted }}>
        total moves <b style={{ color: over ? '#ff8a8a' : T.green }}>{moves}</b> / {cfg.moveBudget} budget
      </div>
      {cfg.packets.map((p) => {
        const path = paths[p.id];
        const last = path[path.length - 1];
        const delivered = last === p.target;
        const next = [...new Set(adj[last] || [])];
        return (
          <div key={p.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>Packet → {p.target}</span>
              <span style={{ font: "600 12px 'JetBrains Mono'", color: delivered ? T.green : T.muted2 }}>{delivered ? 'delivered ✓' : `${path.length - 1} hops`}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5, marginBottom: 9 }}>
              {path.map((n, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ padding: '4px 9px', borderRadius: 7, background: T.panel2, border: `1px solid ${i === path.length - 1 && delivered ? T.green : T.line2}`, color: T.ink, font: "700 12.5px 'JetBrains Mono'" }}>{n}</span>
                  {i < path.length - 1 && <span style={{ color: T.muted2 }}>→</span>}
                </span>
              ))}
            </div>
            {!delivered && (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: T.muted2 }}>go to:</span>
                {next.map((n) => (
                  <button key={n} onClick={() => extend(p.id, n)} style={{
                    padding: '5px 11px', borderRadius: 8, cursor: 'pointer', font: "600 12.5px 'JetBrains Mono'",
                    background: T.panel2, border: `1px solid ${n === p.target ? T.gold : T.line2}`, color: n === p.target ? T.gold : T.muted,
                  }}>{n}</button>
                ))}
              </div>
            )}
            {path.length > 1 && <button onClick={() => reset(p.id)} style={{ ...arrowBtn, width: 'auto', padding: '4px 10px', marginTop: 8 }}>reset</button>}
          </div>
        );
      })}
    </div>
  );
}

// Autonomous drive: set stop/slow distance thresholds; live action per scenario.
function DriveGame({ cfg, onAnswer }) {
  const [state, setState] = useState({ stop: 5, slow: 20 });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const action = (d) => (d <= state.stop ? 'stop' : d <= state.slow ? 'slow' : 'drive');
  const COLOR = { stop: '#ff7878', slow: T.gold, drive: T.green };
  const sliderRow = (label, key, max) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 92, fontSize: 12.5, color: T.muted }}>{label}</span>
      <input type="range" min={1} max={max} step={1} value={state[key]} onChange={(e) => setState((s) => ({ ...s, [key]: Number(e.target.value) }))} style={{ flex: 1, accentColor: T.gold }} />
      <span style={{ width: 54, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: T.ink }}>{state[key]} m</span>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        {sliderRow('Stop distance', 'stop', cfg.maxDistance || 60)}
        {sliderRow('Slow distance', 'slow', cfg.maxDistance || 60)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {cfg.scenarios.map((s) => {
          const act = action(Number(s.value));
          return (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, padding: '9px 12px' }}>
              <span style={{ fontSize: 13, color: T.ink }}>{s.label} <span style={{ color: T.muted2, fontFamily: "'JetBrains Mono', monospace" }}>· {s.value} m ahead</span></span>
              <span style={{ font: "700 12px 'JetBrains Mono'", textTransform: 'uppercase', color: COLOR[act] }}>{act}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// QA release testing: configure validation + empty-state; live pass/fail per test card.
function QAGame({ cfg, onAnswer }) {
  const [state, setState] = useState({ requireNonEmpty: false, maxLength: '', handleEmptyState: false });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const req = state.requireNonEmpty;
  const maxLen = Number(state.maxLength);
  const emptyOk = state.handleEmptyState;
  const evalTest = (t) => {
    if (t.kind === 'title') return ((!req || t.len > 0) && (maxLen > 0 ? t.len <= maxLen : true)) === t.expectAccept;
    return emptyOk;
  };
  const toggle = (active, label, onClick) => (
    <button onClick={onClick} style={{
      padding: '7px 12px', borderRadius: 8, cursor: 'pointer', font: "600 12.5px 'Space Grotesk'",
      background: active ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${active ? T.gold : T.line2}`, color: active ? T.gold : T.muted,
    }}>{active ? `✓ ${label}` : label}</button>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        {toggle(req, 'reject empty title', () => setState((s) => ({ ...s, requireNonEmpty: !s.requireNonEmpty })))}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: T.muted }}>
          max length
          <input type="number" value={state.maxLength} placeholder="?" onChange={(e) => setState((s) => ({ ...s, maxLength: e.target.value }))} style={{ width: 64, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8, padding: '6px 8px', font: "600 13px 'JetBrains Mono'" }} />
        </span>
        {toggle(emptyOk, 'handle zero tasks', () => setState((s) => ({ ...s, handleEmptyState: !s.handleEmptyState })))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {cfg.tests.map((t) => {
          const pass = evalTest(t);
          return (
            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, padding: '8px 12px' }}>
              <span style={{ fontSize: 13, color: T.ink }}>{t.label}</span>
              <span style={{ font: "700 12px 'JetBrains Mono'", color: pass ? T.green : '#ff8a8a' }}>{pass ? 'PASS' : 'FAIL'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Projectile physics: tune speed + angle per target; live computed range vs target zone.
function ProjectileGame({ cfg, onAnswer }) {
  const [state, setState] = useState(() => Object.fromEntries(cfg.targets.map((t) => [t.id, { speed: 12, angle: 45 }])));
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (id, p) => setState((prev) => ({ ...prev, [id]: { ...prev[id], ...p } }));
  const rangeOf = (t, s) => (s.speed * s.speed * Math.sin((2 * s.angle * Math.PI) / 180)) / t.gravity;
  const sliderRow = (label, val, min, max, step, onChange, unit) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 54, fontSize: 12.5, color: T.muted }}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={val} onChange={(e) => onChange(Number(e.target.value))} style={{ flex: 1, accentColor: T.gold }} />
      <span style={{ width: 62, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: T.ink }}>{val}{unit}</span>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.targets.map((t) => {
        const s = state[t.id];
        const range = rangeOf(t, s);
        const hit = range >= t.min && range <= t.max;
        const pct = Math.max(0, Math.min(100, (range / (t.max * 1.6)) * 100));
        const zoneL = (t.min / (t.max * 1.6)) * 100;
        const zoneR = (t.max / (t.max * 1.6)) * 100;
        return (
          <div key={t.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{t.label}</span>
              <span style={{ font: "600 12px 'JetBrains Mono'", color: hit ? T.green : T.muted2 }}>gravity {t.gravity} m/s²</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {sliderRow('Speed', s.speed, cfg.speedRange[0], cfg.speedRange[1], 1, (v) => patch(t.id, { speed: v }), ' m/s')}
              {sliderRow('Angle', s.angle, cfg.angleRange[0], cfg.angleRange[1], 1, (v) => patch(t.id, { angle: v }), '°')}
            </div>
            <div style={{ position: 'relative', height: 10, borderRadius: 6, background: T.panel2, margin: '14px 0 6px', border: `1px solid ${T.line2}` }}>
              <div style={{ position: 'absolute', left: `${zoneL}%`, width: `${zoneR - zoneL}%`, top: 0, bottom: 0, background: 'rgba(107,214,143,.25)', borderRadius: 6 }} />
              <div style={{ position: 'absolute', left: `${pct}%`, top: -3, width: 3, height: 16, background: hit ? T.green : T.gold, transform: 'translateX(-50%)' }} />
            </div>
            <div style={{ font: "600 12.5px 'JetBrains Mono'", color: hit ? T.green : T.muted2 }}>
              lands at {range.toFixed(1)} m · target {t.min}–{t.max} m {hit ? '✓' : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Resource allocation: distribute power across systems; live remaining + constraint checks.
function AllocateGame({ cfg, onAnswer }) {
  const [state, setState] = useState(() => Object.fromEntries(cfg.events.map((ev) => [ev.id, Object.fromEntries(cfg.systems.map((s) => [s.key, (ev.mins || {})[s.key] || 0]))])));
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (evId, sysKey, v) => setState((prev) => ({ ...prev, [evId]: { ...prev[evId], [sysKey]: v } }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.events.map((ev) => {
        const alloc = state[ev.id];
        const sum = cfg.systems.reduce((a, s) => a + Number(alloc[s.key] || 0), 0);
        const remaining = ev.available - sum;
        return (
          <div key={ev.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{ev.label}</span>
              <span style={{ font: "700 12.5px 'JetBrains Mono'", color: remaining < 0 ? '#ff8a8a' : T.green }}>{remaining} / {ev.available} free</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {cfg.systems.map((s) => {
                const v = Number(alloc[s.key] || 0);
                const min = (ev.mins || {})[s.key] || 0;
                const belowMin = v < min;
                const reserveBad = s.key === 'reserve' && ev.reserveMin != null && v < ev.reserveMin;
                return (
                  <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 96, fontSize: 12.5, color: T.muted }}>{s.label}</span>
                    <input type="range" min={0} max={ev.available} step={1} value={v} onChange={(e) => patch(ev.id, s.key, Number(e.target.value))} style={{ flex: 1, accentColor: T.gold }} />
                    <span style={{ width: 70, textAlign: 'right', font: "700 13px 'JetBrains Mono'", color: belowMin || reserveBad ? '#ff8a8a' : T.ink }}>{v}{min ? ` /≥${min}` : ev.reserveMin && s.key === 'reserve' ? ` /≥${ev.reserveMin}` : ''}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Trip planning: assign each package to a trip; live per-trip weight/energy vs limits.
function TripsGame({ cfg, onAnswer }) {
  const tripCount = cfg.maxTrips || cfg.packages.length;
  const [state, setState] = useState(() => Object.fromEntries(cfg.rounds.map((r) => [r.id, Object.fromEntries(cfg.packages.map((p) => [p.id, 0]))])));
  useEffect(() => {
    const out = {};
    cfg.rounds.forEach((r) => {
      const trips = Array.from({ length: tripCount }, () => []);
      cfg.packages.forEach((p) => { trips[state[r.id][p.id]].push(p.id); });
      out[r.id] = trips.filter((t) => t.length);
    });
    onAnswer(out);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const usable = cfg.battery - cfg.reserve;
  const keyOf = (arr) => [...arr].map(String).sort().join(',');
  const set = (rId, pId, trip) => setState((prev) => ({ ...prev, [rId]: { ...prev[rId], [pId]: trip } }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.rounds.map((r) => {
        const assign = state[r.id];
        const trips = Array.from({ length: tripCount }, () => []);
        cfg.packages.forEach((p) => { trips[assign[p.id]].push(p); });
        return (
          <div key={r.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <p style={{ color: T.ink, font: "700 13px 'Space Grotesk'", margin: '0 0 3px' }}>{r.label}</p>
            <p style={{ color: T.muted2, fontSize: 12, margin: '0 0 11px' }}>Payload ≤ {cfg.payload} kg · energy ≤ {usable} per trip{r.weather !== 1 ? ` · weather ×${r.weather}` : ''}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {cfg.packages.map((p) => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 150, fontSize: 13, color: T.ink }}>{p.label} <span style={{ color: T.muted2 }}>({p.weight} kg)</span></span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {Array.from({ length: tripCount }, (_, ti) => {
                      const on = assign[p.id] === ti;
                      return (
                        <button key={ti} onClick={() => set(r.id, p.id, ti)} style={{
                          padding: '5px 11px', borderRadius: 8, cursor: 'pointer', font: "600 12px 'JetBrains Mono'",
                          background: on ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
                        }}>Trip {ti + 1}</button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 11, display: 'flex', flexDirection: 'column', gap: 5 }}>
              {trips.map((trip, ti) => {
                if (!trip.length) return null;
                const w = trip.reduce((s, p) => s + p.weight, 0);
                const base = cfg.costMap[keyOf(trip.map((p) => p.id))];
                const cost = base != null ? base * r.weather : null;
                const wBad = w > cfg.payload;
                const cBad = cost == null || cost > usable;
                return (
                  <div key={ti} style={{ font: "600 12px 'JetBrains Mono'", color: wBad || cBad ? '#ff8a8a' : T.green }}>
                    Trip {ti + 1}: {trip.map((p) => p.id).join('+')} · {w} kg {wBad ? '✗' : '✓'} · energy {cost != null ? cost.toFixed(0) : '—'} {cBad ? '✗' : '✓'}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Circuit architect: wire a safe LED indicator; live 4-combination truth table.
function CircuitGame({ cfg, onAnswer }) {
  const [state, setState] = useState({ resistor: false, switches: 'parallel', polarity: 'correct' });
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const lit = (A, B) => ((state.switches === 'series' ? A && B : A || B) && state.polarity === 'correct');
  const combos = [[false, false], [false, true], [true, false], [true, true]];
  const pill = (active, label, onClick) => (
    <button onClick={onClick} style={{
      padding: '7px 13px', borderRadius: 999, cursor: 'pointer', font: "600 12.5px 'Space Grotesk'",
      background: active ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${active ? T.gold : T.line2}`, color: active ? T.gold : T.muted,
    }}>{label}</button>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 7px' }}>Resistor (330 Ω)</p>
          <div style={{ display: 'flex', gap: 6 }}>
            {pill(state.resistor, 'included', () => setState((s) => ({ ...s, resistor: true })))}
            {pill(!state.resistor, 'omitted', () => setState((s) => ({ ...s, resistor: false })))}
          </div>
        </div>
        <div>
          <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 7px' }}>Two switches</p>
          <div style={{ display: 'flex', gap: 6 }}>
            {pill(state.switches === 'series', 'in series', () => setState((s) => ({ ...s, switches: 'series' })))}
            {pill(state.switches === 'parallel', 'in parallel', () => setState((s) => ({ ...s, switches: 'parallel' })))}
          </div>
        </div>
        <div>
          <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.08em', textTransform: 'uppercase', margin: '0 0 7px' }}>LED polarity</p>
          <div style={{ display: 'flex', gap: 6 }}>
            {pill(state.polarity === 'correct', 'correct', () => setState((s) => ({ ...s, polarity: 'correct' })))}
            {pill(state.polarity === 'reversed', 'reversed', () => setState((s) => ({ ...s, polarity: 'reversed' })))}
          </div>
        </div>
      </div>

      <div style={{ font: "600 12.5px 'JetBrains Mono'", color: state.resistor ? T.green : '#ff8a8a' }}>
        {state.resistor ? '✓ safe — current-limiting resistor in place' : '⚠ missing-resistor warning'}
      </div>

      <div>
        <table style={{ borderCollapse: 'collapse', font: "600 12.5px 'JetBrains Mono', monospace" }}>
          <thead>
            <tr>
              <th style={{ padding: '3px 12px', color: T.muted2 }}>Armed (A)</th>
              <th style={{ padding: '3px 12px', color: T.muted2 }}>Sensor (B)</th>
              <th style={{ padding: '3px 12px', color: T.gold }}>LED</th>
            </tr>
          </thead>
          <tbody>
            {combos.map(([A, B], i) => {
              const on = lit(A, B);
              return (
                <tr key={i} style={{ borderTop: `1px solid ${T.line2}` }}>
                  <td style={{ padding: '3px 12px', textAlign: 'center', color: A ? T.blue : T.muted2 }}>{A ? 'closed' : 'open'}</td>
                  <td style={{ padding: '3px 12px', textAlign: 'center', color: B ? T.blue : T.muted2 }}>{B ? 'closed' : 'open'}</td>
                  <td style={{ padding: '3px 12px', textAlign: 'center', color: on ? T.green : T.muted2 }}>{on ? '● on' : '○ off'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Pixel protocol: decode binary rows into grid 1, design an original icon in grid 2.
function PixelGame({ cfg, onAnswer }) {
  const size = cfg.size || 8;
  const [decoded, setDecoded] = useState(() => Array(size * size).fill(0));
  const [icon, setIcon] = useState(() => Array(size * size).fill(0));
  useEffect(() => { onAnswer({ decoded, icon }); }, [decoded, icon]); // eslint-disable-line react-hooks/exhaustive-deps

  const rowMatches = (r) => {
    for (let c = 0; c < size; c += 1) if (Number(decoded[r * size + c]) !== (cfg.rows[r][c] === '1' ? 1 : 0)) return false;
    return true;
  };
  const Grid = ({ cells, setCells, highlightRows }) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${size}, 1fr)`, gap: 2, width: size * 30 }}>
      {cells.map((v, i) => {
        const bad = highlightRows && !rowMatches(Math.floor(i / size));
        return (
          <button key={i} onClick={() => setCells((p) => p.map((x, k) => (k === i ? (x ? 0 : 1) : x)))} style={{
            aspectRatio: '1', borderRadius: 3, cursor: 'pointer',
            background: v ? T.gold : T.panel,
            border: `1px solid ${bad ? 'rgba(255,120,120,.5)' : T.line2}`,
          }} />
        );
      })}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22 }}>
      <div>
        <p style={{ color: T.ink, font: "700 13px 'Space Grotesk'", margin: '0 0 8px' }}>1 · Decode the signal</p>
        <Grid cells={decoded} setCells={setDecoded} highlightRows />
        <div style={{ marginTop: 10, font: "600 12px 'JetBrains Mono'", color: T.muted2, lineHeight: 1.6 }}>
          {cfg.rows.map((r, i) => (
            <div key={i} style={{ color: rowMatches(i) ? T.green : T.muted2 }}>{rowMatches(i) ? '✓' : ' '} {r}</div>
          ))}
        </div>
      </div>
      <div>
        <p style={{ color: T.ink, font: "700 13px 'Space Grotesk'", margin: '0 0 8px' }}>2 · Transmit your own icon</p>
        <Grid cells={icon} setCells={setIcon} />
        <p style={{ marginTop: 10, fontSize: 12, color: T.muted2, maxWidth: size * 30 }}>Design an original 8×8 icon — it will round-trip through encode/decode.</p>
      </div>
    </div>
  );
}

// Sort arena: order each dataset ascending with adjacent swaps; live op counter.
function SortGame({ cfg, onAnswer }) {
  const keys = Object.keys(cfg.datasets);
  const [lists, setLists] = useState(() => Object.fromEntries(keys.map((k) => [k, [...cfg.datasets[k]]])));
  const [ops, setOps] = useState(() => Object.fromEntries(keys.map((k) => [k, { comparisons: 0, swaps: 0 }])));
  useEffect(() => { onAnswer(lists); }, [lists]); // eslint-disable-line react-hooks/exhaustive-deps

  const swap = (k, i) => {
    setLists((p) => { const a = [...p[k]]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return { ...p, [k]: a }; });
    setOps((p) => ({ ...p, [k]: { comparisons: p[k].comparisons + 1, swaps: p[k].swaps + 1 } }));
  };
  const compare = (k) => setOps((p) => ({ ...p, [k]: { ...p[k], comparisons: p[k].comparisons + 1 } }));
  const sortedAsc = (a) => a.every((v, i) => i === 0 || a[i - 1] <= v);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {keys.map((k) => {
        const a = lists[k];
        const done = sortedAsc(a);
        return (
          <div key={k} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: T.ink, font: "700 13px 'Space Grotesk'" }}>{cfg.labels?.[k] || k}</span>
              <span style={{ font: "600 12px 'JetBrains Mono'", color: done ? T.green : T.muted2 }}>{done ? 'sorted ✓' : 'unsorted'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'flex-end' }}>
              {a.map((v, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 8, display: 'grid', placeItems: 'center', background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, font: "700 15px 'JetBrains Mono'" }}>{v}</div>
                  {i < a.length - 1 ? (
                    <button onClick={() => { compare(k); swap(k, i); }} onMouseEnter={() => {}} title="compare & swap with neighbour" style={{ ...arrowBtn, width: 42 }}>⇄</button>
                  ) : <div style={{ height: 26 }} />}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 9, font: "600 11.5px 'JetBrains Mono'", color: T.muted2 }}>comparisons {ops[k].comparisons} · swaps {ops[k].swaps}</div>
          </div>
        );
      })}
    </div>
  );
}

// Run-length compression: encode each string, verify round-trip, choose storage mode.
function CompressGame({ cfg, onAnswer }) {
  const [state, setState] = useState(() => Object.fromEntries(cfg.items.map((it) => [it.id, { encoding: '', mode: 'encoded' }])));
  useEffect(() => { onAnswer(state); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (id, p) => setState((prev) => ({ ...prev, [id]: { ...prev[id], ...p } }));
  const decode = (enc) => {
    const s = (enc || '').replace(/\s/g, '').toUpperCase();
    let out = '';
    const re = /(\d)([A-Z])/g;
    let m;
    let consumed = 0;
    while ((m = re.exec(s))) { out += m[2].repeat(Number(m[1])); consumed += m[0].length; }
    return consumed === s.length ? out : null; // null = malformed
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.items.map((it) => {
        const st = state[it.id];
        const round = decode(st.encoding);
        const roundOk = round === it.text;
        const canonLen = (st.encoding || '').replace(/\s/g, '').length; // tokens*2 chars === units
        const encUnits = roundOk ? canonLen : null;
        const rawUnits = it.text.length;
        return (
          <div key={it.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '13px 14px' }}>
            <p style={{ color: T.muted2, font: "600 12px 'Space Grotesk'", letterSpacing: '.05em', textTransform: 'uppercase', margin: '0 0 4px' }}>Source</p>
            <p style={{ color: T.ink, font: "700 16px 'JetBrains Mono'", letterSpacing: '.15em', margin: '0 0 12px' }}>{it.text}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <span style={{ color: T.muted2, fontSize: 12.5 }}>Encode (count+symbol):</span>
              <input value={st.encoding} placeholder="e.g. 3A5B2C4D" onChange={(e) => patch(it.id, { encoding: e.target.value })} style={{
                width: 180, background: T.panel2, border: `1px solid ${roundOk ? 'rgba(107,214,143,.5)' : T.line2}`, color: T.ink, borderRadius: 8, padding: '7px 9px', font: "600 14px 'JetBrains Mono'", letterSpacing: '.08em',
              }} />
            </div>
            <div style={{ marginTop: 9, fontSize: 12.5, color: round == null ? '#ff8a8a' : roundOk ? T.green : T.muted2, fontFamily: "'JetBrains Mono', monospace" }}>
              {st.encoding ? (round == null ? 'malformed encoding' : `decodes to ${round} ${roundOk ? '✓ round-trips' : '✗ does not match'}`) : 'enter an encoding to preview the round-trip'}
            </div>
            <div style={{ marginTop: 11, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 12.5, color: T.muted }}>Storage: raw {rawUnits} units{encUnits != null ? ` · encoded ${encUnits} units` : ''}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {['encoded', 'raw'].map((mode) => {
                  const on = st.mode === mode;
                  return (
                    <button key={mode} onClick={() => patch(it.id, { mode })} style={{
                      padding: '5px 11px', borderRadius: 999, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
                      background: on ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
                    }}>{mode}</button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Level designer: paint a tilemap; live reachability test mirrors the server BFS.
const TILE_META = {
  Floor: { g: '', c: 'transparent', t: '#8a8f98' },
  Wall: { g: '', c: '#2b3038', t: '#2b3038' },
  Start: { g: 'S', c: 'rgba(107,214,143,.22)', t: '#6bd68f' },
  Exit: { g: 'E', c: 'rgba(242,199,121,.22)', t: '#f2c779' },
  Key: { g: '⚷', c: 'rgba(242,199,121,.12)', t: '#f2c779' },
  Door: { g: '▤', c: 'rgba(138,143,152,.18)', t: '#8a8f98' },
  Hazard: { g: '✸', c: 'rgba(255,120,120,.18)', t: '#ff7878' },
  Checkpoint: { g: '⚑', c: 'rgba(120,170,255,.16)', t: '#78aaff' },
  Collectible: { g: '◆', c: 'rgba(242,199,121,.16)', t: '#f2c779' },
};
function LevelGame({ cfg, onAnswer }) {
  const { cols, rows } = cfg;
  const [grid, setGrid] = useState(() => Array(cols * rows).fill('Floor'));
  const [paint, setPaint] = useState(cfg.palette[0] === 'Floor' ? (cfg.palette[1] || 'Floor') : cfg.palette[0]);
  const walkable = new Set(cfg.walkable || ['Floor', 'Start', 'Exit', 'Checkpoint', 'Collectible', 'Key']);

  const reachSet = (g) => {
    const starts = g.reduce((a, t, i) => (t === 'Start' ? (a.push(i), a) : a), []);
    const reach = new Set();
    if (starts.length === 1) {
      const q = [starts[0]]; reach.add(starts[0]);
      while (q.length) {
        const cur = q.shift(); const r = Math.floor(cur / cols); const c = cur % cols;
        for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
          if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
          const ni = nr * cols + nc;
          if (reach.has(ni) || !walkable.has(g[ni])) continue;
          reach.add(ni); q.push(ni);
        }
      }
    }
    return reach;
  };
  const paintCell = (i) => {
    const next = [...grid];
    next[i] = next[i] === paint ? 'Floor' : paint;
    setGrid(next);
    const hasStart = next.filter((t) => t === 'Start').length === 1;
    const hasExit = next.filter((t) => t === 'Exit').length === 1;
    onAnswer(hasStart && hasExit ? { grid: next } : null);
  };
  const count = (n) => grid.filter((t) => t === n).length;
  const reach = reachSet(grid);
  const exitIdx = grid.indexOf('Exit');
  const exitReach = grid.filter((t) => t === 'Exit').length === 1 && reach.has(exitIdx);
  const chk = (ok, label) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: ok ? T.green : T.muted2 }}>
      <span style={{ color: ok ? T.green : '#ff7878' }}>{ok ? '✓' : '○'}</span>{label}
    </span>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
        {cfg.palette.map((name) => {
          const m = TILE_META[name] || { t: T.muted };
          const on = paint === name;
          return (
            <button key={name} onClick={() => setPaint(name)} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
              font: "600 12px 'Space Grotesk'", background: on ? 'rgba(242,199,121,.14)' : T.panel2,
              border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
            }}>
              <span style={{ width: 14, height: 14, borderRadius: 3, background: m.c === 'transparent' ? T.panel : m.c, border: `1px solid ${T.line2}`, color: m.t, fontSize: 10, textAlign: 'center', lineHeight: '13px' }}>{m.g}</span>
              {name}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 3, maxWidth: cols * 42 }}>
        {grid.map((t, i) => {
          const m = TILE_META[t] || { g: '', c: 'transparent', t: T.muted };
          const walk = walkable.has(t);
          const onPath = reach.has(i) && walk;
          return (
            <button key={i} onClick={() => paintCell(i)} title={t} style={{
              aspectRatio: '1', borderRadius: 5, cursor: 'pointer', font: "700 14px 'JetBrains Mono'",
              color: m.t, background: m.c === 'transparent' ? (onPath ? 'rgba(107,214,143,.08)' : T.panel) : m.c,
              border: `1px solid ${onPath ? 'rgba(107,214,143,.4)' : T.line2}`,
            }}>{m.g}</button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: '10px 12px', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10 }}>
        {chk(count('Start') === 1, 'one Start')}
        {chk(count('Exit') === 1, 'one Exit')}
        {chk(exitReach, 'Exit reachable')}
        {chk(count('Hazard') >= 1, 'hazard placed')}
        {chk(grid.some((t, i) => t === 'Checkpoint' && reach.has(i)), 'checkpoint reachable')}
        {chk(grid.some((t, i) => t === 'Collectible' && reach.has(i)), 'collectible reachable')}
      </div>
    </div>
  );
}

// IoT rules: configure a conditional rule per device; live scenario table + energy meter.
function RulesGame({ cfg, onAnswer }) {
  const init = Object.fromEntries(cfg.devices.map((d) => [d.key, { requireOccupied: false, op: '<', threshold: '' }]));
  const [rules, setRules] = useState(init);
  useEffect(() => { onAnswer(rules); }, [rules]); // eslint-disable-line react-hooks/exhaustive-deps

  const cmp = (v, op, t) => (op === '<' ? v < t : op === '>' ? v > t : op === '<=' ? v <= t : op === '>=' ? v >= t : false);
  const evalDev = (dev, sc) => {
    const r = rules[dev.key];
    if (r.threshold === '' || r.threshold == null) return 0;
    const occOk = r.requireOccupied ? Boolean(sc.occupied) : true;
    return occOk && cmp(Number(sc[dev.sensor]), r.op, Number(r.threshold)) ? 1 : 0;
  };
  const patch = (key, p) => setRules((prev) => ({ ...prev, [key]: { ...prev[key], ...p } }));
  const sel = (value, onChange, opts) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={{
      background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8,
      padding: '6px 8px', font: "600 13px 'JetBrains Mono', monospace", cursor: 'pointer',
    }}>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</select>
  );
  const sensorLabel = (k) => (cfg.sensors.find((s) => s.key === k) || {}).label || k;
  let totalOn = 0;
  cfg.scenarios.forEach((sc) => cfg.devices.forEach((d) => { totalOn += evalDev(d, sc); }));
  const baseline = cfg.scenarios.length * cfg.devices.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {cfg.devices.map((d) => {
        const r = rules[d.key];
        return (
          <div key={d.key} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
            <p style={{ color: T.ink, font: "700 13.5px 'Space Grotesk'", margin: '0 0 9px' }}>{d.label} rule</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <button onClick={() => patch(d.key, { requireOccupied: !r.requireOccupied })} style={{
                padding: '6px 11px', borderRadius: 8, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
                background: r.requireOccupied ? 'rgba(242,199,121,.14)' : T.panel2,
                border: `1px solid ${r.requireOccupied ? T.gold : T.line2}`, color: r.requireOccupied ? T.gold : T.muted,
              }}>{r.requireOccupied ? '✓ only when occupied' : 'only when occupied'}</button>
              <span style={{ color: T.muted2, fontSize: 12.5 }}>and</span>
              <span style={{ color: T.ink, font: "600 13px 'JetBrains Mono'" }}>{sensorLabel(d.sensor)}</span>
              {sel(r.op, (v) => patch(d.key, { op: v }), ['<', '>', '<=', '>='])}
              <input type="number" value={r.threshold} placeholder="value" onChange={(e) => patch(d.key, { threshold: e.target.value })} style={{
                width: 80, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8, padding: '6px 8px', font: "600 13px 'JetBrains Mono'",
              }} />
            </div>
          </div>
        );
      })}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', font: "600 12px 'JetBrains Mono', monospace", width: '100%' }}>
          <thead>
            <tr>
              <th style={{ padding: '4px 8px', color: T.muted2, textAlign: 'left' }}>Scenario</th>
              {cfg.sensors.map((s) => <th key={s.key} style={{ padding: '4px 8px', color: T.muted2 }}>{s.label}</th>)}
              {cfg.devices.map((d) => <th key={d.key} style={{ padding: '4px 8px', color: T.gold }}>{d.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {cfg.scenarios.map((sc) => (
              <tr key={sc.id} style={{ borderTop: `1px solid ${T.line2}` }}>
                <td style={{ padding: '4px 8px', color: T.muted }}>{sc.occupied ? 'Occupied' : 'Empty'}</td>
                {cfg.sensors.map((s) => <td key={s.key} style={{ padding: '4px 8px', textAlign: 'center', color: T.ink }}>{s.kind === 'bool' ? (sc[s.key] ? 'yes' : 'no') : sc[s.key]}</td>)}
                {cfg.devices.map((d) => { const on = evalDev(d, sc); return <td key={d.key} style={{ padding: '4px 8px', textAlign: 'center', color: on ? T.green : T.muted2 }}>{on ? 'ON' : 'off'}</td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 13, color: T.muted }}>Energy (device-on count)</span>
        <span style={{ font: "700 15px 'JetBrains Mono'", color: totalOn < baseline ? T.green : '#ff8a8a' }}>{totalOn}</span>
        <span style={{ fontSize: 13, color: T.muted2 }}>vs {baseline} always-on baseline</span>
      </div>
    </div>
  );
}

// Network builder: toggle links within a budget. The server computes connectivity,
// single-link-failure resilience and cost; here we show a live cost meter.
function NetworkGame({ cfg, onAnswer }) {
  const [sel, setSel] = useState([]);
  const toggle = (id) => {
    const next = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
    setSel(next);
    onAnswer(next.length ? next : null);
  };
  const cost = cfg.links.filter((l) => sel.includes(l.id)).reduce((s, l) => s + l.cost, 0);
  const over = cost > cfg.budget;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
        {cfg.nodes.map((n) => (
          <span key={n} style={{ background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 8, padding: '4px 9px', font: "600 12px 'JetBrains Mono'", color: T.muted }}>
            {(cfg.nodeLabels && cfg.nodeLabels[n]) || n}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {cfg.links.map((l) => {
          const on = sel.includes(l.id);
          return (
            <button key={l.id} onClick={() => toggle(l.id)} style={{
              padding: '8px 12px', borderRadius: 10, cursor: 'pointer', font: "600 13px 'JetBrains Mono'",
              background: on ? 'rgba(242,199,121,.16)' : T.panel2,
              border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
            }}>{l.a}–{l.b} · {l.cost}</button>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 13, color: over ? '#ff8a8a' : T.muted }}>Total cost</span>
        <span style={{ font: "700 15px 'JetBrains Mono'", color: over ? '#ff8a8a' : T.green }}>{cost}</span>
        <span style={{ fontSize: 13, color: T.muted2 }}>/ {cfg.budget} budget</span>
      </div>
    </div>
  );
}

// Query builder: AND a set of conditions per case; server grades against hidden targets.
function QueryGame({ cfg, onAnswer }) {
  const fields = cfg.fields; // [{key,label,type:'enum'|'number',options?}]
  const opsFor = (f) => (f.type === 'number' ? ['=', '>=', '<='] : ['=', 'in']);
  const blank = () => ({ field: fields[0].key, op: opsFor(fields[0])[0], value: fields[0].options ? fields[0].options[0] : '', values: [] });
  const [state, setState] = useState(() => Object.fromEntries(cfg.cases.map((c) => [c.id, [blank()]])));

  const fieldOf = (k) => fields.find((f) => f.key === k);
  const evalRec = (rec, conds) => conds.every((c) => {
    const v = rec[c.field];
    if (c.op === 'in') return (c.values || []).map(String).includes(String(v));
    if (c.op === '>=') return Number(v) >= Number(c.value);
    if (c.op === '<=') return Number(v) <= Number(c.value);
    return String(v) === String(c.value);
  });

  const emit = (next) => {
    const complete = cfg.cases.every((c) => (next[c.id] || []).length > 0);
    onAnswer(complete ? next : null);
  };
  const setConds = (caseId, conds) => { const next = { ...state, [caseId]: conds }; setState(next); emit(next); };
  const patchCond = (caseId, i, patch) => {
    const conds = state[caseId].map((c, k) => (k === i ? { ...c, ...patch } : c));
    setConds(caseId, conds);
  };
  const onFieldChange = (caseId, i, key) => {
    const f = fieldOf(key);
    patchCond(caseId, i, { field: key, op: opsFor(f)[0], value: f.options ? f.options[0] : '', values: [] });
  };

  const sel = (value, onChange, opts) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={{
      background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8,
      padding: '6px 8px', font: "600 12.5px 'JetBrains Mono', monospace", cursor: 'pointer',
    }}>{opts.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}</select>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.cases.map((cs) => {
        const conds = state[cs.id];
        const result = cfg.records.filter((r) => evalRec(r, conds)).map((r) => r.id);
        return (
          <div key={cs.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 14, padding: '14px 15px' }}>
            <p style={{ color: T.ink, font: "700 14px 'Space Grotesk'", margin: '0 0 2px' }}>{cs.label}</p>
            {cs.clue && <p style={{ color: T.muted, fontSize: 13, margin: '0 0 12px' }}>{cs.clue}</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {conds.map((c, i) => {
                const f = fieldOf(c.field);
                return (
                  <div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7 }}>
                    <span style={{ color: T.muted2, fontSize: 12.5, width: 28 }}>{i === 0 ? 'where' : 'and'}</span>
                    {sel(c.field, (v) => onFieldChange(cs.id, i, v), fields.map((ff) => ({ v: ff.key, l: ff.label })))}
                    {sel(c.op, (v) => patchCond(cs.id, i, { op: v }), opsFor(f))}
                    {c.op === 'in' ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {f.options.map((o) => {
                          const on = (c.values || []).includes(o);
                          return (
                            <button key={o} onClick={() => patchCond(cs.id, i, { values: on ? c.values.filter((x) => x !== o) : [...(c.values || []), o] })} style={{
                              padding: '5px 9px', borderRadius: 999, cursor: 'pointer', font: "600 12px 'JetBrains Mono'",
                              background: on ? 'rgba(242,199,121,.16)' : T.panel2, border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted,
                            }}>{o}</button>
                          );
                        })}
                      </div>
                    ) : f.type === 'number' ? (
                      <input type="number" value={c.value} onChange={(e) => patchCond(cs.id, i, { value: e.target.value })} style={{
                        width: 70, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8, padding: '6px 8px', font: "600 12.5px 'JetBrains Mono'",
                      }} />
                    ) : (
                      sel(c.value, (v) => patchCond(cs.id, i, { value: v }), f.options)
                    )}
                    {conds.length > 1 && (
                      <button onClick={() => setConds(cs.id, conds.filter((_, k) => k !== i))} style={{ ...arrowBtn, color: '#ff8a8a' }}>✕</button>
                    )}
                  </div>
                );
              })}
            </div>
            <button onClick={() => setConds(cs.id, [...conds, blank()])} style={{
              marginTop: 10, padding: '6px 12px', borderRadius: 8, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
              background: T.panel2, border: `1px solid ${T.line2}`, color: T.muted,
            }}>+ condition</button>
            <div style={{ marginTop: 12, paddingTop: 11, borderTop: `1px solid ${T.line2}` }}>
              <span style={{ fontSize: 12, color: T.muted2, letterSpacing: '.05em', textTransform: 'uppercase' }}>Current result</span>
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.length ? result.map((id) => (
                  <span key={id} style={{ background: 'rgba(107,214,143,.12)', border: `1px solid ${T.line2}`, borderRadius: 7, padding: '3px 9px', font: "600 12.5px 'JetBrains Mono'", color: T.green }}>{id}</span>
                )) : <span style={{ fontSize: 13, color: T.muted2 }}>no records match</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Triage: classify each item into a bucket, then order the items in the "rank" bucket.
function TriageGame({ cfg, onAnswer }) {
  const [cat, setCat] = useState({}); // id -> bucket
  const [order, setOrder] = useState([]); // ids in the rank bucket, student-ordered
  const rankBucket = cfg.rankBucket;

  const emit = (nextCat, nextOrder) => {
    const complete = cfg.items.every((it) => nextCat[it.id]);
    onAnswer(complete ? { categories: nextCat, order: nextOrder } : null);
  };
  const assign = (id, bucket) => {
    const nextCat = { ...cat, [id]: bucket };
    // Keep rank-bucket order in sync: retain still-ranked ids, append newly-ranked.
    const ranked = cfg.items.filter((it) => nextCat[it.id] === rankBucket).map((it) => it.id);
    const nextOrder = [...order.filter((x) => ranked.includes(x)), ...ranked.filter((x) => !order.includes(x))];
    setCat(nextCat); setOrder(nextOrder); emit(nextCat, nextOrder);
  };
  const moveRank = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next); emit(cat, next);
  };
  const label = (id) => cfg.items.find((it) => it.id === id)?.title;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {cfg.items.map((it) => (
        <div key={it.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '11px 13px' }}>
          <p style={{ color: T.ink, fontSize: 14, margin: '0 0 2px', fontWeight: 600 }}>{it.title}</p>
          <p style={{ color: T.muted, fontSize: 12.5, margin: '0 0 9px' }}>{it.evidence}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {cfg.buckets.map((b) => {
              const on = cat[it.id] === b;
              return (
                <button key={b} onClick={() => assign(it.id, b)} style={{
                  padding: '6px 11px', borderRadius: 999, cursor: 'pointer',
                  background: on ? 'rgba(242,199,121,.16)' : T.panel2,
                  border: `1px solid ${on ? T.gold : T.line2}`, color: on ? T.gold : T.muted, font: "600 12px 'Space Grotesk'",
                }}>{b}</button>
              );
            })}
          </div>
        </div>
      ))}
      {order.length > 0 && (
        <div style={{ background: 'rgba(255,120,120,.06)', border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 13px', marginTop: 4 }}>
          <p style={{ color: T.ink, font: "700 12px 'Space Grotesk'", letterSpacing: '.06em', textTransform: 'uppercase', margin: '0 0 9px' }}>Order the “{rankBucket}” alerts — most {cfg.rankLabel || 'affected'} first</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {order.map((id, i) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 9, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, padding: '8px 10px' }}>
                <span style={{ font: "700 12px 'JetBrains Mono'", color: T.gold, width: 18 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13.5, color: T.ink }}>{label(id)}</span>
                <button onClick={() => moveRank(i, -1)} disabled={i === 0} style={arrowBtn}>↑</button>
                <button onClick={() => moveRank(i, 1)} disabled={i === order.length - 1} style={arrowBtn}>↓</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Logic-gate puzzle: wire a small circuit per panel. The server grades each circuit
// against every input combination; here we also show a live truth table of the
// student's OWN circuit (its behaviour, never the answer) so they can reason it out.
function evalLogicCircuit(c, vals) {
  if (!c || !c.g1) return 0;
  const a = vals[c.g1.inA];
  const b = vals[c.g1.inB];
  const g1 = c.g1.op === 'OR' ? a || b : a && b;
  if (!c.notC || !c.notC.enabled) return g1 ? 1 : 0;
  const notv = !vals[c.notC.input];
  const out = c.final && c.final.op === 'OR' ? g1 || notv : g1 && notv;
  return out ? 1 : 0;
}

function LogicGame({ cfg, onAnswer }) {
  const inputs = cfg.inputs || ['A', 'B', 'C'];
  const combos = [];
  for (let mask = 0; mask < (1 << inputs.length); mask += 1) {
    const vals = {};
    inputs.forEach((k, i) => { vals[k] = Boolean(mask & (1 << (inputs.length - 1 - i))); });
    combos.push(vals);
  }
  const init = Object.fromEntries(
    cfg.panels.map((p) => [p.id, { g1: { op: 'AND', inA: inputs[0], inB: inputs[1] }, notC: { enabled: false, input: inputs[2] || inputs[0] }, final: { op: 'AND' } }])
  );
  const [circuits, setCircuits] = useState(init);
  useEffect(() => { onAnswer(circuits); }, [circuits]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (pid, path, value) => {
    setCircuits((prev) => {
      const c = JSON.parse(JSON.stringify(prev[pid]));
      if (path === 'g1.op') c.g1.op = value;
      else if (path === 'g1.inA') c.g1.inA = value;
      else if (path === 'g1.inB') c.g1.inB = value;
      else if (path === 'notC.enabled') c.notC.enabled = value;
      else if (path === 'notC.input') c.notC.input = value;
      else if (path === 'final.op') c.final.op = value;
      return { ...prev, [pid]: c };
    });
  };

  const sel = (value, onChange, opts) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={{
      background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, borderRadius: 8,
      padding: '6px 8px', font: "600 13px 'JetBrains Mono', monospace", cursor: 'pointer',
    }}>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select>
  );
  const inputOpts = inputs.map((k) => ({ v: k, l: k }));
  const opOpts = [{ v: 'AND', l: 'AND' }, { v: 'OR', l: 'OR' }];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {cfg.panels.map((p) => {
        const c = circuits[p.id];
        return (
          <div key={p.id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 14, padding: '14px 15px' }}>
            <p style={{ color: T.ink, font: "700 14px 'Space Grotesk'", margin: '0 0 2px' }}>{p.title}</p>
            <p style={{ color: T.muted, fontSize: 13, margin: '0 0 12px' }}>{p.goal}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <span style={{ color: T.muted2, fontSize: 12.5 }}>Open when</span>
              {sel(c.g1.inA, (v) => patch(p.id, 'g1.inA', v), inputOpts)}
              {sel(c.g1.op, (v) => patch(p.id, 'g1.op', v), opOpts)}
              {sel(c.g1.inB, (v) => patch(p.id, 'g1.inB', v), inputOpts)}
              {c.notC.enabled && (
                <>
                  {sel(c.final.op, (v) => patch(p.id, 'final.op', v), opOpts)}
                  <span style={{ color: T.gold, font: "700 13px 'JetBrains Mono'" }}>NOT</span>
                  {sel(c.notC.input, (v) => patch(p.id, 'notC.input', v), inputOpts)}
                </>
              )}
              <button onClick={() => patch(p.id, 'notC.enabled', !c.notC.enabled)} style={{
                padding: '6px 11px', borderRadius: 8, cursor: 'pointer', font: "600 12px 'Space Grotesk'",
                background: c.notC.enabled ? 'rgba(242,199,121,.14)' : T.panel2,
                border: `1px solid ${c.notC.enabled ? T.gold : T.line2}`, color: c.notC.enabled ? T.gold : T.muted,
              }}>{c.notC.enabled ? '− NOT gate' : '+ NOT gate'}</button>
            </div>

            {/* Live signal table of the student's own circuit */}
            <div style={{ marginTop: 12, overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', font: "600 12px 'JetBrains Mono', monospace" }}>
                <thead>
                  <tr>{inputs.map((k) => <th key={k} style={{ padding: '3px 9px', color: T.muted2, textAlign: 'center' }}>{k}</th>)}<th style={{ padding: '3px 9px', color: T.gold }}>OPEN</th></tr>
                </thead>
                <tbody>
                  {combos.map((vals, i) => {
                    const out = evalLogicCircuit(c, vals);
                    return (
                      <tr key={i} style={{ borderTop: `1px solid ${T.line2}` }}>
                        {inputs.map((k) => <td key={k} style={{ padding: '3px 9px', textAlign: 'center', color: vals[k] ? T.blue : T.muted2 }}>{vals[k] ? 1 : 0}</td>)}
                        <td style={{ padding: '3px 9px', textAlign: 'center', color: out ? T.green : T.muted2 }}>{out ? '●' : '○'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Block puzzle: assemble an ordered program from a block bank. Some blocks may be
// distractors to leave out. Click a bank block to add it; reorder/remove in the program.
function AssembleGame({ cfg, onAnswer }) {
  const [program, setProgram] = useState([]); // ordered block ids
  const label = (id) => cfg.blocks.find((b) => b.id === id)?.text;
  const inBank = cfg.blocks.filter((b) => !program.includes(b.id));
  const push = (next) => { setProgram(next); onAnswer(next.length ? next : null); };
  const add = (id) => push([...program, id]);
  const remove = (id) => push(program.filter((x) => x !== id));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= program.length) return;
    const next = [...program];
    [next[idx], next[j]] = [next[j], next[idx]];
    push(next);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <p style={{ color: T.muted2, font: "600 11px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', margin: '0 0 8px' }}>Block bank</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {inBank.length === 0 && <span style={{ color: T.muted2, fontSize: 13 }}>All blocks placed — leave out any you don’t need.</span>}
          {inBank.map((b) => (
            <button key={b.id} onClick={() => add(b.id)} style={{
              cursor: 'pointer', padding: '9px 13px', borderRadius: 10, background: T.panel2,
              border: `1px dashed ${T.line2}`, color: T.ink, font: "500 13.5px 'Instrument Sans'",
            }}>+ {b.text}</button>
          ))}
        </div>
      </div>
      <div>
        <p style={{ color: T.gold, font: "600 11px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', margin: '0 0 8px' }}>Your program</p>
        {program.length === 0 ? (
          <div style={{ border: `1px dashed ${T.line2}`, borderRadius: 12, padding: '16px', color: T.muted2, fontSize: 13, textAlign: 'center' }}>Tap blocks above to add them here, in order.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {program.map((id, i) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.panel, border: `1px solid ${T.gold}`, borderRadius: 12, padding: '10px 12px' }}>
                <span style={{ font: "700 13px 'JetBrains Mono', monospace", color: T.gold, width: 22 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: 14, color: T.ink }}>{label(id)}</span>
                <button onClick={() => move(i, -1)} disabled={i === 0} style={arrowBtn}>↑</button>
                <button onClick={() => move(i, 1)} disabled={i === program.length - 1} style={arrowBtn}>↓</button>
                <button onClick={() => remove(id)} style={{ ...arrowBtn, color: T.muted }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const arrowBtn = {
  width: 30, height: 30, borderRadius: 8, border: `1px solid ${T.line2}`, background: T.panel2,
  color: T.ink, cursor: 'pointer', font: '600 14px sans-serif', flex: 'none',
};

export default function MissionGame({ mission, onComplete }) {
  const cfg = mission.interactiveConfig || {};
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const play = async () => {
    setBusy(true); setResult(null);
    try {
      const r = await studentIC.playMission5(mission._id, answer);
      setResult(r);
      if (r.correct) onComplete?.(r);
    } catch (e) {
      setResult({ correct: false, feedback: e?.response?.data?.error || 'Could not submit.' });
    } finally { setBusy(false); }
  };

  const Engine =
    cfg.engine === 'sequence' ? SequenceGame
    : cfg.engine === 'assemble' ? AssembleGame
    : cfg.engine === 'logic' ? LogicGame
    : cfg.engine === 'network' ? NetworkGame
    : cfg.engine === 'query' ? QueryGame
    : cfg.engine === 'rules' ? RulesGame
    : cfg.engine === 'level' ? LevelGame
    : cfg.engine === 'pixel' ? PixelGame
    : cfg.engine === 'sort' ? SortGame
    : cfg.engine === 'compress' ? CompressGame
    : cfg.engine === 'circuit' ? CircuitGame
    : cfg.engine === 'projectile' ? ProjectileGame
    : cfg.engine === 'allocate' ? AllocateGame
    : cfg.engine === 'trips' ? TripsGame
    : cfg.engine === 'route' ? RouteGame
    : cfg.engine === 'drive' ? DriveGame
    : cfg.engine === 'qa' ? QAGame
    : cfg.engine === 'mlbalance' ? MLBalanceGame
    : cfg.engine === 'generative' ? GenerativeGame
    : cfg.engine === 'strategy' ? StrategyGame
    : cfg.engine === 'escape' ? EscapeGame
    : cfg.engine === 'label' ? LabelGame
    : cfg.engine === 'optimize' ? OptimizeGame
    : cfg.engine === 'arcade' ? ArcadeGame
    : cfg.engine === 'ranking' ? RankingGame
    : cfg.engine === 'factory' ? FactoryGame
    : cfg.engine === 'app' ? AppGame
    : cfg.engine === 'robot' ? RobotGame
    : cfg.engine === 'triage' ? TriageGame
    : cfg.engine === 'categorize' ? CategorizeGame
    : cfg.engine === 'quiz' ? QuizGame
    : ChoiceGame;
  const solved = result?.correct;

  return (
    <div className="tvkit">
      <TVKitStyles />
      {/* .tv-lab — the Techverse 6.4 "local lab" chrome: head bar + padded body. */}
      <div style={{ border: '1px solid #2c4656', background: '#0a151e', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #2c4656', background: '#132734', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <b style={{ font: "700 13px 'Space Grotesk'", color: T.ink }}>{mission.format || 'Local Lab'}</b>
          <span style={{ display: 'inline-flex', alignItems: 'center', color: '#90a8b8', font: "600 11px 'JetBrains Mono'", letterSpacing: '.08em' }}>
            <span style={{ height: 8, width: 8, borderRadius: '50%', background: '#69d6af', marginRight: 7, display: 'inline-block' }} />
            LOCAL LAB
          </span>
        </div>
        <div style={{ padding: 16, minHeight: 315 }}>
          <p style={{ color: '#edf6fc', font: "700 15px/1.5 'Space Grotesk'", margin: '0 0 15px' }}>{cfg.prompt}</p>
          {!solved && <Engine cfg={cfg} onAnswer={setAnswer} />}
        </div>
      </div>

      {/* .tv-feedback */}
      {result && (
        <div style={{ borderRadius: 10, border: `1px solid ${result.correct ? '#2e6b55' : '#5f3340'}`, background: '#142735', padding: '11px 13px', margin: '12px 0', fontSize: 13, lineHeight: 1.55, fontWeight: 600, color: result.correct ? T.green : '#ff9a9a' }}>
          {result.correct ? `✓ Solved! +${result.xpAwarded} XP${result.newBadges?.length ? ` · Badge: ${result.newBadges.join(', ')}` : ''}` : (result.feedback || 'Not quite — try again.')}
          {result.total ? ` (${result.passed}/${result.total})` : ''}
        </div>
      )}

      {/* .tv-actions */}
      {!solved && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
          <button onClick={play} disabled={busy || answer == null} style={{
            padding: '11px 22px', borderRadius: 9, background: '#163648', border: '1px solid #35617a',
            color: '#dff4ff', cursor: 'pointer', font: "750 14px 'Space Grotesk'", minHeight: 40, opacity: busy || answer == null ? .5 : 1,
          }}>{busy ? 'Checking…' : result ? 'Try again' : 'Check my answer'}</button>
        </div>
      )}
    </div>
  );
}
