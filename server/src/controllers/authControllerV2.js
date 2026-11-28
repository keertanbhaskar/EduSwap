const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { generateOTPWithExpiry, verifyOTP } = require("../utils/otp");
const {
  generateTOTPSecret,
  generateQRCode,
  verifyTOTP,
  generateBackupCodes,
  hashBackupCode,
  verifyBackupCode,
} = require("../utils/twoFactor");
const {
  generateAccessToken,
  generateRefreshToken,
  rotateRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require("../utils/generateTokens");
const {
  blacklistToken,
  isTokenBlacklisted,
  storeTokenFamily,
  checkTokenFamily,
  invalidateUserTokens,
} = require("../utils/redis");

// ==================== SCHEMAS ====================

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: "Password must contain uppercase, lowercase, and number",
  }),
  roles: z.array(z.enum(["student", "mentor"])).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  totpCode: z.string().optional(),
});

const verifyOTPSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

const resendOTPSchema = z.object({
  email: z.string().email(),
});

const forgotSchema = z.object({ 
  email: z.string().email() 
});

const resetSchema = z.object({ 
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: "Password must contain uppercase, lowercase, and number",
  }),
});

const enable2FASchema = z.object({
  totpCode: z.string().length(6),
});

const verify2FASchema = z.object({
  totpCode: z.string().length(6),
});

// ==================== REGISTRATION & OTP ====================

/**
 * @route   POST /api/auth/register
 * @desc    Register new user and send OTP for email verification
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.parse(req.body);

  const exists = await User.findOne({ email: parsed.email });
  if (exists) {
    res.status(409);
    throw new Error("An account with this email already exists");
  }

  // Generate OTP for email verification
  const { otp, expiresAt } = generateOTPWithExpiry(15); // 15 minutes

  const user = await User.create({
    name: parsed.name,
    email: parsed.email,
    password: parsed.password,
    roles: parsed.roles && parsed.roles.length ? parsed.roles : ["student"],
    activeRole: parsed.roles && parsed.roles.length ? parsed.roles[0] : "student",
    emailOTP: otp,
    emailOTPExpires: expiresAt,
  });

  // Send OTP email
  await sendEmail({
    to: user.email,
    subject: "Verify your EduSwap account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #9CAF88;">Welcome to EduSwap!</h2>
        <p>Hi ${user.name},</p>
        <p>Your verification code is:</p>
        <div style="background: #f7f5ef; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1F2A1C; border-radius: 8px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This code will expire in <strong>15 minutes</strong>.</p>
        <p>If you didn't create this account, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">EduSwap - Trade Skills, Not Money</p>
      </div>
    `,
  });

  // Don't issue tokens until email is verified
  res.status(201).json({ 
    success: true, 
    message: "Registration successful. Please verify your email with the OTP sent.",
    email: user.email,
    requiresVerification: true,
  });
});

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify email OTP and complete registration
 * @access  Public
 */
const verifyEmailOTP = asyncHandler(async (req, res) => {
  const { email, otp } = verifyOTPSchema.parse(req.body);

  const user = await User.findOne({ email }).select("+emailOTP +emailOTPExpires");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.isEmailVerified) {
    res.status(400);
    throw new Error("Email already verified");
  }

  const verification = verifyOTP(user.emailOTP, user.emailOTPExpires, otp);

  if (!verification.valid) {
    res.status(400);
    throw new Error(verification.reason);
  }

  // Mark email as verified
  user.isEmailVerified = true;
  user.emailOTP = undefined;
  user.emailOTPExpires = undefined;
  await user.save();

  // Now issue tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshCookie(res, refreshToken);

  // Store token family in Redis
  const decoded = jwt.decode(refreshToken);
  await storeTokenFamily(user._id.toString(), decoded.familyId, 7 * 24 * 60 * 60);

  res.json({ 
    success: true, 
    message: "Email verified successfully",
    user: user.toSafeJSON(), 
    accessToken,
  });
});

/**
 * @route   POST /api/auth/resend-otp
 * @desc    Resend OTP for email verification
 * @access  Public
 */
