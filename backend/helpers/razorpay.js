const Razorpay = require("razorpay");

const hasRazorpayKeys = Boolean(
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
);

if (!hasRazorpayKeys) {
  console.error("❌ Razorpay keys missing in .env");
}

const razorpay = hasRazorpayKeys
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

module.exports = razorpay;