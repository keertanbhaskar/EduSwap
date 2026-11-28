const crypto = require('crypto');

/**
 * Generate a 6-digit OTP code
 */
function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Generate OTP with expiry (15 minutes default)
 */
function generateOTPWithExpiry(minutes = 15) {
  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + minutes * 60 * 1000);
  return { otp, expiresAt };
}

/**
 * Verify OTP code and expiry
 */
function verifyOTP(storedOTP, storedExpiry, providedOTP) {
  if (!storedOTP || !storedExpiry) {
    return { valid: false, reason: 'No OTP set' };
  }

  if (new Date() > new Date(storedExpiry)) {
    return { valid: false, reason: 'OTP expired' };
  }

  if (storedOTP !== providedOTP) {
    return { valid: false, reason: 'Invalid OTP' };
  }

  return { valid: true };
}

module.exports = {
  generateOTP,
  generateOTPWithExpiry,
  verifyOTP,
};
