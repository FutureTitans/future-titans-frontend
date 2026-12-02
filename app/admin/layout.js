'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { LayoutDashboard, Users, BookOpen, FileText, BarChart3, School, Building2, Settings, Rocket, Menu, X, Home, Newspaper, Lightbulb, Contact, Send, Briefcase } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/modules', label: 'Modules', icon: BookOpen },
  { href: '/admin/submissions', label: 'Submissions', icon: FileText },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/grant-simulation', label: 'Grant Sim', icon: Rocket, highlight: true },
  { href: '/admin/schools', label: 'Schools', icon: School },
  { href: '/admin/associations', label: 'Associations', icon: Building2 },
  { href: '/admin/blogs', label: 'Blogs', icon: Newspaper },
  { href: '/admin/careers', label: 'Careers', icon: Briefcase },
  { href: '/admin/leads', label: 'Lead Management', icon: Contact },
  { href: '/admin/mail-sender', label: 'Mail Sender', icon: Send },
  { href: '/admin/innovation-club', label: 'Innovation Club', icon: Lightbulb },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const SHELL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;700&display=swap');
#admin-shell{font-family:Manrope,system-ui,sans-serif;color:#071F1B;background:#FAF8F3}
#admin-shell button,#admin-shell input,#admin-shell select,#admin-shell textarea{font-family:inherit}
#admin-shell .side{position:relative;background:linear-gradient(180deg,#063D35,#04211D);overflow:hidden}
#admin-shell .side .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(243,217,139,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(243,217,139,.05) 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(85% 55% at 50% 12%,#000,transparent 82%);mask-image:radial-gradient(85% 55% at 50% 12%,#000,transparent 82%);pointer-events:none}
#admin-shell .side-inner{position:relative;display:flex;flex-direction:column;height:100%}
#admin-shell .brand-tag{font-family:'Space Grotesk',monospace;font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:rgba(243,217,139,.72)}
#admin-shell .nav-label{font-family:'Space Grotesk',monospace;font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:rgba(243,217,139,.5)}
#admin-shell .nav-item{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;font-size:13.5px;font-weight:600;color:rgba(236,253,245,.78);transition:background .25s ease,color .25s ease,transform .25s ease}
#admin-shell .nav-item:hover{background:rgba(255,255,255,.06);color:#fff}
#admin-shell .nav-item.active{background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;box-shadow:0 10px 24px rgba(4,33,29,.34)}
#admin-shell .nav-item.hl{color:#F3D98B}
#admin-shell .nav-item.hl:hover{color:#fff}
#admin-shell .side-foot a{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;font-size:13px;font-weight:600;color:rgba(236,253,245,.58);transition:background .25s ease,color .25s ease}
#admin-shell .side-foot a:hover{color:#fff;background:rgba(255,255,255,.06)}
#admin-shell .topbar{background:linear-gradient(90deg,#063D35,#04211D)}
#admin-shell .scroll::-webkit-scrollbar{width:7px}
#admin-shell .scroll::-webkit-scrollbar-thumb{background:rgba(243,217,139,.18);border-radius:10px}

