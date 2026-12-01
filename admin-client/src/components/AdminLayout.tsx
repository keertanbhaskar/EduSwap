import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  HiChartBar, HiUsers, HiVideoCamera, HiMail, HiAcademicCap,
  HiShieldCheck, HiSpeakerphone, HiClipboardList, HiCog,
  HiLogout, HiMenu, HiX, HiBell,
} from 'react-icons/hi';
import { clearAuth, getAdmin } from '../utils/auth';

const NAV = [
  { to: '/dashboard',    icon: HiChartBar,      label: 'Dashboard'   },
  { to: '/users',        icon: HiUsers,          label: 'Users'       },
  { to: '/sessions',     icon: HiVideoCamera,    label: 'Sessions'    },
  { to: '/requests',     icon: HiMail,           label: 'Requests'    },
  { to: '/certificates', icon: HiAcademicCap,    label: 'Certificates'},
  { to: '/moderation',   icon: HiShieldCheck,    label: 'Moderation'  },
  { to: '/announcements',icon: HiSpeakerphone,   label: 'Announce'    },
  { to: '/activity',     icon: HiClipboardList,  label: 'Activity Log'},
  { to: '/settings',     icon: HiCog,            label: 'Settings'    },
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
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">A</div>
          <div>
            <p className="font-bold text-white text-sm">EduSwap Admin</p>
            <p className="text-white/40 text-xs">Control Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-white/15 text-white shadow-sm'
                  : 'text-white/60 hover:bg-white/8 hover:text-white'
              }`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Admin info */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
            {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{admin?.name || 'Admin'}</p>
            <p className="text-xs text-white/40 truncate capitalize">{admin?.role?.replace('_',' ') || 'super admin'}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-white/60 hover:bg-white/10 hover:text-white transition-all">
          <HiLogout className="w-4 h-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex lg:w-56 lg:flex-col bg-gradient-to-b from-slate-900 to-slate-800 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Sidebar — mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 h-full bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 lg:pl-56 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 h-14 flex items-center px-4 lg:px-6 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <HiMenu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-sm font-semibold text-gray-900 capitalize">
              {NAV.find(n => n.to === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>
          <button className="relative p-2 rounded-lg hover:bg-gray-100">
            <HiBell className="w-5 h-5 text-gray-500" />
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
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
