const Doctor = require("../models/Doctor");

// Add doctor
const addDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctor,
    });
  } catch (error) {
    console.error("Add doctor error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while adding doctor",
    });
  }
};

// Get all doctors
const getAllDoctors = async (req, res) => {
  try {
    const { specialization, location } = req.query;

    const filter = {
      isVerified: true,
    };

    if (specialization) {
      filter.specialization = {
        $regex: specialization,
        $options: "i",
      };
    }

    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    const doctors = await Doctor.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Get doctors error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching doctors",
    });
  }
};

// Get one doctor
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID",
    });
  }
};

module.exports = {
  addDoctor,
  getAllDoctors,
  getDoctorById,
};