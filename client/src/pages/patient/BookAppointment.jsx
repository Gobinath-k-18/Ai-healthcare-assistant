import { useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import api from "../../services/api";

const BookAppointment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const doctor =
    location.state?.doctor || null;

  const suggestedSymptoms =
    location.state?.symptoms || "";

  const suggestedDepartment =
    location.state?.department || "";

  const [formData, setFormData] =
    useState({
      appointmentDate: "",
      appointmentTime: "",
      symptoms: suggestedSymptoms,
    });

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const today = new Date()
    .toISOString()
    .split("T")[0];

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const validateForm = () => {
    if (!doctor?._id) {
      return "Doctor information is not available.";
    }

    if (!formData.appointmentDate) {
      return "Please select an appointment date.";
    }

    if (!formData.appointmentTime) {
      return "Please select an appointment time.";
    }

    if (!formData.symptoms.trim()) {
      return "Please enter symptoms or reason for appointment.";
    }

    const selectedDate = new Date(
      formData.appointmentDate
    );

    const currentDate = new Date();

    selectedDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    if (selectedDate < currentDate) {
      return "Appointment date cannot be in the past.";
    }

    return "";
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      setMessage("");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await api.post(
        "/appointments",
        {
          doctorId: doctor._id,
          appointmentDate:
            formData.appointmentDate,
          appointmentTime:
            formData.appointmentTime,
          symptoms:
            formData.symptoms.trim(),
        }
      );

      setMessage(
        response.data?.message ||
          "Appointment booked successfully."
      );

      setFormData({
        appointmentDate: "",
        appointmentTime: "",
        symptoms: "",
      });

      setTimeout(() => {
        navigate("/appointments", {
          replace: true,
        });
      }, 1800);
    } catch (error) {
      console.error(
        "Book appointment error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Failed to book appointment."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.errorIcon}>
            ⚠️
          </div>

          <h2 style={styles.errorTitle}>
            No Doctor Selected
          </h2>

          <p style={styles.text}>
            Please select a doctor before
            booking an appointment.
          </p>

          <button
            type="button"
            style={styles.backButton}
            onClick={() =>
              navigate("/doctors")
            }
          >
            Back to Doctors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.backgroundOne} />
      <div style={styles.backgroundTwo} />

      <div style={styles.card}>
        <div style={styles.topBar}>
          <button
            type="button"
            style={styles.topBackButton}
            onClick={() =>
              navigate(-1)
            }
          >
            ← Back
          </button>

          <span style={styles.secureBadge}>
            🔒 Secure Booking
          </span>
        </div>

        <div style={styles.headingSection}>
          <p style={styles.pageLabel}>
            Appointment Scheduling
          </p>

          <h1 style={styles.heading}>
            Book Appointment
          </h1>

          <p style={styles.subheading}>
            Confirm the doctor details and
            select a suitable date and time.
          </p>
        </div>

        <div style={styles.doctorCard}>
          <div style={styles.doctorHeader}>
            <div style={styles.avatar}>
              {doctor.name
                ?.replace(/^Dr\.?\s*/i, "")
                .charAt(0)
                .toUpperCase() || "D"}
            </div>

            <div style={styles.doctorMainInfo}>
              <h2 style={styles.doctorName}>
                {doctor.name || "Doctor"}
              </h2>

              <p
                style={
                  styles.specialization
                }
              >
                {doctor.specialization ||
                  "Not available"}
              </p>

              {doctor.qualification && (
                <p
                  style={
                    styles.qualification
                  }
                >
                  {doctor.qualification}
                </p>
              )}
            </div>

            {doctor.isVerified && (
              <span
                style={
                  styles.verifiedBadge
                }
              >
                ✓ Verified
              </span>
            )}
          </div>

          <div style={styles.divider} />

          <div style={styles.infoGrid}>
            <InfoItem
              label="Hospital"
              value={
                doctor.hospital ||
                "Not available"
              }
            />

            <InfoItem
              label="Location"
              value={
                doctor.location ||
                "Not available"
              }
            />

            <InfoItem
              label="Experience"
              value={`${doctor.experience || 0} Years`}
            />

            <InfoItem
              label="Consultation Fee"
              value={`₹${doctor.consultationFee ?? 0}`}
            />

            <InfoItem
              label="Available Time"
              value={
                doctor.availableTime ||
                "Not specified"
              }
            />

            <InfoItem
              label="Available Days"
              value={
                Array.isArray(
                  doctor.availableDays
                ) &&
                doctor.availableDays.length >
                  0
                  ? doctor.availableDays.join(
                      ", "
                    )
                  : "Not specified"
              }
            />
          </div>

          {suggestedDepartment && (
            <div
              style={
                styles.departmentBox
              }
            >
              <span
                style={
                  styles.departmentLabel
                }
              >
                AI Suggested Department
              </span>

              <strong
                style={
                  styles.departmentValue
                }
              >
                {suggestedDepartment}
              </strong>
            </div>
          )}
        </div>

        {message && (
          <div style={styles.successBox}>
            <span>✅</span>
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={styles.form}
        >
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label
                htmlFor="appointmentDate"
                style={styles.label}
              >
                Appointment Date
              </label>

              <input
                id="appointmentDate"
                type="date"
                name="appointmentDate"
                min={today}
                value={
                  formData.appointmentDate
                }
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="appointmentTime"
                style={styles.label}
              >
                Appointment Time
              </label>

              <input
                id="appointmentTime"
                type="time"
                name="appointmentTime"
                value={
                  formData.appointmentTime
                }
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label
              htmlFor="symptoms"
              style={styles.label}
            >
              Symptoms / Reason
            </label>

            <textarea
              id="symptoms"
              name="symptoms"
              value={formData.symptoms}
              onChange={handleChange}
              placeholder="Describe your symptoms"
              rows="5"
              style={styles.textarea}
              required
            />
          </div>

          {suggestedSymptoms && (
            <div style={styles.prefillBox}>
              <span>🤖</span>

              <p style={styles.prefillText}>
                Symptoms were automatically
                filled from the AI Symptom
                Checker. You can edit them
                before booking.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
          >
            {loading
              ? "Booking Appointment..."
              : "Confirm Appointment"}
          </button>
        </form>
      </div>
    </div>
  );
};

const InfoItem = ({
  label,
  value,
}) => {
  return (
    <div style={styles.infoItem}>
      <span style={styles.infoLabel}>
        {label}
      </span>

      <strong style={styles.infoValue}>
        {value}
      </strong>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    padding: "40px 20px",
    boxSizing: "border-box",
    position: "relative",
    overflow: "hidden",
    background:
      "linear-gradient(135deg, #eff6ff 0%, #eef2ff 55%, #f5f3ff 100%)",
    color: "#0f172a",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    fontFamily:
      "Arial, Helvetica, sans-serif",
  },

  backgroundOne: {
    position: "absolute",
    top: "-130px",
    left: "-100px",
    width: "330px",
    height: "330px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(37,99,235,0.12)",
  },

  backgroundTwo: {
    position: "absolute",
    bottom: "-150px",
    right: "-110px",
    width: "370px",
    height: "370px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(124,58,237,0.12)",
  },

  card: {
    width: "100%",
    maxWidth: "760px",
    padding: "32px",
    boxSizing: "border-box",
    position: "relative",
    zIndex: 2,
    borderRadius: "22px",
    backgroundColor:
      "rgba(255,255,255,0.97)",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 24px 60px rgba(15,23,42,0.14)",
  },

  topBar: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "15px",
  },

  topBackButton: {
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "800",
  },

  secureBadge: {
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontSize: "11px",
    fontWeight: "800",
  },

  headingSection: {
    marginTop: "22px",
    textAlign: "center",
  },

  pageLabel: {
    margin: 0,
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    textTransform: "uppercase",
  },

  heading: {
    margin: "8px 0 0",
    color: "#172554",
    fontSize: "32px",
    fontWeight: "900",
  },

  subheading: {
    margin: "10px auto 0",
    maxWidth: "520px",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  doctorCard: {
    marginTop: "25px",
    padding: "21px",
    borderRadius: "16px",
    backgroundColor: "#eff6ff",
    border: "1px solid #bfdbfe",
  },

  doctorHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "13px",
  },

  avatar: {
    width: "54px",
    height: "54px",
    minWidth: "54px",
    borderRadius: "15px",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "22px",
    fontWeight: "900",
  },

  doctorMainInfo: {
    flex: 1,
  },

  doctorName: {
    margin: 0,
    color: "#172554",
    fontSize: "21px",
  },

  specialization: {
    margin: "6px 0 0",
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: "800",
  },

  qualification: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  verifiedBadge: {
    padding: "6px 9px",
    borderRadius: "999px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontSize: "10px",
    fontWeight: "800",
  },

  divider: {
    height: "1px",
    margin: "17px 0",
    backgroundColor: "#dbeafe",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "14px",
  },

  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  infoLabel: {
    color: "#64748b",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  infoValue: {
    color: "#334155",
    fontSize: "13px",
    lineHeight: "1.5",
  },

  departmentBox: {
    marginTop: "17px",
    padding: "12px 14px",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    border: "1px solid #dbeafe",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "12px",
  },

  departmentLabel: {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  departmentValue: {
    color: "#1d4ed8",
    fontSize: "13px",
  },

  successBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#dcfce7",
    border: "1px solid #bbf7d0",
    color: "#166534",
    display: "flex",
    gap: "9px",
    justifyContent: "center",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    gap: "9px",
    justifyContent: "center",
  },

  form: {
    marginTop: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#334155",
    fontSize: "13px",
    fontWeight: "800",
  },

  input: {
    width: "100%",
    padding: "13px 14px",
    boxSizing: "border-box",
    borderRadius: "11px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    outline: "none",
  },

  textarea: {
    width: "100%",
    padding: "13px 14px",
    boxSizing: "border-box",
    borderRadius: "11px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    lineHeight: "1.6",
    resize: "vertical",
    fontFamily:
      "Arial, Helvetica, sans-serif",
    outline: "none",
  },

  prefillBox: {
    padding: "13px 14px",
    borderRadius: "11px",
    backgroundColor: "#f5f3ff",
    border: "1px solid #ddd6fe",
    color: "#5b21b6",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
  },

  prefillText: {
    margin: 0,
    fontSize: "12px",
    lineHeight: "1.6",
  },

  submitButton: {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "11px",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "800",
    boxShadow:
      "0 10px 24px rgba(37,99,235,0.22)",
  },

  errorIcon: {
    textAlign: "center",
    fontSize: "48px",
  },

  errorTitle: {
    color: "#991b1b",
    textAlign: "center",
  },

  text: {
    color: "#64748b",
    textAlign: "center",
    marginBottom: "20px",
    lineHeight: "1.6",
  },

  backButton: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default BookAppointment;