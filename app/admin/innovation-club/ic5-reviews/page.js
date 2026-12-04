'use client';

// IC 5.0 — submission review queue. Approve (award 5 completion + 0–5 quality XP)
// or request a revision with feedback.
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { adminICPanel } from '@/lib/api';

const GOLD = '#D4AF37';

export default function IC5ReviewsPage() {
  const [status, setStatus] = useState('under_review');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({}); // id -> {quality, feedback}
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    adminICPanel.ic5ListReviews(status).then((d) => setReviews(d.reviews || [])).catch(() => {}).finally(() => setLoading(false));
  }, [status]);
  useEffect(() => { load(); }, [load]);

  const act = async (id, action) => {
    setBusy(id);
    const d = draft[id] || {};
    try {
      await adminICPanel.ic5ActReview(id, { action, qualityXp: d.quality ?? 5, feedback: d.feedback || '' });
      load();
    } finally { setBusy(null); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0b0d', color: '#e8e8ea', padding: '28px clamp(14px,3vw,40px)' }}>
      <Link href="/admin/innovation-club" style={{ color: '#8a8a92', fontSize: 13, textDecoration: 'none' }}>← Innovation Club</Link>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: '10px 0 4px' }}>IC 5.0 · Review Queue</h1>
      <p style={{ color: '#9a9aa2', margin: '0 0 20px' }}>Score creative & open-task submissions. Approving awards completion + quality XP.</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['under_review', 'needs_revision'].map((s) => (
          <button key={s} onClick={() => setStatus(s)} style={{
            padding: '8px 14px', borderRadius: 9, cursor: 'pointer', border: `1px solid ${status === s ? GOLD : '#2a2a30'}`,
            background: status === s ? 'rgba(212,175,55,.14)' : 'transparent', color: status === s ? GOLD : '#9a9aa2', fontWeight: 600, fontSize: 13,
          }}>{s === 'under_review' ? 'Awaiting review' : 'Needs revision'}</button>
        ))}
        <button onClick={load} style={{ marginLeft: 'auto', padding: '8px 14px', borderRadius: 9, border: '1px solid #2a2a30', background: 'transparent', color: '#9a9aa2', cursor: 'pointer', fontSize: 13 }}>Refresh</button>
      </div>

      {loading ? <p style={{ color: '#9a9aa2' }}>Loading…</p> : reviews.length === 0 ? (
        <div style={{ border: '1px solid #1f1f25', borderRadius: 14, padding: 36, textAlign: 'center', color: '#7a7a82' }}>Nothing in this queue. 🎉</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {reviews.map((r) => {
            const d = draft[r._id] || { quality: 5, feedback: '' };
            return (
              <div key={r._id} style={{ border: '1px solid #1f1f25', borderRadius: 14, padding: 18, background: '#121216' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: GOLD }}>{r.clubName} · Week {r.weekNumber}</span>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{r.missionTitle}</div>
                    <div style={{ fontSize: 12, color: '#7a7a82' }}>{r.format} · student {r.studentRef} · {r.revisionCount ? `revision ${r.revisionCount}` : 'first submission'}</div>
                  </div>
                </div>
                <div style={{ background: '#0b0b0d', border: '1px solid #1f1f25', borderRadius: 10, padding: 12, margin: '8px 0', fontSize: 14, color: '#d8d8dc', whiteSpace: 'pre-wrap' }}>
                  {r.content || <em style={{ color: '#7a7a82' }}>No text</em>}
                  {r.caption && <div style={{ color: '#9a9aa2', marginTop: 6 }}>Caption: {r.caption}</div>}
                  {r.fileUrl && <a href={r.fileUrl} target="_blank" rel="noreferrer" style={{ color: GOLD, display: 'block', marginTop: 6 }}>View attached file ↗</a>}
                </div>
                <p style={{ fontSize: 12, color: '#7a7a82', margin: '0 0 8px' }}>Expected result: {r.shareableResult}</p>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: 13, color: '#9a9aa2' }}>Quality XP:&nbsp;
                    <select value={d.quality} onChange={(e) => setDraft({ ...draft, [r._id]: { ...d, quality: Number(e.target.value) } })}
                      style={{ background: '#0b0b0d', border: '1px solid #2a2a30', borderRadius: 8, color: '#e8e8ea', padding: '6px 8px' }}>
                      {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>
                  <input value={d.feedback} onChange={(e) => setDraft({ ...draft, [r._id]: { ...d, feedback: e.target.value } })} placeholder="Feedback (shown to student)"
                    style={{ flex: 1, minWidth: 180, background: '#0b0b0d', border: '1px solid #2a2a30', borderRadius: 8, color: '#e8e8ea', padding: '8px 10px', fontSize: 13 }} />
                  <button disabled={busy === r._id} onClick={() => act(r._id, 'revise')} style={{ padding: '8px 14px', borderRadius: 9, border: '1px solid #5a4a2a', background: 'transparent', color: '#e0b84a', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Request revision</button>
                  <button disabled={busy === r._id} onClick={() => act(r._id, 'approve')} style={{ padding: '8px 18px', borderRadius: 9, border: 'none', background: GOLD, color: '#1a1a1a', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Approve · {5 + (d.quality ?? 5)} XP</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
