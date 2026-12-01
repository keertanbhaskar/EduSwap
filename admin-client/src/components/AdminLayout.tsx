import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  HiChartBar, HiUsers, HiVideoCamera, HiMail, HiAcademicCap,
  HiShieldCheck, HiSpeakerphone, HiClipboardList, HiCog,
  HiLogout, HiMenu, HiX, HiBell,
} from 'react-icons/hi';
import { clearAuth, getAdmin } from '../utils/auth';

const NAV = [
  { to: '/dashboard',     icon: HiChartBar,     label: 'Dashboard'    },
  { to: '/users',         icon: HiUsers,         label: 'Users'        },
  { to: '/sessions',      icon: HiVideoCamera,   label: 'Sessions'     },
  { to: '/requests',      icon: HiMail,          label: 'Requests'     },
  { to: '/certificates',  icon: HiAcademicCap,   label: 'Certificates' },
  { to: '/moderation',    icon: HiShieldCheck,   label: 'Moderation'   },
  { to: '/announcements', icon: HiSpeakerphone,  label: 'Announce'     },
  { to: '/activity',      icon: HiClipboardList, label: 'Activity Log' },
  { to: '/settings',      icon: HiCog,           label: 'Settings'     },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = getAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { clearAuth(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-sage/20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-sage flex items-center justify-center text-white font-bold text-sm shadow-float">
            ES
          </div>
          <div>
            <p className="font-display font-bold text-ink text-sm">EduSwap</p>
            <p className="text-ink/40 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-sage text-white shadow-glass'
                  : 'text-ink/60 hover:bg-sage/10 hover:text-ink'
              }`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Admin info */}
      <div className="p-4 border-t border-sage/15">
        <div className="glass-card-subtle p-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-sage flex items-center justify-center text-white font-bold text-sm">
              {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink truncate">{admin?.name || 'Admin'}</p>
              <p className="text-xs text-ink/40 capitalize">{admin?.role?.replace('_', ' ') || 'super admin'}</p>
            </div>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-ink/50 hover:bg-tomato/10 hover:text-tomato transition-all">
          <HiLogout className="w-4 h-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage/5 via-offwhite to-tomato/5 flex">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex lg:w-56 lg:flex-col glass-card-strong border-r border-white/50 fixed inset-y-0 left-0 z-30 rounded-none">
        <SidebarContent />
      </aside>

      {/* Sidebar — mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 h-full glass-card-strong flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 lg:pl-56 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 glass-card-strong border-b border-white/40 h-14 flex items-center px-4 lg:px-6 gap-4 rounded-none">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-sage/10 transition-colors">
            <HiMenu className="w-5 h-5 text-ink/60" />
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink capitalize">
              {NAV.find(n => n.to === location.pathname)?.label || 'Dashboard'}
            </p>
          </div>
          <button className="relative p-2 rounded-xl hover:bg-sage/10 transition-colors">
            <HiBell className="w-5 h-5 text-ink/50" />
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-ink/60 glass-card-subtle px-3 py-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-sage flex items-center justify-center text-white text-xs font-bold">
              {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            {admin?.name}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
