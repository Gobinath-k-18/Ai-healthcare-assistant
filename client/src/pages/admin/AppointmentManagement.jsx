import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const AppointmentManagement = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/appointments"
      );

      setAppointments(
        response.data?.appointments || []
      );

      setStatistics(
        response.data?.statistics || {
          total: 0,
          pending: 0,
          confirmed: 0,
          completed: 0,
          cancelled: 0,
        }
      );
    } catch (error) {
      console.error(
        "Fetch appointments error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    const keyword = searchTerm
      .trim()
      .toLowerCase();

    return appointments.filter(
      (appointment) => {
        const matchesStatus =
          statusFilter === "all" ||
          appointment.status === statusFilter;

        const patientName =
          appointment.patient?.name
            ?.toLowerCase() || "";

        const patientEmail =
          appointment.patient?.email
            ?.toLowerCase() || "";

        const doctorName =
          appointment.doctor?.name
            ?.toLowerCase() || "";

        const specialization =
          appointment.doctor?.specialization
            ?.toLowerCase() || "";

        const symptoms =
          appointment.symptoms
            ?.toLowerCase() || "";

        const matchesSearch =
          !keyword ||
          patientName.includes(keyword) ||
          patientEmail.includes(keyword) ||
          doctorName.includes(keyword) ||
          specialization.includes(keyword) ||
          symptoms.includes(keyword);

        return matchesStatus && matchesSearch;
      }
    );
  }, [
    appointments,
    searchTerm,
    statusFilter,
  ]);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getStatusStyle = (status) => {
    if (status === "confirmed") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dbeafe",
        color: "#1d4ed8",
      };
    }

    if (status === "completed") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dcfce7",
        color: "#15803d",
      };
    }

    if (status === "cancelled") {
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

  const handleStatusUpdate = async (
    appointment,
    newStatus
  ) => {
    if (
      appointment.status === newStatus
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Change appointment status from ${appointment.status} to ${newStatus}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(
        appointment._id
      );

      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/appointments/${appointment._id}/status`,
        {
          status: newStatus,
        }
      );

      const updatedAppointment =
        response.data?.appointment;

      setAppointments(
        (previousAppointments) =>
          previousAppointments.map(
            (currentAppointment) =>
              currentAppointment._id ===
              appointment._id
                ? updatedAppointment
                : currentAppointment
          )
      );

      setSelectedAppointment(
        (previousSelected) =>
          previousSelected?._id ===
          appointment._id
            ? updatedAppointment
            : previousSelected
      );

      setSuccess(
        response.data?.message ||
          "Appointment status updated successfully."
      );

      fetchAppointments();
    } catch (error) {
      console.error(
        "Update appointment error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update appointment status."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const handleDelete = async (
    appointment
  ) => {
    const confirmed = window.confirm(
      `Delete appointment for ${
        appointment.patient?.name ||
        "this patient"
      }?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(
        appointment._id
      );

      setError("");
      setSuccess("");

      const response = await api.delete(
        `/admin/appointments/${appointment._id}`
      );

      setAppointments(
        (previousAppointments) =>
          previousAppointments.filter(
            (currentAppointment) =>
              currentAppointment._id !==
              appointment._id
          )
      );

      if (
        selectedAppointment?._id ===
        appointment._id
      ) {
        setSelectedAppointment(null);
      }

      setSuccess(
        response.data?.message ||
          "Appointment deleted successfully."
      );

      fetchAppointments();
    } catch (error) {
      console.error(
        "Delete appointment error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete appointment."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>
            🏥
          </div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p
              style={
                styles.brandSubtitle
              }
            >
              Appointment Administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(
              "/admin-dashboard"
            )
          }
          style={styles.backButton}
        >
          ← Admin Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section
          style={styles.heroSection}
        >
          <div>
            <p style={styles.heroLabel}>
              Healthcare Administration
            </p>

            <h1 style={styles.heroTitle}>
              Appointment Management
            </h1>

            <p style={styles.heroText}>
              Monitor patient appointments,
              review doctor assignments,
              update appointment status and
              remove invalid bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAppointments}
            style={styles.refreshButton}
          >
            ↻ Refresh Appointments
          </button>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={styles.successBox}>
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        <section style={styles.statsGrid}>
          <StatCard
            icon="📅"
            title="Total"
            value={statistics.total}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="⏳"
            title="Pending"
            value={statistics.pending}
            background="linear-gradient(135deg, #d97706, #b45309)"
          />

          <StatCard
            icon="✅"
            title="Confirmed"
            value={statistics.confirmed}
            background="linear-gradient(135deg, #0891b2, #0e7490)"
          />

          <StatCard
            icon="🏁"
            title="Completed"
            value={statistics.completed}
            background="linear-gradient(135deg, #059669, #047857)"
          />

          <StatCard
            icon="❌"
            title="Cancelled"
            value={statistics.cancelled}
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />
        </section>

        <section
          style={styles.controlsSection}
        >
          <div style={styles.searchGroup}>
            <label
              htmlFor="appointmentSearch"
              style={styles.controlLabel}
            >
              Search Appointments
            </label>

            <input
              id="appointmentSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search patient, doctor, specialization or symptoms..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="statusFilter"
              style={styles.controlLabel}
            >
              Appointment Status
            </label>

            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              style={styles.filterSelect}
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

        <section
          style={styles.tableSection}
        >
          <div style={styles.sectionHeader}>
            <div>
              <h2
                style={
                  styles.sectionTitle
                }
              >
                Appointment Records
              </h2>

              <p
                style={
                  styles.sectionSubtitle
                }
              >
                {
                  filteredAppointments.length
                }{" "}
                appointment(s) found
              </p>
            </div>

            <span
              style={styles.sectionIcon}
            >
              📅
            </span>
          </div>

          {loading ? (
            <div
              style={styles.loadingArea}
            >
              <div style={styles.loader} />

              <p
                style={
                  styles.loadingText
                }
              >
                Loading appointments...
              </p>
            </div>
          ) : filteredAppointments.length ===
            0 ? (
            <div
              style={styles.emptyState}
            >
              <span
                style={styles.emptyIcon}
              >
                📅
              </span>

              <h3
                style={styles.emptyTitle}
              >
                No appointments found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search or
                status filter.
              </p>
            </div>
          ) : (
            <div
              style={styles.tableWrapper}
            >
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Patient
                    </th>

                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Doctor
                    </th>

                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Date & Time
                    </th>

                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Symptoms
                    </th>

                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Status
                    </th>

                    <th
                      style={
                        styles.tableHeader
                      }
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAppointments.map(
                    (appointment) => (
                      <tr
                        key={
                          appointment._id
                        }
                      >
                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <div
                            style={
                              styles.personCell
                            }
                          >
                            <div
                              style={
                                styles.patientAvatar
                              }
                            >
                              {(
                                appointment
                                  .patient
                                  ?.name || "P"
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p
                                style={
                                  styles.personName
                                }
                              >
                                {appointment
                                  .patient
                                  ?.name ||
                                  "Unknown Patient"}
                              </p>

                              <p
                                style={
                                  styles.personEmail
                                }
                              >
                                {appointment
                                  .patient
                                  ?.email ||
                                  "Email unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <p
                            style={
                              styles.primaryText
                            }
                          >
                            {appointment
                              .doctor
                              ?.name ||
                              "Doctor unavailable"}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            {appointment
                              .doctor
                              ?.specialization ||
                              "Specialization unavailable"}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            {appointment
                              .doctor
                              ?.hospital ||
                              "Hospital unavailable"}
                          </p>
                        </td>

                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <p
                            style={
                              styles.primaryText
                            }
                          >
                            {formatDate(
                              appointment.appointmentDate
                            )}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            {
                              appointment.appointmentTime
                            }
                          </p>
                        </td>

                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <p
                            style={
                              styles.symptomsText
                            }
                          >
                            {appointment.symptoms ||
                              "Not provided"}
                          </p>
                        </td>

                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <span
                            style={getStatusStyle(
                              appointment.status
                            )}
                          >
                            {appointment.status}
                          </span>
                        </td>

                        <td
                          style={
                            styles.tableCell
                          }
                        >
                          <div
                            style={
                              styles.actionArea
                            }
                          >
                            <select
                              value={
                                appointment.status
                              }
                              disabled={
                                actionLoadingId ===
                                appointment._id
                              }
                              onChange={(
                                event
                              ) =>
                                handleStatusUpdate(
                                  appointment,
                                  event.target
                                    .value
                                )
                              }
                              style={
                                styles.statusSelect
                              }
                            >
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

                            <button
                              type="button"
                              onClick={() =>
                                setSelectedAppointment(
                                  appointment
                                )
                              }
                              style={
                                styles.viewButton
                              }
                            >
                              👁 View
                            </button>

                            <button
                              type="button"
                              disabled={
                                actionLoadingId ===
                                appointment._id
                              }
                              onClick={() =>
                                handleDelete(
                                  appointment
                                )
                              }
                              style={
                                styles.deleteButton
                              }
                            >
                              {actionLoadingId ===
                              appointment._id
                                ? "..."
                                : "🗑 Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedAppointment && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2
                  style={styles.modalTitle}
                >
                  Appointment Details
                </h2>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  Complete appointment
                  information
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedAppointment(
                    null
                  )
                }
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <div
              style={
                styles.modalProfileGrid
              }
            >
              <DetailCard
                label="Patient Name"
                value={
                  selectedAppointment
                    .patient?.name
                }
              />

              <DetailCard
                label="Patient Email"
                value={
                  selectedAppointment
                    .patient?.email
                }
              />

              <DetailCard
                label="Doctor"
                value={
                  selectedAppointment
                    .doctor?.name
                }
              />

              <DetailCard
                label="Specialization"
                value={
                  selectedAppointment
                    .doctor
                    ?.specialization
                }
              />

              <DetailCard
                label="Appointment Date"
                value={formatDate(
                  selectedAppointment.appointmentDate
                )}
              />

              <DetailCard
                label="Appointment Time"
                value={
                  selectedAppointment.appointmentTime
                }
              />

              <DetailCard
                label="Status"
                value={
                  selectedAppointment.status
                }
              />

              <DetailCard
                label="Created On"
                value={formatDate(
                  selectedAppointment.createdAt
                )}
              />
            </div>

            <div
              style={styles.notesSection}
            >
              <h3
                style={styles.notesTitle}
              >
                Patient Symptoms
              </h3>

              <p
                style={styles.notesText}
              >
                {selectedAppointment.symptoms ||
                  "Symptoms not provided"}
              </p>
            </div>

            <div
              style={styles.notesSection}
            >
              <h3
                style={styles.notesTitle}
              >
                Doctor Notes
              </h3>

              <p
                style={styles.notesText}
              >
                {selectedAppointment.notes ||
                  "No doctor notes available"}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

const StatCard = ({
  icon,
  title,
  value,
  background,
}) => {
  return (
    <article
      style={{
        ...styles.statCard,
        background,
      }}
    >
      <div style={styles.statIcon}>
        {icon}
      </div>

      <div>
        <h2 style={styles.statValue}>
          {value}
        </h2>

        <p style={styles.statTitle}>
          {title}
        </p>
      </div>
    </article>
  );
};

const DetailCard = ({
  label,
  value,
}) => {
  return (
    <div style={styles.detailCard}>
      <span style={styles.detailLabel}>
        {label}
      </span>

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
    fontFamily:
      "Arial, Helvetica, sans-serif",
  },

  navbar: {
    minHeight: "74px",
    padding: "0 30px",
    backgroundColor: "#ffffff",
    borderBottom:
      "1px solid #e2e8f0",
    display: "flex",
    justifyContent:
      "space-between",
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
    backgroundColor: "#dbeafe",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "24px",
  },

  brand: {
    margin: 0,
    color: "#172554",
    fontSize: "20px",
    fontWeight: "800",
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
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1550px",
    margin: "0 auto",
    padding: "30px 25px 60px",
    boxSizing: "border-box",
  },

  heroSection: {
    padding: "30px",
    borderRadius: "21px",
    background:
      "linear-gradient(135deg, #172554 0%, #2563eb 55%, #4f46e5 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow:
      "0 16px 35px rgba(37,99,235,0.20)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#bfdbfe",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  heroTitle: {
    margin: 0,
    fontSize: "35px",
    fontWeight: "900",
  },

  heroText: {
    margin: "11px 0 0",
    maxWidth: "720px",
    color: "#dbeafe",
    lineHeight: "1.7",
  },

  refreshButton: {
    border:
      "1px solid rgba(255,255,255,0.35)",
    borderRadius: "10px",
    padding: "12px 17px",
    backgroundColor:
      "rgba(255,255,255,0.14)",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  successBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#dcfce7",
    border: "1px solid #bbf7d0",
    color: "#166534",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  statsGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
  },

  statCard: {
    minHeight: "120px",
    padding: "20px",
    borderRadius: "17px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "55px",
    height: "55px",
    borderRadius: "15px",
    backgroundColor:
      "rgba(255,255,255,0.18)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "26px",
  },

  statValue: {
    margin: 0,
    fontSize: "31px",
  },

  statTitle: {
    margin: "5px 0 0",
    fontSize: "13px",
    color:
      "rgba(255,255,255,0.85)",
  },

  controlsSection: {
    marginTop: "23px",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "grid",
    gridTemplateColumns:
      "minmax(260px, 1fr) minmax(200px, 300px)",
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
    color: "#334155",
    fontSize: "12px",
    fontWeight: "800",
  },

  searchInput: {
    width: "100%",
    padding: "12px 14px",
    boxSizing: "border-box",
    border:
      "1px solid #cbd5e1",
    borderRadius: "10px",
    outline: "none",
  },

  filterSelect: {
    width: "100%",
    padding: "12px",
    border:
      "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
  },

  tableSection: {
    marginTop: "23px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
  },

  sectionHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "22px",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  sectionIcon: {
    width: "47px",
    height: "47px",
    borderRadius: "13px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: "1250px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "14px",
    textAlign: "left",
    backgroundColor: "#f8fafc",
    color: "#475569",
    fontSize: "11px",
    textTransform: "uppercase",
    borderBottom:
      "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px 14px",
    borderBottom:
      "1px solid #f1f5f9",
    verticalAlign: "middle",
  },

  personCell: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  patientAvatar: {
    width: "43px",
    height: "43px",
    minWidth: "43px",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  personName: {
    margin: 0,
    color: "#172554",
    fontWeight: "800",
    fontSize: "14px",
  },

  personEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  primaryText: {
    margin: 0,
    color: "#334155",
    fontWeight: "700",
    fontSize: "13px",
  },

  secondaryText: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  symptomsText: {
    margin: 0,
    maxWidth: "230px",
    color: "#475569",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  statusBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  actionArea: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },

  statusSelect: {
    padding: "8px",
    border:
      "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
  },

  viewButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  deleteButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    fontWeight: "800",
    cursor: "pointer",
  },

  loadingArea: {
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  loader: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    border:
      "4px solid #dbeafe",
    borderTop:
      "4px solid #2563eb",
    animation:
      "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: "13px",
    color: "#64748b",
  },

  emptyState: {
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "44px",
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
    backgroundColor:
      "rgba(15,23,42,0.68)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modal: {
    width: "100%",
    maxWidth: "850px",
    maxHeight: "92vh",
    overflowY: "auto",
    padding: "26px",
    boxSizing: "border-box",
    borderRadius: "20px",
    backgroundColor: "#ffffff",
  },

  modalHeader: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  modalTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "25px",
  },

  modalSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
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

  modalProfileGrid: {
    marginTop: "22px",
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "13px",
  },

  detailCard: {
    padding: "14px",
    borderRadius: "12px",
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
    marginTop: "6px",
    color: "#334155",
    fontSize: "13px",
  },

  notesSection: {
    marginTop: "20px",
  },

  notesTitle: {
    margin: "0 0 8px",
    color: "#172554",
    fontSize: "16px",
  },

  notesText: {
    margin: 0,
    padding: "15px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    lineHeight: "1.7",
  },
};

export default AppointmentManagement;