import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  const { user, logout } = useAuth();

  const [dashboardData, setDashboardData] = useState({
    statistics: {
      totalPatients: 0,
      totalDoctors: 0,
      totalAppointments: 0,
      totalBloodRequests: 0,
      totalAIReports: 0,
    },
    recentAppointments: [],
    recentBloodRequests: [],
    recentAIReports: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard-stats");

      setDashboardData({
        statistics: response.data?.statistics || {
          totalPatients: 0,
          totalDoctors: 0,
          totalAppointments: 0,
          totalBloodRequests: 0,
          totalAIReports: 0,
        },
        recentAppointments: response.data?.recentAppointments || [],
        recentBloodRequests: response.data?.recentBloodRequests || [],
        recentAIReports: response.data?.recentAIReports || [],
      });
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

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
    const normalizedStatus = status?.toLowerCase();

    if (
      normalizedStatus === "completed" ||
      normalizedStatus === "approved" ||
      normalizedStatus === "accepted"
    ) {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dcfce7",
        color: "#15803d",
      };
    }

    if (
      normalizedStatus === "cancelled" ||
      normalizedStatus === "rejected"
    ) {
      return {
        ...styles.statusBadge,
        backgroundColor: "#fee2e2",
        color: "#dc2626",
      };
    }

    if (
      normalizedStatus === "confirmed" ||
      normalizedStatus === "scheduled"
    ) {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dbeafe",
        color: "#1d4ed8",
      };
    }

    return {
      ...styles.statusBadge,
      backgroundColor: "#fef3c7",
      color: "#b45309",
    };
  };

  const getUrgencyStyle = (urgency) => {
    const normalizedUrgency = urgency?.toLowerCase();

    if (
      normalizedUrgency === "high" ||
      normalizedUrgency === "emergency"
    ) {
      return {
        ...styles.statusBadge,
        backgroundColor: "#fee2e2",
        color: "#dc2626",
      };
    }

    if (normalizedUrgency === "medium") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#fef3c7",
        color: "#b45309",
      };
    }

    return {
      ...styles.statusBadge,
      backgroundColor: "#dcfce7",
      color: "#15803d",
    };
  };

  const stats = dashboardData.statistics;

  const statCards = [
    {
      title: "Patients",
      value: stats.totalPatients,
      icon: "👨",
      description: "Registered patients",
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    },
    {
      title: "Doctors",
      value: stats.totalDoctors,
      icon: "👨‍⚕️",
      description: "Registered doctors",
      background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
    },
    {
      title: "Appointments",
      value: stats.totalAppointments,
      icon: "📅",
      description: "Total appointments",
      background: "linear-gradient(135deg, #0891b2, #0e7490)",
    },
    {
      title: "Blood Requests",
      value: stats.totalBloodRequests,
      icon: "🩸",
      description: "Emergency requests",
      background: "linear-gradient(135deg, #dc2626, #b91c1c)",
    },
    {
      title: "AI Reports",
      value: stats.totalAIReports,
      icon: "🤖",
      description: "Symptom analyses",
      background: "linear-gradient(135deg, #059669, #047857)",
    },
  ];

  if (loading) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.loader}></div>
        <h2 style={styles.loadingTitle}>Loading Admin Dashboard</h2>
        <p style={styles.loadingText}>
          Fetching hospital analytics...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>🏥</div>

          <div>
            <h2 style={styles.brand}>AI Healthcare</h2>
            <p style={styles.brandSubtitle}>Admin Portal</p>
          </div>
        </div>

        <div style={styles.navbarRight}>
          <div style={styles.adminInfo}>
            <div style={styles.adminAvatar}>
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <p style={styles.adminName}>
                {user?.name || "Administrator"}
              </p>

              <p style={styles.adminRole}>System Admin</p>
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
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>Administration Overview</p>

            <h1 style={styles.heroTitle}>Admin Dashboard</h1>

            <p style={styles.heroText}>
              Monitor patients, doctors, appointments, blood requests,
              and AI symptom reports from one central dashboard.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
  <button
    type="button"
    onClick={() => navigate("/admin-doctors")}
    style={styles.manageDoctorsButton}
  >
    👨‍⚕️ Manage Doctors
  </button>
  <button
  type="button"
  onClick={() => navigate("/admin-patients")}
  style={styles.manageDoctorsButton}
