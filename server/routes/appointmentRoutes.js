const express = require("express");

const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
} = require("../controllers/appointmentController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("patient"));

router.post("/", bookAppointment);
router.get("/my-appointments", getMyAppointments);
router.patch("/:id/cancel", cancelAppointment);

module.exports = router;