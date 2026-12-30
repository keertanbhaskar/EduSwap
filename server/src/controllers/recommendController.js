const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const quizzes = require("../data/quizzes");

const profile = (u) => ({
  id: String(u._id),
  name: u.name,
  skills_offered: (u.verifiedSkills || []).map((s) => quizzes[s.language]?.label).filter(Boolean),
  skills_wanted: (u.skillsWanted || []).map((s) => s.name),
  languages: u.languages || [],
  location: u.location || "",
  reputation_score: u.reputationScore || 0,
  past_sessions: u.totalSessionsCompleted || 0,
});

// Used when the AI service is off or asleep: wanted languages first, then rating
const fallback = (me, candidates) => {
  const wanted = new Set(me.skills_wanted.map((s) => s.toLowerCase()));
  return candidates
    .map((c) => {
      const matched = c.skills_offered.filter((s) => wanted.has(s.toLowerCase()));
      return {
        mentor_id: c.id,
        score: matched.length * 10 + c.reputation_score,
        reasons: matched.length ? [`Teaches ${matched.join(", ")}`] : [],
      };
    })
    .sort((a, b) => b.score - a.score);
};

// GET /api/users/recommended
exports.recommended = asyncHandler(async (req, res) => {
  const mentors = await User.find({
    _id: { $ne: req.user._id }, isActive: true, isBanned: false, "verifiedSkills.0": { $exists: true },
  }).limit(100);
  const me = profile(req.user);
  const candidates = mentors.map(profile);
  let recommendations = null;

  if (process.env.AI_SERVICE_URL && candidates.length) {
    try {
      const response = await fetch(`${process.env.AI_SERVICE_URL.replace(/\/$/, "")}/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requester: me, candidates, top_k: 20 }),
        signal: AbortSignal.timeout(4000),
      });
      if (response.ok) recommendations = (await response.json()).recommendations;
    } catch (e) {
      console.warn("[recommend] AI service unavailable:", e.message);
    }
  }

  res.json({
    source: recommendations ? "model" : "rules",
    recommendations: recommendations || fallback(me, candidates),
  });
});
