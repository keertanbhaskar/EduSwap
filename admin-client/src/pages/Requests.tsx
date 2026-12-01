import { useState, useEffect } from 'react';
import { HiMail, HiSearch, HiRefresh, HiCheckCircle, HiXCircle, HiClock } from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

export default function Requests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => { load(); }, [filterStatus]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/requests', {
        params: { ...(filterStatus ? { status: filterStatus } : {}), limit: 100 },
      });
      setRequests(data.requests || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const filtered = requests.filter(r =>
    r.sender?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.receiver?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.skillWanted?.toLowerCase().includes(search.toLowerCase())
  );

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'accepted') return <HiCheckCircle className="w-4 h-4 text-green-500" />;
    if (status === 'rejected') return <HiXCircle className="w-4 h-4 text-red-500" />;
    return <HiClock className="w-4 h-4 text-amber-500" />;
  };

  const statusColors: Record<string,string> = {
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    pending:  'bg-amber-100 text-amber-700',
  };

  const counts = {
    total: requests.length,
    pending: requests.filter(r=>r.status==='pending').length,
    accepted: requests.filter(r=>r.status==='accepted').length,
    rejected: requests.filter(r=>r.status==='rejected').length,
  };

  return (
    <AdminLayout>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[['Total',counts.total,'text-gray-700'],['Pending',counts.pending,'text-amber-600'],['Accepted',counts.accepted,'text-green-600'],['Rejected',counts.rejected,'text-red-600']].map(([l,v,c]) => (
          <div key={l as string} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className={`text-2xl font-bold ${c}`}>{v}</p>
            <p className="text-sm text-gray-500">{l}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search sender, receiver, skill..."
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="px-4 py-2 border rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
          <HiRefresh className={`w-4 h-4 ${loading?'animate-spin':''}`} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mx-auto" /></div>
        ) : (
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Sender','Receiver','Skill Wanted','Status','Date'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(r => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
                        {r.sender?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-900">{r.sender?.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-xs font-bold">
                        {r.receiver?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-900">{r.receiver?.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full font-medium">{r.skillWanted}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[r.status] || 'bg-gray-100 text-gray-600'}`}>
                      <StatusIcon status={r.status} />
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">No requests found</div>
        )}
      </div>
    </AdminLayout>
  );
}
