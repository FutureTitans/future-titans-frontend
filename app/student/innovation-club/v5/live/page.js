'use client';

// IC 5.0 — Live sessions list. Upcoming / live now + past replays.
// Reuses the V7 event + replay endpoints (studentIC.listEvents / listReplays).
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

const BASE = '/student/innovation-club/v5';
const fmt = (d) => new Date(d).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function SessionCard({ e }) {
  const live = e.status === 'live';
  return (
    <Link href={`${BASE}/live/${e._id}`} style={{
      display: 'block', textDecoration: 'none', background: T.card, border: `1px solid ${live ? '#ff6b6b55' : T.line}`,
      borderRadius: 16, overflow: 'hidden', position: 'relative',
    }}>
      <div style={{ aspectRatio: '16 / 9', background: T.panel2, position: 'relative' }}>
        {e.thumbnailUrl && <img src={e.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: live ? 1 : .82 }} />}
        {live && (
          <span style={{ position: 'absolute', top: 10, left: 10, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,107,107,.18)', color: '#ff8a8a', font: "700 11px 'Space Grotesk'", padding: '4px 9px', borderRadius: 999 }}>
            <span style={{ width: 6, height: 6, borderRadius: 6, background: '#ff6b6b' }} /> LIVE
          </span>
        )}
      </div>
      <div style={{ padding: 14 }}>
        <div style={{ font: "600 11px 'Space Grotesk'", letterSpacing: '.08em', textTransform: 'uppercase', color: T.gold, marginBottom: 4 }}>
          {e.roomId?.name || 'Session'} · {e.format}
        </div>
        <div style={{ font: "700 16px/1.25 'Space Grotesk'", color: T.ink, marginBottom: 4 }}>{e.title}</div>
        <div style={{ fontSize: 12.5, color: T.muted }}>{e.guest ? `with ${e.guest} · ` : ''}{fmt(e.startAt)}</div>
      </div>
    </Link>
  );
}

export default function LiveListPage() {
  const [events, setEvents] = useState(null);
  const [replays, setReplays] = useState([]);

  useEffect(() => {
    studentIC.listEvents().then((d) => setEvents(Array.isArray(d) ? d : d?.events || [])).catch(() => setEvents([]));
    studentIC.listReplays().then((d) => setReplays(Array.isArray(d) ? d : d?.replays || [])).catch(() => setReplays([]));
  }, []);

  if (!events) return <p style={{ color: T.muted }}>Loading sessions…</p>;

  const now = Date.now();
  const liveNow = events.filter((e) => e.status === 'live');
  const upcoming = events.filter((e) => e.status !== 'live' && e.status !== 'ended' && new Date(e.startAt).getTime() >= now - 36e5);

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Live</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Live sessions</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>Drop into a live room, or save your seat for what&apos;s next.</p>

      {liveNow.length > 0 && (
        <Section title="Live now">
          <Grid>{liveNow.map((e) => <SessionCard key={e._id} e={e} />)}</Grid>
        </Section>
      )}

      <Section title="Upcoming">
        {upcoming.length === 0 ? <Empty>No sessions scheduled yet. More experiences are coming.</Empty> : <Grid>{upcoming.map((e) => <SessionCard key={e._id} e={e} />)}</Grid>}
      </Section>

      {replays.length > 0 && (
        <Section title="Replays">
          <Grid>{replays.map((r) => (
            <Link key={r._id} href={r.videoUrl || r.streamUrl || '#'} target="_blank" rel="noreferrer" style={{ display: 'block', textDecoration: 'none', background: T.card, border: `1px solid ${T.line}`, borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ aspectRatio: '16 / 9', background: T.panel2 }}>{r.thumbnailUrl && <img src={r.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
              <div style={{ padding: 14 }}>
                <div style={{ font: "700 15px/1.25 'Space Grotesk'", color: T.ink }}>{r.title}</div>
                <div style={{ fontSize: 12.5, color: T.muted, marginTop: 4 }}>Replay · {r.viewCount || r.views || 0} views</div>
              </div>
            </Link>
          ))}</Grid>
        </Section>
      )}
    </div>
  );
}

const Section = ({ title, children }) => (
  <section style={{ marginBottom: 30 }}>
    <h2 style={{ font: "600 13px 'Space Grotesk'", letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted2, margin: '0 0 12px' }}>{title}</h2>
    {children}
  </section>
);
const Grid = ({ children }) => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>{children}</div>;
const Empty = ({ children }) => <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 16, padding: 32, textAlign: 'center', color: T.muted }}>{children}</div>;
