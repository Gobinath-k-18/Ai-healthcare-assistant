import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const DoctorProfile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    qualification: "",
    experience: "",
    hospital: "",
    location: "",
    availableDays: [],
    availableTime: "",
    consultationFee: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  const fetchDoctorProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors/me/profile");

      const doctor = response.data?.doctor;

      if (!doctor) {
        throw new Error("Doctor profile data not received");
      }

      setProfile(doctor);

      setFormData({
        name: doctor.name || "",
        specialization: doctor.specialization || "",
        qualification: doctor.qualification || "",
        experience: doctor.experience ?? "",
        hospital: doctor.hospital || "",
        location: doctor.location || "",
        availableDays: doctor.availableDays || [],
        availableTime: doctor.availableTime || "",
        consultationFee: doctor.consultationFee ?? "",
      });
    } catch (error) {
      console.error(
        "Doctor profile fetch error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load doctor profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleDayToggle = (day) => {
    setFormData((previousData) => {
      const isSelected =
        previousData.availableDays.includes(day);

      return {
        ...previousData,
        availableDays: isSelected
          ? previousData.availableDays.filter(
              (selectedDay) => selectedDay !== day
            )
          : [...previousData.availableDays, day],
      };
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Doctor name is required.";
    }

    if (!formData.specialization.trim()) {
      return "Specialization is required.";
    }

    if (!formData.qualification.trim()) {
      return "Qualification is required.";
    }

    if (
      formData.experience === "" ||
      Number(formData.experience) < 0
    ) {
      return "Enter a valid experience value.";
    }

    if (!formData.hospital.trim()) {
      return "Hospital name is required.";
    }

    if (!formData.location.trim()) {
      return "Location is required.";
    }

    if (!formData.availableTime.trim()) {
      return "Available time is required.";
    }

    if (
      formData.consultationFee === "" ||
      Number(formData.consultationFee) < 0
    ) {
      return "Enter a valid consultation fee.";
    }

    if (formData.availableDays.length === 0) {
      return "Select at least one available day.";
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
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        specialization: formData.specialization.trim(),
        qualification: formData.qualification.trim(),
        experience: Number(formData.experience),
        hospital: formData.hospital.trim(),
        location: formData.location.trim(),
        availableDays: formData.availableDays,
        availableTime: formData.availableTime.trim(),
        consultationFee: Number(
          formData.consultationFee
        ),
      };

      const response = await api.put(
        "/doctors/me/profile",
        payload
      );

      const updatedDoctor = response.data?.doctor;

      setProfile(updatedDoctor);

      setFormData({
        name: updatedDoctor.name || "",
        specialization:
          updatedDoctor.specialization || "",
        qualification:
          updatedDoctor.qualification || "",
        experience: updatedDoctor.experience ?? "",
        hospital: updatedDoctor.hospital || "",
        location: updatedDoctor.location || "",
        availableDays:
          updatedDoctor.availableDays || [],
        availableTime:
          updatedDoctor.availableTime || "",
        consultationFee:
          updatedDoctor.consultationFee ?? "",
      });

      setEditing(false);

      setSuccess(
        response.data?.message ||
          "Doctor profile updated successfully."
      );
    } catch (error) {
      console.error(
        "Doctor profile update error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update doctor profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (!profile) {
      return;
    }

    setFormData({
      name: profile.name || "",
      specialization: profile.specialization || "",
      qualification: profile.qualification || "",
      experience: profile.experience ?? "",
      hospital: profile.hospital || "",
      location: profile.location || "",
      availableDays: profile.availableDays || [],
      availableTime: profile.availableTime || "",
      consultationFee: profile.consultationFee ?? "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <h2 style={styles.loadingTitle}>
          Loading Doctor Profile
        </h2>

        <p style={styles.loadingText}>
          Fetching professional details...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>👨‍⚕️</div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Doctor Profile
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/doctor-dashboard")
          }
          style={styles.backButton}
        >
          ← Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.hero}>
          <div style={styles.heroContent}>
            <p style={styles.heroLabel}>
              Professional Profile
            </p>

            <h1 style={styles.heroTitle}>
              Manage Doctor Profile
            </h1>

            <p style={styles.heroText}>
              Update your professional information,
              hospital details, availability and consultation
              fee.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
            disabled={editing}
            style={{
              ...styles.editButton,
              opacity: editing ? 0.6 : 1,
              cursor: editing
                ? "not-allowed"
                : "pointer",
            }}
          >
            ✏️ Edit Profile
          </button>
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

        {profile && (
          <section style={styles.profileSummary}>
            <div style={styles.profileIdentity}>
              <div style={styles.profileAvatar}>
                {(profile.name || "D")
                  .replace("Dr.", "")
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h2 style={styles.profileName}>
                  {profile.name}
                </h2>

                <p style={styles.profileSpecialization}>
                  {profile.specialization}
                </p>

                <p style={styles.profileEmail}>
                  {profile.user?.email ||
                    "Email unavailable"}
                </p>
              </div>
            </div>

            <span
              style={{
                ...styles.verificationBadge,
                backgroundColor: profile.isVerified
                  ? "#dcfce7"
                  : "#fef3c7",
                color: profile.isVerified
                  ? "#15803d"
                  : "#b45309",
              }}
            >
              {profile.isVerified
                ? "✓ Verified Doctor"
                : "Verification Pending"}
            </span>
          </section>
        )}

        <section style={styles.statsGrid}>
          <SummaryCard
            icon="🎓"
            title="Qualification"
            value={
              profile?.qualification ||
              "Not available"
            }
          />

          <SummaryCard
            icon="🏥"
            title="Hospital"
            value={
              profile?.hospital || "Not available"
            }
          />

          <SummaryCard
            icon="📍"
            title="Location"
            value={
              profile?.location || "Not available"
            }
          />

          <SummaryCard
            icon="💰"
            title="Consultation Fee"
            value={`₹${
              profile?.consultationFee || 0
            }`}
          />
        </section>

        <form
          onSubmit={handleSubmit}
          style={styles.formCard}
        >
          <div style={styles.formHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Professional Information
              </h2>

              <p style={styles.sectionSubtitle}>
                {editing
                  ? "Update the required fields and save your changes."
                  : "Click Edit Profile to modify your information."}
              </p>
            </div>

            {editing && (
              <div style={styles.formHeaderActions}>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={styles.cancelEditButton}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...styles.saveButton,
                    opacity: saving ? 0.7 : 1,
                    cursor: saving
                      ? "not-allowed"
                      : "pointer",
                  }}
                >
                  {saving
                    ? "Saving..."
                    : "💾 Save Changes"}
                </button>
              </div>
            )}
          </div>

          <div style={styles.formGrid}>
            <FormField
              label="Doctor Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Enter doctor name"
            />

            <FormField
              label="Specialization"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Example: Cardiologist"
            />

            <FormField
              label="Qualification"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Example: MBBS, MD"
            />

            <FormField
              label="Experience"
              name="experience"
              type="number"
              min="0"
              value={formData.experience}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Years of experience"
            />

            <FormField
              label="Hospital"
              name="hospital"
              value={formData.hospital}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Hospital name"
            />

            <FormField
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Hospital location"
            />

            <FormField
              label="Available Time"
              name="availableTime"
              value={formData.availableTime}
              onChange={handleChange}
              disabled={!editing}
              placeholder="09:00 AM - 02:00 PM"
            />

            <FormField
              label="Consultation Fee"
              name="consultationFee"
              type="number"
              min="0"
              value={formData.consultationFee}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Consultation fee"
            />
          </div>

          <div style={styles.availabilitySection}>
            <div style={styles.availabilityHeader}>
              <div>
                <h3 style={styles.availabilityTitle}>
                  Available Days
                </h3>

                <p style={styles.availabilityText}>
                  Select the days patients can book
                  appointments.
                </p>
              </div>

              <span style={styles.selectedDaysCount}>
                {formData.availableDays.length} selected
              </span>
            </div>

            <div style={styles.daysGrid}>
              {weekDays.map((day) => {
                const selected =
                  formData.availableDays.includes(day);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!editing}
                    onClick={() =>
                      handleDayToggle(day)
                    }
                    style={{
                      ...styles.dayButton,
                      backgroundColor: selected
                        ? "#0891b2"
                        : "#f8fafc",
                      color: selected
                        ? "#ffffff"
                        : "#475569",
                      borderColor: selected
                        ? "#0891b2"
                        : "#cbd5e1",
                      cursor: editing
                        ? "pointer"
                        : "default",
                      opacity: editing ? 1 : 0.8,
                    }}
                  >
                    {selected ? "✓ " : ""}
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {editing && (
            <div style={styles.bottomActions}>
              <button
                type="button"
                onClick={handleCancelEdit}
                style={styles.cancelEditButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.saveButton,
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving
                  ? "Saving Profile..."
                  : "💾 Save Changes"}
              </button>
            </div>
          )}
        </form>
      </main>
    </div>
  );
};

const FormField = ({
  label,
  name,
  value,
  onChange,
  disabled,
  type = "text",
  placeholder,
  min,
}) => {
  return (
    <div style={styles.formGroup}>
      <label
        htmlFor={name}
        style={styles.label}
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        min={min}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        style={{
          ...styles.input,
          backgroundColor: disabled
            ? "#f8fafc"
            : "#ffffff",
          cursor: disabled
            ? "not-allowed"
            : "text",
        }}
      />
    </div>
  );
};

const SummaryCard = ({
  icon,
  title,
  value,
}) => {
  return (
    <article style={styles.summaryCard}>
      <div style={styles.summaryIcon}>
        {icon}
      </div>

      <div>
        <p style={styles.summaryTitle}>
          {title}
        </p>

        <h3 style={styles.summaryValue}>
          {value}
        </h3>
      </div>
    </article>
  );
};

const styles = {
  page: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
    fontFamily: "Arial, Helvetica, sans-serif",
  },

  loadingPage: {
    width: "100%",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
  },

  loader: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    border: "5px solid #cffafe",
    borderTop: "5px solid #0891b2",
    animation: "spin 0.8s linear infinite",
  },

  loadingTitle: {
    margin: "18px 0 7px",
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
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    boxShadow:
      "0 4px 16px rgba(15,23,42,0.05)",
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
    backgroundColor: "#cffafe",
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
    padding: "10px 17px",
    backgroundColor: "#ecfeff",
    color: "#0e7490",
    fontWeight: "800",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1350px",
    margin: "0 auto",
    padding: "30px 24px 60px",
    boxSizing: "border-box",
  },

  hero: {
    padding: "31px",
    borderRadius: "22px",
    background:
      "linear-gradient(135deg, #0f766e, #0891b2, #2563eb)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow:
      "0 16px 36px rgba(8,145,178,0.22)",
  },

  heroContent: {
    maxWidth: "760px",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#cffafe",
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
    color: "#e0f2fe",
    fontSize: "14px",
    lineHeight: "1.7",
  },

  editButton: {
    border: "none",
    borderRadius: "10px",
    padding: "12px 19px",
    backgroundColor: "#ffffff",
    color: "#0369a1",
    fontWeight: "800",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    display: "flex",
    gap: "10px",
  },

  successBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    display: "flex",
    gap: "10px",
  },

  profileSummary: {
    marginTop: "24px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
    boxShadow:
      "0 9px 26px rgba(15,23,42,0.06)",
  },

  profileIdentity: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  profileAvatar: {
    width: "68px",
    height: "68px",
    borderRadius: "20px",
    background:
      "linear-gradient(135deg, #cffafe, #dbeafe)",
    color: "#0e7490",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "28px",
    fontWeight: "900",
  },

  profileName: {
    margin: 0,
    color: "#172554",
    fontSize: "24px",
  },

  profileSpecialization: {
    margin: "6px 0 0",
    color: "#0891b2",
    fontWeight: "700",
  },

  profileEmail: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  verificationBadge: {
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
  },

  statsGrid: {
    marginTop: "22px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "15px",
  },

  summaryCard: {
    padding: "19px",
    borderRadius: "15px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },

  summaryIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "14px",
    backgroundColor: "#ecfeff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  summaryTitle: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  summaryValue: {
    margin: "6px 0 0",
    color: "#334155",
    fontSize: "15px",
  },

  formCard: {
    marginTop: "24px",
    padding: "25px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 9px 27px rgba(15,23,42,0.06)",
  },

  formHeader: {
    marginBottom: "23px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
  },

  sectionTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "23px",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  formHeaderActions: {
    display: "flex",
    gap: "10px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(270px, 1fr))",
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

  input: {
    width: "100%",
    padding: "12px 14px",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    color: "#0f172a",
    outline: "none",
    fontSize: "14px",
  },

  availabilitySection: {
    marginTop: "25px",
    paddingTop: "23px",
    borderTop: "1px solid #e2e8f0",
  },

  availabilityHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  availabilityTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "18px",
  },

  availabilityText: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  selectedDaysCount: {
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#ecfeff",
    color: "#0e7490",
    fontSize: "11px",
    fontWeight: "800",
  },

  daysGrid: {
    marginTop: "17px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(135px, 1fr))",
    gap: "10px",
  },

  dayButton: {
    padding: "11px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: "9px",
    fontWeight: "700",
  },

  bottomActions: {
    marginTop: "25px",
    paddingTop: "20px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },

  cancelEditButton: {
    border: "none",
    borderRadius: "9px",
    padding: "11px 17px",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    fontWeight: "800",
    cursor: "pointer",
  },

  saveButton: {
    border: "none",
    borderRadius: "9px",
    padding: "11px 18px",
    background:
      "linear-gradient(135deg, #0891b2, #2563eb)",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },
};

export default DoctorProfile;