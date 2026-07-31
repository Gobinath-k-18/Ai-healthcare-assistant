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

// Patient and donor can view donor profile
router.get(
  "/profile",
  protect,
  authorizeRoles("patient", "donor"),
  getMyDonorProfile
);

// Patient and donor can create/update donor profile
router.put(
  "/profile",
  protect,
  authorizeRoles("patient", "donor"),
  saveDonorProfile
);

module.exports = router;