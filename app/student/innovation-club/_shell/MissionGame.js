'use client';

// Interactive mission games (Techverse). Server grades via /play — these just
// collect the student's answer and render feedback. Engines: sequence, choice, categorize.
import { useState, useEffect, useRef, Component } from 'react';
import { studentIC } from '@/lib/api';
import { T as BASE_T } from './IC5Shell';
import { socialEngine } from './socialGames';

// Guards a single engine's render: a mission flagged interactiveType:'game' may
// carry an incomplete interactiveConfig (missing engine key or data arrays). Any
// such engine throw is caught here and shown as a message, instead of white-
// screening the whole mission page.
class EngineBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { /* contained — engine config was malformed */ }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

// Techverse 6.4 "liquid glass" interior: shadow just the surface tokens the engine
// components paint with (panels + border) so all 27 engines pick up the prototype's
// teal glass without per-engine edits. Text/accent tokens (ink/gold/green/muted…)
// are inherited untouched. panel/panel2 are only ever used as `background`, line2
// only as a border/edge colour — verified — so a gradient / translucent value is safe.
const T = {
  ...BASE_T,
  panel: 'linear-gradient(145deg,#c0e4e516,#a8dbdf07)',
  panel2: 'linear-gradient(145deg,#cbe9ea22,#a8dbdf0e)',
  line2: 'rgba(186,221,229,.22)',
};

function SequenceGame({ cfg, onAnswer }) {
  const items = cfg.items || [];
  const [order, setOrder] = useState(items.map((i) => i.id));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next);
    onAnswer(next);
  };
  const label = (id) => items.find((i) => i.id === id)?.text;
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
      {(cfg.options || []).map((opt, i) => (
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

// Numeric-entry challenge (Social Impact Lab): fill one number per labelled field;
// the server checks each against its hidden target. answer = { fieldId: number }.
function NumberGame({ cfg, onAnswer }) {
  const fields = cfg.fields || [];
  const [vals, setVals] = useState({});
  const set = (id, v) => {
    const next = { ...vals, [id]: v };
    setVals(next);
    const complete = fields.every((f) => next[f.id] !== undefined && String(next[f.id]).trim() !== '');
    onAnswer(complete ? Object.fromEntries(fields.map((f) => [f.id, Number(next[f.id])])) : null);
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
      {fields.map((f) => (
        <label key={f.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ color: T.muted, fontSize: 12.5 }}>{f.label}</span>
          <input
            type="number" inputMode="numeric" value={vals[f.id] ?? ''}
            onChange={(e) => set(f.id, e.target.value)}
            style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '10px 12px', font: "500 14px 'Instrument Sans'" }}
          />
        </label>
      ))}
    </div>
  );
}

// Conceptual placement board (Social Impact Lab): drop every labelled piece onto an
// R×C grid while keeping the hatched "reserved corridor" cells clear and not stacking
// pieces. No hidden solution — the server checks the constraints. answer = { placements:{ itemId: cellIndex } }.
function GridGame({ cfg, onAnswer }) {
  const { rows, cols, items = [] } = cfg;
  const reserved = new Set((cfg.reserved || []).map(Number));
  const total = rows * cols;
  const [placed, setPlaced] = useState({}); // itemId -> cellIndex
  const [sel, setSel] = useState(null); // selected palette itemId
  const cellOf = {};
  Object.entries(placed).forEach(([id, c]) => { cellOf[c] = id; });
  const emit = (next) => {
    const complete = items.every((it) => Number.isInteger(next[it.id]));
    onAnswer(complete ? { placements: next } : null);
  };
  const clickCell = (c) => {
    if (reserved.has(c)) return;
    const occupant = cellOf[c];
    if (occupant) { const next = { ...placed }; delete next[occupant]; setPlaced(next); emit(next); return; }
    if (sel == null) return;
    const next = { ...placed, [sel]: c }; setPlaced(next); setSel(null); emit(next);
  };
  const unplaced = items.filter((it) => !Number.isInteger(placed[it.id]));
  const selLabel = items.find((i) => i.id === sel)?.label;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {cfg.note && <p style={{ color: T.muted2, fontSize: 12.5, margin: 0 }}>{cfg.note}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map((it) => {
          const done = Number.isInteger(placed[it.id]);
          return (
            <button key={it.id} disabled={done} onClick={() => setSel(it.id)} style={{
              padding: '7px 12px', borderRadius: 999, cursor: done ? 'default' : 'pointer',
              background: done ? 'rgba(120,160,140,.10)' : sel === it.id ? 'rgba(242,199,121,.18)' : T.panel,
              border: `1px solid ${sel === it.id ? T.gold : T.line2}`, color: done ? T.muted2 : T.ink, opacity: done ? 0.55 : 1,
              font: "600 12.5px 'Space Grotesk'",
            }}>{it.label}{done ? ' ✓' : ''}</button>
          );
        })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 6, maxWidth: 380 }}>
        {Array.from({ length: total }).map((_, c) => {
          const res = reserved.has(c);
          const occ = cellOf[c];
          const label = occ ? items.find((i) => i.id === occ)?.label : '';
          return (
            <button key={c} onClick={() => clickCell(c)} disabled={res} style={{
              aspectRatio: '1', borderRadius: 8, cursor: res ? 'not-allowed' : 'pointer', padding: 2, lineHeight: 1.1,
              background: res ? 'repeating-linear-gradient(45deg,rgba(255,255,255,.05),rgba(255,255,255,.05) 5px,transparent 5px,transparent 10px)' : occ ? 'rgba(242,199,121,.14)' : T.panel,
              border: `1px solid ${occ ? T.gold : T.line2}`, color: T.ink, font: "600 9.5px 'Space Grotesk'",
              display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
            }}>{res ? '' : label}</button>
          );
        })}
      </div>
      <p style={{ color: T.muted2, fontSize: 12, margin: 0 }}>
        {sel ? `Placing “${selLabel}” — tap a free cell.` : unplaced.length ? 'Tap a piece, then a free cell. Hatched cells are the reserved corridor; tap a placed piece to remove it.' : 'All pieces placed — submit when ready.'}
      </p>
    </div>
  );
}

