const Cake = require("../models/Cake");
const User = require("../models/User");
const Order = require("../models/Order");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const createCake = asyncHandler(async (req, res) => {
  const { name, description, price, imageUrl } = req.body;
  if (!name || typeof price !== "number") {
    throw new AppError("Cake name and numeric price are required.", 400);
  }

  const cake = await Cake.create({ name, description, price, imageUrl });
  res.status(201).json({ success: true, cake });
});

const updateCake = asyncHandler(async (req, res) => {
  const cake = await Cake.findByIdAndUpdate(req.params.cakeId, req.body, {
    new: true,
    runValidators: true,
  });

  if (!cake) {
    throw new AppError("Cake not found.", 404);
  }

  res.json({ success: true, cake });
});

const deleteCake = asyncHandler(async (req, res) => {
  const cake = await Cake.findById(req.params.cakeId);
  if (!cake) {
    throw new AppError("Cake not found.", 404);
  }

  cake.isActive = false;
  await cake.save();

  res.json({ success: true, message: "Cake deactivated." });
});

const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json({ success: true, users });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!["customer", "admin"].includes(role)) {
    throw new AppError("Invalid role.", 400);
  }

  const user = await User.findByIdAndUpdate(req.params.userId, { role }, { new: true }).select("-password");
  if (!user) {
    throw new AppError("User not found.", 404);
  }

  res.json({ success: true, user });
});

const listOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate("user", "name email role").sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

module.exports = {
  createCake,
  updateCake,
  deleteCake,
  listUsers,
  updateUserRole,
  listOrders,
};
