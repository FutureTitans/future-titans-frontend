'use client';

// Social Impact Lab — faithful React ports of the vendor prototype's bespoke mission
// interactives (app.js). Each component renders the prototype's exact markup/classes
// (styled in social.js under `.six`) and calls onAnswer(answer|null) in the shape the
// IC5 backend grader for cfg.engine expects — so grading/XP stay server-side and the
// QA that already passed is unaffected. MissionGame dispatches here on cfg.render.
import { useState } from 'react';

// ---- per-week evidence diagrams (visual-investigation "multi" missions) ----
const DIAGRAMS = {
  2: `<svg viewBox="0 0 620 200" role="img" aria-label="Earlier large lake vs later smaller lakes and exposed land"><rect width="620" height="200" rx="12" fill="#172a34"/><rect x="8" y="8" width="298" height="184" rx="10" fill="#716c50"/><rect x="314" y="8" width="298" height="184" rx="10" fill="#716c50"/><path d="M92 29 Q161 5 207 45 L235 88 206 147 162 174 95 151 64 88Z" fill="#397eaa"/><path d="M398 29 Q467 5 513 45 L541 88 512 147 468 174 401 151 370 88Z" fill="#b2a17a" stroke="#e1c88d" stroke-dasharray="4 4"/><path d="M405 42 Q443 27 466 45 L455 75 414 82Z M478 106 L499 90 512 121 497 145 478 150Z" fill="#397eaa"/><text x="22" y="24" fill="white" font-size="12">EARLIER</text><text x="328" y="24" fill="white" font-size="12">LATER</text><text x="432" y="170" fill="white" font-size="11">Exposed bed</text></svg>`,
  6: `<svg viewBox="0 0 620 200" role="img" aria-label="Staged sidewalk with raised curb, sign blocking path, uneven paving"><rect width="620" height="200" rx="12" fill="#182831"/><rect y="105" width="620" height="95" fill="#36424b"/><rect y="26" width="620" height="78" fill="#9b9c8c"/><path d="M0 104H620" stroke="#e2cda0" stroke-width="9"/><path d="M0 155H620" stroke="#b5b5a4" stroke-dasharray="24 18" stroke-width="3"/><rect x="262" y="17" width="68" height="50" rx="3" fill="#e1b966"/><path d="M275 68V100M317 68V100" stroke="#574a39" stroke-width="7"/><path d="M430 73l22-12 16 15 20-11 20 16 20-7" stroke="#4c4b41" stroke-width="7" fill="none"/><g fill="#fff" font-size="12"><text x="22" y="92">Raised edge</text><text x="276" y="43" fill="#352a1c">SIGN</text><text x="432" y="48">Broken surface</text></g></svg>`,
  9: `<svg viewBox="0 0 620 200" role="img" aria-label="Forest clearing schematic with a main road and branching clearings"><rect width="620" height="200" rx="12" fill="#234f3c"/><path d="M0 100H620" stroke="#d2b68a" stroke-width="15"/><g stroke="#bba77c" stroke-width="10">${[80, 180, 280, 380, 480, 580].map((x) => `<path d="M${x} 100L${x - 45} 10M${x} 100L${x + 35} 190"/>`).join('')}</g><g stroke="#e6d6b6" stroke-width="2"><path d="M0 100H620"/>${[80, 180, 280, 380, 480, 580].map((x) => `<path d="M${x} 100L${x - 45} 10M${x} 100L${x + 35} 190"/>`).join('')}</g></svg>`,
};
function Diagram({ week }) {
  const svg = DIAGRAMS[week];
  if (!svg) return null;
  return (
    <div className="evidencepanel" style={{ marginBottom: 14 }}>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="sg-smalltext">Learning diagram · simplified illustration, not a satellite or street photograph.</div>
    </div>
  );
}

