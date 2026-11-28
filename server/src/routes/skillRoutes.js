const express = require("express");
const { listSkills, trendingSkills, createSkill } = require("../controllers/skillController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", listSkills);
router.get("/trending", trendingSkills);
router.post("/", protect, authorize("admin"), createSkill);

module.exports = router;
