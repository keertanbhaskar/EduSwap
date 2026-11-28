const express = require("express");
const { issueCertificate, verifyCertificate, myCertificates, issuedCertificates } = require("../controllers/certificateController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/verify/:code", verifyCertificate); // public
router.post("/issue/:sessionId", protect, issueCertificate);
router.get("/mine", protect, myCertificates);
router.get("/issued", protect, issuedCertificates);

module.exports = router;
