import { useState, useEffect } from 'react';
import { HiAcademicCap, HiSearch, HiRefresh, HiShieldCheck, HiShieldExclamation } from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

export default function Certificates() {
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/certificates', { params: { limit: 100 } });
      setCerts(data.certificates || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const revoke = async (id: string) => {
    if (!confirm('Revoke this certificate? This cannot be undone.')) return;
    setActing(id);
    try {
      await api.post(`/api/admin/certificates/${id}/revoke`, { reason: 'Revoked by admin' });
      await load();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Failed to revoke');
    } finally {
      setActing(null);
    }
  };

  const filtered = certs.filter(c =>
    c.recipient?.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.skill?.toLowerCase().includes(search.toLowerCase()) ||
    c.verificationCode?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {[
          ['Total Issued', certs.length, 'text-blue-700'],
          ['Active', certs.filter(c=>!c.isRevoked).length, 'text-green-700'],
          ['Revoked', certs.filter(c=>c.isRevoked).length, 'text-red-600'],
        ].map(([l,v,c]) => (
          <div key={l as string} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className={`text-2xl font-bold ${c}`}>{v}</p>
            <p className="text-sm text-gray-500">{l}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 flex gap-3">
        <div className="relative flex-1">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search recipient, skill, verification code..."
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
          <HiRefresh className={`w-4 h-4 ${loading?'animate-spin':''}`} />
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mx-auto" /></div>
        ) : (
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Recipient','Skill','Verification Code','Issued','Status','Action'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(c => (
                <tr key={c._id} className={`hover:bg-gray-50 ${c.isRevoked ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                        <HiAcademicCap className="w-4 h-4 text-amber-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{c.recipient?.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full">{c.skill}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{c.verificationCode}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(c.issuedAt || c.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                  </td>
                  <td className="px-4 py-3">
                    {c.isRevoked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-semibold">
                        <HiShieldExclamation className="w-3 h-3" /> Revoked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                        <HiShieldCheck className="w-3 h-3" /> Valid
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {!c.isRevoked && (
                      <button onClick={() => revoke(c._id)} disabled={acting===c._id}
                        className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs hover:bg-red-100 disabled:opacity-50">
                        {acting===c._id ? '...' : 'Revoke'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">No certificates found</div>
        )}
      </div>
    </AdminLayout>
  );
}
