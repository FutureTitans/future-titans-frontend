'use client';

// Techverse 6.4 room + mission library — faithful port of the approved prototype
// (tv64 hero, KPI strip, SURGE phase filters, compact glass circuit-cover cards),
// wired to the live IC5 backend. Per-student weekly release clock, 10-XP cap.
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { studentIC } from '@/lib/api';
import { T } from '../../_shell/IC5Shell';
import {
  TechverseStyles, PHASES, DIFF_LABEL, DIFF_CLASS, diffForWeek,
  coverSrc, pad2, countdown, fmtDate, stateLabel, CLUB_HERO, clubArt, CLUBS_WITH_COVERS,
} from '../../_shell/techverse';
import { SocialStyles } from '../../_shell/social';

const ARROW = ' →';

export default function ClubRoomPage() {
  const { clubKey } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState(0); // 0 = All 52; 1..5 = S/U/R/G/E
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    setLoading(true);
    studentIC.listClubMissions(clubKey).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [clubKey]);

  const isSocial = clubKey === 'social-impact';
  const Skin = isSocial ? SocialStyles : TechverseStyles;
  const wrap = isSocial ? 'six' : 'tvx';
  const hasCover = CLUBS_WITH_COVERS.has(clubKey);
  const missions = data?.missions || [];
  const completed = useMemo(() => missions.filter((m) => m.status === 'complete').length, [missions]);

  if (loading) return <p style={{ color: T.muted }}>Loading missions…</p>;
  if (!data) return <p style={{ color: T.muted }}>Could not load this club.</p>;

  const { club, joined, current, nextUnlockAt } = data;
  const accent = club?.accent || T.gold;
  const hero = CLUB_HERO[clubKey] || {
    kicker: club?.tagline ? '' : 'INNOVATION CLUB',
    title: club?.name || 'Club',
    blurb: club?.promise || club?.tagline || '',
    meta: '',
    art: clubArt(clubKey),
  };
  const xp = club?.xp || 0;
  const week = club?.currentWeek || 1;

  const go = (m) => m.status !== 'locked' && router.push(`/student/innovation-club/missions/${m._id}`);

  // Join gate (pre-activation).
  if (!joined) {
    return (
      <div className={wrap}>
        <Skin />
        <section className="tv-hero" style={{ minHeight: 420 }}>
          <img src={hero.art} alt="" aria-hidden />
          <div className="tv-hero-copy">
            {hero.kicker && <div className="tv-label">{hero.kicker}</div>}
            <h1>{hero.title}</h1>
            <p>{hero.blurb}</p>
            <span className="tv64-chip">52 missions · One new mission every 7 days</span>
            <div className="tv-hero-actions">
              <button className="tv-cta" style={{ width: 'auto', opacity: joining ? 0.6 : 1 }} disabled={joining}
                onClick={async () => { setJoining(true); try { await studentIC.activateClub(clubKey); location.reload(); } catch { setJoining(false); } }}>
                {joining ? 'Joining…' : (club?.cta || 'Join club') + ARROW}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Cards for the active filter, grouped per SURGE phase.
  const shown = phase === 0 ? PHASES : [PHASES[phase - 1]];

  return (
    <div className={wrap}>
      <Skin />

      {/* Hero */}
      <section className="tv-hero">
        <img src={hero.art} alt="" aria-hidden />
        <div className="tv-hero-copy">
          {hero.kicker && <div className="tv-label">{hero.kicker}</div>}
          <h1>{hero.title}</h1>
          <p>{hero.blurb}</p>
          <span className="tv64-chip">52 missions · One new mission every 7 days</span>
          {current && (
            <div className="tv-hero-actions">
              <button className="tv-cta" style={{ width: 'auto' }} onClick={() => go(current)}>
                {current.status === 'complete' ? `Week ${pad2(current.weekNumber)} complete` : `Open week ${pad2(current.weekNumber)}`}{ARROW}
              </button>
            </div>
          )}
        </div>
        {hero.meta && <div className="tv-hero-meta">{hero.meta}</div>}
      </section>

      {/* KPIs */}
      <div className="tv-kpis">
        <div className="tv-kpi">
          <small>Completed</small>
          <b>{completed} / 52</b>
          <div className="progress"><span style={{ width: `${(completed / 52) * 100}%` }} /></div>
        </div>
        <div className="tv-kpi"><small>XP earned</small><b>{xp} / 520</b></div>
        <div className="tv-kpi"><small>Current week</small><b>{pad2(week)}</b></div>
        <div className="tv-kpi"><small>Next release</small><b style={{ fontSize: 18 }}>{nextUnlockAt ? countdown(nextUnlockAt) : '—'}</b></div>
      </div>

      {/* Toolbar + filters */}
      <div className="tv-toolbar">
        <div>
          <div className="tv-label">Your annual journey</div>
          <h2>Mission library</h2>
        </div>
      </div>
      <div className="tv-filters">
        {['All 52', ...PHASES.map((p) => p.name)].map((label, i) => (
          <button key={label} className={`tv-filter ${phase === i ? 'active' : ''}`} onClick={() => setPhase(i)}>{label}</button>
        ))}
      </div>

      {/* Library */}
      {shown.map((p) => {
        const arr = missions.filter((m) => m.weekNumber >= p.lo && m.weekNumber <= p.hi);
        if (!arr.length) return null;
        const doneCount = arr.filter((m) => m.status === 'complete').length;
        return (
          <div key={p.key}>
            <div className="tv-phase">
              <div>
                <b>{p.name}</b>
                <span className="desc">{p.desc}</span>
              </div>
              <small>{doneCount}/{p.hi - p.lo + 1} complete · W{pad2(p.lo)}–W{pad2(p.hi)}</small>
            </div>
            <div className="tv-mission-grid">
              {arr.map((m) => (
                <MissionCard key={m._id} m={m} hasCover={hasCover} clubKey={clubKey} isCurrent={current?._id === m._id} onOpen={() => go(m)} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MissionCard({ m, hasCover, clubKey, isCurrent, onOpen }) {
  const locked = m.status === 'locked';
  const complete = m.status === 'complete';
  const label = stateLabel(m);
  const diff = m.difficulty || diffForWeek(m.weekNumber);
  const skills = Array.isArray(m.skills) && m.skills.length ? m.skills.join(', ') : m.format;
  const cta = complete ? 'View result' : m.status === 'under_review' ? 'View review' : label === 'Resume' ? 'Resume' : 'Open mission';

  return (
    <article
      className={`tv-mission ${locked ? 'locked' : ''} ${isCurrent && !complete && !locked ? 'tv62-current' : ''}`}
      onClick={locked ? undefined : onOpen}
      role={locked ? undefined : 'button'}
      tabIndex={locked ? undefined : 0}
      onKeyDown={(e) => { if (!locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } }}
    >
      <div className="tv-art" style={!hasCover ? { background: 'radial-gradient(ellipse at 80% 10%,#16465f,#0d2331 50%,#07131d)' } : undefined}>
        {hasCover && <img src={coverSrc(m.weekNumber, clubKey)} alt="" aria-hidden loading="lazy" />}
        <span className="tv62-art-label">{pad2(m.weekNumber)}</span>
        <span className="tv-art-status">{locked ? '🔒 ' : ''}{label}</span>
      </div>
      <div className="tv-mission-body">
        <div className="tv62-meta">
          <span>{m.format}</span>
          <span className={`tv62-level ${DIFF_CLASS[diff] || ''}`}>{DIFF_LABEL[diff] || ''}</span>
        </div>
        <h3>{locked ? m.title || 'Upcoming mission' : m.title}</h3>
        {!locked && <div className="tv62-skills">{skills}</div>}
        <div className="tv62-meta">
          <span>{m.durationLabel || ''}</span>
          <span>10 XP</span>
        </div>
        {locked
          ? <div className="tv62-lock">Unlocks {fmtDate(m.unlockAt)}</div>
          : <span className={`tv-cta ${complete ? 'light' : ''}`}>{cta}{ARROW}</span>}
      </div>
    </article>
  );
}
