const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const Session = require("../models/Session");
const Request = require("../models/Request");
const Notification = require("../models/Notification");

// @route POST /api/sessions   (created from an accepted request)
const scheduleSession = asyncHandler(async (req, res) => {
  const { requestId, scheduledAt, durationMinutes, timezone } = req.body;
  const request = await Request.findById(requestId);
  if (!request || request.status !== "accepted") {
    res.status(400);
    throw new Error("Request must exist and be accepted before scheduling a session");
  }

  // Conflict detection: mentor cannot have two overlapping sessions
  const start = new Date(scheduledAt);
  const end = new Date(start.getTime() + (durationMinutes || 60) * 60000);
  const overlapping = await Session.findOne({
    mentor: request.receiver,
    status: "scheduled",
    scheduledAt: { $lt: end },
    $expr: { $gt: [{ $add: ["$scheduledAt", { $multiply: ["$durationMinutes", 60000] }] }, start] },
  });
  if (overlapping) {
    res.status(409);
    throw new Error("Mentor already has a session scheduled in this time slot");
  }

  const session = await Session.create({
    request: request._id,
    mentor: request.receiver,
    student: request.sender,
    skill: request.skillWanted,
    scheduledAt: start,
    durationMinutes: durationMinutes || 60,
    timezone: timezone || "UTC",
    meetingRoomId: crypto.randomBytes(6).toString("hex"),
  });

  await Notification.create([
    { user: request.sender, type: "session", title: "Session scheduled", body: `${request.skillWanted} session confirmed`, link: "/sessions" },
    { user: request.receiver, type: "session", title: "Session scheduled", body: `${request.skillWanted} session confirmed`, link: "/sessions" },
  ]);

  res.status(201).json({ success: true, session });
});

// @route GET /api/sessions/mine
const mySessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find({
    $or: [{ mentor: req.user._id }, { student: req.user._id }],
  })
    .populate("mentor", "name avatar")
    .populate("student", "name avatar")
    .sort("scheduledAt");
  res.json({ success: true, sessions });
});

// @route PUT /api/sessions/:id/status  { status }
const updateSessionStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  const isParticipant = [String(session.mentor), String(session.student)].includes(String(req.user._id));
  if (!isParticipant) {
    res.status(403);
    throw new Error("Not authorized for this session");
  }
  session.status = status;
  await session.save();
  res.json({ success: true, session });
});

// @route PUT /api/sessions/:id/attendance   (called on video-room join)
const markAttendance = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (String(session.mentor) === String(req.user._id)) session.attendance.mentorJoined = true;
  if (String(session.student) === String(req.user._id)) session.attendance.studentJoined = true;
  await session.save();
  res.json({ success: true, session });
});

module.exports = { scheduleSession, mySessions, updateSessionStatus, markAttendance };
