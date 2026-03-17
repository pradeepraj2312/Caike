const Cart = require("../models/Cart");
const Cake = require("../models/Cake");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

const viewCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate("items.cake");

  const totalAmount = cart.items.reduce(
    (sum, item) => sum + item.priceSnapshot * item.quantity,
    0
  );

  res.json({ success: true, cart, totalAmount });
});

const addToCart = asyncHandler(async (req, res) => {
  const { cakeId, quantity = 1, customization = "" } = req.body;
  const normalizedQty = Number(quantity);

  if (!cakeId) {
    throw new AppError("cakeId is required.", 400);
  }

  if (!Number.isFinite(normalizedQty) || normalizedQty < 1) {
    throw new AppError("quantity must be a number greater than 0.", 400);
  }

  const cake = await Cake.findById(cakeId);
  if (!cake || !cake.isActive) {
    throw new AppError("Cake not found.", 404);
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((item) => item.cake.toString() === cakeId);

  if (existingItem) {
    existingItem.quantity += normalizedQty;
    existingItem.customization = customization || existingItem.customization;
    existingItem.priceSnapshot = cake.price;
  } else {
    cart.items.push({
      cake: cake._id,
      quantity: normalizedQty,
      customization,
      priceSnapshot: cake.price,
    });
  }

  await cart.save();
  await cart.populate("items.cake");

  res.status(201).json({ success: true, cart });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const { cakeId } = req.params;

  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((item) => item.cake.toString() !== cakeId);
  await cart.save();
  await cart.populate("items.cake");

  res.json({ success: true, cart });
});

module.exports = { viewCart, addToCart, removeFromCart };
