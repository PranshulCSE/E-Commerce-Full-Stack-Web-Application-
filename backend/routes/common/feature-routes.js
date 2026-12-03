const express = require("express");

const {
  addFeatureImage,
  getFeatureImages,
} = require("../../controllers/common/feature-controller");

const router = express.Router();
const authMiddleware = require("../../middleware/auth");
const { requireAdmin } = authMiddleware;

router.post("/add", authMiddleware, requireAdmin, addFeatureImage);
router.get("/get", getFeatureImages);

module.exports = router;
