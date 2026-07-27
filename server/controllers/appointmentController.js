const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      appointmentDate,
      appointmentTime,
      symptoms,
    } = req.body;

    if (
      !doctorId ||
      !appointmentDate ||
      !appointmentTime ||
      !symptoms
    ) {
      return res.status(400).json({
        success: false,
        message: "All appointment fields are required",
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isVerified) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const selectedDate = new Date(appointmentDate);

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date",
      });
    }

    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        success: false,
        message: "Appointment date cannot be in the past",
      });
    }

    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: selectedDate,
      appointmentTime,
      status: {
        $in: ["pending", "confirmed"],
      },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked",
      });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate: selectedDate,
      appointmentTime,
      symptoms,
    });

    await appointment.populate(
      "doctor",
      "name specialization hospital location consultationFee"
    );

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Book appointment error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while booking appointment",
    });
  }
};

// Get logged-in patient's appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patient: req.user._id,
    })
      .populate(
        "doctor",
        "name specialization hospital location consultationFee"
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
    console.error("Get appointments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching appointments",
    });
  }
};

// Cancel logged-in patient's appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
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

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error("Cancel appointment error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling appointment",
    });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
};