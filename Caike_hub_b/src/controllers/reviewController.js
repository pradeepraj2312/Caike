const Review = require("../models/Review");
const Cake = require("../models/Cake");
const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const addOrUpdateReview = asyncHandler(async (req, res) => {
  const { cakeId, rating, comment = "" } = req.body;

  if (!cakeId || !rating) {
    throw new AppError("cakeId and rating are required.", 400);
  }

  const cake = await Cake.findById(cakeId);
  if (!cake || !cake.isActive) {
    throw new AppError("Cake not found.", 404);
  }

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, cake: cakeId },
    { rating, comment },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({ success: true, review });
});

const getCakeRatings = asyncHandler(async (req, res) => {
  const { cakeId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(cakeId)) {
    throw new AppError("Invalid cake id.", 400);
  }

  const summary = await Review.aggregate([
    { $match: { cake: mongoose.Types.ObjectId.createFromHexString(cakeId) } },
    {
      $group: {
        _id: "$cake",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const reviews = await Review.find({ cake: cakeId })
    .populate("user", "name")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    averageRating: summary[0]?.averageRating || 0,
    reviewCount: summary[0]?.reviewCount || 0,
    reviews,
  });
});

module.exports = { addOrUpdateReview, getCakeRatings };
