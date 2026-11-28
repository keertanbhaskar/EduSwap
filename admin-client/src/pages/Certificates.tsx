import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiArrowLeft,
  HiAcademicCap,
  HiSearch,
  HiDownload,
  HiCheckCircle,
  HiCalendar,
  HiUser,
} from 'react-icons/hi';

interface Certificate {
  _id: string;
  user: { name: string; email: string };
  skill: string;
  issuedBy: { name: string };
  issuedAt: string;
  certificateId: string;
  sessionsCompleted: number;
}

export default function Certificates() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [useDummyData] = useState(true);

  // Dummy data
  const dummyCertificates: Certificate[] = [
    {
      _id: '1',
      user: { name: 'Mike Chen', email: 'mike.c@example.com' },
      skill: 'React Advanced Patterns',
      issuedBy: { name: 'Sarah Johnson' },
      issuedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001247',
      sessionsCompleted: 10,
    },
    {
      _id: '2',
      user: { name: 'Emma Wilson', email: 'emma.w@example.com' },
      skill: 'Node.js Mastery',
      issuedBy: { name: 'Alex Kumar' },
      issuedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001246',
      sessionsCompleted: 12,
    },
    {
      _id: '3',
      user: { name: 'David Lee', email: 'david.l@example.com' },
      skill: 'TypeScript Expert',
      issuedBy: { name: 'Jessica Martinez' },
      issuedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001245',
      sessionsCompleted: 8,
    },
    {
      _id: '4',
      user: { name: 'Lisa Brown', email: 'lisa.b@example.com' },
      skill: 'AWS Solutions Architect',
      issuedBy: { name: 'Ryan Taylor' },
      issuedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001244',
      sessionsCompleted: 15,
    },
    {
      _id: '5',
      user: { name: 'Sarah Johnson', email: 'sarah.j@example.com' },
      skill: 'Python for Data Science',
      issuedBy: { name: 'Olivia Garcia' },
      issuedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001243',
      sessionsCompleted: 20,
    },
    {
      _id: '6',
      user: { name: 'Alex Kumar', email: 'alex.k@example.com' },
      skill: 'System Design & Architecture',
      issuedBy: { name: 'David Lee' },
      issuedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      certificateId: 'CERT-2026-001242',
      sessionsCompleted: 18,
    },
  ];

  const filteredCertificates = dummyCertificates.filter(
    (cert) =>
      cert.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.skill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.certificateId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-strong border-b border-white/20 sticky top-0 z-50">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/dashboard')} className="btn-ghost btn-sm">
                <HiArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <HiAcademicCap className="w-6 h-6 text-amber-500" />
                <h1 className="text-headline-lg font-display text-ink">
                  Certificate Management
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="badge-status-active">
                {useDummyData ? '🎭 Demo Mode' : '📊 Live Data'}
              </div>
              <button className="btn-primary btn-sm">
                <HiAcademicCap className="w-5 h-5" />
                Issue Certificate
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Total Issued</p>
            <p className="text-2xl font-bold text-ink">{dummyCertificates.length}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">This Month</p>
            <p className="text-2xl font-bold text-sage">
              {
                dummyCertificates.filter(
                  (c) =>
                    new Date(c.issuedAt).getMonth() === new Date().getMonth() &&
                    new Date(c.issuedAt).getFullYear() === new Date().getFullYear()
                ).length
              }
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Total Recipients</p>
            <p className="text-2xl font-bold text-amber-500">
              {new Set(dummyCertificates.map((c) => c.user.email)).size}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="glass-card p-6 mb-6">
          <div className="input-group">
            <HiSearch className="w-5 h-5 text-ink/40" />
            <input
              type="text"
              placeholder="Search by name, skill, or certificate ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Certificate Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {filteredCertificates.length === 0 ? (
            <div className="glass-card p-12 text-center md:col-span-2">
              <p className="text-ink/60">No certificates found matching your criteria.</p>
            </div>
          ) : (
            filteredCertificates.map((cert) => (
              <div
                key={cert._id}
                className="glass-card p-6 hover:shadow-glass-lg transition-all"
              >
                {/* Certificate Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                      <HiAcademicCap className="w-7 h-7 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-headline-md text-ink">
                        {cert.skill}
                      </h3>
                      <p className="text-xs text-ink/50 font-mono">{cert.certificateId}</p>
                    </div>
                  </div>
                  <span className="badge-status-completed flex items-center gap-1">
                    <HiCheckCircle className="w-4 h-4" />
                    Issued
                  </span>
                </div>

                {/* User Info */}
                <div className="glass-card-subtle p-4 mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-sage flex items-center justify-center text-white font-bold text-sm">
                      {cert.user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-ink">{cert.user.name}</p>
                      <p className="text-xs text-ink/50">{cert.user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink/60">
                    <span className="flex items-center gap-1">
                      <HiCalendar className="w-4 h-4" />
                      {new Date(cert.issuedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <HiUser className="w-4 h-4" />
                      by {cert.issuedBy.name}
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink/60">Sessions Completed</span>
                    <span className="font-semibold text-sage">
                      {cert.sessionsCompleted} sessions
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button className="btn-ghost btn-sm flex-1">
                    <HiDownload className="w-4 h-4" />
                    Download PDF
                  </button>
                  <button className="btn-ghost btn-sm flex-1">View Details</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
