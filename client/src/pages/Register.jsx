import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "patient",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }

    if (!formData.email.trim()) {
      return "Please enter your email address.";
    }

    if (formData.password.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    if (formData.password !== formData.confirmPassword) {
      return "Password and confirm password do not match.";
    }

    if (!formData.role) {
      return "Please select an account role.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const response = await register(
        formData.name.trim(),
        formData.email.trim().toLowerCase(),
        formData.password,
        formData.role
      );

      setSuccess(
        response?.message ||
          "Account created successfully. Redirecting to login..."
      );

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "patient",
      });

      setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1500);
    } catch (error) {
      console.error(
        "Registration error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.leftSection}>
        <div style={styles.leftOverlay}>
          <div style={styles.brand}>
            <div style={styles.brandLogo}>🏥</div>

            <div>
              <h2 style={styles.brandName}>
                AI Healthcare
              </h2>

              <p style={styles.brandText}>
                Smart Healthcare Assistant
              </p>
            </div>
          </div>

          <div style={styles.leftContent}>
            <p style={styles.leftLabel}>
              Intelligent Healthcare Platform
            </p>

            <h1 style={styles.leftTitle}>
              Create your healthcare account
            </h1>

            <p style={styles.leftDescription}>
              Access AI symptom guidance, verified doctors,
              appointment booking, emergency blood donors and secure
              healthcare services from one platform.
            </p>

            <div style={styles.featureList}>
              <Feature
                icon="🤖"
                title="AI Symptom Guidance"
                description="Receive preliminary healthcare recommendations."
              />

              <Feature
                icon="🩺"
                title="Doctor Appointments"
                description="Find verified doctors and book appointments."
              />

              <Feature
                icon="🩸"
                title="Emergency Blood Support"
                description="Search blood donors and send secure requests."
              />
            </div>
          </div>

          <p style={styles.copyright}>
            © 2026 AI Healthcare Assistant
          </p>
        </div>
      </section>

      <section style={styles.rightSection}>
        <div style={styles.registerCard}>
          <div style={styles.mobileBrand}>
            <div style={styles.mobileLogo}>🏥</div>

            <div>
              <h2 style={styles.mobileBrandName}>
                AI Healthcare
              </h2>

              <p style={styles.mobileBrandText}>
                Smart Healthcare Assistant
              </p>
            </div>
          </div>

          <div style={styles.cardHeader}>
            <p style={styles.cardLabel}>
              Create New Account
            </p>

            <h1 style={styles.cardTitle}>Register</h1>

            <p style={styles.cardSubtitle}>
              Enter your details to start using the healthcare
              platform.
            </p>
          </div>

          {error && (
            <div style={styles.errorBox}>
              <span style={styles.messageIcon}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={styles.successBox}>
              <span style={styles.messageIcon}>✅</span>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label htmlFor="name" style={styles.label}>
                Full Name
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>👤</span>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="email" style={styles.label}>
                Email Address
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>✉️</span>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="password" style={styles.label}>
                Password
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>🔒</span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                  style={styles.passwordInput}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previousValue) => !previousValue)
                  }
                  style={styles.passwordButton}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="confirmPassword"
                style={styles.label}
              >
                Confirm Password
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>🔐</span>

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter password again"
                  autoComplete="new-password"
                  style={styles.passwordInput}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previousValue) => !previousValue
                    )
                  }
                  style={styles.passwordButton}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="role" style={styles.label}>
                Account Role
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>👥</span>

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  style={styles.select}
                  required
                >
                  <option value="patient">
                    Patient
                  </option>

                  <option value="doctor">
                    Doctor
                  </option>

                  <option value="donor">
                    Blood Donor
                  </option>
                </select>
              </div>

              <p style={styles.roleHint}>
                Admin accounts must be created securely by the system
                administrator.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.registerButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
              }}
            >
              {loading ? (
                <>
                  <span style={styles.buttonSpinner} />
                  Creating Account...
                </>
              ) : (
                <>
                  <span>🚀</span>
                  Create Account
                </>
              )}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>
              Already registered?
            </span>
            <span style={styles.dividerLine} />
          </div>

          <p style={styles.loginText}>
            Already have an account?{" "}
            <Link to="/login" style={styles.loginLink}>
              Login here
            </Link>
          </p>

          <p style={styles.disclaimer}>
            By registering, you agree to use this platform only for
            preliminary healthcare assistance. Medical emergencies
            require immediate professional help.
          </p>
        </div>
      </section>
    </main>
  );
};

