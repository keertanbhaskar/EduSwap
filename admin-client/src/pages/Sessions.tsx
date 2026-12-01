import { useState, useEffect } from 'react';
import { HiVideoCamera, HiSearch, HiClock, HiCheckCircle, HiXCircle, HiRefresh, HiBan } from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

export default function Sessions() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => { load(); }, [filterStatus]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/sessions', {
        params: { ...(filterStatus ? { status: filterStatus } : {}), limit: 50 },
      });
      setSessions(data.sessions || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const cancelSession = async (id: string) => {
    if (!confirm('Cancel this session?')) return;
    setActing(id);
    try {
      await api.post(`/api/admin/sessions/${id}/cancel`, { reason: 'Cancelled by admin' });
      await load();
    } catch (e: any) { alert(e.response?.data?.message || 'Failed'); }
    finally { setActing(null); }
  };

  const filtered = sessions.filter(s =>
    s.title?.toLowerCase().includes(search.toLowerCase()) ||
    s.instructor?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.student?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
      ongoing:   'bg-green-100 text-green-700',
      scheduled: 'bg-blue-100 text-blue-700',
      completed: 'bg-gray-100 text-gray-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${map[status] || 'bg-gray-100 text-gray-600'}`}>
        {status === 'ongoing'   && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
        {status === 'completed' && <HiCheckCircle className="w-3 h-3" />}
        {status === 'cancelled' && <HiXCircle className="w-3 h-3" />}
        {status === 'scheduled' && <HiClock className="w-3 h-3" />}
        {status}
      </span>
    );
  };

  const counts = { total: sessions.length, ongoing: sessions.filter(s=>s.status==='ongoing').length, scheduled: sessions.filter(s=>s.status==='scheduled').length, completed: sessions.filter(s=>s.status==='completed').length };

  return (
    <AdminLayout>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[['Total', counts.total, 'text-gray-700'],['Live Now', counts.ongoing,'text-green-600'],['Scheduled',counts.scheduled,'text-blue-600'],['Completed',counts.completed,'text-gray-500']].map(([label, val, cls]) => (
          <div key={label as string} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className={`text-2xl font-bold ${cls}`}>{val}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title, instructor, student..."
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="px-4 py-2 border rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="ongoing">Ongoing</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
          <HiRefresh className={`w-4 h-4 ${loading?'animate-spin':''}`} /> Refresh
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent mx-auto" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Session','Instructor','Student','Status','Scheduled','Action'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(s => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                        <HiVideoCamera className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-900 max-w-[180px] truncate">{s.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{s.instructor?.name || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{s.student?.name || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {s.scheduledStartTime ? new Date(s.scheduledStartTime).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {(s.status === 'scheduled' || s.status === 'ongoing') && (
                      <button onClick={() => cancelSession(s._id)} disabled={acting===s._id}
                        className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-lg text-xs hover:bg-red-100 disabled:opacity-50">
                        <HiBan className="w-3.5 h-3.5" />
                        {acting===s._id?'...':'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No sessions found</div>}
        </div>
      )}
    </AdminLayout>
  );
}
