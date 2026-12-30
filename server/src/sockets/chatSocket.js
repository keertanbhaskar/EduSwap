const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { moderateContent } = require("../utils/contentModeration");
const { isToxic } = require("../utils/aiModeration");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const User = require("../models/User");

// Checked on the server as well, because a client can skip the REST check.
const moderate = async (text) => {
  if (moderateContent(text).isViolation) return { flagged: true, reason: "keyword_filter" };
  if (await isToxic(text)) return { flagged: true, reason: "toxicity_model" };
  return { flagged: false, reason: "" };
};

const isMember = (chatId, userId) =>
  mongoose.isValidObjectId(chatId) && Chat.exists({ _id: chatId, participants: userId });

function initChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user._id}`);

    socket.on("chat:join", async ({ chatId }) => {
      if (await isMember(chatId, socket.user._id)) socket.join(`chat:${chatId}`);
    });

    socket.on("chat:typing", ({ chatId, isTyping }) => {
      socket.to(`chat:${chatId}`).emit("chat:typing", { userId: socket.user._id, isTyping });
    });

    socket.on("chat:message", async ({ chatId, content, attachmentUrl, attachmentType }) => {
      if (!(await isMember(chatId, socket.user._id))) return;
      const { flagged, reason } = await moderate(content || "");

      const message = await Message.create({
        chat: chatId,
        sender: socket.user._id,
        content,
        attachmentUrl,
        attachmentType: attachmentType || "none",
        isFlagged: flagged,
        flagReason: reason,
        readBy: [socket.user._id],
      });

      await Chat.findByIdAndUpdate(chatId, {
        lastMessage: flagged ? "[message hidden by moderation]" : content,
        lastMessageAt: new Date(),
      });

      io.to(`chat:${chatId}`).emit("chat:message", {
        ...message.toObject(),
        sender: { _id: socket.user._id, name: socket.user.name },
        content: flagged ? "[message hidden by moderation]" : content,
      });
    });

    socket.on("chat:read", async ({ chatId, messageIds }) => {
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $addToSet: { readBy: socket.user._id } }
      );
      socket.to(`chat:${chatId}`).emit("chat:read", { userId: socket.user._id, messageIds });
    });

    socket.on("disconnect", () => {});
  });
}

module.exports = initChatSocket;
