import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getSession,
  getSessionToken,
  endSession,
  addFeedback,
} from "../store/liveSessionsSlice";
import { RootState, AppDispatch } from "../store/store";
import { LiveKitRoom, VideoConference, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles";
import {
  HiX,
  HiVideoCamera,
  HiMicrophone,
  HiUsers,
  HiDesktopComputer,
  HiPhone,
  HiClock,
  HiStar,
} from "react-icons/hi";

const LiveSessionRoom: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentSession, sessionToken, loading, error } = useSelector(
    (state: RootState) => state.liveSessions
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, comments: "" });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    dispatch(getSession(sessionId));
  }, [sessionId, dispatch]);

  useEffect(() => {
    if (currentSession && !sessionToken && currentSession.status !== 'completed') {
      // Only try to get token if not a demo session
      const isDemoSession = sessionId?.startsWith('session-') || sessionId?.startsWith('demo-');
      if (!isDemoSession) {
        dispatch(getSessionToken(sessionId!));
      }
    }
  }, [currentSession, sessionId, sessionToken, dispatch]);

  // Session timer
  useEffect(() => {
    if (currentSession?.status === 'ongoing' && currentSession.actualStartTime) {
      const interval = setInterval(() => {
        const start = new Date(currentSession.actualStartTime!).getTime();
        const now = Date.now();
        const duration = Math.floor((now - start) / 1000);
        setSessionDuration(duration);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentSession]);

  // Fullscreen handling
  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndSession = async () => {
    if (window.confirm("Are you sure you want to end this session?")) {
      await dispatch(endSession(sessionId!));
      if (user?._id === currentSession?.instructor._id) {
        setShowFeedbackForm(true);
      } else {
        navigate("/live-sessions");
      }
    }
  };

  const handleLeaveSession = () => {
    if (window.confirm("Are you sure you want to leave?")) {
      navigate("/live-sessions");
    }
  };

  const handleSubmitFeedback = async () => {
    await dispatch(
      addFeedback({
        sessionId: sessionId!,
        feedbackData,
      })
    );
    setShowFeedbackForm(false);
    navigate("/live-sessions");
  };

  if (loading) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-cream via-white to-cream flex items-center justify-center">
        <div className="text-center glass-card p-8">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-sage/30 border-t-sage mx-auto mb-4"></div>
          <p className="text-headline-md font-display text-ink mb-2">Loading Session</p>
          <p className="text-ink/60">Preparing video room...</p>
        </div>
      </div>
    );
  }

  if (error) {
    // Check if it's a demo mode error
    const isDemoError = error.includes("Demo Mode") || error.includes("demo session");
    
    return (
      <div className="w-full h-screen bg-gradient-to-br from-cream via-white to-cream flex items-center justify-center p-4">
        <div className="text-center max-w-2xl glass-card p-8">
          {isDemoError ? (
            <>
              <div className="w-20 h-20 rounded-full bg-sage/10 flex items-center justify-center mx-auto mb-6">
                <HiVideoCamera className="w-10 h-10 text-sage" />
              </div>
              <h2 className="text-display-sm font-display text-ink mb-2">Demo Mode</h2>
              <p className="text-body-lg text-ink/70 mb-6">
                This is a demonstration session
              </p>
              <div className="glass-card-subtle p-6 mb-6 text-left">
                <h3 className="font-semibold text-ink mb-3 flex items-center gap-2">
                  <HiUsers className="w-5 h-5 text-sage" />
                  Session Details
                </h3>
                {currentSession && (
                  <div className="space-y-2 text-ink/70">
                    <p><span className="font-medium text-ink">Title:</span> {currentSession.title}</p>
                    <p><span className="font-medium text-ink">Student:</span> {currentSession.student?.name}</p>
                    <p><span className="font-medium text-ink">Scheduled:</span> {new Date(currentSession.scheduledStartTime).toLocaleString()}</p>
                    {currentSession.skill && (
                      <p><span className="font-medium text-ink">Skill:</span> {currentSession.skill.title}</p>
                    )}
                  </div>
                )}
              </div>
              <div className="glass-card-strong border-l-4 border-l-blue-500 p-4 mb-6 text-left">
                <p className="text-sm text-ink/80 font-medium mb-2">
                  ℹ️ To enable live video calls:
                </p>
                <ul className="text-sm text-ink/70 ml-4 list-disc space-y-1">
                  <li>Run: <code className="bg-ink/5 px-2 py-0.5 rounded">node setup_video_test.js</code> in server folder</li>
                  <li>Login with real account (teacher@test.com)</li>
                  <li>Schedule session with real student from database</li>
                </ul>
              </div>
              <button
                onClick={() => navigate("/live-sessions")}
                className="btn-primary"
              >
                Back to Sessions
              </button>
            </>
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-tomato/10 flex items-center justify-center mx-auto mb-6">
                <HiX className="w-10 h-10 text-tomato" />
              </div>
              <h2 className="text-display-sm font-display text-tomato mb-2">Session Error</h2>
              <p className="text-body-lg text-ink/70 mb-6">{error}</p>
              <button
                onClick={() => navigate("/live-sessions")}
                className="btn-primary"
              >
                Back to Sessions
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!currentSession || !sessionToken) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-cream via-white to-cream flex items-center justify-center">
        <div className="text-center glass-card p-8">
          <HiVideoCamera className="w-16 h-16 text-ink/40 mx-auto mb-4" />
          <p className="text-ink/70">Session not found or unable to connect</p>
          <button
            onClick={() => navigate("/live-sessions")}
            className="btn-primary mt-4"
          >
            Back to Sessions
          </button>
        </div>
      </div>
    );
  }

  const isInstructor = user?._id === currentSession.instructor._id;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {showFeedbackForm ? (
        <FeedbackForm
          session={currentSession}
          feedbackData={feedbackData}
          setFeedbackData={setFeedbackData}
          onSubmit={handleSubmitFeedback}
          onCancel={() => navigate("/live-sessions")}
        />
      ) : (
        <>
          {/* LiveKit Video Room */}
          <LiveKitRoom
            video={true}
            audio={true}
            token={sessionToken.token}
            serverUrl={sessionToken.serverUrl}
            data-lk-theme="default"
            style={{ height: "100vh", width: "100vw" }}
            className="livekit-room-eduswap"
          >
            <RoomAudioRenderer />
            <VideoConference chatMessageFormatter={(message) => message} />

            {/* Custom Session Header */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 via-black/60 to-transparent p-6 z-50 pointer-events-none">
              <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
                {/* Session Info */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-sage flex items-center justify-center">
                    <HiVideoCamera className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                      {currentSession.title}
                    </h2>
                    <div className="flex items-center gap-4 text-sm text-white/80 mt-1">
                      <span className="flex items-center gap-1.5">
                        <HiUsers className="w-4 h-4" />
                        {isInstructor 
                          ? `Teaching ${currentSession.student.name}`
                          : `Learning from ${currentSession.instructor.name}`}
                      </span>
                      {currentSession.skill && (
                        <span className="px-2 py-1 bg-sage/20 text-sage rounded-full text-xs font-medium">
                          {currentSession.skill.title}
                        </span>
                      )}
                      {sessionDuration > 0 && (
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-white/10 rounded-full">
                          <HiClock className="w-4 h-4" />
                          {formatDuration(sessionDuration)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleFullScreen}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white transition-all duration-200 hover:scale-105"
                    title={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  >
                    <HiDesktopComputer className="w-5 h-5" />
                  </button>

                  {isInstructor ? (
                    <button
                      onClick={handleEndSession}
                      className="px-6 py-3 rounded-xl bg-tomato hover:bg-tomato/90 backdrop-blur-sm text-white font-semibold transition-all duration-200 hover:scale-105 flex items-center gap-2 shadow-lg"
                    >
                      <HiPhone className="w-5 h-5" />
                      End Session
                    </button>
                  ) : (
                    <button
                      onClick={handleLeaveSession}
                      className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold transition-all duration-200 hover:scale-105 flex items-center gap-2"
                    >
                      <HiPhone className="w-5 h-5" />
                      Leave
                    </button>
                  )}
                </div>
              </div>
            </div>
          </LiveKitRoom>
        </>
      )}

      {/* Custom Styles */}
      <style>{`
        .livekit-room-eduswap {
          --lk-bg: #0f172a;
          --lk-fg: #ffffff;
          --lk-fg-secondary: rgba(255, 255, 255, 0.8);
          --lk-bg-panel: rgba(15, 23, 42, 0.95);
          --lk-bg-control: rgba(255, 255, 255, 0.15);
          --lk-bg-control-hover: rgba(255, 255, 255, 0.25);
          --lk-border-color: rgba(255, 255, 255, 0.1);
          --lk-focus-ring: #89B358;
        }
        
        .livekit-room-eduswap .lk-control-bar {
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(20px);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding: 1.5rem;
          box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.3);
        }
        
        .livekit-room-eduswap .lk-button {
          border-radius: 0.75rem;
          padding: 0.875rem;
          transition: all 0.2s;
          backdrop-filter: blur(10px);
        }
        
        .livekit-room-eduswap .lk-button:hover {
          transform: scale(1.05);
        }
        
        .livekit-room-eduswap .lk-participant-tile {
          border-radius: 1rem;
          overflow: hidden;
          border: 2px solid rgba(255, 255, 255, 0.1);
          background: rgba(15, 23, 42, 0.5);
        }
        
        .livekit-room-eduswap .lk-participant-metadata {
          background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
          padding: 1rem;
        }
        
        .livekit-room-eduswap .lk-chat {
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .livekit-room-eduswap .lk-screen-share {
          border-radius: 1rem;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

interface FeedbackFormProps {
  session: any;
  feedbackData: { rating: number; comments: string };
  setFeedbackData: (data: any) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({
  session,
  feedbackData,
  setFeedbackData,
  onSubmit,
  onCancel,
}) => {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-cream via-white to-cream flex items-center justify-center p-4">
      <div className="glass-card max-w-lg w-full p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-sage mx-auto mb-4 flex items-center justify-center">
            <HiStar className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-display-sm font-display text-ink mb-2">Session Feedback</h2>
          <p className="text-ink/60">How was your teaching session?</p>
        </div>

        {/* Duration Info */}
        {session.duration && (
          <div className="glass-card-subtle p-4 mb-6 text-center">
            <p className="label-micro text-ink/50 mb-1">Session Duration</p>
            <p className="text-headline-lg font-display text-ink">
              {session.duration} minutes
            </p>
          </div>
        )}

        {/* Rating */}
        <div className="mb-6">
          <label className="label mb-3">Rate the Session</label>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                onClick={() => setFeedbackData({ ...feedbackData, rating })}
                className={`w-14 h-14 rounded-xl font-display font-bold text-lg transition-all duration-200 ${
                  feedbackData.rating >= rating
                    ? "bg-gradient-sage text-white shadow-lg scale-110"
                    : "glass-card-subtle text-ink/50 hover:scale-105"
                }`}
              >
                {rating}
              </button>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-ink/50 px-2">
            <span>Poor</span>
            <span>Excellent</span>
          </div>
        </div>

        {/* Comments */}
        <div className="mb-6">
          <label className="label mb-2">Comments (Optional)</label>
          <textarea
            value={feedbackData.comments}
            onChange={(e) =>
              setFeedbackData({ ...feedbackData, comments: e.target.value })
            }
            placeholder="Share your thoughts about the session..."
            rows={4}
            className="input-glass w-full resize-none"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 btn-ghost"
          >
            Skip
          </button>
          <button
            onClick={onSubmit}
            className="flex-1 btn-primary"
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiveSessionRoom;
