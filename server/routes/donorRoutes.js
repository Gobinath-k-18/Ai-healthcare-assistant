const express = require("express");

const {
  saveDonorProfile,
  getMyDonorProfile,
  searchDonors,
} = require("../controllers/donorController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public donor search
router.get("/", searchDonors);

// Donor-only routes
router.get(
  "/profile",
  protect,
  authorizeRoles("donor"),
  getMyDonorProfile
);

router.put(
  "/profile",
  protect,
  authorizeRoles("donor"),
  saveDonorProfile
);

module.exports = router;