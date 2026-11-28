import React from "react";
import { useNavigate } from "react-router-dom";
import { HiCalendar, HiClock, HiUser, HiAcademicCap } from "react-icons/hi";

interface SessionCardProps {
  session: any;
  onCancel?: () => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, onCancel }) => {
  const navigate = useNavigate();
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return "badge-status-pending";
      case "ongoing":
        return "badge-status-active";
      case "completed":
        return "badge-status-completed";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "badge-glass";
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const handleCardClick = () => {
    if (session.status === "scheduled" || session.status === "ongoing") {
      navigate(`/live-session/${session._id}`);
    }
  };

  return (
    <div 
      onClick={handleCardClick}
      className="glass-card p-6 hover:shadow-glass-lg transition-all duration-300 cursor-pointer group"
    >
      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <span className={`badge ${getStatusBadge(session.status)}`}>
          {getStatusLabel(session.status)}
        </span>
        {session.skill && (
          <span className="badge badge-glass text-xs">
            <HiAcademicCap className="w-3 h-3" />
            {session.skill.title}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-headline-md font-display text-ink mb-2 line-clamp-2 group-hover:text-sage transition-colors">
        {session.title}
      </h3>

      {/* Description */}
      {session.description && (
        <p className="text-sm text-ink/70 mb-4 line-clamp-2">
          {session.description}
        </p>
      )}

      {/* Student/Instructor Info */}
      <div className="glass-card-subtle p-3 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-sage flex items-center justify-center font-display font-semibold text-white flex-shrink-0">
          {session.student?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "ST"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="label-micro text-ink/50">
            {session.instructor ? "Teaching" : "Learning with"}
          </p>
          <p className="text-sm font-semibold text-ink truncate">
            {session.student?.name || session.instructor?.name || "Student"}
          </p>
        </div>
      </div>

      {/* Time Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-ink/70">
          <HiCalendar className="w-4 h-4 text-sage" />
          <span>
            {new Date(session.scheduledStartTime).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-ink/70">
          <HiClock className="w-4 h-4 text-sage" />
          <span>
            {new Date(session.scheduledStartTime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            })}
          </span>
        </div>
      </div>

      {/* Duration if completed */}
      {session.duration && (
        <div className="mb-4">
          <p className="label-micro text-ink/50 mb-1">Duration</p>
          <p className="text-sm text-ink font-medium">{session.duration} minutes</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4 pt-4 border-t border-ink/10">
        {session.status === "scheduled" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/live-session/${session._id}`);
            }}
            className="flex-1 btn-primary"
          >
            Join Session
          </button>
        )}
        {session.status === "ongoing" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/live-session/${session._id}`);
            }}
            className="flex-1 btn-sage"
          >
            Continue
          </button>
        )}
        {session.status === "completed" && session.feedback && (
          <div className="flex-1 glass-card-subtle text-center py-2">
            <span className="text-sm text-ink/70">Rating: </span>
            <span className="text-sm font-semibold text-sage">{session.feedback.rating}/5 ⭐</span>
          </div>
        )}
        {session.status === "scheduled" && onCancel && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancel();
            }}
            className="btn-ghost"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default SessionCard;
