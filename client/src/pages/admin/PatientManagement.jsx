import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const PatientManagement = () => {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetails, setPatientDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/patients");

      setPatients(response.data?.patients || []);
    } catch (error) {
      console.error(
        "Fetch patients error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    if (!keyword) {
      return patients;
    }

    return patients.filter((patient) => {
      return (
        patient.name?.toLowerCase().includes(keyword) ||
        patient.email?.toLowerCase().includes(keyword) ||
        patient.role?.toLowerCase().includes(keyword)
      );
    });
  }, [patients, searchTerm]);

  const statistics = useMemo(() => {
    return {
      total: patients.length,

      withAppointments: patients.filter(
        (patient) => patient.appointmentCount > 0
      ).length,

      withAIReports: patients.filter(
        (patient) => patient.aiReportCount > 0
      ).length,

      bloodRequestUsers: patients.filter(
        (patient) => patient.bloodRequestCount > 0
      ).length,
    };
  }, [patients]);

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

  const openPatientDetails = async (patient) => {
    try {
      setSelectedPatient(patient);
      setPatientDetails(null);
      setDetailsLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/admin/patients/${patient._id}`
      );

      setPatientDetails(response.data || null);
    } catch (error) {
      console.error(
        "Fetch patient details error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load patient details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closePatientDetails = () => {
    setSelectedPatient(null);
    setPatientDetails(null);
  };

  const handleDeletePatient = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(patient._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/admin/patients/${patient._id}`
      );

      setPatients((previousPatients) =>
        previousPatients.filter(
          (currentPatient) =>
            currentPatient._id !== patient._id
        )
      );

      if (selectedPatient?._id === patient._id) {
        closePatientDetails();
      }

      setSuccess(
        response.data?.message ||
          "Patient deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete patient error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete patient."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>🏥</div>

          <div>
            <h2 style={styles.brand}>AI Healthcare</h2>

            <p style={styles.brandSubtitle}>
              Patient Administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin-dashboard")}
          style={styles.backButton}
        >
          ← Admin Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Healthcare Administration
            </p>

            <h1 style={styles.heroTitle}>
              Patient Management
            </h1>

            <p style={styles.heroText}>
              Review registered patients, monitor healthcare
              activity, inspect patient records and remove
              inactive accounts.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPatients}
            style={styles.refreshButton}
          >
            ↻ Refresh Patients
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
            icon="👥"
            title="Total Patients"
            value={statistics.total}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="📅"
            title="With Appointments"
            value={statistics.withAppointments}
            background="linear-gradient(135deg, #0891b2, #0e7490)"
          />

          <StatCard
            icon="🤖"
            title="With AI Reports"
            value={statistics.withAIReports}
            background="linear-gradient(135deg, #7c3aed, #6d28d9)"
          />

          <StatCard
            icon="🩸"
            title="Blood Request Users"
            value={statistics.bloodRequestUsers}
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />
        </section>

        <section style={styles.controlsSection}>
          <div style={styles.searchGroup}>
            <label
              htmlFor="patientSearch"
              style={styles.controlLabel}
            >
              Search Patients
            </label>

            <input
              id="patientSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search by name or email..."
              style={styles.searchInput}
            />
          </div>
        </section>

        <section style={styles.tableSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Registered Patients
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredPatients.length} patient(s) found
              </p>
            </div>

            <span style={styles.sectionIcon}>👤</span>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p style={styles.loadingText}>
                Loading patients...
              </p>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>👤</span>

              <h3 style={styles.emptyTitle}>
                No patients found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search value.
              </p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Patient</th>
                    <th style={styles.tableHeader}>Role</th>
                    <th style={styles.tableHeader}>
                      Appointments
                    </th>
                    <th style={styles.tableHeader}>
                      AI Reports
                    </th>
                    <th style={styles.tableHeader}>
                      Blood Requests
                    </th>
                    <th style={styles.tableHeader}>
                      Registered On
                    </th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr key={patient._id}>
                      <td style={styles.tableCell}>
                        <div style={styles.patientCell}>
                          <div style={styles.patientAvatar}>
                            {(patient.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p style={styles.patientName}>
                              {patient.name || "Unknown Patient"}
                            </p>

                            <p style={styles.patientEmail}>
                              {patient.email || "Email unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.roleBadge}>
                          {patient.role || "patient"}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.countBadge}>
                          {patient.appointmentCount || 0}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.aiBadge}>
                          {patient.aiReportCount || 0}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.bloodBadge}>
                          {patient.bloodRequestCount || 0}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.dateText}>
                          {formatDate(patient.createdAt)}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <div style={styles.actionButtons}>
                          <button
                            type="button"
                            onClick={() =>
                              openPatientDetails(patient)
                            }
                            style={styles.viewButton}
                          >
                            👁 View
                          </button>

                          <button
                            type="button"
                            disabled={
                              actionLoadingId === patient._id
                            }
                            onClick={() =>
                              handleDeletePatient(patient)
                            }
                            style={styles.deleteButton}
                          >
                            {actionLoadingId === patient._id
                              ? "Deleting..."
                              : "🗑 Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedPatient && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  Patient Details
                </h2>

                <p style={styles.modalSubtitle}>
                  Complete healthcare activity of{" "}
                  {selectedPatient.name}
                </p>
              </div>

              <button
                type="button"
                onClick={closePatientDetails}
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <div style={styles.modalLoading}>
                <div style={styles.loader} />
                <p style={styles.loadingText}>
                  Loading patient details...
                </p>
              </div>
            ) : patientDetails ? (
              <div>
                <section style={styles.profileCard}>
                  <div style={styles.largeAvatar}>
                    {(patientDetails.patient?.name || "P")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3 style={styles.profileName}>
                      {patientDetails.patient?.name ||
                        "Unknown Patient"}
                    </h3>

                    <p style={styles.profileEmail}>
                      {patientDetails.patient?.email ||
                        "Email unavailable"}
                    </p>

                    <p style={styles.profileDate}>
                      Registered on{" "}
                      {formatDate(
                        patientDetails.patient?.createdAt
                      )}
                    </p>
                  </div>
                </section>

                <section style={styles.modalStatsGrid}>
                  <MiniStat
                    title="Appointments"
                    value={
                      patientDetails.appointments?.length || 0
                    }
                    icon="📅"
                  />

                  <MiniStat
                    title="AI Reports"
                    value={
                      patientDetails.aiReports?.length || 0
                    }
                    icon="🤖"
                  />

                  <MiniStat
                    title="Blood Requests"
                    value={
                      patientDetails.bloodRequests?.length || 0
                    }
                    icon="🩸"
                  />

                  <MiniStat
                    title="Donor Profile"
                    value={
                      patientDetails.donorProfile
                        ? "Available"
                        : "Not Registered"
                    }
                    icon="🩺"
                  />
                </section>

                <section style={styles.detailsSection}>
                  <h3 style={styles.detailsTitle}>
                    Recent Appointments
                  </h3>

                  {patientDetails.appointments?.length > 0 ? (
                    <div style={styles.listContainer}>
                      {patientDetails.appointments.map(
                        (appointment) => (
                          <div
                            key={appointment._id}
                            style={styles.listItem}
                          >
                            <div>
                              <p style={styles.listTitle}>
                                {appointment.doctor?.name ||
                                  "Doctor not assigned"}
                              </p>

                              <p style={styles.listSubtitle}>
                                {appointment.doctor
                                  ?.specialization ||
                                  "Specialization unavailable"}
                              </p>

                              <p style={styles.listSubtitle}>
                                {formatDate(
                                  appointment.appointmentDate
                                )}{" "}
                                •{" "}
                                {appointment.appointmentTime ||
                                  "Time unavailable"}
                              </p>
                            </div>

                            <span style={styles.statusBadge}>
                              {appointment.status || "pending"}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p style={styles.noDataText}>
                      No appointments available.
                    </p>
                  )}
                </section>

                <section style={styles.detailsSection}>
                  <h3 style={styles.detailsTitle}>
                    Recent AI Reports
                  </h3>

                  {patientDetails.aiReports?.length > 0 ? (
                    <div style={styles.listContainer}>
                      {patientDetails.aiReports.map((report) => (
                        <div
                          key={report._id}
                          style={styles.listItem}
                        >
                          <div>
                            <p style={styles.listTitle}>
                              {report.department ||
                                "Department unavailable"}
                            </p>

                            <p style={styles.listSubtitle}>
                              Urgency:{" "}
                              {report.urgency || "Low"}
                            </p>

                            <p style={styles.listSubtitle}>
                              {formatDate(report.createdAt)}
                            </p>
                          </div>

                          <span style={styles.aiMiniBadge}>
                            AI
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={styles.noDataText}>
                      No AI reports available.
                    </p>
                  )}
                </section>

                <section style={styles.detailsSection}>
                  <h3 style={styles.detailsTitle}>
                    Blood Requests
                  </h3>

                  {patientDetails.bloodRequests?.length > 0 ? (
                    <div style={styles.listContainer}>
                      {patientDetails.bloodRequests.map(
                        (request) => (
                          <div
                            key={request._id}
                            style={styles.listItem}
                          >
                            <div>
                              <p style={styles.listTitle}>
                                Blood Group:{" "}
                                {request.bloodGroup ||
                                  request.requiredBloodGroup ||
                                  "Not specified"}
                              </p>

                              <p style={styles.listSubtitle}>
                                Status:{" "}
                                {request.status || "pending"}
                              </p>

                              <p style={styles.listSubtitle}>
                                {formatDate(request.createdAt)}
                              </p>
                            </div>

                            <span style={styles.bloodMiniBadge}>
                              🩸
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p style={styles.noDataText}>
                      No blood requests available.
                    </p>
                  )}
                </section>
              </div>
            ) : (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>⚠️</span>

                <h3 style={styles.emptyTitle}>
                  Patient details unavailable
                </h3>
              </div>
            )}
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
      <div style={styles.statIcon}>{icon}</div>

      <div>
        <h2 style={styles.statValue}>{value}</h2>

        <p style={styles.statTitle}>{title}</p>
      </div>
    </article>
  );
};

const MiniStat = ({ title, value, icon }) => {
  return (
    <article style={styles.miniStatCard}>
      <div style={styles.miniStatIcon}>{icon}</div>

      <div>
        <p style={styles.miniStatValue}>{value}</p>

        <p style={styles.miniStatTitle}>{title}</p>
      </div>
    </article>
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
    maxWidth: "1500px",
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
    justifyContent: "space-between",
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
    border: "1px solid rgba(255,255,255,0.35)",
    borderRadius: "10px",
    padding: "12px 17px",
    backgroundColor: "rgba(255,255,255,0.14)",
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
      "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
  },

  statCard: {
    minHeight: "125px",
    padding: "20px",
    borderRadius: "17px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    boxShadow:
      "0 10px 25px rgba(15,23,42,0.12)",
  },

  statIcon: {
    width: "55px",
    height: "55px",
    borderRadius: "15px",
    backgroundColor: "rgba(255,255,255,0.18)",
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
    color: "rgba(255,255,255,0.85)",
  },

  controlsSection: {
    marginTop: "23px",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
  },

  searchGroup: {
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
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    outline: "none",
  },

  tableSection: {
    marginTop: "23px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.06)",
  },

  sectionHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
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
    minWidth: "1100px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "14px",
    textAlign: "left",
    backgroundColor: "#f8fafc",
    color: "#475569",
    fontSize: "11px",
    textTransform: "uppercase",
    borderBottom: "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px 14px",
    borderBottom: "1px solid #f1f5f9",
    verticalAlign: "middle",
  },

  patientCell: {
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

  patientName: {
    margin: 0,
    color: "#172554",
    fontWeight: "800",
    fontSize: "14px",
  },

  patientEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  roleBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: "800",
    fontSize: "11px",
    textTransform: "capitalize",
  },

  countBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#ecfeff",
    color: "#0e7490",
    fontWeight: "800",
    fontSize: "12px",
  },

  aiBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#f3e8ff",
    color: "#7e22ce",
    fontWeight: "800",
    fontSize: "12px",
  },

  bloodBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    fontWeight: "800",
    fontSize: "12px",
  },

  dateText: {
    color: "#64748b",
    fontSize: "12px",
  },

  actionButtons: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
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
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    animation: "spin 0.8s linear infinite",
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
    backgroundColor: "rgba(15,23,42,0.68)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modal: {
    width: "100%",
    maxWidth: "900px",
    maxHeight: "92vh",
    overflowY: "auto",
    padding: "26px",
    boxSizing: "border-box",
    borderRadius: "20px",
    backgroundColor: "#ffffff",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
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

  modalLoading: {
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  profileCard: {
    marginTop: "22px",
    padding: "18px",
    borderRadius: "16px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },

  largeAvatar: {
    width: "70px",
    height: "70px",
    borderRadius: "20px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "28px",
    fontWeight: "900",
  },

  profileName: {
    margin: 0,
    color: "#172554",
    fontSize: "22px",
  },

  profileEmail: {
    margin: "6px 0 0",
    color: "#64748b",
  },

  profileDate: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },

  modalStatsGrid: {
    marginTop: "20px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
  },

  miniStatCard: {
    padding: "16px",
    borderRadius: "13px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  miniStatIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "20px",
  },

  miniStatValue: {
    margin: 0,
    color: "#172554",
    fontWeight: "900",
  },

  miniStatTitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  detailsSection: {
    marginTop: "22px",
  },

  detailsTitle: {
    margin: "0 0 12px",
    color: "#172554",
    fontSize: "17px",
  },

  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  listItem: {
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "14px",
  },

  listTitle: {
    margin: 0,
    color: "#334155",
    fontWeight: "800",
    fontSize: "13px",
  },

  listSubtitle: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  statusBadge: {
    padding: "7px 10px",
    borderRadius: "999px",
    backgroundColor: "#fef3c7",
    color: "#b45309",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  aiMiniBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    backgroundColor: "#f3e8ff",
    color: "#7e22ce",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  bloodMiniBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    backgroundColor: "#fee2e2",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataText: {
    margin: 0,
    padding: "14px",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    color: "#94a3b8",
    textAlign: "center",
  },
};

export default PatientManagement;