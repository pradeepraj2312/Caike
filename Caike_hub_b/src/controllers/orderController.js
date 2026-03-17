const Cart = require("../models/Cart");
const Order = require("../models/Order");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { createPayment } = require("../services/paymentService");
const { sendOrderStatusNotification } = require("../services/notificationService");

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);
}

const checkout = asyncHandler(async (req, res) => {
  const { paymentProvider = "cod", address } = req.body;

  if (!address) {
    throw new AppError("Delivery address is required.", 400);
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.cake");
  if (!cart || cart.items.length === 0) {
    throw new AppError("Cart is empty.", 400);
  }

  const items = cart.items.map((item) => ({
    cake: item.cake._id,
    quantity: item.quantity,
    priceSnapshot: item.priceSnapshot,
    customization: item.customization,
  }));

  const totalAmount = calculateTotal(items);
  const payment = await createPayment({
    provider: paymentProvider,
    amount: totalAmount,
    receipt: `receipt_${Date.now()}`,
  });

  const order = await Order.create({
    user: req.user._id,
    items,
    totalAmount,
    paymentProvider: payment.provider,
    paymentReference: payment.paymentReference,
    status: "placed",
    address,
  });

  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    order,
    payment,
  });
});

const placeOrder = asyncHandler(async (req, res) => {
  const { items, address, paymentProvider = "cod" } = req.body;

  if (!address || !Array.isArray(items) || items.length === 0) {
    throw new AppError("Items and address are required.", 400);
  }

  const totalAmount = calculateTotal(items);
  const payment = await createPayment({
    provider: paymentProvider,
    amount: totalAmount,
    receipt: `receipt_${Date.now()}`,
  });

  const order = await Order.create({
    user: req.user._id,
    items,
    totalAmount,
    paymentProvider: payment.provider,
    paymentReference: payment.paymentReference,
    status: "placed",
    address,
  });

  res.status(201).json({
    success: true,
    order,
    payment,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!["placed", "baking", "delivered"].includes(status)) {
    throw new AppError("Invalid order status.", 400);
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  order.status = status;
  await order.save();

  const user = await User.findById(order.user);
  if (user) {
    try {
      await sendOrderStatusNotification({ order, user });
    } catch (notificationError) {
      console.error("Order status notification failed:", notificationError.message);
    }
  }

  res.json({ success: true, order });
});

const getOrderHistory = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("items.cake")
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate("user", "name email role").populate("items.cake").sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

module.exports = {
  checkout,
  placeOrder,
  updateOrderStatus,
  getOrderHistory,
  getAllOrders,
};
