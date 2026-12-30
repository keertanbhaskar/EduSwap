const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const {
  protectAdmin,
  requireSuperAdmin,
  requirePermission,
} = require("../middleware/adminAuth");

// Public routes
router.post("/login", adminController.login);

// Protected routes - require admin authentication
router.use(protectAdmin); // All routes below require admin auth

// Dashboard
router.get("/dashboard/stats", adminController.getDashboardStats);
router.get("/activity", adminController.getActivityLog);

// User management
router.get(
  "/users",
  requirePermission("users", "view"),
  adminController.getUsers
);

router.get(
  "/users/:userId",
  requirePermission("users", "view"),
  adminController.getUserDetails
);

router.put(
  "/users/:userId/status",
  requirePermission("users", "edit"),
  adminController.updateUserStatus
);

router.delete(
  "/users/:userId",
  requirePermission("users", "delete"),
  requireSuperAdmin,
  adminController.deleteUser
);

// Session management
router.get(
  "/sessions",
  requirePermission("sessions", "view"),
  adminController.getSessions
);

router.post(
  "/sessions/:sessionId/cancel",
  requirePermission("sessions", "cancel"),
  adminController.cancelSession
);

// Request management
router.get(
  "/requests",
  requirePermission("requests", "view"),
  adminController.getRequests
);

// Certificate management
router.get(
  "/certificates",
  requirePermission("certificates", "view"),
  adminController.getCertificates
);

router.post(
  "/certificates",
  requirePermission("certificates", "issue"),
  adminController.issueCertificate
);

router.post(
  "/certificates/:certificateId/revoke",
  requirePermission("certificates", "revoke"),
  adminController.revokeCertificate
);

// Admin management (super admin only)
router.post(
  "/create",
  requireSuperAdmin,
  adminController.createAdmin
);

module.exports = router;
