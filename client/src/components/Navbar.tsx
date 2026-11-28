import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, setActiveRole } from '../store/authSlice';
import api from '../api/axios';
import { Button } from './ui/Button';
import { Avatar } from './ui/Avatar';
import { Badge } from './ui/Badge';

export default function Navbar() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout');
    dispatch(logout());
    navigate('/login');
  };

  const handleRoleSwitch = async () => {
    const next = user?.activeRole === 'mentor' ? 'student' : 'mentor';
    const { data } = await api.put('/users/me/role', { activeRole: next });
    dispatch(setActiveRole(data.user.activeRole));
    navigate('/dashboard');
  };

  return (
    <header className="sticky top-0 z-40 glass-card-strong border-b border-white/40">
      <div className="container-custom h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display text-xl font-bold tracking-tight group flex items-center gap-2">
          <span className="w-8 h-8 bg-gradient-to-br from-sage to-tomato rounded-lg flex items-center justify-center text-white text-sm">
            ES
          </span>
          <span>
            Edu<span className="text-gradient-tomato">Swap</span>
          </span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-1">
            {/* Home Icon */}
            <Link
              to="/"
              className="px-3 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
              title="Home"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </Link>
            
            {/* Navigation Links */}
            <Link
              to="/dashboard"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Dashboard
            </Link>
            <Link
              to="/marketplace"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Marketplace
            </Link>
            <Link
              to="/requests"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Requests
            </Link>
            <Link
              to="/live-sessions"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Sessions
            </Link>
            <Link
              to="/chat"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Chat
            </Link>
            <Link
              to="/certificates"
              className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
            >
              Certificates
            </Link>
            
            {/* Course Diary - Only for mentors */}
            {user.activeRole === 'mentor' && (
              <Link
                to="/course-diary"
                className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink hover:bg-ink/5 rounded-pill transition-all"
              >
                Course Diary
              </Link>
            )}

            {/* Role Badge */}
            <Badge
              variant="sage"
              size="sm"
              className="ml-2 cursor-pointer hover:bg-sage-600 transition-colors"
              onClick={handleRoleSwitch}
            >
              {user.activeRole === 'mentor' ? '👨‍🏫 Mentor' : '🎓 Student'}
            </Badge>

            {/* Profile Menu */}
            <div className="ml-2 flex items-center gap-3">
              <Link to="/profile">
                <Avatar
                  src={user.profilePicture}
                  name={user.name}
                  size="md"
                  verified={user.isVerified}
                  className="cursor-pointer hover:ring-4 hover:ring-sage/20 transition-all"
                />
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          </nav>
        ) : (
          <nav className="flex items-center gap-3">
            {/* Home Icon for logged out users */}
            <Link 
              to="/" 
              className="px-3 py-2 text-sm font-medium text-ink/70 hover:text-ink transition-colors"
              title="Home"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </Link>
            <Link to="/marketplace" className="px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink transition-colors">
              Browse mentors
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
    </header>
  );
}
