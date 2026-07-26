const Patient = require("../models/Patient");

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

module.exports = {
  savePatientProfile,
  getPatientProfile,
};