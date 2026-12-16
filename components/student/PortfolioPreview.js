'use client';

/* ──────────────────────────────────────────────────────────────────────────
   Personal Capability Portfolio — the published public document.
   Clean, professional, print-ready (A4). Deep-green header, gold accents,
   cream hero, colour-coded skill/track bars.
   Self-contained: renders identically on the public /p/[handle] page and
   inside the student editor's live preview (editor + visibility props).
────────────────────────────────────────────────────────────────────────── */

import { ssiBand } from '@/lib/ssiBand';

const C = {
  header: '#0E3B2A', // deep forest green header bar
  gold: '#B8902A', // brass gold (text accents)
  goldBar: '#C9A227', // brighter gold (bars / dots)
  ink: '#14402E', // dark green headings
  body: '#374842', // body text
  muted: '#6B776F', // muted / captions
  heroBg: '#EAF1E9', // cream-green hero band
  line: '#E3E8E2', // hairline rules
  track: '#E4EAE3', // progress track
  ssiBg: '#EDF3EC', // SSI card background
  ssiBorder: '#DAE5D9',
  achBg: '#F6F0E1', // achievements band
};

const SSI_DIMS = [
  ['selfAwareness', 'Self-Awareness', '#17857A'],
  ['understandingOpportunities', 'Understanding Opportunities', '#3F6FA3'],
  ['resilience', 'Resilience', '#5F9460'],
  ['growthExecution', 'Growth & Execution', '#2E8B6F'],
  ['entrepreneurialLeadership', 'Entrepreneurial Leadership', '#C9A227'],
];

const SKILL_BARS = ['#17857A', '#3F6FA3', '#5F9460', '#C9A227'];

const TRACKS = [
  {
    key: 'techverse',
    title: 'Technology & Digital Innovation',
    desc: 'AI, logic, digital interfaces and technology-based problem-solving.',
    tint: '#E7F1EA',
    bar: '#17857A',
    pct: '#17857A',
  },
  {
    key: 'social-impact',
    title: 'Social Innovation & Impact',
    desc: 'Real-world challenges, social innovation and solution ideation.',
    tint: '#E9EFF7',
    bar: '#3F6FA3',
    pct: '#3F6FA3',
  },
  {
    key: 'creator-studio',
    title: 'Creativity & Communication',
    desc: 'Creative expression, storytelling, communication and pitching.',
    tint: '#F7F1E1',
    bar: '#C29A2E',
    pct: '#B8902A',
  },
];

const fmtPct = (p) => {
  const r = Math.round(p * 10) / 10;
  return (Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1)) + '%';
};

const todayLabel = () => {
  try {
    return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return '';
  }
};

/* Section heading: uppercase, bold, dark green, with an optional "Hidden" chip. */
function Heading({ children, hidden, editor, right }) {
  return (
    <div className="flex items-end justify-between">
      <h3
        className="text-[15px] font-bold uppercase tracking-[0.06em]"
        style={{ color: C.ink }}
      >
        {children}
      </h3>
      {hidden && editor ? (
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: C.muted }}>
          Hidden
        </span>
      ) : (
        right || null
      )}
    </div>
  );
}

