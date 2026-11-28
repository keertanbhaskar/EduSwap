import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { scheduleSession } from "../store/liveSessionsSlice";
import { AppDispatch } from "../store/store";
import api from "../api/axios";
import ScheduleSessionModal from "../components/ScheduleSessionModal";
import {
  HiInbox,
  HiPaperAirplane,
  HiCheck,
  HiX,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiArrowRight,
  HiRefresh,
  HiCalendar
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

// Dummy data for demonstration
const DUMMY_INCOMING: RequestItem[] = [
  {
    _id: '1',
    skillWanted: 'React.js',
    skillOffered: 'Python',
    status: 'pending',
    message: 'Hi! I\'ve been learning web development and would love to learn React from you. I can help with Python in return!',
    sender: { _id: 's1', name: 'Alex Thompson' },
    receiver: { _id: 'r1', name: 'Current User' }
  },
  {
    _id: '2',
    skillWanted: 'UI/UX Design',
    status: 'pending',
    message: 'Your portfolio looks amazing! Would love to learn design principles from you.',
    sender: { _id: 's2', name: 'Jamie Rodriguez' },
    receiver: { _id: 'r1', name: 'Current User' }
  },
  {
    _id: '3',
    skillWanted: 'Node.js',
    skillOffered: 'GraphQL',
    status: 'accepted',
    message: 'I\'m interested in backend development and would like your guidance.',
    sender: { _id: 's3', name: 'Taylor Kim' },
    receiver: { _id: 'r1', name: 'Current User' }
  }
];

const DUMMY_OUTGOING: RequestItem[] = [
  {
    _id: '4',
    skillWanted: 'Machine Learning',
    status: 'pending',
    sender: { _id: 'r1', name: 'Current User' },
    receiver: { _id: 'r2', name: 'Dr. Sarah Chen' }
  },
  {
    _id: '5',
    skillWanted: 'Docker & Kubernetes',
    status: 'accepted',
    sender: { _id: 'r1', name: 'Current User' },
    receiver: { _id: 'r3', name: 'Michael Stevens' }
  },
  {
    _id: '6',
    skillWanted: 'AWS Cloud Architecture',
    status: 'rejected',
    sender: { _id: 'r1', name: 'Current User' },
    receiver: { _id: 'r4', name: 'Lisa Anderson' }
  }
];

export default function Requests() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [outgoing, setOutgoing] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming");
  const [responding, setResponding] = useState<string | null>(null);
  const [useDummyData] = useState(true); // Set to false to use real API data
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; name: string } | null>(null);

  const load = async () => {
    try {
      setError("");
      setLoading(true);
      
      if (useDummyData) {
        // Use dummy data for demonstration
        setTimeout(() => {
          setIncoming(DUMMY_INCOMING);
          setOutgoing(DUMMY_OUTGOING);
          setLoading(false);
        }, 600); // Simulate loading
      } else {
        // Use real API data
        const [i, o] = await Promise.all([api.get("/requests/incoming"), api.get("/requests/outgoing")]);
        setIncoming(i.data.requests || []);
        setOutgoing(o.data.requests || []);
        setLoading(false);
      }
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to load requests";
      setError(message);
      console.error("Load requests error:", err);
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [useDummyData]);

  const respond = async (id: string, action: "accepted" | "rejected", request: RequestItem) => {
    setResponding(id);
    try {
      if (useDummyData) {
        // Simulate API call with dummy data
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Update local state
        if (action === "accepted") {
          setIncoming(prev => prev.map(r => 
            r._id === id ? { ...r, status: 'accepted' } : r
          ));
          
          // Open scheduling modal after accepting
          setSelectedStudent({ 
            id: request.sender._id, 
            name: request.sender.name 
          });
          setShowScheduleModal(true);
        } else {
          setIncoming(prev => prev.map(r => 
            r._id === id ? { ...r, status: 'rejected' } : r
          ));
          alert("Request declined (Demo mode)");
        }
        setError("");
      } else {
        // Real API call
        await api.put(`/requests/${id}/respond`, { action });
        await load();
        
        if (action === "accepted") {
          // Open scheduling modal after accepting
          setSelectedStudent({ 
            id: request.sender._id, 
            name: request.sender.name 
          });
          setShowScheduleModal(true);
        }
      }
    } catch (err: any) {
      const message = err.response?.data?.message || `Failed to ${action} request`;
      setError(message);
      console.error("Respond to request error:", err);
    } finally {
      setResponding(null);
    }
  };

  const handleScheduleSession = async (sessionData: any) => {
    try {
      console.log("[Requests] Scheduling session with data:", sessionData);
      
      // Dispatch Redux action to add session to store
      const result = await dispatch(scheduleSession(sessionData)).unwrap();
      console.log("[Requests] Session scheduled successfully! Result:", result);
      
      setShowScheduleModal(false);
      setSelectedStudent(null);
      
      // Show success and navigate
      alert(`✅ Session scheduled with ${selectedStudent?.name}!\n\nCheck the Live Sessions page.`);
      navigate("/live-sessions");
    } catch (err: any) {
      const message = err || "Failed to schedule session";
      setError(message);
      console.error("[Requests] Schedule session error:", err);
      alert(`Failed to schedule: ${message}`);
    }
  };

  const pendingIncoming = incoming.filter(r => r.status === "pending");
  const pendingCount = pendingIncoming.length;

  return (
    <div className="page-container">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md font-display mb-2">
              Skill Exchange Requests
            </h1>
            <p className="text-body-lg text-ink/60">
              Manage your learning requests and opportunities
            </p>
          </div>
          {useDummyData && (
            <span className="badge-status-pending text-xs">
              🎭 Demo Mode
            </span>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiXCircle className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-tomato mb-1">Error</p>
            <p className="text-sm text-ink/70">{error}</p>
          </div>
          <button 
            onClick={() => setError("")}
            className="text-ink/40 hover:text-ink/60 transition-colors"
          >
            <HiX className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="nav-tabs">
          <button
            onClick={() => setActiveTab("incoming")}
            className={activeTab === "incoming" ? "nav-tab-active" : "nav-tab"}
          >
            <HiInbox className="w-4 h-4" />
            Incoming
            {pendingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-tomato text-white text-xs font-semibold">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("outgoing")}
            className={activeTab === "outgoing" ? "nav-tab-active" : "nav-tab"}
          >
            <HiPaperAirplane className="w-4 h-4" />
            Sent by you
          </button>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="btn-glass btn-sm"
        >
          <HiRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className="skeleton w-12 h-12 rounded-xl" />
                <div className="flex-1">
                  <div className="skeleton h-4 w-48 mb-3" />
                  <div className="skeleton h-3 w-full mb-2" />
                  <div className="skeleton h-3 w-3/4" />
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
            <p className="empty-state-text">
              When students want to learn from you, their requests will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {incoming.map((r) => (
              <div 
                key={r._id} 
                className={`${
                  r.status === "pending" ? "card-request-pending" : 
                  r.status === "accepted" ? "card-request-accepted" : 
                  "card-request"
                } border-ink/10`}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-sage flex items-center justify-center font-display font-semibold text-white flex-shrink-0">
                    {r.sender.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-ink mb-1">{r.sender.name}</p>
                        <p className="text-sm text-ink/70">
                          Wants to learn <span className="font-semibold text-sage">{r.skillWanted}</span>
                          {r.skillOffered && (
                            <>
                              {" "}in exchange for{" "}
                              <span className="font-semibold text-tomato">{r.skillOffered}</span>
                            </>
                          )}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>

                    {r.message && (
                      <div className="glass-card-subtle p-3 mb-3 text-sm text-ink/70 italic">
                        "{r.message}"
                      </div>
                    )}

                    {/* Actions */}
                    {r.status === "pending" && (
                      <div className="flex gap-2 mt-3">
                        <button 
                          onClick={() => respond(r._id, "accepted", r)}
                          disabled={responding === r._id}
                          className="btn-sage btn-sm flex-1"
                        >
                          {responding === r._id ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <HiCheck className="w-4 h-4" />
                              Accept & Schedule
                            </>
                          )}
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

                    {/* Show "Schedule Session" button for accepted requests */}
                    {r.status === "accepted" && (
                      <div className="mt-3">
                        <button 
                          onClick={() => {
                            setSelectedStudent({ 
                              id: r.sender._id, 
                              name: r.sender.name 
                            });
                            setShowScheduleModal(true);
                          }}
                          className="btn-primary btn-sm w-full"
                        >
                          <HiCalendar className="w-4 h-4" />
                          Schedule Session
                        </button>
                      </div>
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
            <p className="empty-state-text">
              Visit the marketplace to find mentors and send your first request
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {outgoing.map((r) => (
              <div 
                key={r._id} 
                className="glass-card p-5 hover:shadow-glass-lg transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-tomato flex items-center justify-center flex-shrink-0">
                    <HiArrowRight className="w-6 h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm text-ink/60 mb-1">Request sent to</p>
                        <p className="font-semibold text-ink">{r.receiver.name}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-sm text-ink/70">
                      Learning: <span className="font-semibold text-sage">{r.skillWanted}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Schedule Modal */}
      {showScheduleModal && selectedStudent && (
        <ScheduleSessionModal
          onClose={() => {
            setShowScheduleModal(false);
            setSelectedStudent(null);
          }}
          onSchedule={handleScheduleSession}
          preselectedStudentId={selectedStudent.id}
          preselectedStudentName={selectedStudent.name}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config = {
    pending: {
      icon: HiClock,
      className: "badge-status-pending",
      label: "Pending"
    },
    accepted: {
      icon: HiCheckCircle,
      className: "badge-status-active",
      label: "Accepted"
    },
    rejected: {
      icon: HiXCircle,
      className: "bg-red-100 text-red-700",
      label: "Declined"
    }
  };

  const { icon: Icon, className, label } = config[status as keyof typeof config] || {
    icon: HiClock,
    className: "badge-glass",
    label: status
  };

  return (
    <span className={`badge ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}
