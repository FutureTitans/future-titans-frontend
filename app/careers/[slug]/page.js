'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, MapPin, Briefcase, Check, Copy, Mail } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const TYPE_LABEL = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract',
};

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

  if (loading) {
    return <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center text-[#5b6b63]">Loading…</div>;
  }

  if (missing || !job) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex flex-col items-center justify-center gap-4 px-5 text-center">
        <h1 className="text-2xl font-bold text-[#14201a]">Position not found</h1>
        <Link href="/careers" className="text-[#B8952E] font-medium hover:underline">
          View all open positions
        </Link>
      </div>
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

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 1500);
    } catch (e) {
      /* clipboard blocked — ignore */
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <div className="max-w-3xl mx-auto px-5 pt-28 pb-24">
        <Link href="/careers" className="inline-flex items-center gap-2 text-sm text-[#5b6b63] hover:text-[#14201a] transition mb-8">
          <ArrowLeft className="w-4 h-4" /> All positions
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-[#14201a] tracking-tight">{job.title}</h1>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#5b6b63]">
          {job.department && (
            <span className="inline-flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {job.department}</span>
          )}
          <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.location || 'Remote'}</span>
          <span className="inline-flex items-center rounded-full bg-[#1e5233]/10 text-[#1e5233] px-2.5 py-0.5 text-xs font-medium">
            {TYPE_LABEL[job.employmentType] || job.employmentType}
          </span>
          {job.experience && <span>{job.experience}</span>}
        </div>

        {/* Job description (text only) */}
        <article className="prose prose-neutral max-w-none mt-10 text-[#2a332e] prose-headings:text-[#14201a] prose-a:text-[#B8952E]">
          <ReactMarkdown>{job.description || ''}</ReactMarkdown>
        </article>

        {/* How to apply */}
        <section className="mt-12 rounded-2xl border border-[#eceae3] bg-white p-7 md:p-9">
          <h2 className="text-2xl font-bold text-[#14201a]">How to apply</h2>
          <p className="mt-1 text-[#5b6b63]">Three steps, about two minutes.</p>

          <ol className="mt-7 space-y-6">
            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-[#D4AF37]/15 text-[#B8952E] font-bold flex items-center justify-center">1</span>
              <div className="min-w-0">
                <p className="text-[#14201a]">Email your CV to</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-[#14201a] break-all">{email}</span>
                  <button
                    onClick={() => copy(email, 'email')}
                    className="inline-flex items-center gap-1.5 text-sm text-[#B8952E] hover:text-[#8a6f1f] font-medium"
                  >
                    {copied === 'email' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied === 'email' ? 'Copied' : 'Copy email'}
                  </button>
                </div>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-[#D4AF37]/15 text-[#B8952E] font-bold flex items-center justify-center">2</span>
              <div className="min-w-0">
                <p className="text-[#14201a]">Use this subject line</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-[#14201a]">{subject}</span>
                  <button
                    onClick={() => copy(subject, 'subject')}
                    className="inline-flex items-center gap-1.5 text-sm text-[#B8952E] hover:text-[#8a6f1f] font-medium"
                  >
                    {copied === 'subject' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied === 'subject' ? 'Copied' : 'Copy subject'}
                  </button>
                </div>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-[#D4AF37]/15 text-[#B8952E] font-bold flex items-center justify-center">3</span>
              <div className="min-w-0">
                <p className="text-[#14201a]">{job.applyInstructions}</p>
              </div>
            </li>
          </ol>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#B8952E] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              <Mail className="w-4 h-4" /> Apply with Gmail
            </a>
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-2 bg-white border border-[#d8d4c7] hover:border-[#14201a] text-[#14201a] px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              Open my email app
            </a>
          </div>

          <p className="mt-4 text-sm text-[#5b6b63]">
            The Gmail and email app buttons fill in the address, subject and details for you. Just attach your CV.
          </p>
        </section>
      </div>
    </div>
  );
}
