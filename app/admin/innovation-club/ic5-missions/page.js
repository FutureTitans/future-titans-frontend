'use client';

// IC 5.0 — mission management. View the 156 missions per club; toggle publish,
// edit title/challenge/expected result, and flip the review requirement.
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { adminICPanel } from '@/lib/api';

const GOLD = '#D4AF37';

export default function IC5MissionsPage() {
  const [clubs, setClubs] = useState([]);
  const [clubKey, setClubKey] = useState('techverse');
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null); // mission being edited
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    adminICPanel.ic5ListMissions(clubKey).then((d) => { setClubs(d.clubs || []); setMissions(d.missions || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [clubKey]);
  useEffect(() => { load(); }, [load]);

  const patch = async (id, body) => {
    setBusy(id);
    try { await adminICPanel.ic5UpdateMission(id, body); setEdit(null); load(); } finally { setBusy(null); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0b0d', color: '#e8e8ea', padding: '28px clamp(14px,3vw,40px)' }}>
      <Link href="/admin/innovation-club" style={{ color: '#8a8a92', fontSize: 13, textDecoration: 'none' }}>← Innovation Club</Link>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: '10px 0 4px' }}>IC 5.0 · Missions</h1>
      <p style={{ color: '#9a9aa2', margin: '0 0 20px' }}>52 weekly missions per club. Each student unlocks them on their own weekly clock — there is no global schedule to set.</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {clubs.map((c) => (
          <button key={c.clubKey} onClick={() => setClubKey(c.clubKey)} style={{
            padding: '8px 14px', borderRadius: 9, cursor: 'pointer',
            border: `1px solid ${clubKey === c.clubKey ? (c.accent || GOLD) : '#2a2a30'}`,
            background: clubKey === c.clubKey ? `${c.accent || GOLD}22` : 'transparent',
            color: clubKey === c.clubKey ? '#fff' : '#9a9aa2', fontWeight: 600, fontSize: 13,
          }}>{c.name}</button>
        ))}
      </div>

      {loading ? <p style={{ color: '#9a9aa2' }}>Loading…</p> : (
        <div style={{ display: 'grid', gap: 8 }}>
          {missions.map((m) => (
            <div key={m._id} style={{ border: '1px solid #1f1f25', borderRadius: 12, padding: '12px 14px', background: '#121216' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ font: '700 13px monospace', color: GOLD, width: 42 }}>W{m.weekNumber}</span>
                <span style={{ flex: 1, minWidth: 160, fontWeight: 600, fontSize: 14.5 }}>{m.title}</span>
                <span style={{ fontSize: 11, color: '#7a7a82' }}>{m.format}</span>
                {m.interactiveType === 'game' && <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'rgba(66,168,255,.14)', color: '#42a8ff' }}>game</span>}
                {m.reviewRequired && <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'rgba(242,199,121,.14)', color: GOLD }}>review</span>}
                <span style={{ fontSize: 11, color: '#7a7a82' }}>{m.completionsCount || 0} done</span>
                <button onClick={() => patch(m._id, { isPublished: !m.isPublished })} disabled={busy === m._id} style={{
                  padding: '5px 12px', borderRadius: 999, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                  border: `1px solid ${m.isPublished ? '#2E7D46' : '#5a2a2a'}`,
                  background: m.isPublished ? 'rgba(46,125,70,.16)' : 'transparent',
                  color: m.isPublished ? '#7fd89a' : '#ff8a8a',
                }}>{m.isPublished ? 'Published' : 'Hidden'}</button>
                <button onClick={() => setEdit(edit?._id === m._id ? null : { ...m })} style={{ padding: '5px 12px', borderRadius: 999, border: '1px solid #2a2a30', background: 'transparent', color: '#9a9aa2', cursor: 'pointer', fontSize: 12 }}>Edit</button>
              </div>

              {edit?._id === m._id && (
                <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                  <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Title"
                    style={inp} />
                  <textarea value={edit.challenge || ''} onChange={(e) => setEdit({ ...edit, challenge: e.target.value })} placeholder="Challenge (the task shown to students)" rows={3} style={inp} />
                  <input value={edit.shareableResult || ''} onChange={(e) => setEdit({ ...edit, shareableResult: e.target.value })} placeholder="Expected shareable result" style={inp} />
                  <label style={{ fontSize: 13, color: '#9a9aa2', display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="checkbox" checked={!!edit.reviewRequired} onChange={(e) => setEdit({ ...edit, reviewRequired: e.target.checked })} />
                    Requires manual review (open / creative task)
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => patch(m._id, { title: edit.title, challenge: edit.challenge, shareableResult: edit.shareableResult, reviewRequired: edit.reviewRequired })} disabled={busy === m._id}
                      style={{ padding: '8px 18px', borderRadius: 9, border: 'none', background: GOLD, color: '#1a1a1a', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Save</button>
                    <button onClick={() => setEdit(null)} style={{ padding: '8px 14px', borderRadius: 9, border: '1px solid #2a2a30', background: 'transparent', color: '#9a9aa2', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const inp = { background: '#0b0b0d', border: '1px solid #2a2a30', borderRadius: 8, color: '#e8e8ea', padding: '9px 11px', fontSize: 13, width: '100%', fontFamily: 'inherit' };
