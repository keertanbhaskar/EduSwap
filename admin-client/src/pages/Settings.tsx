import { useState } from 'react';
import { HiCog, HiSave, HiShieldCheck, HiBell, HiGlobe, HiDatabase } from 'react-icons/hi';
import AdminLayout from '../components/AdminLayout';

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    registrationOpen: true,
    emailNotifications: true,
    autoModeration: true,
    maintenanceMode: false,
    maxUsersPerSession: 2,
    sessionTimeoutMins: 120,
    platformName: 'EduSwap',
    supportEmail: 'support@eduswap.com',
  });

  const handleSave = () => {
    localStorage.setItem('admin_settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Toggle = ({ value, onChange, label, desc }: { value: boolean; onChange: () => void; label: string; desc: string }) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
      </div>
      <button onClick={onChange}
        className={`relative w-11 h-6 rounded-full transition-colors ${value ? 'bg-blue-600' : 'bg-gray-200'}`}>
        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );

  return (
    <AdminLayout>
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Platform Settings</h2>
            <p className="text-sm text-gray-500">Configure global platform behaviour</p>
          </div>
          <button onClick={handleSave}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${saved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
            {saved ? <HiShieldCheck className="w-4 h-4" /> : <HiSave className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>

        {/* General */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <HiGlobe className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">General</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platform Name</label>
              <input value={settings.platformName}
                onChange={e => setSettings({...settings, platformName: e.target.value})}
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
              <input value={settings.supportEmail}
                onChange={e => setSettings({...settings, supportEmail: e.target.value})}
                type="email"
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
          </div>
        </div>

        {/* Feature Flags */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <div className="flex items-center gap-2 mb-2">
            <HiCog className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Feature Flags</h3>
          </div>
          <Toggle value={settings.registrationOpen} onChange={() => setSettings({...settings, registrationOpen: !settings.registrationOpen})}
            label="Open Registration" desc="Allow new users to register on the platform" />
          <Toggle value={settings.emailNotifications} onChange={() => setSettings({...settings, emailNotifications: !settings.emailNotifications})}
            label="Email Notifications" desc="Send automated emails for requests and sessions" />
          <Toggle value={settings.autoModeration} onChange={() => setSettings({...settings, autoModeration: !settings.autoModeration})}
            label="Auto Moderation" desc="Automatically block users sending abusive content" />
          <Toggle value={settings.maintenanceMode} onChange={() => setSettings({...settings, maintenanceMode: !settings.maintenanceMode})}
            label="Maintenance Mode" desc="Show maintenance page to all users" />
        </div>

        {/* Session Limits */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <HiDatabase className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">Session Limits</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
              <input type="number" min={2} max={50} value={settings.maxUsersPerSession}
                onChange={e => setSettings({...settings, maxUsersPerSession: Number(e.target.value)})}
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Session Timeout (min)</label>
              <input type="number" min={30} max={480} value={settings.sessionTimeoutMins}
                onChange={e => setSettings({...settings, sessionTimeoutMins: Number(e.target.value)})}
                className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
          </div>
        </div>

        {/* Notifications info */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <HiBell className="w-4 h-4 text-blue-600" />
            <p className="text-sm font-medium text-blue-800">Note</p>
          </div>
          <p className="text-xs text-blue-700">
            Settings are stored locally. For production deployment, connect these to your backend configuration API.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
