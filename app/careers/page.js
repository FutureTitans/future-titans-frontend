'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { MapPin, Briefcase, ArrowRight } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const TYPE_LABEL = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract',
};

export default function CareersPage() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API}/careers?status=published`);
        setCareers(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Error fetching careers:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <div className="max-w-4xl mx-auto px-5 pt-28 pb-24">
        <header className="mb-12">
          <p className="text-sm font-semibold tracking-wide uppercase text-[#B8952E]">Careers</p>
          <h1 className="mt-2 text-4xl md:text-5xl font-bold text-[#14201a] tracking-tight">
            Build the future of young founders
          </h1>
          <p className="mt-4 text-lg text-[#5b6b63] max-w-2xl">
            We&apos;re a small team building the Youngpreneurs platform. Open roles are below — applying takes about two minutes.
          </p>
        </header>

        {loading ? (
          <div className="text-center py-16 text-[#5b6b63]">Loading open positions…</div>
        ) : careers.length === 0 ? (
          <div className="rounded-2xl border border-[#eceae3] bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-[#14201a]">No open positions right now</h2>
            <p className="mt-2 text-[#5b6b63]">
              We&apos;re not actively hiring at the moment. Check back soon.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {careers.map((job) => (
              <Link
                key={job._id}
                href={`/careers/${job.slug}`}
                className="group block rounded-2xl border border-[#eceae3] bg-white p-6 transition hover:border-[#D4AF37] hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-[#14201a] group-hover:text-[#B8952E] transition">
                      {job.title}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#5b6b63]">
                      {job.department && (
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4" /> {job.department}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" /> {job.location || 'Remote'}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[#1e5233]/10 text-[#1e5233] px-2.5 py-0.5 text-xs font-medium">
                        {TYPE_LABEL[job.employmentType] || job.employmentType}
                      </span>
                      {job.experience && (
                        <span className="text-[#5b6b63]">{job.experience}</span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#D4AF37] opacity-0 group-hover:opacity-100 transition shrink-0 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
