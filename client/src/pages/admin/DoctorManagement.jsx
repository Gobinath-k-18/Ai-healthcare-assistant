import { useEffect, useMemo, useState } from "react";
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

const initialFormData = {
  user: "",
  name: "",
  specialization: "",
  qualification: "",
  experience: "",
  hospital: "",
  location: "",
  availableDays: [],
  availableTime: "",
  consultationFee: "",
  isVerified: false,
};

const DoctorManagement = () => {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [verificationFilter, setVerificationFilter] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState("");
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalMode, setModalMode] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors/admin/all");

      setDoctors(response.data?.doctors || []);
    } catch (error) {
      console.error(
        "Fetch doctors error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesSearch =
        !keyword ||
        doctor.name?.toLowerCase().includes(keyword) ||
        doctor.specialization
          ?.toLowerCase()
          .includes(keyword) ||
        doctor.hospital?.toLowerCase().includes(keyword) ||
        doctor.location?.toLowerCase().includes(keyword) ||
        doctor.user?.email?.toLowerCase().includes(keyword);

      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" &&
          doctor.isVerified) ||
        (verificationFilter === "pending" &&
          !doctor.isVerified);

      return matchesSearch && matchesVerification;
    });
  }, [doctors, searchTerm, verificationFilter]);

  const statistics = useMemo(() => {
    return {
      total: doctors.length,

      verified: doctors.filter(
        (doctor) => doctor.isVerified
      ).length,

      pending: doctors.filter(
        (doctor) => !doctor.isVerified
      ).length,

      linkedAccounts: doctors.filter(
        (doctor) => doctor.user
      ).length,
    };
  }, [doctors]);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedDoctor(null);
    setFormData(initialFormData);
    setError("");
    setSuccess("");
  };

  const openEditModal = (doctor) => {
    setModalMode("edit");
    setSelectedDoctor(doctor);

    setFormData({
      user:
        typeof doctor.user === "object"
          ? doctor.user?._id || ""
          : doctor.user || "",

      name: doctor.name || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experience: doctor.experience ?? "",
      hospital: doctor.hospital || "",
      location: doctor.location || "",
      availableDays: doctor.availableDays || [],
      availableTime: doctor.availableTime || "",
      consultationFee: doctor.consultationFee ?? "",
      isVerified: Boolean(doctor.isVerified),
    });

    setError("");
    setSuccess("");
  };

  const closeModal = () => {
    if (saving) {
      return;
    }

    setModalMode("");
    setSelectedDoctor(null);
    setFormData(initialFormData);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDayChange = (day) => {
    setFormData((previousData) => {
      const selected = previousData.availableDays.includes(day);

      return {
        ...previousData,

        availableDays: selected
          ? previousData.availableDays.filter(
              (currentDay) => currentDay !== day
            )
          : [...previousData.availableDays, day],
      };
    });
  };

  const validateForm = () => {
    if (modalMode === "add" && !formData.user.trim()) {
      return "Doctor User ID is required.";
    }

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
      return "Enter a valid experience.";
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

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      specialization: formData.specialization.trim(),
      qualification: formData.qualification.trim(),
      experience: Number(formData.experience),
      hospital: formData.hospital.trim(),
      location: formData.location.trim(),
      availableDays: formData.availableDays,
      availableTime: formData.availableTime.trim(),
      consultationFee: Number(formData.consultationFee),
      isVerified: Boolean(formData.isVerified),
    };

    if (modalMode === "add") {
      payload.user = formData.user.trim();
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (modalMode === "add") {
        const response = await api.post("/doctors", payload);

        const createdDoctor = response.data?.doctor;

        if (createdDoctor) {
          setDoctors((previousDoctors) => [
            createdDoctor,
            ...previousDoctors,
          ]);
        }

        setSuccess(
          response.data?.message ||
            "Doctor added successfully."
        );
      }

      if (modalMode === "edit" && selectedDoctor) {
        const response = await api.put(
          `/doctors/admin/${selectedDoctor._id}`,
          payload
        );

        const updatedDoctor = response.data?.doctor;

        if (updatedDoctor) {
          setDoctors((previousDoctors) =>
            previousDoctors.map((doctor) =>
              doctor._id === selectedDoctor._id
                ? updatedDoctor
                : doctor
            )
          );
        }

        setSuccess(
          response.data?.message ||
            "Doctor updated successfully."
        );
      }

      closeModal();
    } catch (error) {
      console.error(
        "Save doctor error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to save doctor details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleVerification = async (doctor) => {
    const nextVerificationStatus = !doctor.isVerified;

    const confirmed = window.confirm(
      nextVerificationStatus
        ? `Verify ${doctor.name}?`
        : `Remove verification for ${doctor.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(doctor._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/doctors/admin/${doctor._id}/verify`,
        {
          isVerified: nextVerificationStatus,
        }
      );

      const updatedDoctor = response.data?.doctor;

      setDoctors((previousDoctors) =>
        previousDoctors.map((currentDoctor) =>
          currentDoctor._id === doctor._id
            ? updatedDoctor || {
                ...currentDoctor,
                isVerified: nextVerificationStatus,
              }
            : currentDoctor
        )
      );

      setSuccess(
        response.data?.message ||
          "Doctor verification updated successfully."
      );
    } catch (error) {
      console.error(
        "Verification update error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update doctor verification."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const handleDelete = async (doctor) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${doctor.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(doctor._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/doctors/admin/${doctor._id}`
      );

      setDoctors((previousDoctors) =>
        previousDoctors.filter(
          (currentDoctor) => currentDoctor._id !== doctor._id
        )
      );

      setSuccess(
        response.data?.message ||
          "Doctor deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete doctor error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete doctor."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>🏥</div>

          <div>
            <h2 style={styles.brand}>AI Healthcare</h2>

            <p style={styles.brandSubtitle}>
              Doctor Administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin-dashboard")}
          style={styles.backButton}
        >
          ← Admin Dashboard
        </button>
        
      </header>

      <main style={styles.container}>
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Healthcare Administration
            </p>

            <h1 style={styles.heroTitle}>
              Doctor Management
            </h1>

            <p style={styles.heroText}>
              Add doctors, update professional details, manage
              verification status and remove doctor profiles.
            </p>
          </div>

          <div style={styles.heroActions}>
            <button
              type="button"
              onClick={fetchDoctors}
              style={styles.refreshButton}
            >
              ↻ Refresh
            </button>

            <button
              type="button"
              onClick={openAddModal}
              style={styles.addDoctorButton}
            >
              + Add Doctor
            </button>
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

        <section style={styles.statsGrid}>
          <StatCard
            icon="👨‍⚕️"
            title="Total Doctors"
            value={statistics.total}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="✅"
            title="Verified"
            value={statistics.verified}
            background="linear-gradient(135deg, #059669, #047857)"
          />

          <StatCard
            icon="⏳"
            title="Pending"
            value={statistics.pending}
            background="linear-gradient(135deg, #d97706, #b45309)"
          />

          <StatCard
            icon="🔗"
            title="Linked Accounts"
            value={statistics.linkedAccounts}
            background="linear-gradient(135deg, #7c3aed, #6d28d9)"
          />
        </section>

        <section style={styles.controlsSection}>
          <div style={styles.searchGroup}>
            <label
              htmlFor="doctorSearch"
              style={styles.controlLabel}
            >
              Search Doctors
            </label>

            <input
              id="doctorSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search name, specialization, hospital or location..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="verificationFilter"
              style={styles.controlLabel}
            >
              Verification Status
            </label>

            <select
              id="verificationFilter"
              value={verificationFilter}
              onChange={(event) =>
                setVerificationFilter(event.target.value)
              }
              style={styles.select}
            >
              <option value="all">All Doctors</option>

              <option value="verified">
                Verified Doctors
              </option>

              <option value="pending">
                Pending Verification
              </option>
            </select>
          </div>
        </section>

        <section style={styles.tableSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Registered Doctors
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredDoctors.length} doctor(s) found
              </p>
            </div>

            <span style={styles.sectionIcon}>👨‍⚕️</span>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p style={styles.loadingText}>
                Loading doctors...
              </p>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>👨‍⚕️</span>

              <h3 style={styles.emptyTitle}>
                No doctors found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search or verification
                filter.
              </p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Doctor</th>

                    <th style={styles.tableHeader}>
                      Professional Details
                    </th>

                    <th style={styles.tableHeader}>
                      Hospital
                    </th>

                    <th style={styles.tableHeader}>
                      Availability
                    </th>

                    <th style={styles.tableHeader}>Fee</th>

                    <th style={styles.tableHeader}>
                      Verification
                    </th>

                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDoctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td style={styles.tableCell}>
                        <div style={styles.doctorCell}>
                          <div style={styles.doctorAvatar}>
                            {(doctor.name || "D")
                              .replace("Dr.", "")
                              .trim()
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p style={styles.doctorName}>
                              {doctor.name}
                            </p>

                            <p style={styles.doctorEmail}>
                              {doctor.user?.email ||
                                "Account not linked"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {doctor.specialization}
                        </p>

                        <p style={styles.secondaryText}>
                          {doctor.qualification}
                        </p>

                        <p style={styles.secondaryText}>
                          {doctor.experience || 0} years
                          experience
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {doctor.hospital}
                        </p>

                        <p style={styles.secondaryText}>
                          📍 {doctor.location}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {doctor.availableTime}
                        </p>

                        <p style={styles.secondaryText}>
                          {doctor.availableDays?.length || 0}{" "}
                          day(s)
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.feeBadge}>
                          ₹{doctor.consultationFee || 0}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <button
                          type="button"
                          disabled={
                            actionLoadingId === doctor._id
                          }
                          onClick={() =>
                            handleVerification(doctor)
                          }
                          style={{
                            ...styles.verificationButton,

                            backgroundColor: doctor.isVerified
                              ? "#dcfce7"
                              : "#fef3c7",

                            color: doctor.isVerified
                              ? "#15803d"
                              : "#b45309",
                          }}
                        >
                          {doctor.isVerified
                            ? "✓ Verified"
                            : "Pending"}
                        </button>
                      </td>

                      <td style={styles.tableCell}>
                        <div style={styles.actionButtons}>
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(doctor)
                            }
                            style={styles.editButton}
                          >
                            ✏️ Edit
                          </button>

                          <button
                            type="button"
                            disabled={
                              actionLoadingId === doctor._id
                            }
                            onClick={() => handleDelete(doctor)}
                            style={styles.deleteButton}
                          >
                            {actionLoadingId === doctor._id
                              ? "..."
                              : "🗑️ Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {modalMode && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {modalMode === "add"
                    ? "Add New Doctor"
                    : "Edit Doctor"}
                </h2>

                <p style={styles.modalSubtitle}>
                  {modalMode === "add"
                    ? "Create and link a new doctor profile."
                    : "Update doctor professional details."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={styles.form}
            >
              {modalMode === "add" && (
                <FormField
                  label="Doctor User ID"
                  name="user"
                  value={formData.user}
                  onChange={handleChange}
                  placeholder="Paste doctor user ObjectId"
                />
              )}

              <div style={styles.formGrid}>
                <FormField
                  label="Doctor Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Dr. Name"
                />

                <FormField
                  label="Specialization"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder="General Physician"
                />

                <FormField
                  label="Qualification"
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  placeholder="MBBS, MD"
                />

                <FormField
                  label="Experience"
                  name="experience"
                  type="number"
                  min="0"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="5"
                />

                <FormField
                  label="Hospital"
                  name="hospital"
                  value={formData.hospital}
                  onChange={handleChange}
                  placeholder="Hospital name"
                />

                <FormField
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Coimbatore"
                />

                <FormField
                  label="Available Time"
                  name="availableTime"
                  value={formData.availableTime}
                  onChange={handleChange}
                  placeholder="09:00 AM - 02:00 PM"
                />

                <FormField
                  label="Consultation Fee"
                  name="consultationFee"
                  type="number"
                  min="0"
                  value={formData.consultationFee}
                  onChange={handleChange}
                  placeholder="500"
                />
              </div>

              <div style={styles.availableDaysSection}>
                <label style={styles.formLabel}>
                  Available Days
                </label>

                <div style={styles.daysContainer}>
                  {weekDays.map((day) => {
                    const selected =
                      formData.availableDays.includes(day);

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayChange(day)}
                        style={{
                          ...styles.dayButton,

                          backgroundColor: selected
                            ? "#2563eb"
                            : "#f8fafc",

                          color: selected
                            ? "#ffffff"
                            : "#475569",

                          borderColor: selected
                            ? "#2563eb"
                            : "#cbd5e1",
                        }}
                      >
                        {selected && "✓ "}
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label style={styles.checkboxRow}>
                <input
                  type="checkbox"
                  name="isVerified"
                  checked={formData.isVerified}
                  onChange={handleChange}
                />

                <span>
                  Verify this doctor profile
                </span>
              </label>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  style={styles.cancelButton}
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
                    : modalMode === "add"
                      ? "Add Doctor"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

const StatCard = ({
  icon,
  title,
  value,
  background,
}) => {
  return (
    <article
      style={{
        ...styles.statCard,
        background,
      }}
    >
      <div style={styles.statIcon}>{icon}</div>

      <div>
        <h2 style={styles.statValue}>{value}</h2>

        <p style={styles.statTitle}>{title}</p>
      </div>
    </article>
  );
};

const FormField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
}) => {
  return (
    <div style={styles.formGroup}>
      <label
        htmlFor={name}
        style={styles.formLabel}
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
        placeholder={placeholder}
        style={styles.formInput}
        required
      />
    </div>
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

  navbar: {
    minHeight: "74px",
    padding: "0 30px",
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
    width: "47px",
    height: "47px",
    borderRadius: "14px",
    backgroundColor: "#dbeafe",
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
    padding: "10px 16px",
    backgroundColor: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1550px",
    margin: "0 auto",
    padding: "30px 25px 60px",
    boxSizing: "border-box",
  },

  heroSection: {
    padding: "30px",
    borderRadius: "21px",
    background:
      "linear-gradient(135deg, #172554 0%, #2563eb 55%, #4f46e5 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow:
      "0 16px 35px rgba(37,99,235,0.20)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#bfdbfe",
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
    maxWidth: "720px",
    color: "#dbeafe",
    lineHeight: "1.7",
  },

  heroActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  refreshButton: {
    border: "1px solid rgba(255,255,255,0.35)",
    borderRadius: "10px",
    padding: "12px 17px",
    backgroundColor: "rgba(255,255,255,0.14)",
    color: "#ffffff",
    fontWeight: "800",
    cursor: "pointer",
  },

  addDoctorButton: {
    border: "none",
    borderRadius: "10px",
    padding: "12px 18px",
    backgroundColor: "#ffffff",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  errorBox: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "11px",
    backgroundColor: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    display: "flex",
    alignItems: "center",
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
    alignItems: "center",
    gap: "10px",
  },

  statsGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
  },

  statCard: {
    minHeight: "125px",
    padding: "20px",
    borderRadius: "17px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    boxShadow:
      "0 10px 25px rgba(15,23,42,0.12)",
  },

  statIcon: {
    width: "55px",
    height: "55px",
    borderRadius: "15px",
    backgroundColor: "rgba(255,255,255,0.18)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "26px",
  },

  statValue: {
    margin: 0,
    fontSize: "31px",
  },

  statTitle: {
    margin: "5px 0 0",
    fontSize: "13px",
    color: "rgba(255,255,255,0.85)",
  },

  controlsSection: {
    marginTop: "23px",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "grid",
    gridTemplateColumns:
      "minmax(270px, 1fr) minmax(200px, 300px)",
    gap: "16px",
  },

  searchGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  controlLabel: {
    color: "#334155",
    fontSize: "12px",
    fontWeight: "800",
  },

  searchInput: {
    width: "100%",
    padding: "12px 14px",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    outline: "none",
  },

  select: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
  },

  tableSection: {
    marginTop: "23px",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.06)",
  },

  sectionHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "22px",
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  sectionIcon: {
    width: "47px",
    height: "47px",
    borderRadius: "13px",
    backgroundColor: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "23px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: "1250px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "14px",
    textAlign: "left",
    backgroundColor: "#f8fafc",
    color: "#475569",
    fontSize: "11px",
    textTransform: "uppercase",
    borderBottom: "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px 14px",
    borderBottom: "1px solid #f1f5f9",
    verticalAlign: "middle",
  },

  doctorCell: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  doctorAvatar: {
    width: "43px",
    height: "43px",
    minWidth: "43px",
    borderRadius: "50%",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  doctorName: {
    margin: 0,
    color: "#172554",
    fontWeight: "800",
    fontSize: "14px",
  },

  doctorEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  primaryText: {
    margin: 0,
    color: "#334155",
    fontSize: "13px",
    fontWeight: "700",
  },

  secondaryText: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  feeBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    backgroundColor: "#ecfdf5",
    color: "#047857",
    fontWeight: "800",
    fontSize: "12px",
  },

  verificationButton: {
    border: "none",
    borderRadius: "999px",
    padding: "8px 11px",
    fontSize: "11px",
    fontWeight: "800",
    cursor: "pointer",
  },

  actionButtons: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  editButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  deleteButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    fontWeight: "800",
    cursor: "pointer",
  },

  loadingArea: {
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  loader: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    animation: "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: "13px",
    color: "#64748b",
  },

  emptyState: {
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "44px",
  },

  emptyTitle: {
    margin: "12px 0 5px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94a3b8",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    padding: "20px",
    backgroundColor: "rgba(15,23,42,0.68)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modal: {
    width: "100%",
    maxWidth: "850px",
    maxHeight: "92vh",
    overflowY: "auto",
    padding: "26px",
    boxSizing: "border-box",
    borderRadius: "20px",
    backgroundColor: "#ffffff",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  modalTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "25px",
  },

  modalSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  closeButton: {
    width: "38px",
    height: "38px",
    border: "none",
    borderRadius: "50%",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    fontSize: "24px",
    cursor: "pointer",
  },

  form: {
    marginTop: "23px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  },

  formGroup: {
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  formLabel: {
    color: "#334155",
    fontSize: "12px",
    fontWeight: "800",
  },

  formInput: {
    width: "100%",
    minHeight: "47px",
    padding: "11px 13px",
    boxSizing: "border-box",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    outline: "none",
  },

  availableDaysSection: {
    marginTop: "5px",
    padding: "18px",
    borderRadius: "13px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  daysContainer: {
    marginTop: "12px",
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  dayButton: {
    border: "1px solid",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "11px",
    fontWeight: "800",
    cursor: "pointer",
  },

  checkboxRow: {
    marginTop: "18px",
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#334155",
    fontSize: "13px",
    fontWeight: "700",
  },

  modalActions: {
    marginTop: "22px",
    paddingTop: "19px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },

  cancelButton: {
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
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "800",
  },
};

export default DoctorManagement;