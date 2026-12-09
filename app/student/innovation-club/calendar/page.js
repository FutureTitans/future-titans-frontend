'use client';

// Calendar — "Something new is always around the corner."
// Personal mission drops + approved live sessions, grouped by date.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

const BASE = '/student/innovation-club';

const fmtDay = (d) => new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export default function CalendarPage() {
  const [data, setData] = useState(null);

  useEffect(() => { studentIC.getCalendar5().then(setData).catch(() => setData({ items: [] })); }, []);

  if (!data) return <p style={{ color: T.muted }}>Loading your calendar…</p>;

  // Group by day.
  const groups = {};
  for (const it of (data.items || [])) { const k = dayKey(it.date); (groups[k] ||= []).push(it); }
  const days = Object.keys(groups).sort();

  return (
    <div>
      <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Calendar</p>
      <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: '0 0 6px', letterSpacing: '-.02em' }}>Something new is always around the corner.</h1>
      <p style={{ color: T.muted, margin: '0 0 26px', fontSize: 15 }}>Your upcoming mission drops and live sessions.</p>

      {days.length === 0 ? (
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 36, textAlign: 'center' }}>
          <p style={{ color: T.muted, margin: 0 }}>
            {data.hasLiveSessions ? 'Nothing scheduled in this window.' : 'More experiences are coming. Join a club to see your weekly mission drops here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {days.map((k) => (
            <div key={k}>
              <div style={{ font: "600 12px 'Space Grotesk'", letterSpacing: '.08em', textTransform: 'uppercase', color: T.muted2, margin: '0 0 8px' }}>{fmtDay(k)}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {groups[k].map((it, i) => {
                  const linkable = it.type === 'live_session' && it.eventId;
                  const rowStyle = {
                    display: 'flex', alignItems: 'center', gap: 12, background: T.card,
                    border: `1px solid ${T.line}`, borderRadius: 14, padding: '12px 15px',
                    borderLeft: `3px solid ${it.type === 'live_session' ? '#ff6b6b' : (it.accent || T.gold)}`,
                    textDecoration: 'none',
                  };
                  const Wrap = linkable ? Link : 'div';
                  const wrapProps = linkable ? { href: `${BASE}/live/${it.eventId}` } : {};
                  return (
                  <Wrap key={i} {...wrapProps} style={rowStyle}>
                    <span style={{ fontSize: 18 }}>{it.type === 'live_session' ? '🔴' : '🔓'}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ font: "600 14.5px 'Space Grotesk'", color: T.ink }}>
                        {it.type === 'live_session' ? it.title : `${it.clubName} · Week ${it.weekNumber}: ${it.title}`}
                      </div>
                      <div style={{ fontSize: 12.5, color: T.muted }}>
                        {it.type === 'live_session' ? `Live session · ${it.clubName}` : 'New mission unlocks'}
                        {' · '}{new Date(it.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: it.type === 'live_session' ? 'rgba(255,107,107,.14)' : 'rgba(242,199,121,.12)', color: it.type === 'live_session' ? '#ff6b6b' : T.gold, font: "600 11px 'Space Grotesk'" }}>
                      {it.type === 'live_session' ? 'Live' : 'Drop'}
                    </span>
                  </Wrap>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
