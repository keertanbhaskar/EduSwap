import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setUser } from "../store/authSlice";
import api from "../api/axios";
import {
  HiUser,
  HiMail,
  HiPlus,
  HiX,
  HiCheckCircle,
  HiLightningBolt,
  HiAcademicCap,
  HiStar,
  HiSave
} from "react-icons/hi";

interface SkillItem {
  name: string;
  level: string;
}

export default function Profile() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const [bio, setBio] = useState("");
  const [skillsOffered, setSkillsOffered] = useState<SkillItem[]>([]);
  const [skillsWanted, setSkillsWanted] = useState<SkillItem[]>([]);
  const [offeredName, setOfferedName] = useState("");
  const [offeredLevel, setOfferedLevel] = useState("intermediate");
  const [wantedName, setWantedName] = useState("");
  const [wantedLevel, setWantedLevel] = useState("intermediate");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setBio(user.bio || "");
    setSkillsOffered(user.skillsOffered || []);
    setSkillsWanted(user.skillsWanted || []);
  }, [user]);

  const addSkill = (skill: SkillItem, target: "offered" | "wanted") => {
    if (!skill.name.trim()) return;
    const normalized = { name: skill.name.trim(), level: skill.level };
    if (target === "offered") {
      setSkillsOffered((current) => {
        if (current.some((item) => item.name.toLowerCase() === normalized.name.toLowerCase())) return current;
        return [...current, normalized];
      });
      setOfferedName("");
    } else {
      setSkillsWanted((current) => {
        if (current.some((item) => item.name.toLowerCase() === normalized.name.toLowerCase())) return current;
        return [...current, normalized];
      });
      setWantedName("");
    }
  };

  const removeSkill = (name: string, target: "offered" | "wanted") => {
    if (target === "offered") {
      setSkillsOffered((current) => current.filter((item) => item.name !== name));
    } else {
      setSkillsWanted((current) => current.filter((item) => item.name !== name));
    }
  };

  const save = async () => {
    try {
      setError("");
      setLoading(true);
      const response = await api.put("/users/me", { bio, skillsOffered, skillsWanted });
      if (response.data?.user) {
        dispatch(setUser(response.data.user));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || "Failed to save profile";
      setError(message);
      console.error("Profile save error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "beginner": return "bg-blue-100 text-blue-700";
      case "intermediate": return "bg-amber-100 text-amber-700";
      case "advanced": return "bg-sage/20 text-sage-700";
      default: return "bg-ink/10 text-ink/70";
    }
  };

  return (
    <div className="page-container max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-display-sm md:text-display-md font-display mb-2">
          Your Profile
        </h1>
        <p className="text-body-lg text-ink/60">
          Manage your information and skills
        </p>
      </div>

      {/* Profile Card */}
      <div className="glass-card p-8 mb-6">
        {/* User Info Section */}
        <div className="flex items-start gap-6 mb-8 pb-8 border-b border-ink/10">
          <div className="w-20 h-20 rounded-xl bg-gradient-sage flex items-center justify-center font-display font-semibold text-white text-2xl flex-shrink-0">
            {user?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="text-headline-lg font-semibold text-ink mb-1">{user?.name}</h2>
                <div className="flex items-center gap-2 text-sm text-ink/60">
                  <HiMail className="w-4 h-4" />
                  {user?.email}
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50">
                <HiStar className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-semibold text-amber-700">
                  {(user?.reputationScore ?? 0).toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bio Section */}
        <div className="mb-8">
          <label className="label flex items-center gap-2 mb-3">
            <HiUser className="w-4 h-4" />
            About You
          </label>
          <textarea
            className="input-glass w-full resize-none min-h-[120px]"
            placeholder="Tell other learners about yourself, your experience, and what you're passionate about..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
          <p className="text-xs text-ink/50 mt-2">
            {bio.length} / 500 characters
          </p>
        </div>

        {/* Skills Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Skills Offered */}
          <section className="glass-card-subtle p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-xl bg-sage/10 flex items-center justify-center">
                <HiAcademicCap className="w-5 h-5 text-sage" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-ink">Skills You Offer</h3>
                <p className="text-xs text-ink/60">What you can teach</p>
              </div>
            </div>

            <div className="divider my-4" />

            {/* Skill Tags */}
            <div className="mb-4 min-h-[60px]">
              {skillsOffered.length === 0 ? (
                <p className="text-sm text-ink/50 text-center py-4">
                  Add skills you can teach
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skillsOffered.map((skill) => (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => removeSkill(skill.name, "offered")}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:opacity-70 ${getLevelColor(skill.level)}`}
                    >
                      {skill.name} • {skill.level}
                      <HiX className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add Skill Form */}
            <div className="space-y-2">
              <input
                className="input w-full text-sm"
                placeholder="e.g., Python, Guitar, French..."
                value={offeredName}
                onChange={(e) => setOfferedName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill({ name: offeredName, level: offeredLevel }, "offered");
                  }
                }}
              />
              <div className="flex gap-2">
                <select
                  className="input flex-1 text-sm"
                  value={offeredLevel}
                  onChange={(e) => setOfferedLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <button
                  type="button"
                  onClick={() => addSkill({ name: offeredName, level: offeredLevel }, "offered")}
                  className="btn-sage btn-sm"
                  disabled={!offeredName.trim()}
                >
                  <HiPlus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
          </section>

          {/* Skills Wanted */}
          <section className="glass-card-subtle p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-xl bg-tomato/10 flex items-center justify-center">
                <HiLightningBolt className="w-5 h-5 text-tomato" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-ink">Skills You Want</h3>
                <p className="text-xs text-ink/60">What you want to learn</p>
              </div>
            </div>

            <div className="divider my-4" />

            {/* Skill Tags */}
            <div className="mb-4 min-h-[60px]">
              {skillsWanted.length === 0 ? (
                <p className="text-sm text-ink/50 text-center py-4">
                  Add skills you want to learn
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skillsWanted.map((skill) => (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => removeSkill(skill.name, "wanted")}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:opacity-70 ${getLevelColor(skill.level)}`}
                    >
                      {skill.name} • {skill.level}
                      <HiX className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add Skill Form */}
            <div className="space-y-2">
              <input
                className="input w-full text-sm"
                placeholder="e.g., React, Photography, Spanish..."
                value={wantedName}
                onChange={(e) => setWantedName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill({ name: wantedName, level: wantedLevel }, "wanted");
                  }
                }}
              />
              <div className="flex gap-2">
                <select
                  className="input flex-1 text-sm"
                  value={wantedLevel}
                  onChange={(e) => setWantedLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <button
                  type="button"
                  onClick={() => addSkill({ name: wantedName, level: wantedLevel }, "wanted")}
                  className="btn-primary btn-sm"
                  disabled={!wantedName.trim()}
                >
                  <HiPlus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Save Button */}
        <div className="mt-8 pt-6 border-t border-ink/10">
          <div className="flex items-center justify-between">
            <div>
              {saved && (
                <div className="flex items-center gap-2 text-sage">
                  <HiCheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Changes saved successfully!</span>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 text-tomato">
                  <HiX className="w-5 h-5" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}
            </div>
            <button 
              onClick={save} 
              className="btn-primary" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <HiSave className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
