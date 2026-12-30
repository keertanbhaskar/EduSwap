const mongoose = require("mongoose");

// One attempt at a teaching test. `key` holds the correct option per question and is never sent out.
const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    language: { type: String, required: true },
    questions: [{ _id: false, text: String, options: [String] }],
    key: { type: [Number], select: false },
    expiresAt: { type: Date, required: true },
    submittedAt: Date,
    score: Number,
    passed: Boolean,
  },
  { timestamps: true }
);
schema.index({ user: 1, language: 1, createdAt: -1 });

module.exports = mongoose.model("SkillTest", schema);
