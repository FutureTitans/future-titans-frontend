'use client';

// Mission detail + submission. Read brief → draft (private) → submit.
// Objective missions complete instantly (+XP); open/creative go to review.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';
import MissionGame from '../../_shell/MissionGame';

const BADGE = {
  available: { fg: T.gold, label: 'Available' },
  in_progress: { fg: T.blue, label: 'In progress' },
  under_review: { fg: T.purple, label: 'Under review' },
  needs_revision: { fg: '#ff9a9a', label: 'Needs revision' },
  complete: { fg: T.green, label: 'Complete' },
  locked: { fg: T.muted2, label: 'Locked' },
};

// Full-form SURGE stage names (canonical). The API sends the key.
const STAGE_NAMES = {
  'spot-shift': 'Spot & Shift',
  'unbundle-understand': 'Unbundle & Understand',
  'reframe-run': 'Reframe & Run',
  'generate-go': 'Generate & Go',
  'evaluate-empower': 'Evaluate & Empower',
};
const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Advanced' };

// Small glass chip for stage / difficulty / duration / skills.
function Chip({ tone, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 11px', borderRadius: 999, border: `1px solid ${tone}`, color: tone, background: 'rgba(255,255,255,.02)', font: "600 11.5px 'Space Grotesk', sans-serif", letterSpacing: '.01em' }}>{children}</span>
  );
}

