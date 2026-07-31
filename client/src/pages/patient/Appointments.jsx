import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";


const Appointments = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/appointments/my-appointments"
      );

      const appointmentData =
        response.data?.appointments ||
        response.data?.data ||
        [];

      setAppointments(
        Array.isArray(appointmentData)
          ? appointmentData
          : []
      );
    } catch (err) {
      console.error(
        "Fetch appointments error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to fetch appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancelAppointment = async (
    appointmentId
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(appointmentId);
      setError("");
      setMessage("");

      const response = await api.patch(
        `/appointments/${appointmentId}/cancel`
      );

      setMessage(
        response.data?.message ||
          "Appointment cancelled successfully."
      );

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? {
                ...appointment,
                status: "cancelled",
              }
            : appointment
        )
      );
    } catch (err) {
      console.error(
        "Cancel appointment error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to cancel appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getDoctorName = (appointment) => {
    const doctor = appointment?.doctor;

    if (!doctor) {
      return "Doctor details unavailable";
    }

    return (
      doctor.name ||
      doctor.fullName ||
      doctor.user?.name ||
      "Doctor"
    );
  };

  const getDoctorSpecialization = (appointment) => {
    const doctor = appointment?.doctor;

    return (
      doctor?.specialization ||
      doctor?.department ||
      doctor?.user?.specialization ||
      "General"
    );
  };

  const getHospitalName = (appointment) => {
    const doctor = appointment?.doctor;

    return (
      doctor?.hospitalName ||
      doctor?.hospital ||
      doctor?.clinicName ||
      "Hospital details unavailable"
    );
  };

  const getStatusStyle = (status) => {
    const normalisedStatus =
      status?.toLowerCase() || "pending";

    if (
      normalisedStatus === "confirmed" ||
      normalisedStatus === "approved"
    ) {
      return {
        backgroundColor: "#dcfce7",
        color: "#166534",
      };
    }

    if (normalisedStatus === "cancelled") {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    if (normalisedStatus === "completed") {
      return {
        backgroundColor: "#dbeafe",
        color: "#1e40af",
      };
    }

    return {
      backgroundColor: "#fef3c7",
      color: "#92400e",
    };
  };

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.loader}></div>
        <p style={styles.loadingText}>
          Loading appointments...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>
              My Appointments
            </h1>

            <p style={styles.subtitle}>
              View and manage your doctor appointments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/doctors")}
            style={styles.bookButton}
          >
            Book New Appointment
          </button>
        </div>

        {message && (
          <div style={styles.successMessage}>
            {message}
          </div>
        )}

        {error && (
          <div style={styles.errorMessage}>
            {error}

            <button
              type="button"
              onClick={fetchAppointments}
              style={styles.retryButton}
            >
              Try Again
            </button>
          </div>
        )}

        {!error && appointments.length === 0 ? (
          <div style={styles.emptyCard}>
            <div style={styles.emptyIcon}>📅</div>

            <h2 style={styles.emptyTitle}>
              No appointments found
            </h2>

            <p style={styles.emptyText}>
              You have not booked any appointments yet.
            </p>

            <button
              type="button"
              onClick={() => navigate("/doctors")}
              style={styles.bookButton}
            >
              Find Doctors
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {appointments.map((appointment) => {
              const status =
                appointment.status || "pending";

              const canCancel =
                status.toLowerCase() !== "cancelled" &&
                status.toLowerCase() !== "completed";

              return (
                <div
                  key={appointment._id}
                  style={styles.card}
                >
                  <div style={styles.cardTop}>
                    <div style={styles.doctorSection}>
                      <div style={styles.avatar}>
                        🩺
                      </div>

                      <div>
                        <h2 style={styles.doctorName}>
                          {getDoctorName(appointment)}
                        </h2>

                        <p
                          style={
                            styles.specialization
                          }
                        >
                          {getDoctorSpecialization(
                            appointment
                          )}
                        </p>
                      </div>
                    </div>

                    <span
                      style={{
                        ...styles.statusBadge,
                        ...getStatusStyle(status),
                      }}
                    >
                      {status}
                    </span>
                  </div>

                  <div style={styles.divider}></div>

                  <div style={styles.details}>
                    <div style={styles.detailItem}>
                      <span style={styles.detailLabel}>
                        Hospital
                      </span>

                      <span style={styles.detailValue}>
                        {getHospitalName(appointment)}
                      </span>
                    </div>

                    <div style={styles.detailItem}>
                      <span style={styles.detailLabel}>
                        Appointment Date
                      </span>

                      <span style={styles.detailValue}>
                        {formatDate(
                          appointment.appointmentDate
                        )}
                      </span>
                    </div>

                    <div style={styles.detailItem}>
                      <span style={styles.detailLabel}>
                        Appointment Time
                      </span>

                      <span style={styles.detailValue}>
                        {appointment.appointmentTime ||
                          "Not available"}
                      </span>
                    </div>

                    <div style={styles.detailItem}>
                      <span style={styles.detailLabel}>
                        Symptoms
                      </span>

                      <span style={styles.detailValue}>
                        {appointment.symptoms ||
                          "No symptoms provided"}
                      </span>
                    </div>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCancelAppointment(
                          appointment._id
                        )
                      }
                      disabled={
                        cancellingId === appointment._id
                      }
                      style={{
                        ...styles.cancelButton,
                        opacity:
                          cancellingId ===
                          appointment._id
                            ? 0.6
                            : 1,
                        cursor:
                          cancellingId ===
                          appointment._id
                            ? "not-allowed"
                            : "pointer",
                      }}
                    >
                      {cancellingId === appointment._id
                        ? "Cancelling..."
                        : "Cancel Appointment"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f4f7fb",
    padding: "40px 20px",
    fontFamily: "Arial, sans-serif",
  },

  container: {
    width: "100%",
    maxWidth: "1150px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },

  title: {
    margin: 0,
    color: "#172554",
    fontSize: "32px",
    fontWeight: "700",
  },

  subtitle: {
    marginTop: "8px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "15px",
  },

  bookButton: {
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    padding: "12px 20px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "22px",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 8px 25px rgba(15, 23, 42, 0.08)",
    border: "1px solid #e2e8f0",
  },

  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  doctorSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  avatar: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "25px",
  },

  doctorName: {
    margin: 0,
    color: "#0f172a",
    fontSize: "19px",
    fontWeight: "700",
  },

  specialization: {
    marginTop: "5px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "14px",
  },

  statusBadge: {
    display: "inline-block",
    borderRadius: "999px",
    padding: "7px 12px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  divider: {
    height: "1px",
    backgroundColor: "#e2e8f0",
    margin: "20px 0",
  },

  details: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  detailLabel: {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "uppercase",
  },

  detailValue: {
    color: "#1e293b",
    fontSize: "15px",
    lineHeight: "1.5",
  },

  cancelButton: {
    width: "100%",
    marginTop: "22px",
    border: "1px solid #dc2626",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#dc2626",
    padding: "11px 16px",
    fontSize: "14px",
    fontWeight: "600",
  },

  successMessage: {
    marginBottom: "20px",
    padding: "14px 18px",
    borderRadius: "10px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontSize: "14px",
    fontWeight: "600",
  },

  errorMessage: {
    marginBottom: "20px",
    padding: "14px 18px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontSize: "14px",
    fontWeight: "600",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  retryButton: {
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#991b1b",
    color: "#ffffff",
    padding: "8px 12px",
    cursor: "pointer",
  },

  emptyCard: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "60px 20px",
    textAlign: "center",
    border: "1px solid #e2e8f0",
    boxShadow: "0 8px 25px rgba(15, 23, 42, 0.06)",
  },

  emptyIcon: {
    fontSize: "50px",
    marginBottom: "15px",
  },

  emptyTitle: {
    color: "#0f172a",
    marginBottom: "10px",
  },

  emptyText: {
    color: "#64748b",
    marginBottom: "22px",
  },

  centerContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f7fb",
  },

  loader: {
    width: "42px",
    height: "42px",
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  loadingText: {
    marginTop: "15px",
    color: "#64748b",
  },
};

export default Appointments;