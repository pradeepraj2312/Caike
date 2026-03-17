const Cake = require("../models/Cake");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const listCakes = asyncHandler(async (_req, res) => {
  const cakes = await Cake.find({ isActive: true }).sort({ createdAt: -1 });
  res.json({ success: true, cakes });
});

const getCakeById = asyncHandler(async (req, res) => {
  const cake = await Cake.findById(req.params.cakeId);
  if (!cake || !cake.isActive) {
    throw new AppError("Cake not found.", 404);
  }
  res.json({ success: true, cake });
});

module.exports = { listCakes, getCakeById };
