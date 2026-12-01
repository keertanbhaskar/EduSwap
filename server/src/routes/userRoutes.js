const express = require("express");
const { getUserProfile, updateProfile, switchRole, searchMentors } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/search", searchMentors);
// List all users (for ScheduleSessionModal student dropdown)
router.get("/", protect, async (req, res) => {
  const User = require("../models/User");
  const users = await User.find({ isBanned: false, isActive: true })
    .select("name email avatar roles")
    .limit(100)
    .lean();
  res.json({ success: true, users });
});
router.put("/me", protect, updateProfile);
router.put("/me/role", protect, switchRole);
router.get("/:id", getUserProfile);

module.exports = router;
