const express = require("express");
const { findOrCreateChat, listChats, getMessages } = require("../controllers/chatController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/find-or-create", protect, findOrCreateChat);
router.get("/", protect, listChats);
router.get("/:chatId/messages", protect, getMessages);

module.exports = router;
