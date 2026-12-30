const Report = require("../models/Report");
const BlockedUser = require("../models/BlockedUser");
const User = require("../models/User");
const {
  moderateContent,
  checkInappropriateImage,
  shouldAutoBlock,
  generateReportSummary,
} = require("../utils/contentModeration");
const { isToxic } = require("../utils/aiModeration");

/**
 * Check text content and auto-report if abusive
 */
exports.checkContent = async (req, res) => {
  try {
    const { text, contentType = "message", contentId } = req.body;
    const userId = req.user._id;

    if (!text) {
      return res.status(400).json({ message: "Text is required" });
    }

    // Moderate content
    const result = moderateContent(text);

    // Trained model catches abuse the keyword list misses (never triggers an auto-block)
    const modelFlagged = !result.isViolation && (await isToxic(text));

    // If violation detected
    if (result.isViolation || modelFlagged) {
      // Create report
      const report = await Report.create({
        reportedUser: userId,
        reportedBy: userId, // Self-reported by system
        reportType: result.abusive.isAbusive || modelFlagged ? "abusive_language" : "other",
        contentType,
        contentId,
        content: result.finalText, // Censored version
        detectedWords: result.abusive.detectedWords,
        reason: `Automatic detection: ${
          result.abusive.isAbusive || modelFlagged ? "Abusive language" : "Personal information"
        }`,
        severity: result.abusive.severity,
        autoBlocked: result.shouldBlock,
      });

      // Auto-block user if severe offense
      if (result.shouldBlock) {
        await blockUser(userId, {
          reason: `Auto-blocked: ${result.abusive.detectedWords.join(", ")}`,
          blockType: "permanent",
          severity: result.abusive.severity,
          violationType: "abusive_language",
        });
      }

      return res.status(200).json({
        allowed: false,
        blocked: result.shouldBlock,
        message: result.shouldBlock
          ? "Your account has been blocked due to inappropriate content"
          : "Your message contains inappropriate content and has been reported",
        report: {
          id: report._id,
          severity: result.abusive.severity,
        },
      });
    }

    // Content is clean
    res.json({
      allowed: true,
      blocked: false,
      message: "Content approved",
      censoredText: result.finalText,
    });
  } catch (error) {
    console.error("Content check error:", error);
    res.status(500).json({ message: "Content moderation failed" });
  }
};

/**
 * Report a user for inappropriate behavior
 */
exports.reportUser = async (req, res) => {
  try {
    const {
      reportedUserId,
      reportType,
      contentType,
      contentId,
      content,
      reason,
    } = req.body;
    const reporterId = req.user._id;

    // Validate
    if (!reportedUserId || !reportType || !contentType || !reason) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if user exists
    const reportedUser = await User.findById(reportedUserId);
    if (!reportedUser) {
      return res.status(404).json({ message: "Reported user not found" });
    }

    // Check if already blocked
    const isBlocked = await BlockedUser.findOne({
      userId: reportedUserId,
      isActive: true,
    });
    if (isBlocked) {
      return res
        .status(200)
        .json({ message: "User is already blocked", blocked: true });
    }

    // Moderate content if provided
    let moderationResult = null;
    if (content) {
      moderationResult = moderateContent(content);
    }

    // Determine severity
    const severity = moderationResult?.abusive.severity || "medium";

    // Create report
    const report = await Report.create({
      reportedUser: reportedUserId,
      reportedBy: reporterId,
      reportType,
      contentType,
      contentId,
      content: moderationResult?.finalText || content,
      detectedWords: moderationResult?.abusive.detectedWords || [],
      reason,
      severity,
      autoBlocked: false,
    });

    // Reports are unverified input, so an admin decides; never ban automatically.
    const blocked = false;

    res.status(201).json({
      message: blocked
        ? "User reported and blocked successfully"
        : "User reported successfully. Admin will review.",
      report: {
        id: report._id,
        severity,
      },
      blocked,
    });
  } catch (error) {
    console.error("Report user error:", error);
    res.status(500).json({ message: "Failed to report user" });
  }
};

/**
 * Check and report inappropriate image
 */
exports.checkImage = async (req, res) => {
  try {
    const { imageUrl, contentType = "image", contentId } = req.body;
    const userId = req.user._id;

    if (!imageUrl) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    // Check image (integrate with AI service)
    const result = await checkInappropriateImage(imageUrl);

    // If inappropriate
    if (result.isInappropriate) {
      // Create report
      const report = await Report.create({
        reportedUser: userId,
        reportedBy: userId, // System reported
        reportType: "inappropriate_image",
        contentType,
        contentId,
        content: imageUrl,
        reason: `Inappropriate image detected: ${result.labels.join(", ")}`,
        severity: result.shouldBlock ? "high" : "medium",
        autoBlocked: result.shouldBlock,
      });

      // Block if needed
      if (result.shouldBlock) {
        await blockUser(userId, {
          reason: "Auto-blocked: Inappropriate image",
          blockType: "permanent",
          severity: "high",
          violationType: "inappropriate_image",
        });
      }

      return res.status(200).json({
        allowed: false,
        blocked: result.shouldBlock,
        message: result.shouldBlock
          ? "Your account has been blocked due to inappropriate content"
          : "Image contains inappropriate content and has been reported",
        report: {
          id: report._id,
        },
      });
    }

    res.json({
      allowed: true,
      blocked: false,
      message: "Image approved",
    });
  } catch (error) {
    console.error("Image check error:", error);
    res.status(500).json({ message: "Image moderation failed" });
  }
};

