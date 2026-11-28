const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    tags: [{ type: String }],
    requestCount: { type: Number, default: 0 }, // used to compute "trending"
    isVerified: { type: Boolean, default: false }, // admin-verified taxonomy entry
  },
  { timestamps: true }
);

skillSchema.index({ name: "text", tags: "text" });

module.exports = mongoose.model("Skill", skillSchema);