/* ===== Content design layer — propagates the landing look to every admin page ===== */
/* Brand-tint the neutral grays the pages use */
#admin-shell .text-gray-900{color:#071F1B !important}
#admin-shell .text-gray-800{color:#152a20 !important}
#admin-shell .text-gray-700{color:#2A3A34 !important}
#admin-shell .text-gray-600{color:#3f4e47 !important}
#admin-shell .text-gray-500{color:#5c6b62 !important}
#admin-shell .text-gray-400{color:#93a097 !important}
/* White cards on cream get a soft green-tinted edge + landing shadow */
#admin-shell .bg-white.rounded-3xl,
#admin-shell .bg-white.rounded-2xl,
#admin-shell .bg-white.rounded-xl{border:1px solid rgba(6,61,53,.1);box-shadow:0 12px 32px rgba(6,61,53,.05)}
/* Table headers → quiet brand band + Space Grotesk labels */
#admin-shell table thead,#admin-shell thead.bg-gray-50,#admin-shell .bg-gray-50.text-gray-500{background:rgba(6,61,53,.04)}
#admin-shell th{color:#5c6b62 !important;font-family:'Space Grotesk',monospace;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase}
/* Gold focus ring on any field */
#admin-shell input:focus,#admin-shell select:focus,#admin-shell textarea:focus{outline:none;box-shadow:0 0 0 2px rgba(212,175,55,.5);border-color:transparent}
/* Gold accents the pages already use read as the landing gold */
#admin-shell .text-\\[\\#D4AF37\\],#admin-shell .text-\\[\\#B8952E\\]{color:#B8952E !important}
/* Upgrade the glass-era shared components used across pages to landing surfaces */
#admin-shell .card{background:#fff !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border:1px solid rgba(6,61,53,.1) !important;border-radius:22px !important;box-shadow:0 12px 32px rgba(6,61,53,.05) !important}
#admin-shell .card::before{display:none !important}
#admin-shell .card:hover{box-shadow:0 18px 44px rgba(6,61,53,.09) !important;transform:translateY(-3px) !important;border-color:rgba(212,175,55,.5) !important}
#admin-shell .glass-strong{background:rgba(255,255,255,.92) !important;border:1px solid rgba(6,61,53,.08) !important}
#admin-shell .glass-subtle{background:#fff !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border:1px solid rgba(6,61,53,.08) !important}
/* Headings → landing weight + brand ink (gradient-text becomes solid green ink) */
#admin-shell h1{font-weight:800 !important;letter-spacing:-.025em !important}
#admin-shell h2{font-weight:800 !important;letter-spacing:-.015em !important}
#admin-shell .gradient-text{background:none !important;-webkit-text-fill-color:#071F1B !important;color:#071F1B !important}
`;

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = getUser();
      if (!user || user.role !== 'admin') { router.push('/login'); return; }
      setIsAuthorized(true);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  if (loading || !isAuthorized) {
    return <div className="flex items-center justify-center min-h-screen bg-[#FAF8F3]"><div className="animate-pulse text-[#556158]" style={{ fontFamily: 'Manrope, sans-serif' }}>Loading…</div></div>;
  }

  const isActive = (href) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const SideContent = (
    <div className="side-inner">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5" style={{ borderBottom: '1px solid rgba(243,217,139,.12)' }}>
        <img src="/images/yp-landing/yp-logo-gold.png" alt="Youngpreneurs" style={{ height: 26, width: 'auto', objectFit: 'contain', objectPosition: 'left center', display: 'block' }} />
        <div className="brand-tag" style={{ marginTop: 10 }}>Admin Console</div>
      </div>

      {/* Nav */}
      <nav className="scroll flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="nav-label px-3 pb-2">Menu</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-item${active ? ' active' : ''}${item.highlight && !active ? ' hl' : ''}`}>
              <Icon className="w-4 h-4" style={{ flex: 'none', color: active ? '#04211D' : item.highlight ? '#F3D98B' : 'rgba(236,253,245,.6)' }} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="side-foot px-3 py-4" style={{ borderTop: '1px solid rgba(243,217,139,.12)' }}>
        <Link href="/">
          <Home className="w-4 h-4" style={{ flex: 'none' }} />
          Back to site
        </Link>
      </div>
    </div>
  );

  return (
    <div id="admin-shell" className="min-h-[calc(100dvh-4rem)]">
      <style dangerouslySetInnerHTML={{ __html: SHELL_CSS }} />
      <div className="flex">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-[#04211D]/50 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`side fixed lg:sticky top-16 left-0 h-[calc(100dvh-4rem)] w-64 z-50 lg:z-auto transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="grid" />
          {/* Mobile close */}
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden absolute top-5 right-4 z-10 p-1.5 rounded-lg" style={{ color: 'rgba(236,253,245,.7)' }}>
            <X className="w-5 h-5" />
          </button>
          {SideContent}
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {/* Mobile top bar */}
          <div className="topbar lg:hidden sticky top-16 z-30 px-4 py-3 flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg" style={{ color: '#ECFDF5' }}>
              <Menu className="w-5 h-5" />
            </button>
            <span className="brand-tag">Admin Console</span>
          </div>
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
