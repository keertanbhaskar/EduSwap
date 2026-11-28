const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportType: {
      type: String,
      enum: [
        "abusive_language",
        "inappropriate_image",
        "harassment",
        "spam",
        "other",
      ],
      required: true,
    },
    contentType: {
      type: String,
      enum: ["message", "profile", "session", "image", "video"],
      required: true,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false, // Optional - for specific message/content ID
    },
    content: {
      type: String, // The actual abusive content (censored)
      required: false,
    },
    detectedWords: [String], // List of detected abusive words
    reason: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "action_taken", "dismissed"],
      default: "pending",
    },
    adminNotes: String,
    actionTaken: {
      type: String,
      enum: ["none", "warning", "temporary_ban", "permanent_ban"],
      default: "none",
    },
    autoBlocked: {
      type: Boolean,
      default: false, // True if user was auto-blocked
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: Date,
  },
  { timestamps: true }
);

// Indexes
reportSchema.index({ reportedUser: 1, status: 1 });
reportSchema.index({ reportedBy: 1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ severity: 1, status: 1 });

module.exports = mongoose.model("Report", reportSchema);