// Step-free path trace (Social Impact Lab wk4): build an orthogonal route from start
// to end on a lettered grid (rows A.., cols 1..), through required waypoints, avoiding
// blocked cells. No hidden solution — the server checks the walk. answer = { path:[cells] }.
const gpParse = (lab) => [lab.charCodeAt(0) - 65, parseInt(lab.slice(1), 10) - 1];
const gpAdj = (a, b) => { const [ar, ac] = gpParse(a); const [br, bc] = gpParse(b); return Math.abs(ar - br) + Math.abs(ac - bc) === 1; };
function GridPathGame({ cfg, onAnswer }) {
  const { rows, cols, start, end } = cfg;
  const blocked = new Set(cfg.blocked || []);
  const waypoints = cfg.waypoints || [];
  const [path, setPath] = useState([start]);
  const emit = (p) => onAnswer(p[p.length - 1] === end ? { path: p } : null);
  const click = (lab) => {
    if (blocked.has(lab)) return;
    const idx = path.indexOf(lab);
    if (idx !== -1) { if (idx === 0) return; const p = path.slice(0, idx + 1); setPath(p); emit(p); return; }
    if (gpAdj(path[path.length - 1], lab)) { const p = [...path, lab]; setPath(p); emit(p); }
  };
  const label = (r, c) => String.fromCharCode(65 + r) + (c + 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 6, maxWidth: 360 }}>
        {Array.from({ length: rows }).flatMap((_, r) => Array.from({ length: cols }).map((__, c) => {
          const lab = label(r, c);
          const step = path.indexOf(lab);
          const isBlocked = blocked.has(lab);
          const isWp = waypoints.includes(lab);
          const bg = isBlocked ? 'repeating-linear-gradient(45deg,rgba(255,80,80,.14),rgba(255,80,80,.14) 5px,transparent 5px,transparent 10px)'
            : step !== -1 ? 'rgba(242,199,121,.18)' : lab === end ? 'rgba(120,200,160,.14)' : T.panel;
          return (
            <button key={lab} onClick={() => click(lab)} disabled={isBlocked} style={{
              aspectRatio: '1', borderRadius: 8, cursor: isBlocked ? 'not-allowed' : 'pointer',
              background: bg, border: `1px solid ${step !== -1 ? T.gold : isWp ? T.green || T.gold : T.line2}`,
              color: T.ink, font: "600 10px 'JetBrains Mono', monospace", position: 'relative',
            }}>
              {lab === start ? 'START' : lab === end ? 'END' : isWp ? '★' : lab}
              {step > 0 && <span style={{ position: 'absolute', top: 2, right: 3, fontSize: 8, color: T.gold }}>{step}</span>}
            </button>
          );
        }))}
      </div>
      <p style={{ color: T.muted2, fontSize: 12, margin: 0 }}>
        Tap adjacent free cells to extend the route from START to END through ★. Tap a cell on the route to backtrack. Moves: {path.length - 1}.
      </p>
    </div>
  );
}

