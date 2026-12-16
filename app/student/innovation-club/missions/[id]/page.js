'use client';

// Mission detail + play/submit — Techverse 6.4 mission screen (circuit cover,
// glass brief, chips) wired to the live IC5 backend. Interactive-game weeks play
// in MissionGame (server-graded); written/creative weeks use the submission flow.
// The answer key (brief.criteria / interactiveConfig.solution) is never sent here.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';
import MissionGame from '../../_shell/MissionGame';
import { TechverseStyles, STAGE_NAME, DIFF_LABEL, coverSrc, pad2, fmtDate, CLUBS_WITH_COVERS } from '../../_shell/techverse';
import { SocialStyles } from '../../_shell/social';

const BADGE = {
  available: { fg: T.gold, label: 'Available' },
  in_progress: { fg: T.blue, label: 'In progress' },
  under_review: { fg: T.purple, label: 'Under review' },
  needs_revision: { fg: '#ff9a9a', label: 'Needs revision' },
  complete: { fg: T.green, label: 'Complete' },
  locked: { fg: T.muted2, label: 'Locked' },
};

function Chip({ tone, children }) {
  return <span className="tv-chip" style={{ color: tone }}>{children}</span>;
}
function BriefBlock({ label, children }) {
  return <div className="tv-brief-block"><h4>{label}</h4><p>{children}</p></div>;
}

