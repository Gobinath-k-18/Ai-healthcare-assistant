const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const SymptomAnalysis = require("../models/SymptomAnalysis");
const BloodRequest = require("../models/BloodRequest");
// Create or update patient profile
const savePatientProfile = async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        success: false,
        message: "Only patients can create or update a patient profile",
      });
    }

    const {
      age,
      gender,
      bloodGroup,
      phone,
      address,
      medicalHistory,
      allergies,
    } = req.body;

    const profileData = {
      age,
      gender,
      bloodGroup,
      phone,
      address,
      medicalHistory,
      allergies,
    };

    const patient = await Patient.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: profileData,
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      }
    ).populate("user", "name email role");

    return res.status(200).json({
      success: true,
      message: "Patient profile saved successfully",
      patient,
    });
  } catch (error) {
    console.error("Save patient profile error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while saving patient profile",
    });
  }
};

// Get logged-in patient profile
const getPatientProfile = async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        success: false,
        message: "Only patients can access this profile",
      });
    }

    const patient = await Patient.findOne({
      user: req.user._id,
    }).populate("user", "name email role");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    console.error("Get patient profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching patient profile",
    });
  }
};
// Get complete medical history for logged-in patient
const getMedicalHistory = async (req, res) => {
  try {
    const patientId = req.user._id;

    const [
      appointments,
      aiReports,
      bloodRequests,
    ] = await Promise.all([
      Appointment.find({
        patient: patientId,
      })
        .populate(
          "doctor",
          "name specialization hospital location consultationFee"
        )
        .sort({
          createdAt: -1,
        }),

      SymptomAnalysis.find({
        patient: patientId,
      }).sort({
        createdAt: -1,
      }),

      BloodRequest.find({
        patient: patientId,
      })
        .populate({
          path: "donor",
          select:
            "bloodGroup phone location isAvailable isVerified user",
          populate: {
            path: "user",
            select: "name email",
          },
        })
        .sort({
          createdAt: -1,
        }),
    ]);

    const completedAppointments =
      appointments.filter(
        (appointment) =>
          appointment.status === "completed"
      ).length;

    const pendingAppointments =
      appointments.filter(
        (appointment) =>
          appointment.status === "pending"
      ).length;

    const confirmedAppointments =
      appointments.filter(
        (appointment) =>
          appointment.status === "confirmed"
      ).length;

    const cancelledAppointments =
      appointments.filter(
        (appointment) =>
          appointment.status === "cancelled"
      ).length;

    const acceptedBloodRequests =
      bloodRequests.filter(
        (request) =>
          request.status === "accepted"
      ).length;

    const pendingBloodRequests =
      bloodRequests.filter(
        (request) =>
          request.status === "pending"
      ).length;

    const highUrgencyReports =
      aiReports.filter((report) => {
        const urgency =
          report.urgency?.toLowerCase();

        return (
          urgency === "high" ||
          urgency === "critical" ||
          urgency === "emergency"
        );
      }).length;

    const recentActivities = [
      ...appointments.map(
        (appointment) => ({
          id: appointment._id,
          type: "appointment",
          title: `Appointment with ${
            appointment.doctor?.name ||
            "Doctor"
          }`,
          description: `${
            appointment.doctor
              ?.specialization ||
            "Specialization unavailable"
          } - ${appointment.status}`,
          status: appointment.status,
          date: appointment.createdAt,
          link: "/appointments",
        })
      ),

      ...aiReports.map((report) => ({
        id: report._id,
        type: "ai_report",
        title: "AI Symptom Analysis",
        description: `${
          report.department ||
          "General Medicine"
        } - ${
          report.urgency || "Low"
        } urgency`,
        status:
          report.urgency || "Low",
        date: report.createdAt,
        link: "/symptom-history",
      })),

      ...bloodRequests.map(
        (request) => ({
          id: request._id,
          type: "blood_request",
          title: `Blood Request - ${
            request.bloodGroup ||
            "Unknown group"
          }`,
          description: `${
            request.hospitalName ||
            "Hospital unavailable"
          } - ${request.status}`,
          status: request.status,
          date: request.createdAt,
          link: "/blood-requests",
        })
      ),
    ]
      .sort(
        (firstItem, secondItem) =>
          new Date(secondItem.date) -
          new Date(firstItem.date)
      )
      .slice(0, 10);

    return res.status(200).json({
      success: true,

      summary: {
        totalAppointments:
          appointments.length,

        completedAppointments,
        pendingAppointments,
        confirmedAppointments,
        cancelledAppointments,

        totalAIReports:
          aiReports.length,

        highUrgencyReports,

        totalBloodRequests:
          bloodRequests.length,

        acceptedBloodRequests,
        pendingBloodRequests,
      },

      appointments,
      aiReports,
      bloodRequests,
      recentActivities,
    });
  } catch (error) {
    console.error(
      "Get medical history error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching medical history",
    });
  }
};

module.exports = {
  savePatientProfile,
  getPatientProfile,
  getMedicalHistory,
};