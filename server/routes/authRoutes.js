const express = require("express");

const {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword,
  changePassword,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Authentication
router.post("/register", registerUser);

router.post("/login", loginUser);

// Forgot Password
router.post(
  "/forgot-password",
  forgotPassword
);

// Reset Password
router.put(
  "/reset-password/:token",
  resetPassword
);

// Logged-in User Profile
router.get(
  "/me",
  protect,
  getProfile
);
router.put(
  "/change-password",
  protect,
  changePassword
);

module.exports = router;