import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import {
  HiInbox, HiPaperAirplane, HiCheck, HiX, HiClock,
  HiCheckCircle, HiXCircle, HiArrowRight, HiRefresh, HiCalendar,
} from "react-icons/hi";

interface RequestItem {
  _id: string;
  skillWanted: string;
  skillOffered?: string;
  status: string;
  message?: string;
  sender: { _id: string; name: string };
  receiver: { _id: string; name: string };
}

export default function Requests() {
  const navigate = useNavigate();
  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [outgoing, setOutgoing] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming");
  const [responding, setResponding] = useState<string | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; name: string } | null>(null);

  const load = async () => {
    try {
      setError("");
      setLoading(true);
      const [i, o] = await Promise.all([
        api.get("/requests/incoming"),
        api.get("/requests/outgoing"),
      ]);
      setIncoming(i.data.requests || []);
      setOutgoing(o.data.requests || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const respond = async (id: string, action: "accepted" | "rejected", request: RequestItem) => {
    setResponding(id);
    try {
      await api.put(`/requests/${id}/respond`, { action });
      await load();
      if (action === "accepted") {
        setSelectedStudent({ id: request.sender._id, name: request.sender.name });
        setShowScheduleModal(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to ${action} request`);
    } finally {
      setResponding(null);
    }
  };

  const handleScheduleSession = async (sessionData: any) => {
    try {
      await api.post("/live-sessions", sessionData);
      setShowScheduleModal(false);
      setSelectedStudent(null);
      navigate("/live-sessions");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to schedule session");
    }
  };

  const pendingCount = incoming.filter((r) => r.status === "pending").length;

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="text-display-sm md:text-display-md font-display mb-2">Skill Exchange Requests</h1>
        <p className="text-body-lg text-ink/60">Manage your learning requests and opportunities</p>
      </div>

      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiXCircle className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
          <p className="text-sm text-ink/70 flex-1">{error}</p>
          <button onClick={() => setError("")}><HiX className="w-5 h-5 text-ink/40" /></button>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="nav-tabs">
          <button onClick={() => setActiveTab("incoming")} className={activeTab === "incoming" ? "nav-tab-active" : "nav-tab"}>
            <HiInbox className="w-4 h-4" />
            Incoming
            {pendingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-tomato text-white text-xs font-semibold">{pendingCount}</span>
            )}
          </button>
          <button onClick={() => setActiveTab("outgoing")} className={activeTab === "outgoing" ? "nav-tab-active" : "nav-tab"}>
            <HiPaperAirplane className="w-4 h-4" />
            Sent
          </button>
        </div>
        <button onClick={load} disabled={loading} className="btn-glass btn-sm">
          <HiRefresh className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-ink/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 bg-ink/10 rounded" />
                  <div className="h-3 w-full bg-ink/10 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === "incoming" ? (
        incoming.length === 0 ? (
          <div className="empty-state">
            <HiInbox className="empty-state-icon" />
            <p className="empty-state-title">No incoming requests</p>
            <p className="empty-state-text">When others want to learn from you, their requests appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {incoming.map((r) => (
              <div key={r._id} className={`glass-card p-5 border-l-4 ${
                r.status === "pending" ? "border-l-amber-400" :
                r.status === "accepted" ? "border-l-sage" : "border-l-tomato"
              }`}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-sage flex items-center justify-center font-display font-semibold text-white flex-shrink-0">
                    {r.sender.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-ink">{r.sender.name}</p>
                        <p className="text-sm text-ink/70">
                          Wants to learn <span className="font-semibold text-sage">{r.skillWanted}</span>
                          {r.skillOffered && <> in exchange for <span className="font-semibold text-tomato">{r.skillOffered}</span></>}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.message && (
                      <p className="text-sm text-ink/60 italic bg-ink/5 p-3 rounded-lg mb-3">"{r.message}"</p>
                    )}
                    {r.status === "pending" && (
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => respond(r._id, "accepted", r)}
                          disabled={responding === r._id}
                          className="btn-sage btn-sm flex-1"
                        >
                          {responding === r._id ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : <HiCheck className="w-4 h-4" />}
                          Accept & Schedule
                        </button>
                        <button
                          onClick={() => respond(r._id, "rejected", r)}
                          disabled={responding === r._id}
                          className="btn-ghost btn-sm flex-1"
                        >
                          <HiX className="w-4 h-4" />
                          Decline
                        </button>
                      </div>
                    )}
                    {r.status === "accepted" && (
                      <button
                        onClick={() => { setSelectedStudent({ id: r.sender._id, name: r.sender.name }); setShowScheduleModal(true); }}
                        className="btn-primary btn-sm mt-3 w-full"
                      >
                        <HiCalendar className="w-4 h-4" />
                        Schedule Session
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        outgoing.length === 0 ? (
          <div className="empty-state">
            <HiPaperAirplane className="empty-state-icon" />
            <p className="empty-state-title">No sent requests</p>
            <p className="empty-state-text">Visit the marketplace to find mentors</p>
          </div>
        ) : (
          <div className="space-y-4">
            {outgoing.map((r) => (
              <div key={r._id} className="glass-card p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-tomato flex items-center justify-center flex-shrink-0">
                    <HiArrowRight className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <p className="font-semibold text-ink">{r.receiver.name}</p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-sm text-ink/60">
                      Learning: <span className="font-semibold text-sage">{r.skillWanted}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {showScheduleModal && selectedStudent && (
        <ScheduleSessionModal
          onClose={() => { setShowScheduleModal(false); setSelectedStudent(null); }}
          onSchedule={handleScheduleSession}
          preselectedStudentId={selectedStudent.id}
          preselectedStudentName={selectedStudent.name}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { icon: any; cls: string; label: string }> = {
    pending:  { icon: HiClock,       cls: "badge-status-pending", label: "Pending"  },
    accepted: { icon: HiCheckCircle, cls: "badge-status-active",  label: "Accepted" },
    rejected: { icon: HiXCircle,     cls: "bg-red-100 text-red-700", label: "Declined" },
  };
  const { icon: Icon, cls, label } = map[status] || map.pending;
  return (
    <span className={`badge ${cls} flex items-center gap-1`}>
      <Icon className="w-3.5 h-3.5" />{label}
    </span>
  );
}
