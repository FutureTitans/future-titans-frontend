'use client';

// Club mission track — per-student weekly release clock, current mission,
// Unfinished Adventures, and the full 52-week grid with locked/teaser states.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';

// SURGE week-grouping letter (library shows letters only, per 6.4) and difficulty.
const STAGE_LETTER = {
  'spot-shift': 'S',
  'unbundle-understand': 'U',
  'reframe-run': 'R',
  'generate-go': 'G',
  'evaluate-empower': 'E',
};
const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Advanced' };

const STATUS_STYLE = {
  available: { bg: 'rgba(242,199,121,.14)', fg: T.gold, label: 'Available' },
  in_progress: { bg: 'rgba(66,168,255,.14)', fg: T.blue, label: 'In progress' },
  under_review: { bg: 'rgba(167,112,255,.16)', fg: T.purple, label: 'Under review' },
  needs_revision: { bg: 'rgba(255,120,120,.14)', fg: '#ff9a9a', label: 'Needs revision' },
  complete: { bg: 'rgba(24,197,138,.16)', fg: T.green, label: 'Complete' },
  locked: { bg: 'rgba(140,164,176,.1)', fg: T.muted2, label: 'Locked' },
};

const countdown = (iso) => {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'now';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d}d ${h}h` : `${h}h`;
};

export default function ClubTrackPage() {
  const { clubKey } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentIC.listClubMissions(clubKey).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [clubKey]);

  if (loading) return <p style={{ color: T.muted }}>Loading missions…</p>;
  if (!data) return <p style={{ color: T.muted }}>Could not load this club.</p>;

  const { club, joined, missions, current, unfinished, nextUnlockAt } = data;
  const accent = club?.accent || T.gold;
  const go = (m) => m.status !== 'locked' && router.push(`/student/innovation-club/v5/missions/${m._id}`);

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

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
        <div>
          <p style={{ font: "600 12px/1 'Space Grotesk', sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: accent, margin: '0 0 6px' }}>{club.tagline}</p>
          <h1 style={{ font: "700 clamp(24px,4vw,34px) 'Space Grotesk', sans-serif", color: T.ink, margin: 0 }}>{club.name}</h1>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ font: "600 14px 'JetBrains Mono', monospace", color: T.gold }}>{club.xp} XP</div>
          <div style={{ font: "500 12.5px 'Instrument Sans', sans-serif", color: T.muted }}>{club.missionsCompleted}/52 · Week {club.currentWeek}{club.title ? ` · ${club.title}` : ''}</div>
        </div>
      </div>

      {/* Current mission hero */}
      {current && (
        <article onClick={() => go(current)} style={{
          cursor: current.status === 'locked' ? 'default' : 'pointer',
          background: `linear-gradient(150deg, ${accent}22, ${T.card})`, border: `1px solid ${accent}55`,
          borderRadius: T.radius, padding: 22, marginBottom: 26, display: 'flex', flexWrap: 'wrap',
          gap: 16, justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <span style={{ font: "600 11px/1 'Space Grotesk', sans-serif", letterSpacing: '.16em', textTransform: 'uppercase', color: accent }}>Week {current.weekNumber} · Current mission</span>
            <h2 style={{ font: "700 23px 'Space Grotesk', sans-serif", color: T.ink, margin: '8px 0 6px' }}>{current.title}</h2>
            <p style={{ color: T.muted, fontSize: 14, margin: 0 }}>{current.format} · {current.statusLine}</p>
          </div>
          <div style={{
            padding: '12px 22px', borderRadius: 12, background: accent, color: '#071116',
            font: "700 14px 'Space Grotesk', sans-serif", flex: 'none',
          }}>{current.statusCta} →</div>
        </article>
      )}

      {/* Next unlock */}
      {nextUnlockAt && (
        <p style={{ color: T.muted, fontSize: 13, margin: '0 0 22px' }}>
          Something new is loading — next mission unlocks in <b style={{ color: T.gold }}>{countdown(nextUnlockAt)}</b>.
        </p>
      )}

      {/* Unfinished Adventures */}
      {unfinished?.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <h3 style={{ font: "600 13px 'Space Grotesk', sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 12px' }}>Unfinished Adventures</h3>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))' }}>
            {unfinished.map((m) => (
              <button key={m._id} onClick={() => go(m)} style={{
                textAlign: 'left', cursor: 'pointer', background: T.panel, border: `1px solid ${T.line2}`,
                borderRadius: 14, padding: '12px 14px',
              }}>
                <div style={{ font: "600 11px 'Space Grotesk', sans-serif", color: T.muted }}>Week {m.weekNumber}</div>
                <div style={{ font: "600 15px 'Space Grotesk', sans-serif", color: T.ink, margin: '2px 0 4px' }}>{m.title}</div>
                <div style={{ fontSize: 12.5, color: STATUS_STYLE[m.status]?.fg }}>{STATUS_STYLE[m.status]?.label}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Full 52-week grid */}
      <h3 style={{ font: "600 13px 'Space Grotesk', sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 12px' }}>All 52 weeks</h3>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))' }}>
        {missions.map((m) => {
          const st = STATUS_STYLE[m.status] || STATUS_STYLE.locked;
          const locked = m.status === 'locked';
          return (
            <button key={m._id} onClick={() => go(m)} disabled={locked} style={{
              textAlign: 'left', cursor: locked ? 'default' : 'pointer', opacity: locked ? .6 : 1,
              background: T.card, border: `1px solid ${m.status === 'complete' ? T.green2 : T.line}`,
              borderRadius: 14, padding: '12px 13px', minHeight: 92, display: 'flex', flexDirection: 'column', gap: 4,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {STAGE_LETTER[m.surgeStage] && (
                    <span title="SURGE stage" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: 5, background: 'rgba(66,168,255,.14)', border: `1px solid ${T.blue}`, color: T.blue, font: "700 10px 'JetBrains Mono', monospace" }}>{STAGE_LETTER[m.surgeStage]}</span>
                  )}
                  <span style={{ font: "600 11px 'JetBrains Mono', monospace", color: T.muted2 }}>WK {String(m.weekNumber).padStart(2, '0')}</span>
                </span>
                <span style={{ padding: '2px 8px', borderRadius: 999, background: st.bg, color: st.fg, font: "600 10px 'Space Grotesk', sans-serif" }}>{st.label}</span>
              </div>
              <span style={{ font: "600 13.5px/1.25 'Space Grotesk', sans-serif", color: locked ? T.muted : T.ink }}>
                {locked ? 'Locked mission' : m.title}
              </span>
              {!locked && (
                <span style={{ fontSize: 11.5, color: T.muted2 }}>
                  {m.format}{m.difficulty ? ` · ${DIFF_LABEL[m.difficulty] || m.difficulty}` : ''}
                </span>
              )}
              {locked && m.unlockAt && <span style={{ fontSize: 11, color: T.muted2 }}>Unlocks in {countdown(m.unlockAt)}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
