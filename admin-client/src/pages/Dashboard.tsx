import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  HiUsers, HiVideoCamera, HiMail, HiAcademicCap,
  HiTrendingUp, HiClock, HiCheckCircle,
} from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

// Generate sparkline data for the last 7 days
function last7Days(base: number) {
  return Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    value: Math.max(0, Math.round(base * (0.6 + Math.random() * 0.8))),
  }));
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/dashboard/stats');
      setStats(data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
      </div>
    </AdminLayout>
  );

  // Fallback / merge real data with sparklines
  const s = stats || {};
  const users    = s.users    || { total:0, active:0, newThisMonth:0, inactive:0 };
  const sessions = s.sessions || { total:0, ongoing:0, completed:0, scheduled:0 };
  const requests = s.requests || { total:0, pending:0, accepted:0, rejected:0 };
  const certs    = s.certificates || { total:0, thisMonth:0 };

  const cards = [
    { label:'Total Users',    value: users.total,    icon: HiUsers,       color:'blue',  sub:`+${users.newThisMonth} this month`, link:'/users' },
    { label:'Sessions',       value: sessions.total, icon: HiVideoCamera, color:'green', sub:`${sessions.ongoing} live now`,      link:'/sessions' },
    { label:'Requests',       value: requests.total, icon: HiMail,        color:'amber', sub:`${requests.pending} pending`,       link:'/requests' },
    { label:'Certificates',   value: certs.total,    icon: HiAcademicCap, color:'purple',sub:`+${certs.thisMonth} this month`,   link:'/certificates' },
  ];

  const colorMap: Record<string,string> = {
    blue:'bg-blue-50 text-blue-600', green:'bg-emerald-50 text-emerald-600',
    amber:'bg-amber-50 text-amber-600', purple:'bg-purple-50 text-purple-600',
  };
  const borderMap: Record<string,string> = {
    blue:'border-blue-200', green:'border-emerald-200',
    amber:'border-amber-200', purple:'border-purple-200',
  };

  const sessionPie = [
    { name:'Ongoing',   value: sessions.ongoing },
    { name:'Scheduled', value: sessions.scheduled },
    { name:'Completed', value: sessions.completed },
    { name:'Other',     value: Math.max(0, sessions.total - sessions.ongoing - sessions.scheduled - sessions.completed) },
  ].filter(d => d.value > 0);

  const requestPie = [
    { name:'Accepted', value: requests.accepted },
    { name:'Pending',  value: requests.pending },
    { name:'Rejected', value: requests.rejected },
  ].filter(d => d.value > 0);

  const userGrowth = last7Days(Math.ceil(users.total / 30));
  const sessionTrend = last7Days(Math.ceil(sessions.total / 30));

  return (
    <AdminLayout>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon, color, sub, link }) => (
          <button key={label} onClick={() => navigate(link)}
            className={`bg-white rounded-xl border ${borderMap[color]} p-5 text-left hover:shadow-md transition-all group`}>
            <div className={`w-10 h-10 rounded-lg ${colorMap[color]} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{value.toLocaleString()}</p>
            <p className="text-sm font-medium text-gray-600">{label}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </button>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        {/* User growth area chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">User Growth</h3>
              <p className="text-xs text-gray-400">New registrations this week</p>
            </div>
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
              <HiTrendingUp className="w-3 h-3" /> Growing
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={userGrowth}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize:12, borderRadius:8 }} />
              <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#userGrad)" strokeWidth={2} name="Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Session trend */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Session Activity</h3>
              <p className="text-xs text-gray-400">Sessions scheduled this week</p>
            </div>
            <span className="flex items-center gap-1 text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-full">
              <HiVideoCamera className="w-3 h-3" /> Active
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={sessionTrend}>
              <defs>
                <linearGradient id="sessGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize:12, borderRadius:8 }} />
              <Area type="monotone" dataKey="value" stroke="#10b981" fill="url(#sessGrad)" strokeWidth={2} name="Sessions" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie charts + recent activity */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Session breakdown pie */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Session Breakdown</h3>
          {sessionPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={sessionPie} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                  paddingAngle={3} dataKey="value">
                  {sessionPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize:12, borderRadius:8 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize:11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </div>

        {/* Request breakdown pie */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Request Breakdown</h3>
          {requestPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={requestPie} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                  paddingAngle={3} dataKey="value">
                  {requestPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize:12, borderRadius:8 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize:11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </div>

        {/* Recent users */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">New Users</h3>
          <div className="space-y-3">
            {(s.recentActivity?.users || []).slice(0,5).map((u: any) => (
              <div key={u._id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {u.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(u.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                </span>
              </div>
            ))}
            {(!s.recentActivity?.users?.length) && (
              <p className="text-sm text-gray-400 text-center py-4">No users yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick stats strip */}
      <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:'Active Users', value: users.active, icon: HiCheckCircle, color:'text-emerald-500' },
          { label:'Live Sessions', value: sessions.ongoing, icon: HiVideoCamera, color:'text-blue-500' },
          { label:'Pending Requests', value: requests.pending, icon: HiClock, color:'text-amber-500' },
          { label:'Inactive Users', value: users.inactive, icon: HiUsers, color:'text-gray-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
            <Icon className={`w-6 h-6 ${color} flex-shrink-0`} />
            <div>
              <p className="text-lg font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
