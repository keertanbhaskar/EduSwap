import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiUsers,
  HiVideoCamera,
  HiMail,
  HiAcademicCap,
  HiLogout,
} from 'react-icons/hi';
import api from '../api/axios';
import { getAdmin, clearAuth } from '../utils/auth';

interface DashboardStats {
  users: {
    total: number;
    active: number;
    newThisMonth: number;
    inactive: number;
  };
  sessions: {
    total: number;
    ongoing: number;
    completed: number;
    scheduled: number;
  };
  requests: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  };
  certificates: {
    total: number;
    thisMonth: number;
  };
  recentActivity: {
    sessions: any[];
    users: any[];
  };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [useDummyData, setUseDummyData] = useState(true); // Toggle for demo
  const admin = getAdmin();

  // Dummy data for demonstration
  const dummyStats: DashboardStats = {
    users: {
      total: 1247,
      active: 892,
      newThisMonth: 143,
      inactive: 355,
    },
    sessions: {
      total: 3456,
      ongoing: 12,
      completed: 3201,
      scheduled: 243,
    },
    requests: {
      total: 892,
      pending: 47,
      accepted: 723,
      rejected: 122,
    },
    certificates: {
      total: 2103,
      thisMonth: 187,
    },
    recentActivity: {
      sessions: [
        {
          _id: '1',
          title: 'Advanced React Patterns',
          status: 'ongoing',
          instructor: { name: 'Sarah Johnson' },
          student: { name: 'Mike Chen' },
        },
        {
          _id: '2',
          title: 'Node.js Best Practices',
          status: 'completed',
          instructor: { name: 'Alex Kumar' },
          student: { name: 'Emma Wilson' },
        },
        {
          _id: '3',
          title: 'TypeScript Deep Dive',
          status: 'scheduled',
          instructor: { name: 'David Lee' },
          student: { name: 'Lisa Brown' },
        },
      ],
      users: [
        {
          _id: '1',
          name: 'Jessica Martinez',
          email: 'jessica.m@example.com',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          _id: '2',
          name: 'Ryan Taylor',
          email: 'ryan.t@example.com',
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          _id: '3',
          name: 'Olivia Garcia',
          email: 'olivia.g@example.com',
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
  };

  useEffect(() => {
    if (useDummyData) {
      // Use dummy data
      setTimeout(() => {
        setStats(dummyStats);
        setLoading(false);
      }, 500);
    } else {
      // Fetch real data
      fetchStats();
    }
  }, [useDummyData]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/admin/dashboard/stats');
      setStats(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard stats');
      // Fallback to dummy data on error
      setStats(dummyStats);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-sage/30 border-t-sage mx-auto mb-4" />
          <p className="text-sm text-ink/60">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-strong border-b border-white/20 sticky top-0 z-50">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-headline-lg font-display text-ink">
              Admin Dashboard
            </h1>
            <div className="flex items-center gap-4">
              {/* Dummy Data Toggle */}
              <button
                onClick={() => setUseDummyData(!useDummyData)}
                className={`btn-sm ${
                  useDummyData ? 'btn-primary' : 'btn-ghost'
                }`}
                title="Toggle between dummy and real data"
              >
                {useDummyData ? '🎭 Demo Mode' : '📊 Live Data'}
              </button>

              <div className="hidden md:flex items-center gap-3 glass-card-subtle px-4 py-2">
                <div className="w-8 h-8 rounded-full bg-gradient-sage flex items-center justify-center text-white text-sm font-semibold">
                  {admin?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{admin?.name}</p>
                  <p className="text-xs text-ink/50 capitalize">
                    {admin?.role?.replace('_', ' ')}
                  </p>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-ghost btn-sm">
                <HiLogout className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Error Alert */}
        {error && (
          <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato">
            <p className="text-sm text-tomato">{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        {stats && (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Users */}
              <div className="glass-stat">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center">
                    <HiUsers className="w-7 h-7 text-sage" />
                  </div>
                  <span className="text-xs text-sage font-medium">
                    +{stats.users.newThisMonth} this month
                  </span>
                </div>
                <p className="label-micro mb-1">Total Users</p>
                <p className="text-display-sm font-display text-ink">
                  {stats.users.total}
                </p>
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <span className="text-green-600">✓ {stats.users.active} active</span>
                  <span className="text-ink/40">• {stats.users.inactive} inactive</span>
                </div>
              </div>

              {/* Sessions */}
              <div className="glass-stat">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <HiVideoCamera className="w-7 h-7 text-blue-500" />
                  </div>
                  {stats.sessions.ongoing > 0 && (
                    <span className="badge-status-active flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      {stats.sessions.ongoing} live
                    </span>
                  )}
                </div>
                <p className="label-micro mb-1">Total Sessions</p>
                <p className="text-display-sm font-display text-ink">
                  {stats.sessions.total}
                </p>
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <span className="text-blue-600">○ {stats.sessions.scheduled} scheduled</span>
                  <span className="text-sage">✓ {stats.sessions.completed} done</span>
                </div>
              </div>

              {/* Requests */}
              <div className="glass-stat">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-tomato/10 flex items-center justify-center">
                    <HiMail className="w-7 h-7 text-tomato" />
                  </div>
                  {stats.requests.pending > 0 && (
                    <span className="badge-status-pending">
                      {stats.requests.pending} pending
                    </span>
                  )}
                </div>
                <p className="label-micro mb-1">Total Requests</p>
                <p className="text-display-sm font-display text-ink">
                  {stats.requests.total}
                </p>
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <span className="text-sage">✓ {stats.requests.accepted} accepted</span>
                  <span className="text-tomato">✗ {stats.requests.rejected} rejected</span>
                </div>
              </div>

              {/* Certificates */}
              <div className="glass-stat">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <HiAcademicCap className="w-7 h-7 text-amber-500" />
                  </div>
                  <span className="text-xs text-amber-600 font-medium">
                    +{stats.certificates.thisMonth} this month
                  </span>
                </div>
                <p className="label-micro mb-1">Certificates Issued</p>
                <p className="text-display-sm font-display text-ink">
                  {stats.certificates.total}
                </p>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              {/* Recent Sessions */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <HiVideoCamera className="w-5 h-5 text-blue-500" />
                    <h2 className="font-semibold text-headline-md">Recent Sessions</h2>
                  </div>
                </div>
                <div className="space-y-3">
                  {stats.recentActivity.sessions.length === 0 ? (
                    <p className="text-sm text-ink/50 text-center py-6">No sessions yet</p>
                  ) : (
                    stats.recentActivity.sessions.map((session: any) => (
                      <div key={session._id} className="glass-card-subtle p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-sm text-ink">{session.title}</h3>
                          <span
                            className={`badge text-xs ${
                              session.status === 'completed'
                                ? 'badge-status-completed'
                                : session.status === 'ongoing'
                                ? 'badge-status-active'
                                : 'badge-status-pending'
                            }`}
                          >
                            {session.status}
                          </span>
                        </div>
                        <p className="text-xs text-ink/60">
                          {session.instructor?.name} → {session.student?.name}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Users */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <HiUsers className="w-5 h-5 text-sage" />
                    <h2 className="font-semibold text-headline-md">New Users</h2>
                  </div>
                </div>
                <div className="space-y-3">
                  {stats.recentActivity.users.length === 0 ? (
                    <p className="text-sm text-ink/50 text-center py-6">No new users</p>
                  ) : (
                    stats.recentActivity.users.map((user: any) => (
                      <div
                        key={user._id}
                        className="flex items-center gap-3 glass-card-subtle p-4"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-sage flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-ink truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-ink/50 truncate">{user.email}</p>
                        </div>
                        <span className="text-xs text-ink/40 flex-shrink-0">
                          {new Date(user.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6">
              <button
                onClick={() => navigate('/users')}
                className="glass-card p-6 hover:shadow-glass-lg transition-all text-left group"
              >
                <HiUsers className="w-8 h-8 text-sage mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-ink mb-1">Manage Users</h3>
                <p className="text-sm text-ink/60">
                  View and manage all platform users
                </p>
              </button>

              <button
                onClick={() => navigate('/sessions')}
                className="glass-card p-6 hover:shadow-glass-lg transition-all text-left group"
              >
                <HiVideoCamera className="w-8 h-8 text-blue-500 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-ink mb-1">Manage Sessions</h3>
                <p className="text-sm text-ink/60">Oversee all live learning sessions</p>
              </button>

              <button
                onClick={() => navigate('/certificates')}
                className="glass-card p-6 hover:shadow-glass-lg transition-all text-left group"
              >
                <HiAcademicCap className="w-8 h-8 text-amber-500 mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-semibold text-ink mb-1">Issue Certificates</h3>
                <p className="text-sm text-ink/60">Create and manage certificates</p>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
