const Order = require("../../models/Order");
const Product = require("../../models/Product");

const getUserRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId });

    if (!orders.length) {
      const trending = await Product.find().limit(10);
      return res.json(trending);
    }

    const productIds = orders.flatMap((order) =>
      order.cartItems.map((item) => item.productId)
    );
    const purchasedProducts = await Product.find({
      _id: { $in: productIds },
    });
    const categories = [...new Set(purchasedProducts.map((p) => p.category))];
    const brands = [...new Set(purchasedProducts.map((p) => p.brand))];
    const recommended = await Product.find({
      $or: [{ category: { $in: categories } }, { brand: { $in: brands } }],
      _id: { $nin: productIds },
    }).limit(10);

    if (recommended.length === 0) {
      const fallback = await Product.find({ _id: { $nin: productIds } }).limit(
        10
      );
      return res.json(fallback);
    }

    return res.json(recommended);
  } catch (error) {
    console.error("Failed to load recommendations:", error);
    return res.status(500).json({ message: "Failed to load recommendations" });
  }
};

module.exports = { getUserRecommendations };