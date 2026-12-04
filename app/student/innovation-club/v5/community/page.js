'use client';

// The Collective — one unified community feed.
import { useEffect, useState, useCallback } from 'react';
import { studentIC } from '@/lib/api';
import { T } from '../_shell/IC5Shell';

const FILTERS = [
  { key: 'all', label: 'All Posts' },
  { key: 'techverse', label: 'Techverse' },
  { key: 'social-impact', label: 'Social Impact' },
  { key: 'creator-studio', label: 'Creator Studio' },
  { key: 'general', label: 'General' },
];
const SORTS = [
  { key: 'latest', label: 'Latest' },
  { key: 'trending', label: 'Trending' },
  { key: 'top', label: 'Top Voted' },
  { key: 'saved', label: 'Saved' },
];
const CLUB_TAGS = [
  { key: '', label: 'General Discussion' },
  { key: 'techverse', label: 'Techverse' },
  { key: 'social-impact', label: 'Social Impact Club' },
  { key: 'creator-studio', label: 'Creator Studio' },
];

const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

function Comments({ postId }) {
  const [list, setList] = useState(null);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const load = useCallback(() => studentIC.listComments(postId).then((d) => setList(d.comments || [])).catch(() => setList([])), [postId]);
  useEffect(() => { load(); }, [load]);

  const send = async () => {
    if (!body.trim()) return;
    await studentIC.addComment(postId, body.trim(), replyTo);
    setBody(''); setReplyTo(null); load();
  };
  if (list === null) return <p style={{ color: T.muted2, fontSize: 13, padding: '10px 0' }}>Loading…</p>;
  const tops = list.filter((c) => !c.parentId);
  const kids = (id) => list.filter((c) => String(c.parentId) === String(id));

  return (
    <div style={{ borderTop: `1px solid ${T.line}`, marginTop: 12, paddingTop: 12 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input value={body} onChange={(e) => setBody(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={replyTo ? 'Write a reply…' : 'Add a comment…'}
          style={{ flex: 1, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '9px 12px', font: "400 13.5px 'Instrument Sans'" }} />
        <button onClick={send} style={{ padding: '0 16px', borderRadius: 10, background: T.gold, border: 'none', color: '#071116', font: "700 13px 'Space Grotesk'", cursor: 'pointer' }}>Send</button>
      </div>
      {replyTo && <button onClick={() => setReplyTo(null)} style={{ background: 'none', border: 'none', color: T.muted, fontSize: 12, cursor: 'pointer', marginBottom: 8 }}>Cancel reply</button>}
      {tops.map((c) => (
        <div key={c._id} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13.5, color: T.text }}><b style={{ color: T.ink }}>{c.authorName}</b> <span style={{ color: T.muted2, fontSize: 12 }}>· {timeAgo(c.createdAt)}</span></div>
          <div style={{ fontSize: 13.5, color: T.text, margin: '2px 0 4px' }}>{c.body}</div>
          <button onClick={() => setReplyTo(c._id)} style={{ background: 'none', border: 'none', color: T.muted, fontSize: 12, cursor: 'pointer' }}>Reply</button>
          {kids(c._id).map((k) => (
            <div key={k._id} style={{ margin: '8px 0 0 16px', paddingLeft: 12, borderLeft: `2px solid ${T.line2}` }}>
              <div style={{ fontSize: 13, color: T.text }}><b style={{ color: T.ink }}>{k.authorName}</b> <span style={{ color: T.muted2, fontSize: 11.5 }}>· {timeAgo(k.createdAt)}</span></div>
              <div style={{ fontSize: 13, color: T.text }}>{k.body}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function PostCard({ p, onChange }) {
  const [open, setOpen] = useState(false);
  const accent = p.resultCard?.accent || T.gold;
  const vote = async (dir) => {
    await studentIC.votePost(p._id, p.myVote === dir ? null : dir);
    onChange();
  };
  const save = async () => { await studentIC.toggleSavePost(p._id); onChange(); };
  const repost = async () => { await studentIC.repostPost(p._id).catch(() => {}); onChange(); };
  const report = async () => { await studentIC.reportPost(p._id, 'Reported by student'); alert('Reported to moderators.'); };
  const del = async () => { if (confirm('Remove this post?')) { await studentIC.deletePost(p._id); onChange(); } };

  return (
    <article style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 18, animation: 'ic5rise .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: T.panel2, border: `1px solid ${T.line2}`, display: 'grid', placeItems: 'center', font: "600 13px 'Space Grotesk'", color: T.gold }}>{p.authorName?.[0] || 'S'}</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ font: "600 14px 'Space Grotesk'", color: T.ink }}>{p.authorName}</div>
          <div style={{ fontSize: 11.5, color: T.muted2 }}>{p.topic || 'General Discussion'} · {timeAgo(p.createdAt)}</div>
        </div>
        <div style={{ flex: 1 }} />
        {p.status === 'pending' && <span style={{ padding: '3px 9px', borderRadius: 999, background: 'rgba(167,112,255,.16)', color: T.purple, font: "600 10.5px 'Space Grotesk'" }}>Pending review</span>}
      </div>

      {p.type === 'text' ? (
        <>
          {p.title && <h3 style={{ font: "700 17px 'Space Grotesk'", color: T.ink, margin: '0 0 4px' }}>{p.title}</h3>}
          <p style={{ color: T.text, fontSize: 14.5, lineHeight: 1.55, margin: 0, whiteSpace: 'pre-wrap' }}>{p.body}</p>
        </>
      ) : (
        <div style={{ borderRadius: 14, overflow: 'hidden', border: `1px solid ${accent}55`, background: `linear-gradient(150deg, ${accent}1e, ${T.panel})` }}>
          <div style={{ padding: '14px 16px' }}>
            <div style={{ font: "600 10.5px 'Space Grotesk'", letterSpacing: '.16em', textTransform: 'uppercase', color: accent }}>{p.resultCard?.clubName} · Week {p.weekNumber}</div>
            <div style={{ font: "700 17px 'Space Grotesk'", color: T.ink, margin: '4px 0' }}>{p.missionTitle}</div>
            {p.caption && <p style={{ color: T.text, fontSize: 14, margin: '2px 0 8px' }}>“{p.caption}”</p>}
            {p.resultCard?.mediaUrl && <img src={p.resultCard.mediaUrl} alt="" style={{ width: '100%', borderRadius: 10, margin: '6px 0' }} />}
            {p.resultCard?.excerpt && <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>{p.resultCard.excerpt}</p>}
            <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6, color: T.green, fontSize: 12 }}>✓ Verified completion</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
        <button onClick={() => vote('up')} style={pill(p.myVote === 'up', T.green)}>▲ {p.upvotes}</button>
        <button onClick={() => vote('down')} style={pill(p.myVote === 'down', '#ff9a9a')}>▼ {p.downvotes}</button>
        <button onClick={() => setOpen((o) => !o)} style={pill(false, T.muted)}>💬 {p.commentsCount}</button>
        <button onClick={save} style={pill(p.saved, T.gold)}>{p.saved ? '★ Saved' : '☆ Save'}</button>
        <button onClick={repost} style={pill(false, T.muted)}>↻ {p.repostCount}</button>
        <div style={{ flex: 1 }} />
        {p.isMine ? (
          <button onClick={del} style={{ ...pill(false, T.muted2), color: '#ff9a9a' }}>Delete</button>
        ) : (
          <button onClick={report} style={pill(false, T.muted2)}>Report</button>
        )}
      </div>
      {open && <Comments postId={p._id} />}
    </article>
  );
}

const pill = (active, color) => ({
  display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 999,
  background: active ? `${color}22` : 'transparent', border: `1px solid ${active ? color : T.line2}`,
  color: active ? color : T.muted, font: "600 12.5px 'Space Grotesk'", cursor: 'pointer',
});

export default function CommunityPage() {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('latest');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '', clubKey: '' });

  const load = useCallback(() => {
    setLoading(true);
    studentIC.listFeed({ filter, sort }).then((d) => setPosts(d.posts || [])).catch(() => {}).finally(() => setLoading(false));
  }, [filter, sort]);
  useEffect(() => { load(); }, [load]);

  const post = async () => {
    if (!draft.body.trim() && !draft.title.trim()) return;
    await studentIC.createPost({ title: draft.title, body: draft.body, clubKey: draft.clubKey || null });
    setDraft({ title: '', body: '', clubKey: '' }); setComposing(false); load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div>
          <p style={{ font: "600 12px/1 'Space Grotesk'", letterSpacing: '.22em', textTransform: 'uppercase', color: T.gold, margin: '0 0 8px' }}>The Collective</p>
          <h1 style={{ font: "700 clamp(26px,4vw,38px)/1.05 'Space Grotesk'", color: T.ink, margin: 0, letterSpacing: '-.02em' }}>Share your perspective.</h1>
        </div>
        <button onClick={() => setComposing((c) => !c)} style={{ padding: '11px 20px', borderRadius: 12, background: T.gold, border: 'none', color: '#071116', font: "700 14px 'Space Grotesk'", cursor: 'pointer' }}>+ New Post</button>
      </div>

      {composing && (
        <div style={{ background: T.card, border: `1px solid ${T.line2}`, borderRadius: T.radius, padding: 18, marginBottom: 18 }}>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title (optional)"
            style={{ width: '100%', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '10px 12px', font: "600 15px 'Space Grotesk'", marginBottom: 10 }} />
          <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={3} placeholder="Share an idea, question or opinion…"
            style={{ width: '100%', background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.ink, padding: '10px 12px', font: "400 14px 'Instrument Sans'", resize: 'vertical' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <select value={draft.clubKey} onChange={(e) => setDraft({ ...draft, clubKey: e.target.value })}
              style={{ background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 10, color: T.text, padding: '9px 12px', font: "500 13px 'Instrument Sans'" }}>
              {CLUB_TAGS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
            <span style={{ fontSize: 12, color: T.muted2 }}>Text only — no media. Media comes from Share to Community on a mission.</span>
            <div style={{ flex: 1 }} />
            <button onClick={post} style={{ padding: '9px 20px', borderRadius: 10, background: T.green, border: 'none', color: '#071116', font: "700 13px 'Space Grotesk'", cursor: 'pointer' }}>Post</button>
          </div>
        </div>
      )}

      {/* Filters + sort */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{ padding: '7px 13px', borderRadius: 999, border: `1px solid ${filter === f.key ? T.gold : T.line2}`, background: filter === f.key ? 'rgba(242,199,121,.14)' : 'transparent', color: filter === f.key ? T.gold : T.muted, font: "600 12.5px 'Space Grotesk'", cursor: 'pointer' }}>{f.label}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {SORTS.map((s) => (
          <button key={s.key} onClick={() => setSort(s.key)} style={{ padding: '5px 11px', borderRadius: 8, border: 'none', background: 'transparent', color: sort === s.key ? T.ink : T.muted2, font: `${sort === s.key ? 700 : 500} 12.5px 'Instrument Sans'`, cursor: 'pointer', borderBottom: `2px solid ${sort === s.key ? T.gold : 'transparent'}` }}>{s.label}</button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: T.muted }}>Loading the feed…</p>
      ) : posts.length === 0 ? (
        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 36, textAlign: 'center', color: T.muted }}>
          {sort === 'saved' ? 'No saved posts yet.' : 'No posts here yet — be the first to share.'}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {posts.map((p) => <PostCard key={p._id} p={p} onChange={load} />)}
        </div>
      )}
    </div>
  );
}
