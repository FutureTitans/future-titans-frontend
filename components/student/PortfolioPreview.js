'use client';

import {
  Trophy, Rocket, Target, Flame, Award, ArrowUpRight, FileText, Sparkles,
  EyeOff, TrendingUp, TrendingDown, Minus,
} from 'lucide-react';

/* ──────────────────────────────────────────────────────────────────────────
   Titan Portfolio — "labrats" dark aesthetic.
   Near-black canvas, hairline rules, monospace micro-labels, luminous gold.
   Self-contained: renders identically on the public /p/[handle] page and
   inside the student editor's live preview (editor + visibility props).
────────────────────────────────────────────────────────────────────────── */

const GOLD = '#E5C872';
const DISP = { fontFamily: 'var(--font-oxanium), var(--font-inter), sans-serif' };
const goldGlow = { textShadow: '0 0 24px rgba(229,200,114,0.35)' };

const SSI_DIMS = [
  ['selfAwareness', 'Self-Awareness'],
  ['understandingOpportunities', 'Understanding Opportunities'],
  ['resilience', 'Resilience'],
  ['growthExecution', 'Growth & Execution'],
  ['entrepreneurialLeadership', 'Entrepreneurial Leadership'],
];

const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
};

const pretty = (s) =>
  (s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* Monospace micro-label: uppercase, wide tracking, muted. */
function Mono({ children, className = '' }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${className}`}>
      {children}
    </span>
  );
}

function SectionShell({ num, title, icon: Icon, hidden, editor, children }) {
  if (hidden && !editor) return null;
  return (
    <section className={`pt-7 border-t border-white/[0.07] ${hidden ? 'opacity-40' : ''}`}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-white/25 tabular-nums">{num}</span>
          <span className="h-3 w-px bg-white/15" />
          <h3 className="flex items-center gap-2 text-white/85 text-[12px] font-mono uppercase tracking-[0.28em]">
            <Icon className="w-3.5 h-3.5" style={{ color: GOLD }} />
            {title}
          </h3>
        </div>
        {hidden && editor && (
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
            <EyeOff className="w-3 h-3" /> Hidden
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

export default function PortfolioPreview({ data, visibility = {}, editor = false }) {
  if (!data) return null;
  const { profile = {}, ssi = {}, achievements = [], journey, missionsSolved = [], portfolio = {} } = data;
  const vis = { profile: true, journey: true, missions: true, ssi: true, achievements: true, growth: true, ...visibility };
  const name = profile.displayName || profile.name || 'Titan';

  return (
    <div
      className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#08090B]"
      style={{ boxShadow: '0 40px 120px -40px rgba(0,0,0,0.9)' }}
    >
      {/* Grid texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.6]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 75%)',
        }}
      />
      {/* Gold aura top */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[520px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(229,200,114,0.14), transparent 70%)' }}
      />

      <div className="relative p-6 sm:p-9">
        {/* ── Hero ───────────────────────────────────────────────── */}
        {(editor || vis.profile) && (
          <section className={`relative ${vis.profile === false ? 'opacity-40' : ''}`}>
            {vis.profile === false && editor && (
              <span className="absolute top-0 right-0 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
                <EyeOff className="w-3 h-3" /> Hidden
              </span>
            )}
            <Mono className="text-white/30">Titan Portfolio</Mono>
            <div className="mt-5 flex items-start gap-5">
              {profile.profilePicture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.profilePicture}
                  alt=""
                  className="h-20 w-20 rounded-2xl object-cover ring-1 ring-white/10"
                  style={{ boxShadow: `0 0 0 1px rgba(229,200,114,0.25), 0 0 40px -8px rgba(229,200,114,0.4)` }}
                />
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-2xl ring-1 ring-white/10"
                  style={{ background: 'linear-gradient(160deg,#14301F,#0A1A11)', boxShadow: '0 0 40px -10px rgba(229,200,114,0.4)' }}
                >
                  <span className="text-3xl font-bold" style={{ ...DISP, color: GOLD, ...goldGlow }}>{name.charAt(0)}</span>
                </div>
              )}
              <div className="flex-1 pt-1">
                <h2
                  className="text-4xl sm:text-5xl font-bold leading-[0.98] tracking-tight text-white"
                  style={DISP}
                >
                  {name}
                </h2>
                {profile.tagline && (
                  <p className="mt-3 font-mono text-sm text-white/55">
                    <span style={{ color: GOLD }}>&gt;</span> {profile.tagline}
                  </p>
                )}
                {journey?.level && (
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em]"
                    style={{ borderColor: 'rgba(229,200,114,0.3)', color: GOLD, background: 'rgba(229,200,114,0.06)' }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: GOLD, boxShadow: `0 0 8px ${GOLD}` }} />
                    {journey.level}
                  </span>
                )}
              </div>
            </div>
            {profile.aspiration && (
              <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-white/65">{profile.aspiration}</p>
            )}
            {portfolio.portfolioId && (
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">
                {portfolio.portfolioId}
              </p>
            )}
          </section>
        )}

        <div className="mt-8 space-y-0">
          {/* ── Journey ──────────────────────────────────────────── */}
          {(editor || vis.journey) && (
            <SectionShell num="01" title="Innovation Journey" icon={Rocket} hidden={vis.journey === false} editor={editor}>
              {journey ? (
                <div className="grid grid-cols-3 divide-x divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.015]">
                  <Stat label="XP Earned" value={journey.xp ?? 0} icon={Sparkles} />
                  <Stat label="Missions" value={journey.counters?.missionsCompleted ?? 0} icon={Target} />
                  <Stat label="Week Streak" value={`${journey.weeklyStreak ?? 0}w`} icon={Flame} />
                </div>
              ) : (
                <Empty>No Innovation Club activity yet.</Empty>
              )}
            </SectionShell>
          )}

          {/* ── Missions ─────────────────────────────────────────── */}
          {(editor || vis.missions) && (
            <SectionShell num="02" title="Missions Solved" icon={Target} hidden={vis.missions === false} editor={editor}>
              {missionsSolved.length ? (
                <div className="space-y-3">
                  {missionsSolved.map((m, i) => (
                    <div
                      key={m.missionId}
                      className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5 transition-colors hover:border-[rgba(229,200,114,0.35)]"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-[11px] tabular-nums text-white/25 pt-0.5">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <h4 className="text-[15px] font-semibold text-white" style={DISP}>{m.title}</h4>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {m.clubKey && <Tag>{pretty(m.clubKey)}</Tag>}
                              {m.surgeStage && <Tag>{pretty(m.surgeStage)}</Tag>}
                              {m.difficulty && <Tag>{pretty(m.difficulty)}</Tag>}
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          {m.xpAwarded > 0 && (
                            <div className="font-mono text-sm font-bold" style={{ color: GOLD }}>+{m.xpAwarded} XP</div>
                          )}
                          <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/35">{fmtDate(m.completedAt)}</div>
                        </div>
                      </div>
                      {m.caption && <p className="mt-3 pl-8 text-sm leading-relaxed text-white/65">{m.caption}</p>}
                      {m.content && !m.caption && <p className="mt-3 pl-8 text-sm leading-relaxed text-white/65 line-clamp-3">{m.content}</p>}
                      {(m.url || m.fileUrl) && (
                        <div className="mt-3 flex gap-5 pl-8">
                          {m.url && <LinkPill href={m.url} icon={ArrowUpRight}>View work</LinkPill>}
                          {m.fileUrl && <LinkPill href={m.fileUrl} icon={FileText}>File</LinkPill>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <Empty>No missions completed yet — solve a mission in the Innovation Club.</Empty>
              )}
            </SectionShell>
          )}

          {/* ── SSI ──────────────────────────────────────────────── */}
          {(editor || vis.ssi) && (
            <SectionShell num="03" title="SSI™ Profile" icon={Sparkles} hidden={vis.ssi === false} editor={editor}>
              {ssi.assessed ? (
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.015] p-6">
                  <div className="flex items-end gap-3">
                    <span className="text-5xl font-bold leading-none" style={{ ...DISP, color: GOLD, ...goldGlow }}>
                      {Math.round(ssi.score)}
                    </span>
                    <span className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">/ 100 overall</span>
                  </div>
                  <div className="mt-6 space-y-4">
                    {SSI_DIMS.map(([key, label]) => {
                      const v = Math.round(ssi.breakdown?.[key] ?? 0);
                      return (
                        <div key={key}>
                          <div className="mb-1.5 flex justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{label}</span>
                            <span className="font-mono text-[11px] tabular-nums text-white/70">{v}</span>
                          </div>
                          <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${Math.min(100, v)}%`, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {ssi.timeline?.length >= 2 && (
                    <div className="mt-7 border-t border-white/[0.07] pt-5">
                      <div className="flex items-center justify-between">
                        <Mono>Overall over time</Mono>
                        <Delta value={ssi.timeline[ssi.timeline.length - 1].overall - ssi.timeline[0].overall} />
                      </div>
                      <Sparkline points={ssi.timeline.map((t) => t.overall)} />
                      <div className="mt-1 flex justify-between font-mono text-[9px] uppercase tracking-[0.15em] text-white/30">
                        <span>{fmtDate(ssi.timeline[0].date)}</span>
                        <span>{fmtDate(ssi.timeline[ssi.timeline.length - 1].date)}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Empty>Not yet assessed.</Empty>
              )}
            </SectionShell>
          )}

          {/* ── Achievements ─────────────────────────────────────── */}
          {(editor || vis.achievements) && (
            <SectionShell num="04" title="Achievements" icon={Award} hidden={vis.achievements === false} editor={editor}>
              {achievements.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {achievements.map((a) => (
                    <div
                      key={a._id}
                      className="group rounded-2xl border border-white/[0.07] bg-white/[0.015] p-4 text-center transition-colors hover:border-[rgba(229,200,114,0.35)]"
                    >
                      <div
                        className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-white/10"
                        style={{ background: 'rgba(229,200,114,0.08)' }}
                      >
                        <Award className="h-5 w-5" style={{ color: GOLD }} />
                      </div>
                      <div className="text-[13px] font-semibold leading-tight text-white" style={DISP}>{a.title}</div>
                      {a.rarity && (
                        <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">{a.rarity}</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <Empty>No achievements yet.</Empty>
              )}
            </SectionShell>
          )}

          {/* ── Growth ───────────────────────────────────────────── */}
          {(editor || vis.growth) && (
            <SectionShell num="05" title="Growth Journey" icon={Trophy} hidden={vis.growth === false} editor={editor}>
              {ssi?.timeline?.length >= 2 || journey?.interests?.length || journey?.growthGoals?.length ? (
                <div className="space-y-6">
                  {ssi?.timeline?.length >= 2 && (
                    <div>
                      <Mono className="mb-3 block">Progress since first assessment</Mono>
                      <div className="space-y-2.5">
                        {SSI_DIMS.map(([key, label]) => (
                          <div key={key} className="flex items-center justify-between border-b border-white/[0.05] pb-2.5 text-sm">
                            <span className="text-white/75">{label}</span>
                            <Delta value={(ssi.timeline[ssi.timeline.length - 1].scores?.[key] ?? 0) - (ssi.timeline[0].scores?.[key] ?? 0)} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {journey?.interests?.length > 0 && (
                    <div>
                      <Mono className="mb-2.5 block">Interests</Mono>
                      <div className="flex flex-wrap gap-1.5">{journey.interests.map((t) => <Tag key={t}>{t}</Tag>)}</div>
                    </div>
                  )}
                  {journey?.growthGoals?.length > 0 && (
                    <div>
                      <Mono className="mb-2.5 block">Goals</Mono>
                      <ul className="space-y-2">
                        {journey.growthGoals.map((g, i) => (
                          <li key={i} className="flex gap-3 text-sm text-white/75">
                            <span className="font-mono text-[11px] tabular-nums text-white/25 pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                            <span>{g}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <Empty>Growth insights appear as you complete chapters and missions.</Empty>
              )}
            </SectionShell>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="px-4 py-5 text-center">
      <Icon className="mx-auto mb-2 h-4 w-4" style={{ color: GOLD }} />
      <div className="text-2xl font-bold text-white" style={DISP}>{value}</div>
      <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">{label}</div>
    </div>
  );
}

function Tag({ children }) {
  return (
    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
      {children}
    </span>
  );
}

function LinkPill({ href, icon: Icon, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors"
      style={{ color: GOLD }}
    >
      <Icon className="h-3.5 w-3.5" /> {children}
    </a>
  );
}

function Empty({ children }) {
  return <p className="text-sm text-white/40">{children}</p>;
}

function Sparkline({ points, width = 260, height = 44 }) {
  if (!points || points.length < 2) return null;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const stepX = width / (points.length - 1);
  const coords = points
    .map((v, i) => `${(i * stepX).toFixed(1)},${(height - ((v - min) / range) * height).toFixed(1)}`)
    .join(' ');
  const last = points[points.length - 1];
  const lastY = height - ((last - min) / range) * height;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="mt-3 overflow-visible">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GOLD} stopOpacity="0.25" />
          <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${coords} ${width},${height}`} fill="url(#spark-fill)" />
      <polyline points={coords} fill="none" stroke={GOLD} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx={width} cy={lastY} r="3" fill={GOLD} style={{ filter: `drop-shadow(0 0 4px ${GOLD})` }} />
    </svg>
  );
}

function Delta({ value }) {
  const d = Math.round(value);
  if (d === 0) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-white/40">
        <Minus className="h-3.5 w-3.5" /> 0
      </span>
    );
  }
  const up = d > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
      <Icon className="h-3.5 w-3.5" /> {up ? `+${d}` : d}
    </span>
  );
}
