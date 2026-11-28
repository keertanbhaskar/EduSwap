const asyncHandler = require("express-async-handler");
const Chat = require("../models/Chat");
const Message = require("../models/Message");

// POST /api/chats/find-or-create  { participantId }
const findOrCreateChat = asyncHandler(async (req, res) => {
  const participantId = req.body.participantId;
  if (!participantId) {
    res.status(400);
    throw new Error("participantId required");
  }

  let chat = await Chat.findOne({ participants: { $all: [req.user._id, participantId] } });
  if (!chat) {
    chat = await Chat.create({ participants: [req.user._id, participantId] });
  }

  res.json({ success: true, chat });
});

// GET /api/chats  -> list chats for current user
const listChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ participants: req.user._id }).sort({ lastMessageAt: -1 });
  res.json({ success: true, chats });
});

// GET /api/chats/:chatId/messages
const getMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({ chat: req.params.chatId }).sort({ createdAt: 1 });
  res.json({ success: true, messages });
});

module.exports = { findOrCreateChat, listChats, getMessages };
