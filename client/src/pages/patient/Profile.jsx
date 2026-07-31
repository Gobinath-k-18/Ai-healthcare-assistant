import { useEffect, useState } from "react";
import api from "../../services/api";

const Profile = () => {
  const [profile, setProfile] = useState({
    age: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    address: "",
    medicalHistory: "",
    allergies: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/patients/profile");
      const data = response.data.profile || response.data;

      setProfile({
        age: data.age || "",
        gender: data.gender || "",
        bloodGroup: data.bloodGroup || "",
        phone: data.phone || "",
        address: data.address || "",
        medicalHistory: data.medicalHistory || "",
        allergies: data.allergies || "",
      });
    } catch (error) {
      console.error(
        "Profile load error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load profile details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previousProfile) => ({
      ...previousProfile,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      const payload = {
        age: Number(profile.age),
        gender: profile.gender,
        bloodGroup: profile.bloodGroup,
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        medicalHistory: profile.medicalHistory.trim(),
        allergies: profile.allergies.trim(),
      };

      const response = await api.put("/patients/profile", payload);
      const updatedProfile =
        response.data.profile || response.data;

      setProfile({
        age: updatedProfile.age || "",
        gender: updatedProfile.gender || "",
        bloodGroup: updatedProfile.bloodGroup || "",
        phone: updatedProfile.phone || "",
        address: updatedProfile.address || "",
        medicalHistory: updatedProfile.medicalHistory || "",
        allergies: updatedProfile.allergies || "",
      });

      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error(
        "Profile update error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <p style={styles.loadingText}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Patient Profile</h1>

        <p style={styles.subheading}>
          Update your personal and medical information
        </p>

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

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label htmlFor="age" style={styles.label}>
              Age
            </label>

            <input
              id="age"
              type="number"
              name="age"
              min="1"
              max="120"
              placeholder="Enter your age"
              value={profile.age}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="gender" style={styles.label}>
              Gender
            </label>

            <select
              id="gender"
              name="gender"
              value={profile.gender}
              onChange={handleChange}
              style={styles.input}
              required
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="bloodGroup" style={styles.label}>
              Blood Group
            </label>

            <select
              id="bloodGroup"
              name="bloodGroup"
              value={profile.bloodGroup}
              onChange={handleChange}
              style={styles.input}
              required
            >
              <option value="">Select blood group</option>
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
            <label htmlFor="phone" style={styles.label}>
              Phone Number
            </label>

            <input
              id="phone"
              type="tel"
              name="phone"
              placeholder="Enter phone number"
              value={profile.phone}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="address" style={styles.label}>
              Address
            </label>

            <textarea
              id="address"
              name="address"
              placeholder="Enter your address"
              value={profile.address}
              onChange={handleChange}
              style={styles.textarea}
              rows="4"
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="medicalHistory" style={styles.label}>
              Medical History
            </label>

            <textarea
              id="medicalHistory"
              name="medicalHistory"
              placeholder="Enter medical history or type None"
              value={profile.medicalHistory}
              onChange={handleChange}
              style={styles.textarea}
              rows="4"
            />
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="allergies" style={styles.label}>
              Allergies
            </label>

            <textarea
              id="allergies"
              name="allergies"
              placeholder="Enter allergies or type None"
              value={profile.allergies}
              onChange={handleChange}
              style={styles.textarea}
              rows="4"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              ...styles.button,
              opacity: saving ? 0.7 : 1,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Updating..." : "Update Profile"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#111318",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "40px 20px",
  },

  card: {
    width: "100%",
    maxWidth: "720px",
    backgroundColor: "#1b1e24",
    borderRadius: "14px",
    padding: "32px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
  },

  heading: {
    margin: "0 0 8px",
    color: "#ffffff",
    textAlign: "center",
  },

  subheading: {
    color: "#aeb6c2",
    textAlign: "center",
    marginBottom: "24px",
  },

  loadingText: {
    color: "#ffffff",
    textAlign: "center",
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
    color: "#ffffff",
    fontWeight: "600",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "7px",
    border: "1px solid #4a5260",
    backgroundColor: "#111318",
    color: "#ffffff",
    fontSize: "15px",
    boxSizing: "border-box",
  },

  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "7px",
    border: "1px solid #4a5260",
    backgroundColor: "#111318",
    color: "#ffffff",
    fontSize: "15px",
    resize: "vertical",
    boxSizing: "border-box",
  },

  button: {
    padding: "13px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
  },

  successMessage: {
    backgroundColor: "#143c2c",
    color: "#7ee2a8",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "18px",
    textAlign: "center",
  },

  errorMessage: {
    backgroundColor: "#4a1f24",
    color: "#ff9da5",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "18px",
    textAlign: "center",
  },
};

export default Profile;