import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getUserSessions,
  scheduleSession,
  cancelSession,
} from "../store/liveSessionsSlice";
import { RootState, AppDispatch } from "../store/store";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import SessionCard from "../components/SessionCard";
import {
  HiVideoCamera,
  HiPlus,
  HiCalendar,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiRefresh
} from "react-icons/hi";

const LiveSessions: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { sessions, loading, error } = useSelector(
    (state: RootState) => state.liveSessions
  );
  const { user } = useSelector((state: RootState) => state.auth);
  const isInstructor = Boolean(user?.roles?.includes("instructor"));
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("");

  useEffect(() => {
    console.log("LiveSessions: useEffect triggered, filterStatus:", filterStatus);
    console.log("LiveSessions: Current sessions in store:", sessions.length);
    dispatch(getUserSessions(filterStatus ? { status: filterStatus } : {}));
  }, [dispatch, filterStatus]);

  const handleScheduleSession = async (sessionData: any) => {
    try {
      console.log("Scheduling session with data:", sessionData);
      const result = await dispatch(scheduleSession(sessionData)).unwrap();
      console.log("Session scheduled successfully! Result:", result);
      setShowScheduleModal(false);
      
      // Force refresh the sessions list
      console.log("Refreshing sessions list...");
      await dispatch(getUserSessions({}));
      console.log("Sessions list refreshed!");
    } catch (error) {
      console.error("Failed to schedule session:", error);
      alert(`Failed to schedule session: ${error}`);
    }
  };

  const handleCancelSession = (sessionId: string) => {
    if (window.confirm("Are you sure you want to cancel this session?")) {
      dispatch(cancelSession(sessionId));
    }
  };

  const filteredSessions = filterStatus
    ? sessions.filter((session: any) => session.status === filterStatus)
    : sessions;

  // Filter out demo sessions (ones with demo student IDs)
  const realSessions = filteredSessions.filter((session: any) => {
    const studentId = session.student?._id || session.student;
    const isDemoStudent = typeof studentId === 'string' && 
                         (studentId.startsWith('s') || studentId.startsWith('r') || studentId.length < 20);
    return !isDemoStudent;
  });

  console.log('Total sessions:', filteredSessions.length);
  console.log('Real sessions (non-demo):', realSessions.length);
  console.log('Demo sessions filtered out:', filteredSessions.length - realSessions.length);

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
          <h1 className="text-display-sm md:text-display-md font-display mb-2">
            Live Sessions
          </h1>
          <p className="text-body-lg text-ink/60">
            Schedule and conduct live online tutoring sessions
          </p>
        </div>
        {isInstructor && (
          <button
            onClick={() => setShowScheduleModal(true)}
            className="btn-primary"
          >
            <HiPlus className="w-5 h-5" />
            Schedule Session
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiXCircle className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-tomato mb-1">Error</p>
            <p className="text-sm text-ink/70">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <HiVideoCamera className="w-5 h-5 text-ink/50" />
            <p className="label-micro">Total</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{stats.total}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <HiCalendar className="w-5 h-5 text-blue-500" />
            <p className="label-micro">Scheduled</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{stats.scheduled}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <HiClock className="w-5 h-5 text-amber-500" />
            <p className="label-micro">Ongoing</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{stats.ongoing}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <HiCheckCircle className="w-5 h-5 text-sage" />
            <p className="label-micro">Completed</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{stats.completed}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="nav-tabs">
          <button
            onClick={() => setFilterStatus("")}
            className={filterStatus === "" ? "nav-tab-active" : "nav-tab"}
          >
            All Sessions
          </button>
          <button
            onClick={() => setFilterStatus("scheduled")}
            className={filterStatus === "scheduled" ? "nav-tab-active" : "nav-tab"}
          >
            <HiCalendar className="w-4 h-4" />
            Scheduled
          </button>
          <button
            onClick={() => setFilterStatus("ongoing")}
            className={filterStatus === "ongoing" ? "nav-tab-active" : "nav-tab"}
          >
            <HiClock className="w-4 h-4" />
            Ongoing
          </button>
          <button
            onClick={() => setFilterStatus("completed")}
            className={filterStatus === "completed" ? "nav-tab-active" : "nav-tab"}
          >
            <HiCheckCircle className="w-4 h-4" />
            Completed
          </button>
        </div>
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass-card p-6">
              <div className="skeleton h-6 w-32 mb-4" />
              <div className="skeleton h-4 w-full mb-2" />
              <div className="skeleton h-4 w-3/4 mb-4" />
              <div className="flex gap-2 mb-4">
                <div className="skeleton h-8 w-20 rounded-full" />
                <div className="skeleton h-8 w-24 rounded-full" />
              </div>
              <div className="skeleton h-10 w-full rounded-pill" />
            </div>
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="empty-state">
          <HiVideoCamera className="empty-state-icon" />
          <p className="empty-state-title">No sessions found</p>
          <p className="empty-state-text">
            {filterStatus 
              ? `No ${filterStatus} sessions at the moment`
              : isInstructor 
                ? "Create your first session to get started" 
                : "No sessions available yet"}
          </p>
          {isInstructor && (
            <button
              onClick={() => setShowScheduleModal(true)}
              className="btn-primary mt-4"
            >
              <HiPlus className="w-5 h-5" />
              Schedule Session
            </button>
          )}
        </div>
      ) : realSessions.length === 0 ? (
        <div className="empty-state">
          <HiVideoCamera className="empty-state-icon text-tomato" />
          <p className="empty-state-title">Demo Sessions Not Supported</p>
          <p className="empty-state-text mb-4">
            Demo sessions cannot be used for video calls. You need real users from the database.
          </p>
          <div className="glass-card-strong p-6 max-w-2xl mx-auto text-left">
            <h3 className="font-semibold text-ink mb-3">To enable video calling:</h3>
            <ol className="list-decimal ml-5 space-y-2 text-ink/70">
              <li>Open terminal in <code className="bg-ink/5 px-2 py-1 rounded">eduswap/server</code></li>
              <li>Run: <code className="bg-ink/5 px-2 py-1 rounded">node setup_video_test.js</code></li>
              <li>Logout and login as: <code className="bg-ink/5 px-2 py-1 rounded">teacher@test.com</code> / <code className="bg-ink/5 px-2 py-1 rounded">test123</code></li>
              <li>Return here - you'll see a real session ready for video!</li>
            </ol>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary mt-6"
          >
            <HiRefresh className="w-5 h-5" />
            Refresh After Setup
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {realSessions.map((session: any) => (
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

      {/* Schedule Modal */}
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
