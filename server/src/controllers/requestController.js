const asyncHandler = require("express-async-handler");
const Request = require("../models/Request");
const Notification = require("../models/Notification");
const Skill = require("../models/Skill");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const mongoose = require("mongoose");
const quizzes = require("../data/quizzes");

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const emailBase = `
  font-family: Arial, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  padding: 24px;
  background: #f9f7f3;
  border-radius: 12px;
`;

// @route POST /api/requests
const createRequest = asyncHandler(async (req, res) => {
  const { receiverId, skillWanted, skillOffered, message } = req.body;
  if (receiverId === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot send a request to yourself");
  }

  const teacher = mongoose.isValidObjectId(receiverId) && (await User.findById(receiverId));
  const verified = teacher && teacher.verifiedSkills?.some(
    (s) => quizzes[s.language]?.label.toLowerCase() === String(skillWanted).toLowerCase()
  );
  if (!verified) {
    res.status(400);
    throw new Error("This person has not passed the test for that language");
  }

  const request = await Request.create({
    sender: req.user._id,
    receiver: receiverId,
    skillWanted,
    skillOffered,
    message,
  });

  await Skill.findOneAndUpdate(
    { name: new RegExp(`^${escapeRegex(skillWanted)}$`, "i") },
    { $inc: { requestCount: 1 }, $setOnInsert: { name: skillWanted, category: "General" } },
    { upsert: true }
  );

  await Notification.create({
    user: receiverId,
    type: "request",
    title: "New skill exchange request",
    body: `${req.user.name} wants to learn ${skillWanted} from you`,
    link: `/requests`,
  });

  // ── Email notification to receiver ──────────────────────────────────────
  const receiver = await User.findById(receiverId).select("name email");
  if (receiver) {
    sendEmail({
      to: receiver.email,
      subject: `📚 New skill request from ${req.user.name}`,
      html: `
        <div style="${emailBase}">
          <h2 style="color:#89B358;">New Skill Exchange Request</h2>
          <p>Hi <strong>${receiver.name}</strong>,</p>
          <p><strong>${req.user.name}</strong> wants to learn
             <strong style="color:#89B358;">${skillWanted}</strong> from you${
               skillOffered ? ` and can offer <strong style="color:#E8412C;">${skillOffered}</strong> in return` : ""
             }.</p>
          ${message ? `<blockquote style="border-left:4px solid #89B358;padding:8px 16px;margin:16px 0;color:#555;">"${message}"</blockquote>` : ""}
          <a href="${process.env.CLIENT_URL}/requests"
             style="display:inline-block;margin-top:16px;padding:12px 28px;background:#89B358;color:#fff;border-radius:50px;text-decoration:none;font-weight:bold;">
            View Request
          </a>
          <p style="color:#888;font-size:12px;margin-top:24px;">EduSwap — Trade Skills, Not Money</p>
        </div>
      `,
    }).catch(() => {}); // fire-and-forget, never block the response
  }

  res.status(201).json({ success: true, request });
});

// @route GET /api/requests/incoming
const incomingRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ receiver: req.user._id })
    .populate("sender", "name avatar reputationScore")
    .sort("-createdAt");
  res.json({ success: true, requests });
});

// @route GET /api/requests/outgoing
const outgoingRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ sender: req.user._id })
    .populate("receiver", "name avatar reputationScore")
    .sort("-createdAt");
  res.json({ success: true, requests });
});

// @route PUT /api/requests/:id/respond   { action: "accepted" | "rejected" }
const respondToRequest = asyncHandler(async (req, res) => {
  const { action } = req.body;
  if (!["accepted", "rejected"].includes(action)) {
    res.status(400);
    throw new Error("action must be 'accepted' or 'rejected'");
  }

  const request = await Request.findById(req.params.id).populate("sender", "name email");
  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }
  if (String(request.receiver) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not authorized to respond to this request");
  }

  request.status = action;
  await request.save();

  await Notification.create({
    user: request.sender._id,
    type: "request",
    title: `Your request was ${action}`,
    body: `Your request for ${request.skillWanted} was ${action} by ${req.user.name}`,
    link: `/requests`,
  });

  // ── Email notification to sender ─────────────────────────────────────────
  if (request.sender?.email) {
    const isAccepted = action === "accepted";
    sendEmail({
      to: request.sender.email,
      subject: isAccepted
        ? `🎉 Your request was accepted by ${req.user.name}!`
        : `Your skill request was not accepted`,
      html: `
        <div style="${emailBase}">
          <h2 style="color:${isAccepted ? "#89B358" : "#E8412C"};">
            Request ${isAccepted ? "Accepted! 🎉" : "Declined"}
          </h2>
          <p>Hi <strong>${request.sender.name}</strong>,</p>
          <p>Your request to learn <strong>${request.skillWanted}</strong>
             was <strong>${action}</strong> by <strong>${req.user.name}</strong>.</p>
          ${isAccepted ? `
            <p style="color:#555;">You can now schedule a live session!</p>
            <a href="${process.env.CLIENT_URL}/requests"
               style="display:inline-block;margin-top:16px;padding:12px 28px;background:#89B358;color:#fff;border-radius:50px;text-decoration:none;font-weight:bold;">
              Schedule Session
            </a>
          ` : ""}
          <p style="color:#888;font-size:12px;margin-top:24px;">EduSwap — Trade Skills, Not Money</p>
        </div>
      `,
    }).catch(() => {});
  }

  res.json({ success: true, request });
});

module.exports = { createRequest, incomingRequests, outgoingRequests, respondToRequest };
