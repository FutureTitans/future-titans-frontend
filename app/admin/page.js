'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { admin } from '@/lib/api';
import { Users, BookOpen, FileText, TrendingUp, Award, Clock, ChevronRight } from 'lucide-react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

const eyebrow = { fontFamily: "'Space Grotesk',monospace", fontSize: 11, letterSpacing: '.24em', textTransform: 'uppercase', color: '#087A61', margin: 0 };
const label = { fontFamily: "'Space Grotesk',monospace", fontSize: 10.5, letterSpacing: '.12em', textTransform: 'uppercase', color: '#5c6b62' };
const chip = { background: 'linear-gradient(135deg,#063D35,#0A2D20)', boxShadow: '0 8px 20px rgba(4,33,29,.22)' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await admin.getDashboard();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  const kpis = [
    { icon: Users, label: 'Total Students', value: stats?.totalStudents || 0 },
    { icon: FileText, label: 'Paid Students', value: stats?.paidStudents || 0 },
    { icon: BookOpen, label: 'Total Modules', value: stats?.totalModules || 0 },
    { icon: TrendingUp, label: 'Submissions', value: stats?.totalSubmissions || 0 },
  ];

  const secondary = [
    { icon: Clock, title: 'Pending Reviews', value: stats?.pendingReviews || 0, note: 'Submissions awaiting review', gold: true },
    { icon: Award, title: 'Average SSI', value: Math.round(stats?.averageSSI || 0), suffix: '/100', note: 'Solution-Seeking Index' },
    { icon: TrendingUp, title: 'Payment Rate', value: `${stats?.totalStudents ? Math.round((stats.paidStudents / stats.totalStudents) * 100) : 0}%`, note: 'Of registered students', span: true },
  ];

  const actions = [
    { href: '/admin/students', label: 'View Students', desc: 'Manage enrolled students' },
    { href: '/admin/modules', label: 'Manage Modules', desc: 'Create and edit content' },
    { href: '/admin/submissions', label: 'Review Submissions', desc: 'Score and shortlist ideas' },
    { href: '/admin/analytics', label: 'View Analytics', desc: 'Platform insights' },
    { href: '/admin/schools', label: 'School Slugs', desc: 'Manage school codes' },
    { href: '/admin/careers', label: 'Careers', desc: 'Post open positions' },
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      <style dangerouslySetInnerHTML={{ __html: `
        .adx-kpi{background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:22px;padding:22px;box-shadow:0 12px 32px rgba(6,61,53,.05);transition:border-color .3s ease,box-shadow .3s ease,transform .3s ease}
        .adx-kpi:hover{border-color:rgba(212,175,55,.55);box-shadow:0 18px 44px rgba(6,61,53,.09);transform:translateY(-3px)}
        .adx-act{background:#fff;border:1px solid rgba(6,61,53,.1);border-radius:16px;padding:16px;transition:border-color .3s ease,box-shadow .3s ease,transform .3s ease}
        .adx-act:hover{border-color:rgba(212,175,55,.55);box-shadow:0 14px 32px rgba(6,61,53,.07);transform:translateY(-2px)}
        .adx-act:hover .adx-act-t{color:#B8952E}
        .adx-act:hover .adx-chev{color:#D4AF37;transform:translateX(3px)}
      ` }} />

      {/* Header */}
      <div>
        <p style={eyebrow}>Overview</p>
        <h1 style={{ margin: '12px 0 0', fontWeight: 800, letterSpacing: '-.028em', color: '#071F1B', fontSize: 'clamp(26px,3.4vw,38px)' }}>Admin Dashboard</h1>
        <p style={{ margin: '8px 0 0', color: '#5c6b62' }}>Platform overview and quick actions</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((stat, idx) => (
          <div key={idx} className="adx-kpi">
            <div className="p-2.5 rounded-xl inline-flex mb-4" style={chip}>
              <stat.icon className="w-5 h-5" style={{ color: '#E5C872' }} />
            </div>
            <p style={{ fontSize: 'clamp(26px,3vw,34px)', fontWeight: 800, letterSpacing: '-.02em', color: '#063D35', lineHeight: 1 }}>{stat.value}</p>
            <p style={{ ...label, marginTop: 10 }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {secondary.map((s, idx) => (
          <div key={idx} className={`adx-kpi ${s.span ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg inline-flex" style={{ background: s.gold ? 'linear-gradient(135deg,#D4AF37,#F3D98B)' : 'rgba(6,61,53,.07)' }}>
                <s.icon className="w-5 h-5" style={{ color: s.gold ? '#04211D' : '#087A61' }} />
              </div>
              <h3 style={{ ...label, fontSize: 11 }}>{s.title}</h3>
            </div>
            <p style={{ fontSize: 'clamp(30px,4vw,40px)', fontWeight: 800, letterSpacing: '-.02em', color: s.gold ? '#B8952E' : '#063D35', lineHeight: 1 }}>
              {s.value}{s.suffix && <span style={{ fontSize: 18, color: '#93a097', fontWeight: 700 }}>{s.suffix}</span>}
            </p>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: '#5c6b62' }}>{s.note}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ background: '#fff', border: '1px solid rgba(6,61,53,.1)', borderRadius: 22, padding: 'clamp(20px,3vw,28px)', boxShadow: '0 12px 32px rgba(6,61,53,.05)' }}>
        <p style={eyebrow}>Shortcuts</p>
        <h3 style={{ margin: '10px 0 18px', fontWeight: 800, letterSpacing: '-.015em', color: '#063D35', fontSize: 20 }}>Quick Actions</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {actions.map((action) => (
            <Link key={action.href} href={action.href} className="adx-act flex items-center justify-between">
              <div>
                <p className="adx-act-t" style={{ fontWeight: 700, fontSize: 14, color: '#071F1B', transition: 'color .3s ease' }}>{action.label}</p>
                <p style={{ fontSize: 12, color: '#5c6b62', marginTop: 2 }}>{action.desc}</p>
              </div>
              <ChevronRight className="adx-chev w-4 h-4" style={{ color: '#93a097', transition: 'color .3s ease, transform .3s ease' }} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
