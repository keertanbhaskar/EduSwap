import React, { useState } from "react";
import api from "../api/axios";
import { HiX, HiExclamation, HiCheckCircle } from "react-icons/hi";

interface ReportUserModalProps {
  reportedUserId: string;
  reportedUserName: string;
  contentType: "message" | "profile" | "session" | "image" | "video";
  contentId?: string;
  content?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const ReportUserModal: React.FC<ReportUserModalProps> = ({
  reportedUserId,
  reportedUserName,
  contentType,
  contentId,
  content,
  onClose,
  onSuccess,
}) => {
  const [reportType, setReportType] = useState<string>("abusive_language");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const reportTypes = [
    { value: "abusive_language", label: "Abusive Language" },
    { value: "inappropriate_image", label: "Inappropriate Image" },
    { value: "harassment", label: "Harassment" },
    { value: "spam", label: "Spam" },
    { value: "other", label: "Other" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      alert("Please provide a reason for reporting");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/moderation/report-user", {
        reportedUserId,
        reportType,
        contentType,
        contentId,
        content,
        reason: reason.trim(),
      });

      setBlocked(response.data.blocked);
      setSubmitted(true);

      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }
    } catch (error: any) {
      console.error("Report user error:", error);
      alert(
        error.response?.data?.message ||
          "Failed to report user. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="glass-card max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <HiCheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-display-sm font-display text-ink mb-4">
            Report Submitted
          </h2>
          <p className="text-body text-ink/70 mb-6">
            {blocked
              ? "The user has been automatically blocked due to severe violation. Our admin team will review the report."
              : "Thank you for reporting. Our admin team will review this report and take appropriate action."}
          </p>
          <button onClick={onClose} className="btn-primary">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-tomato/20 flex items-center justify-center">
              <HiExclamation className="w-6 h-6 text-tomato" />
            </div>
            <h2 className="text-headline-lg font-display text-ink">
              Report User
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-ink/5 transition-colors"
          >
            <HiX className="w-5 h-5 text-ink/50" />
          </button>
        </div>

        {/* Warning */}
        <div className="glass-card-strong border-l-4 border-l-tomato p-4 mb-6">
          <p className="text-sm text-ink/80">
            <strong>Reporting {reportedUserName}</strong>
          </p>
          <p className="text-xs text-ink/60 mt-1">
            False reports may result in action against your account.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Report Type */}
          <div>
            <label className="label mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input-glass w-full"
              required
            >
              {reportTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reason */}
          <div>
            <label className="label mb-2">Reason *</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please describe what happened and why you're reporting this user..."
              rows={4}
              className="input-glass w-full resize-none"
              required
              maxLength={500}
            />
            <p className="text-xs text-ink/50 mt-1">
              {reason.length}/500 characters
            </p>
          </div>

          {/* Info */}
          <div className="glass-card-subtle p-3 text-xs text-ink/70">
            <p className="font-semibold mb-1">What happens next:</p>
            <ul className="list-disc ml-4 space-y-1">
              <li>Your report will be sent to our admin team</li>
              <li>Severe violations may result in automatic blocking</li>
              <li>Admin will review within 24 hours</li>
              <li>You'll be notified of the action taken</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-ghost"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary bg-tomato hover:bg-tomato/90"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportUserModal;
