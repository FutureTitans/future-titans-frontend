'use client';

// Roadmap — "Your journey. Your pace." Five gamified regions per joined club.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

const REGION_ICON = { discover: '🧭', think: '💡', experiment: '🧪', create: '✦', evolve: '🚀' };

export default function RoadmapPage() {
  const router = useRouter();
  const [clubs, setClubs] = useState(null);

  useEffect(() => { studentIC.getRoadmap5().then((d) => setClubs(d.clubs || [])).catch(() => setClubs([])); }, []);

  if (clubs === null) return <p style={{ color: T.muted }}>Loading your roadmap…</p>;

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Roadmap</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Your journey. Your pace.</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>Five regions of growth — Discover, Think, Experiment, Create, Evolve.</p>

      {clubs.length === 0 ? (
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 32, textAlign: 'center' }}>
          <p style={{ color: T.muted, margin: '0 0 14px' }}>Join a club to start your roadmap.</p>
          <a href="/student/innovation-club/rooms" style={{ padding: '10px 20px', borderRadius: 11, background: T.gold, color: '#071116', font: "700 13.5px 'Space Grotesk'" }}>Explore clubs</a>
        </div>
      ) : clubs.map((club) => (
        <section key={club.clubKey} style={{ marginBottom: 34 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ font: "700 20px 'Space Grotesk'", color: T.ink, margin: 0 }}>
              <span style={{ color: club.accent }}>●</span> {club.name}
            </h2>
            <span style={{ fontSize: 13, color: T.muted }}>Prototype Level {club.prototypeLevel} · {club.missionsCompleted}/52 complete</span>
          </div>

          {/* Region path */}
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            {(club.regions || []).map((r) => {
              const pct = r.total ? Math.round((r.completed / r.total) * 100) : 0;
              // `r.weeks` is the expanded list of { week, title, status, missionId }.
              const weeks = r.weeks || [];
              const wStart = weeks[0]?.week;
              const wEnd = weeks[weeks.length - 1]?.week;
              const active = club.currentWeek >= wStart && club.currentWeek <= wEnd;
              return (
                <div key={r.key} style={{
                  background: T.card, border: `1px solid ${active ? club.accent : T.line}`, borderRadius: 16, padding: 16,
                  position: 'relative', overflow: 'hidden',
                }}>
                  {active && <span style={{ position: 'absolute', top: 10, right: 12, font: "600 10px 'Space Grotesk'", color: club.accent, letterSpacing: '.1em' }}>YOU ARE HERE</span>}
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{REGION_ICON[r.key]}</div>
                  <div style={{ font: "700 16px 'Space Grotesk'", color: T.ink }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: T.muted2, margin: '2px 0 10px' }}>Weeks {wStart}–{wEnd} · {r.focus}</div>
                  <div style={{ height: 6, borderRadius: 6, background: T.panel2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: club.accent, borderRadius: 6, transition: 'width .6s' }} />
                  </div>
                  <div style={{ fontSize: 12, color: T.muted, marginTop: 6 }}>{r.completed}/{r.total} missions</div>
                </div>
              );
            })}
          </div>

          {/* Expandable week list for the active region */}
          {(club.regions || []).filter((r) => club.currentWeek >= ((r.weeks || [])[0]?.week ?? 0) && club.currentWeek <= ((r.weeks || [])[(r.weeks || []).length - 1]?.week ?? 0)).map((r) => (
            <div key={`wk-${r.key}`} style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(r.weeks || []).map((w) => {
                const done = w.status === 'complete';
                const locked = w.status === 'locked';
                return (
                  <button key={w.week} disabled={locked} onClick={() => w.missionId && router.push(`/student/innovation-club/missions/${w.missionId}`)} title={w.title || `Week ${w.week}`}
                    style={{
                      width: 34, height: 34, borderRadius: 9, cursor: locked ? 'default' : 'pointer',
                      border: `1px solid ${done ? club.accent : T.line2}`, background: done ? club.accent : T.panel,
                      color: done ? '#071116' : T.muted, font: "600 11px 'JetBrains Mono', monospace", opacity: locked ? .5 : 1,
                    }}>{w.week}</button>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
