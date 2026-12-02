const ProductReview = require("../../models/Review");
const Product = require("../../models/Product");

const addProductReview = async (req, res) => {
  try {
    const { reviewMessage, reviewValue } = req.body;
    const { productId } = req.params;

    if (!reviewMessage || !Number.isInteger(reviewValue) || reviewValue < 1 || reviewValue > 5) {
      return res.status(400).json({
        success: false,
        message: "Review text and a rating from 1 to 5 are required",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const review = new ProductReview({
      productId,
      userId: req.user.id,
      userName: req.user.userName,
      reviewMessage,
      reviewValue,
    });

    await review.save();

    res.status(201).json({ success: true, data: review });

  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const reviews = await ProductReview.find({ productId: req.params.productId });
    res.status(200).json({ success: true, data: reviews });
  } catch(e) { res.status(500).json({ success: false, message: "Error" }); }
};

module.exports = { addProductReview, getProductReviews };
