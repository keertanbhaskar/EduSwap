const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: ["admin", "super_admin"],
      default: "admin",
    },
    permissions: {
      users: {
        view: { type: Boolean, default: true },
        create: { type: Boolean, default: false },
        edit: { type: Boolean, default: false },
        delete: { type: Boolean, default: false },
        ban: { type: Boolean, default: false },
      },
      sessions: {
        view: { type: Boolean, default: true },
        manage: { type: Boolean, default: false },
        cancel: { type: Boolean, default: false },
      },
      requests: {
        view: { type: Boolean, default: true },
        moderate: { type: Boolean, default: false },
      },
      certificates: {
        view: { type: Boolean, default: true },
        issue: { type: Boolean, default: false },
        revoke: { type: Boolean, default: false },
      },
      content: {
        moderate: { type: Boolean, default: false },
        delete: { type: Boolean, default: false },
      },
      reports: {
        view: { type: Boolean, default: true },
        resolve: { type: Boolean, default: false },
      },
      settings: {
        view: { type: Boolean, default: false },
        edit: { type: Boolean, default: false },
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
    },
    activityLog: [
      {
        action: String,
        target: String,
        targetId: mongoose.Schema.Types.ObjectId,
        details: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if admin is locked
adminSchema.methods.isLocked = function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Increment login attempts
adminSchema.methods.incLoginAttempts = async function () {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return await this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  const maxAttempts = 5;
  const lockTime = 2 * 60 * 60 * 1000; // 2 hours
  
  // Lock account after max attempts
  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked()) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }
  
  return await this.updateOne(updates);
};

// Reset login attempts
adminSchema.methods.resetLoginAttempts = async function () {
  return await this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 },
  });
};

// Log admin activity
adminSchema.methods.logActivity = async function (action, target, targetId, details) {
  this.activityLog.push({
    action,
    target,
    targetId,
    details,
    timestamp: new Date(),
  });
  
  // Keep only last 1000 activities
  if (this.activityLog.length > 1000) {
    this.activityLog = this.activityLog.slice(-1000);
  }
  
  await this.save();
};

// Check if admin has permission
adminSchema.methods.hasPermission = function (category, action) {
  if (this.role === "super_admin") {
    return true; // Super admin has all permissions
  }
  
  if (this.permissions[category] && this.permissions[category][action]) {
    return this.permissions[category][action];
  }
  
  return false;
};

module.exports = mongoose.model("Admin", adminSchema);
