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
} = require("../controllers/doctorController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getAllDoctors);

// Logged-in doctor routes
router.get(
  "/me/profile",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile
);

router.get(
  "/me/dashboard",
  protect,
  authorizeRoles("doctor"),
  getDoctorDashboard
);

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

router.put(
  "/me/profile",
  protect,
  authorizeRoles("doctor"),
  updateMyDoctorProfile
);

// Admin route
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addDoctor
);
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllDoctorsForAdmin
);
router.patch(
  "/admin/:id/verify",
  protect,
  authorizeRoles("admin"),
  updateDoctorVerification
);
router.put(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  updateDoctorByAdmin
);
router.delete(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  deleteDoctorByAdmin
);
// Keep dynamic route last
router.get("/:id", getDoctorById);

module.exports = router;