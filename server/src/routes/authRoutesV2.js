const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  register,
  verifyEmailOTP,
  resendOTP,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  setup2FA,
  enable2FA,
  disable2FA,
  getMe,
} = require("../controllers/authControllerV2");
const {
  googleAuth,
  linkGoogleAccount,
  unlinkGoogleAccount,
} = require("../controllers/oauthController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Aggressive rate limiting on sensitive auth endpoints
const strictAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per window
  standardHeaders: true,
  message: "Too many attempts. Please try again later.",
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
});

// ==================== REGISTRATION & EMAIL VERIFICATION ====================
router.post("/register", strictAuthLimiter, register);
router.post("/verify-otp", strictAuthLimiter, verifyEmailOTP);
router.post("/resend-otp", strictAuthLimiter, resendOTP);

// ==================== LOGIN & SESSION ====================
router.post("/login", strictAuthLimiter, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

// ==================== PASSWORD RESET ====================
router.post("/forgot-password", strictAuthLimiter, forgotPassword);
router.post("/reset-password/:token", strictAuthLimiter, resetPassword);

// ==================== GOOGLE OAUTH ====================
router.post("/google", authLimiter, googleAuth);
router.post("/google/link", protect, linkGoogleAccount);
router.post("/google/unlink", protect, unlinkGoogleAccount);

// ==================== 2FA / TOTP ====================
router.post("/2fa/setup", protect, setup2FA);
router.post("/2fa/enable", protect, strictAuthLimiter, enable2FA);
router.post("/2fa/disable", protect, strictAuthLimiter, disable2FA);

// ==================== USER INFO ====================
router.get("/me", protect, getMe);

module.exports = router;
