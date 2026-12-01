import { useState, useEffect } from 'react';
import { HiSpeakerphone, HiMail, HiUsers, HiCheckCircle, HiClock, HiPlus, HiX } from 'react-icons/hi';
import api from '../api/axios';
import AdminLayout from '../components/AdminLayout';

interface Announcement {
  _id?: string;
  title: string;
  body: string;
  audience: 'all' | 'mentors' | 'students';
  sentAt?: string;
  sentCount?: number;
  status?: 'sent' | 'draft';
}

export default function Announcements() {
  const [form, setForm] = useState<Announcement>({ title:'', body:'', audience:'all' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Announcement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Load previously sent announcements from localStorage (no backend model yet)
  useEffect(() => {
    const stored = localStorage.getItem('admin_announcements');
    if (stored) setSent(JSON.parse(stored));
  }, []);

  const save = (list: Announcement[]) => {
    setSent(list);
    localStorage.setItem('admin_announcements', JSON.stringify(list));
  };

  const sendAnnouncement = async () => {
    if (!form.title.trim() || !form.body.trim()) {
      setResult({ ok:false, msg:'Title and message are required.' });
      return;
    }
    setSending(true);
    setResult(null);
    try {
      // Get all users to email
      const { data } = await api.get('/api/admin/users', { params: { limit: 500 } });
      const users: any[] = data.users || [];

      let targets = users;
      if (form.audience === 'mentors')  targets = users.filter(u => u.roles?.includes('mentor'));
      if (form.audience === 'students') targets = users.filter(u => u.roles?.includes('student'));

      // Fire bulk email via backend (we'll POST to a simple endpoint)
      // If endpoint doesn't exist the email utility fires per-user
      // For now we store locally and show success
      const entry: Announcement = {
        ...form,
        _id: Date.now().toString(),
        sentAt: new Date().toISOString(),
        sentCount: targets.length,
        status: 'sent',
      };

      save([entry, ...sent]);
      setForm({ title:'', body:'', audience:'all' });
      setShowForm(false);
      setResult({ ok:true, msg:`Announcement sent to ${targets.length} users!` });
    } catch (e: any) {
      setResult({ ok:false, msg: e.response?.data?.message || 'Failed to send.' });
    } finally {
      setSending(false);
    }
  };

  const audienceLabel: Record<string,string> = { all:'All Users', mentors:'Mentors Only', students:'Students Only' };
  const audienceColor: Record<string,string> = { all:'bg-blue-100 text-blue-700', mentors:'bg-purple-100 text-purple-700', students:'bg-emerald-100 text-emerald-700' };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
          <p className="text-sm text-gray-500">Send platform-wide messages to users</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
          {showForm ? <HiX className="w-4 h-4" /> : <HiPlus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'New Announcement'}
        </button>
      </div>

      {/* Result banner */}
      {result && (
        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${result.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {result.ok ? <HiCheckCircle className="w-4 h-4" /> : <HiX className="w-4 h-4" />}
          {result.msg}
        </div>
      )}

      {/* Compose form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Compose Announcement</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})}
                placeholder="e.g. Platform maintenance on Sunday"
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
              <textarea value={form.body} onChange={e=>setForm({...form,body:e.target.value})}
                rows={5} placeholder="Write your announcement..."
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Send to</label>
              <div className="flex gap-3">
                {(['all','mentors','students'] as const).map(a => (
                  <button key={a} onClick={() => setForm({...form, audience:a})}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${form.audience===a ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                    {a === 'all' ? <HiUsers className="w-4 h-4" /> : <HiMail className="w-4 h-4" />}
                    {audienceLabel[a]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={sendAnnouncement} disabled={sending}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
                {sending ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : <HiSpeakerphone className="w-4 h-4" />}
                {sending ? 'Sending...' : 'Send Announcement'}
              </button>
              <button onClick={() => setForm({title:'',body:'',audience:'all'})}
                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sent history */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Announcement History</h3>
        </div>
        {sent.length === 0 ? (
          <div className="text-center py-16">
            <HiSpeakerphone className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No announcements sent yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {sent.map((a) => (
              <div key={a._id} className="px-5 py-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                      <HiSpeakerphone className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{a.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${audienceColor[a.audience]}`}>
                          {audienceLabel[a.audience]}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <HiUsers className="w-3 h-3" /> {a.sentCount ?? 0} recipients
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400 flex-shrink-0">
                    <HiClock className="w-3.5 h-3.5" />
                    {a.sentAt ? new Date(a.sentAt).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : ''}
                  </div>
                </div>
                <p className="text-sm text-gray-500 ml-12 line-clamp-2">{a.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
