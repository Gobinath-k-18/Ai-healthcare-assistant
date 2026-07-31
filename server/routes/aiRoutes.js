const express = require("express");

const {
  symptomChecker,
  getMySymptomHistory,
  getSymptomAnalysisById,
  deleteSymptomAnalysis,
} = require("../controllers/aiController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/symptom-check", protect, symptomChecker);

router.get(
  "/symptom-history",
  protect,
  getMySymptomHistory
);

router.get(
  "/symptom-history/:id",
  protect,
  getSymptomAnalysisById
);

router.delete(
  "/symptom-history/:id",
  protect,
  deleteSymptomAnalysis
);

module.exports = router;