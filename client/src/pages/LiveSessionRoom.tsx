import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { isAxiosError } from "axios";
import api from "../api/axios";
import { RootState } from "../store/store";
import type { LiveSession, SessionToken } from "../store/liveSessionsSlice";
import {
  LiveKitRoom,
  VideoConference,
  PreJoin,
  useParticipants,
  type LocalUserChoices,
} from "@livekit/components-react";
import { DisconnectReason } from "livekit-client";
import "@livekit/components-styles";
import { HiStar } from "react-icons/hi";

const errorText = (e: unknown, fallback: string) =>
  (isAxiosError(e) && e.response?.data?.message) || fallback;

const formatDuration = (total: number) => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

const Screen: React.FC<{ message: string; onBack?: () => void }> = ({ message, onBack }) => (
  <div className="w-full h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
    <p className="text-ink/70">{message}</p>
    {onBack && <button onClick={onBack} className="btn-primary">Back to Sessions</button>}
  </div>
);

// Must render inside <LiveKitRoom>
const ParticipantPanel: React.FC<{ sessionId: string; isHost: boolean }> = ({ sessionId, isHost }) => {
  const participants = useParticipants();
  const [error, setError] = useState("");

  const act = async (request: Promise<unknown>) => {
    setError("");
    try {
      await request;
    } catch (e) {
      setError(errorText(e, "Action failed"));
    }
  };
  const base = `/live-sessions/${sessionId}/participants`;

  return (
    <aside className="w-64 shrink-0 overflow-y-auto border-l border-white/10 bg-slate-900 p-4 text-white">
      <h3 className="font-semibold mb-3">Participants ({participants.length})</h3>
      <ul className="space-y-3">
        {participants.map((p) => (
          <li key={p.identity} className="text-sm">
            <div className="flex justify-between gap-2">
              <span className="truncate">{p.name || p.identity}{p.isLocal ? " (you)" : ""}</span>
              <span className="text-white/60">{p.isMicrophoneEnabled ? "Mic on" : "Muted"}</span>
            </div>
            {isHost && !p.isLocal && (
              <div className="flex gap-3 mt-1 text-xs">
                <button onClick={() => act(api.post(`${base}/${p.identity}/mute`))} className="underline">Mute</button>
                <button
                  onClick={() => window.confirm(`Remove ${p.name}?`) && act(api.delete(`${base}/${p.identity}`))}
                  className="underline text-red-300"
                >
                  Remove
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {error && <p className="mt-3 text-xs text-red-300">{error}</p>}
    </aside>
  );
};

const Meeting: React.FC<{ sessionId: string }> = ({ sessionId }) => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const [session, setSession] = useState<LiveSession | null>(null);
  const [connection, setConnection] = useState<SessionToken | null>(null);
  const [choices, setChoices] = useState<LocalUserChoices | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, comments: "" });
  const [elapsed, setElapsed] = useState(0);
  const ending = useRef(false);
  const mounted = useRef(true);

  const back = useCallback(() => navigate("/live-sessions"), [navigate]);

  useEffect(() => {
    mounted.current = true;
    api
      .get(`/live-sessions/${sessionId}`)
      .then(({ data }) => mounted.current && setSession(data))
      .catch((e) => mounted.current && setError(errorText(e, "Could not load this session")));
    return () => {
      mounted.current = false;
    };
  }, [sessionId]);

  useEffect(() => {
    if (!connection) return;
    const start = new Date(session?.actualStartTime ?? Date.now()).getTime();
    const timer = setInterval(() => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [connection, session?.actualStartTime]);

  const join = async (selected: LocalUserChoices) => {
    setError("");
    try {
      const { data } = await api.post(`/live-sessions/${sessionId}/token`, {});
      setChoices(selected);
      setConnection(data);
    } catch (e) {
      setError(errorText(e, "Could not join the meeting"));
    }
  };

  const handleDisconnected = (reason?: DisconnectReason) => {
    // Ignore disconnects caused by leaving the page or by our own "End for all"
    if (!mounted.current || ending.current) return;
    if (reason === DisconnectReason.CLIENT_INITIATED) return back();
    if (reason === DisconnectReason.ROOM_DELETED) {
      setConnection(null);
      setShowFeedback(true);
      return;
    }
    setConnection(null);
    setError(
      reason === DisconnectReason.PARTICIPANT_REMOVED
        ? "The host removed you from the meeting."
        : reason === DisconnectReason.DUPLICATE_IDENTITY
          ? "You joined this meeting from another tab or device."
          : "Connection lost."
    );
  };

  const endForAll = async () => {
    if (!window.confirm("End the meeting for everyone?")) return;
    ending.current = true;
    try {
      const { data } = await api.post(`/live-sessions/${sessionId}/end`, {});
      window.alert(data.message);
      back();
    } catch (e) {
      ending.current = false;
      setNotice(errorText(e, "Could not end the meeting"));
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Link copied");
    } catch {
      setNotice(window.location.href);
    }
  };

  const submitFeedback = async () => {
    try {
      await api.post(`/live-sessions/${sessionId}/feedback`, feedbackData);
      back();
    } catch (e) {
      setNotice(errorText(e, "Could not save feedback"));
    }
  };

  if (error) return <Screen message={error} onBack={back} />;
  if (!session) return <Screen message="Loading session…" />;

  if (showFeedback) {
    return (
      <>
        <FeedbackForm
          session={session}
          feedbackData={feedbackData}
          setFeedbackData={setFeedbackData}
          onSubmit={submitFeedback}
          onCancel={back}
        />
        {notice && <p className="text-center text-tomato">{notice}</p>}
      </>
    );
  }

  if (session.status === "completed" || session.status === "cancelled") {
    return <Screen message={`This session is ${session.status}.`} onBack={back} />;
  }

  if (!connection || !choices) {
    return (
      <div data-lk-theme="default" className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 p-4 overflow-auto">
        <h2 className="text-xl font-semibold text-white">{session.title}</h2>
        <PreJoin
          defaults={{ username: user?.name ?? "", videoEnabled: true, audioEnabled: true }}
          joinLabel="Join meeting"
          onSubmit={join}
          onError={(e) => setNotice(`Camera or microphone unavailable: ${e.message}`)}
        />
        {notice && <p className="text-sm text-amber-300">{notice}</p>}
        <button onClick={back} className="text-sm text-white/70 underline">Back</button>
      </div>
    );
  }

  const isHost = user?._id === session.instructor._id;
  const button = "rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-sm";

  return (
    // Full-screen overlay so the site navbar does not push the controls off screen
    <div data-lk-theme="default" className="fixed inset-0 z-[60] flex flex-col bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-white border-b border-white/10">
        <div>
          <h2 className="font-semibold">{session.title}</h2>
          <p className="text-xs text-white/60">{formatDuration(elapsed)}{notice && ` · ${notice}`}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={copyLink} className={button}>Copy invite link</button>
          <button onClick={() => setShowPanel((v) => !v)} className={button}>Participants</button>
          {isHost && (
            <button onClick={endForAll} className="rounded-lg bg-red-600 hover:bg-red-700 px-3 py-2 text-sm">
              End for all
            </button>
          )}
        </div>
      </header>

      <LiveKitRoom
        token={connection.token}
        serverUrl={connection.serverUrl}
        video={choices.videoEnabled ? { deviceId: choices.videoDeviceId } : false}
        audio={choices.audioEnabled ? { deviceId: choices.audioDeviceId } : false}
        options={{ adaptiveStream: true, dynacast: true }}
        onDisconnected={handleDisconnected}
        onError={(e) => setNotice(e.message)}
        onMediaDeviceFailure={() => setNotice("Camera or microphone blocked. Check browser permissions.")}
        className="flex flex-1 min-h-0"
      >
        {/* VideoConference includes grid/speaker view, screen share, chat and audio playback */}
        <div className="flex-1 min-w-0 h-full">
          <VideoConference />
        </div>
        {showPanel && <ParticipantPanel sessionId={sessionId} isHost={isHost} />}
      </LiveKitRoom>
    </div>
  );
};

// Keyed by id so no state or token carries over from a previous meeting
const LiveSessionRoom: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  return sessionId ? <Meeting key={sessionId} sessionId={sessionId} /> : null;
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
          <p className="text-ink/60">How was your lesson?</p>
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
