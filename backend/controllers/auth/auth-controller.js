const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
});

// Register user
const registerUser = async (req, res) => {
  try {
    const { userName, email, password } = req.body || {};

    if (
      typeof userName !== "string" ||
      !userName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUserName = userName.trim();
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { userName: normalizedUserName }],
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          existingUser.email === normalizedEmail
            ? "User already exists with this email"
            : "Username is already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = new User({
      userName: normalizedUserName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    await newUser.save();

    res.status(201).json({ success: true, message: "Registration successful" });
  } catch (err) {
    if (err?.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!process.env.CLIENT_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured",
      });
    }

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user)
      return res.status(400).json({ success: false, message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ success: false, message: "Incorrect password" });

    const token = jwt.sign(
      { id: user._id, email: user.email, userName: user.userName, role: user.role },
      process.env.CLIENT_SECRET_KEY,
      { expiresIn: "60m" }
    );

    res
      .cookie("token", token, {
        ...getCookieOptions(),
        maxAge: 60 * 60 * 1000,
      })
      .json({
        success: true,
        message: "Logged in successfully",
        user: { id: user._id, userName: user.userName, email: user.email, role: user.role },
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Logout user
const logoutUser = (req, res) => {
  res.clearCookie("token", getCookieOptions()).json({
    success: true,
    message: "Logged out successfully",
  });
};

module.exports = { registerUser, loginUser, logoutUser };