function ShareBox({ submission, onShared }) {
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState('');
  const [state, setState] = useState(submission?.sharedToCommunity ? 'shared' : 'idle');
  const [err, setErr] = useState(null);

  if (state === 'shared') {
    return <p style={{ color: T.purple, fontSize: 13.5, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.green2}` }}>Shared to the community — pending moderator approval. Sharing never affects your score.</p>;
  }
  const submit = async () => {
    try {
      await studentIC.shareMissionToCommunity({ submissionId: submission._id, caption });
      setState('shared'); onShared?.();
    } catch (e) { setErr(e?.response?.data?.error || 'Could not share.'); }
  };
  return (
    <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${T.green2}` }}>
      {!open ? (
        <button className="tv-btn ghost" onClick={() => setOpen(true)}>Share to Community</button>
      ) : (
        <div>
          <p style={{ color: T.muted, fontSize: 13, margin: '0 0 8px' }}>A safe result card is generated from your submission — no answer keys. Add a caption:</p>
          <input className="tv-input" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Say something about your result…" />
          {err && <p style={{ color: '#ff9a9a', fontSize: 13, marginTop: 8 }}>{err}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="tv-btn primary" onClick={submit}>Share</button>
            <button className="tv-btn ghost" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MissionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [m, setM] = useState(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [caption, setCaption] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    studentIC.getMission5(id).then((d) => {
      setM(d);
      setContent(d.mySubmission?.content || '');
      setCaption(d.mySubmission?.caption || '');
      setFileUrl(d.mySubmission?.fileUrl || '');
      setFileName(d.mySubmission?.fileUrl ? decodeURIComponent(d.mySubmission.fileUrl.split('/').pop()) : '');
    }).catch(() => {}).finally(() => setLoading(false));

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { setMsg({ ok: false, text: 'File is larger than 50MB.' }); return; }
    setUploading(true); setMsg(null);
    try {
      const blob = await upload(`ic5/${Date.now()}-${file.name}`, file, { access: 'public', handleUploadUrl: '/api/upload' });
      setFileUrl(blob.url); setFileName(file.name);
    } catch { setMsg({ ok: false, text: 'Upload failed. Please try again.' }); }
    finally { setUploading(false); }
  };

  useEffect(() => { load(); }, [id]);

  if (loading) return <p style={{ color: T.muted }}>Loading mission…</p>;
  if (!m) return <p style={{ color: T.muted }}>Mission not found.</p>;

  const st = BADGE[m.status] || BADGE.locked;
  const editable = ['available', 'in_progress', 'needs_revision'].includes(m.status);
  const done = m.status === 'complete';
  const reviewing = m.status === 'under_review';
  const isSocial = m.clubKey === 'social-impact';
  const Skin = isSocial ? SocialStyles : TechverseStyles;
  const wrap = isSocial ? 'six' : 'tvx';
  const hasCover = CLUBS_WITH_COVERS.has(m.clubKey);

  const save = async (submit) => {
    setBusy(true); setMsg(null);
    try {
      const fn = submit ? studentIC.submitMission5 : studentIC.saveDraft5;
      const res = await fn(id, { content, caption, fileUrl });
      if (submit) {
        setMsg({ ok: true, text: res.status === 'complete' ? `That's a power move — +${res.xpAwarded} XP!` : 'Submitted for review. XP lands once a reviewer approves it.' });
      } else {
        setMsg({ ok: true, text: 'Draft saved privately.' });
      }
      await load();
    } catch (e) {
      setMsg({ ok: false, text: e?.response?.data?.error || 'Something went wrong.' });
    } finally { setBusy(false); }
  };

  if (m.status === 'locked') {
    return (
      <div className={wrap}>
        <Skin />
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 34, marginBottom: 10 }}>🔒</div>
          <h1 style={{ font: "700 24px 'Space Grotesk', sans-serif", color: T.ink }}>Something new is loading</h1>
          <p style={{ color: T.muted, marginTop: 8 }}>Week {m.weekNumber} unlocks {fmtDate(m.unlockAt)}.</p>
          <button className="tv-btn ghost" style={{ marginTop: 18 }} onClick={() => router.back()}>Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <Skin />
      <div className="tv-detail">
        <button className="tv-back" onClick={() => router.back()}>← Back to missions</button>

        {/* Cover banner */}
        <div className="tv-cover" style={!hasCover ? { background: 'radial-gradient(ellipse at 75% 10%,#16465f,#0d2331 55%,#07131d)' } : undefined}>
          {hasCover && <img src={coverSrc(m.weekNumber, m.clubKey)} alt="" aria-hidden />}
          <span className="tv-status-pill" style={{ color: st.fg, border: `1px solid ${st.fg}` }}>{st.label}</span>
          <div className="tv-cover-cap">
            <div className="tv-label">Week {pad2(m.weekNumber)} · {m.format}</div>
            <h1>{m.title}</h1>
          </div>
        </div>

        {/* Chips */}
        {(m.missionStage || m.difficulty || m.durationLabel || m.skills?.length > 0) && (
          <div className="tv-chips">
            {m.missionStage && STAGE_NAME[m.missionStage] && <Chip tone={T.blue}>{STAGE_NAME[m.missionStage]}</Chip>}
            {m.difficulty && <Chip tone={T.gold}>{DIFF_LABEL[m.difficulty] || m.difficulty}</Chip>}
            {m.durationLabel && <Chip tone={T.muted2}>{m.durationLabel}</Chip>}
            {(m.skills || []).map((s) => <Chip key={s} tone={T.green}>{s}</Chip>)}
          </div>
        )}

        {/* Challenge */}
        <section className="tv-section">
          <h3 className="tv-sec-label">Your challenge</h3>
          <p>{m.challenge}</p>
          {m.shareableResult && (
            <p style={{ color: T.muted, fontSize: 13, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.line}` }}>
              <b style={{ color: T.muted2 }}>Result:</b> {m.shareableResult} · worth up to {m.xpAward} XP
            </p>
          )}
        </section>

        {/* Brief (student-safe; criteria/answer key withheld by the backend) */}
        {(m.brief?.materials || m.brief?.instructions || m.brief?.hint || m.brief?.variants) && (
          <section className="tv-section">
            <h3 className="tv-sec-label">Mission brief</h3>
            {m.brief?.materials && <BriefBlock label="What you'll use">{m.brief.materials}</BriefBlock>}
            {m.brief?.instructions && <BriefBlock label="How it works">{m.brief.instructions}</BriefBlock>}
            {m.brief?.variants && <BriefBlock label="Ways to play">{m.brief.variants}</BriefBlock>}
            {m.brief?.hint && (
              <div className="tv-hint">
                <span style={{ fontSize: 15 }}>💡</span>
                <p>{m.brief.hint.replace(/^hint:\s*/i, '')}</p>
              </div>
            )}
          </section>
        )}

        {/* Work area */}
        {done ? (
          <section className="tv-section tv-done">
            <h3>Mission complete ✓</h3>
            <p style={{ margin: '8px 0 6px', whiteSpace: 'pre-wrap' }}>{m.mySubmission?.content}</p>
            <p style={{ color: T.muted, fontSize: 13 }}>Earned {m.mySubmission?.xpAwarded} XP.</p>
            <ShareBox submission={m.mySubmission} onShared={load} />
          </section>
        ) : m.interactiveType === 'game' ? (
          <MissionGame mission={m} onComplete={load} />
        ) : (
          <section className="tv-section">
            <h3 className="tv-sec-label">{reviewing ? 'Your submission (under review)' : 'Your work'}</h3>
            {editable && m.reviewRequired && (
              <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.5, margin: '0 0 10px' }}>
                This is a written challenge — a reviewer reads it for quality (up to 5 bonus XP on top of 5 for completing it). Follow the brief above for length and structure.
              </p>
            )}
            {m.status === 'needs_revision' && <p style={{ color: '#ff9a9a', fontSize: 13, margin: '0 0 10px' }}>Every idea can evolve — update your work and resubmit.</p>}
            <textarea className="tv-textarea" value={content} onChange={(e) => setContent(e.target.value)} disabled={!editable || busy}
              placeholder="Describe or paste your work here…" rows={6} style={{ opacity: editable ? 1 : 0.7 }} />
            <input className="tv-input" value={caption} onChange={(e) => setCaption(e.target.value)} disabled={!editable || busy}
              placeholder="Optional caption / note" style={{ marginTop: 10, opacity: editable ? 1 : 0.7 }} />
            {editable && (
              <div style={{ marginTop: 12 }}>
                {fileUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(240,197,106,.10)', border: `1px solid ${T.gold}`, borderRadius: 12, padding: '10px 12px' }}>
                    <span style={{ fontSize: 16 }}>📎</span>
                    <a href={fileUrl} target="_blank" rel="noreferrer" style={{ flex: 1, color: T.ink, fontSize: 13, textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName || 'Attached file'}</a>
                    <button onClick={() => { setFileUrl(''); setFileName(''); }} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: 16 }}>✕</button>
                  </div>
                ) : (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 12, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, cursor: uploading ? 'default' : 'pointer', font: "600 13.5px 'Space Grotesk'" }}>
                    {uploading ? 'Uploading…' : '📎 Attach a file'}
                    <input type="file" accept="image/*,video/*,audio/*,application/pdf" disabled={uploading} onChange={onPickFile} style={{ display: 'none' }} />
                  </label>
                )}
              </div>
            )}
            <p style={{ color: T.muted2, fontSize: 12, marginTop: 8 }}>
              {m.submissionFormats?.length > 0 ? `Accepted: ${m.submissionFormats.join(', ')}` : 'Images, video, audio or PDF · up to 50MB'}
            </p>
            {msg && <p style={{ color: msg.ok ? T.green : '#ff9a9a', fontSize: 13.5, marginTop: 12 }}>{msg.text}</p>}
            {editable && (
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button className="tv-btn ghost" onClick={() => save(false)} disabled={busy}>Save draft</button>
                <button className="tv-btn primary" onClick={() => save(true)} disabled={busy || uploading || (!content.trim() && !fileUrl)}>
                  {m.reviewRequired ? 'Submit for review' : 'Submit & complete'}
                </button>
              </div>
            )}
            {reviewing && <p style={{ color: T.purple, fontSize: 13.5, marginTop: 14 }}>Your creation is under review. You can’t edit it until a reviewer responds.</p>}
          </section>
        )}
      </div>
    </div>
  );
}
