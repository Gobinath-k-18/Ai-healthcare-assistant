import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

const defaultSummary = {
  totalAppointments: 0,
  completedAppointments: 0,
  pendingAppointments: 0,
  confirmedAppointments: 0,
  cancelledAppointments: 0,
  totalAIReports: 0,
  highUrgencyReports: 0,
  totalBloodRequests: 0,
  acceptedBloodRequests: 0,
  pendingBloodRequests: 0,
};

const MedicalHistory = () => {
  const navigate = useNavigate();

  const [summary, setSummary] =
    useState(defaultSummary);

  const [appointments, setAppointments] =
    useState([]);

  const [aiReports, setAIReports] =
    useState([]);

  const [bloodRequests, setBloodRequests] =
    useState([]);

  const [recentActivities, setRecentActivities] =
    useState([]);

  const [activeTab, setActiveTab] =
    useState("overview");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchMedicalHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/patients/medical-history"
      );

      setSummary({
        ...defaultSummary,
        ...(response.data?.summary || {}),
      });

      setAppointments(
        Array.isArray(
          response.data?.appointments
        )
          ? response.data.appointments
          : []
      );

      setAIReports(
        Array.isArray(
          response.data?.aiReports
        )
          ? response.data.aiReports
          : []
      );

      setBloodRequests(
        Array.isArray(
          response.data?.bloodRequests
        )
          ? response.data.bloodRequests
          : []
      );

      setRecentActivities(
        Array.isArray(
          response.data?.recentActivities
        )
          ? response.data.recentActivities
          : []
      );
    } catch (error) {
      console.error(
        "Medical history fetch error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load medical history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicalHistory();
  }, []);

  const appointmentCompletionRate =
    useMemo(() => {
      if (
        summary.totalAppointments === 0
      ) {
        return 0;
      }

      return Math.round(
        (summary.completedAppointments /
          summary.totalAppointments) *
          100
      );
    }, [summary]);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (
      Number.isNaN(date.getTime())
    ) {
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

  const formatDateTime = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (
      Number.isNaN(date.getTime())
    ) {
      return "Not available";
    }

    return date.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  const getStatusStyle = (
    status
  ) => {
    const value =
      status?.toLowerCase();

    if (
      value === "completed" ||
      value === "accepted" ||
      value === "confirmed"
    ) {
      return {
        backgroundColor: "#dcfce7",
        color: "#166534",
      };
    }

    if (
      value === "cancelled" ||
      value === "rejected" ||
      value === "high" ||
      value === "critical"
    ) {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    if (
      value === "pending" ||
      value === "medium" ||
      value === "moderate"
    ) {
      return {
        backgroundColor: "#fef3c7",
        color: "#92400e",
      };
    }

    return {
      backgroundColor: "#dbeafe",
      color: "#1d4ed8",
    };
  };

  const getActivityIcon = (
    type
  ) => {
    if (type === "appointment") {
      return "📅";
    }

    if (type === "ai_report") {
      return "🤖";
    }

    if (type === "blood_request") {
      return "🩸";
    }

    return "📋";
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <h2 style={styles.loadingTitle}>
          Loading Medical History
        </h2>

        <p style={styles.loadingText}>
          Preparing your healthcare
          activity...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>
            🗂️
          </div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Patient Medical History
            </p>
          </div>
        </div>

        <div style={styles.navActions}>
          <button
            type="button"
            onClick={fetchMedicalHistory}
            style={styles.refreshButton}
          >
            ↻ Refresh
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/patient-dashboard"
              )
            }
            style={styles.backButton}
          >
            ← Dashboard
          </button>
        </div>
      </header>

      <main style={styles.container}>
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Complete Healthcare Record
            </p>

            <h1 style={styles.heroTitle}>
              Medical History Dashboard
            </h1>

            <p style={styles.heroText}>
              View your appointments, AI
              symptom reports, blood requests
              and recent healthcare activity
              in one place.
            </p>
          </div>

          <div style={styles.heroIcon}>
            🩺
          </div>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <section style={styles.statsGrid}>
          <StatCard
            icon="📅"
            title="Appointments"
            value={
              summary.totalAppointments
            }
            description={`${summary.pendingAppointments} pending`}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="✅"
            title="Completed"
            value={
              summary.completedAppointments
            }
            description={`${appointmentCompletionRate}% completion rate`}
            background="linear-gradient(135deg, #059669, #047857)"
          />

          <StatCard
            icon="🤖"
            title="AI Reports"
            value={summary.totalAIReports}
            description={`${summary.highUrgencyReports} high urgency`}
            background="linear-gradient(135deg, #7c3aed, #6d28d9)"
          />

          <StatCard
            icon="🩸"
            title="Blood Requests"
            value={
              summary.totalBloodRequests
            }
            description={`${summary.acceptedBloodRequests} accepted`}
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />
        </section>

        <section style={styles.tabsSection}>
          <button
            type="button"
            onClick={() =>
              setActiveTab("overview")
            }
            style={{
              ...styles.tabButton,
              ...(activeTab === "overview"
                ? styles.activeTabButton
                : {}),
            }}
          >
            Overview
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("appointments")
            }
            style={{
              ...styles.tabButton,
              ...(activeTab ===
              "appointments"
                ? styles.activeTabButton
                : {}),
            }}
          >
            Appointments
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("ai")
            }
            style={{
              ...styles.tabButton,
              ...(activeTab === "ai"
                ? styles.activeTabButton
                : {}),
            }}
          >
            AI Reports
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("blood")
            }
            style={{
              ...styles.tabButton,
              ...(activeTab === "blood"
                ? styles.activeTabButton
                : {}),
            }}
          >
            Blood Requests
          </button>
        </section>

        {activeTab === "overview" && (
          <section style={styles.contentGrid}>
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h2 style={styles.cardTitle}>
                    Recent Activity
                  </h2>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Latest healthcare
                    interactions
                  </p>
                </div>

                <span style={styles.cardIcon}>
                  🕒
                </span>
              </div>

              {recentActivities.length ===
              0 ? (
                <EmptyState
                  icon="📋"
                  title="No recent activity"
                  text="Your recent healthcare activities will appear here."
                />
              ) : (
                <div
                  style={
                    styles.activityList
                  }
                >
                  {recentActivities.map(
                    (activity) => (
                      <button
                        key={`${activity.type}-${activity.id}`}
                        type="button"
                        onClick={() =>
                          navigate(
                            activity.link
                          )
                        }
                        style={
                          styles.activityItem
                        }
                      >
                        <div
                          style={
                            styles.activityIcon
                          }
                        >
                          {getActivityIcon(
                            activity.type
                          )}
                        </div>

                        <div
                          style={
                            styles.activityContent
                          }
                        >
                          <h3
                            style={
                              styles.activityTitle
                            }
                          >
                            {activity.title}
                          </h3>

                          <p
                            style={
                              styles.activityDescription
                            }
                          >
                            {
                              activity.description
                            }
                          </p>

                          <p
                            style={
                              styles.activityDate
                            }
                          >
                            {formatDateTime(
                              activity.date
                            )}
                          </p>
                        </div>

                        <span
                          style={{
                            ...styles.statusBadge,
                            ...getStatusStyle(
                              activity.status
                            ),
                          }}
                        >
                          {activity.status}
                        </span>
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h2 style={styles.cardTitle}>
                    Health Summary
                  </h2>

                  <p
                    style={
                      styles.cardSubtitle
                    }
                  >
                    Overall healthcare
                    statistics
                  </p>
                </div>

                <span style={styles.cardIcon}>
                  📊
                </span>
              </div>

              <div
                style={
                  styles.summaryList
                }
              >
                <SummaryRow
                  label="Pending Appointments"
                  value={
                    summary.pendingAppointments
                  }
                />

                <SummaryRow
                  label="Confirmed Appointments"
                  value={
                    summary.confirmedAppointments
                  }
                />

                <SummaryRow
                  label="Cancelled Appointments"
                  value={
                    summary.cancelledAppointments
                  }
                />

                <SummaryRow
                  label="High Urgency AI Reports"
                  value={
                    summary.highUrgencyReports
                  }
                />

                <SummaryRow
                  label="Pending Blood Requests"
                  value={
                    summary.pendingBloodRequests
                  }
                />

                <SummaryRow
                  label="Accepted Blood Requests"
                  value={
                    summary.acceptedBloodRequests
                  }
                />
              </div>
            </div>
          </section>
        )}

        {activeTab ===
          "appointments" && (
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <div>
                <h2 style={styles.cardTitle}>
                  Appointment History
                </h2>

                <p
                  style={
                    styles.cardSubtitle
                  }
                >
                  All booked doctor
                  appointments
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/appointments")
                }
                style={
                  styles.actionButton
                }
              >
                Manage Appointments
              </button>
            </div>

            {appointments.length === 0 ? (
              <EmptyState
                icon="📅"
                title="No appointments found"
                text="Your appointment history will appear here."
              />
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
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
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.map(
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
                            <strong
                              style={
                                styles.primaryText
                              }
                            >
                              {appointment
                                .doctor
                                ?.name ||
                                "Doctor unavailable"}
                            </strong>

                            <p
                              style={
                                styles.secondaryText
                              }
                            >
                              {appointment
                                .doctor
                                ?.specialization ||
                                "Not available"}
                            </p>

                            <p
                              style={
                                styles.secondaryText
                              }
                            >
                              {appointment
                                .doctor
                                ?.hospital ||
                                "Not available"}
                            </p>
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <strong
                              style={
                                styles.primaryText
                              }
                            >
                              {formatDate(
                                appointment.appointmentDate
                              )}
                            </strong>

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
                            <span
                              style={
                                styles.symptomsText
                              }
                            >
                              {
                                appointment.symptoms
                              }
                            </span>
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <span
                              style={{
                                ...styles.statusBadge,
                                ...getStatusStyle(
                                  appointment.status
                                ),
                              }}
                            >
                              {
                                appointment.status
                              }
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === "ai" && (
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <div>
                <h2 style={styles.cardTitle}>
                  AI Symptom Reports
                </h2>

                <p
                  style={
                    styles.cardSubtitle
                  }
                >
                  Previous AI healthcare
                  guidance
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/symptom-history"
                  )
                }
                style={
                  styles.actionButton
                }
              >
                View Full Reports
              </button>
            </div>

            {aiReports.length === 0 ? (
              <EmptyState
                icon="🤖"
                title="No AI reports found"
                text="Complete an AI symptom analysis to generate a report."
              />
            ) : (
              <div
                style={styles.reportGrid}
              >
                {aiReports.map(
                  (report) => (
                    <article
                      key={report._id}
                      style={
                        styles.reportCard
                      }
                    >
                      <div
                        style={
                          styles.reportHeader
                        }
                      >
                        <div>
                          <p
                            style={
                              styles.reportLabel
                            }
                          >
                            {
                              report.department
                            }
                          </p>

                          <h3
                            style={
                              styles.reportTitle
                            }
                          >
                            {
                              report.symptoms
                            }
                          </h3>
                        </div>

                        <span
                          style={{
                            ...styles.statusBadge,
                            ...getStatusStyle(
                              report.urgency
                            ),
                          }}
                        >
                          {report.urgency}
                        </span>
                      </div>

                      <p
                        style={
                          styles.reportSummary
                        }
                      >
                        {report.summary}
                      </p>

                      <div
                        style={
                          styles.reportFooter
                        }
                      >
                        <span>
                          Age: {report.age}
                        </span>

                        <span>
                          {formatDate(
                            report.createdAt
                          )}
                        </span>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        )}

        {activeTab === "blood" && (
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <div>
                <h2 style={styles.cardTitle}>
                  Blood Request History
                </h2>

                <p
                  style={
                    styles.cardSubtitle
                  }
                >
                  Emergency blood requests
                  and donor responses
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/blood-requests"
                  )
                }
                style={
                  styles.actionButton
                }
              >
                Manage Requests
              </button>
            </div>

            {bloodRequests.length === 0 ? (
              <EmptyState
                icon="🩸"
                title="No blood requests found"
                text="Your blood request history will appear here."
              />
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th
                        style={
                          styles.tableHeader
                        }
                      >
                        Blood Group
                      </th>

                      <th
                        style={
                          styles.tableHeader
                        }
                      >
                        Hospital
                      </th>

                      <th
                        style={
                          styles.tableHeader
                        }
                      >
                        Donor
                      </th>

                      <th
                        style={
                          styles.tableHeader
                        }
                      >
                        Required Date
                      </th>

                      <th
                        style={
                          styles.tableHeader
                        }
                      >
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {bloodRequests.map(
                      (request) => (
                        <tr
                          key={request._id}
                        >
                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <span
                              style={
                                styles.bloodBadge
                              }
                            >
                              {
                                request.bloodGroup
                              }
                            </span>

                            <p
                              style={
                                styles.secondaryText
                              }
                            >
                              {
                                request.unitsRequired
                              }{" "}
                              unit(s)
                            </p>
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <strong
                              style={
                                styles.primaryText
                              }
                            >
                              {
                                request.hospitalName
                              }
                            </strong>

                            <p
                              style={
                                styles.secondaryText
                              }
                            >
                              {
                                request.hospitalLocation
                              }
                            </p>
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <strong
                              style={
                                styles.primaryText
                              }
                            >
                              {request.donor
                                ?.user
                                ?.name ||
                                "Not assigned"}
                            </strong>

                            <p
                              style={
                                styles.secondaryText
                              }
                            >
                              {request.donor
                                ?.phone ||
                                "Phone unavailable"}
                            </p>
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            {formatDate(
                              request.requiredDate
                            )}
                          </td>

                          <td
                            style={
                              styles.tableCell
                            }
                          >
                            <span
                              style={{
                                ...styles.statusBadge,
                                ...getStatusStyle(
                                  request.status
                                ),
                              }}
                            >
                              {
                                request.status
                              }
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

const StatCard = ({
  icon,
  title,
  value,
  description,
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

        <p
          style={
            styles.statDescription
          }
        >
          {description}
        </p>
      </div>
    </article>
  );
};

const SummaryRow = ({
  label,
  value,
}) => {
  return (
    <div style={styles.summaryRow}>
      <span style={styles.summaryLabel}>
        {label}
      </span>

      <strong
        style={styles.summaryValue}
      >
        {value}
      </strong>
    </div>
  );
};

const EmptyState = ({
  icon,
  title,
  text,
}) => {
  return (
    <div style={styles.emptyState}>
      <div style={styles.emptyIcon}>
        {icon}
      </div>

      <h3 style={styles.emptyTitle}>
        {title}
      </h3>

      <p style={styles.emptyText}>
        {text}
      </p>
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

  loadingPage: {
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
    animation:
      "spin 0.8s linear infinite",
  },

  loadingTitle: {
    margin: "18px 0 6px",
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

  navActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  refreshButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    padding: "10px 15px",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontWeight: "800",
    cursor: "pointer",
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
    maxWidth: "1450px",
    margin: "0 auto",
    padding: "30px 24px 60px",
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

  heroIcon: {
    width: "75px",
    height: "75px",
    borderRadius: "22px",
    backgroundColor:
      "rgba(255,255,255,0.15)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "36px",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    gap: "10px",
  },

  statsGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },

  statCard: {
    minHeight: "130px",
    padding: "20px",
    borderRadius: "17px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    backgroundColor:
      "rgba(255,255,255,0.18)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "27px",
  },

  statValue: {
    margin: 0,
    fontSize: "31px",
  },

  statTitle: {
    margin: "4px 0 0",
    fontSize: "13px",
    fontWeight: "800",
  },

  statDescription: {
    margin: "5px 0 0",
    fontSize: "11px",
    color:
      "rgba(255,255,255,0.82)",
  },

  tabsSection: {
    marginTop: "23px",
    padding: "8px",
    borderRadius: "14px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },

  tabButton: {
    border: "none",
    borderRadius: "9px",
    padding: "11px 17px",
    backgroundColor: "transparent",
    color: "#64748b",
    fontWeight: "800",
    cursor: "pointer",
  },

  activeTabButton: {
    backgroundColor: "#2563eb",
    color: "#ffffff",
  },

  contentGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1.4fr) minmax(300px, 0.6fr)",
    gap: "18px",
  },

  card: {
    marginTop: "23px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.06)",
  },

  cardHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "16px",
  },

  cardTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "22px",
  },

  cardSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  cardIcon: {
    width: "46px",
    height: "46px",
    borderRadius: "13px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  actionButton: {
    border: "none",
    borderRadius: "9px",
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  activityList: {
    display: "flex",
    flexDirection: "column",
    gap: "11px",
  },

  activityItem: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    backgroundColor: "#f8fafc",
    display: "flex",
    alignItems: "center",
    gap: "13px",
    textAlign: "left",
    cursor: "pointer",
  },

  activityIcon: {
    width: "44px",
    height: "44px",
    minWidth: "44px",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "21px",
  },

  activityContent: {
    flex: 1,
  },

  activityTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "14px",
  },

  activityDescription: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  activityDate: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "10px",
  },

  statusBadge: {
    display: "inline-block",
    padding: "7px 10px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  summaryList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  summaryRow: {
    padding: "13px 14px",
    borderRadius: "11px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "15px",
  },

  summaryLabel: {
    color: "#64748b",
    fontSize: "12px",
  },

  summaryValue: {
    color: "#172554",
    fontSize: "16px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: "900px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "13px",
    backgroundColor: "#f8fafc",
    color: "#64748b",
    fontSize: "11px",
    textAlign: "left",
    textTransform: "uppercase",
    borderBottom:
      "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px 13px",
    borderBottom:
      "1px solid #f1f5f9",
    verticalAlign: "top",
  },

  primaryText: {
    color: "#172554",
    fontSize: "13px",
  },

  secondaryText: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  symptomsText: {
    color: "#475569",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  reportGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "15px",
  },

  reportCard: {
    padding: "17px",
    borderRadius: "13px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  reportHeader: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "flex-start",
    gap: "10px",
  },

  reportLabel: {
    margin: 0,
    color: "#2563eb",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  reportTitle: {
    margin: "7px 0 0",
    color: "#172554",
    fontSize: "16px",
  },

  reportSummary: {
    margin: "13px 0 0",
    color: "#64748b",
    fontSize: "12px",
    lineHeight: "1.6",
  },

  reportFooter: {
    marginTop: "15px",
    paddingTop: "12px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    justifyContent:
      "space-between",
    color: "#94a3b8",
    fontSize: "10px",
  },

  bloodBadge: {
    display: "inline-flex",
    width: "45px",
    height: "45px",
    borderRadius: "12px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  emptyState: {
    minHeight: "260px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "45px",
  },

  emptyTitle: {
    margin: "13px 0 6px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "13px",
  },
};

export default MedicalHistory;