// A glass metric tile for the mission hero — matches the prototype's .tv-hero-metric.
function HeroMetric({ label, value }) {
  return (
    <div style={{ background: 'rgba(255,255,255,.065)', border: '1px solid rgba(255,255,255,.09)', backdropFilter: 'blur(16px)', borderRadius: 18, padding: '14px 14px 13px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.04)' }}>
      <small style={{ display: 'block', color: '#9db7c5', fontSize: 11, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{label}</small>
      <b style={{ display: 'block', fontSize: 'clamp(17px,2.4vw,24px)', letterSpacing: '-.04em', color: '#f9fcff', fontFamily: "'Space Grotesk', sans-serif" }}>{value}</b>
    </div>
  );
}

// A labelled block of the Techverse 6.4 brief (materials / instructions / variants).
function BriefBlock({ label, children }) {
  return (
    <div style={{ marginTop: 16 }}>
      <h4 style={{ font: "600 11px 'Space Grotesk', sans-serif", letterSpacing: '.12em', textTransform: 'uppercase', color: T.muted2, margin: '0 0 6px' }}>{label}</h4>
      <p style={{ color: T.text, fontSize: 14, lineHeight: 1.6, margin: 0 }}>{children}</p>
    </div>
  );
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
        <button onClick={() => setOpen(true)} style={{ padding: '10px 18px', borderRadius: 11, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, cursor: 'pointer', font: "600 13.5px 'Space Grotesk'" }}>Share to Community</button>
      ) : (
        <div>
          <p style={{ color: T.muted, fontSize: 13, margin: '0 0 8px' }}>A safe result card is generated from your submission — no answer keys. Add a caption:</p>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Say something about your result…"
            style={{ width: '100%', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '10px 12px', font: "400 13.5px 'Instrument Sans'" }} />
          {err && <p style={{ color: '#ff9a9a', fontSize: 13, marginTop: 8 }}>{err}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button onClick={submit} style={{ padding: '9px 18px', borderRadius: 10, background: T.gold, border: 'none', color: '#071116', cursor: 'pointer', font: "700 13px 'Space Grotesk'" }}>Share</button>
            <button onClick={() => setOpen(false)} style={{ padding: '9px 16px', borderRadius: 10, background: 'transparent', border: `1px solid ${T.line2}`, color: T.muted, cursor: 'pointer' }}>Cancel</button>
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
      const blob = await upload(`ic5/${Date.now()}-${file.name}`, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      setFileUrl(blob.url);
      setFileName(file.name);
    } catch {
      setMsg({ ok: false, text: 'Upload failed. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  if (loading) return <p style={{ color: T.muted }}>Loading mission…</p>;
  if (!m) return <p style={{ color: T.muted }}>Mission not found.</p>;

  const st = BADGE[m.status] || BADGE.locked;
  const editable = ['available', 'in_progress', 'needs_revision'].includes(m.status);
  const done = m.status === 'complete';
  const reviewing = m.status === 'under_review';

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
    } finally {
      setBusy(false);
    }
  };

  if (m.status === 'locked') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ fontSize: 34, marginBottom: 10 }}>🔒</div>
        <h1 style={{ font: "700 24px 'Space Grotesk', sans-serif", color: T.ink }}>Something new is loading</h1>
        <p style={{ color: T.muted, marginTop: 8 }}>Week {m.weekNumber} unlocks {m.unlockAt ? new Date(m.unlockAt).toLocaleDateString() : 'soon'}.</p>
        <button onClick={() => router.back()} style={{ marginTop: 18, padding: '10px 20px', borderRadius: 11, background: T.panel2, border: `1px solid ${T.line2}`, color: T.ink, cursor: 'pointer' }}>Back</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', font: "500 13px 'Instrument Sans'", marginBottom: 14 }}>← Back to missions</button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ font: "600 11px 'Space Grotesk', sans-serif", letterSpacing: '.16em', textTransform: 'uppercase', color: T.gold }}>Week {m.weekNumber} · {m.format}</span>
        <span style={{ padding: '3px 10px', borderRadius: 999, border: `1px solid ${st.fg}`, color: st.fg, font: "600 11px 'Space Grotesk', sans-serif" }}>{st.label}</span>
      </div>
      <h1 style={{ font: "700 clamp(24px,4vw,32px) 'Space Grotesk', sans-serif", color: T.ink, margin: '0 0 12px', letterSpacing: '-.02em' }}>{m.title}</h1>

      {/* Stage / difficulty / duration / skills chips */}
      {(m.missionStage || m.difficulty || m.durationLabel || m.skills?.length > 0) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 18px' }}>
          {m.missionStage && STAGE_NAMES[m.missionStage] && <Chip tone={T.blue}>{STAGE_NAMES[m.missionStage]}</Chip>}
          {m.difficulty && <Chip tone={T.gold}>{DIFF_LABEL[m.difficulty] || m.difficulty}</Chip>}
          {m.durationLabel && <Chip tone={T.muted2}>{m.durationLabel}</Chip>}
          {(m.skills || []).map((s) => <Chip key={s} tone={T.green}>{s}</Chip>)}
        </div>
      )}

      {/* Brief */}
      <section style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 20, marginBottom: 18 }}>
        <h3 style={{ font: "600 12px 'Space Grotesk', sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 8px' }}>Your challenge</h3>
        <p style={{ color: T.text, fontSize: 15.5, lineHeight: 1.6, margin: 0 }}>{m.challenge}</p>
        {m.shareableResult && (
          <p style={{ color: T.muted, fontSize: 13, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.line}` }}>
            <b style={{ color: T.muted2 }}>Result:</b> {m.shareableResult} · worth up to {m.xpAward} XP
          </p>
        )}
      </section>

      {/* Techverse 6.4 mission brief: materials, instructions, hint, ways to play.
          The scoring criteria / answer key are intentionally NOT sent to the client. */}
      {(m.brief?.materials || m.brief?.instructions || m.brief?.hint || m.brief?.variants) && (
        <section style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 20, marginBottom: 18 }}>
          <h3 style={{ font: "600 12px 'Space Grotesk', sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: 0 }}>Mission brief</h3>
          {m.brief?.materials && <BriefBlock label="What you'll use">{m.brief.materials}</BriefBlock>}
          {m.brief?.instructions && <BriefBlock label="How it works">{m.brief.instructions}</BriefBlock>}
          {m.brief?.variants && <BriefBlock label="Ways to play">{m.brief.variants}</BriefBlock>}
          {m.brief?.hint && (
            <div style={{ marginTop: 16, display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(242,199,121,.08)', border: `1px solid ${T.gold}`, borderRadius: 12, padding: '12px 14px' }}>
              <span style={{ fontSize: 15 }}>💡</span>
              <p style={{ color: T.text, fontSize: 13.5, lineHeight: 1.55, margin: 0 }}>{m.brief.hint.replace(/^hint:\s*/i, '')}</p>
            </div>
          )}
        </section>
      )}

      {/* Work area */}
      {done ? (
        <section style={{ background: 'rgba(24,197,138,.08)', border: `1px solid ${T.green2}`, borderRadius: T.radius, padding: 20 }}>
          <h3 style={{ font: "700 18px 'Space Grotesk', sans-serif", color: T.green, margin: '0 0 8px' }}>Mission complete ✓</h3>
          <p style={{ color: T.text, fontSize: 14, margin: '0 0 6px', whiteSpace: 'pre-wrap' }}>{m.mySubmission?.content}</p>
          <p style={{ color: T.muted, fontSize: 13 }}>Earned {m.mySubmission?.xpAwarded} XP.</p>
          <ShareBox submission={m.mySubmission} onShared={load} />
        </section>
      ) : m.interactiveType === 'game' ? (
        <MissionGame mission={m} onComplete={load} />
      ) : (
        <section style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 20 }}>
          <h3 style={{ font: "600 12px 'Space Grotesk', sans-serif", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 10px' }}>
            {reviewing ? 'Your submission (under review)' : 'Your work'}
          </h3>
          {editable && m.reviewRequired && (
            <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.5, margin: '0 0 10px' }}>
              This is a written challenge — a reviewer reads it for quality (up to 5 bonus XP on top of 5 for completing it). Follow the brief above for length and structure.
            </p>
          )}
          {m.needs_revision && <p style={{ color: '#ff9a9a', fontSize: 13 }}>Every idea can evolve — update your work and resubmit.</p>}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={!editable || busy}
            placeholder="Describe or paste your work here…"
            rows={6}
            style={{
              width: '100%', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12,
              color: T.ink, padding: 12, font: "400 14px 'Instrument Sans', sans-serif", resize: 'vertical',
              opacity: editable ? 1 : .7,
            }}
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={!editable || busy}
            placeholder="Optional caption / note"
            style={{
              width: '100%', marginTop: 10, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12,
              color: T.ink, padding: '10px 12px', font: "400 13.5px 'Instrument Sans', sans-serif", opacity: editable ? 1 : .7,
            }}
          />
          {/* File upload (Creator Studio and any media mission) */}
          {editable && (
            <div style={{ marginTop: 12 }}>
              {fileUrl ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(242,199,121,.10)', border: `1px solid ${T.gold}`, borderRadius: 12, padding: '10px 12px' }}>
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
              <button onClick={() => save(false)} disabled={busy} style={{
                padding: '11px 20px', borderRadius: 12, background: T.panel2, border: `1px solid ${T.line2}`,
                color: T.ink, cursor: 'pointer', font: "600 14px 'Space Grotesk', sans-serif",
              }}>Save draft</button>
              <button onClick={() => save(true)} disabled={busy || uploading || (!content.trim() && !fileUrl)} style={{
                padding: '11px 24px', borderRadius: 12, background: T.gold, border: 'none',
                color: '#071116', cursor: 'pointer', font: "700 14px 'Space Grotesk', sans-serif",
                opacity: busy || uploading || (!content.trim() && !fileUrl) ? .5 : 1,
              }}>{m.reviewRequired ? 'Submit for review' : 'Submit & complete'}</button>
            </div>
          )}
          {reviewing && <p style={{ color: T.purple, fontSize: 13.5, marginTop: 14 }}>Your creation is under review. You can’t edit it until a reviewer responds.</p>}
        </section>
      )}
    </div>
  );
}
