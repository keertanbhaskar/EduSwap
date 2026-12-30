const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const skillSubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    category: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, minlength: 8, select: false }, // absent for OAuth-only users
    googleId: { type: String, select: false },
    avatar: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 500 },
    college: { type: String, default: "" },
    location: { type: String, default: "" },
    languages: [{ type: String }],

    // A user can be both mentor and student; roles is an array, activeRole is the current UI context.
    roles: { type: [String], enum: ["student", "mentor", "admin"], default: ["student"] },
    activeRole: { type: String, enum: ["student", "mentor", "admin"], default: "student" },

    skillsOffered: [skillSubSchema],
    skillsWanted: [skillSubSchema],

    experience: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },

    // Languages this user passed the teaching test for. Only the test sets this.
    verifiedSkills: [{ _id: false, language: String, score: Number, passedAt: Date }],

    reputationScore: { type: Number, default: 0, min: 0, max: 5 },
    totalSessionsCompleted: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },

    // 2FA / TOTP
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    twoFactorBackupCodes: { type: [String], select: false },

    // Account security
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    lastLoginAt: { type: Date },
    lastLoginIP: { type: String },

    // OTP for email verification (modern approach)
    emailOTP: { type: String, select: false },
    emailOTPExpires: { type: Date, select: false },

    // Refresh token family for rotation and reuse detection
    refreshTokenFamily: { type: String, select: false },
    refreshTokenVersion: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

// Virtual for checking if account is locked
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

userSchema.index({ "skillsOffered.name": 1 });
userSchema.index({ "skillsWanted.name": 1 });

// Hash password before save if it was modified
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

// Never leak sensitive fields in JSON responses
userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.emailVerificationToken;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.googleId;
  delete obj.twoFactorSecret;
  delete obj.twoFactorBackupCodes;
  delete obj.emailOTP;
  delete obj.emailOTPExpires;
  delete obj.refreshTokenFamily;
  delete obj.refreshTokenVersion;
  delete obj.loginAttempts;
  delete obj.lockUntil;
  return obj;
};

// Increment login attempts and lock account if threshold exceeded
userSchema.methods.incLoginAttempts = async function () {
  // If previous lock has expired, reset attempts
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };
  const maxAttempts = 5;
  const lockTime = 15 * 60 * 1000; // 15 minutes

  // Lock account after max attempts
  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }

  return this.updateOne(updates);
};

// Reset login attempts on successful login
userSchema.methods.resetLoginAttempts = async function () {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 },
  });
};

module.exports = mongoose.model("User", userSchema);
