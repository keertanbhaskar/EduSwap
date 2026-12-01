import { useState, useEffect } from 'react';
import { HiClipboardList, HiRefresh, HiLogin, HiUserRemove, HiVideoCamera, HiAcademicCap, HiSearch } from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

interface Activity {
  action: string;
  resourceType: string;
  resourceId: string;
  description: string;
  timestamp: string;
}

export default function ActivityLog() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/activity');
      setActivities(data.activities || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (action: string) => {
    if (action.includes('login'))      return <HiLogin className="w-4 h-4 text-blue-500" />;
    if (action.includes('user'))       return <HiUserRemove className="w-4 h-4 text-red-500" />;
    if (action.includes('session'))    return <HiVideoCamera className="w-4 h-4 text-purple-500" />;
    if (action.includes('cert'))       return <HiAcademicCap className="w-4 h-4 text-amber-500" />;
    return <HiClipboardList className="w-4 h-4 text-gray-400" />;
  };

  const getBg = (action: string) => {
    if (action.includes('login'))   return 'bg-blue-50';
    if (action.includes('user'))    return 'bg-red-50';
    if (action.includes('session')) return 'bg-purple-50';
    if (action.includes('cert'))    return 'bg-amber-50';
    return 'bg-gray-50';
  };

  const filtered = activities.filter(a =>
    a.description?.toLowerCase().includes(search.toLowerCase()) ||
    a.action?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Activity Log</h2>
          <p className="text-sm text-gray-500">Track all admin actions on the platform</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
          <HiRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search actions..."
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <HiClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No activity recorded yet</p>
            <p className="text-gray-300 text-xs mt-1">Actions will appear here as admins use the panel</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((a, i) => (
              <div key={i} className="px-5 py-4 flex items-start gap-4 hover:bg-gray-50">
                <div className={`w-9 h-9 rounded-lg ${getBg(a.action)} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  {getIcon(a.action)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{a.description}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-400 capitalize bg-gray-100 px-2 py-0.5 rounded-full">
                      {a.action?.replace(/_/g,' ')}
                    </span>
                    <span className="text-xs text-gray-400 capitalize">
                      {a.resourceType}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 mt-1">
                  {a.timestamp ? new Date(a.timestamp).toLocaleString('en-US',{
                    month:'short', day:'numeric',
                    hour:'2-digit', minute:'2-digit'
                  }) : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
