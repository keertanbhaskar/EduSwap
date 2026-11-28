const BlockedUser = require("../models/BlockedUser");

/**
 * Middleware to check if user is blocked
 * Prevents blocked users from accessing protected routes
 */
const checkBlocked = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const userId = req.user._id;

    // Check if user is blocked
    const blockedUser = await BlockedUser.findOne({
      userId,
      isActive: true,
    });

    if (!blockedUser) {
      return next();
    }

    // Check if temporary block has expired
    if (blockedUser.hasExpired()) {
      blockedUser.isActive = false;
      blockedUser.unblockReason = "Block period expired";
      blockedUser.unblockedAt = new Date();
      await blockedUser.save();
      return next();
    }

    // User is blocked
    return res.status(403).json({
      message: "Your account has been blocked",
      reason: blockedUser.reason,
      blockType: blockedUser.blockType,
      expiresAt: blockedUser.expiresAt,
      offenseCount: blockedUser.offenseCount,
      blocked: true,
    });
  } catch (error) {
    console.error("Check blocked middleware error:", error);
    // Don't block user on error, let them through
    next();
  }
};

module.exports = checkBlocked;
