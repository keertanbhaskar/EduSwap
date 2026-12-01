import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  HiSearch,
  HiStar,
  HiLocationMarker,
  HiCheckCircle,
  HiUsers,
  HiLightningBolt,
  HiX
} from "react-icons/hi";

interface Mentor {
  _id: string;
  name: string;
  avatar?: string;
  location?: string;
  reputationScore: number;
  skillsOffered: { name: string; level: string }[];
  bio?: string;
}

export default function Marketplace() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [skill, setSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  const fetchMentors = async (skillFilter = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/users/search", {
        params: skillFilter ? { skill: skillFilter } : {},
      });
      setMentors(data.mentors || data.users || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load mentors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [useDummyData]);

  const sendRequest = async (receiverId: string, skillWanted: string) => {
    if (!skillWanted || !skillWanted.trim()) {
      setError("Please select a skill to learn");
      return;
    }
    setRequesting(receiverId);
    try {
      await api.post("/requests", {
        receiverId,
        skillWanted,
        message: "Hi! I'd love to learn from you.",
      });
      alert("✅ Request sent successfully!");
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not send request");
    } finally {
      setRequesting(null);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedSkill(skill);
    fetchMentors(skill);
  };

  const clearSearch = () => {
    setSkill("");
    setSelectedSkill("");
    fetchMentors();
  };

  return (
    <div className="page-container">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md font-display mb-2">
              Skill Marketplace
            </h1>
            <p className="text-body-lg text-ink/60">
              Find a mentor teaching what you want to learn
            </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiX className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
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

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="search-bar max-w-3xl mx-auto">
          <HiSearch className="w-5 h-5 text-ink/40" />
          <input
            className="search-input"
            placeholder="Search by skill (e.g. Python, Guitar, French...)"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />
          {selectedSkill && (
            <button
              type="button"
              onClick={clearSearch}
              className="px-3 py-1.5 rounded-pill bg-ink/10 text-xs font-medium text-ink/70 hover:bg-ink/20 transition-colors flex items-center gap-1"
            >
              {selectedSkill}
              <HiX className="w-3 h-3" />
            </button>
          )}
          <button type="submit" className="btn-primary btn-sm">
            Search
          </button>
        </div>
      </form>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm text-ink/60">
          <HiUsers className="w-5 h-5" />
          <span>
            {loading ? "Loading..." : `${mentors.length} mentor${mentors.length !== 1 ? 's' : ''} found`}
          </span>
        </div>
      </div>

      {/* Mentors Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="skeleton w-14 h-14 rounded-full" />
                <div className="flex-1">
                  <div className="skeleton h-4 w-32 mb-2" />
                  <div className="skeleton h-3 w-24" />
                </div>
              </div>
              <div className="skeleton h-12 mb-4" />
              <div className="flex gap-2 mb-4">
                <div className="skeleton h-6 w-20 rounded-full" />
                <div className="skeleton h-6 w-24 rounded-full" />
              </div>
              <div className="skeleton h-9 w-full rounded-pill" />
            </div>
          ))}
        </div>
      ) : mentors.length === 0 ? (
        <div className="empty-state max-w-md mx-auto">
          <HiUsers className="empty-state-icon" />
          <p className="empty-state-title">No mentors found</p>
          <p className="empty-state-text">
            {selectedSkill 
              ? `No mentors teaching "${selectedSkill}" yet. Try a different search.`
              : "No mentors available at the moment. Check back later!"}
          </p>
          {selectedSkill && (
            <button onClick={clearSearch} className="btn-ghost mt-4">
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((m) => (
            <div key={m._id} className="card-mentor flex flex-col">
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <div className="h-14 w-14 rounded-xl bg-gradient-sage flex items-center justify-center font-display font-semibold text-white text-lg flex-shrink-0">
                  {m.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-ink mb-1 truncate">{m.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-ink/50">
                    <HiLocationMarker className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{m.location || "Location not set"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                  <HiStar className="w-3.5 h-3.5" />
                  {m.reputationScore.toFixed(1)}
                </div>
              </div>

              {/* Bio */}
              <p className="text-sm text-ink/60 mb-4 line-clamp-2 min-h-[2.5rem]">
                {m.bio || "No bio available yet."}
              </p>

              {/* Skills */}
              <div className="mb-5">
                <p className="label-micro mb-2">Skills offered</p>
                <div className="flex flex-wrap gap-2">
                  {m.skillsOffered.length > 0 ? (
                    m.skillsOffered.slice(0, 3).map((s) => (
                      <span key={s.name} className="badge-glass text-xs">
                        <HiCheckCircle className="w-3 h-3 text-sage" />
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-ink/40 italic">No skills listed</span>
                  )}
                  {m.skillsOffered.length > 3 && (
                    <span className="badge-glass text-xs">
                      +{m.skillsOffered.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <button
                disabled={requesting === m._id || m.skillsOffered.length === 0}
                onClick={() => {
                  if (m.skillsOffered.length === 0) {
                    setError("This mentor hasn't listed any skills yet");
                    return;
                  }
                  sendRequest(m._id, m.skillsOffered[0].name);
                }}
                className="btn-primary w-full mt-auto"
              >
                {requesting === m._id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <HiLightningBolt className="w-4 h-4" />
                    Request swap
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
