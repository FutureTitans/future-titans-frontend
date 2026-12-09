'use client';

// Club mission track — rebuilt to match the Techverse 6.4 prototype's mission library:
// search + SURGE phase filters, then phase-grouped cards (.tv-mission) with generated
// vector artwork (tvArt), format badge, brief, duration and XP. Per-student release clock
// drives locked/available/complete states from the API.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';

// SURGE phases exactly as the prototype groups them (name, firstWeek, lastWeek).
const TV_PHASES = [['Discover', 1, 10], ['Think', 11, 20], ['Experiment', 21, 30], ['Create', 31, 41], ['Evolve', 42, 52]];
const TV_WRITTEN = new Set([6, 10, 15, 20, 24, 30, 35, 41, 46, 51]);

const STATUS_TEXT = {
  complete: 'COMPLETE', under_review: 'IN REVIEW', locked: 'LOCKED',
  in_progress: 'IN PROGRESS', needs_revision: 'IN PROGRESS', available: 'READY',
};

const pad = (n) => String(n).padStart(2, '0');
const countdown = (iso) => {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'now';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d}d ${h}h` : `${h}h`;
};

// Mission-specific vector artwork — a faithful port of the prototype's tvArt(m): a grid
// backdrop, orbit rings and a kind-specific motif (game / network / pixel / brief / data),
// deterministic per week. Returned as an SVG string for dangerouslySetInnerHTML.
function tvArt(k, isQuiz) {
  const isWritten = TV_WRITTEN.has(k);
  const c = isWritten ? '#e5c17b' : k % 3 === 0 ? '#72dcba' : '#6ac9f5';
  const kind = isWritten ? 'brief'
    : isQuiz ? 'quiz'
    : [2, 7, 16, 23, 28, 31, 40, 48, 52].includes(k) ? 'game'
    : [3, 13, 33, 36, 39, 43, 49, 50].includes(k) ? 'circuit'
    : [5, 12, 19, 22, 25, 29, 42, 45].includes(k) ? 'network'
    : [11, 21, 26].includes(k) ? 'ai'
    : [9, 37, 47].includes(k) ? 'pixel' : 'data';
  const t = (x, y, s, z = 12) => `<text x="${x}" y="${y}" font-size="${z}" fill="${c}" opacity=".9" font-family="monospace">${s}</text>`;
  let shapes = '';
  if (kind === 'game') {
    shapes = `<path d="M0 105H90V85H147V102H205V68H270V105H340" fill="none" stroke="${c}" stroke-width="3"/><rect x="122" y="70" width="15" height="15" rx="2" fill="#ecc87d"/><path d="M130 70Q182 0 235 66" stroke="${c}" stroke-dasharray="4 6" fill="none"/><circle cx="245" cy="46" r="8" stroke="${c}" fill="none"/>`;
  } else if (kind === 'network' || kind === 'ai' || kind === 'circuit') {
    const pts = [[70, 67], [143, 32], [143, 106], [215, 65], [286, 35], [286, 101]];
    shapes = pts.map(([x, y], i) => pts.slice(i + 1).filter((_, j) => (i + j + k) % 3 !== 0).map(([a, b]) => `<path d="M${x} ${y}L${a} ${b}" stroke="${c}" opacity=".3"/>`).join('')).join('')
      + pts.map(([x, y], i) => `<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="4" fill="#143b50" stroke="${c}"/><circle cx="${x}" cy="${y}" r="3" fill="${i % 2 ? '#e9c682' : c}"/>`).join('');
  } else if (kind === 'pixel') {
    shapes = Array.from({ length: 36 }, (_, i) => `<rect x="${102 + i % 9 * 17}" y="${21 + Math.floor(i / 9) * 19}" width="14" height="16" rx="2" fill="${(i * i + k) % 5 < 2 ? c : '#183748'}" opacity="${0.55 + (i % 3) * 0.15}"/>`).join('');
  } else if (kind === 'brief' || kind === 'quiz') {
    shapes = `<rect x="90" y="15" width="180" height="100" rx="8" fill="#133141" stroke="${c}"/>${[35, 54, 73, 92].map((y, i) => `<rect x="105" y="${y}" width="9" height="9" rx="2" fill="${i === k % 4 ? c : '#345769'}"/><path d="M126 ${y + 4}h${80 + (i * k) % 38}" stroke="${c}" stroke-width="2" opacity=".55"/>`).join('')}<circle cx="256" cy="105" r="19" fill="#132833" stroke="${c}"/>${t(250, 111, '?', 17)}`;
  } else {
    shapes = `<rect x="71" y="23" width="233" height="91" rx="7" fill="#102b3c" stroke="#3c6880"/>${Array.from({ length: 11 }, (_, i) => `<rect x="${83 + i * 19}" y="${102 - (18 + (i * k * 7) % 64)}" width="12" height="${18 + (i * k * 7) % 64}" rx="2" fill="${c}" opacity="${0.4 + i * 0.045}"/>`).join('')}<path d="M82 63 Q135 22 180 57T290 32" stroke="#edd192" fill="none" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 340 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="grid${k}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" stroke="#254455" fill="none" opacity=".7"/></pattern></defs><rect width="340" height="130" fill="url(#grid${k})"/><circle cx="290" cy="65" r="58" fill="none" stroke="${c}" opacity=".15"/><circle cx="290" cy="65" r="43" fill="none" stroke="${c}" opacity=".12"/>${shapes}${t(15, 117, 'TV / ' + pad(k), 9)}</svg>`;
}

function MissionCard({ m, onOpen }) {
  const locked = m.status === 'locked';
  const complete = m.status === 'complete';
  const status = STATUS_TEXT[m.status] || 'READY';
  const isQuiz = /quiz/i.test(m.format || '');
  const xp = complete ? `${m.mySubmission?.xpAwarded ?? m.xpAward ?? 10} / 10` : '10';
  return (
    <article className={`tv-mission${locked ? ' locked' : ''}`}>
      <div className="tv-art" dangerouslySetInnerHTML={{ __html: tvArt(m.weekNumber, isQuiz) }} />
      <span className="tv-art-tag">W{pad(m.weekNumber)}</span>
      <span className="tv-art-status">{status}</span>
      <div className="tv-mission-body">
        <span className="tv-badge-mini">{(m.format || '').toUpperCase()}</span>
        <h3>{m.title}</h3>
        <p>{locked ? `Unlocks ${m.unlockAt ? 'in ' + countdown(m.unlockAt) : 'soon'}.` : m.challenge}</p>
        <div className="tv-muted-row"><span>{m.durationLabel || ''}</span><span>{xp} XP</span></div>
        <button className={`tv-open${locked ? ' light' : ''}`} disabled={locked} onClick={() => !locked && onOpen(m)}>
          {locked ? 'Scheduled' : complete ? 'View result →' : 'Open mission →'}
        </button>
      </div>
    </article>
  );
}

export default function ClubTrackPage() {
  const { clubKey } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState(0); // 0 = All 52
  const [search, setSearch] = useState('');

  useEffect(() => {
    studentIC.listClubMissions(clubKey).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [clubKey]);

  if (loading) return <p style={{ color: T.muted }}>Loading missions…</p>;
  if (!data) return <p style={{ color: T.muted }}>Could not load this club.</p>;

  const { club, joined, missions = [] } = data;
  const accent = club?.accent || T.gold;
  const open = (m) => m.status !== 'locked' && router.push(`/student/innovation-club/v5/missions/${m._id}`);

  if (!joined) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <h1 style={{ font: "700 26px 'Space Grotesk', sans-serif", color: T.ink }}>{club?.name}</h1>
        <p style={{ color: T.muted, margin: '8px 0 20px' }}>Join this club to start your weekly missions.</p>
        <button onClick={async () => { await studentIC.activateClub(clubKey); location.reload(); }} style={{
          padding: '12px 28px', borderRadius: 12, border: 'none', cursor: 'pointer',
          background: accent, color: '#071116', font: "700 14px 'Space Grotesk', sans-serif",
        }}>{club?.cta || 'Join'}</button>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = missions.filter((m) => {
    const inPhase = phase === 0 || (m.weekNumber >= TV_PHASES[phase - 1][1] && m.weekNumber <= TV_PHASES[phase - 1][2]);
    const inSearch = !q || [m.title, m.format, (m.skills || []).join(' ')].join(' ').toLowerCase().includes(q);
    return inPhase && inSearch;
  });

  return (
    <div className="tv-club">
      <TrackStyles />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <p style={{ font: "600 12px/1 'Space Grotesk', sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: accent, margin: '0 0 6px' }}>{club.tagline}</p>
          <h1 style={{ font: "700 clamp(24px,4vw,34px) 'Space Grotesk', sans-serif", color: T.ink, margin: 0 }}>{club.name}</h1>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ font: "600 14px 'JetBrains Mono', monospace", color: T.gold }}>{club.xp} XP</div>
          <div style={{ font: "500 12.5px 'Instrument Sans', sans-serif", color: T.muted }}>{club.missionsCompleted}/52 · Week {club.currentWeek}{club.title ? ` · ${club.title}` : ''}</div>
        </div>
      </div>

      {/* Search + phase filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
        <input className="tv-search" placeholder="Search missions…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="tv-filters">
          {['All 52', ...TV_PHASES.map((p) => p[0])].map((n, i) => (
            <button key={n} className={`tv-filter${phase === i ? ' active' : ''}`} onClick={() => setPhase(i)}>{n}</button>
          ))}
        </div>
      </div>

      {/* Phase-grouped mission grid */}
      {filtered.length === 0 ? (
        <div className="tv-feedback">No matching missions.</div>
      ) : (
        TV_PHASES.map(([name, lo, hi]) => {
          const arr = filtered.filter((m) => m.weekNumber >= lo && m.weekNumber <= hi);
          if (!arr.length) return null;
          return (
            <div key={name}>
              <div className="tv-phase"><b>{name}</b><small>W{pad(lo)}–W{pad(hi)}</small></div>
              <div className="tv-mission-grid">
                {arr.map((m) => <MissionCard key={m._id} m={m} onOpen={open} />)}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// Library CSS, lifted from the prototype stylesheet, scoped under .tv-club.
function TrackStyles() {
  return (
    <style jsx global>{`
      .tv-club .tv-search { background:#0b1821; border:1px solid #334b5a; border-radius:10px; padding:10px 12px; color:#e5f4ff; font-size:13px; flex:1 1 200px; min-width:0; }
      .tv-club .tv-filters { display:flex; gap:6px; flex-wrap:wrap; }
      .tv-club .tv-filter { background:#11222d; color:#adbfcb; border:1px solid #2b4250; padding:8px 13px; border-radius:10px; font-size:12px; font-weight:700; cursor:pointer; }
      .tv-club .tv-filter.active { color:#081b21; background:#82ccec; border-color:#82ccec; }
      .tv-club .tv-phase { margin:24px 0 10px; display:flex; gap:12px; align-items:center; }
      .tv-club .tv-phase b { font-size:18px; color:#e6f5fe; }
      .tv-club .tv-phase small { color:#9db1c0; font-size:12px; }
      .tv-club .tv-mission-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; }
      .tv-club .tv-mission { position:relative; background:linear-gradient(155deg,#132533,#0a1720); border:1px solid #283f50; border-radius:17px; overflow:hidden; min-width:0; transition:transform .2s,border-color .2s; }
      .tv-club .tv-mission:hover { transform:translateY(-3px); border-color:#5598b9; }
      .tv-club .tv-mission.locked { opacity:.67; }
      .tv-club .tv-art { position:relative; height:130px; background:radial-gradient(ellipse at 80% 10%,#16465f,#0d2331 50%,#07131d); overflow:hidden; }
      .tv-club .tv-art svg { display:block; width:100%; height:100%; }
      .tv-club .tv-art-tag { position:absolute; left:12px; top:12px; color:#c4e9ff; background:#081722c9; border:1px solid #527a8a75; padding:5px 9px; border-radius:6px; font-size:10px; letter-spacing:1px; font-weight:800; }
      .tv-club .tv-art-status { position:absolute; right:12px; top:12px; background:#081722dd; padding:5px 8px; border:1px solid #527a8a75; border-radius:6px; color:#d8e8ed; font-size:10px; font-weight:700; }
      .tv-club .tv-mission-body { padding:15px; display:flex; flex-direction:column; gap:8px; }
      .tv-club .tv-badge-mini { font-size:10px; letter-spacing:1.1px; color:#8fd0eb; font-weight:800; }
      .tv-club .tv-mission-body h3 { font-size:16px; color:#eaf4fb; margin:0; font-weight:750; line-height:1.25; }
      .tv-club .tv-mission-body p { font-size:12px; line-height:1.55; min-height:56px; color:#9fb6c3; margin:0; }
      .tv-club .tv-muted-row { display:flex; justify-content:space-between; gap:8px; color:#90a8b8; font-size:12px; }
      .tv-club .tv-open { margin-top:2px; padding:9px 13px; border-radius:9px; background:#163648; color:#dff4ff; border:1px solid #35617a; cursor:pointer; font-size:12px; font-weight:750; min-height:38px; width:100%; }
      .tv-club .tv-open:hover { background:#24516a; }
      .tv-club .tv-open.light { background:#141f28; color:#8fa6b3; cursor:default; }
      .tv-club .tv-feedback { border-radius:10px; border:1px solid #334f5f; background:#142735; padding:11px 13px; font-size:12px; color:#bdd3df; }
      @media (max-width:820px){ .tv-club .tv-mission-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      @media (max-width:520px){ .tv-club .tv-mission-grid { grid-template-columns:1fr; } }
    `}</style>
  );
}
