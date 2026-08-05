
import api from "../services/api";
import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] =
    useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanEmail = formData.email
      .trim()
      .toLowerCase();

    if (!cleanEmail || !formData.password) {
      setError(
        "Email and password are required."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await login(
        cleanEmail,
        formData.password
      );

      const role = data?.user?.role;

      if (role === "admin") {
        navigate("/admin-dashboard", {
          replace: true,
        });
        return;
      }

      if (role === "patient") {
        navigate("/patient-dashboard", {
          replace: true,
        });
        return;
      }

      if (role === "doctor") {
        navigate("/doctor-dashboard", {
          replace: true,
        });
        return;
      }

    if (role === "donor") {
  try {
    const donorProfileResponse = await api.get(
      "/donors/me",
      {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      }
    );

    if (donorProfileResponse.data?.donor) {
      navigate("/incoming-blood-requests", {
        replace: true,
      });
    } else {
      navigate("/donor-profile", {
        replace: true,
      });
    }
  } catch (profileError) {
    if (profileError.response?.status === 404) {
      navigate("/donor-profile", {
        replace: true,
      });
    } else {
      console.error(
        "Donor profile check error:",
        profileError.response?.data ||
          profileError.message
      );

      setError(
        profileError.response?.data?.message ||
          "Unable to check donor profile."
      );
    }
  }

  return;
}

      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Login error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.backgroundCircleOne} />
      <div style={styles.backgroundCircleTwo} />

      <div style={styles.card}>
        <div style={styles.logo}>
          🏥
        </div>

        <p style={styles.badge}>
          AI Healthcare
        </p>

        <h1 style={styles.title}>
          Welcome Back
        </h1>

        <p style={styles.subtitle}>
          Login to access your healthcare
          dashboard
        </p>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={styles.form}
        >
          <div style={styles.formGroup}>
            <label
              htmlFor="email"
              style={styles.label}
            >
              Email Address
            </label>

            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>
                📧
              </span>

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
            <div style={styles.passwordLabelRow}>
              <label
                htmlFor="password"
                style={styles.label}
              >
                Password
              </label>

              <Link
                to="/forgot-password"
                style={styles.forgotPasswordLink}
              >
                Forgot Password?
              </Link>
            </div>

            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>
                🔐
              </span>

              <input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{
                  ...styles.input,
                  paddingRight: "72px",
                }}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    (previousValue) =>
                      !previousValue
                  )
                }
                style={styles.passwordToggle}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.loginButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>
            OR
          </span>
          <span style={styles.dividerLine} />
        </div>

        <p style={styles.registerText}>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            style={styles.registerLink}
          >
            Register
          </Link>
        </p>

        <p style={styles.securityText}>
          🔒 Your login is protected using
          secure JWT authentication.
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    width: "100%",
    minHeight: "100vh",
    padding: "30px 20px",
    boxSizing: "border-box",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(135deg, #eff6ff 0%, #eef2ff 55%, #f5f3ff 100%)",
    fontFamily:
      "Arial, Helvetica, sans-serif",
  },

  backgroundCircleOne: {
    position: "absolute",
    top: "-130px",
    left: "-100px",
    width: "330px",
    height: "330px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(37, 99, 235, 0.12)",
  },

  backgroundCircleTwo: {
    position: "absolute",
    bottom: "-150px",
    right: "-110px",
    width: "370px",
    height: "370px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(124, 58, 237, 0.12)",
  },

  card: {
    width: "100%",
    maxWidth: "440px",
    padding: "38px",
    boxSizing: "border-box",
    position: "relative",
    zIndex: 2,
    borderRadius: "22px",
    backgroundColor:
      "rgba(255,255,255,0.97)",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 24px 60px rgba(15,23,42,0.14)",
  },

  logo: {
    width: "62px",
    height: "62px",
    margin: "0 auto 15px",
    borderRadius: "18px",
    background:
      "linear-gradient(135deg, #dbeafe, #ede9fe)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "30px",
  },

  badge: {
    width: "fit-content",
    margin: "0 auto 10px",
    padding: "6px 12px",
    borderRadius: "999px",
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    textTransform: "uppercase",
  },

  title: {
    margin: 0,
    textAlign: "center",
    color: "#172554",
    fontSize: "30px",
    fontWeight: "900",
  },

  subtitle: {
    margin: "10px 0 25px",
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  errorBox: {
    marginBottom: "18px",
    padding: "13px 14px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    fontSize: "13px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  passwordLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
  },

  label: {
    color: "#334155",
    fontSize: "13px",
    fontWeight: "800",
  },

  forgotPasswordLink: {
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "800",
    textDecoration: "none",
  },

  inputWrapper: {
    position: "relative",
  },

  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "16px",
  },

  input: {
    width: "100%",
    padding: "13px 14px 13px 44px",
    boxSizing: "border-box",
    borderRadius: "11px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    outline: "none",
  },

  passwordToggle: {
    position: "absolute",
    right: "11px",
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "800",
    cursor: "pointer",
  },

  loginButton: {
    width: "100%",
    border: "none",
    borderRadius: "11px",
    padding: "14px 18px",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "800",
    boxShadow:
      "0 10px 24px rgba(37,99,235,0.24)",
  },

  divider: {
    margin: "24px 0 18px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  dividerLine: {
    flex: 1,
    height: "1px",
    backgroundColor: "#e2e8f0",
  },

  dividerText: {
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "800",
  },

  registerText: {
    margin: 0,
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
  },

  registerLink: {
    color: "#2563eb",
    fontWeight: "800",
    textDecoration: "none",
  },

  securityText: {
    margin: "18px 0 0",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "11px",
  },
};

export default Login;