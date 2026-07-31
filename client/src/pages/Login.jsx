import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Login should be called only once
      const data = await login(
        formData.email.trim(),
        formData.password
      );

      const role =
        data?.user?.role ||
        data?.role;

      if (role === "patient") {
        navigate("/patient-dashboard", {
          replace: true,
        });
      } else if (role === "doctor") {
        navigate("/doctor-dashboard", {
          replace: true,
        });
      } else if (role === "admin") {
        navigate("/admin-dashboard", {
          replace: true,
        });
      } else {
        navigate("/dashboard", {
          replace: true,
        });
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logoSection}>
          <div style={styles.logo}>🏥</div>

          <h1 style={styles.title}>
            AI Healthcare
          </h1>

          <p style={styles.subtitle}>
            Login to continue to your account
          </p>
        </div>

        {error && (
          <div style={styles.errorMessage}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label
              htmlFor="email"
              style={styles.label}
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label
              htmlFor="password"
              style={styles.label}
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              minLength={6}
              style={styles.input}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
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

        <p style={styles.registerText}>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            style={styles.registerLink}
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "35px",
    boxShadow: "0 15px 40px rgba(15, 23, 42, 0.12)",
    border: "1px solid #e2e8f0",
  },

  logoSection: {
    textAlign: "center",
    marginBottom: "28px",
  },

  logo: {
    width: "65px",
    height: "65px",
    margin: "0 auto 15px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    fontSize: "32px",
  },

  title: {
    margin: 0,
    color: "#0f172a",
    fontSize: "29px",
    fontWeight: "700",
  },

  subtitle: {
    marginTop: "9px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "14px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "20px",
  },

  label: {
    color: "#334155",
    fontSize: "14px",
    fontWeight: "600",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "13px 14px",
    fontSize: "15px",
    color: "#0f172a",
    outline: "none",
    backgroundColor: "#ffffff",
  },

  button: {
    width: "100%",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    padding: "13px 16px",
    fontSize: "15px",
    fontWeight: "700",
  },

  errorMessage: {
    marginBottom: "20px",
    padding: "12px 14px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontSize: "14px",
    lineHeight: "1.5",
  },

  registerText: {
    marginTop: "22px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "14px",
    textAlign: "center",
  },

  registerLink: {
    color: "#2563eb",
    fontWeight: "700",
    textDecoration: "none",
  },
};

export default Login;