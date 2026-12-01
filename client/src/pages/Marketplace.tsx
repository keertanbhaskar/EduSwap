import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  HiSearch, HiStar, HiLocationMarker, HiCheckCircle,
  HiUsers, HiLightningBolt, HiX,
} from "react-icons/hi";

interface Mentor {
  _id: string;
  name: string;
  location?: string;
  reputationScore: number;
  skillsOffered: { name: string; level: string }[];
  bio?: string;
}

export default function Marketplace() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  const fetchMentors = async (skillFilter = "", levelFilter = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/users/search", {
        params: {
          ...(skillFilter ? { skill: skillFilter } : {}),
          ...(levelFilter ? { level: levelFilter } : {}),
        },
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
  }, []);

  const sendRequest = async (receiverId: string, skillWanted: string) => {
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
    fetchMentors(skill, level);
  };

  const clearSearch = () => {
    setSkill("");
    setLevel("");
    setSelectedSkill("");
    fetchMentors();
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-display-sm md:text-display-md font-display mb-2">
          Skill Marketplace
        </h1>
        <p className="text-body-lg text-ink/60">
          Find a mentor teaching what you want to learn
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="glass-card-strong p-4 mb-6 border-l-4 border-l-tomato flex items-start gap-3">
          <HiX className="w-5 h-5 text-tomato mt-0.5 flex-shrink-0" />
          <p className="text-sm text-ink/70 flex-1">{error}</p>
          <button onClick={() => setError("")}>
            <HiX className="w-5 h-5 text-ink/40" />
          </button>
        </div>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
          <div className="search-bar flex-1">
            <HiSearch className="w-5 h-5 text-ink/40" />
            <input
              className="search-input"
              placeholder="Search by skill (e.g. Python, Guitar, French...)"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
            {selectedSkill && (
              <button type="button" onClick={clearSearch}
                className="px-3 py-1.5 rounded-pill bg-ink/10 text-xs font-medium text-ink/70 hover:bg-ink/20 transition-colors flex items-center gap-1">
                {selectedSkill} <HiX className="w-3 h-3" />
              </button>
            )}
          </div>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="input-glass sm:w-40"
          >
            <option value="">Any level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </div>
      </form>

      {/* Count */}
      <div className="flex items-center gap-2 text-sm text-ink/60 mb-6">
        <HiUsers className="w-5 h-5" />
        <span>
          {loading ? "Loading..." : `${mentors.length} mentor${mentors.length !== 1 ? "s" : ""} found`}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-ink/10" />
                <div className="flex-1">
                  <div className="h-4 w-32 bg-ink/10 rounded mb-2" />
                  <div className="h-3 w-24 bg-ink/10 rounded" />
                </div>
              </div>
              <div className="h-12 bg-ink/10 rounded mb-4" />
              <div className="h-9 w-full bg-ink/10 rounded-pill" />
            </div>
          ))}
        </div>
      ) : mentors.length === 0 ? (
        <div className="empty-state max-w-md mx-auto">
          <HiUsers className="empty-state-icon" />
          <p className="empty-state-title">No mentors found</p>
          <p className="empty-state-text">
            {selectedSkill
              ? `No mentors teaching "${selectedSkill}" yet.`
              : "No mentors available yet. Add skills to your profile to appear here!"}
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
                  {(m.reputationScore || 0).toFixed(1)}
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
                    <span className="badge-glass text-xs">+{m.skillsOffered.length - 3} more</span>
                  )}
                </div>
              </div>

              {/* Button */}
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
