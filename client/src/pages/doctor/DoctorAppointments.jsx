import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const DoctorAppointments = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [notes, setNotes] = useState("");

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint =
        statusFilter === "all"
          ? "/doctors/me/appointments"
          : `/doctors/me/appointments?status=${statusFilter}`;

      const response = await api.get(endpoint);

      setAppointments(response.data?.appointments || []);
    } catch (error) {
      console.error(
        "Fetch doctor appointments error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load doctor appointments."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const filteredAppointments = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    if (!keyword) {
      return appointments;
    }

    return appointments.filter((appointment) => {
      const patientName =
        appointment.patient?.name?.toLowerCase() || "";

      const patientEmail =
        appointment.patient?.email?.toLowerCase() || "";

      const symptoms =
        appointment.symptoms?.toLowerCase() || "";

      return (
        patientName.includes(keyword) ||
        patientEmail.includes(keyword) ||
        symptoms.includes(keyword)
      );
    });
  }, [appointments, searchTerm]);

  const handleStatusUpdate = async (
    appointment,
    newStatus
  ) => {
    let confirmationMessage = "";

    if (newStatus === "confirmed") {
      confirmationMessage =
        "Confirm this patient appointment?";
    } else if (newStatus === "completed") {
      confirmationMessage =
        "Mark this appointment as completed?";
    } else {
      confirmationMessage =
        "Cancel this patient appointment?";
    }

    const confirmed = window.confirm(
      confirmationMessage
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(appointment._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/doctors/me/appointments/${appointment._id}`,
        {
          status: newStatus,
          notes:
            appointment._id === selectedAppointment?._id
              ? notes.trim()
              : appointment.notes || "",
        }
      );

      const updatedAppointment =
        response.data?.appointment;

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
          item._id === appointment._id
            ? updatedAppointment
            : item
        )
      );

      if (
        selectedAppointment?._id === appointment._id
      ) {
        setSelectedAppointment(updatedAppointment);
        setNotes(updatedAppointment.notes || "");
      }

      setSuccess(
        response.data?.message ||
          `Appointment ${newStatus} successfully.`
      );
    } catch (error) {
      console.error(
        "Update appointment error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update appointment."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openAppointmentDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setNotes(appointment.notes || "");
    setError("");
    setSuccess("");
  };

  const closeAppointmentDetails = () => {
    setSelectedAppointment(null);
    setNotes("");
  };

  const saveNotes = async () => {
    if (!selectedAppointment) {
      return;
    }

    if (
      selectedAppointment.status === "completed" ||
      selectedAppointment.status === "cancelled"
    ) {
      setError(
        "Notes cannot be updated after the appointment is completed or cancelled."
      );

      return;
    }

    try {
      setUpdatingId(selectedAppointment._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/doctors/me/appointments/${selectedAppointment._id}`,
        {
          status: selectedAppointment.status,
          notes: notes.trim(),
        }
      );

      const updatedAppointment =
        response.data?.appointment;

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
          item._id === selectedAppointment._id
            ? updatedAppointment
            : item
        )
      );

      setSelectedAppointment(updatedAppointment);
      setNotes(updatedAppointment.notes || "");

      setSuccess("Doctor notes saved successfully.");
    } catch (error) {
      console.error(
        "Save notes error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to save doctor notes."
      );
    } finally {
      setUpdatingId(null);
    }
  };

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
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    const currentStatus =
      status?.toLowerCase() || "pending";

    if (currentStatus === "confirmed") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dbeafe",
        color: "#1d4ed8",
      };
    }

    if (currentStatus === "completed") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dcfce7",
        color: "#15803d",
      };
    }

    if (currentStatus === "cancelled") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#fee2e2",
        color: "#dc2626",
      };
    }

    return {
      ...styles.statusBadge,
      backgroundColor: "#fef3c7",
      color: "#b45309",
    };
  };

  const counts = useMemo(() => {
    return {
      total: appointments.length,

      pending: appointments.filter(
        (appointment) =>
          appointment.status === "pending"
      ).length,

      confirmed: appointments.filter(
        (appointment) =>
          appointment.status === "confirmed"
      ).length,

      completed: appointments.filter(
        (appointment) =>
          appointment.status === "completed"
      ).length,

      cancelled: appointments.filter(
        (appointment) =>
          appointment.status === "cancelled"
      ).length,
    };
  }, [appointments]);

  return (
    <main style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>👨‍⚕️</div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Doctor Appointments
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/doctor-dashboard")
          }
          style={styles.backButton}
        >
          ← Dashboard
        </button>
      </header>

      <div style={styles.container}>
        <section style={styles.hero}>
          <div>
            <p style={styles.heroLabel}>
              Appointment Management
            </p>

            <h1 style={styles.heroTitle}>
              Patient Appointments
            </h1>

            <p style={styles.heroText}>
              Review appointment requests, confirm visits,
              update clinical notes and complete consultations.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAppointments}
            style={styles.refreshButton}
          >
            ↻ Refresh
          </button>
        </section>

        {error && (
          <div style={styles.errorBox}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={styles.successBox}>
            ✅ {success}
          </div>
        )}

        <section style={styles.statsGrid}>
          <StatCard
            title="Total"
            value={counts.total}
            icon="📅"
          />

          <StatCard
            title="Pending"
            value={counts.pending}
            icon="⏳"
          />

          <StatCard
            title="Confirmed"
            value={counts.confirmed}
            icon="✅"
          />

          <StatCard
            title="Completed"
            value={counts.completed}
            icon="🏁"
          />

          <StatCard
            title="Cancelled"
            value={counts.cancelled}
            icon="❌"
          />
        </section>

        <section style={styles.controls}>
          <div style={styles.searchGroup}>
            <label style={styles.controlLabel}>
              Search
            </label>

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Patient name, email or symptoms"
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.controlLabel}>
              Status
            </label>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              style={styles.select}
            >
              <option value="all">
                All Appointments
              </option>

              <option value="pending">
                Pending
              </option>

              <option value="confirmed">
                Confirmed
              </option>

              <option value="completed">
                Completed
              </option>

              <option value="cancelled">
                Cancelled
              </option>
            </select>
          </div>
        </section>

        <section style={styles.appointmentsSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Appointment List
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredAppointments.length} appointment(s)
                found
              </p>
            </div>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p>Loading appointments...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>📅</span>

              <h3 style={styles.emptyTitle}>
                No appointments found
              </h3>

              <p style={styles.emptyText}>
                Appointments matching the selected filter
                will appear here.
              </p>
            </div>
          ) : (
            <div style={styles.appointmentGrid}>
              {filteredAppointments.map(
                (appointment) => (
                  <article
                    key={appointment._id}
                    style={styles.appointmentCard}
                  >
                    <div style={styles.cardTop}>
                      <div style={styles.patientInfo}>
                        <div style={styles.patientAvatar}>
                          {(
                            appointment.patient?.name || "P"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <h3 style={styles.patientName}>
                            {appointment.patient?.name ||
                              "Unknown Patient"}
                          </h3>

                          <p style={styles.patientEmail}>
                            {appointment.patient?.email ||
                              "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      <span
                        style={getStatusStyle(
                          appointment.status
                        )}
                      >
                        {appointment.status || "pending"}
                      </span>
                    </div>

                    <div style={styles.detailsGrid}>
                      <DetailItem
                        label="Date"
                        value={formatDate(
                          appointment.appointmentDate
                        )}
                      />

                      <DetailItem
                        label="Time"
                        value={
                          appointment.appointmentTime ||
                          "Not available"
                        }
                      />
                    </div>

                    <div style={styles.symptomsBox}>
                      <span style={styles.detailLabel}>
                        Symptoms
                      </span>

                      <p style={styles.symptomsText}>
                        {appointment.symptoms ||
                          "Symptoms not provided"}
                      </p>
                    </div>

                    {appointment.notes && (
                      <div style={styles.notesPreview}>
                        <span style={styles.detailLabel}>
                          Doctor Notes
                        </span>

                        <p style={styles.notesPreviewText}>
                          {appointment.notes}
                        </p>
                      </div>
                    )}

                    <div style={styles.actions}>
                      <button
                        type="button"
                        onClick={() =>
                          openAppointmentDetails(
                            appointment
                          )
                        }
                        style={styles.detailsButton}
                      >
                        View / Notes
                      </button>

                      {appointment.status === "pending" && (
                        <button
                          type="button"
                          disabled={
                            updatingId === appointment._id
                          }
                          onClick={() =>
                            handleStatusUpdate(
                              appointment,
                              "confirmed"
                            )
                          }
                          style={styles.confirmButton}
                        >
                          Confirm
                        </button>
                      )}

                      {appointment.status ===
                        "confirmed" && (
                        <button
                          type="button"
                          disabled={
                            updatingId === appointment._id
                          }
                          onClick={() =>
                            handleStatusUpdate(
                              appointment,
                              "completed"
                            )
                          }
                          style={styles.completeButton}
                        >
                          Complete
                        </button>
                      )}

                      {["pending", "confirmed"].includes(
                        appointment.status
                      ) && (
                        <button
                          type="button"
                          disabled={
                            updatingId === appointment._id
                          }
                          onClick={() =>
                            handleStatusUpdate(
                              appointment,
                              "cancelled"
                            )
                          }
                          style={styles.cancelButton}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>
      </div>

      {selectedAppointment && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  Appointment Details
                </h2>

                <p style={styles.modalSubtitle}>
                  {selectedAppointment.patient?.name ||
                    "Unknown Patient"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeAppointmentDetails}
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <div style={styles.modalDetailsGrid}>
              <DetailItem
                label="Patient Email"
                value={
                  selectedAppointment.patient?.email ||
                  "Not available"
                }
              />

              <DetailItem
                label="Date"
                value={formatDate(
                  selectedAppointment.appointmentDate
                )}
              />

              <DetailItem
                label="Time"
                value={
                  selectedAppointment.appointmentTime ||
                  "Not available"
                }
              />

              <DetailItem
                label="Status"
                value={
                  selectedAppointment.status || "pending"
                }
              />
            </div>

            <div style={styles.modalSymptoms}>
              <label style={styles.modalLabel}>
                Patient Symptoms
              </label>

              <p style={styles.modalParagraph}>
                {selectedAppointment.symptoms ||
                  "Not provided"}
              </p>
            </div>

            <div style={styles.notesGroup}>
              <label
                htmlFor="doctorNotes"
                style={styles.modalLabel}
              >
                Doctor Notes
              </label>

              <textarea
                id="doctorNotes"
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                placeholder="Add examination details, advice or prescription notes..."
                rows="6"
                style={styles.textarea}
                disabled={[
                  "completed",
                  "cancelled",
                ].includes(
                  selectedAppointment.status
                )}
              />
            </div>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={closeAppointmentDetails}
                style={styles.modalCancelButton}
              >
                Close
              </button>

              {![
                "completed",
                "cancelled",
              ].includes(
                selectedAppointment.status
              ) && (
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={
                    updatingId ===
                    selectedAppointment._id
                  }
                  style={styles.saveButton}
                >
                  {updatingId ===
                  selectedAppointment._id
                    ? "Saving..."
                    : "Save Notes"}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

const StatCard = ({ title, value, icon }) => {
  return (
    <article style={styles.statCard}>
      <div style={styles.statIcon}>{icon}</div>

      <div>
        <h3 style={styles.statValue}>{value}</h3>
        <p style={styles.statTitle}>{title}</p>
      </div>
    </article>
  );
};

const DetailItem = ({ label, value }) => {
  return (
    <div style={styles.detailItem}>
      <span style={styles.detailLabel}>{label}</span>

      <strong style={styles.detailValue}>
        {value || "Not available"}
      </strong>
    </div>
  );
};

const styles = {
  page: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
    fontFamily: "Arial, Helvetica, sans-serif",
  },

  navbar: {
    minHeight: "74px",
    padding: "0 30px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },

  brandSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logo: {
    width: "47px",
    height: "47px",
    borderRadius: "14px",
    backgroundColor: "#cffafe",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "24px",
  },

  brand: {
    margin: 0,
    color: "#172554",
    fontSize: "20px",
  },

  brandSubtitle: {
    margin: "3px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  backButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 16px",
    backgroundColor: "#ecfeff",
    color: "#0e7490",
    fontWeight: "800",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1450px",
    margin: "0 auto",
    padding: "30px 25px 60px",
    boxSizing: "border-box",
  },

  hero: {
    padding: "30px",
    borderRadius: "22px",
    background:
      "linear-gradient(135deg, #0f766e, #0891b2, #2563eb)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#cffafe",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  heroTitle: {
    margin: 0,
    fontSize: "34px",
  },

  heroText: {
    margin: "10px 0 0",
    maxWidth: "700px",
    color: "#e0f2fe",
    lineHeight: "1.7",
  },

  refreshButton: {
    border: "1px solid rgba(255,255,255,0.4)",
    borderRadius: "10px",
    padding: "11px 18px",
    backgroundColor: "rgba(255,255,255,0.15)",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
  },

  successBox: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "11px",
    backgroundColor: "#dcfce7",
    color: "#166534",
  },

  statsGrid: {
    marginTop: "22px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
  },

  statCard: {
    padding: "19px",
    borderRadius: "15px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },

  statIcon: {
    width: "49px",
    height: "49px",
    borderRadius: "13px",
    backgroundColor: "#ecfeff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  statValue: {
    margin: 0,
    color: "#172554",
    fontSize: "24px",
  },

  statTitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  controls: {
    marginTop: "22px",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "grid",
    gridTemplateColumns:
      "minmax(250px, 1fr) minmax(190px, 280px)",
    gap: "16px",
  },

  searchGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  controlLabel: {
    color: "#475569",
    fontSize: "12px",
    fontWeight: "800",
  },

  searchInput: {
    width: "100%",
    padding: "12px 14px",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    outline: "none",
  },

  select: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
  },

  appointmentsSection: {
    marginTop: "22px",
  },

  sectionHeader: {
    marginBottom: "17px",
  },

  sectionTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "23px",
  },

  sectionSubtitle: {
    margin: "5px 0 0",
    color: "#64748b",
  },

  appointmentGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "17px",
  },

  appointmentCard: {
    padding: "21px",
    borderRadius: "17px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 23px rgba(15,23,42,0.05)",
  },

  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
  },

  patientInfo: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  patientAvatar: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    backgroundColor: "#cffafe",
    color: "#0e7490",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "900",
  },

  patientName: {
    margin: 0,
    color: "#172554",
    fontSize: "16px",
  },

  patientEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  statusBadge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  detailsGrid: {
    marginTop: "18px",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "11px",
  },

  detailItem: {
    padding: "12px",
    borderRadius: "11px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  detailLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  detailValue: {
    display: "block",
    marginTop: "5px",
    color: "#334155",
    fontSize: "13px",
  },

  symptomsBox: {
    marginTop: "12px",
    padding: "13px",
    borderRadius: "11px",
    backgroundColor: "#f8fafc",
  },

  symptomsText: {
    margin: "6px 0 0",
    color: "#475569",
    lineHeight: "1.6",
  },

  notesPreview: {
    marginTop: "12px",
    padding: "13px",
    borderRadius: "11px",
    backgroundColor: "#ecfeff",
  },

  notesPreviewText: {
    margin: "6px 0 0",
    color: "#0f766e",
    lineHeight: "1.6",
  },

  actions: {
    marginTop: "18px",
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  detailsButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 12px",
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    fontWeight: "800",
    cursor: "pointer",
  },

  confirmButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 12px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  completeButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 12px",
    backgroundColor: "#059669",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  cancelButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 12px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    fontWeight: "800",
    cursor: "pointer",
  },

  loadingArea: {
    minHeight: "250px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#64748b",
  },

  loader: {
    width: "43px",
    height: "43px",
    borderRadius: "50%",
    border: "4px solid #cffafe",
    borderTop: "4px solid #0891b2",
    animation: "spin 0.8s linear infinite",
  },

  emptyState: {
    minHeight: "280px",
    borderRadius: "17px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyIcon: {
    fontSize: "42px",
  },

  emptyTitle: {
    margin: "12px 0 5px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94a3b8",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    padding: "20px",
    backgroundColor: "rgba(15,23,42,0.65)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modal: {
    width: "100%",
    maxWidth: "650px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "25px",
    boxSizing: "border-box",
    borderRadius: "20px",
    backgroundColor: "#ffffff",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "15px",
  },

  modalTitle: {
    margin: 0,
    color: "#172554",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    color: "#64748b",
  },

  closeButton: {
    width: "38px",
    height: "38px",
    border: "none",
    borderRadius: "50%",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    fontSize: "24px",
    cursor: "pointer",
  },

  modalDetailsGrid: {
    marginTop: "20px",
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "12px",
  },

  modalSymptoms: {
    marginTop: "15px",
  },

  modalLabel: {
    color: "#334155",
    fontSize: "12px",
    fontWeight: "800",
  },

  modalParagraph: {
    margin: "7px 0 0",
    padding: "13px",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    lineHeight: "1.7",
  },

  notesGroup: {
    marginTop: "17px",
  },

  textarea: {
    width: "100%",
    marginTop: "8px",
    padding: "13px",
    boxSizing: "border-box",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    resize: "vertical",
    fontFamily: "inherit",
    outline: "none",
  },

  modalActions: {
    marginTop: "18px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },

  modalCancelButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 16px",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    fontWeight: "800",
    cursor: "pointer",
  },

  saveButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 16px",
    backgroundColor: "#0891b2",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },
};

export default DoctorAppointments;