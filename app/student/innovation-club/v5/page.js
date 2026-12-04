'use client';

// Profile / Command Centre — personal progress, active missions, badges, next move.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { T } from './_shell/IC5Shell';

export default function CommandCentrePage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [name, setName] = useState('');

  useEffect(() => {
    setName(getUser()?.name?.split(' ')[0] || 'Titan');
    studentIC.getProfile5().then(setData).catch(() => {});
  }, []);

  const j = data?.journey;
  const pct = j ? Math.min(100, Math.round(((j.intoLevel || 0) / 100) * 100)) : 0;

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Command Centre</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Ready to make your next move, {name}?</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>Your ideas. Your progress. Your next adventure.</p>

      {/* Level + XP ring */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: '18px 24px', flex: '1 1 300px' }}>
          <div style={{ position: 'relative', width: 72, height: 72, flex: 'none' }}>
            <svg width="72" height="72" viewBox="0 0 72 72" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="36" cy="36" r="30" fill="none" stroke={T.panel2} strokeWidth="7" />
              <circle cx="36" cy="36" r="30" fill="none" stroke={T.gold} strokeWidth="7" strokeLinecap="round"
                strokeDasharray={`${(pct / 100) * 2 * Math.PI * 30} 999`} style={{ transition: 'stroke-dasharray .7s' }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', font: "700 20px 'Space Grotesk'", color: T.gold }}>{j?.level ?? 1}</div>
          </div>
          <div>
            <div style={{ font: "700 17px 'Space Grotesk'", color: T.ink }}>Level {j?.level ?? 1}</div>
            <div style={{ font: "600 14px 'JetBrains Mono', monospace", color: T.gold }}>{j?.xp ?? 0} XP</div>
            <div style={{ fontSize: 12.5, color: T.muted }}>{j ? `${j.toNext} XP to level ${j.level + 1}` : ''}</div>
          </div>
        </div>
        {[
          { label: 'Missions done', value: j?.missionsCompleted ?? 0, accent: T.green },
          { label: 'Badges', value: j?.badgeCount ?? 0, accent: T.purple },
          { label: 'Posts', value: data?.postsCount ?? 0, accent: T.blue },
        ].map((s) => (
          <div key={s.label} style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: '18px 22px', flex: '1 1 120px', minWidth: 120 }}>
            <div style={{ font: "700 28px 'Space Grotesk'", color: s.accent }}>{s.value}</div>
            <div style={{ font: "500 12.5px 'Instrument Sans'", color: T.muted, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Active missions */}
      <h3 style={{ font: "600 13px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 12px' }}>Active missions</h3>
      {data?.activeMissions?.length ? (
        <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>
          {data.activeMissions.map((a) => (
            <button key={a._id} onClick={() => router.push(`/student/innovation-club/v5/missions/${a._id}`)} style={{
              textAlign: 'left', cursor: 'pointer', background: `linear-gradient(150deg, ${a.accent}1e, ${T.card})`,
              border: `1px solid ${a.accent}44`, borderRadius: T.radius, padding: 18, display: 'flex',
              justifyContent: 'space-between', alignItems: 'center', gap: 12,
            }}>
              <div>
                <span style={{ font: "600 11px 'Space Grotesk'", letterSpacing: '.14em', textTransform: 'uppercase', color: a.accent }}>{a.clubName} · Week {a.weekNumber}</span>
                <div style={{ font: "700 18px 'Space Grotesk'", color: T.ink, margin: '4px 0 2px' }}>{a.title}</div>
                <div style={{ fontSize: 13, color: T.muted }}>{a.statusLine}</div>
              </div>
              <span style={{ padding: '10px 16px', borderRadius: 11, background: a.accent, color: '#071116', font: "700 13px 'Space Grotesk'", flex: 'none' }}>{a.statusCta} →</span>
            </button>
          ))}
        </div>
      ) : (
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 24, textAlign: 'center', marginBottom: 28 }}>
          <p style={{ color: T.muted, margin: '0 0 14px' }}>No active missions yet — join a club to begin.</p>
          <a href="/student/innovation-club/v5/rooms" style={{ padding: '10px 20px', borderRadius: 11, background: T.gold, color: '#071116', font: "700 13.5px 'Space Grotesk'" }}>Explore clubs</a>
        </div>
      )}

      {/* Recent badges */}
      {data?.recentBadges?.length > 0 && (
        <>
          <h3 style={{ font: "600 13px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 12px' }}>Recent badges</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
            {data.recentBadges.map((b) => (
              <div key={b.key} style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.panel, border: `1px solid ${T.gold2}`, borderRadius: 999, padding: '8px 14px' }}>
                <span style={{ fontSize: 15 }}>🏅</span>
                <span style={{ font: "600 13px 'Space Grotesk'", color: T.gold }}>{b.name}</span>
              </div>
            ))}
          </div>
          <a href="/student/innovation-club/v5/badges" style={{ color: T.muted, fontSize: 13 }}>View the full vault →</a>
        </>
      )}
    </div>
  );
}
