const express = require("express");
const { protect } = require("../middleware/auth");
const { listTests, startTest, submitTest } = require("../controllers/testController");

const router = express.Router();
router.use(protect);
router.get("/", listTests);
router.post("/attempts/:attemptId/submit", submitTest);
router.post("/:language/start", startTest);

module.exports = router;
