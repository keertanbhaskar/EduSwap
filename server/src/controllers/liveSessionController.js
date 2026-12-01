const asyncHandler = require("express-async-handler");
const { AccessToken } = require("livekit-server-sdk");
const LiveSession = require("../models/LiveSession");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const sendEmail = require("../utils/sendEmail");

const POPULATE_PARTICIPANTS = [
  { path: "instructor", select: "name email avatar" },
  { path: "student",    select: "name email avatar" },
  { path: "skill",      select: "title" },
];

// Generate LiveKit access token
// Note: livekit-server-sdk v2+ takes identity/name in the constructor options,
// and toJwt() is async and returns a Promise<string>.
const generateLiveKitToken = async (roomName, participantName, participantId) => {
  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    {
      identity: participantId,
      name: participantName,
      ttl: "10h",
    }
  );

  at.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  });

  return await at.toJwt();
};

// @desc    Schedule a new live session
// @route   POST /api/live-sessions
// @access  Private
exports.scheduleSession = asyncHandler(async (req, res) => {
  const { studentId, skillId, title, description, scheduledStartTime } =
    req.body;
  const instructorId = req.user._id;

  // Validate student exists
  const student = await User.findById(studentId);
  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  // Create unique room name
  const roomName = `session-${Date.now()}-${instructorId}`;

  const session = new LiveSession({
    instructor: instructorId,
    student: studentId,
    skill: skillId || null,
    title,
    description,
    scheduledStartTime,
    livekitRoomName: roomName,
  });

  await session.save();
  await session.populate([
    { path: "instructor", select: "name email avatar" },
    { path: "student", select: "name email avatar" },
    { path: "skill", select: "title" },
  ]);

  res.status(201).json({
    message: "Session scheduled successfully",
    session,
  });
});

// @desc    Get all live sessions for logged-in user
// @route   GET /api/live-sessions
// @access  Private
exports.getUserSessions = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { status, role } = req.query;

  let query = {
    $or: [{ instructor: userId }, { student: userId }],
  };

  if (status) {
    query.status = status;
  }

  const sessions = await LiveSession.find(query)
    .populate([
      { path: "instructor", select: "name email avatar" },
      { path: "student", select: "name email avatar" },
      { path: "skill", select: "title" },
    ])
    .sort({ scheduledStartTime: -1 });

  res.status(200).json({
    count: sessions.length,
    sessions,
  });
});

// @desc    Get a specific live session
// @route   GET /api/live-sessions/:sessionId
// @access  Private
exports.getSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user._id;

  const session = await LiveSession.findById(sessionId).populate([
    { path: "instructor", select: "name email avatar" },
    { path: "student", select: "name email avatar" },
    { path: "skill", select: "title" },
  ]);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  // Check if user is participant
  if (
    session.instructor.toString() !== userId.toString() &&
    session.student.toString() !== userId.toString()
  ) {
    return res.status(403).json({
      message: "You are not authorized to view this session",
    });
  }

  res.status(200).json(session);
});

// @desc    Get LiveKit token to join session
// @route   POST /api/live-sessions/:sessionId/token
// @access  Private
exports.getSessionToken = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user._id;
  const user = req.user;

  const session = await LiveSession.findById(sessionId);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  // Check if user is participant
  if (
    session.instructor.toString() !== userId.toString() &&
    session.student.toString() !== userId.toString()
  ) {
    return res.status(403).json({
      message: "You are not authorized to join this session",
    });
  }

  // Update session status if not already started
  if (session.status === "scheduled") {
    session.status = "ongoing";
    session.actualStartTime = new Date();
  }

  // Add participant to session
  const participantExists = session.participants.some(
    (p) => p.userId.toString() === userId.toString()
  );

  if (!participantExists) {
    session.participants.push({
      userId,
      joinedAt: new Date(),
    });
  }

  await session.save();

  // Generate LiveKit token
  const token = await generateLiveKitToken(
    session.livekitRoomName,
    user.name || user.email,
    userId.toString()
  );

  res.status(200).json({
    token,
    roomName: session.livekitRoomName,
    serverUrl: process.env.LIVEKIT_URL,
  });
});

