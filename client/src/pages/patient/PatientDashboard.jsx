import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../../components/NotificationBell";


const PatientDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", {
      replace: true,
    });
  };

  const modules = [
    {
      title: "My Profile",
      description:
        "View and update your personal details.",
      icon: "👤",
      path: "/profile",
    },
    {
      title: "AI Symptom Checker",
      description:
        "Enter symptoms and get preliminary AI guidance.",
      icon: "🤖",
      path: "/symptom-checker",
    },
    {
      title: "Symptom History",
      description:
        "View your previous AI symptom analysis reports and guidance.",
      icon: "📋",
      path: "/symptom-history",
    },
    {
      title: "Medical History",
      description:
        "View your appointments, AI reports, blood requests and recent healthcare activity.",
      icon: "🗂️",
      path: "/medical-history",
    },
    {
      title: "Find Doctors",
      description:
        "Browse verified doctors and their specialisations.",
      icon: "🩺",
      path: "/doctors",
    },
    {
      title: "My Appointments",
      description:
        "View and manage your booked appointments.",
      icon: "📅",
      path: "/appointments",
    },
    {
      title: "Blood Donors",
      description:
        "Search for verified and available blood donors.",
      icon: "🩸",
      path: "/blood-donors",
    },
    {
      title: "Blood Requests",
      description:
        "Create and manage emergency blood requests.",
      icon: "🚑",
      path: "/blood-requests",
    },
  ];

  const handleModuleClick = (module) => {
    navigate(module.path);
  };

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>🏥</div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Patient Portal
            </p>
          </div>
        </div>

        <div style={styles.navActions}>
          <NotificationBell />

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
        <section style={styles.welcomeCard}>
          <div>
            <p style={styles.welcomeLabel}>
              Welcome back
            </p>

            <h1 style={styles.welcomeTitle}>
              Hello, {user?.name || "Patient"} 👋
            </h1>

            <p style={styles.welcomeText}>
              Manage your healthcare services,
              appointments, AI reports and
              emergency support from one secure
              dashboard.
            </p>
          </div>

          <div style={styles.userCard}>
            <div style={styles.userAvatar}>
              {(user?.name || "P")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <p style={styles.userName}>
                {user?.name || "Patient"}
              </p>

              <p style={styles.userEmail}>
                {user?.email ||
                  "Email not available"}
              </p>
            </div>
          </div>
        </section>

        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Patient Modules
              </h2>

              <p style={styles.sectionSubtitle}>
                Select a healthcare service to
                continue.
              </p>
            </div>
          </div>

          <div style={styles.grid}>
            {modules.map((module) => (
              <button
                key={module.title}
                type="button"
                onClick={() =>
                  handleModuleClick(module)
                }
                style={styles.moduleCard}
                onMouseEnter={(event) => {
                  event.currentTarget.style.transform =
                    "translateY(-3px)";

                  event.currentTarget.style.boxShadow =
                    "0 14px 30px rgba(15, 23, 42, 0.12)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.transform =
                    "translateY(0)";

                  event.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(15, 23, 42, 0.06)";
                }}
              >
                <div style={styles.iconBox}>
                  {module.icon}
                </div>

                <div style={styles.moduleContent}>
                  <div
                    style={styles.moduleTitleRow}
                  >
                    <h3 style={styles.moduleTitle}>
                      {module.title}
                    </h3>
                  </div>

                  <p
                    style={
                      styles.moduleDescription
                    }
                  >
                    {module.description}
                  </p>
                </div>

                <span style={styles.arrow}>
                  →
                </span>
              </button>
            ))}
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
    fontFamily: "Arial, sans-serif",
    color: "#0f172a",
  },

  navbar: {
    minHeight: "72px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    padding: "0 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    boxShadow:
      "0 4px 15px rgba(15, 23, 42, 0.05)",
  },

  brandSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logo: {
    width: "46px",
    height: "46px",
    borderRadius: "12px",
    backgroundColor: "#dbeafe",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  brand: {
    margin: 0,
    color: "#172554",
    fontSize: "20px",
    fontWeight: "700",
  },

  brandSubtitle: {
    margin: "3px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  navActions: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  logoutButton: {
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "35px 24px 60px",
    boxSizing: "border-box",
  },

  welcomeCard: {
    borderRadius: "20px",
    padding: "32px",
    background:
      "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #4f46e5 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "25px",
    flexWrap: "wrap",
    boxShadow:
      "0 15px 35px rgba(37, 99, 235, 0.25)",
  },

  welcomeLabel: {
    margin: "0 0 8px",
    color: "#dbeafe",
    fontSize: "14px",
    fontWeight: "600",
  },

  welcomeTitle: {
    margin: 0,
    fontSize: "34px",
    fontWeight: "800",
  },

  welcomeText: {
    margin: "12px 0 0",
    maxWidth: "570px",
    color: "#e0e7ff",
    fontSize: "15px",
    lineHeight: "1.6",
  },

  userCard: {
    minWidth: "250px",
    borderRadius: "16px",
    padding: "18px",
    backgroundColor:
      "rgba(255, 255, 255, 0.14)",
    border:
      "1px solid rgba(255, 255, 255, 0.2)",
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  userAvatar: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    color: "#2563eb",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "21px",
    fontWeight: "800",
  },

  userName: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "700",
  },

  userEmail: {
    margin: "5px 0 0",
    color: "#dbeafe",
    fontSize: "13px",
    wordBreak: "break-word",
  },

  section: {
    marginTop: "35px",
  },

  sectionHeader: {
    marginBottom: "20px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "26px",
    color: "#0f172a",
  },

  sectionSubtitle: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "14px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "18px",
  },

  moduleCard: {
    width: "100%",
    minHeight: "130px",
    textAlign: "left",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    padding: "22px",
    backgroundColor: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow:
      "0 8px 24px rgba(15, 23, 42, 0.06)",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease",
  },

  iconBox: {
    minWidth: "52px",
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "25px",
  },

  moduleContent: {
    flex: 1,
  },

  moduleTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  moduleTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "17px",
    fontWeight: "700",
  },

  moduleDescription: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.5",
  },

  arrow: {
    color: "#2563eb",
    fontSize: "22px",
    fontWeight: "700",
  },
};

export default PatientDashboard;