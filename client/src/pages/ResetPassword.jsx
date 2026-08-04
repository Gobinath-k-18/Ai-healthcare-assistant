import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../services/api";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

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
    if (!formData.password) {
      return "New password is required.";
    }

    if (formData.password.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    if (!formData.confirmPassword) {
      return "Confirm password is required.";
    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/auth/reset-password/${token}`,
        {
          password: formData.password,
          confirmPassword:
            formData.confirmPassword,
        }
      );

      setSuccess(
        response.data?.message ||
          "Password reset successfully."
      );

      setFormData({
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 2500);
    } catch (error) {
      console.error(
        "Reset password error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.backgroundCircleOne} />
      <div style={styles.backgroundCircleTwo} />

      <section style={styles.card}>
        <div style={styles.iconBox}>
          🔒
        </div>

        <p style={styles.badge}>
          Secure Password Reset
        </p>

        <h1 style={styles.title}>
          Create New Password
        </h1>

        <p style={styles.subtitle}>
          Enter a new password for your AI
          Healthcare account.
        </p>

        {!token && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>
              Password reset token is missing.
            </span>
          </div>
        )}

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={styles.successBox}>
            <span>✅</span>

            <div>
              <strong>
                Password changed successfully
              </strong>

              <p style={styles.messageText}>
                {success}
              </p>

              <p style={styles.messageHint}>
                Redirecting you to the login
                page...
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={styles.form}
        >
          <div style={styles.formGroup}>
            <label
              htmlFor="password"
              style={styles.label}
            >
              New Password
            </label>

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
                placeholder="Enter new password"
                autoComplete="new-password"
                style={styles.input}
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

          <div style={styles.formGroup}>
            <label
              htmlFor="confirmPassword"
              style={styles.label}
            >
              Confirm Password
            </label>

            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>
                🔐
              </span>

              <input
                id="confirmPassword"
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                value={
                  formData.confirmPassword
                }
                onChange={handleChange}
                placeholder="Confirm new password"
                autoComplete="new-password"
                style={styles.input}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    (previousValue) =>
                      !previousValue
                  )
                }
                style={styles.passwordToggle}
              >
                {showConfirmPassword
                  ? "Hide"
                  : "Show"}
              </button>
            </div>
          </div>

          <div style={styles.passwordRules}>
            <p style={styles.rulesTitle}>
              Password Requirements
            </p>

            <div style={styles.ruleItem}>
              <span
                style={{
                  color:
                    formData.password.length >= 6
                      ? "#15803d"
                      : "#94a3b8",
                }}
              >
                {formData.password.length >= 6
                  ? "✓"
                  : "○"}
              </span>

              <span>
                At least 6 characters
              </span>
            </div>

            <div style={styles.ruleItem}>
              <span
                style={{
                  color:
                    formData.password &&
                    formData.password ===
                      formData.confirmPassword
                      ? "#15803d"
                      : "#94a3b8",
                }}
              >
                {formData.password &&
                formData.password ===
                  formData.confirmPassword
                  ? "✓"
                  : "○"}
              </span>

              <span>
                Both passwords must match
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            style={{
              ...styles.submitButton,
              opacity:
                loading || !token
                  ? 0.7
                  : 1,
              cursor:
                loading || !token
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {loading
              ? "Updating Password..."
              : "Reset Password"}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>
            OR
          </span>
          <span style={styles.dividerLine} />
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/login")
          }
          style={styles.backButton}
        >
          ← Back to Login
        </button>

        <p style={styles.supportText}>
          Need another reset link?{" "}
          <Link
            to="/forgot-password"
            style={styles.loginLink}
          >
            Request again
          </Link>
        </p>
      </section>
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
      "linear-gradient(135deg, #eff6ff 0%, #eef2ff 50%, #f5f3ff 100%)",
    fontFamily:
      "Arial, Helvetica, sans-serif",
  },

  backgroundCircleOne: {
    position: "absolute",
    top: "-120px",
    left: "-100px",
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(37, 99, 235, 0.12)",
  },

  backgroundCircleTwo: {
    position: "absolute",
    bottom: "-140px",
    right: "-100px",
    width: "360px",
    height: "360px",
    borderRadius: "50%",
    backgroundColor:
      "rgba(124, 58, 237, 0.12)",
  },

  card: {
    width: "100%",
    maxWidth: "500px",
    padding: "38px",
    boxSizing: "border-box",
    position: "relative",
    zIndex: 2,
    borderRadius: "24px",
    backgroundColor:
      "rgba(255,255,255,0.97)",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 25px 60px rgba(15,23,42,0.14)",
  },

  iconBox: {
    width: "64px",
    height: "64px",
    margin: "0 auto 16px",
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
    padding: "6px 11px",
    borderRadius: "999px",
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "0.7px",
  },

  title: {
    margin: 0,
    textAlign: "center",
    color: "#172554",
    fontSize: "31px",
    fontWeight: "900",
  },

  subtitle: {
    margin: "11px auto 25px",
    maxWidth: "390px",
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: "1.7",
  },

  errorBox: {
    marginBottom: "18px",
    padding: "13px 14px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    alignItems: "center",
    gap: "9px",
    fontSize: "13px",
    fontWeight: "700",
  },

  successBox: {
    marginBottom: "18px",
    padding: "15px",
    borderRadius: "12px",
    backgroundColor: "#dcfce7",
    border: "1px solid #bbf7d0",
    color: "#166534",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    fontSize: "13px",
  },

  messageText: {
    margin: "5px 0 0",
    lineHeight: "1.5",
  },

  messageHint: {
    margin: "6px 0 0",
    color: "#15803d",
    fontSize: "11px",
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

  label: {
    color: "#334155",
    fontSize: "13px",
    fontWeight: "800",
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
    padding:
      "13px 75px 13px 44px",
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
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "800",
    cursor: "pointer",
  },

  passwordRules: {
    padding: "14px",
    borderRadius: "11px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  rulesTitle: {
    margin: "0 0 10px",
    color: "#334155",
    fontSize: "12px",
    fontWeight: "800",
  },

  ruleItem: {
    marginTop: "7px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#64748b",
    fontSize: "12px",
  },

  submitButton: {
    width: "100%",
    border: "none",
    borderRadius: "11px",
    padding: "14px 18px",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "14px",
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

  backButton: {
    width: "100%",
    border: "1px solid #cbd5e1",
    borderRadius: "11px",
    padding: "12px 18px",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontWeight: "800",
    cursor: "pointer",
  },

  supportText: {
    margin: "20px 0 0",
    textAlign: "center",
    color: "#64748b",
    fontSize: "13px",
  },

  loginLink: {
    color: "#2563eb",
    fontWeight: "800",
    textDecoration: "none",
  },
};

export default ResetPassword;