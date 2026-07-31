import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const RegisterDonor = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    location: "",
    lastDonationDate: "",
    isAvailable: true,
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDonorProfile = async () => {
      try {
        const response = await api.get("/donors/profile");

        const donor = response.data?.donor;

        if (donor) {
          setFormData({
            age: donor.age || "",
            gender: donor.gender || "",
            bloodGroup: donor.bloodGroup || "",
            phone: donor.phone || "",
            location: donor.location || "",
            lastDonationDate: donor.lastDonationDate
              ? donor.lastDonationDate.split("T")[0]
              : "",
            isAvailable:
              typeof donor.isAvailable === "boolean"
                ? donor.isAvailable
                : true,
          });
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error(
            "Fetch donor profile error:",
            error.response?.data || error.message
          );

          setError(
            error.response?.data?.message ||
              "Unable to load donor profile."
          );
        }
      } finally {
        setProfileLoading(false);
      }
    };

    fetchDonorProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        age: Number(formData.age),
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        lastDonationDate:
          formData.lastDonationDate || null,
        isAvailable: formData.isAvailable,
      };

      const response = await api.put(
        "/donors/profile",
        payload
      );

      setMessage(
        response.data?.message ||
          "Donor profile saved successfully."
      );
    } catch (error) {
      console.error(
        "Save donor profile error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to save donor profile."
      );
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div style={styles.loadingPage}>
        <p>Loading donor profile...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <p style={styles.headerLabel}>
              Blood Donor Registration
            </p>

            <h1 style={styles.title}>
              Register as a Blood Donor
            </h1>

            <p style={styles.subtitle}>
              Provide your donor details and help save lives.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/blood-donors")}
            style={styles.backButton}
          >
            Back to Donors
          </button>
        </div>

        <div style={styles.card}>
          {message && (
            <div style={styles.successMessage}>
              {message}
            </div>
          )}

          {error && (
            <div style={styles.errorMessage}>
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={styles.form}
          >
            <div style={styles.formGroup}>
              <label htmlFor="age" style={styles.label}>
                Age
              </label>

              <input
                id="age"
                type="number"
                name="age"
                min="18"
                max="65"
                value={formData.age}
                onChange={handleChange}
                placeholder="Enter age"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="gender"
                style={styles.label}
              >
                Gender
              </label>

              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                style={styles.input}
                required
              >
                <option value="">
                  Select gender
                </option>
                <option value="male">Male</option>
                <option value="female">
                  Female
                </option>
                <option value="other">Other</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="bloodGroup"
                style={styles.label}
              >
                Blood Group
              </label>

              <select
                id="bloodGroup"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                style={styles.input}
                required
              >
                <option value="">
                  Select blood group
                </option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="phone"
                style={styles.label}
              >
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="location"
                style={styles.label}
              >
                Location
              </label>

              <input
                id="location"
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Example: Coimbatore"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label
                htmlFor="lastDonationDate"
                style={styles.label}
              >
                Last Donation Date
              </label>

              <input
                id="lastDonationDate"
                type="date"
                name="lastDonationDate"
                value={formData.lastDonationDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.checkboxGroup}>
              <input
                id="isAvailable"
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
              />

              <label
                htmlFor="isAvailable"
                style={styles.checkboxLabel}
              >
                I am currently available to donate blood
              </label>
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
                ? "Saving..."
                : "Save Donor Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    padding: "40px 20px",
    fontFamily: "Arial, sans-serif",
  },

  container: {
    width: "100%",
    maxWidth: "900px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },

  headerLabel: {
    margin: "0 0 8px",
    color: "#dc2626",
    fontSize: "13px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  title: {
    margin: 0,
    color: "#0f172a",
    fontSize: "32px",
  },

  subtitle: {
    margin: "10px 0 0",
    color: "#64748b",
  },

  backButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#334155",
    padding: "11px 17px",
    fontWeight: "700",
    cursor: "pointer",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "28px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },

  form: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#334155",
    fontSize: "14px",
    fontWeight: "700",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px 14px",
    fontSize: "14px",
    outline: "none",
  },

  checkboxGroup: {
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 0",
  },

  checkboxLabel: {
    color: "#334155",
    fontSize: "14px",
    fontWeight: "600",
  },

  submitButton: {
    gridColumn: "1 / -1",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "13px 20px",
    fontSize: "15px",
    fontWeight: "700",
  },

  successMessage: {
    marginBottom: "20px",
    padding: "14px 16px",
    borderRadius: "10px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontWeight: "600",
  },

  errorMessage: {
    marginBottom: "20px",
    padding: "14px 16px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: "600",
  },

  loadingPage: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
};

export default RegisterDonor;