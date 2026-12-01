import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUserSessions, scheduleSession, cancelSession } from "../store/liveSessionsSlice";
import { RootState, AppDispatch } from "../store/store";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import SessionCard from "../components/SessionCard";
import {
  HiVideoCamera, HiPlus, HiCalendar, HiClock, HiCheckCircle, HiXCircle,
} from "react-icons/hi";

const LiveSessions: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { sessions, loading, error } = useSelector((state: RootState) => state.liveSessions);
  const { user } = useSelector((state: RootState) => state.auth);
  const isInstructor = Boolean(user?.roles?.includes("mentor") || user?.roles?.includes("instructor"));
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("");

  useEffect(() => {
    dispatch(getUserSessions(filterStatus ? { status: filterStatus } : {}));
  }, [dispatch, filterStatus]);

  const handleScheduleSession = async (sessionData: any) => {
    try {
      await dispatch(scheduleSession(sessionData)).unwrap();
      setShowScheduleModal(false);
      dispatch(getUserSessions({}));
    } catch (error) {
      alert(`Failed to schedule session: ${error}`);
    }
  };

  const handleCancelSession = (sessionId: string) => {
    if (window.confirm("Are you sure you want to cancel this session?")) {
      dispatch(cancelSession(sessionId));
    }
  };

  const filteredSessions = filterStatus
    ? sessions.filter((s: any) => s.status === filterStatus)
    : sessions;

  const stats = {
    total: sessions.length,
    scheduled: sessions.filter((s: any) => s.status === "scheduled").length,
    ongoing: sessions.filter((s: any) => s.status === "ongoing").length,
    completed: sessions.filter((s: any) => s.status === "completed").length,
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-display-sm md:text-display-md font-display mb-2">Live Sessions</h1>
          <p className="text-body-lg text-ink/60">Schedule and conduct live online tutoring sessions</p>
        </div>
        <button onClick={() => setShowScheduleModal(true)} className="btn-primary">
          <HiPlus className="w-5 h-5" />
          Schedule Session
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiXCircle className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
          <p className="text-sm text-ink/70">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total", value: stats.total, icon: HiVideoCamera, color: "text-ink/50" },
          { label: "Scheduled", value: stats.scheduled, icon: HiCalendar, color: "text-blue-500" },
          { label: "Ongoing", value: stats.ongoing, icon: HiClock, color: "text-amber-500" },
          { label: "Completed", value: stats.completed, icon: HiCheckCircle, color: "text-sage" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`w-5 h-5 ${color}`} />
              <p className="label-micro">{label}</p>
            </div>
            <p className="text-2xl font-display font-semibold text-ink">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="nav-tabs mb-6">
        {[
          { label: "All Sessions", value: "" },
          { label: "Scheduled", value: "scheduled" },
          { label: "Ongoing", value: "ongoing" },
          { label: "Completed", value: "completed" },
        ].map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFilterStatus(value)}
            className={filterStatus === value ? "nav-tab-active" : "nav-tab"}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-6 bg-ink/10 rounded w-32 mb-4" />
              <div className="h-4 bg-ink/10 rounded w-full mb-2" />
              <div className="h-4 bg-ink/10 rounded w-3/4 mb-4" />
              <div className="h-10 bg-ink/10 rounded w-full" />
            </div>
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="empty-state">
          <HiVideoCamera className="empty-state-icon" />
          <p className="empty-state-title">No sessions found</p>
          <p className="empty-state-text">
            {filterStatus
              ? `No ${filterStatus} sessions yet`
              : "Schedule a session to get started"}
          </p>
          <button onClick={() => setShowScheduleModal(true)} className="btn-primary mt-4">
            <HiPlus className="w-5 h-5" />
            Schedule Session
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session: any) => (
            <SessionCard
              key={session._id}
              session={session}
              onCancel={
                user?._id === session.instructor._id
                  ? () => handleCancelSession(session._id)
                  : undefined
              }
            />
          ))}
        </div>
      )}

      {showScheduleModal && (
        <ScheduleSessionModal
          onClose={() => setShowScheduleModal(false)}
          onSchedule={handleScheduleSession}
        />
      )}
    </div>
  );
};

export default LiveSessions;
