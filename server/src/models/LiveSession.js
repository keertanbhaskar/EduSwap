const mongoose = require("mongoose");
const quizzes = require("../data/quizzes");

const liveSessionSchema = new mongoose.Schema(
  {
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      required: false,
    },
    language: { type: String },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      enum: ["scheduled", "ongoing", "completed", "cancelled"],
      default: "scheduled",
    },
    scheduledStartTime: {
      type: Date,
      required: true,
    },
    actualStartTime: {
      type: Date,
      required: false,
    },
    endTime: {
      type: Date,
      required: false,
    },
    duration: {
      type: Number,
      required: false, // in minutes
    },
    livekitRoomName: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
    },
    sessionNotes: {
      type: String,
      required: false,
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        required: false,
      },
      comments: {
        type: String,
        required: false,
      },
      givenBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
      },
    },
    sessionRecordingUrl: {
      type: String,
      required: false,
    },
    participants: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        joinedAt: Date,
        leftAt: Date,
      },
    ],
  },
  { timestamps: true }
);

// Show the taught language wherever the UI expects a skill
liveSessionSchema.set("toJSON", {
  transform: (doc, ret) => {
    if (ret.language && !ret.skill) ret.skill = { title: quizzes[ret.language]?.label ?? ret.language };
    return ret;
  },
});

// Index for finding sessions by instructor or student
liveSessionSchema.index({ instructor: 1, createdAt: -1 });
liveSessionSchema.index({ student: 1, createdAt: -1 });
liveSessionSchema.index({ status: 1 });
liveSessionSchema.index({ scheduledStartTime: 1 });

module.exports = mongoose.model("LiveSession", liveSessionSchema);
