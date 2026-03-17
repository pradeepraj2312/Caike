const CakeDesign = require("../models/CakeDesign");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { generateCakeDesign } = require("../services/aiService");

const createDesign = asyncHandler(async (req, res) => {
  const { prompt } = req.body;
  const image = req.file;

  if (!prompt && !image) {
    throw new AppError("Provide either a prompt or an image upload.", 400);
  }

  const aiResult = await generateCakeDesign({
    prompt,
    imageBuffer: image ? image.buffer : null,
    fileName: image ? image.originalname : "",
  });

  const design = await CakeDesign.create({
    user: req.user._id,
    prompt: prompt || "",
    inputImageName: image ? image.originalname : "",
    generatedDesign: aiResult.generatedDesign || "",
    metadata: aiResult.metadata || {},
  });

  res.status(201).json({
    success: true,
    design,
  });
});

module.exports = { createDesign };
