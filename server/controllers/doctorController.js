const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// Add doctor - Admin only
const addDoctor = async (req, res) => {
  try {
    const {
      user,
      name,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      availableDays,
      availableTime,
      consultationFee,
      isVerified,
    } = req.body;

    if (
      !user ||
      !name ||
      !specialization ||
      !qualification ||
      experience === undefined ||
      !hospital ||
      !location ||
      !availableTime ||
      consultationFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All required doctor fields must be provided",
      });
    }

    const existingDoctor = await Doctor.findOne({
      user,
    });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "Doctor profile already exists for this user",
      });
    }

    const doctor = await Doctor.create({
      user,
      name,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      availableDays: Array.isArray(availableDays)
        ? availableDays
        : [],
      availableTime,
      consultationFee,
      isVerified:
        typeof isVerified === "boolean"
          ? isVerified
          : false,
    });

    await doctor.populate(
      "user",
      "name email role"
    );

    return res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctor,
    });
  } catch (error) {
    console.error(
      "Add doctor error:",
      error.message
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Doctor profile already exists for this user",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while adding doctor",
    });
  }
};

// Get all verified doctors
const getAllDoctors = async (req, res) => {
  try {
    const {
      specialization,
      location,
    } = req.query;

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

    const doctors = await Doctor.find(filter)
      .populate(
        "user",
        "name email role"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error(
      "Get doctors error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching doctors",
    });
  }
};

// Get one doctor
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(
      req.params.id
    ).populate(
      "user",
      "name email role"
    );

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

// Get logged-in doctor profile
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    }).populate(
      "user",
      "name email role"
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message:
          "Doctor profile not found for this account",
      });
    }

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    console.error(
      "Get doctor profile error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching doctor profile",
    });
  }
};

// Get doctor dashboard stats
const getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    }).populate(
      "user",
      "name email role"
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message:
          "Doctor profile not found for this account",
      });
    }

    const startOfToday = new Date();
    startOfToday.setHours(
      0,
      0,
      0,
      0
    );

    const endOfToday = new Date();
    endOfToday.setHours(
      23,
      59,
      59,
      999
    );

    const [
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      todayAppointmentsCount,
      recentAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({
        doctor: doctor._id,
      }),

      Appointment.countDocuments({
        doctor: doctor._id,
        status: "pending",
      }),

      Appointment.countDocuments({
        doctor: doctor._id,
        status: "confirmed",
      }),

      Appointment.countDocuments({
        doctor: doctor._id,
        status: "completed",
      }),

      Appointment.countDocuments({
        doctor: doctor._id,
        appointmentDate: {
          $gte: startOfToday,
          $lte: endOfToday,
        },
      }),

      Appointment.find({
        doctor: doctor._id,
      })
        .populate(
          "patient",
          "name email"
        )
        .sort({
          appointmentDate: 1,
          appointmentTime: 1,
        })
        .limit(10),
    ]);

    return res.status(200).json({
      success: true,
      doctor,
      statistics: {
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        todayAppointments:
          todayAppointmentsCount,
      },
      recentAppointments,
    });
  } catch (error) {
    console.error(
      "Doctor dashboard error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while loading doctor dashboard",
    });
  }
};

// Get logged-in doctor's appointments
const getDoctorAppointments = async (
  req,
  res
) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message:
          "Doctor profile not found for this account",
      });
    }

    const filter = {
      doctor: doctor._id,
    };

    if (req.query.status) {
      filter.status =
        req.query.status;
    }

    const appointments =
      await Appointment.find(filter)
        .populate(
          "patient",
          "name email"
        )
        .sort({
          appointmentDate: 1,
          appointmentTime: 1,
        });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error(
      "Get doctor appointments error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching appointments",
    });
  }
};

