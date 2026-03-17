const mongoose = require("mongoose");

const cakeDesignSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    prompt: {
      type: String,
      default: "",
    },
    inputImageName: {
      type: String,
      default: "",
    },
    generatedDesign: {
      type: String,
      required: true,
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CakeDesign", cakeDesignSchema);
