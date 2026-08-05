const express = require("express");

const {
  saveDonorProfile,
  getMyDonorProfile,
  getAvailableDonors,
  updateDonorAvailability,
} = require("../controllers/donorController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Patient can view verified available donors
router.get(
  "/available",
  protect,
  authorizeRoles(
    "patient",
    "admin"
  ),
  getAvailableDonors
);

// Logged-in donor profile
router.get(
  "/me",
  protect,
  authorizeRoles("donor"),
  getMyDonorProfile
);

// Create or update donor profile
router.post(
  "/profile",
  protect,
  authorizeRoles("donor"),
  saveDonorProfile
);

router.put(
  "/profile",
  protect,
  authorizeRoles("donor"),
  saveDonorProfile
);

// Change availability
router.patch(
  "/availability",
  protect,
  authorizeRoles("donor"),
  updateDonorAvailability
);

module.exports = router;