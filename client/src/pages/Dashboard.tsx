import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import api from "../api/axios";
import {
  HiCalendar, HiClock, HiMail, HiStar, HiUserGroup,
  HiSparkles, HiArrowRight,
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
  title: string;
  scheduledStartTime: string;
  status: string;
  instructor: { name: string };
  student: { name: string };
}

export default function Dashboard() {
  const { user } = useAppSelector((s) => s.auth);
  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [reqRes, sessRes] = await Promise.all([
          api.get("/requests/incoming"),
          api.get("/live-sessions"),          // correct path — matches server route
        ]);
        setIncoming(reqRes.data.requests || []);
        setSessions(sessRes.data.sessions || []);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const isMentor = user?.activeRole === "mentor";
  const upcoming = sessions.filter((s) => s.status === "scheduled");

  return (
    <div className="page-container">
      {/* Welcome */}
      <div className="glass-hero p-8 md:p-10 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md text-white mb-2 font-display">
              Welcome back, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-white/80 text-body-lg">
              You're viewing your{" "}
              <span className="font-semibold text-white">{user?.activeRole}</span> dashboard
            </p>
          </div>
          <HiSparkles className="w-12 h-12 text-white/60 hidden md:block" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        <StatCard
          icon={<HiCalendar className="w-6 h-6 text-sage" />}
          label="Upcoming sessions"
          value={upcoming.length}
        />
        <StatCard
          icon={<HiMail className="w-6 h-6 text-tomato" />}
          label={isMentor ? "Pending requests" : "Requests sent"}
          value={incoming.filter((r) => r.status === "pending").length}
        />
        <StatCard
          icon={<HiStar className="w-6 h-6 text-amber-500" />}
          label="Reputation"
          value={(user?.reputationScore ?? 0).toFixed(1)}
          subtitle="/ 5.0"
        />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Requests */}
        <section className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tomato/10 flex items-center justify-center">
                <HiUserGroup className="w-5 h-5 text-tomato" />
              </div>
              <h2 className="font-semibold text-headline-md">
                {isMentor ? "Pending requests" : "Your requests"}
              </h2>
            </div>
            <Link to="/requests" className="text-xs text-sage font-medium hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-ink/5 rounded-xl animate-pulse" />)}
            </div>
          ) : incoming.length === 0 ? (
            <div className="empty-state">
              <HiMail className="empty-state-icon" />
              <p className="empty-state-title">No requests yet</p>
              <p className="empty-state-text">
                {isMentor ? "Student requests will appear here" : "Explore mentors in the marketplace"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {incoming.slice(0, 5).map((r) => (
                <div key={r._id} className="glass-card-subtle p-4 flex items-center justify-between group">
                  <div>
                    <p className="text-sm font-medium text-ink">{r.sender?.name}</p>
                    <p className="text-sm text-ink/60">
                      Wants to learn <span className="font-semibold text-sage">{r.skillWanted}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs ${
                      r.status === "pending" ? "badge-status-pending" :
                      r.status === "accepted" ? "badge-status-active" : "badge-glass"
                    }`}>{r.status}</span>
                    <HiArrowRight className="w-4 h-4 text-ink/30 group-hover:text-ink/60 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sessions */}
        <section className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sage/10 flex items-center justify-center">
                <HiCalendar className="w-5 h-5 text-sage" />
              </div>
              <h2 className="font-semibold text-headline-md">Upcoming sessions</h2>
            </div>
            <Link to="/live-sessions" className="text-xs text-sage font-medium hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-ink/5 rounded-xl animate-pulse" />)}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="empty-state">
              <HiCalendar className="empty-state-icon" />
              <p className="empty-state-title">No sessions scheduled</p>
              <p className="empty-state-text">
                {isMentor ? "Accept requests to schedule sessions" : "Book a session to get started"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((s) => (
                <div key={s._id} className="glass-card-subtle p-4">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-semibold text-ink text-sm">{s.title}</p>
                    <span className="badge-status-active text-xs">Scheduled</span>
                  </div>
                  <p className="text-xs text-ink/60 mb-1">
                    with {isMentor ? s.student?.name : s.instructor?.name}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-ink/50">
                    <HiClock className="w-3.5 h-3.5" />
                    {new Date(s.scheduledStartTime).toLocaleDateString("en-US", {
                      month: "short", day: "numeric",
                      hour: "numeric", minute: "2-digit",
                    })}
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
  icon, label, value, subtitle,
}: { icon: React.ReactNode; label: string; value: string | number; subtitle?: string }) {
  return (
    <div className="glass-stat group">
      <div className="p-2 rounded-xl bg-white/50 group-hover:bg-white/80 transition-colors mb-4 w-fit">
        {icon}
      </div>
      <p className="label-micro mb-1">{label}</p>
      <p className="text-display-sm font-display text-ink">
        {value}
        {subtitle && <span className="text-body-lg text-ink/50 ml-1">{subtitle}</span>}
      </p>
    </div>
  );
}
