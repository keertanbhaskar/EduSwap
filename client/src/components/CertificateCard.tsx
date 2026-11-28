import { HiAcademicCap, HiBadgeCheck, HiDownload, HiCalendar } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

export default function CertificateCard({ cert }: { cert: any }) {
  const navigate = useNavigate();
  
  const handleDownload = () => {
    // Navigate to certificate generation page with this certificate's data
    const params = new URLSearchParams({
      studentName: cert.recipient?.name || cert.student?.name || 'Student Name',
      courseName: cert.skill || 'Course',
      skill: cert.skill || 'Skill',
      hours: '40', // Default hours
      certificateId: cert.verificationCode || cert._id,
    });
    
    navigate(`/generate-certificate?${params.toString()}`);
  };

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
        onClick={handleDownload}
        className="btn-primary w-full"
      >
        <HiDownload className="w-4 h-4" />
        Download Certificate
      </button>
    </div>
  );
}
