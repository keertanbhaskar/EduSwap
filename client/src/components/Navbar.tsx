import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, setActiveRole } from '../store/authSlice';
import api from '../api/axios';
import { Button } from './ui/Button';
import { Avatar } from './ui/Avatar';
import { Badge } from './ui/Badge';

const NAV_LINKS = [
  { to: '/dashboard',    label: 'Dashboard' },
  { to: '/marketplace',  label: 'Marketplace' },
  { to: '/skill-test',   label: 'Teaching Test' },
  { to: '/requests',     label: 'Requests' },
  { to: '/live-sessions',label: 'Sessions' },
  { to: '/chat',         label: 'Chat' },
  { to: '/certificates', label: 'Certificates' },
];

export default function Navbar() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await api.post('/auth/logout').catch(() => {});
    dispatch(logout());
    navigate('/login');
  };

  const handleRoleSwitch = async () => {
    const next = user?.activeRole === 'mentor' ? 'student' : 'mentor';
    try {
      const { data } = await api.put('/users/me/role', { activeRole: next });
      dispatch(setActiveRole(data.user.activeRole));
      navigate('/dashboard');
    } catch {
      navigate('/skill-test'); // becoming a mentor needs a passed test
    }
  };

  const isActive = (to: string) =>
    location.pathname === to
      ? 'text-ink font-semibold bg-ink/8'
      : 'text-ink/60 hover:text-ink hover:bg-ink/5';

  return (
    <header className="sticky top-0 z-40 glass-card-strong border-b border-white/40">
      <div className="container-custom h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display text-xl font-bold tracking-tight flex items-center gap-2">
          <span className="w-8 h-8 bg-gradient-to-br from-sage to-tomato rounded-lg flex items-center justify-center text-white text-sm font-bold">
            ES
          </span>
          <span className="hidden sm:inline">
            Edu<span className="text-tomato">Swap</span>
          </span>
        </Link>

        {user ? (
          <>
            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`px-3 py-2 text-sm font-medium rounded-pill transition-all ${isActive(to)}`}
                >
                  {label}
                </Link>
              ))}
              {user.activeRole === 'mentor' && (
                <Link to="/course-diary"
                  className={`px-3 py-2 text-sm font-medium rounded-pill transition-all ${isActive('/course-diary')}`}>
                  Diary
                </Link>
              )}
              <Badge variant="sage" size="sm"
                className="ml-2 cursor-pointer"
                onClick={handleRoleSwitch}>
                {user.activeRole === 'mentor' ? '👨‍🏫 Mentor' : '🎓 Student'}
              </Badge>
              <div className="ml-2 flex items-center gap-2">
                <Link to="/profile">
                  <Avatar src={user.avatar} name={user.name} size="md"
                    verified={user.isVerified}
                    className="cursor-pointer hover:ring-4 hover:ring-sage/20 transition-all" />
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
              </div>
            </nav>

            {/* Mobile hamburger */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-ink/5 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </>
        ) : (
          <nav className="flex items-center gap-2">
            <Link to="/marketplace" className="hidden sm:block px-3 py-2 text-sm font-medium text-ink/70 hover:text-ink transition-colors">
              Browse
            </Link>
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild variant="primary" size="sm">
              <Link to="/register">Get started</Link>
            </Button>
          </nav>
        )}
      </div>

      {/* Mobile menu dropdown */}
      {user && menuOpen && (
        <div className="lg:hidden border-t border-white/20 bg-white/95 backdrop-blur-sm">
          <div className="container-custom py-4 space-y-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(to)}`}
              >
                {label}
              </Link>
            ))}
            {user.activeRole === 'mentor' && (
              <Link to="/course-diary" onClick={() => setMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive('/course-diary')}`}>
                Course Diary
              </Link>
            )}
            <div className="pt-3 mt-3 border-t border-ink/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={user.avatar} name={user.name} size="md" verified={user.isVerified} />
                <div>
                  <p className="text-sm font-semibold text-ink">{user.name}</p>
                  <p className="text-xs text-ink/50">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleRoleSwitch}
                  className="text-xs px-3 py-1.5 bg-sage/10 text-sage rounded-full font-medium">
                  Switch role
                </button>
                <button onClick={handleLogout}
                  className="text-xs px-3 py-1.5 bg-tomato/10 text-tomato rounded-full font-medium">
                  Log out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
