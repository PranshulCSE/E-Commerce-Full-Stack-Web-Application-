const mongoose = require("mongoose");
const Product = require("../../models/Product");
const { escapeRegExp } = require("../../helpers/utils");

function parseFilterValues(rawValue) {
  const parts = Array.isArray(rawValue)
    ? rawValue.flatMap((v) => String(v).split(","))
    : String(rawValue || "").split(",");
  return parts.map((v) => v.trim()).filter(Boolean);
}

// GET FILTERED PRODUCTS
const getFilteredProducts = async (req, res) => {
  try {
    const { category, brand, sortBy = "price-lowtohigh" } = req.query;

    const filters = {};
    const categoryValues = parseFilterValues(category);
    const brandValues = parseFilterValues(brand);

    if (categoryValues.length) {
      filters.category = {
        $in: categoryValues.map((v) => new RegExp(`^${escapeRegExp(v)}$`, "i")),
      };
    }

    if (brandValues.length) {
      filters.brand = {
        $in: brandValues.map((v) => new RegExp(`^${escapeRegExp(v)}$`, "i")),
      };
    }

    let sort = {};

    switch (sortBy) {
      case "price-lowtohigh":
        sort.price = 1;
        break;
      case "price-hightolow":
        sort.price = -1;
        break;
      case "title-atoz":
        sort.title = 1;
        break;
      case "title-ztoa":
        sort.title = -1;
        break;
      default:
        sort.price = 1;
        break;
    }

    const products = await Product.find(filters).sort(sort);

    if (sortBy === "price-lowtohigh" || sortBy === "price-hightolow") {
      const dir = sortBy === "price-hightolow" ? -1 : 1;
      products.sort((a, b) => {
        const priceA = a.salePrice > 0 ? a.salePrice : a.price;
        const priceB = b.salePrice > 0 ? b.salePrice : b.price;
        return (priceA - priceB) * dir;
      });
    }

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};

// GET PRODUCT DETAILS
const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    const product = await Product.findById(id);

    if (!product)
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};

// ✅ GET SIMILAR PRODUCTS
const getSimilarProducts = async (req, res) => {
  try {
    const { category, productId } = req.query;

    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const query = {
      category: new RegExp(`^${escapeRegExp(category.trim())}$`, "i"),
    };
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      query._id = { $ne: productId };
    }

    const products = await Product.find(query).limit(8);

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching similar products",
    });
  }
};

// ✅ FINAL EXPORT (VERY IMPORTANT)
module.exports = {
  getFilteredProducts,
  getProductDetails,
  getSimilarProducts,
};