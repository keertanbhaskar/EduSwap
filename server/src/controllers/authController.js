const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const {
  generateAccessToken,
  generateRefreshToken,
  setRefreshCookie,
} = require("../utils/generateTokens");

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8),
  roles: z.array(z.enum(["student", "mentor"])).optional(),
});

// @route POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.parse(req.body);

  const exists = await User.findOne({ email: parsed.email });
  if (exists) {
    res.status(409);
    throw new Error("An account with this email already exists");
  }

  const emailVerificationToken = crypto.randomBytes(32).toString("hex");

  const user = await User.create({
    name: parsed.name,
    email: parsed.email,
    password: parsed.password,
    roles: parsed.roles && parsed.roles.length ? parsed.roles : ["student"],
    activeRole: parsed.roles && parsed.roles.length ? parsed.roles[0] : "student",
    emailVerificationToken,
  });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${emailVerificationToken}`;
  
  // Try to send verification email, but don't block registration if it fails
  try {
    await sendEmail({
      to: user.email,
      subject: "Verify your EduSwap account",
      html: `<p>Hi ${user.name}, click <a href="${verifyUrl}">here</a> to verify your email.</p>`,
    });
  } catch (emailError) {
    console.error('Failed to send verification email:', emailError.message);
    // Continue with registration even if email fails
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshCookie(res, refreshToken);

  res.status(201).json({ success: true, user: user.toSafeJSON(), accessToken });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// @route POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.parse(req.body);
  const user = await User.findOne({ email: parsed.email }).select("+password");

  if (!user || !(await user.matchPassword(parsed.password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }
  if (user.isBanned) {
    res.status(403);
    throw new Error("This account has been suspended");
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshCookie(res, refreshToken);

  res.json({ success: true, user: user.toSafeJSON(), accessToken });
});

// @route POST /api/auth/refresh
// Reads the httpOnly refresh cookie and issues a new short-lived access token.
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    res.status(401);
    throw new Error("No refresh token provided");
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error("User no longer exists");
    }
    const accessToken = generateAccessToken(user._id);
    res.json({ success: true, accessToken });
  } catch (err) {
    res.status(401);
    throw new Error("Refresh token invalid or expired");
  }
});

// @route POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refreshToken", { path: "/api/auth/refresh" });
  res.json({ success: true, message: "Logged out" });
});

// @route GET /api/auth/verify-email/:token
const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ emailVerificationToken: req.params.token }).select(
    "+emailVerificationToken"
  );
  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired verification token");
  }
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save();
  res.json({ success: true, message: "Email verified successfully" });
});

const forgotSchema = z.object({ email: z.string().email() });

// @route POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body);
  const user = await User.findOne({ email });
  // Always respond 200 to avoid leaking which emails are registered
  if (!user) {
    return res.json({ success: true, message: "If that account exists, a reset email was sent" });
  }
  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  
  try {
    await sendEmail({
      to: user.email,
      subject: "Reset your EduSwap password",
      html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Expires in 1 hour.</p>`,
    });
  } catch (emailError) {
    console.error('Failed to send password reset email:', emailError.message);
  }

  res.json({ success: true, message: "If that account exists, a reset email was sent" });
});

const resetSchema = z.object({ password: z.string().min(8) });

// @route POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = resetSchema.parse(req.body);
  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired reset token");
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Password reset successful" });
});

// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getMe,
};
