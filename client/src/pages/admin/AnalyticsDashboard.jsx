import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  Doughnut,
  Line,
} from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";

import api from "../../services/api";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip
);

const defaultAnalytics = {
  totals: {
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    totalBloodRequests: 0,
    totalAIReports: 0,
  },
  appointmentStatusData: [],
  bloodRequestStatusData: [],
  monthlyRegistrations: [],
  monthlyAppointments: [],
};

const AnalyticsDashboard = () => {
  const navigate = useNavigate();

  const [analytics, setAnalytics] =
    useState(defaultAnalytics);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/analytics"
      );

      setAnalytics({
        totals: {
          ...defaultAnalytics.totals,
          ...(response.data?.totals || {}),
        },

        appointmentStatusData:
          response.data
            ?.appointmentStatusData || [],

        bloodRequestStatusData:
          response.data
            ?.bloodRequestStatusData || [],

        monthlyRegistrations:
          response.data
            ?.monthlyRegistrations || [],

        monthlyAppointments:
          response.data
            ?.monthlyAppointments || [],
      });
    } catch (error) {
      console.error(
        "Analytics fetch error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const totals = analytics.totals;

  const registrationChartData =
    useMemo(() => {
      return {
        labels:
          analytics.monthlyRegistrations.map(
            (item) => item.month
          ),

        datasets: [
          {
            label: "Patient Registrations",
            data:
              analytics.monthlyRegistrations.map(
                (item) => item.count
              ),
            borderColor: "#2563eb",
            backgroundColor:
              "rgba(37, 99, 235, 0.15)",
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      };
    }, [
      analytics.monthlyRegistrations,
    ]);

  const appointmentChartData =
    useMemo(() => {
      return {
        labels:
          analytics.monthlyAppointments.map(
            (item) => item.month
          ),

        datasets: [
          {
            label: "Appointments",
            data:
              analytics.monthlyAppointments.map(
                (item) => item.count
              ),
            backgroundColor: [
              "#0891b2",
              "#2563eb",
              "#4f46e5",
              "#7c3aed",
              "#059669",
              "#d97706",
            ],
            borderRadius: 8,
          },
        ],
      };
    }, [
      analytics.monthlyAppointments,
    ]);

  const appointmentStatusChartData =
    useMemo(() => {
      return {
        labels:
          analytics.appointmentStatusData.map(
            (item) =>
              capitalize(item.status)
          ),

        datasets: [
          {
            label: "Appointments",
            data:
              analytics.appointmentStatusData.map(
                (item) => item.count
              ),
            backgroundColor: [
              "#f59e0b",
              "#2563eb",
              "#10b981",
              "#ef4444",
            ],
            borderWidth: 0,
          },
        ],
      };
    }, [
      analytics.appointmentStatusData,
    ]);

  const bloodRequestStatusChartData =
    useMemo(() => {
      return {
        labels:
          analytics.bloodRequestStatusData.map(
            (item) =>
              capitalize(item.status)
          ),

        datasets: [
          {
            label: "Blood Requests",
            data:
              analytics.bloodRequestStatusData.map(
                (item) => item.count
              ),
            backgroundColor: [
              "#f59e0b",
              "#2563eb",
              "#ef4444",
              "#64748b",
              "#10b981",
            ],
            borderWidth: 0,
          },
        ],
      };
    }, [
      analytics.bloodRequestStatusData,
    ]);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          padding: 18,
        },
      },

      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#ffffff",
        bodyColor: "#e2e8f0",
        padding: 12,
      },
    },
  };

  const lineOptions = {
    ...commonOptions,

    scales: {
      x: {
        grid: {
          display: false,
        },

        ticks: {
          color: "#64748b",
        },
      },

      y: {
        beginAtZero: true,

        grid: {
          color:
            "rgba(148, 163, 184, 0.2)",
        },

        ticks: {
          precision: 0,
          color: "#64748b",
        },
      },
    },
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <h2 style={styles.loadingTitle}>
          Loading Analytics
        </h2>

        <p style={styles.loadingText}>
          Preparing healthcare insights...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>
            📊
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
              Analytics Dashboard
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
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Healthcare Intelligence
            </p>

            <h1 style={styles.heroTitle}>
              Analytics Dashboard
            </h1>

            <p style={styles.heroText}>
              Track users, appointments,
              blood requests and AI symptom
              activity using real-time
              healthcare insights.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAnalytics}
            style={styles.refreshButton}
          >
            ↻ Refresh Analytics
          </button>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <section style={styles.statsGrid}>
          <StatCard
            icon="👤"
            title="Patients"
            value={
              totals.totalPatients
            }
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="👨‍⚕️"
            title="Doctors"
            value={
              totals.totalDoctors
            }
            background="linear-gradient(135deg, #7c3aed, #6d28d9)"
          />

          <StatCard
            icon="📅"
            title="Appointments"
            value={
              totals.totalAppointments
            }
            background="linear-gradient(135deg, #0891b2, #0e7490)"
          />

          <StatCard
            icon="🩸"
            title="Blood Requests"
            value={
              totals.totalBloodRequests
            }
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />

          <StatCard
            icon="🤖"
            title="AI Reports"
            value={
              totals.totalAIReports
            }
            background="linear-gradient(135deg, #059669, #047857)"
          />
        </section>

        <section style={styles.chartGrid}>
          <ChartCard
            title="Monthly Patient Registrations"
            subtitle="New patient accounts created each month"
          >
            <Line
              data={
                registrationChartData
              }
              options={lineOptions}
            />
          </ChartCard>

          <ChartCard
            title="Monthly Appointments"
            subtitle="Appointment activity by month"
          >
            <Bar
              data={
                appointmentChartData
              }
              options={lineOptions}
            />
          </ChartCard>
        </section>

        <section style={styles.chartGrid}>
          <ChartCard
            title="Appointment Status"
            subtitle="Current appointment distribution"
          >
            <Doughnut
              data={
                appointmentStatusChartData
              }
              options={commonOptions}
            />
          </ChartCard>

          <ChartCard
            title="Blood Request Status"
            subtitle="Emergency request distribution"
          >
            <Doughnut
              data={
                bloodRequestStatusChartData
              }
              options={commonOptions}
            />
          </ChartCard>
        </section>

        <section style={styles.summarySection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2
                style={
                  styles.sectionTitle
                }
              >
                Platform Summary
              </h2>

              <p
                style={
                  styles.sectionSubtitle
                }
              >
                Overall healthcare platform
                activity
              </p>
            </div>

            <span
              style={styles.sectionIcon}
            >
              🧠
            </span>
          </div>

          <div style={styles.summaryGrid}>
            <SummaryCard
              label="Total Registered Users"
              value={
                totals.totalPatients +
                totals.totalDoctors
              }
              description="Patients and doctors combined"
            />

            <SummaryCard
              label="Healthcare Interactions"
              value={
                totals.totalAppointments +
                totals.totalAIReports
              }
              description="Appointments and AI analyses"
            />

            <SummaryCard
              label="Emergency Activity"
              value={
                totals.totalBloodRequests
              }
              description="Total emergency blood requests"
            />

            <SummaryCard
              label="Doctor to Patient Ratio"
              value={
                totals.totalDoctors > 0
                  ? `1 : ${(
                      totals.totalPatients /
                      totals.totalDoctors
                    ).toFixed(1)}`
                  : "Not available"
              }
              description="Doctors compared with patients"
            />
          </div>
        </section>
      </main>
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

const ChartCard = ({
  title,
  subtitle,
  children,
}) => {
  return (
    <section style={styles.chartCard}>
      <div style={styles.chartHeader}>
        <h2 style={styles.chartTitle}>
          {title}
        </h2>

        <p style={styles.chartSubtitle}>
          {subtitle}
        </p>
      </div>

      <div style={styles.chartArea}>
        {children}
      </div>
    </section>
  );
};

const SummaryCard = ({
  label,
  value,
  description,
}) => {
  return (
    <article style={styles.summaryCard}>
      <p style={styles.summaryLabel}>
        {label}
      </p>

      <h3 style={styles.summaryValue}>
        {value}
      </h3>

      <p
        style={
          styles.summaryDescription
        }
      >
        {description}
      </p>
    </article>
  );
};

const capitalize = (value = "") => {
  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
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
    border:
      "5px solid #dbeafe",
    borderTop:
      "5px solid #2563eb",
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
    backgroundColor: "#ede9fe",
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
    padding:
      "30px 25px 60px",
    boxSizing: "border-box",
  },

  heroSection: {
    padding: "30px",
    borderRadius: "21px",
    background:
      "linear-gradient(135deg, #172554 0%, #2563eb 55%, #7c3aed 100%)",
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
    color: "#c4b5fd",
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
    boxShadow:
      "0 10px 25px rgba(15,23,42,0.12)",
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

  chartGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "18px",
  },

  chartCard: {
    minHeight: "420px",
    padding: "22px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border:
      "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.06)",
  },

  chartHeader: {
    marginBottom: "18px",
  },

  chartTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "20px",
  },

  chartSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  chartArea: {
    height: "330px",
  },

  summarySection: {
    marginTop: "23px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border:
      "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.06)",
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
    backgroundColor: "#ede9fe",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "15px",
  },

  summaryCard: {
    padding: "18px",
    borderRadius: "14px",
    backgroundColor: "#f8fafc",
    border:
      "1px solid #e2e8f0",
  },

  summaryLabel: {
    margin: 0,
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  summaryValue: {
    margin: "8px 0 0",
    color: "#172554",
    fontSize: "26px",
  },

  summaryDescription: {
    margin: "6px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },
};

export default AnalyticsDashboard;