// @desc    End a live session
// @route   POST /api/live-sessions/:sessionId/end
// @access  Private
exports.endSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user._id;

  const session = await LiveSession.findById(sessionId);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  // Only instructor can end session
  if (session.instructor.toString() !== userId.toString()) {
    return res.status(403).json({
      message: "Only the instructor can end this session",
    });
  }

  session.status = "completed";
  session.endTime = new Date();

  if (session.actualStartTime) {
    const durationMs = session.endTime - session.actualStartTime;
    session.duration = Math.floor(durationMs / 60000);
  }

  session.participants.forEach((participant) => {
    if (!participant.leftAt) participant.leftAt = new Date();
  });

  await session.save();
  await session.populate(POPULATE_PARTICIPANTS);

  // ── Auto-generate certificate for the student ───────────────────────────
  try {
    const skillTitle = session.skill?.title || "Skill Exchange";
    const cert = await Certificate.create({
      session:         session._id,
      student:         session.student._id,
      mentor:          session.instructor._id,
      recipient:       session.student._id,
      certificateType: "student",
      skill:           skillTitle,
    });
    sendEmail({
      to: session.student.email,
      subject: "🎓 Your EduSwap Certificate is ready!",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9f7f3;border-radius:12px;">
          <h2 style="color:#89B358;">Certificate Issued 🎓</h2>
          <p>Hi <strong>${session.student.name}</strong>, congratulations on completing
             <strong>${skillTitle}</strong> with <strong>${session.instructor.name}</strong>!</p>
          <p>Verification code: <strong style="font-size:20px;letter-spacing:2px;">${cert.verificationCode}</strong></p>
          <a href="${process.env.CLIENT_URL}/verify?code=${cert.verificationCode}"
             style="display:inline-block;margin-top:16px;padding:12px 28px;background:#89B358;color:#fff;border-radius:50px;text-decoration:none;font-weight:bold;">
            View Certificate
          </a>
        </div>
      `,
    }).catch(() => {});
  } catch (e) {
    console.error("[endSession] cert error:", e.message);
  }

  res.status(200).json({ message: "Session ended successfully", session });
});

// @desc    Cancel a live session
// @route   POST /api/live-sessions/:sessionId/cancel
// @access  Private
exports.cancelSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user._id;

  const session = await LiveSession.findById(sessionId);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  // Only instructor can cancel
  if (session.instructor.toString() !== userId.toString()) {
    return res.status(403).json({
      message: "Only the instructor can cancel this session",
    });
  }

  if (session.status !== "scheduled") {
    return res.status(400).json({
      message: "Only scheduled sessions can be cancelled",
    });
  }

  session.status = "cancelled";
  await session.save();

  res.status(200).json({
    message: "Session cancelled successfully",
    session,
  });
});

// @desc    Add feedback to a session
// @route   POST /api/live-sessions/:sessionId/feedback
// @access  Private
exports.addFeedback = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { rating, comments } = req.body;
  const userId = req.user._id;

  const session = await LiveSession.findById(sessionId);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  // Check if user is participant
  if (
    session.instructor.toString() !== userId.toString() &&
    session.student.toString() !== userId.toString()
  ) {
    return res.status(403).json({
      message: "You are not authorized to add feedback to this session",
    });
  }

  if (session.status !== "completed") {
    return res.status(400).json({
      message: "Feedback can only be added to completed sessions",
    });
  }

  session.feedback = {
    rating,
    comments,
    givenBy: userId,
  };

  await session.save();
  await session.populate([
    { path: "instructor", select: "name email profilePicture" },
    { path: "student", select: "name email profilePicture" },
  ]);

  res.status(200).json({
    message: "Feedback added successfully",
    session,
  });
});

// @desc    Get sessions for a specific instructor
// @route   GET /api/live-sessions/instructor/:instructorId
// @access  Private
exports.getInstructorSessions = asyncHandler(async (req, res) => {
  const { instructorId } = req.params;
  const { status } = req.query;

  let query = { instructor: instructorId };

  if (status) {
    query.status = status;
  }

  const sessions = await LiveSession.find(query)
    .populate([
      { path: "instructor", select: "name email avatar" },
      { path: "student", select: "name email avatar" },
      { path: "skill", select: "title" },
    ])
    .sort({ scheduledStartTime: -1 });

  res.status(200).json({
    count: sessions.length,
    sessions,
  });
});
