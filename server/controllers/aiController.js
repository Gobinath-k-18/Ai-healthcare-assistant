const { analyzeSymptoms } = require("../services/geminiService");
const SymptomAnalysis = require("../models/SymptomAnalysis");

const symptomChecker = async (req, res) => {
  try {
    const {
      symptoms,
      age,
      gender,
      duration,
      severity,
      additionalInformation,
    } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({
        success: false,
        message: "Symptoms are required",
      });
    }

    if (!age || !gender || !duration || !severity) {
      return res.status(400).json({
        success: false,
        message:
          "Age, gender, duration and severity are required",
      });
    }

    const patientDetails = {
      symptoms: symptoms.trim(),
      age,
      gender,
      duration: duration.trim(),
      severity,
      additionalInformation:
        additionalInformation?.trim() || "Not provided",
    };

    const result = await analyzeSymptoms(patientDetails);

    const savedAnalysis = await SymptomAnalysis.create({
      patient: req.user._id,
      symptoms: patientDetails.symptoms,
      age: Number(age),
      gender,
      duration: patientDetails.duration,
      severity,
      additionalInformation:
        additionalInformation?.trim() || "",
      department:
        result.department || "General Medicine",
      urgency: result.urgency || "Low",
      possibleConditions:
        result.possibleConditions || [],
      recommendations:
        result.recommendations || [],
      warningSigns: result.warningSigns || [],
      summary:
        result.summary ||
        "Consult a qualified doctor for further evaluation.",
    });

    return res.status(200).json({
      success: true,
      message: "Symptoms analysed successfully",
      analysis: savedAnalysis,
    });
  } catch (error) {
    console.error("AI symptom analysis error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "AI analysis failed. Please try again later.",
    });
  }
};

const getMySymptomHistory = async (req, res) => {
  try {
    const history = await SymptomAnalysis.find({
      patient: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get symptom history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch symptom history",
    });
  }
};

const getSymptomAnalysisById = async (req, res) => {
  try {
    const analysis = await SymptomAnalysis.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Symptom analysis not found",
      });
    }

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("Get symptom analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch symptom analysis",
    });
  }
};

const deleteSymptomAnalysis = async (req, res) => {
  try {
    const analysis = await SymptomAnalysis.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Symptom analysis not found",
      });
    }

    await analysis.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Symptom analysis deleted successfully",
    });
  } catch (error) {
    console.error("Delete symptom analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete symptom analysis",
    });
  }
};

module.exports = {
  symptomChecker,
  getMySymptomHistory,
  getSymptomAnalysisById,
  deleteSymptomAnalysis,
};