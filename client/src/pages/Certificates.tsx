import { useEffect, useState } from "react";
import api from "../api/axios";
import CertificateCard from "../components/CertificateCard";
import {
  HiAcademicCap,
  HiBadgeCheck,
} from "react-icons/hi";

export default function Certificates() {
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        
        const { data } = await api.get("/certificates/mine");
        setCerts(data.certificates || []);
        setLoading(false);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load certificates");
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="glass-hero-tomato p-8 md:p-10 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md text-white mb-2 font-display flex items-center gap-3">
              <HiAcademicCap className="w-12 h-12" />
              My Certificates
            </h1>
            <p className="text-white/80 text-body-lg">
              Your achievements and verified skill completions
            </p>
          </div>
          <HiAcademicCap className="w-12 h-12 text-white/60 hidden md:block" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiBadgeCheck className="w-5 h-5 text-sage" />
            <p className="label-micro">Total Certificates</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{certs.length}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiAcademicCap className="w-5 h-5 text-tomato" />
            <p className="label-micro">Skills Mastered</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">
            {new Set(certs.map(c => c.skill)).size}
          </p>
        </div>
        <div className="glass-card p-5 hidden md:block">
          <div className="flex items-center gap-2 mb-2">
            <HiAcademicCap className="w-5 h-5 text-amber-500" />
            <p className="label-micro">Latest Award</p>
          </div>
          <p className="text-sm font-medium text-ink">
            {certs.length > 0 
              ? new Date(certs[0].issuedAt || certs[0].createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
              : "N/A"}
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato">
          <p className="text-sm text-tomato">{error}</p>
        </div>
      )}

      {/* Certificates Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-8">
              <div className="skeleton h-12 w-12 rounded-xl mx-auto mb-4" />
              <div className="skeleton h-6 w-40 mx-auto mb-3" />
              <div className="skeleton h-4 w-full mb-2" />
              <div className="skeleton h-4 w-3/4 mx-auto mb-4" />
              <div className="skeleton h-10 w-full rounded-pill" />
            </div>
          ))}
        </div>
      ) : certs.length === 0 ? (
        <div className="empty-state">
          <HiAcademicCap className="empty-state-icon" />
          <p className="empty-state-title">No certificates yet</p>
          <p className="empty-state-text">
            Complete sessions and courses to earn your first certificate
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certs.map((c) => (
            <CertificateCard key={c._id} cert={c} />
          ))}
        </div>
      )}
    </div>
  );
}