const resendOTP = asyncHandler(async (req, res) => {
  const { email } = resendOTPSchema.parse(req.body);

  const user = await User.findOne({ email });

  if (!user) {
    // Don't reveal if email exists
    return res.json({ success: true, message: "If that account exists, a new OTP was sent" });
  }

  if (user.isEmailVerified) {
    res.status(400);
    throw new Error("Email already verified");
  }

  // Generate new OTP
  const { otp, expiresAt } = generateOTPWithExpiry(15);
  user.emailOTP = otp;
  user.emailOTPExpires = expiresAt;
  await user.save();

  // Send OTP email
  await sendEmail({
    to: user.email,
    subject: "Your new EduSwap verification code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #9CAF88;">New Verification Code</h2>
        <p>Hi ${user.name},</p>
        <p>Your new verification code is:</p>
        <div style="background: #f7f5ef; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1F2A1C; border-radius: 8px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This code will expire in <strong>15 minutes</strong>.</p>
      </div>
    `,
  });

  res.json({ success: true, message: "If that account exists, a new OTP was sent" });
});

// ==================== LOGIN WITH 2FA ====================

/**
 * @route   POST /api/auth/login
 * @desc    Login with optional 2FA
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.parse(req.body);
  const user = await User.findOne({ email: parsed.email })
    .select("+password +twoFactorSecret +twoFactorBackupCodes +loginAttempts +lockUntil");

  // Check if account is locked
  if (user && user.isLocked) {
    res.status(423); // 423 Locked
    throw new Error(`Account locked due to too many failed login attempts. Try again later.`);
  }

  if (!user || !(await user.matchPassword(parsed.password))) {
    if (user) {
      await user.incLoginAttempts();
    }
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (user.isBanned) {
    res.status(403);
    throw new Error("This account has been suspended");
  }

  if (!user.isEmailVerified) {
    res.status(403);
    throw new Error("Please verify your email before logging in");
  }

  // If 2FA is enabled, require TOTP code
  if (user.twoFactorEnabled) {
    if (!parsed.totpCode) {
      return res.status(200).json({
        success: false,
        requires2FA: true,
        message: "Please provide your 2FA code",
      });
    }

    // Verify TOTP or backup code
    let isValid = verifyTOTP(user.twoFactorSecret, parsed.totpCode);

    if (!isValid) {
      // Try backup codes
      isValid = verifyBackupCode(parsed.totpCode, user.twoFactorBackupCodes || []);

      if (isValid) {
        // Remove used backup code
        const hashedCode = hashBackupCode(parsed.totpCode);
        user.twoFactorBackupCodes = user.twoFactorBackupCodes.filter(code => code !== hashedCode);
        await user.save();
      }
    }

    if (!isValid) {
      await user.incLoginAttempts();
      res.status(401);
      throw new Error("Invalid 2FA code");
    }
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();

  // Update last login info
  user.lastLoginAt = new Date();
  user.lastLoginIP = req.ip || req.connection.remoteAddress;
  await user.save();

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  setRefreshCookie(res, refreshToken);

  // Store token family in Redis
  const decoded = jwt.decode(refreshToken);
  await storeTokenFamily(user._id.toString(), decoded.familyId, 7 * 24 * 60 * 60);

  res.json({ 
    success: true, 
    user: user.toSafeJSON(), 
    accessToken,
  });
});

// ==================== TOKEN REFRESH WITH ROTATION ====================

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token with rotation and reuse detection
 * @access  Public (but requires valid refresh token cookie)
 */
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    res.status(401);
    throw new Error("No refresh token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    // Check if token is blacklisted
    if (await isTokenBlacklisted(decoded.tokenId)) {
      res.status(401);
      throw new Error("Token has been revoked");
    }

    // Check for token reuse (security breach detection)
    const familyExists = await checkTokenFamily(decoded.id, decoded.familyId);

    if (!familyExists) {
      // Token reuse detected! Invalidate all tokens for this user
      await invalidateUserTokens(decoded.id);
      await User.findByIdAndUpdate(decoded.id, {
        $inc: { refreshTokenVersion: 1 },
      });

      console.warn(`⚠️  Token reuse detected for user ${decoded.id}. All tokens invalidated.`);

      res.status(401);
      throw new Error("Token reuse detected. All sessions terminated for security.");
    }

    const user = await User.findById(decoded.id);
    if (!user || user.isBanned) {
      res.status(401);
      throw new Error("User no longer exists or is banned");
    }

    // Blacklist old token
    await blacklistToken(decoded.tokenId, 7 * 24 * 60 * 60);

    // Issue new tokens in same family (rotation)
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = rotateRefreshToken(user._id, decoded.familyId);
    setRefreshCookie(res, newRefreshToken);

    // Store new token in same family
    const newDecoded = jwt.decode(newRefreshToken);
    await storeTokenFamily(user._id.toString(), newDecoded.familyId, 7 * 24 * 60 * 60);

    res.json({ success: true, accessToken: newAccessToken });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      clearRefreshCookie(res);
      res.status(401);
      throw new Error("Refresh token expired. Please login again.");
    }
    throw err;
  }
});

// ==================== LOGOUT ====================

/**
 * @route   POST /api/auth/logout
 * @desc    Logout and blacklist refresh token
 * @access  Public
 */
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    try {
      const decoded = jwt.decode(token);
      if (decoded?.tokenId) {
        await blacklistToken(decoded.tokenId, 7 * 24 * 60 * 60);
      }
    } catch (err) {
      // Silently fail - still clear cookie
    }
  }

  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out successfully" });
});

// ==================== PASSWORD RESET ====================

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send password reset token
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body);
  const user = await User.findOne({ email });

  // Always respond with success to avoid email enumeration
  if (!user) {
    return res.json({ success: true, message: "If that account exists, a reset email was sent" });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000; // 15 minutes (reduced from 1 hour)
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: "Reset your EduSwap password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #E8412C;">Password Reset Request</h2>
        <p>Hi ${user.name},</p>
        <p>You requested to reset your password. Click the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #E8412C; color: white; padding: 14px 28px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>Or copy this link: <a href="${resetUrl}">${resetUrl}</a></p>
        <p><strong>This link expires in 15 minutes.</strong></p>
        <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">For security, password reset links expire quickly. If expired, request a new one.</p>
      </div>
    `,
  });

  res.json({ success: true, message: "If that account exists, a reset email was sent" });
});

