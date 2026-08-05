const express = require("express");


const {
  savePatientProfile,
  getPatientProfile,
  getMedicalHistory,
} = require("../controllers/patientController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("patient"));

router.get("/profile", getPatientProfile);
router.put("/profile", savePatientProfile);
router.get(
  "/medical-history",
  protect,
  authorizeRoles("patient"),
  getMedicalHistory
);

module.exports = router;