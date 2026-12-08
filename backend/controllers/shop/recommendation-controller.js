const Order = require("../../models/Order");
const Product = require("../../models/Product");

const getUserRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId, paymentStatus: "paid" });

    if (!orders.length) {
      const trending = await Product.find({ totalStock: { $gt: 0 } }).limit(10);
      return res.status(200).json({ success: true, data: trending });
    }

    const productIds = orders.flatMap((order) =>
      order.cartItems.map((item) => item.productId)
    );
    const purchasedProducts = await Product.find({
      _id: { $in: productIds },
    });
    const categories = [
      ...new Set(purchasedProducts.map((p) => p.category).filter(Boolean)),
    ];
    const brands = [
      ...new Set(purchasedProducts.map((p) => p.brand).filter(Boolean)),
    ];
    const orFilters = [];
    if (categories.length) {
      orFilters.push({ category: { $in: categories } });
    }
    if (brands.length) {
      orFilters.push({ brand: { $in: brands } });
    }

    const recommended = orFilters.length
      ? await Product.find({
          $or: orFilters,
          _id: { $nin: productIds },
        }).limit(10)
      : [];

    if (recommended.length === 0) {
      const fallback = await Product.find({ _id: { $nin: productIds } }).limit(
        10
      );
      return res.status(200).json({ success: true, data: fallback });
    }

    return res.status(200).json({ success: true, data: recommended });
  } catch (error) {
    console.error("Failed to load recommendations:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load recommendations" });
  }
};

module.exports = { getUserRecommendations };