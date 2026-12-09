'use client';

// Badges — "Your badge collection." Premium metallic vault, locked/unlocked states.
import { useEffect, useState } from 'react';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

function Badge({ b, accent }) {
  const earned = b.earned;
  const pct = Math.min(100, Math.round((b.current / b.target) * 100));
  return (
    <div style={{
      background: earned ? `linear-gradient(150deg, ${accent}22, ${T.card})` : T.card,
      border: `1px solid ${earned ? accent : T.line}`, borderRadius: 16, padding: 16, opacity: earned ? 1 : .72,
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 13, display: 'grid', placeItems: 'center', fontSize: 22,
        background: earned ? `radial-gradient(circle at 30% 25%, ${accent}, ${T.gold2})` : T.panel2,
        border: `1px solid ${earned ? accent : T.line2}`, filter: earned ? 'none' : 'grayscale(1)',
      }}>{earned ? '🏅' : '🔒'}</div>
      <div style={{ font: "700 14.5px 'Space Grotesk'", color: earned ? T.ink : T.muted }}>{b.name}</div>
      <div style={{ fontSize: 12, color: T.muted2, flex: 1 }}>{b.criteria || (b.kind === 'xp' ? `${b.target} club XP` : b.kind === 'completion' ? 'Complete all 52 missions' : '')}</div>
      {!earned && b.target > 1 && (
        <>
          <div style={{ height: 5, borderRadius: 5, background: T.panel2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: accent, borderRadius: 5 }} />
          </div>
          <div style={{ fontSize: 11, color: T.muted2 }}>{b.current}/{b.target}</div>
        </>
      )}
      {earned && <div style={{ fontSize: 11, color: accent, fontWeight: 600 }}>Unlocked</div>}
    </div>
  );
}

export default function BadgesPage() {
  const [data, setData] = useState(null);
  useEffect(() => { studentIC.getBadges5().then(setData).catch(() => {}); }, []);
  if (!data) return <p style={{ color: T.muted }}>Loading your vault…</p>;

  const accentFor = (k) => (data.clubs || []).find((c) => c.clubKey === k)?.accent || T.gold;
  const groups = data.groups || {};
  const sections = [
    { key: 'special', name: 'Special & Milestone', accent: T.gold, items: groups.special },
    { key: 'techverse', name: 'Techverse', accent: accentFor('techverse'), items: groups.techverse },
    { key: 'social-impact', name: 'Social Impact Club', accent: accentFor('social-impact'), items: groups['social-impact'] },
    { key: 'creator-studio', name: 'Creator Studio', accent: accentFor('creator-studio'), items: groups['creator-studio'] },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        <div>
          <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>Badges</p>
          <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: 0, letterSpacing: '-.02em' }}>Your badge collection.</h1>
        </div>
        <div style={{ font: "700 16px 'JetBrains Mono', monospace", color: T.gold }}>{data.earnedCount}/{data.total} unlocked</div>
      </div>

      {sections.map((s) => s.items?.length > 0 && (
        <section key={s.key} style={{ marginBottom: 28 }}>
          <h3 style={{ font: "600 13px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', color: s.accent, margin: '0 0 12px' }}>{s.name}</h3>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
            {s.items.map((b) => <Badge key={b.key} b={b} accent={s.accent} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