// Constraint picker (Social Impact Lab wk14): choose one option per group so the running
// totals stay within budget/weight and meet the protection floor. answer = { picks:{ groupId:optionId } }.
function PackageGame({ cfg, onAnswer }) {
  const groups = cfg.groups || [];
  const [picks, setPicks] = useState({});
  const pick = (gid, oid) => {
    const next = { ...picks, [gid]: oid }; setPicks(next);
    onAnswer(groups.every((g) => next[g.id] != null) ? { picks: next } : null);
  };
  const chosen = groups.map((g) => g.options.find((o) => o.id === picks[g.id])).filter(Boolean);
  const cost = chosen.reduce((s, o) => s + o.cost, 0);
  const weight = chosen.reduce((s, o) => s + o.weight, 0);
  const prot = chosen.reduce((s, o) => s + o.protection, 0);
  const meter = (ok, text) => <span style={{ color: ok ? (T.green || '#7ad0a8') : '#e59b9b', font: "600 12px 'JetBrains Mono', monospace" }}>{text}</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {groups.map((g) => (
        <div key={g.id}>
          <p style={{ color: T.muted2, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.08em', margin: '0 0 6px' }}>{g.label}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {g.options.map((o) => {
              const on = picks[g.id] === o.id;
              return (
                <button key={o.id} onClick={() => pick(g.id, o.id)} style={{
                  cursor: 'pointer', padding: '8px 12px', borderRadius: 10, textAlign: 'left',
                  background: on ? 'rgba(242,199,121,.14)' : T.panel, border: `1px solid ${on ? T.gold : T.line2}`,
                  color: T.ink, font: "500 13px 'Instrument Sans'",
                }}>{o.name}<br /><span style={{ color: T.muted2, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>${o.cost} · {o.weight}g · shield {o.protection}</span></button>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', borderTop: `1px solid ${T.line2}`, paddingTop: 10 }}>
        {meter(cost <= cfg.budget, `cost ${cost}/${cfg.budget}`)}
        {meter(weight <= cfg.maxWeight, `weight ${weight}/${cfg.maxWeight}g`)}
        {meter(prot >= cfg.minProtection, `shield ${prot}≥${cfg.minProtection}`)}
      </div>
    </div>
  );
}

// Weighted delivery routing (Social Impact Lab wk22): build a node route per round from an
// edge list, visiting the delivery nodes in order within each round's time budget and open
// edges. No hidden solution — the server checks each walk. answer = { paths:[[round1],[round2]] }.
function RouteGraphGame({ cfg, onAnswer }) {
  const rounds = cfg.rounds || [];
  const edges = cfg.edges || [];
  const [paths, setPaths] = useState(rounds.map((r) => [r.start]));
  const closedKey = (a, b) => [a, b].sort().join('|');
  const edgeW = (a, b, closed) => {
    if (closed.some((e) => closedKey(e[0], e[1]) === closedKey(a, b))) return null;
    const e = edges.find((x) => closedKey(x.a, x.b) === closedKey(a, b));
    return e ? e.w : null;
  };
  const cost = (p, closed) => p.slice(1).reduce((s, n, i) => s + (edgeW(p[i], n, closed) || 0), 0);
  const emit = (next) => {
    const done = next.every((p, i) => p[p.length - 1] && rounds[i].deliver.every((d) => p.includes(d)) && p.length > 1);
    onAnswer(done ? { paths: next } : null);
  };
  const extend = (ri, node) => {
    const p = paths[ri]; const closed = rounds[ri].closed || [];
    const idx = p.indexOf(node);
    let np;
    if (idx !== -1 && idx !== 0 && idx === p.length - 1) np = p.slice(0, -1); // tap the tip to backtrack
    else if (edgeW(p[p.length - 1], node, closed) != null) np = [...p, node];
    else return;
    if (np.length === 0) np = [rounds[ri].start];
    const next = paths.map((x, i) => (i === ri ? np : x));
    setPaths(next); emit(next);
  };
  const nodes = Array.from(new Set(edges.flatMap((e) => [e.a, e.b]).concat(rounds.map((r) => r.start))));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ color: T.muted2, fontSize: 11.5, fontFamily: "'JetBrains Mono', monospace" }}>
        Edges: {edges.map((e) => `${e.a}–${e.b}:${e.w}`).join('   ')}
      </div>
      {rounds.map((r, ri) => {
        const closed = r.closed || [];
        const c = cost(paths[ri], closed);
        const ok = c <= r.budget && r.deliver.every((d) => paths[ri].includes(d));
        return (
          <div key={ri} style={{ border: `1px solid ${T.line2}`, borderRadius: 12, padding: '10px 12px' }}>
            <p style={{ color: T.ink, fontSize: 13, margin: '0 0 8px', fontWeight: 600 }}>
              Round {ri + 1} — deliver {r.deliver.join(' → ')} within {r.budget}{closed.length ? `  ·  closed: ${closed.map((e) => `${e[0]}–${e[1]}`).join(', ')}` : ''}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {nodes.map((n) => (
                <button key={n} onClick={() => extend(ri, n)} style={{
                  cursor: 'pointer', padding: '6px 11px', borderRadius: 999,
                  background: paths[ri].includes(n) ? 'rgba(242,199,121,.16)' : T.panel,
                  border: `1px solid ${paths[ri].includes(n) ? T.gold : T.line2}`, color: T.ink, font: "600 12px 'JetBrains Mono', monospace",
                }}>{n}</button>
              ))}
            </div>
            <p style={{ margin: 0, font: "600 12px 'JetBrains Mono', monospace", color: ok ? (T.green || '#7ad0a8') : '#e59b9b' }}>
              {paths[ri].join(' → ')}   ({c}/{r.budget})
            </p>
          </div>
        );
      })}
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

// Gravity Breaker (Techverse wk2, engine 'gravity'): a physics platformer. The student
// tunes movement speed / jump power / gravity, then plays across 3 premade levels with
// wider gaps + higher exits. Default physics can't clear level 1 — they must change the
// rules (Reframe & Run). Completion = reach the exit on every level; reported to /play,
// which grants XP when `cleared` covers all levels (no server-side physics validation).
const GRAVITY_W = 640, GRAVITY_H = 320, GP = 22; // logical canvas + player size
const GRAVITY_LEVELS = [
  { start: { x: 18, y: 250, w: 172 }, exit: { x: 326, y: 250, w: 296 } }, // gap ~136, flat
  { start: { x: 18, y: 256, w: 150 }, exit: { x: 384, y: 224, w: 238 } }, // gap ~216, +32 rise
  { start: { x: 18, y: 272, w: 128 }, exit: { x: 452, y: 198, w: 188 } }, // gap ~306, +74 rise
];
const GRAVITY_DEFAULTS = { speed: 4, jump: 7, gravity: 0.8 };
const GRAVITY_RANGES = { speed: [2, 8, 1], jump: [6, 16, 1], gravity: [0.3, 1.0, 0.1] };

function GravityGame({ cfg, onAnswer }) {
  const LEVELS = Array.isArray(cfg.levels) && cfg.levels.length ? cfg.levels : GRAVITY_LEVELS;
  const total = LEVELS.length;
  const [params, setParams] = useState({ ...GRAVITY_DEFAULTS, ...(cfg.defaults || {}) });
  const [levelIdx, setLevelIdx] = useState(0);
  const [cleared, setCleared] = useState(() => LEVELS.map(() => false));
  const [msg, setMsg] = useState('Default physics can’t clear the gap. Adjust a slider, then play.');
  const canvasRef = useRef(null);
  const paramsRef = useRef(params);
  const levelRef = useRef(0);
  const clearedRef = useRef(LEVELS.map(() => false));
  const playerRef = useRef(null);
  const keysRef = useRef({ left: false, right: false, jump: false, face: 1 });

  const resetPlayer = () => {
    const lv = LEVELS[levelRef.current];
    playerRef.current = { x: lv.start.x + 20, y: lv.start.y - GP, vx: 0, vy: 0, onGround: true, plat: 'start', done: false };
  };

  // Mount once: input listeners + the render/physics loop. Reads everything from refs.
  useEffect(() => {
    resetPlayer();
    const down = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) { keysRef.current.left = true; keysRef.current.face = -1; }
      else if (['arrowright', 'd'].includes(k)) { keysRef.current.right = true; keysRef.current.face = 1; }
      else if (['arrowup', 'w', ' '].includes(k)) keysRef.current.jump = true;
      else return;
      e.preventDefault();
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) keysRef.current.left = false;
      else if (['arrowright', 'd'].includes(k)) keysRef.current.right = false;
      else if (['arrowup', 'w', ' '].includes(k)) keysRef.current.jump = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);

    let raf;
    const loop = () => {
      const lv = LEVELS[levelRef.current];
      const p = playerRef.current;
      const pr = paramsRef.current;
      const k = keysRef.current;
      if (p && lv && !p.done) {
        const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
        p.vx = dir * pr.speed;
        if (k.jump && p.onGround) { p.vy = -pr.jump; p.onGround = false; }
        p.vy = Math.min(16, p.vy + pr.gravity);
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = 0;
        if (p.x > GRAVITY_W - GP) p.x = GRAVITY_W - GP;
        // Land on a platform top (only while descending).
        p.onGround = false;
        for (const [name, plat] of [['start', lv.start], ['exit', lv.exit]]) {
          const withinX = p.x + GP > plat.x && p.x < plat.x + plat.w;
          if (withinX && p.vy >= 0 && p.y + GP >= plat.y && p.y + GP <= plat.y + 24) {
            p.y = plat.y - GP; p.vy = 0; p.onGround = true; p.plat = name;
          }
        }
        if (p.y > GRAVITY_H + 60) { resetPlayer(); setMsg('Fell into the gap — tune jump power or gravity and try again.'); }
        if (p.onGround && p.plat === 'exit' && !p.done) {
          p.done = true;
          const idx = levelRef.current;
          const next = [...clearedRef.current]; next[idx] = true;
          clearedRef.current = next; setCleared(next);
          if (next.every(Boolean)) {
            onAnswer({ cleared: next, levels: total, settings: { ...pr } });
            setMsg('All levels cleared! Hit “Check my answer” to finish.');
          } else {
            setMsg(`Level ${idx + 1} cleared!`);
            setTimeout(() => { levelRef.current = idx + 1; setLevelIdx(idx + 1); resetPlayer(); }, 700);
          }
        }
      }
      // ---- render ----
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, GRAVITY_W, GRAVITY_H);
        ctx.fillStyle = '#07141a'; ctx.fillRect(0, 0, GRAVITY_W, GRAVITY_H);
        const plat = (r, isExit) => {
          ctx.fillStyle = isExit ? 'rgba(242,199,121,.22)' : 'rgba(186,221,229,.16)';
          ctx.fillRect(r.x, r.y, r.w, 14);
          ctx.fillStyle = isExit ? '#f2c779' : 'rgba(186,221,229,.5)';
          ctx.fillRect(r.x, r.y, r.w, 3);
        };
        plat(lv.start, false); plat(lv.exit, true);
        // exit flag
        ctx.fillStyle = '#18c58a';
        ctx.fillRect(lv.exit.x + lv.exit.w - 26, lv.exit.y - 30, 3, 30);
        ctx.beginPath(); ctx.moveTo(lv.exit.x + lv.exit.w - 23, lv.exit.y - 30);
        ctx.lineTo(lv.exit.x + lv.exit.w - 6, lv.exit.y - 24);
        ctx.lineTo(lv.exit.x + lv.exit.w - 23, lv.exit.y - 18); ctx.closePath(); ctx.fill();
        // predicted jump arc (guidance) while grounded
        if (p && p.onGround && !p.done) {
          let sx = p.x + GP / 2, sy = p.y + GP / 2, svx = pr.speed * (k.face || 1), svy = -pr.jump;
          ctx.fillStyle = 'rgba(242,199,121,.35)';
          for (let i = 0; i < 26; i++) { svy = Math.min(16, svy + pr.gravity); sx += svx; sy += svy; if (i % 2 === 0) { ctx.beginPath(); ctx.arc(sx, sy, 1.6, 0, 7); ctx.fill(); } }
        }
        // player
        if (p) { ctx.fillStyle = p.done ? '#18c58a' : '#f2c779'; ctx.fillRect(p.x, p.y, GP, GP); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { paramsRef.current = params; }, [params]);

  const touch = (key, v) => () => { if (key === 'jump') keysRef.current.jump = v; else { keysRef.current[key] = v; keysRef.current.face = key === 'left' ? -1 : 1; } };
  const restart = () => { resetPlayer(); playerRef.current.done = false; setMsg('Level restarted.'); };
  const toDefaults = () => setParams({ ...GRAVITY_DEFAULTS, ...(cfg.defaults || {}) });
  const slider = (key, label) => {
    const [min, max, step] = GRAVITY_RANGES[key];
    return (
      <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 150px' }}>
        <span style={{ font: "600 11px 'Space Grotesk'", letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted2 }}>{label}: <b style={{ color: T.gold }}>{params[key]}</b></span>
        <input type="range" min={min} max={max} step={step} value={params[key]}
          onChange={(e) => setParams((s) => ({ ...s, [key]: Number(e.target.value) }))}
          style={{ accentColor: '#f2c779', width: '100%' }} />
      </label>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ font: "700 13px 'Space Grotesk'", color: T.ink }}>Level {levelIdx + 1} / {total}</span>
        {cleared.map((c, i) => (
          <span key={i} style={{ width: 20, height: 20, borderRadius: 6, display: 'grid', placeItems: 'center', font: '700 11px monospace',
            background: c ? '#18c58a' : T.panel2, color: c ? '#071116' : T.muted2, border: `1px solid ${c ? '#18c58a' : T.line2}` }}>{c ? '✓' : i + 1}</span>
        ))}
      </div>
      <canvas ref={canvasRef} width={GRAVITY_W} height={GRAVITY_H}
        style={{ width: '100%', maxWidth: GRAVITY_W, aspectRatio: `${GRAVITY_W}/${GRAVITY_H}`, borderRadius: 12, border: `1px solid ${T.line2}`, background: '#07141a', touchAction: 'none' }} />
      <p style={{ margin: 0, fontSize: 13, color: T.muted }}>{msg}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onPointerDown={touch('left', true)} onPointerUp={touch('left', false)} onPointerLeave={touch('left', false)} style={arrowBtn}>◀</button>
        <button onPointerDown={touch('right', true)} onPointerUp={touch('right', false)} onPointerLeave={touch('right', false)} style={arrowBtn}>▶</button>
        <button onPointerDown={touch('jump', true)} onPointerUp={touch('jump', false)} onPointerLeave={touch('jump', false)}
          style={{ ...arrowBtn, width: 'auto', padding: '0 16px', background: 'rgba(242,199,121,.14)', borderColor: T.gold, color: T.gold }}>Jump</button>
        <button onClick={restart} style={{ ...arrowBtn, width: 'auto', padding: '0 12px', fontSize: 12 }}>Restart level</button>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        {slider('speed', 'Move speed')}
        {slider('jump', 'Jump power')}
        {slider('gravity', 'Gravity')}
        <button onClick={toDefaults} style={{ ...arrowBtn, width: 'auto', padding: '0 12px', fontSize: 12, height: 32 }}>Reset defaults</button>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>Keys: ← → or A/D to move, Space/↑ to jump. On touch, use the buttons. Change one variable at a time and watch the dotted arc.</p>
    </div>
  );
}

// Pong 2.0 (wk7, "Game remix"): the starter is unfair. The student balances it — equal
// paddle speeds, a playable ball speed, point-reset ON — then rallies 5 returns. Reports
// { paddlesEqual, ballOk, resetOk, rally } to /play.
function PongGame({ cfg, onAnswer }) {
  const W = 620, H = 360, PW = 12, PH = 70, R = 8;
  const [speeds, setSpeeds] = useState({ left: 5, right: 5, ball: 5 });
  const [resetOn, setResetOn] = useState(true);
  const [rally, setRally] = useState(0);
  const [msg, setMsg] = useState('Balance the game, then rally 5 returns.');
  const cv = useRef(null), st = useRef(null), cfgRef = useRef({ speeds, resetOn }), keys = useRef({ up: false, down: false });
  useEffect(() => { cfgRef.current = { speeds, resetOn }; }, [speeds, resetOn]);
  const serve = (dir) => ({ x: W / 2, y: H / 2, vx: dir * cfgRef.current.speeds.ball, vy: (Math.random() * 2 - 1) * 3 });
  useEffect(() => {
    st.current = { ly: H / 2 - PH / 2, ry: H / 2 - PH / 2, ball: serve(1), run: 0 };
    const kd = (e) => { const k = e.key.toLowerCase(); if (['arrowup', 'w'].includes(k)) { keys.current.up = true; e.preventDefault(); } if (['arrowdown', 's'].includes(k)) { keys.current.down = true; e.preventDefault(); } };
    const ku = (e) => { const k = e.key.toLowerCase(); if (['arrowup', 'w'].includes(k)) keys.current.up = false; if (['arrowdown', 's'].includes(k)) keys.current.down = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let raf, done = false;
    const loop = () => {
      const s = st.current, c = cfgRef.current;
      s.ly += (keys.current.down ? 1 : 0) * c.speeds.left - (keys.current.up ? 1 : 0) * c.speeds.left;
      s.ly = Math.max(0, Math.min(H - PH, s.ly));
      // AI tracks ball at its own speed
      const target = s.ball.y - PH / 2;
      s.ry += Math.sign(target - s.ry) * Math.min(c.speeds.right, Math.abs(target - s.ry));
      s.ry = Math.max(0, Math.min(H - PH, s.ry));
      const b = s.ball; b.x += b.vx; b.y += b.vy;
      if (b.y < R || b.y > H - R) b.vy *= -1;
      // left paddle hit → rally++
      if (b.x < PW + R && b.y > s.ly && b.y < s.ly + PH && b.vx < 0) { b.vx = Math.abs(c.speeds.ball); b.vy += (b.y - (s.ly + PH / 2)) * 0.08; s.run += 1; setRally((r) => { const nr = Math.max(r, s.run); if (nr >= 5 && !done) { done = true; onAnswer({ paddlesEqual: c.speeds.left === c.speeds.right, ballOk: c.speeds.ball >= 3 && c.speeds.ball <= 7, resetOk: c.resetOn, rally: nr }); setMsg('5-rally done! Hit “Check my answer”.'); } return nr; }); }
      if (b.x > W - PW - R && b.y > s.ry && b.y < s.ry + PH && b.vx > 0) b.vx = -Math.abs(c.speeds.ball);
      if (b.x < 0 || b.x > W) { s.run = 0; s.ball = c.resetOn ? serve(b.x < 0 ? 1 : -1) : { ...b, x: W / 2, y: H / 2 }; }
      const g = cv.current && cv.current.getContext('2d');
      if (g) { g.fillStyle = '#07141a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(186,221,229,.2)'; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]); g.fillStyle = '#f2c779'; g.fillRect(4, s.ly, PW, PH); g.fillStyle = '#18c58a'; g.fillRect(W - PW - 4, s.ry, PW, PH); g.fillStyle = '#e8f6f8'; g.beginPath(); g.arc(b.x, b.y, R, 0, 7); g.fill(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const sld = (key, label, min, max) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 130px' }}>
      <span style={{ font: "600 11px 'Space Grotesk'", letterSpacing: '.05em', textTransform: 'uppercase', color: T.muted2 }}>{label}: <b style={{ color: T.gold }}>{speeds[key]}</b></span>
      <input type="range" min={min} max={max} value={speeds[key]} onChange={(e) => setSpeeds((s) => ({ ...s, [key]: Number(e.target.value) }))} style={{ accentColor: '#f2c779' }} />
    </label>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ font: "700 13px 'Space Grotesk'", color: T.ink }}>Rally: <b style={{ color: rally >= 5 ? '#18c58a' : T.gold }}>{rally} / 5</b></span>
        <span style={{ fontSize: 12, color: speeds.left === speeds.right ? '#18c58a' : '#ff9a9a' }}>{speeds.left === speeds.right ? '✓ paddles balanced' : '✗ paddles unequal'}</span>
      </div>
      <canvas ref={cv} width={W} height={H} style={{ width: '100%', maxWidth: W, aspectRatio: `${W}/${H}`, borderRadius: 12, border: `1px solid ${T.line2}`, touchAction: 'none' }} />
      <p style={{ margin: 0, fontSize: 13, color: T.muted }}>{msg}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onPointerDown={() => { keys.current.up = true; }} onPointerUp={() => { keys.current.up = false; }} onPointerLeave={() => { keys.current.up = false; }} style={arrowBtn}>▲</button>
        <button onPointerDown={() => { keys.current.down = true; }} onPointerUp={() => { keys.current.down = false; }} onPointerLeave={() => { keys.current.down = false; }} style={arrowBtn}>▼</button>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        {sld('left', 'Your paddle', 3, 9)}{sld('right', 'Opponent paddle', 3, 9)}{sld('ball', 'Ball speed', 3, 9)}
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, color: T.ink }}><input type="checkbox" checked={resetOn} onChange={(e) => setResetOn(e.target.checked)} style={{ accentColor: '#f2c779' }} />Reset ball after each point</label>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>↑ ↓ / W S to move. Make it fair (equal paddles, ball 3–7, reset on), then rally 5 returns.</p>
    </div>
  );
}

// Infinite Runner (wk16, "Visual coding game"): student sets the obstacle spawn interval
// and a capped difficulty ramp, then survives the run. Reports { survived, spawnOk, capOk }.
function RunnerGame({ cfg, onAnswer }) {
  const W = 620, H = 300, GND = 250, PS = 26, TARGET = 8;
  const [spawn, setSpawn] = useState(90), [cap, setCap] = useState(7);
  const [score, setScore] = useState(0), [best, setBest] = useState(0), [msg, setMsg] = useState('Set a fair spawn interval and difficulty cap, then survive 8 obstacles.');
  const cv = useRef(null), st = useRef(null), ref = useRef({ spawn, cap }), jump = useRef(false);
  useEffect(() => { ref.current = { spawn, cap }; }, [spawn, cap]);
  useEffect(() => {
    st.current = { px: 80, py: GND - PS, vy: 0, obs: [], t: 0, speed: 4, passed: 0, dead: false };
    const kd = (e) => { if ([' ', 'arrowup', 'w'].includes(e.key.toLowerCase())) { jump.current = true; e.preventDefault(); } };
    window.addEventListener('keydown', kd);
    let raf, done = false;
    const loop = () => {
      const s = st.current, c = ref.current;
      if (!s.dead) {
        if (jump.current && s.py >= GND - PS) s.vy = -11; jump.current = false;
        s.vy += 0.6; s.py = Math.min(GND - PS, s.py + s.vy);
        s.t += 1; s.speed = Math.min(c.cap, 4 + s.passed * 0.25);
        if (s.t % c.spawn === 0) s.obs.push({ x: W, w: 16 + Math.random() * 10, h: 22 + Math.random() * 18 });
        s.obs.forEach((o) => { o.x -= s.speed; });
        s.obs = s.obs.filter((o) => { if (o.x + o.w < 0) { s.passed += 1; setScore((v) => Math.max(v, s.passed)); return false; } return true; });
        for (const o of s.obs) { if (80 + PS > o.x && 80 < o.x + o.w && s.py + PS > GND - o.h) { s.dead = true; setBest((b) => Math.max(b, s.passed)); setMsg(`Hit an obstacle at ${s.passed}. Adjust and run again.`); setTimeout(() => { st.current = { px: 80, py: GND - PS, vy: 0, obs: [], t: 0, speed: 4, passed: 0, dead: false }; setScore(0); }, 900); break; } }
        if (s.passed >= TARGET && !done) { done = true; onAnswer({ survived: s.passed, spawnOk: c.spawn >= 55 && c.spawn <= 120, capOk: c.cap <= 8 }); setMsg('Survived! Hit “Check my answer”.'); }
      }
      const g = cv.current && cv.current.getContext('2d');
      if (g) { g.fillStyle = '#07141a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(186,221,229,.3)'; g.beginPath(); g.moveTo(0, GND); g.lineTo(W, GND); g.stroke(); g.fillStyle = '#f2c779'; g.fillRect(s.px, s.py, PS, PS); g.fillStyle = '#18c58a'; s.obs.forEach((o) => g.fillRect(o.x, GND - o.h, o.w, o.h)); g.fillStyle = T.gold; g.font = "700 14px monospace"; g.fillText(`${s.passed}/${TARGET}`, W - 60, 24); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ font: "700 13px 'Space Grotesk'", color: T.ink }}>Cleared: <b style={{ color: score >= TARGET ? '#18c58a' : T.gold }}>{score} / {TARGET}</b> · best {best}</div>
      <canvas ref={cv} width={W} height={H} onPointerDown={() => { jump.current = true; }} style={{ width: '100%', maxWidth: W, aspectRatio: `${W}/${H}`, borderRadius: 12, border: `1px solid ${T.line2}`, touchAction: 'none', cursor: 'pointer' }} />
      <p style={{ margin: 0, fontSize: 13, color: T.muted }}>{msg}</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 160px' }}><span style={{ font: "600 11px 'Space Grotesk'", textTransform: 'uppercase', color: T.muted2 }}>Spawn interval: <b style={{ color: T.gold }}>{spawn}f</b></span><input type="range" min={40} max={140} value={spawn} onChange={(e) => setSpawn(Number(e.target.value))} style={{ accentColor: '#f2c779' }} /></label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 160px' }}><span style={{ font: "600 11px 'Space Grotesk'", textTransform: 'uppercase', color: T.muted2 }}>Speed cap: <b style={{ color: T.gold }}>{cap}</b></span><input type="range" min={5} max={12} value={cap} onChange={(e) => setCap(Number(e.target.value))} style={{ accentColor: '#f2c779' }} /></label>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>Tap / Space to jump. Too-small a spawn interval is unfair; keep the cap sensible so it stays playable.</p>
    </div>
  );
}

// Recommendation Engine (wk17, "Ranking simulator"): tune relevance / recency / diversity
// weights so every profile's top-5 feed is varied, relevant and fresh. Reports
// { profilesPassed } once all three profiles meet the goals.
const RANK_ITEMS = [
  { id: 'a', t: 'news', rel: 92, rec: 95 }, { id: 'b', t: 'news', rel: 88, rec: 40 },
  { id: 'c', t: 'news', rel: 80, rec: 20 }, { id: 'd', t: 'music', rel: 85, rec: 90 },
  { id: 'e', t: 'music', rel: 70, rec: 55 }, { id: 'f', t: 'music', rel: 62, rec: 15 },
  { id: 'g', t: 'sport', rel: 90, rec: 88 }, { id: 'h', t: 'sport', rel: 66, rec: 45 },
  { id: 'i', t: 'sport', rel: 58, rec: 10 }, { id: 'j', t: 'science', rel: 84, rec: 92 },
  { id: 'k', t: 'science', rel: 72, rec: 50 }, { id: 'l', t: 'science', rel: 64, rec: 25 },
];
const RANK_PROFILES = [
  { name: 'Aria', aff: { news: 1.1, music: 1, sport: 0.8, science: 1 } },
  { name: 'Ben', aff: { news: 0.9, music: 0.9, sport: 1.2, science: 1 } },
  { name: 'Cleo', aff: { news: 1, music: 1, sport: 0.9, science: 1.2 } },
];
function rankFeed(items, prof, w) {
  const pool = items.map((it) => ({ it, rel: it.rel * (prof.aff[it.t] ?? 1), rec: it.rec }));
  const picked = [], tc = {};
  while (picked.length < 5 && pool.length) {
    let bi = 0, bs = -1e9;
    pool.forEach((e, i) => { const pen = (tc[e.it.t] || 0) * w.div * 55; const sc = w.rel * e.rel + w.rec * e.rec - pen; if (sc > bs) { bs = sc; bi = i; } });
    const e = pool.splice(bi, 1)[0]; picked.push(e); tc[e.it.t] = (tc[e.it.t] || 0) + 1;
  }
  return picked;
}
const rankMetrics = (picked) => ({
  topics: new Set(picked.map((e) => e.it.t)).size,
  avgRel: Math.round(picked.reduce((s, e) => s + e.it.rel, 0) / (picked.length || 1)),
  recent: picked.filter((e) => e.it.rec >= 70).length,
});
function RankGame({ cfg, onAnswer }) {
  const items = cfg.items || RANK_ITEMS, profiles = cfg.profiles || RANK_PROFILES;
  const [w, setW] = useState({ rel: 60, rec: 25, div: 15 });
  const sum = w.rel + w.rec + w.div;
  const norm = { rel: w.rel / sum, rec: w.rec / sum, div: w.div / sum };
  const results = profiles.map((p) => { const feed = rankFeed(items, p, norm); const m = rankMetrics(feed); return { p, feed, m, pass: m.topics >= 3 && m.avgRel >= 60 && m.recent >= 1 }; });
  const passed = results.filter((r) => r.pass).length;
  useEffect(() => { if (passed === profiles.length) onAnswer({ profilesPassed: passed, weights: w }); else onAnswer(null); }, [passed]); // eslint-disable-line
  const sld = (k, label) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 150px' }}>
      <span style={{ font: "600 11px 'Space Grotesk'", textTransform: 'uppercase', color: T.muted2 }}>{label}: <b style={{ color: T.gold }}>{Math.round(norm[k] * 100)}%</b></span>
      <input type="range" min={0} max={100} value={w[k]} onChange={(e) => setW((s) => ({ ...s, [k]: Number(e.target.value) }))} style={{ accentColor: '#f2c779' }} />
    </label>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        {sld('rel', 'Relevance')}{sld('rec', 'Recency')}{sld('div', 'Diversity')}
      </div>
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
        {results.map((r) => (
          <div key={r.p.name} style={{ background: T.panel2, border: `1px solid ${r.pass ? '#18c58a' : T.line2}`, borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ color: T.ink, font: "700 14px 'Space Grotesk'" }}>{r.p.name}</b><span style={{ color: r.pass ? '#18c58a' : '#ff9a9a', fontSize: 12 }}>{r.pass ? '✓' : '✗'}</span></div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', margin: '8px 0' }}>{r.feed.map((e, i) => <span key={i} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 6, background: T.panel, color: T.muted, border: `1px solid ${T.line2}` }}>{e.it.t}</span>)}</div>
            <div style={{ fontSize: 11.5, color: T.muted2 }}>topics {r.m.topics}/≥3 · rel {r.m.avgRel}/≥60 · recent {r.m.recent}/≥1</div>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, fontSize: 13, color: passed === profiles.length ? '#18c58a' : T.muted }}>{passed === profiles.length ? 'All profiles balanced! Hit “Check my answer”.' : `${passed}/${profiles.length} profiles meet the goals — raise diversity for more topics, keep relevance high.`}</p>
    </div>
  );
}

// App Foundry (wk32, "Visual app builder"): a working task planner. The student exercises
// the logic — add 3, complete 2, delete 1, then reload to confirm saved state. Reports
// { add, complete, del, persist }.
function AppBuildGame({ cfg, onAnswer }) {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState('');
  const [tally, setTally] = useState({ add: 0, complete: 0, del: 0, persist: false });
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    const t = { ...tally };
    const ok = t.add >= 3 && t.complete >= 2 && t.del >= 1 && t.persist;
    onAnswer(ok ? { add: t.add >= 3, complete: t.complete >= 2, del: t.del >= 1, persist: t.persist } : null);
  }, [tally]); // eslint-disable-line
  const add = () => { if (!text.trim()) return; setTasks((a) => [...a, { id: Date.now(), text: text.trim(), done: false }]); setTally((t) => ({ ...t, add: t.add + 1 })); setText(''); };
  const toggle = (id) => setTasks((a) => a.map((x) => { if (x.id === id && !x.done) setTally((t) => ({ ...t, complete: t.complete + 1 })); return x.id === id ? { ...x, done: !x.done } : x; }));
  const del = (id) => { setTasks((a) => a.filter((x) => x.id !== id)); setTally((t) => ({ ...t, del: t.del + 1 })); };
  const done = tasks.filter((x) => x.done).length, pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const saveReload = () => { setSaved(tasks); setTally((t) => ({ ...t, persist: true })); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 14, padding: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="New task…" style={{ flex: 1, background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '9px 12px' }} />
        <button onClick={add} style={{ ...arrowBtn, width: 'auto', padding: '0 16px', background: 'rgba(242,199,121,.14)', borderColor: T.gold, color: T.gold }}>Add</button>
      </div>
      <div style={{ height: 8, borderRadius: 6, background: T.panel2, overflow: 'hidden' }}><div style={{ height: '100%', width: `${pct}%`, background: '#18c58a', transition: 'width .3s' }} /></div>
      <div style={{ fontSize: 12, color: T.muted2 }}>{done}/{tasks.length} done · {pct}%</div>
      {tasks.length === 0 ? <p style={{ color: T.muted2, fontSize: 13, textAlign: 'center', margin: '8px 0' }}>No tasks yet — add three to begin.</p> : tasks.map((x) => (
        <div key={x.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 10, padding: '8px 10px' }}>
          <input type="checkbox" checked={x.done} onChange={() => toggle(x.id)} style={{ accentColor: '#18c58a' }} />
          <span style={{ flex: 1, fontSize: 14, color: x.done ? T.muted2 : T.ink, textDecoration: x.done ? 'line-through' : 'none' }}>{x.text}</span>
          <button onClick={() => del(x.id)} style={{ ...arrowBtn, width: 'auto', padding: '0 10px', fontSize: 12 }}>Delete</button>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={saveReload} style={{ ...arrowBtn, width: 'auto', padding: '0 14px', fontSize: 12.5, height: 34 }}>Save &amp; reload</button>
        {tally.persist && <span style={{ fontSize: 12, color: '#18c58a' }}>✓ reloaded from saved state ({saved?.length ?? 0} tasks)</span>}
      </div>
      <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>Goal: add 3 tasks, complete 2, delete 1, then Save &amp; reload to confirm it persists.</p>
    </div>
  );
}

// Automation Factory (wk33, "Systems builder"): wire the size scanner to the routing gate
// (small→A, large→B), then run the batch and handle a jam safely (Stop → Clear → Resume
// without losing a parcel). Reports { routed, jamStopped, resumedSafe }.
const FACTORY_PARCELS = ['S', 'L', 'S', 'L', 'L', 'S', 'S', 'L'];
function FactoryGame({ cfg, onAnswer }) {
  const parcels = cfg.parcels || FACTORY_PARCELS;
  const [routeSmall, setRouteSmall] = useState('A');
  const [routeLarge, setRouteLarge] = useState('B');
  const [idx, setIdx] = useState(-1);
  const [phase, setPhase] = useState('idle'); // idle|running|jam|stopped|cleared|done
  const [lanes, setLanes] = useState({ A: 0, B: 0 });
  const [routedOk, setRoutedOk] = useState(0);
  const [stats, setStats] = useState({ jamStopped: false, resumedSafe: false });
  const timer = useRef(null);
  const JAM_AT = 4;
  const expected = (sz) => (sz === 'S' ? 'A' : 'B');
  const stop = () => { clearInterval(timer.current); };
  useEffect(() => () => stop(), []);
  useEffect(() => {
    if (phase === 'done') {
      const ok = routedOk === parcels.length && stats.jamStopped && stats.resumedSafe;
      onAnswer(ok ? { routed: routedOk, jamStopped: true, resumedSafe: true } : null);
    } else onAnswer(null);
  }, [phase, routedOk, stats]); // eslint-disable-line
  const step = () => {
    setIdx((i) => {
      const next = i + 1;
      if (next >= parcels.length) { stop(); setPhase('done'); return i; }
      if (next === JAM_AT) { stop(); setPhase('jam'); return next; }
      const sz = parcels[next]; const lane = sz === 'S' ? routeSmall : routeLarge;
      setLanes((l) => ({ ...l, [lane]: l[lane] + 1 }));
      if (lane === expected(sz)) setRoutedOk((r) => r + 1);
      return next;
    });
  };
  const run = () => { setIdx(-1); setLanes({ A: 0, B: 0 }); setRoutedOk(0); setStats({ jamStopped: false, resumedSafe: false }); setPhase('running'); timer.current = setInterval(step, 650); };
  const resume = () => { setPhase('running'); timer.current = setInterval(step, 650); };
  const onStop = () => { setStats((s) => ({ ...s, jamStopped: true })); setPhase('stopped'); };
  const onClear = () => { setStats((s) => ({ ...s, resumedSafe: true })); setPhase('cleared'); };
  const sel = (v, set, lbl) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}><span style={{ font: "600 11px 'Space Grotesk'", textTransform: 'uppercase', color: T.muted2 }}>{lbl}</span>
      <select value={v} onChange={(e) => set(e.target.value)} disabled={phase !== 'idle' && phase !== 'done'} style={{ background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 8, color: T.ink, padding: '6px 10px' }}><option value="A">Lane A</option><option value="B">Lane B</option></select></label>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        {sel(routeSmall, setRouteSmall, 'Small parcel →')}{sel(routeLarge, setRouteLarge, 'Large parcel →')}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {parcels.map((sz, i) => (
          <span key={i} style={{ width: 34, height: 34, borderRadius: 8, display: 'grid', placeItems: 'center', font: '700 13px monospace',
            background: i === idx ? (phase === 'jam' ? '#ff9a9a' : T.gold) : T.panel2, color: i === idx ? '#071116' : (i < idx ? T.muted2 : T.ink),
            border: `1px solid ${sz === 'S' ? T.line2 : T.gold2}`, opacity: i < idx ? 0.5 : 1 }}>{sz}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14 }}>
        <div style={{ flex: 1, background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 10, padding: 10, textAlign: 'center' }}><b style={{ color: T.gold }}>Lane A</b><div style={{ font: "700 20px monospace", color: T.ink }}>{lanes.A}</div></div>
        <div style={{ flex: 1, background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 10, padding: 10, textAlign: 'center' }}><b style={{ color: '#18c58a' }}>Lane B</b><div style={{ font: "700 20px monospace", color: T.ink }}>{lanes.B}</div></div>
      </div>
      {phase === 'jam' && <p style={{ margin: 0, color: '#ff9a9a', fontWeight: 700 }}>⚠ JAM detected — press Stop, clear it, then resume.</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(phase === 'idle' || phase === 'done') && <button onClick={run} style={{ ...arrowBtn, width: 'auto', padding: '0 16px', background: 'rgba(242,199,121,.14)', borderColor: T.gold, color: T.gold }}>Run batch</button>}
        {phase === 'jam' && <button onClick={onStop} style={{ ...arrowBtn, width: 'auto', padding: '0 16px', borderColor: '#ff9a9a', color: '#ff9a9a' }}>Stop line</button>}
        {phase === 'stopped' && <button onClick={onClear} style={{ ...arrowBtn, width: 'auto', padding: '0 16px' }}>Clear jam</button>}
        {phase === 'cleared' && <button onClick={resume} style={{ ...arrowBtn, width: 'auto', padding: '0 16px', background: 'rgba(24,197,138,.14)', borderColor: '#18c58a', color: '#18c58a' }}>Resume safely</button>}
      </div>
      <p style={{ margin: 0, fontSize: 13, color: phase === 'done' && routedOk === parcels.length && stats.resumedSafe ? '#18c58a' : T.muted }}>
        {phase === 'done' ? (routedOk === parcels.length && stats.resumedSafe ? 'All parcels routed and jam cleared safely! Hit “Check my answer”.' : `Routed ${routedOk}/${parcels.length} correctly — check the gate rule and jam handling, then run again.`) : `Routed correctly: ${routedOk}/${parcels.length}`}
      </p>
    </div>
  );
}

// Robot League (wk48, "Programmable strategy game"): assign distinct roles, enable passing
// and boundary logic, then run a 2v2 drill. Reports { moveOk, roleOk, passOk, goalOk }.
function RobotsGame({ cfg, onAnswer }) {
  const W = 600, H = 300;
  const [r1, setR1] = useState('attacker'), [r2, setR2] = useState('support');
  const [pass, setPass] = useState(true), [bound, setBound] = useState(true);
  const [phase, setPhase] = useState('idle'); const [log, setLog] = useState([]);
  const cv = useRef(null), anim = useRef(null);
  const roleOk = r1 !== r2;
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const run = () => {
    setPhase('running'); setLog([]);
    const valid = roleOk && bound;
    const a = { x: 120, y: 150 }, b = { x: 120, y: 210 }, ball = { x: 140, y: 150 }, goal = { x: W - 20, y: 150 };
    const opp = [{ x: 420, y: 120 }, { x: 440, y: 200 }];
    let t = 0, passed = false, scored = false; const flags = { moveOk: false, roleOk, passOk: false, goalOk: false };
    const draw = () => {
      const g = cv.current && cv.current.getContext('2d'); if (!g) return;
      g.fillStyle = '#07141a'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(186,221,229,.25)'; g.strokeRect(10, 10, W - 20, H - 20);
      g.fillStyle = 'rgba(24,197,138,.25)'; g.fillRect(W - 16, 110, 10, 80);
      opp.forEach((o) => { g.fillStyle = '#5a7d88'; g.beginPath(); g.arc(o.x, o.y, 12, 0, 7); g.fill(); });
      g.fillStyle = '#f2c779'; [a, b].forEach((r) => { g.beginPath(); g.arc(r.x, r.y, 13, 0, 7); g.fill(); });
      g.fillStyle = '#e8f6f8'; g.beginPath(); g.arc(ball.x, ball.y, 6, 0, 7); g.fill();
    };
    const tick = () => {
      t += 1;
      if (valid) {
        // attacker carries ball right; when pressured near opponents, pass to support, who finishes.
        const carrier = (!passed || !pass) ? a : b;
        if (!passed) { a.x += 2.4; ball.x = a.x + 10; ball.y = a.y; b.x += 1.8; b.y = 210 - Math.min(60, t * 0.5); if (pass && a.x > 360 && !passed) { passed = true; flags.passOk = true; setLog((l) => [...l, '↗ Pass from attacker to support']); } }
        else { b.x += 3; ball.x = b.x + 10; ball.y = b.y; if (ball.x >= goal.x - 14 && !scored) { scored = true; flags.goalOk = true; setLog((l) => [...l, '⚽ Goal scored!']); } }
        flags.moveOk = true;
        if (a.x < W - 20 && b.x < W - 20) { /* in bounds */ } else if (bound) { a.x = Math.min(a.x, W - 24); b.x = Math.min(b.x, W - 24); }
      } else {
        // invalid config: robots wander, no coordination
        a.x += Math.sin(t / 10) * 2; b.x += Math.cos(t / 12) * 2; flags.moveOk = true;
      }
      draw();
      if (t < 150 && !(scored)) anim.current = requestAnimationFrame(tick);
      else {
        setPhase('done');
        const ok = flags.moveOk && flags.roleOk && flags.passOk;
        onAnswer(ok ? { moveOk: flags.moveOk, roleOk: flags.roleOk, passOk: flags.passOk, goalOk: flags.goalOk } : null);
        if (!valid) setLog((l) => [...l, roleOk ? 'Enable boundary logic to keep robots in play.' : 'Give the two robots different roles.']);
      }
    };
    draw(); anim.current = requestAnimationFrame(tick);
  };
  const roleSel = (v, set, lbl) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}><span style={{ font: "600 11px 'Space Grotesk'", textTransform: 'uppercase', color: T.muted2 }}>{lbl}</span>
      <select value={v} onChange={(e) => set(e.target.value)} disabled={phase === 'running'} style={{ background: T.panel2, border: `1px solid ${T.line2}`, borderRadius: 8, color: T.ink, padding: '6px 10px' }}><option value="attacker">Attacker</option><option value="support">Support</option></select></label>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '12px 14px' }}>
        {roleSel(r1, setR1, 'Robot 1 role')}{roleSel(r2, setR2, 'Robot 2 role')}
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, color: T.ink }}><input type="checkbox" checked={pass} onChange={(e) => setPass(e.target.checked)} style={{ accentColor: '#f2c779' }} />Pass when pressured</label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, color: T.ink }}><input type="checkbox" checked={bound} onChange={(e) => setBound(e.target.checked)} style={{ accentColor: '#f2c779' }} />Boundary logic</label>
      </div>
      {!roleOk && <p style={{ margin: 0, color: '#ff9a9a', fontSize: 12 }}>The two robots need different roles.</p>}
      <canvas ref={cv} width={W} height={H} style={{ width: '100%', maxWidth: W, aspectRatio: `${W}/${H}`, borderRadius: 12, border: `1px solid ${T.line2}` }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={run} disabled={phase === 'running'} style={{ ...arrowBtn, width: 'auto', padding: '0 16px', background: 'rgba(242,199,121,.14)', borderColor: T.gold, color: T.gold }}>{phase === 'idle' ? 'Run drill' : 'Run again'}</button>
      </div>
      {log.length > 0 && <div style={{ fontSize: 12.5, color: T.muted, display: 'flex', flexDirection: 'column', gap: 2 }}>{log.map((l, i) => <span key={i}>{l}</span>)}</div>}
      <p style={{ margin: 0, fontSize: 12, color: T.muted2 }}>Assign distinct roles, keep passing + boundary on, then run the drill. A completed pass finishes the task; a goal is a bonus.</p>
    </div>
  );
}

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
    (cfg.render && socialEngine(cfg.render)) ? socialEngine(cfg.render)
    : cfg.engine === 'sequence' ? SequenceGame
    : cfg.engine === 'gravity' ? GravityGame
    : cfg.engine === 'pong' ? PongGame
    : cfg.engine === 'runner' ? RunnerGame
    : cfg.engine === 'rank' ? RankGame
    : cfg.engine === 'appbuild' ? AppBuildGame
    : cfg.engine === 'factory' ? FactoryGame
    : cfg.engine === 'robots' ? RobotsGame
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
    : cfg.engine === 'triage' ? TriageGame
    : cfg.engine === 'categorize' ? CategorizeGame
    : cfg.engine === 'quiz' ? QuizGame
    : cfg.engine === 'number' ? NumberGame
    : cfg.engine === 'grid' ? GridGame
    : cfg.engine === 'gridpath' ? GridPathGame
    : cfg.engine === 'package' ? PackageGame
    : cfg.engine === 'routegraph' ? RouteGraphGame
    : cfg.engine === 'choice' ? ChoiceGame
    : null;
  const solved = result?.correct;

  const fallback = (
    <p className="tv-feedback bad" style={{ margin: 0 }}>
      This interactive challenge isn&apos;t available right now. Please refresh — if it keeps happening, let us know and we&apos;ll sort it out.
    </p>
  );

  return (
    <section className="tv-lab">
      <h3 className="tv-sec-label">Interactive challenge</h3>
      {cfg.prompt && <p className="tv-lab-prompt">{cfg.prompt}</p>}

      {!solved && (Engine ? (
        <EngineBoundary fallback={fallback}>
          <Engine cfg={cfg} onAnswer={setAnswer} />
        </EngineBoundary>
      ) : fallback)}

      {result && (
        <p className={`tv-feedback ${result.correct ? 'good' : 'bad'}`}>
          {result.correct ? `✓ Solved! +${result.xpAwarded} XP${result.newBadges?.length ? ` · Badge: ${result.newBadges.join(', ')}` : ''}` : (result.feedback || 'Not quite — try again.')}
          {result.total ? ` (${result.passed}/${result.total})` : ''}
        </p>
      )}

      {!solved && Engine && (
        <button className="tv-action primary" onClick={play} disabled={busy || answer == null}>
          {busy ? 'Checking…' : result ? 'Try again' : 'Check my answer'}
        </button>
      )}
    </section>
  );
}
