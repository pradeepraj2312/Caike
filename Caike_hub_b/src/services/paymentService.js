const Stripe = require("stripe");
const Razorpay = require("razorpay");
const AppError = require("../utils/AppError");

const stripeClient = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const razorpayClient =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

async function createPayment({ provider, amount, currency = "INR", receipt }) {
  if (provider === "stripe") {
    if (!stripeClient) {
      return {
        provider: "cod",
        paymentReference: `COD-${Date.now()}`,
      };
    }

    const intent = await stripeClient.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { receipt },
    });

    return {
      provider: "stripe",
      paymentReference: intent.id,
      clientSecret: intent.client_secret,
    };
  }

  if (provider === "razorpay") {
    if (!razorpayClient) {
      return {
        provider: "cod",
        paymentReference: `COD-${Date.now()}`,
      };
    }

    const order = await razorpayClient.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt,
    });

    return {
      provider: "razorpay",
      paymentReference: order.id,
      razorpayOrder: order,
    };
  }

  return {
    provider: "cod",
    paymentReference: `COD-${Date.now()}`,
  };
}

module.exports = { createPayment };
