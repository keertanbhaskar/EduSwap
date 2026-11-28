const mongoose = require("mongoose");

const blockedUserSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    blockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    blockType: {
      type: String,
      enum: ["temporary", "permanent"],
      default: "permanent",
    },
    expiresAt: Date, // For temporary blocks
    offenseCount: {
      type: Number,
      default: 1,
    },
    violations: [
      {
        type: {
          type: String,
          enum: [
            "abusive_language",
            "inappropriate_image",
            "harassment",
            "spam",
            "other",
          ],
        },
        date: {
          type: Date,
          default: Date.now,
        },
        severity: {
          type: String,
          enum: ["low", "medium", "high", "critical"],
        },
        description: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    unblockReason: String,
    unblockedAt: Date,
  },
  { timestamps: true }
);

// Indexes
blockedUserSchema.index({ userId: 1, isActive: 1 });
blockedUserSchema.index({ expiresAt: 1 }, { sparse: true });

// Check if block has expired
blockedUserSchema.methods.hasExpired = function () {
  if (this.blockType === "permanent") return false;
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

module.exports = mongoose.model("BlockedUser", blockedUserSchema);
