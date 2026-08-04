import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dashboardData, setDashboardData] = useState({
    doctor: null,
    statistics: {
      totalAppointments: 0,
      pendingAppointments: 0,
      confirmedAppointments: 0,
      completedAppointments: 0,
      todayAppointments: 0,
    },
    recentAppointments: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors/me/dashboard");

      setDashboardData({
        doctor: response.data?.doctor || null,
        statistics:
          response.data?.statistics || {
            totalAppointments: 0,
            pendingAppointments: 0,
            confirmedAppointments: 0,
            completedAppointments: 0,
            todayAppointments: 0,
          },
        recentAppointments:
          response.data?.recentAppointments || [],
      });
    } catch (error) {
      console.error(
        "Doctor dashboard error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load doctor dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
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

  const doctor = dashboardData.doctor;
  const stats = dashboardData.statistics;

  const statCards = [
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      icon: "📅",
      background:
        "linear-gradient(135deg, #2563eb, #1d4ed8)",
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: "🕒",
      background:
        "linear-gradient(135deg, #0891b2, #0e7490)",
    },
    {
      title: "Pending",
      value: stats.pendingAppointments,
      icon: "⏳",
      background:
        "linear-gradient(135deg, #d97706, #b45309)",
    },
    {
      title: "Confirmed",
      value: stats.confirmedAppointments,
      icon: "✅",
      background:
        "linear-gradient(135deg, #7c3aed, #6d28d9)",
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: "🏁",
      background:
        "linear-gradient(135deg, #059669, #047857)",
    },
  ];

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader}></div>

        <h2 style={styles.loadingTitle}>
          Loading Doctor Dashboard
        </h2>

        <p style={styles.loadingText}>
          Fetching appointments and profile details...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>👨‍⚕️</div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Doctor Portal
            </p>
          </div>
        </div>

        <div style={styles.navbarRight}>
          <div style={styles.doctorUser}>
            <div style={styles.avatar}>
              {(user?.name || "D")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <p style={styles.userName}>
                Dr. {user?.name || "Doctor"}
              </p>

              <p style={styles.userRole}>
                Medical Professional
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            Logout
          </button>
        </div>
      </header>

      <main style={styles.container}>
        <section style={styles.hero}>
          <div>
            <p style={styles.heroLabel}>
              Doctor Workspace
            </p>

            <h1 style={styles.heroTitle}>
              Welcome, Dr.{" "}
              {doctor?.name ||
                user?.name ||
                "Doctor"}{" "}
              👋
            </h1>

            <p style={styles.heroText}>
              Manage appointments, review patient symptoms,
              update appointment status, and maintain clinical
              notes.
            </p>
          </div>

          <div style={styles.heroActions}>
            <button
              type="button"
              onClick={() =>
                navigate("/doctor-appointments")
              }
              style={styles.primaryButton}
            >
              View Appointments
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/doctor-profile")
              }
              style={styles.secondaryButton}
            >
              My Profile
            </button>
          </div>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>

            <div>
              <strong>Unable to load dashboard</strong>

              <p style={styles.errorText}>
                {error}
              </p>
            </div>
          </div>
        )}

        {doctor && (
          <section style={styles.profileCard}>
            <div style={styles.profileHeader}>
              <div style={styles.profileAvatar}>
                {doctor.name
                  ?.charAt(0)
                  .toUpperCase() || "D"}
              </div>

              <div>
                <h2 style={styles.profileName}>
                  Dr. {doctor.name}
                </h2>

                <p style={styles.specialization}>
                  {doctor.specialization}
                </p>
              </div>

              <span
                style={{
                  ...styles.verificationBadge,
                  backgroundColor: doctor.isVerified
                    ? "#dcfce7"
                    : "#fef3c7",
                  color: doctor.isVerified
                    ? "#15803d"
                    : "#b45309",
                }}
              >
                {doctor.isVerified
                  ? "Verified Doctor"
                  : "Verification Pending"}
              </span>
            </div>

            <div style={styles.profileGrid}>
              <ProfileItem
                label="Qualification"
                value={doctor.qualification}
              />

              <ProfileItem
                label="Experience"
                value={`${doctor.experience || 0} years`}
              />

              <ProfileItem
                label="Hospital"
                value={doctor.hospital}
              />

              <ProfileItem
                label="Location"
                value={doctor.location}
              />

              <ProfileItem
                label="Available Time"
                value={doctor.availableTime}
              />

              <ProfileItem
                label="Consultation Fee"
                value={`₹${doctor.consultationFee || 0}`}
              />
            </div>
          </section>
        )}

        <section style={styles.statsGrid}>
          {statCards.map((card) => (
            <article
              key={card.title}
              style={{
                ...styles.statCard,
                background: card.background,
              }}
            >
              <div style={styles.statTop}>
                <span style={styles.statIcon}>
                  {card.icon}
                </span>

                <span style={styles.statArrow}>
                  ↗
                </span>
              </div>

              <h2 style={styles.statValue}>
                {card.value}
              </h2>

              <p style={styles.statTitle}>
                {card.title}
              </p>
            </article>
          ))}
        </section>

        <section style={styles.quickActionsSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Quick Actions
              </h2>

              <p style={styles.sectionSubtitle}>
                Access important doctor services
              </p>
            </div>
          </div>

          <div style={styles.quickGrid}>
            <QuickAction
              icon="📋"
              title="All Appointments"
              description="View and manage all patient appointments."
              onClick={() =>
                navigate("/doctor-appointments")
              }
            />

            <QuickAction
              icon="👨‍⚕️"
              title="Doctor Profile"
              description="View your professional doctor profile."
              onClick={() =>
                navigate("/doctor-profile")
              }
            />

            <QuickAction
              icon="🔄"
              title="Refresh Dashboard"
              description="Load latest appointment statistics."
              onClick={fetchDashboard}
            />
          </div>
        </section>

        <section style={styles.appointmentSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Recent Appointments
              </h2>

              <p style={styles.sectionSubtitle}>
                Latest appointments assigned to you
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate("/doctor-appointments")
              }
              style={styles.viewAllButton}
            >
              View All
            </button>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>
                    Patient
                  </th>

                  <th style={styles.tableHeader}>
                    Date
                  </th>

                  <th style={styles.tableHeader}>
                    Time
                  </th>

                  <th style={styles.tableHeader}>
                    Symptoms
                  </th>

                  <th style={styles.tableHeader}>
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {dashboardData.recentAppointments.length >
                0 ? (
                  dashboardData.recentAppointments.map(
                    (appointment) => (
                      <tr key={appointment._id}>
                        <td style={styles.tableCell}>
                          <div
                            style={styles.patientCell}
                          >
                            <div
                              style={
                                styles.patientAvatar
                              }
                            >
                              {(
                                appointment.patient
                                  ?.name || "P"
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p
                                style={
                                  styles.patientName
                                }
                              >
                                {appointment.patient
                                  ?.name ||
                                  "Unknown Patient"}
                              </p>

                              <p
                                style={
                                  styles.patientEmail
                                }
                              >
                                {appointment.patient
                                  ?.email ||
                                  "Email unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td style={styles.tableCell}>
                          {formatDate(
                            appointment.appointmentDate
                          )}
                        </td>

                        <td style={styles.tableCell}>
                          {appointment.appointmentTime ||
                            "Not available"}
                        </td>

                        <td style={styles.tableCell}>
                          <span
                            style={
                              styles.symptomsText
                            }
                          >
                            {appointment.symptoms ||
                              "Not provided"}
                          </span>
                        </td>

                        <td style={styles.tableCell}>
                          <span
                            style={getStatusStyle(
                              appointment.status
                            )}
                          >
                            {appointment.status ||
                              "Pending"}
                          </span>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      style={styles.emptyCell}
                    >
                      <div style={styles.emptyState}>
                        <span
                          style={styles.emptyIcon}
                        >
                          📅
                        </span>

                        <h3 style={styles.emptyTitle}>
                          No appointments found
                        </h3>

                        <p style={styles.emptyText}>
                          Patient appointments assigned to
                          you will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

const ProfileItem = ({ label, value }) => {
  return (
    <div style={styles.profileItem}>
      <span style={styles.profileLabel}>
        {label}
      </span>

      <strong style={styles.profileValue}>
        {value || "Not available"}
      </strong>
    </div>
  );
};

const QuickAction = ({
  icon,
  title,
  description,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      style={styles.quickCard}
    >
      <span style={styles.quickIcon}>
        {icon}
      </span>

      <div style={styles.quickContent}>
        <h3 style={styles.quickTitle}>
          {title}
        </h3>

        <p style={styles.quickDescription}>
          {description}
        </p>
      </div>

      <span style={styles.quickArrow}>
        →
      </span>
    </button>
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

  loadingPage: {
    width: "100%",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
  },

  loader: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    border: "5px solid #dbeafe",
    borderTop: "5px solid #2563eb",
    animation: "spin 0.9s linear infinite",
  },

  loadingTitle: {
    margin: "18px 0 7px",
    color: "#172554",
  },

  loadingText: {
    margin: 0,
    color: "#64748b",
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
    boxShadow:
      "0 4px 16px rgba(15,23,42,0.05)",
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

  navbarRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },

  doctorUser: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "800",
  },

  userName: {
    margin: 0,
    color: "#0f172a",
    fontSize: "14px",
    fontWeight: "700",
  },

  userRole: {
    margin: "3px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  logoutButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 18px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "700",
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
    padding: "32px",
    borderRadius: "22px",
    background:
      "linear-gradient(135deg, #0f766e 0%, #0891b2 50%, #2563eb 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "22px",
    flexWrap: "wrap",
    boxShadow:
      "0 18px 38px rgba(8,145,178,0.22)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#cffafe",
    fontSize: "13px",
    fontWeight: "800",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },

  heroTitle: {
    margin: 0,
    fontSize: "35px",
    fontWeight: "900",
  },

  heroText: {
    margin: "12px 0 0",
    maxWidth: "720px",
    color: "#e0f2fe",
    fontSize: "14px",
    lineHeight: "1.7",
  },

  heroActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  primaryButton: {
    border: "none",
    borderRadius: "10px",
    padding: "12px 18px",
    backgroundColor: "#ffffff",
    color: "#0369a1",
    fontWeight: "800",
    cursor: "pointer",
  },

  secondaryButton: {
    border:
      "1px solid rgba(255,255,255,0.4)",
    borderRadius: "10px",
    padding: "12px 18px",
    backgroundColor:
      "rgba(255,255,255,0.12)",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  errorBox: {
    marginTop: "20px",
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    gap: "12px",
  },

  errorText: {
    margin: "5px 0 0",
  },

  profileCard: {
    marginTop: "24px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 28px rgba(15,23,42,0.06)",
  },

  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
  },

  profileAvatar: {
    width: "58px",
    height: "58px",
    borderRadius: "17px",
    backgroundColor: "#cffafe",
    color: "#0e7490",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
    fontWeight: "900",
  },

  profileName: {
    margin: 0,
    color: "#172554",
    fontSize: "21px",
  },

  specialization: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  verificationBadge: {
    marginLeft: "auto",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
  },

  profileGrid: {
    marginTop: "22px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "14px",
  },

  profileItem: {
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  profileLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  profileValue: {
    display: "block",
    marginTop: "6px",
    color: "#334155",
    fontSize: "14px",
  },

  statsGrid: {
    marginTop: "24px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "17px",
  },

  statCard: {
    minHeight: "175px",
    padding: "21px",
    borderRadius: "18px",
    color: "#ffffff",
    boxShadow:
      "0 12px 28px rgba(15,23,42,0.12)",
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
  },

  statIcon: {
    width: "49px",
    height: "49px",
    borderRadius: "13px",
    backgroundColor:
      "rgba(255,255,255,0.18)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  statArrow: {
    fontSize: "21px",
  },

  statValue: {
    margin: "24px 0 4px",
    fontSize: "37px",
  },

  statTitle: {
    margin: 0,
    fontWeight: "700",
  },

  quickActionsSection: {
    marginTop: "25px",
  },

  sectionHeader: {
    marginBottom: "18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  sectionTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "23px",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  quickGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },

  quickCard: {
    width: "100%",
    padding: "19px",
    border: "1px solid #e2e8f0",
    borderRadius: "15px",
    backgroundColor: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    textAlign: "left",
    cursor: "pointer",
    boxShadow:
      "0 7px 20px rgba(15,23,42,0.05)",
  },

  quickIcon: {
    width: "50px",
    height: "50px",
    minWidth: "50px",
    borderRadius: "14px",
    backgroundColor: "#ecfeff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  quickContent: {
    flex: 1,
  },

  quickTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "16px",
  },

  quickDescription: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  quickArrow: {
    color: "#0891b2",
    fontSize: "21px",
  },

  appointmentSection: {
    marginTop: "25px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 9px 26px rgba(15,23,42,0.06)",
  },

  viewAllButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 15px",
    backgroundColor: "#ecfeff",
    color: "#0e7490",
    fontWeight: "800",
    cursor: "pointer",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: "800px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "14px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    textAlign: "left",
    fontSize: "11px",
    textTransform: "uppercase",
    borderBottom: "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px",
    color: "#334155",
    fontSize: "13px",
    borderBottom: "1px solid #f1f5f9",
  },

  patientCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  patientAvatar: {
    width: "37px",
    height: "37px",
    borderRadius: "50%",
    backgroundColor: "#cffafe",
    color: "#0e7490",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  patientName: {
    margin: 0,
    color: "#172554",
    fontWeight: "700",
  },

  patientEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  symptomsText: {
    display: "inline-block",
    maxWidth: "260px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  statusBadge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  emptyCell: {
    padding: "35px",
  },

  emptyState: {
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "38px",
  },

  emptyTitle: {
    margin: "12px 0 5px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "13px",
  },
};

export default DoctorDashboard;