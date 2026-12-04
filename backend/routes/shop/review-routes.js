
const express = require("express");
const {
  addProductReview,
  getProductReviews,
} = require("../../controllers/shop/product-review-controller");
const authMiddleware = require("../../middleware/auth");

const router = express.Router();

// Add Review for a product
router.post("/:productId/reviews", authMiddleware, addProductReview);

// Get Reviews of a product
router.get("/:productId/reviews", getProductReviews);

module.exports = router;