>
  👤 Manage Patients
</button>
<button
  type="button"
  onClick={() => navigate("/admin-appointments")}
  style={styles.manageDoctorsButton}
>
  📅 Manage Appointments
</button>
<button
  type="button"
  onClick={() =>
    navigate("/admin-blood-requests")
  }
  style={styles.manageDoctorsButton}
>
  🩸 Manage Blood Requests
</button>
<button
  onClick={() => navigate("/admin-donors")}
  style={styles.actionButton}
>
  🩸 Manage Blood Donors
</button>
<button
  type="button"
  onClick={() =>
    navigate("/admin-analytics")
  }
  style={styles.manageDoctorsButton}
>
  📊 Analytics Dashboard
</button>
<button
  type="button"
  onClick={() => navigate("/admin-ai-reports")}
  style={styles.manageDoctorsButton}
>
  🤖 AI Reports
</button>

  <button
    type="button"
    onClick={fetchDashboardData}
    style={styles.refreshButton}
  >
    ↻ Refresh Data
  </button>
</div>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>

            <div>
              <strong>Dashboard Error</strong>
              <p style={styles.errorText}>{error}</p>
            </div>
          </div>
        )}

        <section style={styles.statsGrid}>
          {statCards.map((card) => (
            <div
              key={card.title}
              style={{
                ...styles.statCard,
                background: card.background,
              }}
            >
              <div style={styles.statCardTop}>
                <div style={styles.statIcon}>{card.icon}</div>

                <span style={styles.statArrow}>↗</span>
              </div>

              <h2 style={styles.statValue}>{card.value}</h2>

              <h3 style={styles.statTitle}>{card.title}</h3>

              <p style={styles.statDescription}>
                {card.description}
              </p>
            </div>
          ))}
        </section>

        <section style={styles.quickOverview}>
          <div style={styles.overviewCard}>
            <span style={styles.overviewIcon}>👥</span>

            <div>
              <p style={styles.overviewValue}>
                {stats.totalPatients + stats.totalDoctors}
              </p>

              <p style={styles.overviewLabel}>Total Users</p>
            </div>
          </div>

          <div style={styles.overviewCard}>
            <span style={styles.overviewIcon}>🏥</span>

            <div>
              <p style={styles.overviewValue}>
                {stats.totalAppointments}
              </p>

              <p style={styles.overviewLabel}>
                Healthcare Visits
              </p>
            </div>
          </div>

          <div style={styles.overviewCard}>
            <span style={styles.overviewIcon}>🚨</span>

            <div>
              <p style={styles.overviewValue}>
                {stats.totalBloodRequests}
              </p>

              <p style={styles.overviewLabel}>
                Emergency Requests
              </p>
            </div>
          </div>

          <div style={styles.overviewCard}>
            <span style={styles.overviewIcon}>🧠</span>

            <div>
              <p style={styles.overviewValue}>
                {stats.totalAIReports}
              </p>

              <p style={styles.overviewLabel}>AI Assessments</p>
            </div>
          </div>
        </section>

        <section style={styles.contentSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Recent Appointments
              </h2>

              <p style={styles.sectionSubtitle}>
                Latest patient appointment activity
              </p>
            </div>

            <span style={styles.sectionIcon}>📅</span>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>Patient</th>
                  <th style={styles.tableHeader}>Doctor</th>
                  <th style={styles.tableHeader}>Date</th>
                  <th style={styles.tableHeader}>Status</th>
                </tr>
              </thead>

              <tbody>
                {dashboardData.recentAppointments.length > 0 ? (
                  dashboardData.recentAppointments.map(
                    (appointment) => (
                      <tr key={appointment._id}>
                        <td style={styles.tableCell}>
                          <div style={styles.personCell}>
                            <div style={styles.personAvatar}>
                              {(
                                appointment.patient?.name || "P"
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <span>
                              {appointment.patient?.name ||
                                appointment.patientName ||
                                "Unknown Patient"}
                            </span>
                          </div>
                        </td>

                        <td style={styles.tableCell}>
                          {appointment.doctor?.name ||
                            appointment.doctorName ||
                            "Doctor not assigned"}
                        </td>

                        <td style={styles.tableCell}>
                          {formatDate(
                            appointment.appointmentDate ||
                              appointment.date ||
                              appointment.createdAt
                          )}
                        </td>

                        <td style={styles.tableCell}>
                          <span
                            style={getStatusStyle(
                              appointment.status
                            )}
                          >
                            {appointment.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td style={styles.emptyCell} colSpan="4">
                      <div style={styles.emptyState}>
                        <span style={styles.emptyIcon}>📅</span>
                        <p style={styles.emptyTitle}>
                          No recent appointments
                        </p>
                        <p style={styles.emptyText}>
                          New appointments will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section style={styles.twoColumnGrid}>
          <div style={styles.contentSection}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  Recent Blood Requests
                </h2>

                <p style={styles.sectionSubtitle}>
                  Latest emergency blood requests
                </p>
              </div>

              <span style={styles.sectionIcon}>🩸</span>
            </div>

            <div style={styles.listContainer}>
              {dashboardData.recentBloodRequests.length > 0 ? (
                dashboardData.recentBloodRequests.map(
                  (request) => (
                    <div
                      key={request._id}
                      style={styles.listItem}
                    >
                      <div style={styles.listItemLeft}>
                        <div style={styles.bloodIcon}>
                          {request.bloodGroup || "🩸"}
                        </div>

                        <div>
                          <p style={styles.listTitle}>
                            {request.patient?.name ||
                              request.requester?.name ||
                              request.patientName ||
                              "Unknown Patient"}
                          </p>

                          <p style={styles.listSubtitle}>
                            Blood Group:{" "}
                            {request.bloodGroup ||
                              request.requiredBloodGroup ||
                              "Not specified"}
                          </p>

                          <p style={styles.listDate}>
                            {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        style={getStatusStyle(request.status)}
                      >
                        {request.status || "Pending"}
                      </span>
                    </div>
                  )
                )
              ) : (
                <div style={styles.emptyState}>
                  <span style={styles.emptyIcon}>🩸</span>
                  <p style={styles.emptyTitle}>
                    No recent blood requests
                  </p>
                  <p style={styles.emptyText}>
                    Emergency blood requests will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div style={styles.contentSection}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  Recent AI Reports
                </h2>

                <p style={styles.sectionSubtitle}>
                  Latest symptom analysis reports
                </p>
              </div>

              <span style={styles.sectionIcon}>🤖</span>
            </div>

            <div style={styles.listContainer}>
              {dashboardData.recentAIReports.length > 0 ? (
                dashboardData.recentAIReports.map((report) => (
                  <div key={report._id} style={styles.listItem}>
                    <div style={styles.listItemLeft}>
                      <div style={styles.aiIcon}>AI</div>

                      <div>
                        <p style={styles.listTitle}>
                          {report.patient?.name ||
                            "Unknown Patient"}
                        </p>

                        <p style={styles.listSubtitle}>
                          Department:{" "}
                          {report.department ||
                            "Not specified"}
                        </p>

                        <p style={styles.listDate}>
                          {formatDate(report.createdAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      style={getUrgencyStyle(report.urgency)}
                    >
                      {report.urgency || "Low"}
                    </span>
                  </div>
                ))
              ) : (
                <div style={styles.emptyState}>
                  <span style={styles.emptyIcon}>🤖</span>
                  <p style={styles.emptyTitle}>
                    No recent AI reports
                  </p>
                  <p style={styles.emptyText}>
                    Patient symptom reports will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const styles = {
  page: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    fontFamily: "Arial, Helvetica, sans-serif",
    color: "#0f172a",
  },

  centerPage: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    fontFamily: "Arial, Helvetica, sans-serif",
  },

  loader: {
    width: "48px",
    height: "48px",
    border: "5px solid #dbeafe",
    borderTop: "5px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  loadingTitle: {
    margin: "20px 0 8px",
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
    boxShadow: "0 4px 15px rgba(15, 23, 42, 0.05)",
  },

  brandSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logo: {
    width: "46px",
    height: "46px",
    borderRadius: "13px",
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

  adminInfo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  adminAvatar: {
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

  adminName: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "700",
    color: "#0f172a",
  },

  adminRole: {
    margin: "3px 0 0",
    fontSize: "11px",
    color: "#64748b",
  },

  logoutButton: {
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "10px 18px",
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

  heroSection: {
    padding: "30px",
    borderRadius: "20px",
    background:
      "linear-gradient(135deg, #172554 0%, #1d4ed8 55%, #4f46e5 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow: "0 16px 35px rgba(37, 99, 235, 0.2)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#bfdbfe",
    fontSize: "13px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  heroTitle: {
    margin: 0,
    fontSize: "34px",
    fontWeight: "800",
  },

  heroText: {
    margin: "12px 0 0",
    maxWidth: "700px",
    color: "#dbeafe",
    lineHeight: "1.6",
    fontSize: "14px",
  },

  refreshButton: {
    border: "1px solid rgba(255,255,255,0.3)",
    borderRadius: "10px",
    backgroundColor: "rgba(255,255,255,0.14)",
    color: "#ffffff",
    padding: "11px 18px",
    fontWeight: "700",
    cursor: "pointer",
  },

  errorBox: {
    marginTop: "20px",
    padding: "16px 18px",
    borderRadius: "12px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },

  errorText: {
    margin: "5px 0 0",
  },

  statsGrid: {
    marginTop: "25px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },

  statCard: {
    minHeight: "190px",
    padding: "22px",
    borderRadius: "18px",
    color: "#ffffff",
    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.12)",
  },

  statCardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  statIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    backgroundColor: "rgba(255,255,255,0.18)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "25px",
  },

  statArrow: {
    fontSize: "22px",
    color: "rgba(255,255,255,0.8)",
  },

  statValue: {
    margin: "25px 0 4px",
    fontSize: "38px",
    fontWeight: "800",
  },

  statTitle: {
    margin: 0,
    fontSize: "17px",
  },

  statDescription: {
    margin: "7px 0 0",
    color: "rgba(255,255,255,0.8)",
    fontSize: "12px",
  },

  quickOverview: {
    marginTop: "24px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
  },

  overviewCard: {
    padding: "18px",
    borderRadius: "15px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    boxShadow: "0 7px 20px rgba(15, 23, 42, 0.05)",
  },

  overviewIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "13px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  overviewValue: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
    color: "#172554",
  },

  overviewLabel: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  contentSection: {
    marginTop: "25px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow: "0 8px 25px rgba(15, 23, 42, 0.06)",
  },

  sectionHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "21px",
    color: "#172554",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  sectionIcon: {
    width: "45px",
    height: "45px",
    borderRadius: "12px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "22px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "700px",
  },

  tableHeader: {
    padding: "14px 16px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    textAlign: "left",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "16px",
    color: "#334155",
    fontSize: "13px",
    borderBottom: "1px solid #f1f5f9",
  },

  personCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontWeight: "600",
  },

  personAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "800",
  },

  statusBadge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  twoColumnGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(420px, 1fr))",
    gap: "20px",
  },

  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  listItem: {
    padding: "15px",
    borderRadius: "13px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "14px",
  },

  listItemLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  bloodIcon: {
    minWidth: "48px",
    width: "48px",
    height: "48px",
    borderRadius: "13px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "14px",
    fontWeight: "800",
  },

  aiIcon: {
    minWidth: "48px",
    width: "48px",
    height: "48px",
    borderRadius: "13px",
    backgroundColor: "#dcfce7",
    color: "#15803d",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "13px",
    fontWeight: "800",
  },

  listTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "14px",
    fontWeight: "700",
  },

  listSubtitle: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  listDate: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  emptyCell: {
    padding: "30px",
  },

  emptyState: {
    minHeight: "150px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "35px",
  },

  emptyTitle: {
    margin: "10px 0 4px",
    color: "#334155",
    fontSize: "14px",
    fontWeight: "700",
  },

  emptyText: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "12px",
  },
  manageDoctorsButton: {
  border: "none",
  borderRadius: "10px",
  padding: "12px 20px",
  backgroundColor: "#2563eb",
  color: "#ffffff",
  fontWeight: "700",
  fontSize: "15px",
  cursor: "pointer",
},
};

export default AdminDashboard;