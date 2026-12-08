const mongoose = require("mongoose");
const ProductReview = require("../../models/Review");
const Product = require("../../models/Product");

const addProductReview = async (req, res) => {
  try {
    const { reviewMessage, reviewValue } = req.body || {};
    const { productId } = req.params;
    const numericRating = Number(reviewValue);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    if (
      typeof reviewMessage !== "string" ||
      !reviewMessage.trim() ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Review text and a rating from 1 to 5 are required",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const existingReview = await ProductReview.findOne({
      productId,
      userId: req.user.id,
    });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    const review = new ProductReview({
      productId,
      userId: req.user.id,
      userName: req.user.userName,
      reviewMessage: reviewMessage.trim(),
      reviewValue: numericRating,
    });

    await review.save();

    const reviews = await ProductReview.find({ productId });
    const averageReview =
      reviews.reduce((sum, item) => sum + item.reviewValue, 0) / reviews.length;
    product.averageReview = Number(averageReview.toFixed(1));
    await product.save();

    res.status(201).json({
      success: true,
      data: review,
      averageReview: product.averageReview,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Failed to add review" });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    const reviews = await ProductReview.find({ productId }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, data: reviews });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

module.exports = { addProductReview, getProductReviews };
