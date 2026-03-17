const mongoose = require("mongoose");

async function connectDB() {
  const configuredUri = process.env.MONGODB_URI;
  const useLocalFallback = !configuredUri;
  const uri = useLocalFallback
    ? "mongodb://127.0.0.1:27017/caike_hub_dev"
    : configuredUri.trim();

  if (useLocalFallback) {
    console.log(
      "Using local MongoDB fallback at mongodb://127.0.0.1:27017/caike_hub_dev"
    );
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
}

module.exports = connectDB;
