const express = require("express");
const { createDesign } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/design", protect, upload.single("image"), createDesign);

module.exports = router;
