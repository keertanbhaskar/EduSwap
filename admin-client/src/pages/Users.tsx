import { useState, useEffect } from 'react';
import {
  HiUsers, HiSearch, HiCheckCircle, HiXCircle,
  HiMail, HiCalendar, HiBan, HiRefresh,
} from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';
} from 'react-icons/hi';

const API = 'http://localhost:5000/api/admin';

interface User {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  skillsOffered?: { name: string }[];
  isActive: boolean;
  isBanned: boolean;
  createdAt: string;
  totalSessionsCompleted?: number;
  reputationScore?: number;
  roles: string[];
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'banned'>('all');
  const [acting, setActing] = useState<string | null>(null);
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/users`, { headers });
      setUsers(data.users || []);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleBan = async (user: User) => {
    setActing(user._id);
    try {
      const action = user.isBanned ? 'unban' : 'ban';
      await axios.put(
        `${API}/users/${user._id}/status`,
        { action },
        { headers }
      );
      await load();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Action failed');
    } finally {
      setActing(null);
    }
  };

  const filtered = users
    .filter((u) => {
      if (filter === 'active') return !u.isBanned && u.isActive;
      if (filter === 'banned') return u.isBanned;
      return true;
    })
    .filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <AdminLayout>
    <div className="p-0">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <HiUsers className="w-7 h-7 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm">
          <HiRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex gap-4">
        <div className="relative flex-1">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-4 py-2 border rounded-lg text-sm"
        >
          <option value="all">All Users ({users.length})</option>
          <option value="active">Active ({users.filter(u => !u.isBanned).length})</option>
          <option value="banned">Banned ({users.filter(u => u.isBanned).length})</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent mx-auto" />
          <p className="text-gray-500 mt-3 text-sm">Loading users...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No users found</div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['User', 'Email', 'Roles', 'Sessions', 'Rating', 'Joined', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((u) => (
                <tr key={u._id} className={u.isBanned ? 'bg-red-50' : ''}>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.name}</p>
                        {u.skillsOffered && u.skillsOffered.length > 0 && (
                          <p className="text-xs text-gray-400">{u.skillsOffered.slice(0,2).map(s=>s.name).join(', ')}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <HiMail className="w-4 h-4 text-gray-400" />
                      {u.email}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {u.roles?.map(r => (
                        <span key={r} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">{r}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{u.totalSessionsCompleted ?? 0}</td>
                  <td className="px-4 py-4 text-sm text-amber-600 font-medium">
                    ⭐ {(u.reputationScore ?? 0).toFixed(1)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <HiCalendar className="w-3.5 h-3.5" />
                      {new Date(u.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {u.isBanned ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-semibold">
                        <HiXCircle className="w-3.5 h-3.5" /> Banned
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                        <HiCheckCircle className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {!u.roles?.includes('admin') && (
                      <button
                        onClick={() => toggleBan(u)}
                        disabled={acting === u._id}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          u.isBanned
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        } disabled:opacity-50`}
                      >
                        <HiBan className="w-3.5 h-3.5" />
                        {acting === u._id ? '...' : u.isBanned ? 'Unban' : 'Ban'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    </AdminLayout>
  );
}
