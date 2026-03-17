const express = require("express");
const {
  checkout,
  placeOrder,
  updateOrderStatus,
  getOrderHistory,
  getAllOrders,
} = require("../controllers/orderController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/checkout", checkout);
router.post("/place", placeOrder);
router.get("/history", getOrderHistory);

router.get("/", authorizeRoles("admin"), getAllOrders);
router.patch("/:orderId/status", authorizeRoles("admin"), updateOrderStatus);

module.exports = router;
