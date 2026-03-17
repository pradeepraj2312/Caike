const express = require("express");
const { viewCart, addToCart, removeFromCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", viewCart);
router.post("/", addToCart);
router.delete("/:cakeId", removeFromCart);

module.exports = router;
