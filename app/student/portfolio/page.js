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
      <div className="min-h-screen bg-[#08160D] flex items-center justify-center text-white/60">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading your portfolio…
      </div>
    );
  }

  if (locked) {
    return (
      <div className="min-h-screen bg-[#08160D] text-white flex items-center justify-center px-5">
        <div className="max-w-md text-center">
          <Lock className="w-8 h-8 text-[#E5C872] mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-[#E5C872]">Portfolio is a Titan Core feature</h1>
          <p className="text-white/55 mt-2">
            Your Personal Digital Portfolio unlocks on the Titan Core and Titan+ plans.
          </p>
          <Link
            href="/student/plans"
            className="inline-block mt-6 px-6 py-3 rounded-full bg-[#E5C872] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37]"
          >
            View plans
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-4 py-2.5 bg-[#0E2A1B] border border-[#1E5233]/50 rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#E5C872]/60';

  return (
    <div className="min-h-screen bg-[#08160D] text-white">
      <div className="max-w-3xl mx-auto px-5 py-10">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-2 text-[#E5C872]/80 hover:text-[#E5C872] text-sm font-semibold mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-extrabold text-[#E5C872] tracking-tight">Your Portfolio</h1>
            <p className="text-white/55 mt-1">
              Portfolio ID <span className="font-mono text-white/80">{p.portfolioId}</span>
            </p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
              p.isPublished ? 'bg-[#1E5233] text-[#E5C872]' : 'bg-white/10 text-white/60'
            }`}
          >
            {p.isPublished ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {p.isPublished ? 'Public' : 'Private'}
          </span>
        </div>

        {/* Handle / public link */}
        <section className="mt-8 rounded-2xl border border-[#1E5233]/40 bg-[#0A1E13] p-5">
          <h2 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider mb-3">Public link</h2>
          <label className="block text-white/60 text-xs mb-1.5">Your handle</label>
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-sm shrink-0">/p/</span>
            <div className="relative flex-1">
              <input value={handle} onChange={onHandleChange} className={inputCls} spellCheck={false} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2">
                {handleState === 'checking' && <Loader2 className="w-4 h-4 animate-spin text-white/40" />}
                {handleState === 'ok' && <Check className="w-4 h-4 text-green-400" />}
                {(handleState === 'taken' || handleState === 'invalid') && <X className="w-4 h-4 text-red-400" />}
              </span>
            </div>
          </div>
          {handleState === 'taken' && <p className="text-red-400 text-xs mt-1.5">That handle is taken.</p>}
          {handleState === 'invalid' && (
            <p className="text-red-400 text-xs mt-1.5">3–30 chars: lowercase letters, numbers, hyphens.</p>
          )}
          {p.isPublished && publicUrl && (
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <code className="text-xs text-white/70 bg-[#0E2A1B] px-3 py-2 rounded-lg break-all">{publicUrl}</code>
              <button onClick={copyLink} className="px-3 py-2 rounded-lg bg-[#1E5233] text-[#E5C872] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#2E7D46]">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
              </button>
              <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-lg border border-[#E5C872]/40 text-[#E5C872] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#E5C872]/10">
                <ExternalLink className="w-3.5 h-3.5" /> View
              </a>
            </div>
          )}
        </section>

        {/* Basics */}
        <section className="mt-5 rounded-2xl border border-[#1E5233]/40 bg-[#0A1E13] p-5 space-y-4">
          <h2 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider">About you</h2>
          <div>
            <label className="block text-white/60 text-xs mb-1.5">Display name (shown publicly)</label>
            <input value={p.displayName || ''} onChange={(e) => patch({ displayName: e.target.value })} className={inputCls} placeholder="e.g. Aarav M." />
          </div>
          <div>
            <label className="block text-white/60 text-xs mb-1.5">Tagline</label>
            <input value={p.tagline || ''} onChange={(e) => patch({ tagline: e.target.value })} className={inputCls} placeholder="Young innovator solving real problems" maxLength={120} />
          </div>
          <div>
            <label className="block text-white/60 text-xs mb-1.5">Aspiration</label>
            <textarea value={p.aspiration || ''} onChange={(e) => patch({ aspiration: e.target.value })} className={`${inputCls} resize-none`} rows={2} placeholder="What do you want to build or change?" maxLength={240} />
          </div>
        </section>

        {/* Section visibility */}
        <section className="mt-5 rounded-2xl border border-[#1E5233]/40 bg-[#0A1E13] p-5">
          <h2 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider mb-1">What's shown publicly</h2>
          <p className="text-white/40 text-xs mb-4">Toggle which sections appear on your public page. SSI scores and Growth are off by default.</p>
          <div className="divide-y divide-[#1E5233]/25">
            {SECTIONS.map((s) => {
              const on = !!p.visibility?.[s.key];
              return (
                <button
                  key={s.key}
                  onClick={() => toggleSection(s.key)}
                  className="w-full flex items-center justify-between py-3 text-left group"
                >
                  <div>
                    <div className="text-white/90 text-sm font-semibold">{s.label}</div>
                    <div className="text-white/40 text-xs">{s.desc}</div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${on ? 'text-[#E5C872]' : 'text-white/35'}`}>
                    {on ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    {on ? 'Visible' : 'Hidden'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* College Readiness export */}
        <section className="mt-5 rounded-2xl border border-[#E5C872]/30 bg-[linear-gradient(160deg,#123420,#0A1E13)] p-5">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-[#E5C872]/15 border border-[#E5C872]/25 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-[#E5C872]" />
            </div>
            <div className="flex-1">
              <h2 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider">College Readiness Profile</h2>
              <p className="text-white/55 text-xs mt-1 max-w-xl">
                A one-page PDF of your projects, character growth and achievements — built for college
                applications, scholarships and pre-college programs. Attach it anywhere.
              </p>
              <button
                onClick={downloadCollegePdf}
                disabled={!previewData || pdfBusy}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E5C872] text-[#0E2A1B] text-sm font-bold hover:bg-[#D4AF37] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                {pdfBusy ? 'Preparing…' : 'Download PDF'}
              </button>
            </div>
          </div>
        </section>

        {/* Live preview */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#E5C872] text-sm font-bold uppercase tracking-wider">Live preview</h2>
            <span className="text-white/40 text-xs">How your page looks · hidden sections dimmed</span>
          </div>
          {previewData ? (
            <PortfolioPreview data={previewData} visibility={p.visibility} editor />
          ) : (
            <div className="rounded-2xl border border-[#1E5233]/40 bg-[#0A1E13] p-6 text-white/40 text-sm">
              Loading your content…
            </div>
          )}
        </section>

        <p className="text-white/35 text-xs mt-5 leading-relaxed">
          This preview pulls your real missions, SSI and achievements. The public page at your link
          goes live in the next phase — your page stays private until you publish it.
        </p>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3 flex-wrap">
          <button
            onClick={() => save()}
            disabled={saving || handleState === 'taken' || handleState === 'invalid' || handleState === 'checking'}
            className="px-6 py-3 rounded-full bg-[#E5C872] text-[#0E2A1B] font-bold text-sm hover:bg-[#D4AF37] disabled:opacity-50 inline-flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save changes
          </button>
          <button
            onClick={togglePublish}
            disabled={saving}
            className={`px-6 py-3 rounded-full font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50 ${
              p.isPublished
                ? 'border border-white/25 text-white/80 hover:bg-white/10'
                : 'bg-[#1E5233] text-[#E5C872] hover:bg-[#2E7D46]'
            }`}
          >
            {p.isPublished ? <><EyeOff className="w-4 h-4" /> Unpublish</> : <><Globe className="w-4 h-4" /> Publish</>}
          </button>
          {savedAt && <span className="text-white/40 text-xs">Saved</span>}
        </div>
      </div>
    </div>
  );
}
