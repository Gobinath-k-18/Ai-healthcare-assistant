const express = require("express");

const {
  addDoctor,
  getAllDoctors,
  getDoctorById,
} = require("../controllers/doctorController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getAllDoctors);
router.get("/:id", getDoctorById);

// Admin protected route
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addDoctor
);

module.exports = router;