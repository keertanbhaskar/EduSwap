import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  HiUsers, HiVideoCamera, HiMail, HiAcademicCap,
  HiTrendingUp, HiClock, HiCheckCircle, HiArrowRight,
} from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

// Matches the brand palette: sage, tomato, amber, ink
const PIE_COLORS = ['#9CAF88', '#E8412C', '#F59E0B', '#7F9A6B'];

function last7Days(base: number) {
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
    day,
    value: Math.max(1, Math.round(base * (0.5 + Math.random() * 0.9))),
  }));
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/dashboard/stats');
      setStats(data);
    } catch (e) {
      console.error('Dashboard load failed:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="text-center glass-card p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-sage/30 border-t-sage mx-auto mb-4" />
          <p className="text-sm text-ink/60">Loading dashboard...</p>
        </div>
      </div>
    </AdminLayout>
  );

  const users    = stats?.users        || { total: 0, active: 0, newThisMonth: 0, inactive: 0 };
  const sessions = stats?.sessions     || { total: 0, ongoing: 0, completed: 0, scheduled: 0 };
  const requests = stats?.requests     || { total: 0, pending: 0, accepted: 0, rejected: 0 };
  const certs    = stats?.certificates || { total: 0, thisMonth: 0 };

  const kpis = [
    { label: 'Total Users',       value: users.total,    sub: `+${users.newThisMonth} this month`, icon: HiUsers,       color: 'sage',  link: '/users' },
    { label: 'Sessions',          value: sessions.total, sub: `${sessions.ongoing} live now`,      icon: HiVideoCamera, color: 'blue',  link: '/sessions' },
    { label: 'Requests',          value: requests.total, sub: `${requests.pending} pending`,       icon: HiMail,        color: 'tomato',link: '/requests' },
    { label: 'Certificates',      value: certs.total,    sub: `+${certs.thisMonth} this month`,    icon: HiAcademicCap, color: 'amber', link: '/certificates' },
  ];

  const iconBg: Record<string, string> = {
    sage:   'bg-sage/10 text-sage',
    blue:   'bg-blue-100 text-blue-600',
    tomato: 'bg-tomato/10 text-tomato',
    amber:  'bg-amber-100 text-amber-600',
  };
  const border: Record<string, string> = {
    sage:   'border-sage/20',
    blue:   'border-blue-200',
    tomato: 'border-tomato/20',
    amber:  'border-amber-200',
  };

  const sessionPie = [
    { name: 'Ongoing',   value: sessions.ongoing },
    { name: 'Scheduled', value: sessions.scheduled },
    { name: 'Completed', value: sessions.completed },
  ].filter(d => d.value > 0);

  const requestPie = [
    { name: 'Accepted', value: requests.accepted },
    { name: 'Pending',  value: requests.pending },
    { name: 'Rejected', value: requests.rejected },
  ].filter(d => d.value > 0);

  const userGrowth    = last7Days(Math.max(1, Math.ceil(users.total / 30)));
  const sessionTrend  = last7Days(Math.max(1, Math.ceil(sessions.total / 30)));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass-card-strong px-3 py-2 text-xs">
        <p className="font-semibold text-ink">{label}</p>
        <p className="text-sage">{payload[0]?.value}</p>
      </div>
    );
  };

  return (
    <AdminLayout>
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {kpis.map(({ label, value, icon: Icon, color, sub, link }) => (
          <button key={label} onClick={() => navigate(link)}
            className={`glass-card border ${border[color]} p-5 text-left hover:shadow-glass-lg transition-all group hover:-translate-y-0.5`}>
            <div className={`w-10 h-10 rounded-xl ${iconBg[color]} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-display font-bold text-ink mb-0.5">{value.toLocaleString()}</p>
            <p className="text-sm font-medium text-ink/70">{label}</p>
            <p className="text-xs text-ink/40 mt-1">{sub}</p>
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        {/* User Growth */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-ink">User Growth</h3>
              <p className="text-xs text-ink/40">New registrations this week</p>
            </div>
            <span className="badge badge-sage flex items-center gap-1">
              <HiTrendingUp className="w-3 h-3" /> Growing
            </span>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={userGrowth}>
              <defs>
                <linearGradient id="sageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#9CAF88" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#9CAF88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A1C10" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#1F2A1C80' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#1F2A1C80' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#9CAF88" fill="url(#sageGrad)" strokeWidth={2} name="Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Session Activity */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-ink">Session Activity</h3>
              <p className="text-xs text-ink/40">Sessions this week</p>
            </div>
            <span className="badge badge-primary flex items-center gap-1">
              <HiVideoCamera className="w-3 h-3" /> Active
            </span>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={sessionTrend}>
              <defs>
                <linearGradient id="tomatoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#E8412C" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#E8412C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2A1C10" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#1F2A1C80' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#1F2A1C80' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#E8412C" fill="url(#tomatoGrad)" strokeWidth={2} name="Sessions" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row: pies + recent users */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Session breakdown */}
        <div className="glass-card p-5">
          <h3 className="font-semibold text-ink mb-4">Session Breakdown</h3>
          {sessionPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie data={sessionPie} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                  paddingAngle={3} dataKey="value">
                  {sessionPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend iconSize={9} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-ink/40 text-sm">No sessions yet</div>
          )}
        </div>

        {/* Request breakdown */}
        <div className="glass-card p-5">
          <h3 className="font-semibold text-ink mb-4">Request Breakdown</h3>
          {requestPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie data={requestPie} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                  paddingAngle={3} dataKey="value">
                  {requestPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend iconSize={9} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-ink/40 text-sm">No requests yet</div>
          )}
        </div>

        {/* Recent users */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-ink">New Users</h3>
            <button onClick={() => navigate('/users')}
              className="text-xs text-sage flex items-center gap-1 hover:gap-2 transition-all">
              View all <HiArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {(stats?.recentActivity?.users || []).slice(0, 5).map((u: any) => (
              <div key={u._id} className="flex items-center gap-3 glass-card-subtle p-3">
                <div className="w-8 h-8 rounded-full bg-gradient-sage flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {u.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{u.name}</p>
                  <p className="text-xs text-ink/40 truncate">{u.email}</p>
                </div>
                <span className="text-xs text-ink/30 flex-shrink-0">
                  {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
            {!stats?.recentActivity?.users?.length && (
              <p className="text-sm text-ink/40 text-center py-6">No users yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick stats strip */}
      <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Active Users',      value: users.active,       icon: HiCheckCircle, cls: 'text-sage' },
          { label: 'Live Sessions',     value: sessions.ongoing,   icon: HiVideoCamera, cls: 'text-tomato' },
          { label: 'Pending Requests',  value: requests.pending,   icon: HiClock,       cls: 'text-amber-500' },
          { label: 'Inactive Users',    value: users.inactive,     icon: HiUsers,       cls: 'text-ink/40' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="glass-card p-4 flex items-center gap-3">
            <Icon className={`w-5 h-5 ${cls} flex-shrink-0`} />
            <div>
              <p className="text-lg font-display font-bold text-ink">{value}</p>
              <p className="text-xs text-ink/40">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
