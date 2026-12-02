'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Check, Copy } from 'lucide-react';
import LandingNavbar from '@/components/shared/LandingNavbar';
import PublicFooter from '@/components/shared/PublicFooter';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const TYPE_LABEL = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract',
};

const CSS = `
#yp-career{font-family:Manrope,system-ui,sans-serif;background:#FAF8F3;color:#071F1B;min-height:100vh}
#yp-career .wrap{max-width:860px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}
#yp-career .back{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#087A61;display:inline-flex;align-items:center;gap:8px}
#yp-career .eyebrow{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#087A61;margin:0}
#yp-career h1{margin:14px 0 0;font-weight:800;letter-spacing:-.032em;color:#071F1B;line-height:1.04;font-size:clamp(30px,4.6vw,52px)}
#yp-career .meta{margin:20px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#556158}
#yp-career .pill{display:inline-flex;align-items:center;border-radius:100px;background:rgba(8,122,97,.1);color:#087A61;padding:4px 12px;font-weight:600}
#yp-career .rule{height:1px;background:linear-gradient(90deg,rgba(6,61,53,.16),transparent);margin:clamp(28px,5vh,44px) 0}
#yp-career .desc{color:#2A3A34;line-height:1.7;font-size:clamp(16px,1.6vw,18px)}
#yp-career .desc h1,#yp-career .desc h2,#yp-career .desc h3{color:#063D35;font-weight:800;letter-spacing:-.02em;line-height:1.2;margin:1.6em 0 .5em}
#yp-career .desc h2{font-size:1.4em}
#yp-career .desc h3{font-size:1.15em}
#yp-career .desc p{margin:0 0 1em}
#yp-career .desc ul,#yp-career .desc ol{margin:0 0 1.1em;padding-left:1.3em}
#yp-career .desc li{margin:.4em 0}
#yp-career .desc a{color:#8A6D24;text-decoration:underline}
#yp-career .desc strong{color:#063D35}

#yp-career .apply{position:relative;overflow:hidden;border-radius:28px;background:linear-gradient(165deg,#063D35,#087A61 58%,#04211D);padding:clamp(28px,4.5vw,52px)}
#yp-career .apply .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(243,217,139,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(243,217,139,.06) 1px,transparent 1px);background-size:clamp(48px,6vw,72px) clamp(48px,6vw,72px);mask-image:radial-gradient(90% 80% at 50% 25%,#000,transparent 80%);-webkit-mask-image:radial-gradient(90% 80% at 50% 25%,#000,transparent 80%)}
#yp-career .apply .inner{position:relative}
#yp-career .apply .ey{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#F3D98B;margin:0}
#yp-career .apply h2{margin:12px 0 0;color:#ECFDF5;font-weight:800;letter-spacing:-.022em;font-size:clamp(22px,2.8vw,34px)}
#yp-career .apply .sub{margin:8px 0 0;color:rgba(236,253,245,.6)}
#yp-career .apply ol{list-style:none;margin:clamp(26px,4vh,38px) 0 0;padding:0;display:grid;gap:clamp(18px,3vh,26px)}
#yp-career .apply li{display:flex;gap:16px}
#yp-career .apply .num{width:34px;height:34px;border-radius:100px;background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;font-size:15px}
#yp-career .apply .step-label{color:rgba(236,253,245,.72);margin:0 0 8px;font-size:15px}
#yp-career .apply .chip{display:inline-flex;align-items:center;gap:12px;background:rgba(255,255,255,.07);border:1px solid rgba(243,217,139,.26);border-radius:12px;padding:9px 14px;color:#ECFDF5;font-weight:700;max-width:100%;flex-wrap:wrap}
#yp-career .apply .chip .val{word-break:break-word}
#yp-career .apply .copy{display:inline-flex;align-items:center;gap:6px;color:#F3D98B;font-family:'Space Grotesk',monospace;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;background:none;border:0;padding:0;white-space:nowrap}
#yp-career .apply .copy:hover{color:#fff}
#yp-career .apply .instr{color:#ECFDF5;font-weight:600;margin:6px 0 0;line-height:1.5}
#yp-career .apply .btns{display:flex;flex-wrap:wrap;gap:12px;margin:clamp(26px,4vh,36px) 0 0}
#yp-career .apply .btn-gold{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;border-radius:100px;padding:15px 28px;font-weight:800;letter-spacing:-.01em;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s ease;box-shadow:0 10px 26px rgba(4,33,29,.28)}
#yp-career .apply .btn-gold:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(4,33,29,.36)}
#yp-career .apply .btn-out{display:inline-flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border:1px solid rgba(236,253,245,.32);color:#ECFDF5;border-radius:100px;padding:15px 28px;font-weight:700;transition:background .3s ease,border-color .3s ease}
#yp-career .apply .btn-out:hover{background:rgba(255,255,255,.12);border-color:rgba(236,253,245,.55)}
#yp-career .apply .note{color:rgba(236,253,245,.6);margin:16px 0 0;font-size:14px;line-height:1.5}
#yp-career .state{text-align:center;padding:clamp(120px,22vh,220px) 20px}
#yp-career .state h1{font-size:clamp(24px,3vw,34px)}
`;

