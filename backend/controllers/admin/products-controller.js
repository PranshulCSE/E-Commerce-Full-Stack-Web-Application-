const mongoose = require("mongoose");
const { imageUploadUtil } = require("../../helpers/cloudinary");
const { toTrimmedString } = require("../../helpers/utils");
const Product = require("../../models/Product");
const Cart = require("../../models/Cart");
const ProductReview = require("../../models/Review");

function parseNonNegativeNumber(value, fallback) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return null;
  }
  return num;
}


// ✅ MULTIPLE IMAGE UPLOAD HANDLER
const handleImageUpload = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded",
      });
    }

    // ✅ parallel upload (FAST)
    const uploadPromises = req.files.map((file) =>
      imageUploadUtil(file.buffer, file.mimetype)
    );

    const results = await Promise.all(uploadPromises);

    const uploadedImages = results.map((r) => r.secure_url);

    res.json({
      success: true,
      images: uploadedImages,
    });

  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).json({
      success: false,
      message: "Cloudinary upload failed",
    });
  }
};


// ✅ ADD PRODUCT (NO CLOUDINARY HERE)
const addProduct = async (req, res) => {
  try {
    const {
      images, // ✅ frontend send URLs
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
    } = req.body || {};

    const cleanTitle = toTrimmedString(title);
    const cleanCategory = toTrimmedString(category);
    const parsedPrice = parseNonNegativeNumber(price, null);
    const parsedSalePrice = parseNonNegativeNumber(salePrice, 0);
    const parsedTotalStock = parseNonNegativeNumber(totalStock, 0);

    if (!cleanTitle || !cleanCategory || parsedPrice === null) {
      return res.status(400).json({
        success: false,
        message: "Valid title, category, and non-negative price are required",
      });
    }

    if (parsedSalePrice === null || parsedTotalStock === null) {
      return res.status(400).json({
        success: false,
        message: "Sale price and stock must be non-negative numbers",
      });
    }

    if (parsedSalePrice > parsedPrice) {
      return res.status(400).json({
        success: false,
        message: "Sale price cannot exceed regular price",
      });
    }

    const newProduct = new Product({
      images: Array.isArray(images) ? images : [],
      title: cleanTitle,
      description: typeof description === "string" ? description.trim() : "",
      category: cleanCategory,
      brand: typeof brand === "string" ? brand.trim() : "",
      price: parsedPrice,
      salePrice: parsedSalePrice,
      totalStock: Math.floor(parsedTotalStock),
      averageReview: 0,
    });

    await newProduct.save();

    res.status(201).json({
      success: true,
      data: newProduct,
    });

  } catch (error) {
    console.error("ADD PRODUCT ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error adding product",
    });
  }
};


// ✅ FETCH ALL PRODUCTS
const fetchAllProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("FETCH PRODUCTS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching products",
    });
  }
};


// ✅ EDIT PRODUCT (NO CLOUDINARY HERE)
const editProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    const {
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      images, // ✅ updated images array
    } = req.body || {};

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const nextPrice =
      price !== undefined ? parseNonNegativeNumber(price, null) : product.price;
    const nextSalePrice =
      salePrice !== undefined
        ? parseNonNegativeNumber(salePrice, 0)
        : product.salePrice ?? 0;
    const nextTotalStock =
      totalStock !== undefined
        ? parseNonNegativeNumber(totalStock, 0)
        : product.totalStock ?? 0;

    if (
      nextPrice === null ||
      nextSalePrice === null ||
      nextTotalStock === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Price, sale price, and stock must be non-negative numbers",
      });
    }

    if (nextSalePrice > nextPrice) {
      return res.status(400).json({
        success: false,
        message: "Sale price cannot exceed regular price",
      });
    }

    if (title !== undefined) {
      const cleanTitle = toTrimmedString(title);
      if (!cleanTitle) {
        return res.status(400).json({
          success: false,
          message: "Product title cannot be empty",
        });
      }
      product.title = cleanTitle;
    }

    if (category !== undefined) {
      const cleanCategory = toTrimmedString(category);
      if (!cleanCategory) {
        return res.status(400).json({
          success: false,
          message: "Product category cannot be empty",
        });
      }
      product.category = cleanCategory;
    }

    if (description !== undefined) {
      product.description = typeof description === "string" ? description.trim() : "";
    }
    if (brand !== undefined) {
      product.brand = typeof brand === "string" ? brand.trim() : "";
    }
    product.price = nextPrice;
    product.salePrice = nextSalePrice;
    product.totalStock = Math.floor(nextTotalStock);

    if (Array.isArray(images)) {
      product.images = images;
    }

    await product.save();

    res.status(200).json({
      success: true,
      data: product,
    });

  } catch (error) {
    console.error("EDIT PRODUCT ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error editing product",
    });
  }
};


// ✅ DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Promise.all([
      Cart.updateMany({}, { $pull: { items: { productId: deletedProduct._id } } }),
      ProductReview.deleteMany({ productId: deletedProduct._id.toString() }),
    ]);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });

  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting product",
    });
  }
};


module.exports = {
  handleImageUpload,
  addProduct,
  fetchAllProducts,
  editProduct,
  deleteProduct,
};