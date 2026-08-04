import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanEmail = email
      .trim()
      .toLowerCase();

    if (!cleanEmail) {
      setError(
        "Please enter your registered email address."
      );
      setSuccess("");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        "/auth/forgot-password",
        {
          email: cleanEmail,
        }
      );

      setSuccess(
        response.data?.message ||
          "Password reset link sent to your email."
      );

      setEmail("");
    } catch (error) {
      console.error(
        "Forgot password error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to send password reset link."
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
          🔐
        </div>

        <p style={styles.badge}>
          Account Recovery
        </p>

        <h1 style={styles.title}>
          Forgot Password?
        </h1>

        <p style={styles.subtitle}>
          Enter your registered email address.
          We will send you a secure password
          reset link.
        </p>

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
                Reset link sent
              </strong>

              <p style={styles.messageText}>
                {success}
              </p>

              <p style={styles.messageHint}>
                Check your inbox and spam folder.
                The link expires in 15 minutes.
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
              htmlFor="email"
              style={styles.label}
            >
              Registered Email Address
            </label>

            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>
                📧
              </span>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="Enter your email"
                autoComplete="email"
                style={styles.input}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
          >
            {loading
              ? "Sending Reset Link..."
              : "Send Reset Link"}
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
          Remembered your password?{" "}
          <Link
            to="/login"
            style={styles.loginLink}
          >
            Login now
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
    filter: "blur(2px)",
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
    filter: "blur(2px)",
  },

  card: {
    width: "100%",
    maxWidth: "470px",
    padding: "38px",
    boxSizing: "border-box",
    position: "relative",
    zIndex: 2,
    borderRadius: "24px",
    backgroundColor:
      "rgba(255,255,255,0.96)",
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
    maxWidth: "380px",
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
    padding: "13px 14px 13px 44px",
    boxSizing: "border-box",
    borderRadius: "11px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    outline: "none",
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

export default ForgotPassword;