import { HiAcademicCap, HiBadgeCheck, HiDownload, HiCalendar } from "react-icons/hi";
import { useState } from "react";
import CertificatePreview from "./CertificatePreview";

export default function CertificateCard({ cert }: { cert: any }) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="card-certificate group">
      {/* Icon */}
      <div className="w-16 h-16 rounded-xl bg-gradient-sage mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
        <HiAcademicCap className="w-10 h-10 text-white" />
      </div>

      {/* Skill Name */}
      <h3 className="font-display font-semibold text-headline-md text-ink mb-2">
        {cert.skill}
      </h3>

      {/* Certificate Type Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage/10 text-sage mb-4">
        <HiBadgeCheck className="w-4 h-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">
          {cert.certificateType || "student"}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-2 mb-6 text-left w-full max-w-xs mx-auto">
        <div className="flex items-start justify-between text-sm">
          <span className="text-ink/50">Recipient:</span>
          <span className="font-medium text-ink text-right">
            {cert.recipient?.name || cert.student?.name || "N/A"}
          </span>
        </div>
        <div className="flex items-start justify-between text-sm">
          <span className="text-ink/50">Verification:</span>
          <span className="font-mono text-xs text-ink/70 bg-ink/5 px-2 py-1 rounded">
            {cert.verificationCode?.slice(0, 8)}...
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink/50 flex items-center gap-1">
            <HiCalendar className="w-4 h-4" />
            Issued:
          </span>
          <span className="text-ink/70">
            {new Date(cert.issuedAt || cert.createdAt).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric' 
            })}
          </span>
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={() => setShowPreview(true)}
        className="btn-primary w-full"
      >
        <HiDownload className="w-4 h-4" />
        Download Certificate
      </button>
      {showPreview && (
        <div className="fixed inset-0 z-[60] overflow-auto bg-black/70 p-4">
          <button onClick={() => setShowPreview(false)} className="btn-ghost bg-white mb-3">Close</button>
          <CertificatePreview
            studentName={cert.recipient?.name || cert.student?.name || "Student"}
            courseName={cert.skill}
            skill={cert.skill}
            mentorName={cert.mentor?.name || "Instructor"}
            dateIssued={cert.issuedAt || cert.createdAt}
            certificateId={cert.verificationCode}
          />
        </div>
      )}
    </div>
  );
}
