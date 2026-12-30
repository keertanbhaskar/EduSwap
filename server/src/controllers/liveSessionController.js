const asyncHandler = require("express-async-handler");
const { AccessToken, RoomServiceClient, TrackType } = require("livekit-server-sdk");
const mongoose = require("mongoose");
const LiveSession = require("../models/LiveSession");
const User = require("../models/User");
const Certificate = require("../models/Certificate");
const sendEmail = require("../utils/sendEmail");
const quizzes = require("../data/quizzes");

const POPULATE_PARTICIPANTS = [
  { path: "instructor", select: "name email avatar" },
  { path: "student",    select: "name email avatar" },
  { path: "skill",      select: "title" },
];

// Works for both raw ObjectIds and populated user documents
const idOf = (ref) => String(ref?._id || ref);
const isHost = (session, userId) => idOf(session.instructor) === String(userId);
const isParticipant = (session, userId) =>
  isHost(session, userId) || idOf(session.student) === String(userId);

const roomService = () =>
  new RoomServiceClient(
    process.env.LIVEKIT_URL.replace(/^ws/, "http"),
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET
  );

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
      ttl: "4h",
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
  const { studentId, language, title, description, scheduledStartTime } =
    req.body;
  const instructorId = req.user._id;

  if (String(studentId) === String(instructorId)) {
    return res.status(400).json({ message: "You cannot schedule a session with yourself" });
  }
  if (!mongoose.isValidObjectId(studentId)) {
    return res.status(400).json({ message: "Please select a student" });
  }

  // Validate student exists
  const student = await User.findById(studentId);
  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  if (!req.user.verifiedSkills?.some((s) => s.language === language)) {
    return res.status(403).json({ message: "Pass the test for this language before teaching it" });
  }
  if (!title || Number.isNaN(Date.parse(scheduledStartTime))) {
    return res.status(400).json({ message: "Title and start time are required" });
  }

  // Create unique room name
  const roomName = `session-${Date.now()}-${instructorId}`;

  const session = new LiveSession({
    instructor: instructorId,
    student: studentId,
    language,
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
  if (!isParticipant(session, userId)) {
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
  if (!isParticipant(session, userId)) {
    return res.status(403).json({
      message: "You are not authorized to join this session",
    });
  }

  if (session.status === "completed" || session.status === "cancelled") {
    return res.status(409).json({ message: `This session is ${session.status}` });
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

  if (session.status !== "ongoing" && session.status !== "scheduled") {
    return res.status(409).json({ message: `This session is already ${session.status}` });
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

  // Disconnect everyone still in the call. A room nobody joined does not exist, so ignore errors.
  await roomService()
    .deleteRoom(session.livekitRoomName)
    .catch((e) => console.warn("[endSession] deleteRoom:", e.message));

  // ── Auto-generate certificate for the student ───────────────────────────
  const studentJoined = session.participants.some((p) => idOf(p.userId) === idOf(session.student));
  if (studentJoined) await User.updateOne({ _id: idOf(session.instructor) }, { $inc: { totalSessionsCompleted: 1 } });
  let certificateIssued = false;
  if (studentJoined) try {
    const skillTitle = quizzes[session.language]?.label || session.skill?.title || "Skill Exchange";
    const cert = await Certificate.create({
      session:         session._id,
      student:         session.student._id,
      mentor:          session.instructor._id,
      recipient:       session.student._id,
      certificateType: "student",
      skill:           skillTitle,
    });
    certificateIssued = true;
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

  res.status(200).json({
    message: certificateIssued
      ? "Session ended and certificate issued"
      : "Session ended. No certificate, because the student did not join.",
    certificateIssued,
    session,
  });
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
  if (!isParticipant(session, userId)) {
    return res.status(403).json({
      message: "You are not authorized to add feedback to this session",
    });
  }

  if (isHost(session, userId)) {
    return res.status(403).json({ message: "Only the student can rate a session" });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be from 1 to 5" });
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
  const [stats] = await LiveSession.aggregate([
    { $match: { instructor: session.instructor, "feedback.rating": { $exists: true } } },
    { $group: { _id: null, average: { $avg: "$feedback.rating" } } },
  ]);
  if (stats) {
    await User.updateOne({ _id: session.instructor }, { reputationScore: Math.round(stats.average * 10) / 10 });
  }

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

  if (instructorId !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only list your own sessions" });
  }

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

// Loads a session and confirms the caller hosts it and the target is the other participant
const loadForHost = async (req, res) => {
  const session = await LiveSession.findById(req.params.sessionId);
  if (!session) {
    res.status(404).json({ message: "Session not found" });
    return null;
  }
  if (!isHost(session, req.user._id)) {
    res.status(403).json({ message: "Only the host can do this" });
    return null;
  }
  if (idOf(session.student) !== req.params.identity) {
    res.status(400).json({ message: "That user is not a guest in this session" });
    return null;
  }
  return session;
};

// @route POST /api/live-sessions/:sessionId/participants/:identity/mute
exports.muteParticipant = asyncHandler(async (req, res) => {
  const session = await loadForHost(req, res);
  if (!session) return;
  const service = roomService();
  const participant = await service.getParticipant(session.livekitRoomName, req.params.identity);
  const mics = participant.tracks.filter((t) => t.type === TrackType.AUDIO && !t.muted);
  await Promise.all(
    mics.map((t) =>
      service.mutePublishedTrack(session.livekitRoomName, req.params.identity, t.sid, true)
    )
  );
  res.json({ message: "Participant muted" });
});

// @route DELETE /api/live-sessions/:sessionId/participants/:identity
exports.removeParticipant = asyncHandler(async (req, res) => {
  const session = await loadForHost(req, res);
  if (!session) return;
  await roomService().removeParticipant(session.livekitRoomName, req.params.identity);
  res.json({ message: "Participant removed" });
});
