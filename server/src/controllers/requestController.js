const asyncHandler = require("express-async-handler");
const Request = require("../models/Request");
const Notification = require("../models/Notification");
const Skill = require("../models/Skill");

// @route POST /api/requests
const createRequest = asyncHandler(async (req, res) => {
  const { receiverId, skillWanted, skillOffered, message } = req.body;
  if (receiverId === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot send a request to yourself");
  }

  const request = await Request.create({
    sender: req.user._id,
    receiver: receiverId,
    skillWanted,
    skillOffered,
    message,
  });

  // bump trending counter, creating the taxonomy entry if it doesn't exist yet
  await Skill.findOneAndUpdate(
    { name: new RegExp(`^${skillWanted}$`, "i") },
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

  const request = await Request.findById(req.params.id);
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
    user: request.sender,
    type: "request",
    title: `Your request was ${action}`,
    body: `Your request for ${request.skillWanted} was ${action} by ${req.user.name}`,
    link: `/requests`,
  });

  res.json({ success: true, request });
});

module.exports = { createRequest, incomingRequests, outgoingRequests, respondToRequest };
