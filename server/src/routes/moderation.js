const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/auth");
const moderationController = require("../controllers/moderationController");

// User routes (authenticated users)
router.post("/check-content", protect, moderationController.checkContent);
router.post("/check-image", protect, moderationController.checkImage);
router.post("/report-user", protect, moderationController.reportUser);
router.get("/my-status", protect, moderationController.checkUserStatus);

// Admin routes
router.get("/reports", protect, admin, moderationController.getAllReports);
router.get(
  "/reports/user/:userId",
  protect,
  admin,
  moderationController.getUserReports
);
router.patch(
  "/reports/:reportId",
  protect,
  admin,
  moderationController.updateReport
);
router.get(
  "/blocked-users",
  protect,
  admin,
  moderationController.getBlockedUsers
);
router.post(
  "/unblock-user/:userId",
  protect,
  admin,
  moderationController.unblockUser
);

module.exports = router;
