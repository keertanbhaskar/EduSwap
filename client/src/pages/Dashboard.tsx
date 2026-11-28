import { useEffect, useState } from "react";
import { useAppSelector } from "../store/hooks";
import api from "../api/axios";
import { 
  HiCalendar, 
  HiClock, 
  HiMail, 
  HiStar, 
  HiUserGroup,
  HiSparkles,
  HiArrowRight
} from "react-icons/hi";

interface RequestItem {
  _id: string;
  skillWanted: string;
  status: string;
  sender?: { name: string };
  receiver?: { name: string };
}
interface SessionItem {
  _id: string;
  skill: string;
  scheduledAt: string;
  status: string;
  mentor: { name: string };
  student: { name: string };
}

// Dummy data for demonstration
const DUMMY_REQUESTS: RequestItem[] = [
  { _id: '1', skillWanted: 'React.js', status: 'pending', sender: { name: 'Sarah Johnson' } },
  { _id: '2', skillWanted: 'Python Programming', status: 'pending', sender: { name: 'Michael Chen' } },
  { _id: '3', skillWanted: 'UI/UX Design', status: 'accepted', sender: { name: 'Emma Williams' } },
];

const DUMMY_SESSIONS: SessionItem[] = [
  { 
    _id: '1', 
    skill: 'JavaScript Fundamentals', 
    scheduledAt: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    status: 'scheduled',
    mentor: { name: 'David Martinez' },
    student: { name: 'Alex Thompson' }
  },
  { 
    _id: '2', 
    skill: 'Advanced CSS Techniques', 
    scheduledAt: new Date(Date.now() + 172800000).toISOString(), // 2 days from now
    status: 'scheduled',
    mentor: { name: 'Lisa Anderson' },
    student: { name: 'James Wilson' }
  },
  { 
    _id: '3', 
    skill: 'Node.js Backend Development', 
    scheduledAt: new Date(Date.now() + 259200000).toISOString(), // 3 days from now
    status: 'scheduled',
    mentor: { name: 'Robert Kim' },
    student: { name: 'Sophie Davis' }
  },
];

// Single dashboard that renders mentor- or student-flavored widgets based on
// the user's activeRole, switched live via the navbar toggle.
export default function Dashboard() {
  const { user } = useAppSelector((s) => s.auth);
  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [useDummyData] = useState(true); // Set to false to use real API data

  useEffect(() => {
    (async () => {
      if (useDummyData) {
        // Use dummy data for demonstration
        setTimeout(() => {
          setIncoming(DUMMY_REQUESTS);
          setSessions(DUMMY_SESSIONS);
          setLoading(false);
        }, 800); // Simulate loading
      } else {
        // Use real API data
        const [reqRes, sessRes] = await Promise.all([
          api.get("/requests/incoming"),
          api.get("/sessions/mine"),
        ]);
        setIncoming(reqRes.data.requests);
        setSessions(sessRes.data.sessions);
        setLoading(false);
      }
    })();
  }, [useDummyData]);

  const isMentor = user?.activeRole === "mentor";
  const upcoming = sessions.filter((s) => s.status === "scheduled");

  return (
    <div className="page-container">
      {/* Welcome Section */}
      <div className="glass-hero p-8 md:p-10 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md text-white mb-2 font-display">
              Welcome back, {user?.name?.split(" ")[0]}
            </h1>
            <p className="text-white/80 text-body-lg">
              You're viewing your{" "}
              <span className="font-semibold text-white">{user?.activeRole}</span> dashboard
            </p>
          </div>
          <HiSparkles className="w-12 h-12 text-white/60 hidden md:block" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        <StatCard 
          icon={<HiCalendar className="w-6 h-6 text-sage" />}
          label="Upcoming sessions" 
          value={upcoming.length} 
          trend="+2 this week"
        />
        <StatCard 
          icon={<HiMail className="w-6 h-6 text-tomato" />}
          label={isMentor ? "Pending requests" : "Requests sent"} 
          value={incoming.length}
        />
        <StatCard 
          icon={<HiStar className="w-6 h-6 text-amber-500" />}
          label="Reputation" 
          value={(user?.reputationScore ?? 0).toFixed(1)} 
          subtitle="/ 5.0"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Requests Panel */}
        <section className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tomato/10 flex items-center justify-center">
                <HiUserGroup className="w-5 h-5 text-tomato" />
              </div>
              <h2 className="font-semibold text-headline-md">
                {isMentor ? "Pending student requests" : "Your requests"}
              </h2>
            </div>
            {incoming.length > 0 && (
              <span className="badge-primary">{incoming.length}</span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton h-16 rounded-xl" />
              ))}
            </div>
          ) : incoming.length === 0 ? (
            <div className="empty-state">
              <HiMail className="empty-state-icon" />
              <p className="empty-state-title">No requests yet</p>
              <p className="empty-state-text">
                {isMentor 
                  ? "Student requests will appear here" 
                  : "Start exploring mentors in the marketplace"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {incoming.map((r) => (
                <div 
                  key={r._id} 
                  className="glass-card-subtle p-4 hover:bg-white/70 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-ink mb-1">
                        {r.sender?.name}
                      </p>
                      <p className="text-sm text-ink/60">
                        Wants to learn <span className="font-semibold text-sage">{r.skillWanted}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge text-xs ${
                        r.status === 'pending' ? 'badge-status-pending' : 
                        r.status === 'accepted' ? 'badge-status-active' : 
                        'badge-glass'
                      }`}>
                        {r.status}
                      </span>
                      <HiArrowRight className="w-4 h-4 text-ink/30 group-hover:text-ink/60 transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sessions Panel */}
        <section className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sage/10 flex items-center justify-center">
                <HiCalendar className="w-5 h-5 text-sage" />
              </div>
              <h2 className="font-semibold text-headline-md">
                {isMentor ? "Today's & upcoming classes" : "Upcoming sessions"}
              </h2>
            </div>
            {upcoming.length > 0 && (
              <span className="badge-sage">{upcoming.length}</span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton h-20 rounded-xl" />
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="empty-state">
              <HiCalendar className="empty-state-icon" />
              <p className="empty-state-title">No sessions scheduled</p>
              <p className="empty-state-text">
                {isMentor 
                  ? "Accepted requests will appear here" 
                  : "Book a session to get started"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((s) => (
                <div 
                  key={s._id} 
                  className="card-session group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-ink mb-1">{s.skill}</h3>
                      <p className="text-sm text-ink/60">
                        with {isMentor ? s.student.name : s.mentor.name}
                      </p>
                    </div>
                    <span className="badge-status-active">Scheduled</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-ink/50">
                    <HiClock className="w-4 h-4" />
                    <span>{new Date(s.scheduledAt).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  subtitle,
  trend 
}: { 
  icon: React.ReactNode;
  label: string; 
  value: string | number;
  subtitle?: string;
  trend?: string;
}) {
  return (
    <div className="glass-stat group">
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 rounded-xl bg-white/50 group-hover:bg-white/80 transition-colors">
          {icon}
        </div>
        {trend && (
          <span className="text-xs text-sage font-medium">{trend}</span>
        )}
      </div>
      <p className="label-micro mb-1">{label}</p>
      <p className="text-display-sm font-display text-ink">
        {value}
        {subtitle && <span className="text-body-lg text-ink/50 ml-1">{subtitle}</span>}
      </p>
    </div>
  );
}