export default function PortfolioPreview({ data, visibility = {}, editor = false, fullBleed = false }) {
  if (!data) return null;
  // In full-bleed (public page) mode the coloured bands span the whole width
  // while their content is centred at a comfortable reading width.
  const INNER = fullBleed ? 'mx-auto w-full max-w-[1160px]' : '';
  const { ssi = {}, achievements = [], journey, missionsSolved = [], portfolio = {} } = data;
  const profile = data.profile || {};
  const vis = { profile: true, journey: true, missions: true, ssi: true, achievements: true, growth: true, ...visibility };

  const show = (key) => editor || vis[key] !== false;
  const hiddenMark = (key) => vis[key] === false;

  const name = profile.displayName || 'Titan';
  const track = profile.tagline || 'Young Innovator';

  // College-readiness indicator (derived from the overall SSI score, 5 bands).
  const score = ssi.assessed ? Math.round(ssi.score || 0) : 0;
  const filled = ssi.assessed ? Math.min(5, Math.max(1, Math.ceil(score / 20))) : 0;
  // Founder Path band shown to students in place of the raw SSI number.
  const overallBand = ssiBand(ssi.score, ssi.assessed);

  // Skill level word from recorded activity.
  const solvedCount = missionsSolved.length || journey?.counters?.missionsCompleted || 0;
  const lvl = solvedCount >= 10 ? 'Applied' : solvedCount >= 4 ? 'Developing' : 'Introductory';
  const SKILLS = [
    { title: 'Technical Skills', desc: `${lvl} AI and applied technology` },
    { title: 'Digital & Computer Skills', desc: 'Interface creation and code sequencing' },
    { title: 'Thinking Skills', desc: 'Logical and computational thinking' },
    { title: 'Problem-Solving Skills', desc: 'Error identification and logic correction' },
  ];

  // Per-track progress: completed missions / 52 weeks.
  const clubCount = {};
  missionsSolved.forEach((m) => {
    if (m.clubKey) clubCount[m.clubKey] = (clubCount[m.clubKey] || 0) + 1;
  });
  (journey?.clubs || []).forEach((c) => {
    if (c.clubKey && c.missionsCompleted) {
      clubCount[c.clubKey] = Math.max(clubCount[c.clubKey] || 0, c.missionsCompleted);
    }
  });
  const trackPct = (key) => Math.min(100, ((clubCount[key] || 0) / 52) * 100);

  return (
    <div
      className={
        fullBleed
          ? 'w-full bg-white text-left'
          : 'overflow-hidden rounded-2xl border bg-white text-left'
      }
      style={fullBleed ? undefined : { borderColor: C.line, boxShadow: '0 30px 80px -40px rgba(14,59,42,0.45)' }}
    >
      {/* ── Brand header ─────────────────────────────────────────── */}
      <div className="px-7 py-6 sm:px-10" style={{ background: C.header }}>
        <div className={`flex items-start justify-between gap-4 ${INNER}`}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/yp/dashboard-logo-white.png"
              alt="YoungPreneurs"
              className="h-8 w-auto object-contain sm:h-9"
            />
            <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: C.goldBar }}>
              Future Titans™
            </div>
          </div>
          <div className="text-right">
            <div className="text-[12px] font-bold uppercase tracking-[0.18em] text-white sm:text-[13px]">
              Personal Capability Portfolio
            </div>
            <div className="mt-1.5 text-[11px] font-semibold tracking-[0.12em]" style={{ color: C.goldBar }}>
              Powered by SSI™
            </div>
          </div>
        </div>
      </div>
      <div style={{ height: 3, background: C.goldBar }} />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <div
        className={`px-7 py-7 sm:px-10 ${hiddenMark('profile') ? 'opacity-40' : ''}`}
        style={{ background: C.heroBg }}
      >
        <div className={`flex items-start justify-between gap-6 ${INNER}`}>
          <div className="flex items-stretch gap-4">
            <div style={{ width: 5, borderRadius: 4, background: C.goldBar }} />
            <div>
              <h1
                className="text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl"
                style={{ color: C.ink }}
              >
                {name}
              </h1>
              <p className="mt-2 text-[17px] font-bold" style={{ color: C.ink }}>
                {track}
              </p>
              {portfolio.portfolioId && (
                <p className="mt-1.5 text-[13px]" style={{ color: C.muted }}>
                  Profile ID: {portfolio.portfolioId}
                </p>
              )}
            </div>
          </div>

          {ssi.assessed && (
            <div className="shrink-0 text-right">
              <div className="text-[12px] font-bold uppercase tracking-[0.16em]" style={{ color: C.ink }}>
                College Readiness
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="inline-block h-3.5 w-3.5 rounded-full"
                    style={
                      i < filled
                        ? { background: C.goldBar }
                        : { background: 'transparent', boxShadow: `inset 0 0 0 1.5px ${C.muted}` }
                    }
                  />
                ))}
              </div>
              <div className="mt-2.5 text-[12px]" style={{ color: C.muted }}>
                {filled} of 5 indicators
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <div className="px-7 py-8 sm:px-10">
       <div className={INNER}>
        {/* Personal profile */}
        {show('profile') && (
          <section className={hiddenMark('profile') ? 'opacity-40' : ''}>
            <Heading hidden={hiddenMark('profile')} editor={editor}>
              Personal Profile
            </Heading>
            <p className="mt-3 max-w-3xl text-[15.5px] leading-relaxed" style={{ color: C.body }}>
              {profile.aspiration ||
                `${name} is building capability across technology, innovation and problem-solving through practical missions on the YoungPreneurs platform.`}
            </p>
            <div className="mt-7" style={{ borderTop: `1px solid ${C.line}` }} />
          </section>
        )}

        {/* Two columns: Top Skills + SSI */}
        <section className="grid gap-9 pt-7 md:grid-cols-2">
          {/* Top skills */}
          <div>
            <Heading>Top Skills</Heading>
            <p className="mt-1.5 text-[13.5px]" style={{ color: C.muted }}>
              Demonstrated through completed missions
            </p>
            <div className="mt-5 space-y-5">
              {SKILLS.map((s, i) => (
                <div key={s.title} className="flex items-stretch gap-3.5">
                  <div style={{ width: 4, borderRadius: 3, background: SKILL_BARS[i % SKILL_BARS.length] }} />
                  <div>
                    <div className="text-[15px] font-bold" style={{ color: C.ink }}>
                      {s.title}
                    </div>
                    <div className="mt-0.5 text-[14px]" style={{ color: C.body }}>
                      {s.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SSI mindset profile */}
          {show('ssi') && (
            <div className={hiddenMark('ssi') ? 'opacity-40' : ''}>
              <Heading hidden={hiddenMark('ssi')} editor={editor}>
                SSI Mindset Profile
              </Heading>
              {ssi.assessed ? (
                <>
                  <div
                    className="mt-4 rounded-xl px-5 py-4"
                    style={{ background: C.ssiBg, border: `1px solid ${C.ssiBorder}` }}
                  >
                    <div className="text-[12px] font-bold" style={{ color: C.ink }}>
                      Overall Founder Path band
                    </div>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <span className="text-3xl font-extrabold leading-none" style={{ color: C.ink }}>
                        {overallBand.name}
                      </span>
                      <span className="mb-0.5 shrink-0 whitespace-nowrap text-[13px] font-semibold" style={{ color: C.muted }}>
                        Band {overallBand.index} of {overallBand.total}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-1">
                      {Array.from({ length: overallBand.total }).map((_, i) => (
                        <div
                          key={i}
                          className="h-1.5 flex-1 rounded-full"
                          style={{ background: i < overallBand.index ? C.goldBar : '#D7E4D6' }}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-[12px] leading-snug" style={{ color: C.muted }}>
                      {overallBand.blurb}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    {SSI_DIMS.map(([key, label, color]) => {
                      const db = ssiBand(ssi.breakdown?.[key]);
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between">
                            <span className="text-[14px] font-bold" style={{ color: C.ink }}>
                              {label}
                            </span>
                            <span className="text-[13px] font-semibold" style={{ color }}>
                              {db.name}
                            </span>
                          </div>
                          <div className="mt-1.5 flex gap-1">
                            {Array.from({ length: db.total }).map((_, i) => (
                              <div
                                key={i}
                                className="h-1.5 flex-1 rounded-full"
                                style={{ background: i < db.index ? color : C.track }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="mt-4 text-[14px]" style={{ color: C.muted }}>
                  Assessment pending — complete your first SSI check-in to populate this profile.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Project experience */}
        {show('missions') && (
          <section className={`pt-9 ${hiddenMark('missions') ? 'opacity-40' : ''}`}>
            <div style={{ borderTop: `1px solid ${C.line}` }} className="mb-7" />
            <Heading
              hidden={hiddenMark('missions')}
              editor={editor}
              right={
                <span className="text-[12px] font-bold uppercase tracking-[0.16em]" style={{ color: C.muted }}>
                  Progress
                </span>
              }
            >
              Project Experience
            </Heading>
            <p className="mt-1.5 text-[13.5px]" style={{ color: C.muted }}>
              Applied skills and project progress
            </p>
            <div className="mt-5 space-y-3.5">
              {TRACKS.map((t) => (
                <div
                  key={t.key}
                  className="flex items-center justify-between gap-5 rounded-xl px-5 py-4"
                  style={{ background: t.tint }}
                >
                  <div className="flex items-stretch gap-3.5">
                    <div style={{ width: 4, borderRadius: 3, background: t.bar }} />
                    <div>
                      <div className="text-[16px] font-bold" style={{ color: C.ink }}>
                        {t.title}
                      </div>
                      <div className="mt-0.5 text-[13.5px]" style={{ color: C.body }}>
                        {t.desc}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-2xl font-extrabold" style={{ color: t.pct }}>
                    {fmtPct(trackPct(t.key))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[12px] leading-snug" style={{ color: C.muted }}>
              Project progress reflects recorded activity coverage, not skill proficiency; track totals and unrecorded
              progress are provisional.
            </p>
          </section>
        )}

        {/* Achievements */}
        {show('achievements') && (
          <section className={`pt-9 ${hiddenMark('achievements') ? 'opacity-40' : ''}`}>
            <div style={{ borderTop: `1px solid ${C.line}` }} className="mb-7" />
            <Heading hidden={hiddenMark('achievements')} editor={editor}>
              Achievements & Recognition
            </Heading>
            {achievements.length ? (
              <div className="mt-5 rounded-xl px-6 py-4" style={{ background: C.achBg }}>
                <div className="flex flex-wrap gap-x-10 gap-y-3">
                  {achievements.map((a) => (
                    <div key={a._id || a.title} className="flex items-center gap-2.5">
                      <span className="inline-block h-2 w-2 rounded-full" style={{ background: C.goldBar }} />
                      <span className="text-[15px] font-bold" style={{ color: C.ink }}>
                        {a.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-[14px]" style={{ color: C.muted }}>
                Recognitions appear here as missions and modules are completed.
              </p>
            )}
          </section>
        )}
       </div>
      </div>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <div className="px-7 py-5 sm:px-10" style={{ borderTop: `2px solid ${C.goldBar}` }}>
        <div className={`flex items-end justify-between gap-4 ${INNER}`}>
          <div>
            <div className="text-[14px] font-bold" style={{ color: C.ink }}>
              YoungPreneurs Innovation Platform
            </div>
            <div className="text-[13px]" style={{ color: C.muted }}>
              youngpreneurs.ai
            </div>
          </div>
          <div className="text-right">
            <div className="text-[13px] font-semibold" style={{ color: C.ink }} suppressHydrationWarning>
              {todayLabel()}
            </div>
            <div className="text-[13px]" style={{ color: C.muted }}>
              Assessment and recorded activity snapshot
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
