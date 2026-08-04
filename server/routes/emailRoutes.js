const express = require("express");

const {
  sendTestEmail,
} = require("../controllers/emailController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/test",
  protect,
  authorizeRoles("admin"),
  sendTestEmail
);

module.exports = router;