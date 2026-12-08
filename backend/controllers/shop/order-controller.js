const crypto = require("crypto");
const mongoose = require("mongoose");
const Address = require("../../models/Address");
const Cart = require("../../models/Cart");
const Order = require("../../models/Order");
const Product = require("../../models/Product");
const razorpay = require("../../helpers/razorpay");

const createOrder = async (req, res) => {
  try {
    const { addressId } = req.body || {};
    const userId = req.user.id;

    if (
      !razorpay ||
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Razorpay keys are not configured",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "A valid delivery address is required",
      });
    }

    const [cart, address] = await Promise.all([
      Cart.findOne({ userId }).populate("items.productId"),
      Address.findOne({ _id: addressId, userId }),
    ]);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Delivery address not found",
      });
    }

    if (!cart?.items.length) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    let totalAmount = 0;
    const cartItems = [];

    for (const item of cart.items) {
      const product = item.productId;
      if (!product) {
        return res.status(400).json({
          success: false,
          message: "A product in your cart is no longer available",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > product.totalStock
      ) {
        return res.status(400).json({
          success: false,
          message: `${product.title} does not have enough stock`,
        });
      }

      const price = product.salePrice > 0 ? product.salePrice : product.price;
      totalAmount += price * item.quantity;
      cartItems.push({
        productId: product._id,
        title: product.title,
        image: product.images?.[0],
        price,
        quantity: item.quantity,
      });
    }

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Cart total is invalid",
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    const order = await Order.create({
      userId,
      cartId: cart._id.toString(),
      cartItems,
      addressInfo: {
        addressId: address._id.toString(),
        address: address.address,
        city: address.city,
        pincode: address.pincode,
        phone: address.phone,
        notes: address.notes,
      },
      orderStatus: "pending",
      paymentMethod: "razorpay",
      paymentStatus: "pending",
      totalAmount,
      razorpayOrderId: razorpayOrder.id,
    });

    return res.status(201).json({
      success: true,
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    return res.status(500).json({
      success: false,
      message: error?.error?.description || "Order creation failed",
    });
  }
};

const capturePayment = async (req, res) => {
  try {
    const {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
      orderId,
    } = req.body;
    const userId = req.user.id;

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Razorpay secret is not configured",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !/^[a-f\d]{64}$/i.test(razorpaySignature || "")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment verification data",
      });
    }

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.razorpayOrderId !== razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: "Payment does not match this order",
      });
    }

    if (order.paymentStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "Order payment has already been processed",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest();
    const providedSignature = Buffer.from(razorpaySignature, "hex");

    if (
      expectedSignature.length !== providedSignature.length ||
      !crypto.timingSafeEqual(expectedSignature, providedSignature)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const paidOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        userId,
        paymentStatus: "pending",
        razorpayOrderId,
      },
      {
        $set: {
          paymentStatus: "paid",
          orderStatus: "confirmed",
          razorpayPaymentId,
        },
      },
      { new: true }
    );

    if (!paidOrder) {
      return res.status(409).json({
        success: false,
        message: "Order payment has already been processed",
      });
    }

    const decrementedItems = [];
    for (const item of paidOrder.cartItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.productId, totalStock: { $gte: item.quantity } },
        { $inc: { totalStock: -item.quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        await Promise.all([
          ...decrementedItems.map((dec) =>
            Product.findByIdAndUpdate(dec.productId, {
              $inc: { totalStock: dec.quantity },
            })
          ),
          Order.findByIdAndUpdate(paidOrder._id, {
            $set: {
              paymentStatus: "pending",
              orderStatus: "pending",
              razorpayPaymentId: null,
            },
          }),
        ]);
        return res.status(409).json({
          success: false,
          message: `${item.title || "Item"} is out of stock`,
        });
      }
      decrementedItems.push(item);
    }

    if (paidOrder.cartId) {
      await Cart.findOneAndDelete({ _id: paidOrder.cartId, userId });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and order confirmed",
      data: paidOrder,
    });
  } catch (error) {
    console.error("Payment verification failed:", error);
    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

const getAllOrdersByUser = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
      paymentStatus: "paid",
    }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error("Failed to fetch user orders:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order id",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error("Failed to fetch order details:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details",
    });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const paidOrders = await Order.find({ paymentStatus: "paid" });
    const totalRevenue = paidOrders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0
    );
    const salesData = {};

    for (const order of paidOrders) {
      if (!order.createdAt) continue;
      const date = new Date(order.createdAt).toISOString().split("T")[0];
      salesData[date] = (salesData[date] || 0) + (order.totalAmount || 0);
    }

    return res.status(200).json({
      success: true,
      totalOrders: paidOrders.length,
      totalRevenue,
      salesData,
    });
  } catch (error) {
    console.error("Dashboard query failed:", error);
    return res.status(500).json({
      success: false,
      message: "Dashboard query failed",
    });
  }
};

module.exports = {
  createOrder,
  capturePayment,
  getAllOrdersByUser,
  getOrderDetails,
  getAdminDashboard,
};
