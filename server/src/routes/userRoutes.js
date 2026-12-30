const express = require("express");
const { getUserProfile, updateProfile, switchRole, searchMentors } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/search", protect, searchMentors); // returns user details, so login is required
router.get("/recommended", protect, require("../controllers/recommendController").recommended);
router.put("/me", protect, updateProfile);
router.put("/me/role", protect, switchRole);
router.get("/:id", getUserProfile);

module.exports = router;
