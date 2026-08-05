const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");

// Format date for email and notification
const formatDate = (dateValue) => {
  if (!dateValue) {
    return "Not available";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// Create notification safely
const createNotification = async ({
  user,
  title,
  message,
  type = "general",
  relatedId = null,
  link = "",
}) => {
  try {
    await Notification.create({
      user,
      title,
      message,
      type,
      relatedId,
      link,
    });
  } catch (error) {
    console.error(
      "Notification creation error:",
      error.message
    );
  }
};

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      appointmentDate,
      appointmentTime,
      symptoms,
    } = req.body;

    const cleanAppointmentTime =
      appointmentTime?.trim();

    const cleanSymptoms =
      symptoms?.trim();

    if (
      !doctorId ||
      !appointmentDate ||
      !cleanAppointmentTime ||
      !cleanSymptoms
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All appointment fields are required",
      });
    }

    const doctor = await Doctor.findById(
      doctorId
    );

    if (!doctor || !doctor.isVerified) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const selectedDate = new Date(
      appointmentDate
    );

    if (
      Number.isNaN(
        selectedDate.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid appointment date",
      });
    }

    selectedDate.setHours(
      0,
      0,
      0,
      0
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        success: false,
        message:
          "Appointment date cannot be in the past",
      });
    }

    const existingAppointment =
      await Appointment.findOne({
        doctor: doctorId,
        appointmentDate:
          selectedDate,
        appointmentTime:
          cleanAppointmentTime,
        status: {
          $in: [
            "pending",
            "confirmed",
          ],
        },
      });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message:
          "This appointment slot is already booked",
      });
    }

    const appointment =
      await Appointment.create({
        patient: req.user._id,
        doctor: doctorId,
        appointmentDate:
          selectedDate,
        appointmentTime:
          cleanAppointmentTime,
        symptoms: cleanSymptoms,
      });

    await appointment.populate(
      "doctor",
      "name specialization hospital location consultationFee availableDays availableTime"
    );

    // Create in-app notification
    await createNotification({
      user: req.user._id,
      title: "Appointment Booked",
      message: `Your appointment with ${
        doctor.name ||
        "the doctor"
      } on ${formatDate(
        selectedDate
      )} at ${cleanAppointmentTime} has been booked successfully.`,
      type: "appointment",
      relatedId: appointment._id,
      link: "/appointments",
    });

    // Send appointment booking email
    if (req.user?.email) {
      try {
        await sendEmail({
          to: req.user.email,

          subject:
            "Appointment Booked Successfully - AI Healthcare",

          text: `
Hello ${req.user.name || "Patient"},

Your appointment has been booked successfully.

Doctor: ${doctor.name}
Specialization: ${doctor.specialization}
Date: ${formatDate(selectedDate)}
Time: ${cleanAppointmentTime}
Hospital: ${doctor.hospital}
Location: ${doctor.location}
Consultation Fee: ₹${doctor.consultationFee}
Status: Pending

Please wait for confirmation from the doctor or admin.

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
                    #2563eb,
                    #4f46e5
                  );
                  color: #ffffff;
                "
              >
                <h1 style="margin: 0;">
                  AI Healthcare
                </h1>

                <p style="margin: 8px 0 0;">
                  Appointment Confirmation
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
                    margin-top: 0;
                    color: #172554;
                  "
                >
                  Appointment booked successfully ✅
                </h2>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  Hello ${
                    req.user.name ||
                    "Patient"
                  },
                </p>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  Your appointment has been booked
                  successfully. The appointment is
                  currently waiting for confirmation.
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
                    <strong>Doctor:</strong>
                    ${doctor.name}
                  </p>

                  <p>
                    <strong>Specialization:</strong>
                    ${doctor.specialization}
                  </p>

                  <p>
                    <strong>Date:</strong>
                    ${formatDate(
                      selectedDate
                    )}
                  </p>

                  <p>
                    <strong>Time:</strong>
                    ${cleanAppointmentTime}
                  </p>

                  <p>
                    <strong>Hospital:</strong>
                    ${doctor.hospital}
                  </p>

                  <p>
                    <strong>Location:</strong>
                    ${doctor.location}
                  </p>

                  <p>
                    <strong>Consultation Fee:</strong>
                    ₹${doctor.consultationFee}
                  </p>

                  <p>
                    <strong>Status:</strong>
                    <span
                      style="
                        color: #b45309;
                        font-weight: 700;
                      "
                    >
                      Pending
                    </span>
                  </p>
                </div>

                <p
                  style="
                    margin-top: 22px;
                    color: #64748b;
                    line-height: 1.7;
                  "
                >
                  Please wait for confirmation from
                  the doctor or administrator.
                </p>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error(
          "Appointment booking email error:",
          emailError.message
        );
      }
    }

    return res.status(201).json({
      success: true,
      message:
        "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error(
      "Book appointment error:",
      error.message
    );

    if (
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    if (
      error.name ===
      "ValidationError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while booking appointment",
    });
  }
};

// Get logged-in patient's appointments
const getMyAppointments = async (
  req,
  res
) => {
  try {
    const appointments =
      await Appointment.find({
        patient: req.user._id,
      })
        .populate(
          "doctor",
          "name specialization hospital location consultationFee availableDays availableTime"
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
      "Get appointments error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching appointments",
    });
  }
};

// Cancel logged-in patient's appointment
const cancelAppointment = async (
  req,
  res
) => {
  try {
    const appointment =
      await Appointment.findOne({
        _id: req.params.id,
        patient: req.user._id,
      }).populate(
        "doctor",
        "name specialization hospital location"
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message:
          "Appointment not found",
      });
    }

    if (
      appointment.status ===
        "completed" ||
      appointment.status ===
        "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: `Appointment is already ${appointment.status}`,
      });
    }

    appointment.status =
      "cancelled";

    await appointment.save();

    // Create cancellation notification
    await createNotification({
      user: req.user._id,
      title:
        "Appointment Cancelled",
      message: `Your appointment with ${
        appointment.doctor?.name ||
        "the doctor"
      } on ${formatDate(
        appointment.appointmentDate
      )} at ${
        appointment.appointmentTime
      } has been cancelled.`,
      type: "appointment",
      relatedId: appointment._id,
      link: "/appointments",
    });

    // Send cancellation email
    if (req.user?.email) {
      try {
        await sendEmail({
          to: req.user.email,

          subject:
            "Appointment Cancelled - AI Healthcare",

          text: `
Hello ${req.user.name || "Patient"},

Your appointment has been cancelled successfully.

Doctor: ${
            appointment.doctor
              ?.name ||
            "Doctor unavailable"
          }
Date: ${formatDate(
            appointment.appointmentDate
          )}
Time: ${appointment.appointmentTime}
Status: Cancelled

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
                  Appointment Cancellation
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
                    margin-top: 0;
                    color: #991b1b;
                  "
                >
                  Appointment cancelled
                </h2>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  Hello ${
                    req.user.name ||
                    "Patient"
                  },
                </p>

                <p
                  style="
                    color: #475569;
                    line-height: 1.7;
                  "
                >
                  Your appointment has been cancelled
                  successfully.
                </p>

                <div
                  style="
                    margin-top: 20px;
                    padding: 18px;
                    border-radius: 12px;
                    background-color: #fef2f2;
                    border: 1px solid #fecaca;
                  "
                >
                  <p>
                    <strong>Doctor:</strong>
                    ${
                      appointment.doctor
                        ?.name ||
                      "Doctor unavailable"
                    }
                  </p>

                  <p>
                    <strong>Date:</strong>
                    ${formatDate(
                      appointment.appointmentDate
                    )}
                  </p>

                  <p>
                    <strong>Time:</strong>
                    ${
                      appointment.appointmentTime
                    }
                  </p>

                  <p>
                    <strong>Status:</strong>
                    <span
                      style="
                        color: #dc2626;
                        font-weight: 700;
                      "
                    >
                      Cancelled
                    </span>
                  </p>
                </div>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error(
          "Appointment cancellation email error:",
          emailError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error(
      "Cancel appointment error:",
      error.message
    );

    if (
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid appointment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while cancelling appointment",
    });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
};