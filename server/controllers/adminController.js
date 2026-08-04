const User = require("../models/User");
const Appointment = require("../models/Appointment");
const BloodRequest = require("../models/BloodRequest");
const SymptomAnalysis = require("../models/SymptomAnalysis");
const Donor = require("../models/Donor");
const Doctor = require("../models/Doctor");
const sendEmail = require("../utils/sendEmail");

 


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



// Get all patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await User.find({
      role: "patient",
    })
      .select("-password")
      .sort({
        createdAt: -1,
      });

    const patientData = await Promise.all(
      patients.map(async (patient) => {
        const [
          appointmentCount,
          aiReportCount,
          bloodRequestCount,
          donorProfile,
        ] = await Promise.all([
          Appointment.countDocuments({
            patient: patient._id,
          }),

          SymptomAnalysis.countDocuments({
            patient: patient._id,
          }),

          BloodRequest.countDocuments({
            patient: patient._id,
          }),

          Donor.findOne({
            user: patient._id,
          }).select(
            "bloodGroup gender age phone location isAvailable isVerified"
          ),
        ]);

        return {
          ...patient.toObject(),
          appointmentCount,
          aiReportCount,
          bloodRequestCount,
          donorProfile: donorProfile || null,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: patientData.length,
      patients: patientData,
    });
  } catch (error) {
    console.error(
      "Get all patients error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching patients",
    });
  }
};

