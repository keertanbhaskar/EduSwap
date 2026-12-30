const asyncHandler = require("express-async-handler");
const Session = require("../models/Session");
const Certificate = require("../models/Certificate");

// @route POST /api/certificates/issue/:sessionId  (mentor-only, after completion criteria met)
const issueCertificate = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.sessionId);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  if (String(session.mentor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Only the mentor of this session can issue a certificate");
  }
  if (session.status !== "completed") {
    res.status(400);
    throw new Error("Session must be marked completed before issuing a certificate");
  }
  if (!session.attendance.studentJoined) {
    res.status(400);
    throw new Error("Student attendance is required before a certificate can be issued");
  }

  const type = req.body.type || "student";

  const certificate = await Certificate.create({
    session: session._id,
    student: session.student || null,
    mentor: session.mentor || null,
    recipient: type === "student" ? session.student : session.mentor,
    certificateType: type,
    skill: session.skill,
  });

  res.status(201).json({ success: true, certificate });
});

// @route GET /api/certificates/verify/:code   (public verification endpoint)
const verifyCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findOne({ verificationCode: req.params.code.toUpperCase() })
    .populate("student", "name")
    .populate("mentor", "name");
  if (!certificate || certificate.isDeleted) {
    res.status(404);
    throw new Error("Certificate not found or invalid code");
  }
  if (certificate.isRevoked) {
    res.status(410);
    throw new Error("This certificate has been revoked");
  }
  res.json({ success: true, certificate, valid: true });
});

// @route GET /api/certificates/mine
const myCertificates = asyncHandler(async (req, res) => {
  const certificates = await Certificate.find({
    $or: [
      { recipient: req.user._id },
      { student: req.user._id },
      { mentor: req.user._id },
    ],
  }).populate("mentor", "name").populate("recipient", "name");
  res.json({ success: true, certificates });
});

// @route GET /api/certificates/issued  (returns certificates issued by the mentor)
const issuedCertificates = asyncHandler(async (req, res) => {
  const certificates = await Certificate.find({ mentor: req.user._id }).populate("recipient", "name");
  res.json({ success: true, certificates });
});

module.exports = { issueCertificate, verifyCertificate, myCertificates, issuedCertificates };
