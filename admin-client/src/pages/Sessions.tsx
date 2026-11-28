import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiArrowLeft,
  HiVideoCamera,
  HiSearch,
  HiFilter,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiUsers,
} from 'react-icons/hi';

interface Session {
  _id: string;
  title: string;
  instructor: { name: string; email: string };
  student: { name: string; email: string };
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  scheduledFor: string;
  duration: number;
  skill: string;
}

export default function Sessions() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [useDummyData] = useState(true);

  // Dummy data
  const dummySessions: Session[] = [
    {
      _id: '1',
      title: 'Advanced React Patterns',
      instructor: { name: 'Sarah Johnson', email: 'sarah.j@example.com' },
      student: { name: 'Mike Chen', email: 'mike.c@example.com' },
      status: 'ongoing',
      scheduledFor: new Date().toISOString(),
      duration: 60,
      skill: 'React',
    },
    {
      _id: '2',
      title: 'Node.js Best Practices',
      instructor: { name: 'Alex Kumar', email: 'alex.k@example.com' },
      student: { name: 'Emma Wilson', email: 'emma.w@example.com' },
      status: 'completed',
      scheduledFor: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      duration: 90,
      skill: 'Node.js',
    },
    {
      _id: '3',
      title: 'TypeScript Deep Dive',
      instructor: { name: 'David Lee', email: 'david.l@example.com' },
      student: { name: 'Lisa Brown', email: 'lisa.b@example.com' },
      status: 'scheduled',
      scheduledFor: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      duration: 120,
      skill: 'TypeScript',
    },
    {
      _id: '4',
      title: 'AWS Cloud Architecture',
      instructor: { name: 'Jessica Martinez', email: 'jessica.m@example.com' },
      student: { name: 'Ryan Taylor', email: 'ryan.t@example.com' },
      status: 'scheduled',
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      duration: 90,
      skill: 'AWS',
    },
    {
      _id: '5',
      title: 'Python for Data Science',
      instructor: { name: 'Emma Wilson', email: 'emma.w@example.com' },
      student: { name: 'John Doe', email: 'john.d@example.com' },
      status: 'cancelled',
      scheduledFor: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      duration: 60,
      skill: 'Python',
    },
    {
      _id: '6',
      title: 'UI/UX Design Principles',
      instructor: { name: 'Olivia Garcia', email: 'olivia.g@example.com' },
      student: { name: 'Mike Chen', email: 'mike.c@example.com' },
      status: 'completed',
      scheduledFor: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      duration: 75,
      skill: 'Design',
    },
  ];

  const filteredSessions = dummySessions
    .filter((session) => {
      if (filterStatus === 'all') return true;
      return session.status === filterStatus;
    })
    .filter(
      (session) =>
        session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.instructor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.skill.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ongoing':
        return (
          <span className="badge-status-active flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Ongoing
          </span>
        );
      case 'scheduled':
        return (
          <span className="badge-status-pending flex items-center gap-1">
            <HiClock className="w-4 h-4" />
            Scheduled
          </span>
        );
      case 'completed':
        return (
          <span className="badge-status-completed flex items-center gap-1">
            <HiCheckCircle className="w-4 h-4" />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="badge-status-cancelled flex items-center gap-1">
            <HiXCircle className="w-4 h-4" />
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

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
                <HiVideoCamera className="w-6 h-6 text-blue-500" />
                <h1 className="text-headline-lg font-display text-ink">Session Management</h1>
              </div>
            </div>
            <div className="badge-status-active">
              {useDummyData ? '🎭 Demo Mode' : '📊 Live Data'}
            </div>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Total Sessions</p>
            <p className="text-2xl font-bold text-ink">{dummySessions.length}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Ongoing</p>
            <p className="text-2xl font-bold text-green-500">
              {dummySessions.filter((s) => s.status === 'ongoing').length}
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Scheduled</p>
            <p className="text-2xl font-bold text-blue-500">
              {dummySessions.filter((s) => s.status === 'scheduled').length}
            </p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-ink/60 mb-1">Completed</p>
            <p className="text-2xl font-bold text-sage">
              {dummySessions.filter((s) => s.status === 'completed').length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="input-group">
              <HiSearch className="w-5 h-5 text-ink/40" />
              <input
                type="text"
                placeholder="Search by title, instructor, student, or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <HiFilter className="w-5 h-5 text-ink/40" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input-field"
              >
                <option value="all">All Sessions</option>
                <option value="ongoing">Ongoing</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Session List */}
        <div className="grid gap-4">
          {filteredSessions.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <p className="text-ink/60">No sessions found matching your criteria.</p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div
                key={session._id}
                className="glass-card p-6 hover:shadow-glass-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-headline-md text-ink mb-2">
                      {session.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-ink/60">
                      <span className="flex items-center gap-1">
                        <HiClock className="w-4 h-4" />
                        {formatDateTime(session.scheduledFor)}
                      </span>
                      <span>{session.duration} min</span>
                      <span className="badge badge-sage">{session.skill}</span>
                    </div>
                  </div>
                  {getStatusBadge(session.status)}
                </div>

                <div className="flex items-center gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-sage flex items-center justify-center text-white text-xs font-semibold">
                      {session.instructor.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs text-ink/50">Instructor</p>
                      <p className="text-sm font-medium text-ink">
                        {session.instructor.name}
                      </p>
                    </div>
                  </div>

                  <HiUsers className="w-5 h-5 text-ink/30" />

                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-blue flex items-center justify-center text-white text-xs font-semibold">
                      {session.student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs text-ink/50">Student</p>
                      <p className="text-sm font-medium text-ink">{session.student.name}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {session.status === 'ongoing' && (
                    <button className="btn-ghost btn-sm">Join Session</button>
                  )}
                  {session.status === 'scheduled' && (
                    <button className="btn-ghost btn-sm text-tomato">Cancel Session</button>
                  )}
                  <button className="btn-ghost btn-sm">View Details</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
