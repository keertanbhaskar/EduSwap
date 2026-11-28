import { useNavigate } from 'react-router-dom';
import { HiArrowLeft, HiCog } from 'react-icons/hi';

export default function Settings() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <div className="container-custom py-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="btn-ghost btn-sm mb-6"
        >
          <HiArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="glass-card p-12 text-center">
          <HiCog className="w-16 h-16 mx-auto mb-4 text-ink/50" />
          <h1 className="text-headline-lg font-display mb-2">Admin Settings</h1>
          <p className="text-ink/60 mb-6">
            This page will show admin configuration, permissions, and system settings.
          </p>
          <p className="text-sm text-ink/50">Coming soon...</p>
        </div>
      </div>
    </div>
  );
}
