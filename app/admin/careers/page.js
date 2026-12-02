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

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');
#yp-adm{font-family:Manrope,system-ui,sans-serif;color:#071F1B}
#yp-adm .eyebrow{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#087A61;margin:0}
#yp-adm h1{margin:8px 0 0;font-weight:800;letter-spacing:-.03em;color:#071F1B;font-size:clamp(26px,3vw,36px);line-height:1.05}
#yp-adm .sub{margin:8px 0 0;color:#556158;font-size:15px}
#yp-adm .panel{background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:22px;overflow:hidden}
#yp-adm .btn-gold{display:inline-flex;align-items:center;gap:9px;background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;border:0;border-radius:100px;padding:12px 22px;font-weight:800;letter-spacing:-.01em;font-size:14px;cursor:pointer;transition:transform .3s ease,box-shadow .3s ease;box-shadow:0 8px 20px rgba(4,33,29,.16);text-decoration:none}
#yp-adm .btn-gold:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(4,33,29,.24)}
#yp-adm table{width:100%;border-collapse:collapse;font-size:14px}
#yp-adm thead th{font-family:'Space Grotesk',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#8A6D24;text-align:left;padding:14px 18px;border-bottom:1px solid rgba(6,61,53,.1)}
#yp-adm thead th:last-child{text-align:right}
#yp-adm tbody td{padding:16px 18px;border-bottom:1px solid rgba(6,61,53,.06);vertical-align:middle}
#yp-adm tbody tr:last-child td{border-bottom:0}
#yp-adm tbody tr{transition:background .2s ease}
#yp-adm tbody tr:hover{background:#F7FBF8}
#yp-adm .title{font-weight:800;color:#063D35;letter-spacing:-.01em}
#yp-adm .slug{font-family:'Space Grotesk',monospace;font-size:11px;color:#9aa49e;letter-spacing:.04em;margin-top:2px}
#yp-adm .muted{color:#556158}
#yp-adm .tag{display:inline-flex;align-items:center;border-radius:100px;padding:4px 12px;font-family:'Space Grotesk',monospace;font-size:10px;letter-spacing:.12em;text-transform:uppercase;font-weight:600}
#yp-adm .tag.pub{background:rgba(8,122,97,.12);color:#087A61}
#yp-adm .tag.draft{background:rgba(6,61,53,.08);color:#556158}
#yp-adm .actions{display:flex;align-items:center;justify-content:flex-end;gap:8px}
#yp-adm .icon-btn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:10px;border:1px solid rgba(6,61,53,.12);background:#fff;color:#2A3A34;cursor:pointer;transition:border-color .2s ease,color .2s ease,background .2s ease}
#yp-adm .icon-btn:hover{border-color:#087A61;color:#087A61}
#yp-adm .icon-btn.danger:hover{border-color:#C0392B;color:#C0392B;background:#FDF3F2}
#yp-adm .empty{padding:clamp(40px,6vw,72px);text-align:center;color:#556158}
#yp-adm .empty h2{font-weight:800;color:#063D35;margin:0 0 8px;letter-spacing:-.02em}
#yp-adm .loading{padding:48px;text-align:center;color:#556158;font-family:'Space Grotesk',monospace;letter-spacing:.14em;text-transform:uppercase;font-size:12px}
`;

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

  return (
    <div id="yp-adm">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 26 }}>
        <div>
          <p className="eyebrow">Careers</p>
          <h1>Open positions</h1>
          <p className="sub">Post and manage text-only roles for the public careers page.</p>
        </div>
        <Link href="/admin/careers/create" className="btn-gold">
          <Plus className="w-4 h-4" /> New position
        </Link>
      </div>

      <div className="panel">
        {loading ? (
          <div className="loading">Loading positions…</div>
        ) : careers.length === 0 ? (
          <div className="empty">
            <h2>No positions yet</h2>
            <p>Click “New position” to post your first role.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Position</th>
                <th>Department</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {careers.map((job) => (
                <tr key={job._id}>
                  <td>
                    <div className="title">{job.title}</div>
                    <div className="slug">/{job.slug}</div>
                  </td>
                  <td className="muted">{job.department || '—'}</td>
                  <td className="muted">{TYPE_LABEL[job.employmentType] || job.employmentType}</td>
                  <td>
                    <span className={`tag ${job.status === 'published' ? 'pub' : 'draft'}`}>{job.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <Link href={`/admin/careers/edit/${job._id}`} className="icon-btn" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(job._id)} className="icon-btn danger" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
