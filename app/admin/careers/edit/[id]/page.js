'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const field =
  'w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent transition-all bg-gray-50/50';
const labelCls = 'block text-sm font-medium text-gray-700';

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
    return <div className="text-center py-10 text-gray-500">{error || 'Loading…'}</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/admin/careers" className="p-2 hover:bg-gray-100 rounded-full transition">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit position</h1>
          <p className="text-gray-500 text-sm mt-1">Update this job opening.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className={labelCls}>Job title *</label>
            <input type="text" required value={formData.title} onChange={set('title')} className={field} />
          </div>
          <div className="space-y-2">
            <label className={labelCls}>URL slug *</label>
            <input type="text" required value={formData.slug} onChange={set('slug')} className={field} />
          </div>
          <div className="space-y-2">
            <label className={labelCls}>Department</label>
            <input type="text" value={formData.department} onChange={set('department')} className={field} />
          </div>
          <div className="space-y-2">
            <label className={labelCls}>Location</label>
            <input type="text" value={formData.location} onChange={set('location')} className={field} />
          </div>
          <div className="space-y-2">
            <label className={labelCls}>Employment type</label>
            <select value={formData.employmentType} onChange={set('employmentType')} className={field}>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className={labelCls}>Experience</label>
            <input type="text" value={formData.experience} onChange={set('experience')} className={field} />
          </div>
        </div>

        <div className="space-y-2">
          <label className={labelCls}>Job description *</label>
          <textarea required rows={10} value={formData.description} onChange={set('description')} className={field} />
          <p className="text-xs text-gray-400">Plain text or Markdown. No images or PDFs.</p>
        </div>

        <div className="border-t border-gray-100 pt-6 space-y-6">
          <h2 className="text-sm font-semibold text-gray-900">How to apply</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={labelCls}>Apply email *</label>
              <input type="email" required value={formData.applyEmail} onChange={set('applyEmail')} className={field} />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Subject line (optional)</label>
              <input type="text" value={formData.applySubject} onChange={set('applySubject')} className={field}
                placeholder={`Default: Application: ${formData.title || '<job title>'}`} />
            </div>
          </div>
          <div className="space-y-2">
            <label className={labelCls}>Applicant instructions</label>
            <textarea rows={2} value={formData.applyInstructions} onChange={set('applyInstructions')} className={field} />
          </div>
        </div>

        <div className="space-y-2">
          <label className={labelCls}>Status</label>
          <select value={formData.status} onChange={set('status')} className={field}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="pt-6 border-t border-gray-100 flex justify-end">
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 bg-[#D4AF37] hover:bg-[#B8952E] text-white px-6 py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50">
            <Save className="w-4 h-4" />
            {loading ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
