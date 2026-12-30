const express = require("express");
const router = express.Router();

// Safe import — if anything is undefined we log and skip rather than crash
const authMiddleware = require("../middleware/auth");
const protect = authMiddleware.protect;

const ctrl = require("../controllers/moderationController");

// Guard: skip routes whose handler is not yet defined
function safe(fn) {
  if (typeof fn !== "function") {
    return (req, res) => res.status(501).json({ message: "Not implemented" });
  }
  return fn;
}

const { protectAdmin } = require("../middleware/adminAuth");

// User routes
router.post("/check-content", protect, safe(ctrl.checkContent));
router.post("/check-image",   protect, safe(ctrl.checkImage));
router.post("/report-user",   protect, safe(ctrl.reportUser));
router.get( "/my-status",     protect, safe(ctrl.checkUserStatus));

// Admin routes
router.get(  "/reports",              protectAdmin, safe(ctrl.getAllReports));
router.get(  "/reports/user/:userId", protectAdmin, safe(ctrl.getUserReports));
router.patch("/reports/:reportId",    protectAdmin, safe(ctrl.updateReport));
router.get(  "/blocked-users",        protectAdmin, safe(ctrl.getBlockedUsers));
router.post( "/unblock-user/:userId", protectAdmin, safe(ctrl.unblockUser));

module.exports = router;
