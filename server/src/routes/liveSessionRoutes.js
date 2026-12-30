const express = require("express");
const {
  scheduleSession,
  getUserSessions,
  getSession,
  getSessionToken,
  endSession,
  cancelSession,
  addFeedback,
  getInstructorSessions,
  muteParticipant,
  removeParticipant,
} = require("../controllers/liveSessionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(protect);

// Schedule a new session
router.post("/", scheduleSession);

// Get user's sessions (both as instructor and student)
router.get("/", getUserSessions);

// Get instructor's sessions
router.get("/instructor/:instructorId", getInstructorSessions);

// Get specific session
router.get("/:sessionId", getSession);

// Get token to join session
router.post("/:sessionId/token", getSessionToken);

// End session (instructor only)
router.post("/:sessionId/end", endSession);

// Cancel session (instructor only)
router.post("/:sessionId/cancel", cancelSession);

// Add feedback to session
router.post("/:sessionId/feedback", addFeedback);

// Host controls during a call
router.post("/:sessionId/participants/:identity/mute", muteParticipant);
router.delete("/:sessionId/participants/:identity", removeParticipant);

module.exports = router;
