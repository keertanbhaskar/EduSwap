const asyncHandler = require("express-async-handler");
const Skill = require("../models/Skill");

// @route GET /api/skills?category=&difficulty=&search=
const listSkills = asyncHandler(async (req, res) => {
  const { category, difficulty, search } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (search) filter.$text = { $search: search };

  const skills = await Skill.find(filter).sort("-requestCount");
  res.json({ success: true, skills });
});

// @route GET /api/skills/trending
const trendingSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find().sort("-requestCount").limit(10);
  res.json({ success: true, skills });
});

// @route POST /api/skills  (admin only, or auto-created on first use)
const createSkill = asyncHandler(async (req, res) => {
  const { name, category, description, difficulty, tags } = req.body;
  const exists = await Skill.findOne({ name: new RegExp(`^${name}$`, "i") });
  if (exists) {
    res.status(409);
    throw new Error("Skill already exists");
  }
  const skill = await Skill.create({ name, category, description, difficulty, tags });
  res.status(201).json({ success: true, skill });
});

module.exports = { listSkills, trendingSkills, createSkill };