// Update appointment status and notes
const updateAppointmentStatus = async (
  req,
  res
) => {
  try {
    const {
      status,
      notes,
    } = req.body;

    const allowedStatuses = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

    if (
      !status ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Status must be confirmed, completed or cancelled",
      });
    }

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message:
          "Doctor profile not found for this account",
      });
    }

    const appointment =
      await Appointment.findOne({
        _id: req.params.id,
        doctor: doctor._id,
      });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (
      appointment.status === "completed" ||
      appointment.status === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: `Appointment is already ${appointment.status}`,
      });
    }

    appointment.status = status;

    if (
      typeof notes === "string"
    ) {
      appointment.notes =
        notes.trim();
    }

    await appointment.save();

    await appointment.populate(
      "patient",
      "name email"
    );

    return res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully`,
      appointment,
    });
  } catch (error) {
    console.error(
      "Update appointment error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message:
          "Invalid appointment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating appointment",
    });
  }
};
const updateMyDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      availableDays,
      availableTime,
      consultationFee,
    } = req.body;

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    if (name !== undefined) doctor.name = name.trim();
    if (specialization !== undefined) {
      doctor.specialization = specialization.trim();
    }
    if (qualification !== undefined) {
      doctor.qualification = qualification.trim();
    }
    if (experience !== undefined) {
      doctor.experience = Number(experience);
    }
    if (hospital !== undefined) {
      doctor.hospital = hospital.trim();
    }
    if (location !== undefined) {
      doctor.location = location.trim();
    }
    if (Array.isArray(availableDays)) {
      doctor.availableDays = availableDays;
    }
    if (availableTime !== undefined) {
      doctor.availableTime = availableTime.trim();
    }
    if (consultationFee !== undefined) {
      doctor.consultationFee = Number(consultationFee);
    }

    await doctor.save();

    await doctor.populate(
      "user",
      "name email role"
    );

    return res.status(200).json({
      success: true,
      message: "Doctor profile updated successfully",
      doctor,
    });
  } catch (error) {
    console.error(
      "Update doctor profile error:",
      error.message
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating doctor profile",
    });
  }
};
// Admin gets all doctors
const getAllDoctorsForAdmin = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error(
      "Admin get doctors error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching doctors",
    });
  }
};
// Admin verifies or unverifies doctor
const updateDoctorVerification = async (req, res) => {
  try {
    const { isVerified } = req.body;

    if (typeof isVerified !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isVerified must be true or false",
      });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    doctor.isVerified = isVerified;

    await doctor.save();

    await doctor.populate(
      "user",
      "name email role"
    );

    return res.status(200).json({
      success: true,
      message: isVerified
        ? "Doctor verified successfully"
        : "Doctor verification removed successfully",
      doctor,
    });
  } catch (error) {
    console.error(
      "Update doctor verification error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating doctor verification",
    });
  }
};
// Admin updates doctor details
const updateDoctorByAdmin = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const {
      name,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      availableDays,
      availableTime,
      consultationFee,
      isVerified,
    } = req.body;

    if (name !== undefined)
      doctor.name = name.trim();

    if (specialization !== undefined)
      doctor.specialization =
        specialization.trim();

    if (qualification !== undefined)
      doctor.qualification =
        qualification.trim();

    if (experience !== undefined)
      doctor.experience = Number(experience);

    if (hospital !== undefined)
      doctor.hospital = hospital.trim();

    if (location !== undefined)
      doctor.location = location.trim();

    if (Array.isArray(availableDays))
      doctor.availableDays = availableDays;

    if (availableTime !== undefined)
      doctor.availableTime =
        availableTime.trim();

    if (consultationFee !== undefined)
      doctor.consultationFee =
        Number(consultationFee);

    if (typeof isVerified === "boolean")
      doctor.isVerified = isVerified;

    await doctor.save();

    await doctor.populate(
      "user",
      "name email role"
    );

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating doctor",
    });
  }
};
// Admin deletes doctor
const deleteDoctorByAdmin = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    await doctor.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("Delete doctor error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while deleting doctor",
    });
  }
};
const getRecommendedDoctors = async (req, res) => {
  try {
    const department = req.query.department
      ?.trim();

    if (!department) {
      return res.status(400).json({
        success: false,
        message:
          "Recommended department is required",
      });
    }

    const normalizedDepartment =
      department.toLowerCase();

    let doctors = await Doctor.find({
      isVerified: true,
      specialization: {
        $regex: department,
        $options: "i",
      },
    })
      .select(
        "name email specialization qualification experience hospital location consultationFee availableDays availableTime isVerified"
      )
      .sort({
        experience: -1,
        consultationFee: 1,
      });

    // Department and specialization names sometimes differ.
    // Apply common department mappings as fallback.
    if (doctors.length === 0) {
      const departmentMappings = {
        "general medicine": [
          "general physician",
          "general medicine",
          "internal medicine",
          "physician",
        ],

        cardiology: [
          "cardiology",
          "cardiologist",
        ],

        dermatology: [
          "dermatology",
          "dermatologist",
          "skin specialist",
        ],

        orthopedics: [
          "orthopedics",
          "orthopedic",
          "orthopaedics",
          "orthopaedic",
        ],

        neurology: [
          "neurology",
          "neurologist",
        ],

        pediatrics: [
          "pediatrics",
          "pediatrician",
          "paediatrics",
          "child specialist",
        ],

        gynecology: [
          "gynecology",
          "gynaecology",
          "gynecologist",
          "gynaecologist",
        ],

        ent: [
          "ent",
          "otorhinolaryngology",
          "ear nose throat",
        ],

        ophthalmology: [
          "ophthalmology",
          "ophthalmologist",
          "eye specialist",
        ],

        psychiatry: [
          "psychiatry",
          "psychiatrist",
          "mental health",
        ],

        pulmonology: [
          "pulmonology",
          "pulmonologist",
          "chest specialist",
          "respiratory medicine",
        ],

        gastroenterology: [
          "gastroenterology",
          "gastroenterologist",
        ],
      };

      const keywords =
        departmentMappings[
          normalizedDepartment
        ] || [normalizedDepartment];

      doctors = await Doctor.find({
        isVerified: true,

        $or: keywords.map((keyword) => ({
          specialization: {
            $regex: keyword,
            $options: "i",
          },
        })),
      })
        .select(
          "name email specialization qualification experience hospital location consultationFee availableDays availableTime isVerified"
        )
        .sort({
          experience: -1,
          consultationFee: 1,
        });
    }

    return res.status(200).json({
      success: true,
      department,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error(
      "Get recommended doctors error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while recommending doctors",
    });
  }
};

module.exports = {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  getDoctorDashboard,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllDoctorsForAdmin,
  updateDoctorVerification,
  updateDoctorByAdmin,
  deleteDoctorByAdmin,
  getRecommendedDoctors,
};
