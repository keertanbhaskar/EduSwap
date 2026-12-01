const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Review = require("../models/Review");

// @route GET /api/users/:id  (public profile)
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  const reviews = await Review.find({ reviewee: user._id })
    .populate("reviewer", "name avatar")
    .sort("-createdAt")
    .limit(20);

  res.json({ success: true, user: user.toSafeJSON(), reviews });
});

// @route PUT /api/users/me
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    "name", "bio", "college", "location", "languages", "avatar", "coverImage",
    "skillsOffered", "skillsWanted", "experience", "portfolio", "github",
    "linkedin", "resumeUrl",
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, user: user.toSafeJSON() });
});

// @route PUT /api/users/me/role  { activeRole: "mentor" | "student" }
// Enables dynamic role switching. Adding a new role to `roles` array happens
// automatically the first time a user switches into it.
const switchRole = asyncHandler(async (req, res) => {
  const { activeRole } = req.body;
  if (!["student", "mentor"].includes(activeRole)) {
    res.status(400);
    throw new Error("activeRole must be 'student' or 'mentor'");
  }
  const user = req.user;
  if (!user.roles.includes(activeRole)) user.roles.push(activeRole);
  user.activeRole = activeRole;
  await user.save();
  res.json({ success: true, user: user.toSafeJSON() });
});

// @route GET /api/users/search?skill=python&location=..&minRating=4
const searchMentors = asyncHandler(async (req, res) => {
  const { skill, level, location, minRating, language, page = 1, limit = 12 } = req.query;
  const filter = { roles: "mentor", isActive: true, isBanned: false };

  if (skill)     filter["skillsOffered.name"]  = { $regex: skill, $options: "i" };
  if (level)     filter["skillsOffered.level"] = level;
  if (location)  filter.location               = { $regex: location, $options: "i" };
  if (language)  filter.languages              = { $regex: language, $options: "i" };
  if (minRating) filter.reputationScore        = { $gte: Number(minRating) };

  const skip = (Number(page) - 1) * Number(limit);
  const [mentors, total] = await Promise.all([
    User.find(filter).select("-password").skip(skip).limit(Number(limit)).sort("-reputationScore"),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, mentors, total, page: Number(page), pages: Math.ceil(total / limit) });
});

module.exports = { getUserProfile, updateProfile, switchRole, searchMentors };
