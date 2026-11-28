const express = require("express");
const {
  createRequest, incomingRequests, outgoingRequests, respondToRequest,
} = require("../controllers/requestController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.post("/", createRequest);
router.get("/incoming", incomingRequests);
router.get("/outgoing", outgoingRequests);
router.put("/:id/respond", respondToRequest);

module.exports = router;
