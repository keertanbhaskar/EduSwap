const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true, index: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skill: { type: String, required: true, trim: true, maxlength: 100 },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 60, min: 15, max: 480 },
    timezone: { type: String, default: "UTC", trim: true },
    meetingRoomId: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["scheduled", "in-progress", "completed", "cancelled", "no-show"],
      default: "scheduled",
      index: true,
    },
    attendance: {
      mentorJoined: { type: Boolean, default: false },
      studentJoined: { type: Boolean, default: false },
      mentorJoinedAt: { type: Date },
      studentJoinedAt: { type: Date },
    },
    completion: {
      startedAt: { type: Date },
      completedAt: { type: Date },
      actualDurationMinutes: { type: Number },
    },
    notesUrl: { type: String, default: "", trim: true },
    recordingUrl: { type: String, default: "", trim: true },
    
    // Soft delete support
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    
    // Assignment tracking for accountability
    assignmentsCompleted: { type: Number, default: 0 },
    assignmentsTotal: { type: Number, default: 0 },
  },
  { 
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// Compound indexes for performance
sessionSchema.index({ mentor: 1, scheduledAt: 1, status: 1 });
sessionSchema.index({ student: 1, scheduledAt: 1, status: 1 });
sessionSchema.index({ mentor: 1, student: 1, scheduledAt: 1 });
sessionSchema.index({ status: 1, scheduledAt: 1 }); // For upcoming sessions
sessionSchema.index({ isDeleted: 1, scheduledAt: -1 });

// Prevent double-booking (same mentor at same time)
sessionSchema.index(
  { mentor: 1, scheduledAt: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['scheduled', 'in-progress'] },
      isDeleted: false,
    }
  }
);

// Virtual for checking if session can be started
sessionSchema.virtual('canStart').get(function() {
  if (this.status !== 'scheduled') return false;
  
  // Can start 10 minutes before scheduled time
  const canStartAt = new Date(this.scheduledAt);
  canStartAt.setMinutes(canStartAt.getMinutes() - 10);
  
  return new Date() >= canStartAt;
});

// Virtual for checking if session is overdue
sessionSchema.virtual('isOverdue').get(function() {
  if (this.status !== 'scheduled') return false;
  
  const overdueAt = new Date(this.scheduledAt);
  overdueAt.setMinutes(overdueAt.getMinutes() + this.durationMinutes + 30);
  
  return new Date() > overdueAt;
});

// Soft delete method
sessionSchema.methods.softDelete = async function(deletedBy) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  return this.save();
};

// Query helper
sessionSchema.query.active = function() {
  return this.where({ isDeleted: { $ne: true } });
};

// Static method for conflict detection
sessionSchema.statics.checkConflict = async function(mentorId, scheduledAt, durationMinutes, excludeSessionId = null) {
  const sessionStart = new Date(scheduledAt);
  const sessionEnd = new Date(sessionStart);
  sessionEnd.setMinutes(sessionEnd.getMinutes() + durationMinutes);

  const query = {
    mentor: mentorId,
    status: { $in: ['scheduled', 'in-progress'] },
    isDeleted: false,
    $or: [
      // New session starts during existing session
      {
        scheduledAt: { $lte: sessionStart },
        $expr: {
          $gte: [
            { $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] },
            sessionStart
          ]
        }
      },
      // New session ends during existing session
      {
        scheduledAt: { $lte: sessionEnd },
        $expr: {
          $gte: [
            { $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] },
            sessionEnd
          ]
        }
      },
      // Existing session is within new session
      {
        scheduledAt: { $gte: sessionStart, $lte: sessionEnd }
      }
    ]
  };

  if (excludeSessionId) {
    query._id = { $ne: excludeSessionId };
  }

  const conflicts = await this.find(query);
  return conflicts.length > 0 ? conflicts : null;
};

module.exports = mongoose.model("Session", sessionSchema);
