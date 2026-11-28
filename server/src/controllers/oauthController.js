const asyncHandler = require("express-async-handler");
const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const {
  generateAccessToken,
  generateRefreshToken,
  setRefreshCookie,
} = require("../utils/generateTokens");
const { storeTokenFamily } = require("../utils/redis");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * @route   POST /api/auth/google
 * @desc    Google OAuth login/register
 * @access  Public
 */
const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body; // ID token from Google Sign-In

  if (!credential) {
    res.status(400);
    throw new Error("Google credential is required");
  }

  try {
    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    if (!email) {
      res.status(400);
      throw new Error("Email not provided by Google");
    }

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      // User exists - update Google ID if not set
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }

      // Check if banned
      if (user.isBanned) {
        res.status(403);
        throw new Error("This account has been suspended");
      }

      // OAuth users are auto-verified
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        await user.save();
      }
    } else {
      // Create new user from Google account
      user = await User.create({
        name,
        email,
        googleId,
        avatar: picture || "",
        isEmailVerified: true, // Google accounts are pre-verified
        roles: ["student"],
        activeRole: "student",
        // No password for OAuth-only accounts
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    user.lastLoginIP = req.ip || req.connection.remoteAddress;
    await user.save();

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    setRefreshCookie(res, refreshToken);

    // Store token family
    const decoded = jwt.decode(refreshToken);
    await storeTokenFamily(user._id.toString(), decoded.familyId, 7 * 24 * 60 * 60);

    res.json({
      success: true,
      user: user.toSafeJSON(),
      accessToken,
      isNewUser: !user.googleId, // Indicate if this is first Google sign-in
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(400);
    throw new Error("Invalid Google credential");
  }
});

/**
 * @route   POST /api/auth/google/link
 * @desc    Link Google account to existing user
 * @access  Private
 */
const linkGoogleAccount = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    res.status(400);
    throw new Error("Google credential is required");
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email } = payload;

    // Verify email matches current user
    if (email !== req.user.email) {
      res.status(400);
      throw new Error("Google account email does not match your account");
    }

    // Check if Google ID already used by another account
    const existingUser = await User.findOne({ googleId, _id: { $ne: req.user._id } });
    if (existingUser) {
      res.status(409);
      throw new Error("This Google account is already linked to another user");
    }

    // Link Google account
    req.user.googleId = googleId;
    await req.user.save();

    res.json({
      success: true,
      message: "Google account linked successfully",
    });
  } catch (error) {
    console.error("Google link error:", error);
    res.status(400);
    throw new Error("Failed to link Google account");
  }
});

/**
 * @route   POST /api/auth/google/unlink
 * @desc    Unlink Google account
 * @access  Private
 */
const unlinkGoogleAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");

  if (!user.googleId) {
    res.status(400);
    throw new Error("No Google account linked");
  }

  // Ensure user has a password before unlinking OAuth
  if (!user.password) {
    res.status(400);
    throw new Error("Please set a password before unlinking Google account");
  }

  user.googleId = undefined;
  await user.save();

  res.json({
    success: true,
    message: "Google account unlinked successfully",
  });
});

module.exports = {
  googleAuth,
  linkGoogleAccount,
  unlinkGoogleAccount,
};
