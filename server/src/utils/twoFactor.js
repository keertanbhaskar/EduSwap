const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const crypto = require('crypto');

/**
 * Generate TOTP secret for 2FA
 */
function generateTOTPSecret(userName, issuer = 'EduSwap') {
  const secret = speakeasy.generateSecret({
    name: `${issuer} (${userName})`,
    issuer,
    length: 32,
  });

  return {
    secret: secret.base32,
    otpauthUrl: secret.otpauth_url,
  };
}

/**
 * Generate QR code data URL for TOTP setup
 */
async function generateQRCode(otpauthUrl) {
  try {
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);
    return qrCodeDataUrl;
  } catch (error) {
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Verify TOTP token
 */
function verifyTOTP(secret, token, window = 1) {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window, // Allow 1 time step before/after for clock drift
  });
}

/**
 * Generate backup codes for 2FA
 */
function generateBackupCodes(count = 10) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    codes.push(code);
  }
  return codes;
}

/**
 * Hash backup code for storage
 */
function hashBackupCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

/**
 * Verify backup code against stored hashes
 */
function verifyBackupCode(code, hashedCodes) {
  const hashedInput = hashBackupCode(code);
  return hashedCodes.includes(hashedInput);
}

module.exports = {
  generateTOTPSecret,
  generateQRCode,
  verifyTOTP,
  generateBackupCodes,
  hashBackupCode,
  verifyBackupCode,
};
