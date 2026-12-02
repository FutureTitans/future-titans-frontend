'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006/api';

const TYPE_LABEL = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract',
};

export default function AdminCareersPage() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCareers = async () => {
    try {
      const { data } = await axios.get(`${API}/careers`, { withCredentials: true });
      setCareers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Error fetching careers:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this position? This cannot be undone.')) return;
    try {
      await axios.delete(`${API}/careers/${id}`, { withCredentials: true });
      fetchCareers();
    } catch (e) {
      console.error('Error deleting position:', e);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-gray-500">Loading positions…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Careers</h1>
          <p className="text-gray-500 text-sm mt-1">Post and manage open positions for the public careers page.</p>
        </div>
        <Link
          href="/admin/careers/create"
          className="flex items-center gap-2 bg-[#D4AF37] hover:bg-[#B8952E] text-white px-4 py-2.5 rounded-xl text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" /> New position
        </Link>
      </div>

      {careers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-500">
          No positions yet. Click “New position” to post your first one.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Position</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {careers.map((job) => (
                <tr key={job._id} className="hover:bg-gray-50/60">
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-900">{job.title}</div>
                    <div className="text-gray-400 text-xs">/{job.slug}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{job.department || '—'}</td>
                  <td className="px-5 py-3 text-gray-600">{TYPE_LABEL[job.employmentType] || job.employmentType}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        job.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/careers/edit/${job._id}`}
                        className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(job._id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