/**
 * @route   POST /api/auth/reset-password/:token
 * @desc    Reset password with token
 * @access  Public
 */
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

  // Update password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  // Increment token version to invalidate all existing sessions
  user.refreshTokenVersion = (user.refreshTokenVersion || 0) + 1;

  await user.save();

  // Invalidate all existing refresh tokens
  await invalidateUserTokens(user._id.toString());

  res.json({ success: true, message: "Password reset successful. Please login with your new password." });
});

// ==================== 2FA / TOTP ====================

/**
 * @route   POST /api/auth/2fa/setup
 * @desc    Generate 2FA secret and QR code
 * @access  Private
 */
const setup2FA = asyncHandler(async (req, res) => {
  const user = req.user;

  if (user.twoFactorEnabled) {
    res.status(400);
    throw new Error("2FA is already enabled");
  }

  // Generate TOTP secret
  const { secret, otpauthUrl } = generateTOTPSecret(user.email);

  // Generate QR code
  const qrCode = await generateQRCode(otpauthUrl);

  // Store secret temporarily (not enabled until verified)
  user.twoFactorSecret = secret;
  await user.save();

  res.json({
    success: true,
    message: "Scan this QR code with your authenticator app",
    qrCode,
    secret, // Also provide manual entry key
  });
});

/**
 * @route   POST /api/auth/2fa/enable
 * @desc    Enable 2FA after verifying TOTP code
 * @access  Private
 */
const enable2FA = asyncHandler(async (req, res) => {
  const { totpCode } = enable2FASchema.parse(req.body);
  const user = await User.findById(req.user._id).select("+twoFactorSecret");

  if (!user.twoFactorSecret) {
    res.status(400);
    throw new Error("Please setup 2FA first");
  }

  if (user.twoFactorEnabled) {
    res.status(400);
    throw new Error("2FA is already enabled");
  }

  // Verify TOTP code
  const isValid = verifyTOTP(user.twoFactorSecret, totpCode);

  if (!isValid) {
    res.status(400);
    throw new Error("Invalid 2FA code");
  }

  // Generate backup codes
  const backupCodes = generateBackupCodes(10);
  const hashedBackupCodes = backupCodes.map(code => hashBackupCode(code));

  // Enable 2FA
  user.twoFactorEnabled = true;
  user.twoFactorBackupCodes = hashedBackupCodes;
  await user.save();

  res.json({
    success: true,
    message: "2FA enabled successfully",
    backupCodes, // Show these ONCE - user must save them
  });
});

/**
 * @route   POST /api/auth/2fa/disable
 * @desc    Disable 2FA
 * @access  Private
 */
const disable2FA = asyncHandler(async (req, res) => {
  const { totpCode } = verify2FASchema.parse(req.body);
  const user = await User.findById(req.user._id).select("+twoFactorSecret +twoFactorBackupCodes");

  if (!user.twoFactorEnabled) {
    res.status(400);
    throw new Error("2FA is not enabled");
  }

  // Verify TOTP or backup code before disabling
  let isValid = verifyTOTP(user.twoFactorSecret, totpCode);

  if (!isValid) {
    isValid = verifyBackupCode(totpCode, user.twoFactorBackupCodes || []);
  }

  if (!isValid) {
    res.status(400);
    throw new Error("Invalid 2FA code");
  }

  // Disable 2FA
  user.twoFactorEnabled = false;
  user.twoFactorSecret = undefined;
  user.twoFactorBackupCodes = undefined;
  await user.save();

  res.json({
    success: true,
    message: "2FA disabled successfully",
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  const userWithStatus = req.user.toSafeJSON();
  userWithStatus.twoFactorEnabled = req.user.twoFactorEnabled;
  
  res.json({ success: true, user: userWithStatus });
});

module.exports = {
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
};