/**
 * Get all reports (admin only)
 */
exports.getAllReports = async (req, res) => {
  try {
    const { status, severity, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;

    const reports = await Report.find(filter)
      .populate("reportedUser", "name email profilePicture")
      .populate("reportedBy", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Report.countDocuments(filter);

    res.json({
      reports,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error("Get reports error:", error);
    res.status(500).json({ message: "Failed to fetch reports" });
  }
};

/**
 * Get user's report history
 */
exports.getUserReports = async (req, res) => {
  try {
    const { userId } = req.params;

    const reports = await Report.find({ reportedUser: userId })
      .populate("reportedBy", "name email")
      .sort({ createdAt: -1 });

    // Generate summary
    const violations = reports.map((r) => ({
      type: r.reportType,
      severity: r.severity,
      date: r.createdAt,
    }));
    const summary = generateReportSummary(violations);

    res.json({
      reports,
      summary,
      totalReports: reports.length,
    });
  } catch (error) {
    console.error("Get user reports error:", error);
    res.status(500).json({ message: "Failed to fetch user reports" });
  }
};

/**
 * Update report status (admin only)
 */
exports.updateReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status, actionTaken, adminNotes } = req.body;
    const adminId = req.admin._id;

    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    // Update report
    report.status = status || report.status;
    report.actionTaken = actionTaken || report.actionTaken;
    report.adminNotes = adminNotes || report.adminNotes;
    report.reviewedBy = adminId;
    report.reviewedAt = new Date();
    await report.save();

    // If action taken, update user block status
    if (actionTaken && actionTaken !== "none") {
      const blockType =
        actionTaken === "permanent_ban" ? "permanent" : "temporary";
      const expiresAt =
        actionTaken === "temporary_ban"
          ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
          : null;

      await blockUser(report.reportedUser, {
        reason: `Admin action: ${actionTaken} - ${adminNotes || "No notes"}`,
        blockType,
        expiresAt,
        severity: report.severity,
        violationType: report.reportType,
      });
    }

    res.json({
      message: "Report updated successfully",
      report,
    });
  } catch (error) {
    console.error("Update report error:", error);
    res.status(500).json({ message: "Failed to update report" });
  }
};

/**
 * Get blocked users list (admin only)
 */
exports.getBlockedUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const blockedUsers = await BlockedUser.find({ isActive: true })
      .populate("userId", "name email profilePicture")
      .populate("blockedBy", "name")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await BlockedUser.countDocuments({ isActive: true });

    res.json({
      blockedUsers,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error("Get blocked users error:", error);
    res.status(500).json({ message: "Failed to fetch blocked users" });
  }
};

/**
 * Unblock a user (admin only)
 */
exports.unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const blockedUser = await BlockedUser.findOne({
      userId,
      isActive: true,
    });

    if (!blockedUser) {
      return res.status(404).json({ message: "User is not blocked" });
    }

    blockedUser.isActive = false;
    blockedUser.unblockReason = reason || "Unblocked by admin";
    blockedUser.unblockedAt = new Date();
    await blockedUser.save();

    res.json({
      message: "User unblocked successfully",
      blockedUser,
    });
  } catch (error) {
    console.error("Unblock user error:", error);
    res.status(500).json({ message: "Failed to unblock user" });
  }
};

/**
 * Check if current user is blocked
 */
exports.checkUserStatus = async (req, res) => {
  try {
    const userId = req.user._id;

    const blockedUser = await BlockedUser.findOne({
      userId,
      isActive: true,
    });

    if (!blockedUser) {
      return res.json({ blocked: false });
    }

    // Check if temporary block has expired
    if (blockedUser.hasExpired()) {
      blockedUser.isActive = false;
      blockedUser.unblockReason = "Block period expired";
      blockedUser.unblockedAt = new Date();
      await blockedUser.save();

      return res.json({ blocked: false });
    }

    res.json({
      blocked: true,
      reason: blockedUser.reason,
      blockType: blockedUser.blockType,
      expiresAt: blockedUser.expiresAt,
      offenseCount: blockedUser.offenseCount,
    });
  } catch (error) {
    console.error("Check user status error:", error);
    res.status(500).json({ message: "Failed to check user status" });
  }
};

/**
 * Helper function to block a user
 */
async function blockUser(userId, details) {
  const {
    reason,
    blockType = "permanent",
    expiresAt = null,
    severity = "medium",
    violationType = "other",
  } = details;

  // Check if already blocked
  let blockedUser = await BlockedUser.findOne({ userId });

  if (blockedUser) {
    // Update existing block
    blockedUser.isActive = true;
    blockedUser.offenseCount += 1;
    blockedUser.violations.push({
      type: violationType,
      severity,
      description: reason,
      date: new Date(),
    });
    if (blockType === "permanent") {
      blockedUser.blockType = "permanent";
      blockedUser.expiresAt = null;
    }
    blockedUser.reason = reason;
  } else {
    // Create new block
    blockedUser = new BlockedUser({
      userId,
      blockedBy: userId, // System block
      reason,
      blockType,
      expiresAt,
      offenseCount: 1,
      violations: [
        {
          type: violationType,
          severity,
          description: reason,
          date: new Date(),
        },
      ],
      isActive: true,
    });
  }

  await blockedUser.save();
  return blockedUser;
}

module.exports = exports;
