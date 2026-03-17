const nodemailer = require("nodemailer");
const twilio = require("twilio");

let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendOrderStatusNotification({ order, user }) {
  const subject = `Order ${order._id} status updated to ${order.status}`;
  const text = `Hi ${user.name}, your order ${order._id} is now ${order.status}.`;

  if (transporter) {
    await transporter.sendMail({
      from: process.env.NOTIFY_FROM || process.env.SMTP_USER,
      to: user.email,
      subject,
      text,
    });
  }

  if (twilioClient && process.env.TWILIO_PHONE_NUMBER && user.phone) {
    await twilioClient.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to: user.phone,
      body: text,
    });
  }

  if (!transporter && !twilioClient) {
    console.log("Notification skipped: no SMTP or Twilio configuration found.");
  }
}

module.exports = { sendOrderStatusNotification };
