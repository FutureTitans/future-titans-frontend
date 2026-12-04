'use client';

// IC 5.0 — community moderation. Approve or remove posts; pending queue
// holds mission-shares + auto-hidden (reported) posts.
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { adminICPanel } from '@/lib/api';

const GOLD = '#D4AF37';
const TABS = [
  { k: 'pending', label: 'Pending' },
  { k: 'approved', label: 'Approved' },
  { k: 'removed', label: 'Removed' },
];

export default function IC5CommunityPage() {
  const [tab, setTab] = useState('pending');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    adminICPanel.ic5ListPosts(tab).then((d) => setPosts(d.posts || d || [])).catch(() => setPosts([])).finally(() => setLoading(false));
  }, [tab]);
  useEffect(() => { load(); }, [load]);

  const moderate = async (id, action) => {
    setBusy(id);
    try { await adminICPanel.ic5ModeratePost(id, action); load(); } finally { setBusy(null); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0b0d', color: '#e8e8ea', padding: '28px clamp(14px,3vw,40px)' }}>
      <Link href="/admin/innovation-club" style={{ color: '#8a8a92', fontSize: 13, textDecoration: 'none' }}>← Innovation Club</Link>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: '10px 0 4px' }}>IC 5.0 · Community</h1>
      <p style={{ color: '#9a9aa2', margin: '0 0 20px' }}>Mission-shares and reported posts land in Pending. Text posts publish instantly; posts hit by 3+ reports are auto-hidden here.</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{
            padding: '8px 14px', borderRadius: 9, cursor: 'pointer', border: `1px solid ${tab === t.k ? GOLD : '#2a2a30'}`,
            background: tab === t.k ? 'rgba(212,175,55,.14)' : 'transparent', color: tab === t.k ? GOLD : '#9a9aa2', fontWeight: 600, fontSize: 13,
          }}>{t.label}</button>
        ))}
        <button onClick={load} style={{ marginLeft: 'auto', padding: '8px 14px', borderRadius: 9, border: '1px solid #2a2a30', background: 'transparent', color: '#9a9aa2', cursor: 'pointer', fontSize: 13 }}>Refresh</button>
      </div>

      {loading ? <p style={{ color: '#9a9aa2' }}>Loading…</p> : posts.length === 0 ? (
        <div style={{ border: '1px solid #1f1f25', borderRadius: 14, padding: 36, textAlign: 'center', color: '#7a7a82' }}>No posts here.</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {posts.map((p) => (
            <div key={p._id} style={{ border: '1px solid #1f1f25', borderRadius: 14, padding: 18, background: '#121216' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: '#9a9aa2' }}>
                  <span style={{ fontWeight: 700, color: '#d8d8dc' }}>{p.authorName || 'Student'}</span>
                  {' · '}{p.type === 'mission_share' ? 'Mission share' : 'Text post'}
                  {p.clubKey ? ` · ${p.clubKey}` : ''}
                  {p.reports?.length ? <span style={{ color: '#ff8a8a' }}> · {p.reports.length} report{p.reports.length > 1 ? 's' : ''}</span> : ''}
                </div>
              </div>
              {p.title && <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{p.title}</div>}
              {p.body && <p style={{ fontSize: 14, color: '#d8d8dc', margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>{p.body}</p>}
              {p.resultCard && (
                <div style={{ background: '#0b0b0d', border: '1px solid #1f1f25', borderRadius: 10, padding: 12, marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em' }}>{p.resultCard.clubName || p.clubKey} · Week {p.resultCard.weekNumber}</div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{p.resultCard.missionTitle || p.missionTitle}</div>
                  {p.resultCard.excerpt && <p style={{ fontSize: 13, color: '#b8b8c0', margin: '6px 0 0' }}>{p.resultCard.excerpt}</p>}
                  {p.resultCard.mediaUrl && <a href={p.resultCard.mediaUrl} target="_blank" rel="noreferrer" style={{ color: GOLD, fontSize: 13, display: 'block', marginTop: 6 }}>View media ↗</a>}
                </div>
              )}
              {p.reports?.length > 0 && (
                <div style={{ fontSize: 12, color: '#ff8a8a', marginBottom: 8 }}>Reports: {p.reports.map((r) => r.reason).filter(Boolean).join(' · ') || '(no reason given)'}</div>
              )}
              <div style={{ display: 'flex', gap: 10 }}>
                {tab !== 'approved' && <button disabled={busy === p._id} onClick={() => moderate(p._id, 'approve')} style={{ padding: '8px 16px', borderRadius: 9, border: 'none', background: GOLD, color: '#1a1a1a', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Approve</button>}
                {tab !== 'removed' && <button disabled={busy === p._id} onClick={() => moderate(p._id, 'remove')} style={{ padding: '8px 16px', borderRadius: 9, border: '1px solid #5a2a2a', background: 'transparent', color: '#ff8a8a', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Remove</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