const Feature = ({ icon, title, description }) => {
  return (
    <div style={styles.feature}>
      <div style={styles.featureIcon}>{icon}</div>

      <div>
        <h3 style={styles.featureTitle}>{title}</h3>
        <p style={styles.featureDescription}>
          {description}
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    width: "100%",
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns:
      "minmax(420px, 1fr) minmax(500px, 1fr)",
    backgroundColor: "#f8fafc",
    fontFamily: "Arial, Helvetica, sans-serif",
  },

  leftSection: {
    minHeight: "100vh",
    color: "#ffffff",
    background:
      "linear-gradient(145deg, #172554 0%, #1d4ed8 48%, #4f46e5 100%)",
  },

  leftOverlay: {
    minHeight: "100vh",
    padding: "42px 8%",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    background:
      "radial-gradient(circle at top right, rgba(255,255,255,0.18), transparent 35%)",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },

  brandLogo: {
    width: "52px",
    height: "52px",
    borderRadius: "15px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    border: "1px solid rgba(255,255,255,0.25)",
    fontSize: "26px",
  },

  brandName: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
  },

  brandText: {
    margin: "4px 0 0",
    color: "#bfdbfe",
    fontSize: "12px",
  },

  leftContent: {
    width: "100%",
    maxWidth: "650px",
    margin: "auto 0",
    padding: "60px 0",
  },

  leftLabel: {
    margin: "0 0 14px",
    color: "#bfdbfe",
    fontSize: "13px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "1.4px",
  },

  leftTitle: {
    margin: 0,
    fontSize: "clamp(40px, 5vw, 64px)",
    lineHeight: "1.08",
    fontWeight: "900",
  },

  leftDescription: {
    margin: "22px 0 0",
    maxWidth: "600px",
    color: "#dbeafe",
    fontSize: "17px",
    lineHeight: "1.8",
  },

  featureList: {
    display: "grid",
    gap: "16px",
    marginTop: "34px",
  },

  feature: {
    padding: "17px",
    borderRadius: "15px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    backgroundColor: "rgba(255,255,255,0.1)",
    border: "1px solid rgba(255,255,255,0.15)",
  },

  featureIcon: {
    width: "47px",
    height: "47px",
    minWidth: "47px",
    borderRadius: "13px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    fontSize: "23px",
  },

  featureTitle: {
    margin: 0,
    fontSize: "15px",
  },

  featureDescription: {
    margin: "5px 0 0",
    color: "#dbeafe",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  copyright: {
    margin: 0,
    color: "#bfdbfe",
    fontSize: "12px",
  },

  rightSection: {
    minHeight: "100vh",
    padding: "45px 30px",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(circle at top right, rgba(99,102,241,0.12), transparent 30%), #f8fafc",
  },

  registerCard: {
    width: "100%",
    maxWidth: "520px",
    padding: "38px",
    boxSizing: "border-box",
    borderRadius: "24px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 25px 65px rgba(15, 23, 42, 0.13)",
  },

  mobileBrand: {
    display: "none",
  },

  mobileLogo: {
    width: "48px",
    height: "48px",
    borderRadius: "13px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    fontSize: "23px",
  },

  mobileBrandName: {
    margin: 0,
    color: "#172554",
    fontSize: "18px",
  },

  mobileBrandText: {
    margin: "3px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  cardHeader: {
    marginBottom: "24px",
  },

  cardLabel: {
    margin: "0 0 8px",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  cardTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "34px",
    fontWeight: "900",
  },

  cardSubtitle: {
    margin: "9px 0 0",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  errorBox: {
    marginBottom: "18px",
    padding: "13px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderRadius: "11px",
    color: "#991b1b",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    fontSize: "13px",
    fontWeight: "600",
  },

  successBox: {
    marginBottom: "18px",
    padding: "13px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderRadius: "11px",
    color: "#166534",
    backgroundColor: "#dcfce7",
    border: "1px solid #bbf7d0",
    fontSize: "13px",
    fontWeight: "600",
  },

  messageIcon: {
    fontSize: "18px",
  },

  form: {
    display: "grid",
    gap: "16px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#334155",
    fontSize: "13px",
    fontWeight: "800",
  },

  inputWrapper: {
    width: "100%",
    minHeight: "50px",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    border: "1px solid #cbd5e1",
    borderRadius: "11px",
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },

  inputIcon: {
    width: "47px",
    flexShrink: 0,
    textAlign: "center",
    fontSize: "18px",
  },

  input: {
    width: "100%",
    height: "48px",
    padding: "0 14px 0 0",
    border: "none",
    outline: "none",
    color: "#0f172a",
    backgroundColor: "transparent",
    fontSize: "14px",
  },

  passwordInput: {
    width: "100%",
    height: "48px",
    padding: "0 8px 0 0",
    border: "none",
    outline: "none",
    color: "#0f172a",
    backgroundColor: "transparent",
    fontSize: "14px",
  },

  passwordButton: {
    height: "48px",
    padding: "0 13px",
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "800",
    cursor: "pointer",
  },

  select: {
    width: "100%",
    height: "48px",
    padding: "0 14px 0 0",
    border: "none",
    outline: "none",
    color: "#0f172a",
    backgroundColor: "transparent",
    fontSize: "14px",
    cursor: "pointer",
  },

  roleHint: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "11px",
    lineHeight: "1.5",
  },

  registerButton: {
    width: "100%",
    minHeight: "50px",
    marginTop: "5px",
    padding: "13px",
    border: "none",
    borderRadius: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    color: "#ffffff",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    boxShadow:
      "0 12px 24px rgba(37, 99, 235, 0.25)",
    fontSize: "14px",
    fontWeight: "800",
  },

  buttonSpinner: {
    width: "17px",
    height: "17px",
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.4)",
    borderTopColor: "#ffffff",
    animation: "spin 0.8s linear infinite",
  },

  divider: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    margin: "24px 0 16px",
  },

  dividerLine: {
    flex: 1,
    height: "1px",
    backgroundColor: "#e2e8f0",
  },

  dividerText: {
    color: "#94a3b8",
    fontSize: "11px",
  },

  loginText: {
    margin: 0,
    textAlign: "center",
    color: "#64748b",
    fontSize: "13px",
  },

  loginLink: {
    color: "#2563eb",
    fontWeight: "800",
    textDecoration: "none",
  },

  disclaimer: {
    margin: "20px 0 0",
    paddingTop: "18px",
    borderTop: "1px solid #f1f5f9",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "10px",
    lineHeight: "1.6",
  },
};

export default Register;