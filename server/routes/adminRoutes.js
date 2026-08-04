const express = require("express");

const {
  getDashboardStats,
  getAllPatients,
  getPatientById,
  deletePatient,
  getAllAppointmentsForAdmin,
  updateAppointmentStatus,
  deleteAppointmentByAdmin,
  getAllBloodRequestsForAdmin,
updateBloodRequestStatus,
deleteBloodRequestByAdmin,
getAdminAnalytics,
getAllAIReportsForAdmin,
getAIReportById,
deleteAIReportByAdmin,
} = require("../controllers/adminController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/dashboard-stats",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);
router.get(
  "/patients",
  protect,
  authorizeRoles("admin"),
  getAllPatients
);

router.get(
  "/patients/:id",
  protect,
  authorizeRoles("admin"),
  getPatientById
);

router.delete(
  "/patients/:id",
  protect,
  authorizeRoles("admin"),
  deletePatient
);
router.get(
  "/appointments",
  protect,
  authorizeRoles("admin"),
  getAllAppointmentsForAdmin
);
router.patch(
  "/appointments/:id/status",
  protect,
  authorizeRoles("admin"),
  updateAppointmentStatus
);
router.delete(
  "/appointments/:id",
  protect,
  authorizeRoles("admin"),
  deleteAppointmentByAdmin
);
router.get(
  "/blood-requests",
  protect,
  authorizeRoles("admin"),
  getAllBloodRequestsForAdmin
);

router.patch(
  "/blood-requests/:id/status",
  protect,
  authorizeRoles("admin"),
  updateBloodRequestStatus
);

router.delete(
  "/blood-requests/:id",
  protect,
  authorizeRoles("admin"),
  deleteBloodRequestByAdmin
);router.get(
  "/analytics",
  protect,
  authorizeRoles("admin"),
  getAdminAnalytics
);
router.get(
  "/ai-reports",
  protect,
  authorizeRoles("admin"),
  getAllAIReportsForAdmin
);

router.get(
  "/ai-reports/:id",
  protect,
  authorizeRoles("admin"),
  getAIReportById
);

router.delete(
  "/ai-reports/:id",
  protect,
  authorizeRoles("admin"),
  deleteAIReportByAdmin
);


module.exports = router;