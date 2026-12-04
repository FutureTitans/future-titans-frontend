'use client';

// Missions overview — "Choose your next move." One current mission per joined club.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

export default function MissionsOverviewPage() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { clubs = [] } = await studentIC.listClubs();
        const joined = clubs.filter((c) => c.joined);
        const detailed = await Promise.all(
          joined.map((c) =>
            studentIC.listClubMissions(c.clubKey).then((d) => ({ club: c, current: d.current, unfinished: d.unfinished || [], nextUnlockAt: d.nextUnlockAt })).catch(() => null)
          )
        );
        setRows(detailed.filter(Boolean));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p style={{ color: T.muted }}>Loading your missions…</p>;

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk', sans-serif", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Missions</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk', sans-serif", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Choose your next move.</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>One fresh mission per club, every seven days.</p>

      {rows.length === 0 ? (
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 32, textAlign: 'center' }}>
          <p style={{ color: T.muted, margin: '0 0 16px' }}>You haven’t joined a club yet.</p>
          <a href="/student/innovation-club/v5/rooms" style={{ padding: '11px 22px', borderRadius: 12, background: T.gold, color: '#071116', font: "700 14px 'Space Grotesk', sans-serif" }}>Explore the three clubs</a>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {rows.map(({ club, current }) => (
            <article key={club.clubKey} style={{
              background: `linear-gradient(150deg, ${club.accent}1e, ${T.card})`, border: `1px solid ${club.accent}44`,
              borderRadius: T.radius, padding: 20, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span style={{ font: "600 11px 'Space Grotesk', sans-serif", letterSpacing: '.16em', textTransform: 'uppercase', color: club.accent }}>{club.name}</span>
                {current ? (
                  <>
                    <h2 style={{ font: "700 20px 'Space Grotesk', sans-serif", color: T.ink, margin: '6px 0 4px' }}>Week {current.weekNumber} · {current.title}</h2>
                    <p style={{ color: T.muted, fontSize: 13.5, margin: 0 }}>{current.format} · {current.statusLine}</p>
                  </>
                ) : (
                  <p style={{ color: T.muted, margin: '8px 0 0' }}>All caught up — next mission loading.</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, flex: 'none' }}>
                <a href={`/student/innovation-club/v5/clubs/${club.clubKey}`} style={{ padding: '10px 16px', borderRadius: 12, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, font: "600 13px 'Space Grotesk', sans-serif" }}>Full track</a>
                {current && current.status !== 'locked' && (
                  <button onClick={() => router.push(`/student/innovation-club/v5/missions/${current._id}`)} style={{ padding: '10px 18px', borderRadius: 12, background: club.accent, border: 'none', color: '#071116', cursor: 'pointer', font: "700 13px 'Space Grotesk', sans-serif" }}>{current.statusCta}</button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
