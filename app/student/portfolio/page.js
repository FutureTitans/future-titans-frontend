'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { portfolio as portfolioApi } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import PortfolioPreview from '@/components/student/PortfolioPreview';
import {
  ArrowLeft, Check, X, Copy, Loader2, Lock, Globe, Eye, EyeOff, ExternalLink, FileDown, GraduationCap,
} from 'lucide-react';

const SECTIONS = [
  { key: 'profile', label: 'Profile', desc: 'Name, tagline and aspiration' },
  { key: 'journey', label: 'Innovation Journey', desc: 'Modules, Future Titans, Zunnova' },
  { key: 'missions', label: 'Missions Solved', desc: 'Innovation Club missions you completed' },
  { key: 'ssi', label: 'SSI™ Profile', desc: 'Solution-Seeking Index scores' },
  { key: 'achievements', label: 'Achievements', desc: 'Badges and certificates' },
  { key: 'growth', label: 'Growth Journey', desc: 'Progress and next goals' },
];

/* Titan design tokens (mirrors the dashboard). */
const DesignStyles = () => (
  <style jsx global>{`
    .hex { clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); }
    .gamified-dash { font-family: var(--font-rajdhani), ui-sans-serif, system-ui, sans-serif; }
    .gamified-dash h1, .gamified-dash h2, .gamified-dash h3, .gamified-dash .disp { font-family: var(--font-oxanium), ui-sans-serif, system-ui, sans-serif; }
    .cut-panel { clip-path: polygon(22px 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%, 0 22px); }
    .cut-card { clip-path: polygon(16px 0, 100% 0, 100% 100%, 0 100%, 0 16px); }
    .gamified-dash-bg {
      background-color: #F3F1E9;
      background-image:
        repeating-linear-gradient(60deg, rgba(14,42,27,0.04) 0 1px, transparent 1px 46px),
        repeating-linear-gradient(-60deg, rgba(14,42,27,0.04) 0 1px, transparent 1px 46px);
    }
  `}</style>
);

