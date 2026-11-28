const jwt = require("jsonwebtoken");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const User = require("../models/User");

// Very small heuristic moderation pass (placeholder for the AI-service toxicity model).
// In production this calls POST {AI_SERVICE_URL}/moderate instead.
const BLOCKED_PATTERNS = [/\b(idiot|stupid|dumb)\b/i];
const moderate = (text) => {
  const hit = BLOCKED_PATTERNS.find((re) => re.test(text));
  return hit ? { flagged: true, reason: "profanity_filter" } : { flagged: false, reason: "" };
};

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
      socket.join(`chat:${chatId}`);
    });

    socket.on("chat:typing", ({ chatId, isTyping }) => {
      socket.to(`chat:${chatId}`).emit("chat:typing", { userId: socket.user._id, isTyping });
    });

    socket.on("chat:message", async ({ chatId, content, attachmentUrl, attachmentType }) => {
      const { flagged, reason } = moderate(content || "");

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
