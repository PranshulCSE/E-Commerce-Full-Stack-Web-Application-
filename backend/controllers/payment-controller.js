const razorpay = require("../helpers/razorpay");
const crypto = require("crypto");

// CREATE ORDER
exports.createOrder = async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(500).json({
        success: false,
        message: "Razorpay keys are not configured",
      });
    }

    const { amount } = req.body || {};
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const options = {
      amount: Math.round(numericAmount * 100),
      currency: "INR",
      receipt: "order_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Order creation failed" });
  }
};

// VERIFY PAYMENT
exports.verifyPayment = (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (
      !process.env.RAZORPAY_KEY_SECRET ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !/^[a-f\d]{64}$/i.test(razorpay_signature || "")
    ) {
      return res.status(400).json({ success: false });
    }

    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest();
    const suppliedSign = Buffer.from(razorpay_signature, "hex");

    if (
      expectedSign.length !== suppliedSign.length ||
      !crypto.timingSafeEqual(expectedSign, suppliedSign)
    ) {
      return res.status(400).json({ success: false });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false });
  }
};
