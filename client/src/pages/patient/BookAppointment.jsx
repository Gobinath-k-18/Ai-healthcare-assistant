import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const BookAppointment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const doctor = location.state?.doctor;

  const [formData, setFormData] = useState({
    appointmentDate: "",
    appointmentTime: "",
    symptoms: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!doctor?._id) {
      setError("Doctor information is not available.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await api.post("/appointments", {
        doctorId: doctor._id,
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        symptoms: formData.symptoms.trim(),
      });

      setMessage(
        response.data.message ||
          "Appointment booked successfully."
      );

      setFormData({
        appointmentDate: "",
        appointmentTime: "",
        symptoms: "",
      });

      setTimeout(() => {
       navigate("/patient-dashboard");
      }, 1500);
    } catch (error) {
      console.error(
        "Book appointment error:",
        error.response?.data || error.message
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
          <h2 style={styles.errorTitle}>
            No doctor selected
          </h2>

          <p style={styles.text}>
            Please select a doctor before booking an appointment.
          </p>

          <button
            type="button"
            style={styles.backButton}
            onClick={() => navigate("/doctors")}
          >
            Back to Doctors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <button
          type="button"
          style={styles.topBackButton}
          onClick={() => navigate("/doctors")}
        >
          ← Back to Doctors
        </button>

        <h1 style={styles.heading}>Book Appointment</h1>

        <div style={styles.doctorCard}>
          <h2 style={styles.doctorName}>
            {doctor.name || "Doctor"}
          </h2>

          <p style={styles.doctorText}>
            <strong>Specialization:</strong>{" "}
            {doctor.specialization || "Not available"}
          </p>

          <p style={styles.doctorText}>
            <strong>Hospital:</strong>{" "}
            {doctor.hospital || "Not available"}
          </p>

          <p style={styles.doctorText}>
            <strong>Location:</strong>{" "}
            {doctor.location || "Not available"}
          </p>

          <p style={styles.doctorText}>
            <strong>Consultation Fee:</strong>{" "}
            ₹{doctor.consultationFee ?? 0}
          </p>
        </div>

        {message && (
          <div style={styles.successBox}>
            {message}
          </div>
        )}

        {error && (
          <div style={styles.errorBox}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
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
              value={formData.appointmentDate}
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
              value={formData.appointmentTime}
              onChange={handleChange}
              style={styles.input}
              required
            />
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

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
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

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#111318",
    color: "#ffffff",
    padding: "40px 20px",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
  },

  card: {
    width: "100%",
    maxWidth: "700px",
    backgroundColor: "#1b1e24",
    border: "1px solid #343a46",
    borderRadius: "14px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
  },

  heading: {
    textAlign: "center",
    marginBottom: "24px",
  },

  doctorCard: {
    backgroundColor: "#111318",
    border: "1px solid #343a46",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "24px",
  },

  doctorName: {
    color: "#60a5fa",
    marginTop: 0,
  },

  doctorText: {
    color: "#d1d5db",
    margin: "10px 0",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    fontWeight: "600",
    color: "#ffffff",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "7px",
    border: "1px solid #4a5260",
    backgroundColor: "#111318",
    color: "#ffffff",
    fontSize: "15px",
    boxSizing: "border-box",
  },

  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "7px",
    border: "1px solid #4a5260",
    backgroundColor: "#111318",
    color: "#ffffff",
    fontSize: "15px",
    resize: "vertical",
    boxSizing: "border-box",
  },

  submitButton: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
  },

  topBackButton: {
    border: "none",
    backgroundColor: "transparent",
    color: "#60a5fa",
    cursor: "pointer",
    marginBottom: "15px",
    fontSize: "15px",
  },

  backButton: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "600",
  },

  successBox: {
    backgroundColor: "#143c2c",
    color: "#7ee2a8",
    padding: "13px",
    borderRadius: "8px",
    marginBottom: "18px",
    textAlign: "center",
  },

  errorBox: {
    backgroundColor: "#4a1f24",
    color: "#ff9da5",
    padding: "13px",
    borderRadius: "8px",
    marginBottom: "18px",
    textAlign: "center",
  },

  errorTitle: {
    color: "#ff9da5",
    textAlign: "center",
  },

  text: {
    color: "#d1d5db",
    textAlign: "center",
    marginBottom: "20px",
  },
};

export default BookAppointment;