'use client';

import {
  Trophy, Rocket, Target, Flame, Award, Link2, FileText, Sparkles, EyeOff,
} from 'lucide-react';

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

function SectionShell({ title, icon: Icon, hidden, editor, children }) {
  if (hidden && !editor) return null;
  return (
    <section className="rounded-2xl border border-[#1E5233]/40 bg-[#0A1E13] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <Icon className="w-4 h-4" /> {title}
        </h3>
        {hidden && editor && (
          <span className="text-white/35 text-[10px] font-bold uppercase inline-flex items-center gap-1">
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
    <div className="space-y-5">
      {/* Hero / profile */}
      {(editor || vis.profile) && (
        <section className="rounded-2xl border border-[#1E5233]/40 bg-[linear-gradient(160deg,#123420,#0A1E13)] p-6 relative overflow-hidden">
          {vis.profile === false && editor && (
            <span className="absolute top-3 right-3 text-white/35 text-[10px] font-bold uppercase inline-flex items-center gap-1"><EyeOff className="w-3 h-3" /> Hidden</span>
          )}
          <div className="flex items-center gap-4">
            {profile.profilePicture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.profilePicture} alt="" className="w-16 h-16 rounded-2xl object-cover border border-[#E5C872]/30" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#1E5233] flex items-center justify-center text-[#E5C872] text-2xl font-extrabold">
                {name.charAt(0)}
              </div>
            )}
            <div>
              <h2 className="text-2xl font-extrabold text-white leading-tight">{name}</h2>
              {profile.tagline && <p className="text-[#E5C872]/90 text-sm mt-0.5">{profile.tagline}</p>}
              {journey?.level && (
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#E5C872]/15 text-[#E5C872] text-[11px] font-bold border border-[#E5C872]/25">
                  {journey.level}
                </span>
              )}
            </div>
          </div>
          {profile.aspiration && <p className="text-white/70 text-sm mt-4 max-w-2xl">{profile.aspiration}</p>}
          {portfolio.portfolioId && (
            <p className="text-white/35 text-[11px] mt-3 font-mono">{portfolio.portfolioId}</p>
          )}
        </section>
      )}

      {/* Journey */}
      {(editor || vis.journey) && (
        <SectionShell title="Innovation Journey" icon={Rocket} hidden={vis.journey === false} editor={editor}>
          {journey ? (
            <div className="grid grid-cols-3 gap-3">
              <Stat label="XP" value={journey.xp ?? 0} icon={Sparkles} />
              <Stat label="Missions" value={journey.counters?.missionsCompleted ?? 0} icon={Target} />
              <Stat label="Streak" value={`${journey.weeklyStreak ?? 0}w`} icon={Flame} />
            </div>
          ) : (
            <p className="text-white/40 text-sm">No Innovation Club activity yet.</p>
          )}
        </SectionShell>
      )}

      {/* Missions solved */}
      {(editor || vis.missions) && (
        <SectionShell title="Missions Solved" icon={Target} hidden={vis.missions === false} editor={editor}>
          {missionsSolved.length ? (
            <div className="space-y-3">
              {missionsSolved.map((m) => (
                <div key={m.missionId} className="rounded-xl border border-[#1E5233]/30 bg-[#0E2A1B] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-white font-bold text-sm">{m.title}</h4>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {m.clubKey && <Tag>{pretty(m.clubKey)}</Tag>}
                        {m.surgeStage && <Tag>{pretty(m.surgeStage)}</Tag>}
                        {m.difficulty && <Tag>{pretty(m.difficulty)}</Tag>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {m.xpAwarded > 0 && <div className="text-[#E5C872] text-sm font-extrabold">+{m.xpAwarded} XP</div>}
                      <div className="text-white/40 text-[11px]">{fmtDate(m.completedAt)}</div>
                    </div>
                  </div>
                  {m.caption && <p className="text-white/70 text-sm mt-2">{m.caption}</p>}
                  {m.content && !m.caption && <p className="text-white/70 text-sm mt-2 line-clamp-3">{m.content}</p>}
                  <div className="flex gap-3 mt-2">
                    {m.url && (
                      <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-[#E5C872] text-xs font-semibold inline-flex items-center gap-1">
                        <Link2 className="w-3.5 h-3.5" /> Link
                      </a>
                    )}
                    {m.fileUrl && (
                      <a href={m.fileUrl} target="_blank" rel="noopener noreferrer" className="text-[#E5C872] text-xs font-semibold inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> File
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/40 text-sm">No missions completed yet — solve a mission in the Innovation Club.</p>
          )}
        </SectionShell>
      )}

      {/* SSI */}
      {(editor || vis.ssi) && (
        <SectionShell title="SSI™ Profile" icon={Sparkles} hidden={vis.ssi === false} editor={editor}>
          {ssi.assessed ? (
            <div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-extrabold text-[#E5C872]">{Math.round(ssi.score)}</span>
                <span className="text-white/40 text-sm">/ 100 overall</span>
              </div>
              <div className="space-y-2.5">
                {SSI_DIMS.map(([key, label]) => {
                  const v = Math.round(ssi.breakdown?.[key] ?? 0);
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-white/70">{label}</span>
                        <span className="text-white/50">{v}</span>
                      </div>
                      <div className="h-1.5 bg-[#0E2A1B] rounded-full overflow-hidden">
                        <div className="h-full bg-[#E5C872]" style={{ width: `${Math.min(100, v)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              {ssi.timeline?.length >= 2 && (
                <div className="mt-5 pt-4 border-t border-[#1E5233]/25">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-[11px] uppercase tracking-wide">Overall over time</span>
                    <Delta value={ssi.timeline[ssi.timeline.length - 1].overall - ssi.timeline[0].overall} />
                  </div>
                  <Sparkline points={ssi.timeline.map((t) => t.overall)} />
                  <div className="flex justify-between text-white/35 text-[10px] mt-1">
                    <span>{fmtDate(ssi.timeline[0].date)}</span>
                    <span>{fmtDate(ssi.timeline[ssi.timeline.length - 1].date)}</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-white/40 text-sm">Not yet assessed.</p>
          )}
        </SectionShell>
      )}

      {/* Achievements */}
      {(editor || vis.achievements) && (
        <SectionShell title="Achievements" icon={Award} hidden={vis.achievements === false} editor={editor}>
          {achievements.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {achievements.map((a) => (
                <div key={a._id} className="rounded-xl border border-[#1E5233]/30 bg-[#0E2A1B] p-3 text-center">
                  <div className="text-2xl mb-1">{a.icon || '🏆'}</div>
                  <div className="text-white text-xs font-bold leading-tight">{a.title}</div>
                  <div className="text-white/40 text-[10px] mt-0.5 uppercase tracking-wide">{a.rarity}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/40 text-sm">No achievements yet.</p>
          )}
        </SectionShell>
      )}

      {/* Growth */}
      {(editor || vis.growth) && (
        <SectionShell title="Growth Journey" icon={Trophy} hidden={vis.growth === false} editor={editor}>
          {ssi?.timeline?.length >= 2 || journey?.interests?.length || journey?.growthGoals?.length ? (
            <div className="space-y-4">
              {ssi?.timeline?.length >= 2 && (
                <div>
                  <div className="text-white/50 text-[11px] uppercase tracking-wide mb-2">Progress since first assessment</div>
                  <div className="space-y-1.5">
                    {SSI_DIMS.map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between text-sm">
                        <span className="text-white/75">{label}</span>
                        <Delta value={(ssi.timeline[ssi.timeline.length - 1].scores?.[key] ?? 0) - (ssi.timeline[0].scores?.[key] ?? 0)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {journey?.interests?.length > 0 && (
                <div>
                  <div className="text-white/50 text-[11px] uppercase tracking-wide mb-1.5">Interests</div>
                  <div className="flex flex-wrap gap-1.5">{journey.interests.map((t) => <Tag key={t}>{t}</Tag>)}</div>
                </div>
              )}
              {journey?.growthGoals?.length > 0 && (
                <div>
                  <div className="text-white/50 text-[11px] uppercase tracking-wide mb-1.5">Goals</div>
                  <ul className="list-disc list-inside text-white/75 text-sm space-y-1">
                    {journey.growthGoals.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-white/40 text-sm">Growth insights appear as you complete chapters and missions.</p>
          )}
        </SectionShell>
      )}
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#1E5233]/30 bg-[#0E2A1B] p-3 text-center">
      <Icon className="w-4 h-4 text-[#E5C872] mx-auto mb-1" />
      <div className="text-white text-lg font-extrabold">{value}</div>
      <div className="text-white/40 text-[10px] uppercase tracking-wide">{label}</div>
    </div>
  );
}

function Tag({ children }) {
  return (
    <span className="px-2 py-0.5 rounded-full bg-[#1E5233]/50 text-[#E5C872]/90 text-[11px] font-semibold">
      {children}
    </span>
  );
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
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="mt-2 overflow-visible">
      <polyline points={coords} fill="none" stroke="#E5C872" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx={width} cy={lastY} r="3" fill="#E5C872" />
    </svg>
  );
}

function Delta({ value }) {
  const d = Math.round(value);
  const cls = d > 0 ? 'text-green-400' : d < 0 ? 'text-red-400' : 'text-white/40';
  return <span className={`text-xs font-bold ${cls}`}>{d > 0 ? `▲ +${d}` : d < 0 ? `▼ ${Math.abs(d)}` : '—'}</span>;
}
