import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

const initialFormData = {
  age: "",
  gender: "",
  bloodGroup: "",
  phone: "",
  location: "",
  lastDonationDate: "",
  isAvailable: true,
};

const DonorProfile = () => {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState(initialFormData);

  const [profileExists, setProfileExists] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const fetchDonorProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/donors/me"
      );

      const donor = response.data?.donor;

      if (donor) {
        setProfileExists(true);

        setFormData({
          age: donor.age || "",
          gender: donor.gender || "",
          bloodGroup:
            donor.bloodGroup || "",
          phone: donor.phone || "",
          location: donor.location || "",
          lastDonationDate:
            donor.lastDonationDate
              ? new Date(
                  donor.lastDonationDate
                )
                  .toISOString()
                  .split("T")[0]
              : "",
          isAvailable:
            donor.isAvailable ?? true,
        });
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setProfileExists(false);
        setError("");
      } else {
        setError(
          error.response?.data?.message ||
            "Unable to load donor profile."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonorProfile();
  }, []);

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const validateForm = () => {
    const age = Number(formData.age);

    if (
      !formData.age ||
      age < 18 ||
      age > 65
    ) {
      return "Donor age must be between 18 and 65.";
    }

    if (!formData.gender) {
      return "Please select gender.";
    }

    if (!formData.bloodGroup) {
      return "Please select blood group.";
    }

    if (
      !/^[0-9]{10}$/.test(
        formData.phone.trim()
      )
    ) {
      return "Phone number must contain exactly 10 digits.";
    }

    if (!formData.location.trim()) {
      return "Location is required.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        age: Number(formData.age),
        gender: formData.gender,
        bloodGroup:
          formData.bloodGroup,
        phone: formData.phone.trim(),
        location:
          formData.location.trim(),
        lastDonationDate:
          formData.lastDonationDate ||
          null,
        isAvailable:
          formData.isAvailable,
      };

      const response = profileExists
        ? await api.put(
            "/donors/profile",
            payload
          )
        : await api.post(
            "/donors/profile",
            payload
          );

      setProfileExists(true);

      setSuccess(
        response.data?.message ||
          "Donor profile saved successfully."
      );

      setTimeout(() => {
        navigate(
          "/incoming-blood-requests",
          {
            replace: true,
          }
        );
      }, 1800);
    } catch (error) {
      console.error(
        "Save donor profile error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to save donor profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <h2 style={styles.loadingTitle}>
          Loading Donor Profile
        </h2>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>
            🩸
          </div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Blood Donor Portal
            </p>
          </div>
        </div>

        {profileExists && (
          <button
            type="button"
            onClick={() =>
              navigate(
                "/incoming-blood-requests"
              )
            }
            style={styles.requestsButton}
          >
            View Blood Requests →
          </button>
        )}
      </header>

      <main style={styles.container}>
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Donor Registration
            </p>

            <h1 style={styles.heroTitle}>
              {profileExists
                ? "Update Donor Profile"
                : "Complete Your Donor Profile"}
            </h1>

            <p style={styles.heroText}>
              Fill your personal and blood
              donation details. After admin
              verification, patients can find
              and contact you during emergencies.
            </p>
          </div>

          <div style={styles.heroIcon}>
            🩸
          </div>
        </section>

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={styles.successBox}>
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        {!profileExists && (
          <div style={styles.infoBox}>
            <span>ℹ️</span>

            <div>
              <strong>
                Profile completion required
              </strong>

              <p style={styles.infoText}>
                You must complete this form
                before viewing incoming blood
                requests.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={styles.formCard}
        >
          <div style={styles.formHeader}>
            <div>
              <h2 style={styles.formTitle}>
                Donor Information
              </h2>

              <p style={styles.formSubtitle}>
                Provide accurate information
                for verification.
              </p>
            </div>

            <span style={styles.formIcon}>
              🧑‍⚕️
            </span>
          </div>

          <div style={styles.formGrid}>
            <FormField
              label="Age"
              required
            >
              <input
                type="number"
                name="age"
                min="18"
                max="65"
                value={formData.age}
                onChange={handleChange}
                placeholder="Enter your age"
                style={styles.input}
              />
            </FormField>

            <FormField
              label="Gender"
              required
            >
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">
                  Select gender
                </option>

                <option value="male">
                  Male
                </option>

                <option value="female">
                  Female
                </option>

                <option value="other">
                  Other
                </option>
              </select>
            </FormField>

            <FormField
              label="Blood Group"
              required
            >
              <select
                name="bloodGroup"
                value={
                  formData.bloodGroup
                }
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">
                  Select blood group
                </option>

                {[
                  "A+",
                  "A-",
                  "B+",
                  "B-",
                  "AB+",
                  "AB-",
                  "O+",
                  "O-",
                ].map((group) => (
                  <option
                    key={group}
                    value={group}
                  >
                    {group}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Phone Number"
              required
            >
              <input
                type="tel"
                name="phone"
                maxLength="10"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter 10-digit phone number"
                style={styles.input}
              />
            </FormField>

            <FormField
              label="Location"
              required
            >
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Example: Coimbatore"
                style={styles.input}
              />
            </FormField>

            <FormField label="Last Donation Date">
              <input
                type="date"
                name="lastDonationDate"
                max={
                  new Date()
                    .toISOString()
                    .split("T")[0]
                }
                value={
                  formData.lastDonationDate
                }
                onChange={handleChange}
                style={styles.input}
              />
            </FormField>
          </div>

          <div style={styles.availabilityCard}>
            <div>
              <h3
                style={
                  styles.availabilityTitle
                }
              >
                Available for Donation
              </h3>

              <p
                style={
                  styles.availabilityText
                }
              >
                Enable this option to appear
                in patient donor searches after
                admin verification.
              </p>
            </div>

            <label style={styles.toggleLabel}>
              <input
                type="checkbox"
                name="isAvailable"
                checked={
                  formData.isAvailable
                }
                onChange={handleChange}
                style={styles.checkbox}
              />

              <span>
                {formData.isAvailable
                  ? "Available"
                  : "Unavailable"}
              </span>
            </label>
          </div>

          <div style={styles.warningBox}>
            <span>⚠️</span>

            <p style={styles.warningText}>
              Your profile will be visible to
              patients only after admin
              verification.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              ...styles.submitButton,
              opacity: saving ? 0.7 : 1,
              cursor: saving
                ? "not-allowed"
                : "pointer",
            }}
          >
            {saving
              ? "Saving Profile..."
              : profileExists
                ? "Update Donor Profile"
                : "Create Donor Profile"}
          </button>
        </form>
      </main>
    </div>
  );
};

const FormField = ({
  label,
  required = false,
  children,
}) => {
  return (
    <div style={styles.formGroup}>
      <label style={styles.label}>
        {label}
        {required && (
          <span style={styles.required}>
            *
          </span>
        )}
      </label>

      {children}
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
    backgroundColor: "#f1f5f9",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  loader: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    border: "5px solid #fee2e2",
    borderTop: "5px solid #dc2626",
    animation: "spin 0.8s linear infinite",
  },

  loadingTitle: {
    marginTop: "18px",
    color: "#172554",
  },

  navbar: {
    minHeight: "76px",
    padding: "0 32px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },

  brandSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logo: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    backgroundColor: "#fee2e2",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "25px",
  },

  brand: {
    margin: 0,
    color: "#172554",
    fontSize: "21px",
    fontWeight: "900",
  },

  brandSubtitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  requestsButton: {
    border: "none",
    borderRadius: "10px",
    padding: "11px 16px",
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
    fontWeight: "800",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "30px 24px 60px",
    boxSizing: "border-box",
  },

  heroSection: {
    padding: "30px",
    borderRadius: "22px",
    background:
      "linear-gradient(135deg, #7f1d1d, #dc2626, #e11d48)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    boxShadow:
      "0 18px 40px rgba(220,38,38,0.2)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#fecaca",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  heroTitle: {
    margin: 0,
    fontSize: "34px",
    fontWeight: "900",
  },

  heroText: {
    margin: "12px 0 0",
    maxWidth: "700px",
    color: "#ffe4e6",
    lineHeight: "1.7",
  },

  heroIcon: {
    width: "78px",
    height: "78px",
    minWidth: "78px",
    borderRadius: "22px",
    backgroundColor:
      "rgba(255,255,255,0.16)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "38px",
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

  successBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#dcfce7",
    border: "1px solid #bbf7d0",
    color: "#166534",
    display: "flex",
    gap: "10px",
  },

  infoBox: {
    marginTop: "20px",
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "#dbeafe",
    border: "1px solid #bfdbfe",
    color: "#1e40af",
    display: "flex",
    alignItems: "flex-start",
    gap: "11px",
  },

  infoText: {
    margin: "6px 0 0",
    lineHeight: "1.6",
    fontSize: "13px",
  },

  formCard: {
    marginTop: "22px",
    padding: "28px",
    borderRadius: "20px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.07)",
  },

  formHeader: {
    marginBottom: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  formTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "23px",
  },

  formSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  formIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    backgroundColor: "#fee2e2",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "24px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "20px",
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

  required: {
    marginLeft: "3px",
    color: "#dc2626",
  },

  input: {
    width: "100%",
    padding: "13px 14px",
    boxSizing: "border-box",
    borderRadius: "11px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    outline: "none",
  },

  availabilityCard: {
    marginTop: "22px",
    padding: "18px",
    borderRadius: "14px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
  },

  availabilityTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "16px",
  },

  availabilityText: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "12px",
    lineHeight: "1.6",
  },

  toggleLabel: {
    minWidth: "125px",
    padding: "11px 14px",
    borderRadius: "10px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "9px",
    fontWeight: "800",
    cursor: "pointer",
  },

  checkbox: {
    width: "17px",
    height: "17px",
  },

  warningBox: {
    marginTop: "18px",
    padding: "14px",
    borderRadius: "11px",
    backgroundColor: "#fff7ed",
    border: "1px solid #fed7aa",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  warningText: {
    margin: 0,
    color: "#9a3412",
    fontSize: "13px",
    lineHeight: "1.6",
  },

  submitButton: {
    width: "100%",
    marginTop: "22px",
    border: "none",
    borderRadius: "11px",
    padding: "14px 18px",
    background:
      "linear-gradient(135deg, #dc2626, #be123c)",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "900",
    boxShadow:
      "0 10px 24px rgba(220,38,38,0.22)",
  },
};

export default DonorProfile;