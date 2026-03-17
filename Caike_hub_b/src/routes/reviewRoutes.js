const express = require("express");
const { addOrUpdateReview, getCakeRatings } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:cakeId", getCakeRatings);
router.post("/", protect, addOrUpdateReview);

module.exports = router;