/* A white Titan panel with a gold-tab heading and cut top-left corner. */
function Panel({ title, children, className = '' }) {
  return (
    <section className={`bg-white cut-card border border-[#E6E2D4] p-6 sm:p-7 shadow-[0_10px_34px_-20px_rgba(14,42,27,0.4)] ${className}`}>
      <div className="flex items-center gap-2.5 mb-4">
        <span className="w-1.5 h-6 bg-[#C9A84C]" />
        <h2 className="disp text-[#0E2A1B] font-extrabold text-[15px] uppercase tracking-[0.1em]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function StudentPortfolioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false); // not on an eligible tier
  const [p, setP] = useState(null);
  const [handle, setHandle] = useState('');
  const [handleState, setHandleState] = useState('idle'); // idle | checking | ok | taken | invalid
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [copied, setCopied] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const debounceRef = useRef(null);

  const downloadCollegePdf = async () => {
    if (!previewData || pdfBusy) return;
    setPdfBusy(true);
    try {
      const { downloadCollegeProfile } = await import('@/lib/collegeProfilePdf');
      await downloadCollegeProfile(previewData);
    } catch (err) {
      console.error('[portfolio] PDF export failed:', err);
    } finally {
      setPdfBusy(false);
    }
  };

  useEffect(() => {
    if (!getUser() || !isStudent()) {
      router.replace('/login');
      return;
    }
    portfolioApi
      .getMine()
      .then((data) => {
        setP(data);
        setHandle(data.handle || '');
      })
      .catch((err) => {
        if (err?.requiredTier) setLocked(true);
        else console.error('Failed to load portfolio', err);
      })
      .finally(() => setLoading(false));

    portfolioApi
      .getData()
      .then((data) => setPreviewData(data))
      .catch(() => {});
  }, [router]);

  const checkHandle = useCallback(
    (value) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (!value || value === p?.handle) {
        setHandleState('idle');
        return;
      }
      setHandleState('checking');
      debounceRef.current = setTimeout(async () => {
        try {
          const res = await portfolioApi.checkHandle(value);
          setHandleState(res.available ? 'ok' : res.reason === 'invalid' ? 'invalid' : 'taken');
        } catch {
          setHandleState('idle');
        }
      }, 450);
    },
    [p?.handle]
  );

  const onHandleChange = (e) => {
    const v = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setHandle(v);
    checkHandle(v);
  };

  const patch = (changes) => setP((cur) => ({ ...cur, ...changes }));
  const toggleSection = (key) =>
    setP((cur) => ({ ...cur, visibility: { ...cur.visibility, [key]: !cur.visibility[key] } }));

  const save = async (extra = {}) => {
    setSaving(true);
    try {
      const payload = {
        handle,
        displayName: p.displayName,
        tagline: p.tagline,
        aspiration: p.aspiration,
        visibility: p.visibility,
        ...extra,
      };
      const updated = await portfolioApi.updateMine(payload);
      setP(updated);
      setHandle(updated.handle);
      setHandleState('idle');
      setSavedAt(Date.now());
    } catch (err) {
      alert(err?.error || 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    if (!p.isPublished) {
      const ok = window.confirm(
        'Publish your portfolio to a public link? Only the sections you marked visible will be shown. By publishing you confirm you (or your guardian) consent to sharing this page.'
      );
      if (!ok) return;
      await save({ isPublished: true, consent: { consentBy: 'self' } });
    } else {
      await save({ isPublished: false });
    }
  };

  const publicUrl =
    typeof window !== 'undefined' && p?.handle ? `${window.location.origin}/p/${p.handle}` : '';

  const copyLink = () => {
    if (!publicUrl) return;
    navigator.clipboard?.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return (
      <div className="gamified-dash gamified-dash-bg min-h-screen flex items-center justify-center text-[#0E2A1B]/70 font-semibold">
        <DesignStyles />
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading your portfolio…
      </div>
    );
  }

  if (locked) {
    return (
      <div className="gamified-dash gamified-dash-bg min-h-screen flex items-center justify-center px-5">
        <DesignStyles />
        <div className="max-w-md text-center bg-white cut-card border border-[#E6E2D4] p-10 shadow-[0_18px_50px_-24px_rgba(14,42,27,0.5)]">
          <div className="hex w-14 h-14 bg-[#0E2A1B] flex items-center justify-center mx-auto mb-5">
            <Lock className="w-6 h-6 text-[#E5C872]" />
          </div>
          <h1 className="disp text-2xl font-extrabold text-[#0E2A1B]">Portfolio is a Titan Core feature</h1>
          <p className="text-[#5B6B60] mt-2">
            Your Personal Digital Portfolio unlocks on the Titan Core and Titan+ plans.
          </p>
          <Link
            href="/student/plans"
            className="inline-block mt-6 px-6 py-3 rounded-full bg-[#E5C872] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37] transition-colors"
          >
            View plans
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-4 py-2.5 bg-[#F7F5EE] border border-[#DAD7CC] rounded-xl text-sm text-[#0E2A1B] placeholder:text-[#9A9E96] focus:outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/25 transition';

  return (
    <div className="gamified-dash gamified-dash-bg min-h-screen pb-20">
      <DesignStyles />
      <div className="max-w-5xl mx-auto px-5 py-10">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-2 text-[#0E2A1B]/70 hover:text-[#0E2A1B] text-sm font-bold mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>

        {/* ── Hero ─────────────────────────────────────────────── */}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="disp text-[11px] font-bold uppercase tracking-[0.28em] text-[#B8952E] mb-2">Future Titans™</p>
            <h1 className="disp text-5xl sm:text-6xl font-extrabold tracking-tight leading-[0.95] text-[#0E2A1B]">
              Your Portfolio
            </h1>
            <div className="flex items-center gap-3 mt-4">
              <span className="w-12 h-[3px] bg-[#0E2A1B]" />
              <p className="text-[#5B6B60] text-sm">
                Portfolio ID <span className="font-mono text-[#0E2A1B] font-semibold">{p.portfolioId}</span>
              </p>
            </div>
          </div>
          <span
            className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 cut-card ${
              p.isPublished ? 'bg-[#0E2A1B] text-[#E5C872]' : 'bg-[#E2E1DB] text-[#5B6B60]'
            }`}
          >
            {p.isPublished ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {p.isPublished ? 'Public' : 'Private'}
          </span>
        </div>

        <div className="mt-8 space-y-5">
          {/* ── Public link ────────────────────────────────────── */}
          <Panel title="Public link">
            <label className="block text-[#5B6B60] text-xs font-semibold mb-1.5">Your handle</label>
            <div className="flex items-center gap-2">
              <span className="text-[#9A9E96] text-sm shrink-0 font-semibold">/p/</span>
              <div className="relative flex-1">
                <input value={handle} onChange={onHandleChange} className={inputCls} spellCheck={false} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {handleState === 'checking' && <Loader2 className="w-4 h-4 animate-spin text-[#9A9E96]" />}
                  {handleState === 'ok' && <Check className="w-4 h-4 text-[#2E7D46]" />}
                  {(handleState === 'taken' || handleState === 'invalid') && <X className="w-4 h-4 text-[#C0392B]" />}
                </span>
              </div>
            </div>
            {handleState === 'taken' && <p className="text-[#C0392B] text-xs mt-1.5 font-semibold">That handle is taken.</p>}
            {handleState === 'invalid' && (
              <p className="text-[#C0392B] text-xs mt-1.5 font-semibold">3–30 chars: lowercase letters, numbers, hyphens.</p>
            )}
            {p.isPublished && publicUrl && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <code className="text-xs text-[#0E2A1B] bg-[#F3F1E9] border border-[#E6E2D4] px-3 py-2 rounded-lg break-all">{publicUrl}</code>
                <button onClick={copyLink} className="px-3 py-2 rounded-lg bg-[#0E2A1B] text-[#E5C872] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#123420] transition-colors">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
                </button>
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-lg border-2 border-[#0E2A1B]/15 text-[#0E2A1B] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#C9A84C] transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> View
                </a>
              </div>
            )}
          </Panel>

          {/* ── About you ──────────────────────────────────────── */}
          <Panel title="About you">
            <div className="space-y-4">
              <div>
                <label className="block text-[#5B6B60] text-xs font-semibold mb-1.5">Display name (shown publicly)</label>
                <input value={p.displayName || ''} onChange={(e) => patch({ displayName: e.target.value })} className={inputCls} placeholder="e.g. Aarav M." />
              </div>
              <div>
                <label className="block text-[#5B6B60] text-xs font-semibold mb-1.5">Tagline</label>
                <input value={p.tagline || ''} onChange={(e) => patch({ tagline: e.target.value })} className={inputCls} placeholder="Young innovator solving real problems" maxLength={120} />
              </div>
              <div>
                <label className="block text-[#5B6B60] text-xs font-semibold mb-1.5">Aspiration</label>
                <textarea value={p.aspiration || ''} onChange={(e) => patch({ aspiration: e.target.value })} className={`${inputCls} resize-none`} rows={2} placeholder="What do you want to build or change?" maxLength={240} />
              </div>
            </div>
          </Panel>

          {/* ── Visibility ─────────────────────────────────────── */}
          <Panel title="What's shown publicly">
            <p className="text-[#5B6B60] text-xs mb-4 -mt-1">Toggle which sections appear on your public page. SSI scores and Growth are off by default.</p>
            <div className="divide-y divide-[#E6E2D4]">
              {SECTIONS.map((s) => {
                const on = !!p.visibility?.[s.key];
                return (
                  <button
                    key={s.key}
                    onClick={() => toggleSection(s.key)}
                    className="w-full flex items-center justify-between py-3 text-left group"
                  >
                    <div>
                      <div className="text-[#0E2A1B] text-sm font-bold">{s.label}</div>
                      <div className="text-[#8A9A8E] text-xs">{s.desc}</div>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-full transition-colors ${on ? 'text-[#0E2A1B] bg-[#E5C872]' : 'text-[#9A9E96] bg-[#ECEAE1]'}`}>
                      {on ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {on ? 'Visible' : 'Hidden'}
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          {/* ── College Readiness export (dark promo card) ─────── */}
          <section className="bg-[linear-gradient(150deg,#123420,#08160D)] cut-panel p-6 sm:p-7 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#C9A84C]/10 blur-2xl" aria-hidden />
            <div className="flex items-start gap-4 relative">
              <div className="hex w-12 h-12 bg-[#E5C872] flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6 text-[#0E2A1B]" />
              </div>
              <div className="flex-1">
                <h2 className="disp text-[#E5C872] text-[15px] font-extrabold uppercase tracking-[0.1em]">College Readiness Profile</h2>
                <p className="text-white/60 text-xs mt-1.5 max-w-xl leading-relaxed">
                  A one-page PDF of your projects, character growth and achievements — built for college
                  applications, scholarships and pre-college programs. Attach it anywhere.
                </p>
                <button
                  onClick={downloadCollegePdf}
                  disabled={!previewData || pdfBusy}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E5C872] text-[#0E2A1B] text-sm font-extrabold hover:bg-[#D4AF37] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_8px_24px_rgba(229,200,114,0.25)]"
                >
                  {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                  {pdfBusy ? 'Preparing…' : 'Download PDF'}
                </button>
              </div>
            </div>
          </section>

          {/* ── Live preview ───────────────────────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-[#C9A84C]" />
                <h2 className="disp text-[#0E2A1B] font-extrabold text-[15px] uppercase tracking-[0.1em]">Live preview</h2>
              </div>
              <span className="text-[#8A9A8E] text-xs">How your page looks · hidden sections dimmed</span>
            </div>
            {previewData ? (
              <PortfolioPreview data={previewData} visibility={p.visibility} editor />
            ) : (
              <div className="bg-white cut-card border border-[#E6E2D4] p-6 text-[#8A9A8E] text-sm">
                Loading your content…
              </div>
            )}
            <p className="text-[#8A9A8E] text-xs mt-4 leading-relaxed">
              This preview pulls your real missions, SSI and achievements. Your page stays private until you publish it.
            </p>
          </section>
        </div>

        {/* ── Actions ──────────────────────────────────────────── */}
        <div className="mt-8 flex items-center gap-3 flex-wrap">
          <button
            onClick={() => save()}
            disabled={saving || handleState === 'taken' || handleState === 'invalid' || handleState === 'checking'}
            className="px-7 py-3.5 rounded-full bg-[#E5C872] text-[#0E2A1B] font-extrabold text-sm hover:bg-[#D4AF37] disabled:opacity-50 inline-flex items-center gap-2 transition-colors shadow-[0_8px_24px_rgba(229,200,114,0.3)]"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save changes
          </button>
          <button
            onClick={togglePublish}
            disabled={saving}
            className={`px-7 py-3.5 rounded-full font-extrabold text-sm inline-flex items-center gap-2 disabled:opacity-50 transition-colors ${
              p.isPublished
                ? 'border-2 border-[#0E2A1B]/20 text-[#0E2A1B] hover:border-[#C9A84C] bg-white/50'
                : 'bg-[#0E2A1B] text-[#E5C872] hover:bg-[#123420]'
            }`}
          >
            {p.isPublished ? <><EyeOff className="w-4 h-4" /> Unpublish</> : <><Globe className="w-4 h-4" /> Publish</>}
          </button>
          {savedAt && <span className="text-[#2E7D46] text-xs font-bold inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Saved</span>}
        </div>
      </div>
    </div>
  );
}
