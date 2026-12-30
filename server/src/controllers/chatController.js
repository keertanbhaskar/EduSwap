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
  await chat.populate("participants", "name avatar");

  res.json({ success: true, chat });
});

// GET /api/chats  -> list chats for current user
const listChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ participants: req.user._id })
    .populate("participants", "name avatar")
    .sort({ lastMessageAt: -1 });
  res.json({ success: true, chats });
});

// GET /api/chats/:chatId/messages
const getMessages = asyncHandler(async (req, res) => {
  const member = await Chat.exists({ _id: req.params.chatId, participants: req.user._id });
  if (!member) {
    res.status(403);
    throw new Error("You are not part of this chat");
  }
  const messages = await Message.find({ chat: req.params.chatId })
    .populate("sender", "name avatar")
    .sort({ createdAt: 1 });
  // Hidden messages stay hidden after a reload
  messages.forEach((m) => {
    if (m.isFlagged) m.content = "[message hidden by moderation]";
  });
  res.json({ success: true, messages });
});

module.exports = { findOrCreateChat, listChats, getMessages };
