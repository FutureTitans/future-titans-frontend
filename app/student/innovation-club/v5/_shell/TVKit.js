'use client';

// TVKit — a faithful React port of the Techverse 6.4 prototype's shared game-lab helpers
// (tvSvg/tvMetrics/tvRange/tvSelect/tvBtn/tvActions/tvBox/tvLine/tvText) and its tv-* CSS.
// Each interactive mission (MissionGame engines) is rebuilt on top of these so the in-game
// design is an exact copy of the prototype. Grading stays server-side — these only render +
// collect state; answer keys never live here.

// One <style> block, injected once, scoped under .tvkit. Values lifted verbatim from the
// prototype stylesheet so the look matches pixel-for-pixel.
export const TVKitStyles = () => (
  <style jsx global>{`
    .tvkit { --tv-blue:#71caff; --tv-gold:#e8c27b; --tv-green:#55d7ab; }
    .tvkit .tv-metric-row { display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin:10px 0; }
    .tvkit .tv-metric { background:#142735; border:1px solid #2e4a59; border-radius:10px; padding:10px; }
    .tvkit .tv-metric small { display:block; color:#9db9c9; font-size:10px; letter-spacing:.4px; text-transform:uppercase; }
    .tvkit .tv-metric strong { font-size:20px; color:#e4f4ff; font-variant-numeric:tabular-nums; display:block; }
    .tvkit .tv-canvas { display:block; width:100%; background:#091721; border:1px solid #2a4859; border-radius:10px; overflow:hidden; max-height:340px; }
    .tvkit .tv-canvas svg { display:block; width:100%; height:auto; }
    .tvkit .tv-two { display:grid; grid-template-columns:1fr 1fr; gap:12px; align-items:start; }
    .tvkit .tv-control { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:8px 0; border-bottom:1px solid #253b48; }
    .tvkit .tv-control label, .tvkit .tv-control > span { color:#c7d9e5; font-size:12px; font-weight:650; }
    .tvkit .tv-control output { font-variant-numeric:tabular-nums; color:#8bd3ff; font-size:13px; font-weight:800; }
    .tvkit .tv-control input[type=range] { min-height:24px; flex:1 1 100%; accent-color:#5bc8ff; }
    .tvkit .tv-input, .tvkit select.tv-input { background:#0b1821; border:1px solid #334b5a; border-radius:10px; padding:10px; color:#e5f4ff; max-width:100%; min-width:0; font-size:13px; }
    .tvkit .tv-actions { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px; }
    .tvkit .tv-action { padding:9px 13px; border-radius:9px; background:#163648; color:#dff4ff; border:1px solid #35617a; cursor:pointer; font-size:12px; font-weight:750; min-height:38px; }
    .tvkit .tv-action:hover { background:#24516a; }
    .tvkit .tv-action.primary { background:linear-gradient(135deg,#3aaf92,#176c59); color:#fff; border:1px solid #65d6b67a; }
    .tvkit .tv-action:disabled { opacity:.5; cursor:default; }
    .tvkit .tv-muted { color:#90a8b8; font-size:12px; }
    .tvkit .tv-evidence { background:#0e1f2b; border:1px solid #27414f; border-radius:10px; padding:12px 14px; color:#bdd3df; font-size:13px; line-height:1.55; }
    .tvkit .tv-row { display:flex; gap:8px; flex-wrap:wrap; }
    @media (max-width:560px){ .tvkit .tv-two { grid-template-columns:1fr; } }
  `}</style>
);

// SVG "canvas" with the prototype's grid pattern + gradient. children are raw SVG elements.
export function TVSvg({ w = 640, h = 240, label = 'Technical diagram', children }) {
  return (
    <div className="tv-canvas">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
        <defs>
          <pattern id="tvg" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M25 0H0V25" fill="none" stroke="#203846" strokeWidth=".65" />
          </pattern>
          <linearGradient id="tvgrad"><stop stopColor="#194358" /><stop offset="1" stopColor="#112732" /></linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="#091722" />
        <rect width="100%" height="100%" fill="url(#tvg)" />
        {children}
      </svg>
    </div>
  );
}

// SVG text helper (matches tvText defaults).
export function TVText({ x, y, children, color = '#b6d4e7', size = 12, anchor = 'middle' }) {
  return <text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor} fontFamily="system-ui, sans-serif">{children}</text>;
}

// SVG labelled node (tvBox) + connector (tvLine) for logic/flow diagrams.
export function TVBox({ x, y, w, h, label, on = false }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={on ? '#175645' : 'url(#tvgrad)'} stroke={on ? '#67dab0' : '#47758a'} />
      <TVText x={x + w / 2} y={y + h / 2 + 4} color={on ? '#bff8dc' : '#d0eaf7'} size={12}>{label}</TVText>
    </g>
  );
}
export function TVLine({ x, y, x2, y2, on = true }) {
  return <path d={`M${x} ${y} L${x2} ${y2}`} stroke={on ? '#60d7b1' : '#35586a'} strokeWidth="2" fill="none" />;
}

// Metric tiles row (tvMetrics): items = [[label, value], …].
export function TVMetrics({ items }) {
  return (
    <div className="tv-metric-row">
      {items.map(([n, v], i) => (
        <div className="tv-metric" key={i}><small>{n}</small><strong>{v}</strong></div>
      ))}
    </div>
  );
}

// Labelled range (tvRange): label + live value output + full-width slider.
export function TVRange({ label, value, min, max, step = 1, onChange }) {
  return (
    <div className="tv-control">
      <label>{label}</label>
      <output>{value}</output>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

// Labelled select (tvSelect): options = [[value,text], …] or [value, …].
export function TVSelect({ label, value, options, onChange }) {
  return (
    <label className="tv-control">
      <span>{label}</span>
      <select className="tv-input" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}
      </select>
    </label>
  );
}

// Action button (tvBtn): pass primary for the green gradient CTA.
export function TVButton({ children, onClick, primary = false, disabled = false }) {
  return <button className={`tv-action${primary ? ' primary' : ''}`} onClick={onClick} disabled={disabled}>{children}</button>;
}
export function TVActions({ children }) { return <div className="tv-actions">{children}</div>; }

export function TVTwo({ children }) { return <div className="tv-two">{children}</div>; }