export default function CareerDetailPage() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const { data } = await axios.get(`${API}/careers/${slug}`);
        setJob(data);
      } catch (e) {
        setMissing(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 1500);
    } catch (e) {
      /* clipboard blocked — ignore */
    }
  };

  const Shell = ({ children }) => (
    <div style={{ background: '#FAF8F3' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <LandingNavbar />
      <div id="yp-career">{children}</div>
      <PublicFooter />
    </div>
  );

  if (loading) {
    return (
      <Shell>
        <div className="state"><p className="eyebrow">Loading…</p></div>
      </Shell>
    );
  }

  if (missing || !job) {
    return (
      <Shell>
        <div className="state">
          <h1>Position not found</h1>
          <p style={{ marginTop: 16 }}>
            <Link href="/careers" className="back">← All open positions</Link>
          </p>
        </div>
      </Shell>
    );
  }

  const email = job.applyEmail;
  const subject = (job.applySubject && job.applySubject.trim()) || `Application: ${job.title}`;
  const body =
    `Hi Youngpreneurs team,\n\n` +
    `I'd like to apply for the ${job.title} position.\n\n` +
    `Current CTC:\nExpected CTC:\nNotice period:\nCurrent location:\n\n` +
    `I've attached my CV.\n\nThanks,`;

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <Shell>
      {/* Header */}
      <section className="wrap" style={{ paddingTop: 'clamp(130px,18vh,180px)' }}>
        <Link href="/careers" className="back">← All positions</Link>
        <h1>{job.title}</h1>
        <div className="meta">
          {job.department && <span>{job.department}</span>}
          <span>{job.location || 'Remote'}</span>
          <span className="pill">{TYPE_LABEL[job.employmentType] || job.employmentType}</span>
          {job.experience && <span>{job.experience}</span>}
        </div>

        <div className="rule" />

        {/* Description */}
        <div className="desc">
          <ReactMarkdown>{job.description || ''}</ReactMarkdown>
        </div>
      </section>

      {/* How to apply */}
      <section className="wrap" style={{ paddingTop: 'clamp(28px,5vh,44px)', paddingBottom: 'clamp(70px,11vh,120px)' }}>
        <div className="apply">
          <div className="grid" />
          <div className="inner">
            <p className="ey">How to apply</p>
            <h2>Three steps, about two minutes</h2>
            <p className="sub">Email your CV with the details below — no forms, no account.</p>

            <ol>
              <li>
                <span className="num">1</span>
                <div style={{ minWidth: 0 }}>
                  <p className="step-label">Email your CV to</p>
                  <span className="chip">
                    <span className="val">{email}</span>
                    <button className="copy" onClick={() => copy(email, 'email')}>
                      {copied === 'email' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied === 'email' ? 'Copied' : 'Copy'}
                    </button>
                  </span>
                </div>
              </li>

              <li>
                <span className="num">2</span>
                <div style={{ minWidth: 0 }}>
                  <p className="step-label">Use this subject line</p>
                  <span className="chip">
                    <span className="val">{subject}</span>
                    <button className="copy" onClick={() => copy(subject, 'subject')}>
                      {copied === 'subject' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied === 'subject' ? 'Copied' : 'Copy'}
                    </button>
                  </span>
                </div>
              </li>

              <li>
                <span className="num">3</span>
                <div style={{ minWidth: 0 }}>
                  <p className="instr">{job.applyInstructions}</p>
                </div>
              </li>
            </ol>

            <div className="btns">
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="btn-gold">
                Apply with Gmail <span>→</span>
              </a>
              <a href={mailtoUrl} className="btn-out">Open my email app</a>
            </div>

            <p className="note">
              The Gmail and email app buttons fill in the address, subject and details for you. Just attach your CV.
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
