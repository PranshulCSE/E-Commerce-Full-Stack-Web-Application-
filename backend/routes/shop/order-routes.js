const express = require("express");
const { getAdminDashboard } = require("../../controllers/shop/order-controller");
const {
  createOrder,
  getAllOrdersByUser,
  getOrderDetails,
  capturePayment,
} = require("../../controllers/shop/order-controller");

const router = express.Router();
const authMiddleware = require("../../middleware/auth");
const { requireAdmin } = authMiddleware;

router.post("/create", authMiddleware, createOrder);
router.post("/capture", authMiddleware, capturePayment);
router.get("/list", authMiddleware, getAllOrdersByUser);
router.get("/details/:id", authMiddleware, getOrderDetails);
router.get("/dashboard", authMiddleware, requireAdmin, getAdminDashboard);

module.exports = router;
