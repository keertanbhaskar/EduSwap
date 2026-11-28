const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const moderationController = require("../controllers/moderationController");

const protect = auth.protect;
const adminOnly = auth.authorize("admin", "superadmin");

// ── User routes (any authenticated user) ──────────────────────────────────────
router.post("/check-content",  protect, moderationController.checkContent);
router.post("/check-image",    protect, moderationController.checkImage);
router.post("/report-user",    protect, moderationController.reportUser);
router.get( "/my-status",      protect, moderationController.checkUserStatus);

// ── Admin-only routes ─────────────────────────────────────────────────────────
router.get(  "/reports",                protect, adminOnly, moderationController.getAllReports);
router.get(  "/reports/user/:userId",   protect, adminOnly, moderationController.getUserReports);
router.patch("/reports/:reportId",      protect, adminOnly, moderationController.updateReport);
router.get(  "/blocked-users",          protect, adminOnly, moderationController.getBlockedUsers);
router.post( "/unblock-user/:userId",   protect, adminOnly, moderationController.unblockUser);

module.exports = router;
