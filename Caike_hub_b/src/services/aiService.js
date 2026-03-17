const AppError = require("../utils/AppError");

async function generateCakeDesign({ prompt, imageBuffer, fileName }) {
  const serviceUrl = process.env.AI_SERVICE_URL;
  const serviceKey = process.env.AI_SERVICE_KEY;

  if (!serviceUrl) {
    return {
      generatedDesign: `AI mock design generated for prompt: ${prompt || "uploaded image"}`,
      metadata: { provider: "mock", fileName: fileName || "" },
    };
  }

  const payload = {
    prompt: prompt || "",
    imageBase64: imageBuffer ? imageBuffer.toString("base64") : "",
    fileName: fileName || "",
  };

  const response = await fetch(serviceUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: serviceKey ? `Bearer ${serviceKey}` : "",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new AppError("Failed to generate cake design from AI service.", 502);
  }

  const data = await response.json();

  return {
    generatedDesign: data.generatedDesign || data.output || "",
    metadata: data.metadata || {},
  };
}

module.exports = { generateCakeDesign };
