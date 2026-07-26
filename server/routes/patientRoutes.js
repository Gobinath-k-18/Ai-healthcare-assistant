const express = require("express");


const {
  savePatientProfile,
  getPatientProfile,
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

module.exports = router;