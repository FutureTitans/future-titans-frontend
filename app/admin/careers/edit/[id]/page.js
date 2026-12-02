'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');
#yp-adm{font-family:Manrope,system-ui,sans-serif;color:#071F1B;max-width:860px;margin:0 auto}
#yp-adm .eyebrow{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#087A61;margin:0}
#yp-adm h1{margin:8px 0 0;font-weight:800;letter-spacing:-.03em;color:#071F1B;font-size:clamp(24px,3vw,34px);line-height:1.05}
#yp-adm .sub{margin:8px 0 0;color:#556158;font-size:15px}
#yp-adm .back{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;border:1px solid rgba(6,61,53,.12);background:#fff;color:#2A3A34;transition:border-color .2s ease,color .2s ease}
#yp-adm .back:hover{border-color:#087A61;color:#087A61}
#yp-adm .panel{background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:22px;padding:clamp(22px,3vw,32px)}
#yp-adm .grid2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
@media (max-width:640px){#yp-adm .grid2{grid-template-columns:1fr}}
#yp-adm .label{display:block;font-family:'Space Grotesk',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#2A3A34;font-weight:600;margin-bottom:8px}
#yp-adm .field{width:100%;padding:12px 14px;border-radius:14px;border:1px solid rgba(6,61,53,.16);background:#FBFAF6;color:#071F1B;font-family:inherit;font-size:15px;transition:border-color .25s ease,box-shadow .25s ease,background .25s ease}
#yp-adm .field:focus{outline:0;border-color:#087A61;background:#fff;box-shadow:0 0 0 3px rgba(8,122,97,.12)}
#yp-adm textarea.field{resize:vertical;line-height:1.55}
#yp-adm .hint{margin-top:6px;font-size:12px;color:#8a938c}
#yp-adm .section{margin-top:26px;padding-top:26px;border-top:1px solid rgba(6,61,53,.1)}
#yp-adm .section-title{font-family:'Space Grotesk',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#8A6D24;font-weight:700;margin:0 0 18px}
#yp-adm .err{background:#FDF3F2;border:1px solid rgba(192,57,43,.25);color:#C0392B;border-radius:12px;padding:12px 14px;font-size:14px;margin-bottom:20px}
#yp-adm .actions{display:flex;justify-content:flex-end;margin-top:28px;padding-top:24px;border-top:1px solid rgba(6,61,53,.1)}
#yp-adm .btn-gold{display:inline-flex;align-items:center;gap:9px;background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;border:0;border-radius:100px;padding:13px 26px;font-weight:800;letter-spacing:-.01em;font-size:14px;cursor:pointer;transition:transform .3s ease,box-shadow .3s ease;box-shadow:0 8px 20px rgba(4,33,29,.16)}
#yp-adm .btn-gold:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(4,33,29,.24)}
#yp-adm .btn-gold:disabled{opacity:.55;cursor:default;transform:none;box-shadow:none}
#yp-adm .stack{display:flex;flex-direction:column;gap:20px}
#yp-adm .loading{padding:48px;text-align:center;color:#556158;font-family:'Space Grotesk',monospace;letter-spacing:.14em;text-transform:uppercase;font-size:12px}
`;

export default function EditCareerPage() {
  const router = useRouter();
  const { id } = useParams();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const { data } = await axios.get(`${API}/careers/id/${id}`, { withCredentials: true });
        setFormData({
          title: data.title || '',
          slug: data.slug || '',
          department: data.department || '',
          location: data.location || 'Remote',
          employmentType: data.employmentType || 'full-time',
          experience: data.experience || '',
          description: data.description || '',
          applyEmail: data.applyEmail || '',
          applySubject: data.applySubject || '',
          applyInstructions: data.applyInstructions || '',
          status: data.status || 'published',
        });
      } catch (e) {
        setError('Could not load this position.');
      }
    })();
  }, [id]);

  const set = (key) => (e) => setFormData((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.put(`${API}/careers/${id}`, formData, { withCredentials: true });
      router.push('/admin/careers');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating position');
    } finally {
      setLoading(false);
    }
  };

  if (!formData) {
    return (
      <div id="yp-adm">
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <div className="panel"><div className="loading">{error || 'Loading…'}</div></div>
      </div>
    );
  }

  return (
    <div id="yp-adm">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 26 }}>
        <Link href="/admin/careers" className="back">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <p className="eyebrow">Careers</p>
          <h1>Edit position</h1>
          <p className="sub">Update this job opening.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="panel">
        {error && <div className="err">{error}</div>}

        <div className="grid2">
          <div>
            <label className="label">Job title *</label>
            <input type="text" required value={formData.title} onChange={set('title')} className="field" />
          </div>
          <div>
            <label className="label">URL slug *</label>
            <input type="text" required value={formData.slug} onChange={set('slug')} className="field" />
          </div>
          <div>
            <label className="label">Department</label>
            <input type="text" value={formData.department} onChange={set('department')} className="field" />
          </div>
          <div>
            <label className="label">Location</label>
            <input type="text" value={formData.location} onChange={set('location')} className="field" />
          </div>
          <div>
            <label className="label">Employment type</label>
            <select value={formData.employmentType} onChange={set('employmentType')} className="field">
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
          </div>
          <div>
            <label className="label">Experience</label>
            <input type="text" value={formData.experience} onChange={set('experience')} className="field" />
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <label className="label">Job description *</label>
          <textarea required rows={10} value={formData.description} onChange={set('description')} className="field" />
          <p className="hint">Plain text or Markdown. No images or PDFs.</p>
        </div>

        <div className="section">
          <p className="section-title">How to apply</p>
          <div className="stack">
            <div className="grid2">
              <div>
                <label className="label">Apply email *</label>
                <input type="email" required value={formData.applyEmail} onChange={set('applyEmail')} className="field" />
              </div>
              <div>
                <label className="label">Subject line (optional)</label>
                <input type="text" value={formData.applySubject} onChange={set('applySubject')} className="field"
                  placeholder={`Default: Application: ${formData.title || '<job title>'}`} />
              </div>
            </div>
            <div>
              <label className="label">Applicant instructions</label>
              <textarea rows={2} value={formData.applyInstructions} onChange={set('applyInstructions')} className="field" />
            </div>
          </div>
        </div>

        <div className="section">
          <p className="section-title">Visibility</p>
          <div style={{ maxWidth: 260 }}>
            <label className="label">Status</label>
            <select value={formData.status} onChange={set('status')} className="field">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="actions">
          <button type="submit" disabled={loading} className="btn-gold">
            <Save className="w-4 h-4" />
            {loading ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
