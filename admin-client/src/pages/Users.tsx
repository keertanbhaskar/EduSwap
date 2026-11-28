import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiArrowLeft,
  HiUsers,
  HiSearch,
  HiFilter,
  HiCheckCircle,
  HiXCircle,
  HiMail,
  HiCalendar,
} from 'react-icons/hi';

interface User {
  _id: string;
  name: string;
  email: string;
  bio: string;
  skills: string[];
  isActive: boolean;
  createdAt: string;
  sessionsCompleted: number;
  rating: number;
}

export default function Users() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [useDummyData] = useState(true); // Toggle for demo

  // Dummy data
  const dummyUsers: User[] = [
    {
      _id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com',
      bio: 'Full-stack developer passionate about React and Node.js',
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
      isActive: true,
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 28,
      rating: 4.8,
    },
    {
      _id: '2',
      name: 'Mike Chen',
      email: 'mike.c@example.com',
      bio: 'DevOps engineer learning cloud architecture',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'],
      isActive: true,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 15,
      rating: 4.6,
    },
    {
      _id: '3',
      name: 'Emma Wilson',
      email: 'emma.w@example.com',
      bio: 'UI/UX designer exploring frontend development',
      skills: ['Figma', 'CSS', 'Tailwind', 'React'],
      isActive: true,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 12,
      rating: 4.9,
    },
    {
      _id: '4',
      name: 'Alex Kumar',
      email: 'alex.k@example.com',
      bio: 'Senior software engineer and mentor',
      skills: ['Java', 'Spring Boot', 'Microservices', 'System Design'],
      isActive: false,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 42,
      rating: 4.7,
    },
    {
      _id: '5',
      name: 'Jessica Martinez',
      email: 'jessica.m@example.com',
      bio: 'Data scientist teaching Python and ML',
      skills: ['Python', 'TensorFlow', 'Pandas', 'Data Analysis'],
      isActive: true,
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 8,
      rating: 5.0,
    },
    {
      _id: '6',
      name: 'David Lee',
      email: 'david.l@example.com',
      bio: 'Mobile app developer specializing in React Native',
      skills: ['React Native', 'iOS', 'Android', 'Firebase'],
      isActive: true,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      sessionsCompleted: 6,
      rating: 4.5,
    },
  ];

  const filteredUsers = dummyUsers
    .filter((user) => {
      if (filterStatus === 'active') return user.isActive;
      if (filterStatus === 'inactive') return !user.isActive;
      return true;
    })
    .filter((user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.skills.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase()))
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
                <HiUsers className="w-6 h-6 text-sage" />
                <h1 className="text-headline-lg font-display text-ink">User Management</h1>
              </div>
            </div>
            <div className="badge-status-active">
              {useDummyData ? '🎭 Demo Mode' : '📊 Live Data'}
            </div>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Filters */}
        <div className="glass-card p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="input-group">
              <HiSearch className="w-5 h-5 text-ink/40" />
              <input
                type="text"
                placeholder="Search by name, email, or skills..."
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
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="input-field"
              >
                <option value="all">All Users ({dummyUsers.length})</option>
                <option value="active">
                  Active Users ({dummyUsers.filter((u) => u.isActive).length})
                </option>
                <option value="inactive">
                  Inactive Users ({dummyUsers.filter((u) => !u.isActive).length})
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* User Cards */}
        <div className="grid gap-4">
          {filteredUsers.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <p className="text-ink/60">No users found matching your criteria.</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user._id} className="glass-card p-6 hover:shadow-glass-lg transition-all">
                <div className="flex items-start gap-6">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-gradient-sage flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-headline-md text-ink mb-1">
                          {user.name}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-ink/60">
                          <span className="flex items-center gap-1">
                            <HiMail className="w-4 h-4" />
                            {user.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <HiCalendar className="w-4 h-4" />
                            Joined{' '}
                            {new Date(user.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                      {user.isActive ? (
                        <span className="badge-status-active flex items-center gap-1">
                          <HiCheckCircle className="w-4 h-4" />
                          Active
                        </span>
                      ) : (
                        <span className="badge-status-cancelled flex items-center gap-1">
                          <HiXCircle className="w-4 h-4" />
                          Inactive
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-ink/70 mb-3">{user.bio}</p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {user.skills.map((skill) => (
                        <span key={skill} className="badge badge-sage">
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-ink/50">Sessions: </span>
                        <span className="font-semibold text-sage">
                          {user.sessionsCompleted}
                        </span>
                      </div>
                      <div>
                        <span className="text-ink/50">Rating: </span>
                        <span className="font-semibold text-amber-500">
                          ⭐ {user.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <button className="btn-ghost btn-sm">View Profile</button>
                    <button
                      className={user.isActive ? 'btn-ghost btn-sm' : 'btn-primary btn-sm'}
                    >
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
