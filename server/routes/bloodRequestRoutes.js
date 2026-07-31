const express = require("express");

const {
  createBloodRequest,
  getMyBloodRequests,
  getIncomingRequests,
  respondToBloodRequest,
  cancelBloodRequest,
} = require("../controllers/bloodRequestController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Patient routes
router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  createBloodRequest
);

router.get(
  "/my-requests",
  protect,
  authorizeRoles("patient"),
  getMyBloodRequests
);

router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("patient"),
  cancelBloodRequest
);

// Donor routes
router.get(
  "/incoming",
  protect,
  authorizeRoles("patient", "donor"),
  getIncomingRequests
);

router.patch(
  "/:id/respond",
  protect,
  authorizeRoles("patient", "donor"),
  respondToBloodRequest
);

module.exports = router;