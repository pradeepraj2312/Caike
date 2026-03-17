const express = require("express");
const {
  createCake,
  updateCake,
  deleteCake,
  listUsers,
  updateUserRole,
  listOrders,
} = require("../controllers/adminController");
const { updateOrderStatus } = require("../controllers/orderController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.post("/cakes", createCake);
router.patch("/cakes/:cakeId", updateCake);
router.delete("/cakes/:cakeId", deleteCake);

router.get("/users", listUsers);
router.patch("/users/:userId/role", updateUserRole);

router.get("/orders", listOrders);
router.patch("/orders/:orderId/status", updateOrderStatus);

module.exports = router;