// ---- roller (wk1): live design lab, one component per group, two live test cards ----
function RollerGame({ cfg, onAnswer }) {
  const opts = cfg.options || [];
  const [chosen, setChosen] = useState([]);
  const pick = (i) => {
    const g = Math.floor(i / 2);
    const next = chosen.filter((x) => Math.floor(x / 2) !== g).concat(i);
    setChosen(next);
    const ready = next.some((x) => x < 2) && next.some((x) => x >= 2 && x < 4) && next.some((x) => x >= 4);
    onAnswer(ready ? next.slice().sort((a, b) => a - b) : null);
  };
  const body = chosen.find((i) => i < 2);
  const grip = chosen.find((i) => i >= 2 && i < 4);
  const support = chosen.find((i) => i >= 4);
  const ready = body !== undefined && grip !== undefined && support !== undefined;
  const width = (body === 0 ? 48 : body === 1 ? 68 : 0) + (support === 4 ? 4 : support === 5 ? 16 : 0);
  const dw = body === 1 ? 164 : 118; const dx = 180 - dw / 2;
  const svg = `<svg viewBox="0 0 360 185" role="img" aria-label="Water roller design diagram"><defs><linearGradient id="rollerbody" x2="0" y2="1"><stop stop-color="#77b8d6"/><stop offset=".5" stop-color="#327498"/><stop offset="1" stop-color="#184365"/></linearGradient></defs><path d="M15 154 H345" stroke="#607888" stroke-dasharray="5 5"/><rect x="${dx}" y="75" width="${dw}" height="78" rx="27" fill="url(#rollerbody)" stroke="#8fbcd1" stroke-width="2"/><ellipse cx="${dx + 14}" cy="114" rx="16" ry="36" fill="#214a68" stroke="#a5c3d2"/><ellipse cx="${dx + dw - 14}" cy="114" rx="15" ry="35" fill="#468bad" stroke="#a5c3d2"/><path d="M${dx + dw - 5} 110 L${dx + dw + 25} ${grip === 2 ? 37 : 20} L${dx + dw + 55} ${grip === 2 ? 37 : 20}" fill="none" stroke="#c6d1d5" stroke-width="6" stroke-linecap="round"/>${support !== undefined ? `<rect x="${dx - (support === 5 ? 17 : 4)}" y="143" width="${support === 5 ? dw + 34 : dw + 8}" height="10" rx="5" fill="#c7a96b"/>` : ''}<path d="M${dx} 166 H${dx + dw}" stroke="#d4bb7e"/><text x="180" y="180" text-anchor="middle" fill="#d4bb7e" font-size="11">${ready ? `${width} cm model width` : 'Select all three components'}</text></svg>`;
  const groups = [['01 / BODY', [0, 1]], ['02 / HANDLE', [2, 3]], ['03 / SUPPORT', [4, 5]]];
  return (
    <div>
      <div className="designlab">
        <div className="previewpanel">
          <div className="sg-caps">LIVE DESIGN PREVIEW</div>
          <div dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="sg-smalltext">Concept model · fictional dimensions, not Hippo Roller specifications.</p>
        </div>
        <div className="partgroups">
          {groups.map(([label, ids]) => (
            <div key={label}>
              <div className="sg-caps">{label}</div>
              <div className="sg-row wrap">
                {ids.map((i) => (
                  <button key={i} type="button" className={`tile ${chosen.includes(i) ? 'active' : ''}`} aria-pressed={chosen.includes(i)} onClick={() => pick(i)}>{opts[i]}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="testcards">
        <div className="testcard">
          <span className="sg-caps">TEST 01 / NARROW LANE</span><h3>60 cm opening</h3><p>Will the complete design fit?</p>
          <strong>{!ready ? 'Awaiting components' : width <= 60 ? `Fits · ${width} cm` : `Too wide · ${width} cm`}</strong>
        </div>
        <div className="testcard">
          <span className="sg-caps">TEST 02 / USER NEED</span><h3>Different heights</h3><p>Can the grip be adjusted?</p>
          <strong>{!ready ? 'Awaiting components' : grip === 2 ? 'Adjustable ✓' : 'Fixed height'}</strong>
        </div>
      </div>
    </div>
  );
}

// ---- tiles + tray selector (build / multi / links) ----
function TilesGame({ cfg, onAnswer }) {
  const opts = cfg.options || [];
  const count = cfg.count || opts.length;
  const [chosen, setChosen] = useState([]);
  const toggle = (i) => {
    let next;
    if (chosen.includes(i)) next = chosen.filter((x) => x !== i);
    else if (chosen.length < count) next = [...chosen, i];
    else return;
    setChosen(next);
    onAnswer(next.length === count ? next : null);
  };
  return (
    <div>
      {cfg.week && <Diagram week={cfg.week} />}
      <div className="tilegrid">
        {opts.map((o, i) => (
          <button key={i} type="button" className={`tile ${chosen.includes(i) ? 'active' : ''}`} aria-pressed={chosen.includes(i)} onClick={() => toggle(i)}>{o}</button>
        ))}
      </div>
      <div className="tray">
        {chosen.length ? chosen.map((i) => (
          <button key={i} type="button" className="tile" onClick={() => toggle(i)}>{opts[i]} ×</button>
        )) : <span>Your selected elements appear here</span>}
      </div>
      <p className="sg-smalltext">Select {count}. Tap a chosen element to remove it.</p>
    </div>
  );
}

// ---- ordered tiles + tray (order) ----
function OrderGame({ cfg, onAnswer }) {
  const items = cfg.items || [];
  const [seq, setSeq] = useState([]); // array of item ids
  const emit = (s) => onAnswer(s.length === items.length ? s : null);
  const add = (id) => { if (seq.includes(id)) return; const s = [...seq, id]; setSeq(s); emit(s); };
  const remove = (id) => { const s = seq.filter((x) => x !== id); setSeq(s); emit(s); };
  const label = (id) => items.find((i) => i.id === id)?.text;
  const avail = items.filter((i) => !seq.includes(i.id));
  return (
    <div>
      <div className="tilegrid">
        {avail.map((it) => (
          <button key={it.id} type="button" className="tile" onClick={() => add(it.id)}>{it.text}</button>
        ))}
      </div>
      <div className="tray">
        {seq.length ? seq.map((id, j) => (
          <button key={id} type="button" className="tile active" onClick={() => remove(id)}>{j + 1}. {label(id)} ×</button>
        )) : <span>Build the sequence here</span>}
      </div>
      <p className="sg-smalltext">Tap items in order. Tap a sequenced item to remove it.</p>
    </div>
  );
}

// ---- timeline (wk21): coverage tiles + 12-hour strip ----
function TimelineGame({ cfg, onAnswer }) {
  const opts = cfg.options || [];
  const count = cfg.count || opts.length;
  const [chosen, setChosen] = useState([]);
  const toggle = (i) => {
    let next;
    if (chosen.includes(i)) next = chosen.filter((x) => x !== i);
    else if (chosen.length < count) next = [...chosen, i];
    else return;
    setChosen(next);
    onAnswer(next.length === count ? next : null);
  };
  const hours = Array.from({ length: 12 }, (_, i) => {
    const lit = (i >= 4 && i < 8 && chosen.includes(0)) || (i >= 9 && i < 10 && chosen.includes(1));
    return { label: `${String(i * 2).padStart(2, '0')}:00`, lit, need: i === 9 };
  });
  return (
    <div>
      <div className="tilegrid">
        {opts.map((o, i) => (
          <button key={i} type="button" className={`tile ${chosen.includes(i) ? 'active' : ''}`} onClick={() => toggle(i)}>{o}</button>
        ))}
      </div>
      <div className="timeline">
        {hours.map((h) => <div key={h.label} className={`hour ${h.lit ? 'lit' : ''} ${h.need ? 'need' : ''}`}>{h.label}</div>)}
      </div>
      <p className="sg-smalltext">Select {count} to cover daytime and evening.</p>
    </div>
  );
}

// ---- number grid ----
function NumberGridGame({ cfg, onAnswer }) {
  const fields = cfg.fields || [];
  const [vals, setVals] = useState({});
  const set = (id, v) => {
    const next = { ...vals, [id]: v };
    setVals(next);
    const done = fields.every((f) => next[f.id] !== undefined && String(next[f.id]).trim() !== '');
    onAnswer(done ? Object.fromEntries(fields.map((f) => [f.id, Number(next[f.id])])) : null);
  };
  return (
    <div className="numgrid">
      {fields.map((f) => (
        <div className="field" key={f.id}>
          <label htmlFor={f.id}>{f.label}</label>
          <input id={f.id} type="number" step="any" inputMode="numeric" value={vals[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} />
        </div>
      ))}
    </div>
  );
}

// ---- quiz fieldsets ----
function QuizFieldsetGame({ cfg, onAnswer }) {
  const items = cfg.items || [];
  const [picks, setPicks] = useState({});
  const choose = (id, j) => {
    const next = { ...picks, [id]: j };
    setPicks(next);
    onAnswer(items.every((it) => next[it.id] != null) ? next : null);
  };
  return (
    <div>
      {items.map((it, qi) => (
        <fieldset className="question" key={it.id}>
          <legend>{qi + 1}. {it.text}</legend>
          {it.options.map((o, j) => (
            <label key={j}><input type="radio" name={it.id} checked={picks[it.id] === j} onChange={() => choose(it.id, j)} />{o}</label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

// ---- package (wk14): tiles + tray + live budget stats ----
function PackageTrayGame({ cfg, onAnswer }) {
  const opts = cfg.options || [];
  const stats = cfg.stats || []; // [[cost,weight,protection], ...]
  const count = cfg.count || 3;
  const [chosen, setChosen] = useState([]);
  const toggle = (i) => {
    let next;
    if (chosen.includes(i)) next = chosen.filter((x) => x !== i);
    else if (chosen.length < count) next = [...chosen, i];
    else return;
    setChosen(next);
    onAnswer(next.length === count ? next : null);
  };
  const tot = chosen.reduce((a, i) => [a[0] + stats[i][0], a[1] + stats[i][1], a[2] + stats[i][2]], [0, 0, 0]);
  const meter = (ok, text) => <span className={ok ? '' : 'bad'}>{text}</span>;
  return (
    <div>
      <div className="tilegrid">
        {opts.map((o, i) => (
          <button key={i} type="button" className={`tile ${chosen.includes(i) ? 'active' : ''}`} onClick={() => toggle(i)}>{o}</button>
        ))}
      </div>
      <div className="tray">
        {chosen.length ? chosen.map((i) => (
          <button key={i} type="button" className="tile" onClick={() => toggle(i)}>{opts[i]} ×</button>
        )) : <span>Place package components here</span>}
      </div>
      <div className="statsline">
        {meter(tot[0] <= cfg.budget, `Cost ${tot[0]}/${cfg.budget}`)}
        {meter(tot[1] <= cfg.maxWeight, `Weight ${tot[1]}/${cfg.maxWeight} g`)}
        {meter(tot[2] >= cfg.minProtection, `Protection ${tot[2]}/${cfg.minProtection}`)}
      </div>
    </div>
  );
}

// ---- route board (wk4): trace an orthogonal path on a lettered grid ----
const rbParse = (lab) => [lab.charCodeAt(0) - 65, parseInt(lab.slice(1), 10) - 1];
const rbAdj = (a, b) => { const [ac, ar] = rbParse(a); const [bc, br] = rbParse(b); return Math.abs(ac - bc) + Math.abs(ar - br) === 1; };
function RouteBoardGame({ cfg, onAnswer }) {
  const { rows, cols, start, end } = cfg;
  const blocked = new Set(cfg.blocked || []);
  const waypoints = cfg.waypoints || [];
  const [path, setPath] = useState([start]);
  const emit = (p) => onAnswer(p.length >= 2 && p[p.length - 1] === end ? { path: p } : null);
  const label = (ci, ri) => String.fromCharCode(65 + ci) + (ri + 1);
  const click = (lab) => {
    if (blocked.has(lab)) return;
    const idx = path.indexOf(lab);
    if (idx !== -1) { if (idx === 0) return; const p = path.slice(0, idx + 1); setPath(p); emit(p); return; }
    if (rbAdj(path[path.length - 1], lab)) { const p = [...path, lab]; setPath(p); emit(p); }
  };
  const cells = [];
  for (let ri = 0; ri < rows; ri += 1) for (let ci = 0; ci < cols; ci += 1) cells.push(label(ci, ri));
  const face = (lab) => lab === start ? 'START' : lab === end ? 'FINISH' : waypoints.includes(lab) ? 'REST' : blocked.has(lab) ? 'BLOCKED' : lab;
  return (
    <div>
      <div className="gridboard" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>
        {cells.map((lab) => {
          const inPath = path.includes(lab);
          return (
            <button key={lab} type="button" disabled={blocked.has(lab)} onClick={() => click(lab)}
              className={`cell ${blocked.has(lab) ? 'block' : ''} ${inPath ? 'route' : ''}`} aria-label={`${lab} ${face(lab)}`}>{face(lab)}</button>
          );
        })}
      </div>
      <div className="statsline">
        <span>{Math.max(0, path.length - 1)} moves</span>
        <span>{path.includes(waypoints[0]) ? 'Rest stop ✓' : 'Optional rest stop'}</span>
      </div>
      <button type="button" className="sg-ghost" onClick={() => { if (path.length > 1) { const p = path.slice(0, -1); setPath(p); emit(p); } }}>Undo last move</button>
    </div>
  );
}

// ---- grid placement board: pick a component, click a free cell ----
function GridBoardGame({ cfg, onAnswer }) {
  const { rows, cols, items = [] } = cfg;
  const reserved = new Set((cfg.reserved || []).map(Number));
  const [placed, setPlaced] = useState({}); // itemId -> cellIndex
  const [sel, setSel] = useState(null);
  const cellOf = {}; Object.entries(placed).forEach(([id, c]) => { cellOf[c] = id; });
  const emit = (next) => onAnswer(items.every((it) => Number.isInteger(next[it.id])) ? { placements: next } : null);
  const clickCell = (c) => {
    if (reserved.has(c)) return;
    const occ = cellOf[c];
    if (occ) { const next = { ...placed }; delete next[occ]; setPlaced(next); emit(next); return; }
    if (sel == null) return;
    const next = { ...placed, [sel]: c }; setPlaced(next); setSel(null); emit(next);
  };
  const total = rows * cols;
  return (
    <div>
      <p className="sg-smalltext">Choose a component, then click a board cell. Click a placed component to remove it.</p>
      <div className="tilegrid">
        {items.map((it) => {
          const done = Number.isInteger(placed[it.id]);
          return <button key={it.id} type="button" disabled={done} className={`tile ${sel === it.id ? 'active' : ''}`} onClick={() => setSel(it.id)}>{it.label}{done ? ' ✓' : ''}</button>;
        })}
      </div>
      <div className="gridboard" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>
        {Array.from({ length: total }).map((_, c) => {
          const res = reserved.has(c); const occ = cellOf[c];
          const lab = occ ? items.find((i) => i.id === occ)?.label : (res ? 'CLEAR' : '');
          return (
            <button key={c} type="button" disabled={res} onClick={() => clickCell(c)}
              className={`cell ${res ? 'clear' : ''} ${occ ? 'placed' : ''}`}>{lab}</button>
          );
        })}
      </div>
      <div className="statsline">
        <span>{Object.keys(placed).length}/{items.length} placed</span>
        <span>Reserved paths must stay clear</span>
      </div>
    </div>
  );
}

// ---- routegraph (wk22): network diagram, build a node route per round ----
const GRAPH_SVG = `<svg viewBox="0 0 400 190" style="width:100%;max-height:230px" aria-label="Delivery network diagram"><g stroke="#7bb69e" stroke-width="2"><path d="M42 94L130 35 225 94 340 94M42 94L130 150 225 94M130 35L340 94M130 150L340 94" fill="none"/></g>${[['Depot', 42, 94], ['A', 130, 35], ['B', 130, 150], ['C', 225, 94], ['D', 340, 94]].map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#335e50" stroke="#b3d0b9"/><text x="${x}" y="${y + 4}" fill="white" text-anchor="middle" font-size="11">${n}</text>`).join('')}</svg>`;
function RouteGraphGame({ cfg, onAnswer }) {
  const edges = cfg.edges || [];
  const rounds = cfg.rounds || [];
  const nodes = Array.from(new Set(edges.flatMap((e) => [e.a, e.b]).concat(rounds.map((r) => r.start))));
  const [paths, setPaths] = useState(rounds.map((r) => [r.start]));
  const ekey = (a, b) => [a, b].sort().join('|');
  const wOf = (a, b, closed) => { if (closed.some((e) => ekey(e[0], e[1]) === ekey(a, b))) return null; const e = edges.find((x) => ekey(x.a, x.b) === ekey(a, b)); return e ? e.w : null; };
  const cost = (p, closed) => { let t = 0; for (let i = 1; i < p.length; i += 1) { const w = wOf(p[i - 1], p[i], closed); if (w == null) return null; t += w; } return t; };
  const emit = (next) => onAnswer(next.every((p, i) => p.length > 1 && rounds[i].deliver.every((d) => p.includes(d))) ? { paths: next } : null);
  const extend = (ri, node) => {
    const p = paths[ri]; const closed = rounds[ri].closed || [];
    const idx = p.indexOf(node);
    let np;
    if (idx === p.length - 1 && idx !== 0) np = p.slice(0, -1);
    else if (wOf(p[p.length - 1], node, closed) != null) np = [...p, node];
    else return;
    const next = paths.map((x, i) => (i === ri ? np : x));
    setPaths(next); emit(next);
  };
  return (
    <div className="workspace-graph">
      <div dangerouslySetInnerHTML={{ __html: GRAPH_SVG }} />
      <p className="sg-smalltext">Edges: {edges.map((e) => `${e.a}–${e.b}:${e.w}`).join('  ·  ')}</p>
      {rounds.map((r, ri) => {
        const closed = r.closed || []; const c = cost(paths[ri], closed);
        const ok = c != null && c <= r.budget && r.deliver.every((d) => paths[ri].includes(d));
        return (
          <div key={ri} style={{ marginTop: 10 }}>
            <div className="statsline">
              <span>Round {ri + 1}</span>
              <span>{closed.length ? `${closed.map((e) => `${e[0]}–${e[1]}`).join(', ')} closed` : 'All routes open'}</span>
              <span className={ok ? '' : 'bad'}>{c == null ? 'Invalid' : `${c}/${r.budget} min`}</span>
            </div>
            <div className="sg-row">
              {nodes.map((n) => (
                <button key={n} type="button" className={`tile ${paths[ri].includes(n) ? 'active' : ''}`} style={{ minHeight: 0 }} onClick={() => extend(ri, n)}>{n}</button>
              ))}
            </div>
            <div className="tray" style={{ minHeight: 40 }}>{paths[ri].join(' → ') || 'Select Depot to start'}</div>
          </div>
        );
      })}
    </div>
  );
}

const RENDERERS = {
  roller: RollerGame,
  build: TilesGame,
  multi: TilesGame,
  links: TilesGame,
  order: OrderGame,
  timeline: TimelineGame,
  number: NumberGridGame,
  quiz: QuizFieldsetGame,
  package: PackageTrayGame,
  route: RouteBoardGame,
  grid: GridBoardGame,
  routegraph: RouteGraphGame,
};

export function socialEngine(render) {
  return RENDERERS[render] || null;
}
