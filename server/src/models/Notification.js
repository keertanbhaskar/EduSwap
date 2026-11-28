const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["request", "session", "certificate", "system", "message", "reminder"],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, default: "", trim: true, maxlength: 1000 },
    link: { type: String, default: "", trim: true },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
    
    // Priority for sorting
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    
    // Expiry for auto-cleanup
    expiresAt: { type: Date, index: true },
    
    // Related entity for context
    relatedEntity: {
      entityType: { type: String, enum: ["request", "session", "certificate", "user", "message"] },
      entityId: { type: mongoose.Schema.Types.ObjectId },
    },
    
    // Soft delete support
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  { 
    timestamps: true,
  }
);

// Compound indexes for performance
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, isRead: 1 });
notificationSchema.index({ user: 1, isDeleted: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }); // For cleanup jobs

// Pre-save: Set default expiry (30 days)
notificationSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

// Mark as read
notificationSchema.methods.markAsRead = async function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    return this.save();
  }
  return this;
};

// Soft delete method
notificationSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Query helper
notificationSchema.query.active = function() {
  return this.where({ isDeleted: { $ne: true } });
};

// Static method to mark all as read for a user
notificationSchema.statics.markAllAsRead = async function(userId) {
  const now = new Date();
  return this.updateMany(
    { user: userId, isRead: false, isDeleted: false },
    { $set: { isRead: true, readAt: now } }
  );
};

// Static method to cleanup expired notifications
notificationSchema.statics.cleanupExpired = async function() {
  const result = await this.deleteMany({
    expiresAt: { $lt: new Date() }
  });
  return result.deletedCount;
};

module.exports = mongoose.model("Notification", notificationSchema);