// Get one patient
const getPatientById = async (req, res) => {
  try {
    const patient = await User.findOne({
      _id: req.params.id,
      role: "patient",
    }).select("-password");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const [
      appointments,
      aiReports,
      bloodRequests,
      donorProfile,
    ] = await Promise.all([
      Appointment.find({
        patient: patient._id,
      })
        .populate(
          "doctor",
          "name specialization hospital"
        )
        .sort({
          createdAt: -1,
        }),

      SymptomAnalysis.find({
        patient: patient._id,
      }).sort({
        createdAt: -1,
      }),

      BloodRequest.find({
        patient: patient._id,
      }).sort({
        createdAt: -1,
      }),

      Donor.findOne({
        user: patient._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      patient,
      appointments,
      aiReports,
      bloodRequests,
      donorProfile,
    });
  } catch (error) {
    console.error(
      "Get patient error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching patient",
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    const patient = await User.findOne({
      _id: req.params.id,
      role: "patient",
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    await Promise.all([
      Appointment.deleteMany({
        patient: patient._id,
      }),

      SymptomAnalysis.deleteMany({
        patient: patient._id,
      }),

      BloodRequest.deleteMany({
        patient: patient._id,
      }),

      Donor.deleteMany({
        user: patient._id,
      }),
    ]);

    await patient.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete patient error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting patient",
    });
  }
};
// Admin gets all appointments
const getAllAppointmentsForAdmin = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (
      status &&
      ["pending", "confirmed", "completed", "cancelled"].includes(
        status
      )
    ) {
      filter.status = status;
    }

    let appointments = await Appointment.find(filter)
      .populate("patient", "name email")
      .populate(
        "doctor",
        "name specialization hospital location"
      )
      .sort({
        appointmentDate: -1,
        appointmentTime: -1,
      });

    if (search?.trim()) {
      const keyword = search.trim().toLowerCase();

      appointments = appointments.filter((appointment) => {
        const patientName =
          appointment.patient?.name?.toLowerCase() || "";

        const patientEmail =
          appointment.patient?.email?.toLowerCase() || "";

        const doctorName =
          appointment.doctor?.name?.toLowerCase() || "";

        const specialization =
          appointment.doctor?.specialization?.toLowerCase() || "";

        const symptoms =
          appointment.symptoms?.toLowerCase() || "";

        return (
          patientName.includes(keyword) ||
          patientEmail.includes(keyword) ||
          doctorName.includes(keyword) ||
          specialization.includes(keyword) ||
          symptoms.includes(keyword)
        );
      });
    }

    const statistics = {
      total: await Appointment.countDocuments(),

      pending: await Appointment.countDocuments({
        status: "pending",
      }),

      confirmed: await Appointment.countDocuments({
        status: "confirmed",
      }),

      completed: await Appointment.countDocuments({
        status: "completed",
      }),

      cancelled: await Appointment.countDocuments({
        status: "cancelled",
      }),
    };

    return res.status(200).json({
      success: true,
      count: appointments.length,
      statistics,
      appointments,
    });
  } catch (error) {
    console.error(
      "Admin get appointments error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching appointments",
    });
  }
};
// Admin updates appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status",
      });
    }

    const appointment = await Appointment.findById(
      req.params.id
    )
      .populate("patient", "name email")
      .populate(
        "doctor",
        "name specialization hospital location"
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    appointment.status = status;
    await appointment.save();

    if (appointment.patient?.email) {
      try {
        const statusMessages = {
          pending:
            "Your appointment is currently pending.",
          confirmed:
            "Your appointment has been confirmed.",
          completed:
            "Your appointment has been marked as completed.",
          cancelled:
            "Your appointment has been cancelled.",
        };

        const statusColors = {
          pending: "#d97706",
          confirmed: "#2563eb",
          completed: "#059669",
          cancelled: "#dc2626",
        };

        await sendEmail({
          to: appointment.patient.email,

          subject: `Appointment ${status} - AI Healthcare`,

          text: `
Hello ${appointment.patient.name || "Patient"},

${statusMessages[status]}

Doctor: ${appointment.doctor?.name || "Doctor unavailable"}
Specialization: ${
            appointment.doctor?.specialization ||
            "Not available"
          }
Date: ${new Date(
            appointment.appointmentDate
          ).toLocaleDateString("en-IN")}
Time: ${appointment.appointmentTime}
Hospital: ${
            appointment.doctor?.hospital ||
            "Not available"
          }
Status: ${status}

AI Healthcare
          `.trim(),

          html: `
            <div style="
              max-width: 620px;
              margin: 0 auto;
              padding: 24px;
              font-family: Arial, sans-serif;
              background-color: #f8fafc;
            ">
              <div style="
                padding: 24px;
                border-radius: 16px 16px 0 0;
                background: linear-gradient(135deg, #2563eb, #4f46e5);
                color: white;
              ">
                <h1 style="margin: 0;">AI Healthcare</h1>
                <p style="margin: 8px 0 0;">
                  Appointment Status Update
                </p>
              </div>

              <div style="
                padding: 26px;
                border: 1px solid #e2e8f0;
                border-top: none;
                border-radius: 0 0 16px 16px;
                background-color: white;
              ">
                <h2 style="color: ${statusColors[status]};">
                  Appointment ${status}
                </h2>

                <p style="color: #475569;">
                  Hello ${appointment.patient.name || "Patient"},
                </p>

                <p style="color: #475569; line-height: 1.7;">
                  ${statusMessages[status]}
                </p>

                <div style="
                  margin-top: 20px;
                  padding: 18px;
                  border-radius: 12px;
                  background-color: #f8fafc;
                  border: 1px solid #e2e8f0;
                ">
                  <p>
                    <strong>Doctor:</strong>
                    ${appointment.doctor?.name || "Not available"}
                  </p>

                  <p>
                    <strong>Specialization:</strong>
                    ${
                      appointment.doctor?.specialization ||
                      "Not available"
                    }
                  </p>

                  <p>
                    <strong>Date:</strong>
                    ${new Date(
                      appointment.appointmentDate
                    ).toLocaleDateString("en-IN")}
                  </p>

                  <p>
                    <strong>Time:</strong>
                    ${appointment.appointmentTime}
                  </p>

                  <p>
                    <strong>Hospital:</strong>
                    ${
                      appointment.doctor?.hospital ||
                      "Not available"
                    }
                  </p>

                  <p>
                    <strong>Status:</strong>
                    <span style="
                      color: ${statusColors[status]};
                      font-weight: 700;
                      text-transform: capitalize;
                    ">
                      ${status}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error(
          "Appointment status email error:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Appointment status updated successfully",
      appointment,
    });
  } catch (error) {
    console.error(
      "Update appointment status error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating appointment",
    });
  }
};
// Admin deletes appointment
const deleteAppointmentByAdmin = async (req, res) => {
  try {
    const appointment = await Appointment.findById(
      req.params.id
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    await appointment.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Appointment deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete appointment error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting appointment",
    });
  }
};
// Admin gets all blood requests
const getAllBloodRequestsForAdmin = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    let bloodRequests = await BloodRequest.find(filter)
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    if (search?.trim()) {
      const keyword = search.trim().toLowerCase();

      bloodRequests = bloodRequests.filter((request) => {
        const patientName =
          request.patient?.name?.toLowerCase() || "";

        const patientEmail =
          request.patient?.email?.toLowerCase() || "";

        const bloodGroup =
          request.bloodGroup?.toLowerCase() ||
          request.requiredBloodGroup?.toLowerCase() ||
          "";

        const hospital =
          request.hospital?.toLowerCase() || "";

        const location =
          request.location?.toLowerCase() || "";

        return (
          patientName.includes(keyword) ||
          patientEmail.includes(keyword) ||
          bloodGroup.includes(keyword) ||
          hospital.includes(keyword) ||
          location.includes(keyword)
        );
      });
    }

    const statistics = {
      total: await BloodRequest.countDocuments(),
      pending: await BloodRequest.countDocuments({
        status: "pending",
      }),
      accepted: await BloodRequest.countDocuments({
        status: "accepted",
      }),
      rejected: await BloodRequest.countDocuments({
        status: "rejected",
      }),
      completed: await BloodRequest.countDocuments({
        status: "completed",
      }),
    };

    return res.status(200).json({
      success: true,
      count: bloodRequests.length,
      statistics,
      bloodRequests,
    });
  } catch (error) {
    console.error(
      "Admin get blood requests error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching blood requests",
    });
  }
};

// Admin updates blood request status
const updateBloodRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "accepted",
      "rejected",
      "cancelled",
      "completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood request status",
      });
    }

    const bloodRequest =
      await BloodRequest.findById(req.params.id)
        .populate("patient", "name email")
        .populate({
          path: "donor",
          select:
            "name bloodGroup phone location isAvailable isVerified user",
          populate: {
            path: "user",
            select: "name email",
          },
        });

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found",
      });
    }

    bloodRequest.status = status;
    bloodRequest.respondedAt = new Date();

    await bloodRequest.save();

    if (bloodRequest.patient?.email) {
      try {
        const statusMessages = {
          pending:
            "Your blood request is still pending.",
          accepted:
            "Your blood request has been accepted.",
          rejected:
            "Your blood request has been rejected.",
          cancelled:
            "Your blood request has been cancelled.",
          completed:
            "Your blood request has been completed.",
        };

        const statusColors = {
          pending: "#d97706",
          accepted: "#2563eb",
          rejected: "#dc2626",
          cancelled: "#64748b",
          completed: "#059669",
        };

        const donorName =
          bloodRequest.donor?.user?.name ||
          bloodRequest.donor?.name ||
          "Not available";

        const donorPhone =
          bloodRequest.donor?.phone ||
          "Not available";

        await sendEmail({
          to: bloodRequest.patient.email,

          subject: `Blood Request ${status} - AI Healthcare`,

          text: `
Hello ${bloodRequest.patient.name || "Patient"},

${statusMessages[status]}

Blood Group: ${bloodRequest.bloodGroup}
Units Required: ${bloodRequest.unitsRequired}
Hospital: ${bloodRequest.hospitalName}
Location: ${bloodRequest.hospitalLocation}
Required Date: ${new Date(
            bloodRequest.requiredDate
          ).toLocaleDateString("en-IN")}
Donor: ${donorName}
Donor Phone: ${donorPhone}
Status: ${status}

AI Healthcare
          `.trim(),

          html: `
            <div
              style="
                max-width: 620px;
                margin: 0 auto;
                padding: 24px;
                font-family: Arial, sans-serif;
                background-color: #f8fafc;
              "
            >
              <div
                style="
                  padding: 24px;
                  border-radius: 16px 16px 0 0;
                  background: linear-gradient(
                    135deg,
                    #dc2626,
                    #b91c1c
                  );
                  color: #ffffff;
                "
              >
                <h1 style="margin: 0;">
                  AI Healthcare
                </h1>

                <p style="margin: 8px 0 0;">
                  Blood Request Status Update
                </p>
              </div>

              <div
                style="
                  padding: 26px;
                  border: 1px solid #e2e8f0;
                  border-top: none;
                  border-radius: 0 0 16px 16px;
                  background-color: #ffffff;
                "
              >
                <h2
                  style="
                    color: ${statusColors[status]};
                    text-transform: capitalize;
                  "
                >
                  Blood request ${status}
                </h2>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  Hello ${
                    bloodRequest.patient.name || "Patient"
                  },
                </p>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  ${statusMessages[status]}
                </p>

                <div
                  style="
                    margin-top: 20px;
                    padding: 18px;
                    border-radius: 12px;
                    background-color: #f8fafc;
                    border: 1px solid #e2e8f0;
                  "
                >
                  <p>
                    <strong>Blood Group:</strong>
                    ${bloodRequest.bloodGroup}
                  </p>

                  <p>
                    <strong>Units Required:</strong>
                    ${bloodRequest.unitsRequired}
                  </p>

                  <p>
                    <strong>Hospital:</strong>
                    ${bloodRequest.hospitalName}
                  </p>

                  <p>
                    <strong>Location:</strong>
                    ${bloodRequest.hospitalLocation}
                  </p>

                  <p>
                    <strong>Required Date:</strong>
                    ${new Date(
                      bloodRequest.requiredDate
                    ).toLocaleDateString("en-IN")}
                  </p>

                  <p>
                    <strong>Donor:</strong>
                    ${donorName}
                  </p>

                  <p>
                    <strong>Donor Phone:</strong>
                    ${donorPhone}
                  </p>

                  <p>
                    <strong>Status:</strong>
                    <span
                      style="
                        color: ${statusColors[status]};
                        font-weight: 700;
                        text-transform: capitalize;
                      "
                    >
                      ${status}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error(
          "Blood request status email error:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Blood request status updated successfully",
      bloodRequest,
    });
  } catch (error) {
    console.error(
      "Update blood request status error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid blood request ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating blood request",
    });
  }
};
// Admin deletes blood request
const deleteBloodRequestByAdmin = async (req, res) => {
  try {
    const bloodRequest =
      await BloodRequest.findById(req.params.id);

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found",
      });
    }

    await bloodRequest.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blood request deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete blood request error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid blood request ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting blood request",
    });
  }
};
// Admin analytics dashboard
const getAdminAnalytics = async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalBloodRequests,
      totalAIReports,
      appointmentStatusData,
      bloodRequestStatusData,
      monthlyRegistrations,
      monthlyAppointments,
    ] = await Promise.all([
      User.countDocuments({
        role: "patient",
      }),

      Doctor.countDocuments(),

      Appointment.countDocuments(),

      BloodRequest.countDocuments(),

      SymptomAnalysis.countDocuments(),

      Appointment.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      BloodRequest.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      User.aggregate([
        {
          $match: {
            role: "patient",
          },
        },
        {
          $group: {
            _id: {
              year: {
                $year: "$createdAt",
              },
              month: {
                $month: "$createdAt",
              },
            },
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      Appointment.aggregate([
        {
          $group: {
            _id: {
              year: {
                $year: "$createdAt",
              },
              month: {
                $month: "$createdAt",
              },
            },
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),
    ]);

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const formattedRegistrations =
      monthlyRegistrations.map((item) => ({
        month: `${
          monthNames[item._id.month - 1]
        } ${item._id.year}`,
        count: item.count,
      }));

    const formattedAppointments =
      monthlyAppointments.map((item) => ({
        month: `${
          monthNames[item._id.month - 1]
        } ${item._id.year}`,
        count: item.count,
      }));

    const formatStatusData = (
      data,
      allowedStatuses
    ) => {
      return allowedStatuses.map((status) => {
        const matchedStatus = data.find(
          (item) => item._id === status
        );

        return {
          status,
          count: matchedStatus?.count || 0,
        };
      });
    };

    return res.status(200).json({
      success: true,

      totals: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalBloodRequests,
        totalAIReports,
      },

      appointmentStatusData:
        formatStatusData(
          appointmentStatusData,
          [
            "pending",
            "confirmed",
            "completed",
            "cancelled",
          ]
        ),

      bloodRequestStatusData:
        formatStatusData(
          bloodRequestStatusData,
          [
            "pending",
            "accepted",
            "rejected",
            "cancelled",
            "completed",
          ]
        ),

      monthlyRegistrations:
        formattedRegistrations,

      monthlyAppointments:
        formattedAppointments,
    });
  } catch (error) {
    console.error(
      "Admin analytics error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while loading analytics",
    });
  }
};
// Admin gets all AI symptom reports
const getAllAIReportsForAdmin = async (req, res) => {
  try {
    const { urgency, department, search } = req.query;

    const filter = {};

    if (urgency) {
      filter.urgency = urgency;
    }

    if (department) {
      filter.department = {
        $regex: department,
        $options: "i",
      };
    }

    let reports = await SymptomAnalysis.find(filter)
      .populate("patient", "name email")
      .sort({
        createdAt: -1,
      });

    if (search?.trim()) {
      const keyword = search.trim().toLowerCase();

      reports = reports.filter((report) => {
        const patientName =
          report.patient?.name?.toLowerCase() || "";

        const patientEmail =
          report.patient?.email?.toLowerCase() || "";

        const departmentName =
          report.department?.toLowerCase() || "";

        const urgencyValue =
          report.urgency?.toLowerCase() || "";

        const symptomsText =
          Array.isArray(report.symptoms)
            ? report.symptoms.join(" ").toLowerCase()
            : String(report.symptoms || "").toLowerCase();

        const summaryText =
          report.summary?.toLowerCase() || "";

        return (
          patientName.includes(keyword) ||
          patientEmail.includes(keyword) ||
          departmentName.includes(keyword) ||
          urgencyValue.includes(keyword) ||
          symptomsText.includes(keyword) ||
          summaryText.includes(keyword)
        );
      });
    }

    const statistics = {
      total: await SymptomAnalysis.countDocuments(),

      high: await SymptomAnalysis.countDocuments({
        urgency: "High",
      }),

      medium: await SymptomAnalysis.countDocuments({
        urgency: "Medium",
      }),

      low: await SymptomAnalysis.countDocuments({
        urgency: "Low",
      }),
    };

    return res.status(200).json({
      success: true,
      count: reports.length,
      statistics,
      reports,
    });
  } catch (error) {
    console.error(
      "Admin get AI reports error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching AI reports",
    });
  }
};

// Admin gets one AI report
const getAIReportById = async (req, res) => {
  try {
    const report = await SymptomAnalysis.findById(
      req.params.id
    ).populate(
      "patient",
      "name email"
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "AI report not found",
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    console.error(
      "Get AI report error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid AI report ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching AI report",
    });
  }
};

// Admin deletes AI report
const deleteAIReportByAdmin = async (req, res) => {
  try {
    const report = await SymptomAnalysis.findById(
      req.params.id
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "AI report not found",
      });
    }

    await report.deleteOne();

    return res.status(200).json({
      success: true,
      message: "AI report deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete AI report error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid AI report ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting AI report",
    });
  }
};
module.exports = {
  getDashboardStats,
  getAllPatients,
getPatientById,
deletePatient,
getAllAppointmentsForAdmin,
updateAppointmentStatus,
deleteAppointmentByAdmin,
getAllBloodRequestsForAdmin,
updateBloodRequestStatus,
deleteBloodRequestByAdmin,
getAdminAnalytics,
getAllAIReportsForAdmin,
getAIReportById,
deleteAIReportByAdmin,
};