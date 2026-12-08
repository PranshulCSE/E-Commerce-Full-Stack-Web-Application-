const path = require("path");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");

if (!process.env.CLOUDINARY_CLOUD_NAME) {
  require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      return cb(null, true);
    }
    const err = new Error("Only image files are allowed");
    err.status = 400;
    return cb(err);
  },
});

async function imageUploadUtil(fileBuffer, mimetype) {
  if (!fileBuffer || !mimetype) throw new Error("No file buffer or mimetype provided");

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error("Cloudinary credentials are not configured");
  }

  try {
    const base64String = Buffer.from(fileBuffer).toString("base64");
    const dataURI = `data:${mimetype};base64,${base64String}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      resource_type: "auto",
      folder: "mern-project",
      timeout: 60000, // 60 sec
    });

    return result; // contains secure_url
  } catch (error) {
    console.error("Cloudinary full error:", error);
    throw new Error("Cloudinary upload failed: " + (error.message || JSON.stringify(error)));
  }
}

module.exports = { upload, imageUploadUtil };
