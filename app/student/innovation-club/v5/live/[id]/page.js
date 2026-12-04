'use client';

// IC 5.0 — live-session viewer. Stage (YouTube embed when live) + RSVP/attend +
// moderated Q&A. Reuses V7 event endpoints; restyled to the IC5 dark theme.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';

const BASE = '/student/innovation-club/v5';

function youtubeIdFrom(input) {
  if (!input) return null;
  const s = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/\/(?:live|embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[1];
    }
  } catch { /* not a URL */ }
  return null;
}

const btn = (bg, color, border) => ({ background: bg, color, border: border || 'none', borderRadius: 13, padding: '12px 22px', font: "700 14px 'Space Grotesk', sans-serif", cursor: 'pointer', textDecoration: 'none', display: 'inline-block' });

export default function IC5EventStage() {
  const router = useRouter();
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  const [question, setQuestion] = useState('');
  const [posting, setPosting] = useState(false);
  const [tab, setTab] = useState('questions');

  const load = async () => {
    try { setEvent(await studentIC.getEvent(id)); }
    catch (e) { setError(e?.response?.data?.error || e?.error || 'Session not found'); }
  };

  useEffect(() => {
    load();
    const t = setInterval(() => { studentIC.getEvent(id).then(setEvent).catch(() => {}); }, 12000);
    return () => clearInterval(t);
  }, [id]);

  const rsvp = async () => { try { await studentIC.rsvpEvent(id); await load(); } catch { /* noop */ } };
  const cancel = async () => { try { await studentIC.cancelRsvp(id); await load(); } catch { /* noop */ } };
  const enter = async () => { try { await studentIC.attendEvent(id); await load(); } catch { /* noop */ } };

  const submitQ = async () => {
    const text = question.trim();
    if (text.length < 3) return;
    setPosting(true);
    try { await studentIC.submitQuestion(id, text); setQuestion(''); await load(); }
    catch { /* noop */ } finally { setPosting(false); }
  };

  if (error) return <div style={{ color: '#ff8a8a' }}>{error} · <Link href={`${BASE}/live`} style={{ color: T.gold }}>Back to sessions</Link></div>;
  if (!event) return <p style={{ color: T.muted }}>Loading session…</p>;

  const isLive = event.status === 'live';
  const isEnded = event.status === 'ended';
  const registered = !!event.myRegistration;
  const ytId = youtubeIdFrom(event.streamUrl);
  const canWatch = isLive && !!ytId;

  const questions = event.questions || [];
  const myIds = new Set((event.myQuestionIds || []).map(String));
  const approvedList = questions.filter((q) => ['approved', 'selected_for_live'].includes(q.status));
  const myPending = questions.filter((q) => myIds.has(String(q._id)) && !['approved', 'selected_for_live'].includes(q.status));

  return (
    <div>
      <button onClick={() => router.push(`${BASE}/live`)} style={{ background: 'none', border: 'none', font: "600 13px 'Space Grotesk'", color: T.muted, padding: '0 0 16px', cursor: 'pointer' }}>← Live sessions</button>

      <div className="ic5-stage" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,340px)', gap: 18, alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, overflow: 'hidden' }}>
            <div style={{ aspectRatio: '16 / 9', background: '#050d12', position: 'relative' }}>
              {canWatch ? (
                <iframe key={ytId} src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`} title={event.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen
                  style={{ width: '100%', height: '100%', border: 0 }} />
              ) : (
                <>
                  {event.thumbnailUrl && <img src={event.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: .5 }} />}
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center' }}>
                    <div style={{ color: isLive ? '#ff9a9a' : T.muted, font: "500 14px 'Instrument Sans'", maxWidth: 400 }}>
                      {isLive && !ytId ? 'This session is live, but the stream link has not been set yet.'
                        : isEnded ? 'This session has ended.'
                        : `Starts ${new Date(event.startAt).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}.`}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ font: "700 11px 'Space Grotesk'", color: '#071116', background: T.gold, borderRadius: 7, padding: '4px 8px' }}>{event.roomId?.name || 'Session'}</span>
                <span style={{ font: "600 11px 'JetBrains Mono', monospace", color: T.muted, textTransform: 'uppercase' }}>{event.format}</span>
                {isLive && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: "700 12px 'Space Grotesk'", color: '#ff8a8a' }}><span style={{ width: 6, height: 6, borderRadius: 6, background: '#ff6b6b' }} />Live now</span>}
              </div>
              <h1 style={{ font: "700 clamp(22px,3vw,30px)/1.1 'Space Grotesk'", letterSpacing: '-.02em', color: T.ink, margin: '0 0 8px' }}>{event.title}</h1>
              {event.guest && <div style={{ font: "500 14px 'Instrument Sans'", color: T.muted, marginBottom: 10 }}>with {event.guest}</div>}
              {event.description && <div style={{ font: "400 14px/1.6 'Instrument Sans'", color: T.text, maxWidth: 620 }}>{event.description}</div>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            {isEnded ? null : isLive ? (
              <button onClick={enter} style={btn(T.gold, '#071116')}>{canWatch ? 'Marked as attending' : 'Enter live'}</button>
            ) : registered ? (
              <button onClick={cancel} style={btn('transparent', T.ink, `1px solid ${T.line2}`)}>Seat saved ✓ · Cancel</button>
            ) : (
              <button onClick={rsvp} style={btn(T.green, '#04110c')}>Save my seat</button>
            )}
            {ytId && <a href={`https://www.youtube.com/watch?v=${ytId}`} target="_blank" rel="noreferrer" style={btn('transparent', T.ink, `1px solid ${T.line2}`)}>Open on YouTube ↗</a>}
          </div>
        </div>

        {/* Q&A / About */}
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 18, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 4, borderBottom: `1px solid ${T.line}`, marginBottom: 14 }}>
            {[{ k: 'questions', l: `Q&A (${approvedList.length}${myPending.length ? ` +${myPending.length}` : ''})` }, { k: 'about', l: 'About' }].map((t) => (
              <button key={t.k} onClick={() => setTab(t.k)} style={{ border: 'none', background: 'none', padding: '9px 12px', font: "600 13px 'Space Grotesk'", cursor: 'pointer', color: tab === t.k ? T.ink : T.muted, borderBottom: `2px solid ${tab === t.k ? T.gold : 'transparent'}`, marginBottom: -1 }}>{t.l}</button>
            ))}
          </div>

          {tab === 'questions' ? (
            <>
              <textarea value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.metaKey && e.key === 'Enter') submitQ(); }}
                placeholder="Ask the guest a real question…" rows={3} disabled={isEnded}
                style={{ width: '100%', border: `1px solid ${T.line2}`, borderRadius: 11, padding: 10, font: "400 14px 'Instrument Sans'", background: T.panel, color: T.ink, resize: 'none' }} />
              <button onClick={submitQ} disabled={posting || !question.trim() || isEnded} style={{ marginTop: 8, width: '100%', background: T.gold, color: '#071116', border: 'none', borderRadius: 11, padding: '10px 12px', font: "700 13px 'Space Grotesk'", cursor: 'pointer', opacity: (posting || !question.trim() || isEnded) ? .5 : 1 }}>
                {posting ? 'Submitting…' : isEnded ? 'Session ended' : 'Submit question'}
              </button>
              <div style={{ font: "500 11.5px/1.4 'Instrument Sans'", color: T.muted, margin: '6px 0 14px' }}>Questions go to a moderator first. Yours appear below with a status.</div>

              {myPending.length > 0 && (
                <>
                  <Label>Your questions</Label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    {myPending.map((q) => (
                      <div key={q._id} style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 11, padding: 11 }}>
                        <div style={{ font: "500 14px/1.4 'Instrument Sans'", color: T.ink }}>{q.content}</div>
                        <div style={{ font: "600 11px 'JetBrains Mono', monospace", color: q.status === 'removed' ? '#ff8a8a' : T.gold, marginTop: 6, textTransform: 'uppercase' }}>
                          {q.status === 'removed' ? 'Removed by moderator' : 'Under review'}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <Label>Approved</Label>
              {approvedList.length === 0 ? (
                <div style={{ font: "400 14px/1.5 'Instrument Sans'", color: T.muted }}>No approved questions yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflow: 'auto' }}>
                  {approvedList.map((q) => {
                    const mine = myIds.has(String(q._id));
                    return (
                      <div key={q._id} style={{ background: T.panel, borderRadius: 11, padding: 11, border: `1px solid ${mine ? T.green2 : 'transparent'}` }}>
                        <div style={{ font: "500 14px/1.4 'Instrument Sans'", color: T.ink }}>{q.content}</div>
                        <div style={{ display: 'flex', gap: 10, font: "600 11px 'JetBrains Mono', monospace", color: T.muted, marginTop: 6, textTransform: 'uppercase', flexWrap: 'wrap' }}>
                          {q.status === 'selected_for_live' && <span style={{ color: T.gold }}>★ Selected for live</span>}
                          <span>{q.upvotes || 0} upvotes</span>
                          {mine && <span style={{ color: T.green }}>· yours</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div style={{ font: "400 14px/1.7 'Instrument Sans'", color: T.text }}>
              <Row k="Format" v={event.format} />
              <Row k="When" v={new Date(event.startAt).toLocaleString()} />
              <Row k="Duration" v={`${event.durationMinutes || 45} min`} />
              <Row k="RSVPs" v={event.registrationsCount || 0} />
              {event.guest && <Row k="Guest" v={`${event.guest} · ${event.guestRole}`} />}
            </div>
          )}
        </div>
      </div>

      <style>{`@media (max-width: 899px){ .ic5-stage { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

const Label = ({ children }) => <div style={{ font: "600 11px 'JetBrains Mono', monospace", color: T.muted, textTransform: 'uppercase', marginBottom: 8 }}>{children}</div>;
const Row = ({ k, v }) => <div style={{ marginBottom: 8 }}><strong style={{ color: T.ink }}>{k}</strong>: {v}</div>;
