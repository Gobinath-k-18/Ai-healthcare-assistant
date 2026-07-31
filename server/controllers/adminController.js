const User = require("../models/User");
const Appointment = require("../models/Appointment");
const BloodRequest = require("../models/BloodRequest");
const SymptomAnalysis = require("../models/SymptomAnalysis");

const getDashboardStats = async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({
      role: "patient",
    });

    const totalDoctors = await User.countDocuments({
      role: "doctor",
    });

    const totalAppointments =
      await Appointment.countDocuments();

    const totalBloodRequests =
      await BloodRequest.countDocuments();

    const totalAIReports =
      await SymptomAnalysis.countDocuments();

    const recentAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("patient", "name")
      .populate("doctor", "name");

    const recentBloodRequests = await BloodRequest.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("patient", "name");

    const recentAIReports = await SymptomAnalysis.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("patient", "name");

    res.status(200).json({
      success: true,

      statistics: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalBloodRequests,
        totalAIReports,
      },

      recentAppointments,
      recentBloodRequests,
      recentAIReports,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};

module.exports = {
  getDashboardStats,
};