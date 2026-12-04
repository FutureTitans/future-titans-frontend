'use client';

// Rooms — "Three worlds. Endless possibilities." Join/activate a club.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

export default function RoomsPage() {
  const router = useRouter();
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = () =>
    studentIC.listClubs().then((d) => setClubs(d.clubs || [])).catch(() => {}).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const activate = async (clubKey) => {
    setBusy(clubKey);
    try {
      await studentIC.activateClub(clubKey);
      router.push(`/student/innovation-club/v5/clubs/${clubKey}`);
    } catch {
      setBusy(null);
    }
  };

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk', sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Rooms</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk', sans-serif", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Three worlds. Endless possibilities.</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>Start with one. Explore them all. Each club unlocks a new mission every seven days.</p>

      {loading ? (
        <p style={{ color: T.muted }}>Loading clubs…</p>
      ) : (
        <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {clubs.map((c) => (
            <article key={c.clubKey} style={{
              background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, overflow: 'hidden',
              display: 'flex', flexDirection: 'column', animation: 'ic5rise .3s ease both',
            }}>
              <div style={{ position: 'relative', height: 160, background: `linear-gradient(160deg, ${c.accent}33, #060e13)` }}>
                {c.artwork && (
                  <img src={`/ic5/${c.artwork}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: .9 }} />
                )}
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${T.card}, transparent 60%)` }} />
                <span style={{
                  position: 'absolute', top: 12, left: 12, padding: '5px 11px', borderRadius: 999,
                  background: 'rgba(7,17,22,.7)', border: `1px solid ${c.accent}`, color: c.accent,
                  font: "600 11px/1 'Space Grotesk', sans-serif", letterSpacing: '.14em', textTransform: 'uppercase',
                }}>{c.iconEmoji} {c.tagline}</span>
                {c.joined && (
                  <span style={{
                    position: 'absolute', top: 12, right: 12, padding: '5px 10px', borderRadius: 999,
                    background: 'rgba(24,197,138,.16)', border: `1px solid ${T.green}`, color: T.green,
                    font: "600 11px/1 'Space Grotesk', sans-serif",
                  }}>Joined · Wk {c.currentWeek}</span>
                )}
              </div>

              <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h2 style={{ font: "700 20px 'Space Grotesk', sans-serif", color: T.ink, margin: '0 0 6px' }}>{c.name}</h2>
                <p style={{ color: T.muted, fontSize: 13.5, margin: '0 0 14px', flex: 1, lineHeight: 1.5 }}>{c.promise}</p>

                {c.joined ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', font: "500 12.5px 'Instrument Sans', sans-serif", color: T.muted }}>
                      <span>{c.missionsCompleted}/52 missions</span>
                      <span style={{ color: T.gold }}>{c.xp} XP{c.title ? ` · ${c.title}` : ''}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 6, background: T.panel2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(c.missionsCompleted / 52) * 100}%`, background: c.accent, borderRadius: 6 }} />
                    </div>
                    <a href={`/student/innovation-club/v5/clubs/${c.clubKey}`} style={{
                      marginTop: 4, textAlign: 'center', padding: '11px 0', borderRadius: 12,
                      background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink,
                      font: "600 14px 'Space Grotesk', sans-serif",
                    }}>Enter Room</a>
                  </div>
                ) : (
                  <button onClick={() => activate(c.clubKey)} disabled={busy === c.clubKey} style={{
                    padding: '12px 0', borderRadius: 12, border: 'none', cursor: 'pointer',
                    background: c.accent, color: '#071116', font: "700 14px 'Space Grotesk', sans-serif",
                    opacity: busy === c.clubKey ? .6 : 1,
                  }}>{busy === c.clubKey ? 'Joining…' : c.cta}</button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
