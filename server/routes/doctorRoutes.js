const express = require("express");

const {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  getDoctorDashboard,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllDoctorsForAdmin,
  updateDoctorVerification,
  updateDoctorByAdmin,
  deleteDoctorByAdmin,
  getRecommendedDoctors,
} = require("../controllers/doctorController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================================
   PUBLIC ROUTES
========================================= */

// Get all verified doctors
router.get("/", getAllDoctors);

// AI Recommended Doctors
router.get(
  "/recommended",
  protect,
  authorizeRoles("patient"),
  getRecommendedDoctors
);

/* =========================================
   DOCTOR ROUTES
========================================= */

// My Profile
router.get(
  "/me/profile",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile
);

router.put(
  "/me/profile",
  protect,
  authorizeRoles("doctor"),
  updateMyDoctorProfile
);

// Dashboard
router.get(
  "/me/dashboard",
  protect,
  authorizeRoles("doctor"),
  getDoctorDashboard
);

// Appointments
router.get(
  "/me/appointments",
  protect,
  authorizeRoles("doctor"),
  getDoctorAppointments
);

router.patch(
  "/me/appointments/:id",
  protect,
  authorizeRoles("doctor"),
  updateAppointmentStatus
);

/* =========================================
   ADMIN ROUTES
========================================= */

// Add Doctor
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addDoctor
);

// Get All Doctors
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllDoctorsForAdmin
);

// Verify Doctor
router.patch(
  "/admin/:id/verify",
  protect,
  authorizeRoles("admin"),
  updateDoctorVerification
);

// Update Doctor
router.put(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  updateDoctorByAdmin
);

// Delete Doctor
router.delete(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  deleteDoctorByAdmin
);

/* =========================================
   DYNAMIC ROUTE (Always Last)
========================================= */

router.get("/:id", getDoctorById);

module.exports = router;