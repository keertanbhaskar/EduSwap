const mongoose = require("mongoose");

// A skill-exchange request: sender wants to learn `skillWanted` from receiver,
// and optionally offers `skillOffered` in return (peer-to-peer swap).
const requestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skillWanted: { type: String, required: true, trim: true, maxlength: 100 },
    skillOffered: { type: String, default: "", trim: true, maxlength: 100 },
    message: { type: String, default: "", maxlength: 1000, trim: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled", "expired"],
      default: "pending",
      index: true,
    },
    expiresAt: { type: Date, index: true }, // Auto-expire pending requests after 30 days
    
    // Soft delete support
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { 
    timestamps: true,
    // Add optimistic concurrency control
    optimisticConcurrency: true,
  }
);

// Compound indexes for common queries
requestSchema.index({ sender: 1, status: 1, createdAt: -1 });
requestSchema.index({ receiver: 1, status: 1, createdAt: -1 });
requestSchema.index({ sender: 1, receiver: 1, status: 1 });
requestSchema.index({ status: 1, expiresAt: 1 }); // For expiry cleanup jobs
requestSchema.index({ isDeleted: 1, createdAt: -1 }); // For soft delete queries

// Prevent duplicate pending requests
requestSchema.index(
  { sender: 1, receiver: 1, skillWanted: 1, status: 1 },
  { 
    unique: true,
    partialFilterExpression: { 
      status: 'pending',
      isDeleted: false,
    }
  }
);

// Pre-save middleware to set expiry
requestSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    // Pending requests expire after 30 days
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

// Soft delete method
requestSchema.methods.softDelete = async function(deletedBy) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  return this.save();
};

// Query helper to exclude soft-deleted records
requestSchema.query.active = function() {
  return this.where({ isDeleted: { $ne: true } });
};

// Static method for safe status updates with validation
requestSchema.statics.updateStatus = async function(requestId, newStatus, userId) {
  const request = await this.findOne({ _id: requestId, isDeleted: false });
  
  if (!request) {
    throw new Error('Request not found');
  }

  // Validate status transitions
  const validTransitions = {
    pending: ['accepted', 'rejected', 'cancelled', 'expired'],
    accepted: ['cancelled'],
    rejected: [],
    cancelled: [],
    expired: [],
  };

  if (!validTransitions[request.status].includes(newStatus)) {
    throw new Error(`Cannot transition from ${request.status} to ${newStatus}`);
  }

  request.status = newStatus;
  return request.save();
};

module.exports = mongoose.model("Request", requestSchema);
