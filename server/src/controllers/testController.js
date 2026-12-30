const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const quizzes = require("../data/quizzes");
const SkillTest = require("../models/SkillTest");
const User = require("../models/User");

const PASS_MARK = 8; // half or more of 15
const TIME_LIMIT_MS = 20 * 60 * 1000;
const RETRY_AFTER_MS = 24 * 60 * 60 * 1000;

const shuffle = (items) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const buildAttempt = (questions) => {
  const key = [];
  const paper = shuffle(questions).map(([text, ...options]) => {
    const mixed = shuffle(options);
    key.push(mixed.indexOf(options[0]));
    return { text, options: mixed };
  });
  return { paper, key };
};

const publicAttempt = (t) => ({
  attemptId: t._id,
  language: t.language,
  expiresAt: t.expiresAt,
  questions: t.questions.map((q) => ({ text: q.text, options: q.options })),
});

// GET /api/tests
exports.listTests = asyncHandler(async (req, res) => {
  const passed = new Set((req.user.verifiedSkills || []).map((s) => s.language));
  res.json({
    passMark: PASS_MARK,
    tests: Object.entries(quizzes).map(([id, q]) => ({
      id, label: q.label, total: q.questions.length, passed: passed.has(id),
    })),
  });
});

// POST /api/tests/:language/start
exports.startTest = asyncHandler(async (req, res) => {
  const { language } = req.params;
  if (!Object.hasOwn(quizzes, language)) return res.status(404).json({ message: "No test for this language" });
  if ((req.user.verifiedSkills || []).some((s) => s.language === language)) {
    return res.status(409).json({ message: "You already passed this test" });
  }

  const last = await SkillTest.findOne({ user: req.user._id, language }).sort({ createdAt: -1 });
  // Reopening the page resumes the same paper instead of drawing a new one
  if (last && !last.submittedAt && last.expiresAt > new Date()) return res.json(publicAttempt(last));
  if (last && Date.now() - last.createdAt.getTime() < RETRY_AFTER_MS) {
    return res.status(429).json({ message: "You can retake this test 24 hours after your last attempt" });
  }

  const { paper, key } = buildAttempt(quizzes[language].questions);
  const attempt = await SkillTest.create({
    user: req.user._id, language, questions: paper, key, expiresAt: new Date(Date.now() + TIME_LIMIT_MS),
  });
  res.status(201).json(publicAttempt(attempt));
});

// POST /api/tests/attempts/:attemptId/submit  { answers: [optionIndex, ...] }
exports.submitTest = asyncHandler(async (req, res) => {
  const { attemptId } = req.params;
  const { answers } = req.body;
  if (!mongoose.isValidObjectId(attemptId) || !Array.isArray(answers)) {
    return res.status(400).json({ message: "Invalid submission" });
  }
  const attempt = await SkillTest.findOne({ _id: attemptId, user: req.user._id }).select("+key");
  if (!attempt) return res.status(404).json({ message: "Test attempt not found" });
  if (attempt.submittedAt) return res.status(409).json({ message: "This attempt was already submitted" });
  if (Date.now() > attempt.expiresAt.getTime() + 60000) {
    return res.status(410).json({ message: "Time is up for this attempt" });
  }

  const score = attempt.key.reduce((total, correct, i) => total + (answers[i] === correct ? 1 : 0), 0);
  const passed = score >= PASS_MARK;
  Object.assign(attempt, { submittedAt: new Date(), score, passed });
  await attempt.save();

  if (passed) {
    const { label } = quizzes[attempt.language];
    await User.updateOne(
      { _id: req.user._id, "verifiedSkills.language": { $ne: attempt.language } },
      { $push: { verifiedSkills: { language: attempt.language, score, passedAt: new Date() } },
        $addToSet: { roles: "mentor" } }
    );
    await User.updateOne(
      { _id: req.user._id, "skillsOffered.name": { $ne: label } },
      { $push: { skillsOffered: { name: label, level: "intermediate", category: "Programming" } } }
    );
  }

  const user = await User.findById(req.user._id);
  res.json({ score, total: attempt.key.length, passMark: PASS_MARK, passed, user: user.toSafeJSON() });
});

exports.buildAttempt = buildAttempt;
