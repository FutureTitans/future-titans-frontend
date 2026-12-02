'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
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
#yp-careers{font-family:Manrope,system-ui,sans-serif;background:#FAF8F3;color:#071F1B;min-height:100vh}
#yp-careers .wrap{max-width:1080px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}
#yp-careers .eyebrow{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#087A61;margin:0}
#yp-careers h1{margin:14px 0 0;font-weight:800;letter-spacing:-.034em;color:#071F1B;line-height:1.02;font-size:clamp(34px,5.2vw,62px);max-width:16ch}
#yp-careers .lead{margin:20px 0 0;color:#556158;line-height:1.55;font-size:clamp(16px,1.6vw,20px);max-width:52ch}
#yp-careers .count{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#8A6D24;margin:0 0 20px}
#yp-careers .role{position:relative;display:block;background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:22px;padding:clamp(22px,3vw,30px);transition:border-color .35s ease,box-shadow .35s ease,transform .35s ease}
#yp-careers .role:hover{border-color:rgba(212,175,55,.6);box-shadow:0 20px 48px rgba(6,61,53,.09);transform:translateY(-3px)}
#yp-careers .role h2{margin:0;font-weight:800;letter-spacing:-.022em;color:#063D35;font-size:clamp(20px,2.2vw,26px);transition:color .3s ease;padding-right:30px}
#yp-careers .role:hover h2{color:#087A61}
#yp-careers .meta{margin:14px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#556158}
#yp-careers .pill{display:inline-flex;align-items:center;border-radius:100px;background:rgba(8,122,97,.1);color:#087A61;padding:4px 12px;font-weight:600}
#yp-careers .arrow{position:absolute;top:clamp(22px,3vw,30px);right:clamp(22px,3vw,30px);color:#D4AF37;opacity:0;transform:translateX(-6px);transition:opacity .3s ease,transform .3s ease;font-size:20px}
#yp-careers .role:hover .arrow{opacity:1;transform:translateX(0)}
#yp-careers .empty{background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:22px;padding:clamp(36px,6vw,64px);text-align:center}
#yp-careers .empty h2{margin:0;font-weight:800;letter-spacing:-.02em;color:#063D35;font-size:clamp(20px,2.4vw,28px)}
#yp-careers .empty p{margin:12px 0 0;color:#556158;line-height:1.55}
`;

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
    <div style={{ background: '#FAF8F3' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <LandingNavbar />

      <div id="yp-careers">
        {/* Hero */}
        <section className="wrap" style={{ paddingTop: 'clamp(140px,19vh,190px)', paddingBottom: 'clamp(40px,6vh,64px)' }}>
          <p className="eyebrow">Careers · Youngpreneurs</p>
          <h1>Help build the future of young founders</h1>
          <p className="lead">
            We&apos;re a small team building the platform that teaches students to think, create and lead.
            Open roles are below — applying takes about two minutes.
          </p>
        </section>

        {/* Positions */}
        <section className="wrap" style={{ paddingBottom: 'clamp(70px,11vh,120px)' }}>
          {loading ? (
            <p className="count">Loading open positions…</p>
          ) : careers.length === 0 ? (
            <div className="empty">
              <h2>No open positions right now</h2>
              <p>We&apos;re not actively hiring at the moment. Check back soon.</p>
            </div>
          ) : (
            <>
              <p className="count">
                {careers.length} open {careers.length === 1 ? 'position' : 'positions'}
              </p>
              <div style={{ display: 'grid', gap: 16 }}>
                {careers.map((job) => (
                  <Link key={job._id} href={`/careers/${job.slug}`} className="role">
                    <span className="arrow">→</span>
                    <h2>{job.title}</h2>
                    <div className="meta">
                      {job.department && <span>{job.department}</span>}
                      <span>{job.location || 'Remote'}</span>
                      <span className="pill">{TYPE_LABEL[job.employmentType] || job.employmentType}</span>
                      {job.experience && <span>{job.experience}</span>}
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <PublicFooter />
    </div>
  );
}
