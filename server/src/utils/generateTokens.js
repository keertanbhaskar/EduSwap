const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
  });

/**
 * Generate refresh token with rotation support
 * Includes tokenId for blacklisting and familyId for reuse detection
 */
const generateRefreshToken = (userId, familyId = null) => {
  const tokenId = crypto.randomBytes(16).toString('hex');
  const family = familyId || crypto.randomBytes(16).toString('hex');

  return jwt.sign(
    { 
      id: userId,
      tokenId,
      familyId: family,
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );
};

/**
 * Generate a new refresh token in the same family (for rotation)
 */
const rotateRefreshToken = (userId, oldFamilyId) => {
  return generateRefreshToken(userId, oldFamilyId);
};

// Sends refresh token as an httpOnly, secure cookie (not accessible to JS -> mitigates XSS token theft)
const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth/refresh",
  });
};

/**
 * Clear refresh cookie on logout
 */
const clearRefreshCookie = (res) => {
  res.clearCookie("refreshToken", { 
    path: "/api/auth/refresh",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
};

module.exports = { 
  generateAccessToken, 
  generateRefreshToken, 
  rotateRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
};
