const express = require("express");
const {
  scheduleSession, mySessions, updateSessionStatus, markAttendance,
} = require("../controllers/sessionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.post("/", scheduleSession);
router.get("/mine", mySessions);
router.put("/:id/status", updateSessionStatus);
router.put("/:id/attendance", markAttendance);

module.exports = router;
