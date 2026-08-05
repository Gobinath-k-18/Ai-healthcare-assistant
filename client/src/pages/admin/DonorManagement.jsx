import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

const defaultStatistics = {
  total: 0,
  verified: 0,
  pending: 0,
  available: 0,
  unavailable: 0,
};

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const DonorManagement = () => {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);

  const [statistics, setStatistics] =
    useState(defaultStatistics);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [bloodGroupFilter, setBloodGroupFilter] =
    useState("all");

  const [
    verificationFilter,
    setVerificationFilter,
  ] = useState("all");

  const [loading, setLoading] =
    useState(true);

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] =
    useState("");

  const [selectedDonor, setSelectedDonor] =
    useState(null);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/donors"
      );

      setDonors(
        response.data?.donors || []
      );

      setStatistics({
        ...defaultStatistics,
        ...(response.data?.statistics || {}),
      });
    } catch (error) {
      console.error(
        "Fetch donors error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load donor profiles."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  const filteredDonors = useMemo(() => {
    const keyword = searchTerm
      .trim()
      .toLowerCase();

    return donors.filter((donor) => {
      const name =
        donor.user?.name?.toLowerCase() || "";

      const email =
        donor.user?.email?.toLowerCase() ||
        "";

      const phone =
        donor.phone?.toLowerCase() || "";

      const location =
        donor.location?.toLowerCase() || "";

      const group =
        donor.bloodGroup?.toLowerCase() ||
        "";

      const matchesSearch =
        !keyword ||
        name.includes(keyword) ||
        email.includes(keyword) ||
        phone.includes(keyword) ||
        location.includes(keyword) ||
        group.includes(keyword);

      const matchesBloodGroup =
        bloodGroupFilter === "all" ||
        donor.bloodGroup === bloodGroupFilter;

      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" &&
          donor.isVerified) ||
        (verificationFilter === "pending" &&
          !donor.isVerified);

      return (
        matchesSearch &&
        matchesBloodGroup &&
        matchesVerification
      );
    });
  }, [
    donors,
    searchTerm,
    bloodGroupFilter,
    verificationFilter,
  ]);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleVerification = async (
    donor
  ) => {
    const nextVerificationStatus =
      !donor.isVerified;

    const confirmed = window.confirm(
      nextVerificationStatus
        ? `Verify ${donor.user?.name || "this donor"}?`
        : `Remove verification for ${
            donor.user?.name || "this donor"
          }?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(donor._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/donors/${donor._id}/verify`,
        {
          isVerified:
            nextVerificationStatus,
        }
      );

      setDonors((previousDonors) =>
        previousDonors.map(
          (currentDonor) =>
            currentDonor._id === donor._id
              ? response.data?.donor || {
                  ...currentDonor,
                  isVerified:
                    nextVerificationStatus,
                }
              : currentDonor
        )
      );

      setSuccess(
        response.data?.message ||
          "Donor verification updated."
      );

      await fetchDonors();
    } catch (error) {
      console.error(
        "Verification update error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update donor verification."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const handleAvailability = async (
    donor
  ) => {
    const nextAvailability =
      !donor.isAvailable;

    try {
      setActionLoadingId(donor._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/donors/${donor._id}/availability`,
        {
          isAvailable: nextAvailability,
        }
      );

      setDonors((previousDonors) =>
        previousDonors.map(
          (currentDonor) =>
            currentDonor._id === donor._id
              ? response.data?.donor || {
                  ...currentDonor,
                  isAvailable:
                    nextAvailability,
                }
              : currentDonor
        )
      );

      setSuccess(
        response.data?.message ||
          "Donor availability updated."
      );

      await fetchDonors();
    } catch (error) {
      console.error(
        "Availability update error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update donor availability."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const handleDelete = async (donor) => {
    const confirmed = window.confirm(
      `Delete donor profile of ${
        donor.user?.name || "this donor"
      }?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(donor._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/admin/donors/${donor._id}`
      );

      setDonors((previousDonors) =>
        previousDonors.filter(
          (currentDonor) =>
            currentDonor._id !== donor._id
        )
      );

      if (
        selectedDonor?._id === donor._id
      ) {
        setSelectedDonor(null);
      }

      setSuccess(
        response.data?.message ||
          "Donor profile deleted successfully."
      );

      await fetchDonors();
    } catch (error) {
      console.error(
        "Delete donor error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete donor profile."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const getVerificationStyle = (
    isVerified
  ) => ({
    ...styles.statusBadge,
    backgroundColor: isVerified
      ? "#dcfce7"
      : "#fef3c7",
    color: isVerified
      ? "#15803d"
      : "#b45309",
  });

  const getAvailabilityStyle = (
    isAvailable
  ) => ({
    ...styles.statusBadge,
    backgroundColor: isAvailable
      ? "#dbeafe"
      : "#e2e8f0",
    color: isAvailable
      ? "#1d4ed8"
      : "#475569",
  });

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
              Blood Donor Administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/admin-dashboard")
          }
          style={styles.backButton}
        >
          ← Admin Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.heroSection}>
          <div>
            <p style={styles.heroLabel}>
              Donor Verification Centre
            </p>

            <h1 style={styles.heroTitle}>
              Blood Donor Management
            </h1>

            <p style={styles.heroText}>
              Review donor profiles, verify
              donor details, control
              availability and manage blood
              donor records.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDonors}
            style={styles.refreshButton}
          >
            ↻ Refresh Donors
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

        <section style={styles.statsGrid}>
          <StatCard
            icon="🩸"
            title="Total Donors"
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
            icon="💚"
            title="Available"
            value={statistics.available}
            background="linear-gradient(135deg, #0891b2, #0e7490)"
          />

          <StatCard
            icon="🚫"
            title="Unavailable"
            value={statistics.unavailable}
            background="linear-gradient(135deg, #64748b, #475569)"
          />
        </section>

        <section style={styles.controlsSection}>
          <div style={styles.searchGroup}>
            <label
              htmlFor="donorSearch"
              style={styles.controlLabel}
            >
              Search Donors
            </label>

            <input
              id="donorSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search name, email, phone, blood group or location..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="bloodGroupFilter"
              style={styles.controlLabel}
            >
              Blood Group
            </label>

            <select
              id="bloodGroupFilter"
              value={bloodGroupFilter}
              onChange={(event) =>
                setBloodGroupFilter(
                  event.target.value
                )
              }
              style={styles.filterSelect}
            >
              <option value="all">
                All Blood Groups
              </option>

              {bloodGroups.map(
                (bloodGroup) => (
                  <option
                    key={bloodGroup}
                    value={bloodGroup}
                  >
                    {bloodGroup}
                  </option>
                )
              )}
            </select>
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
                setVerificationFilter(
                  event.target.value
                )
              }
              style={styles.filterSelect}
            >
              <option value="all">
                All Donors
              </option>

              <option value="verified">
                Verified
              </option>

              <option value="pending">
                Pending
              </option>
            </select>
          </div>
        </section>

        <section style={styles.tableSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Registered Blood Donors
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredDonors.length} donor(s)
                found
              </p>
            </div>

            <span style={styles.sectionIcon}>
              🧑‍🤝‍🧑
            </span>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p style={styles.loadingText}>
                Loading donor profiles...
              </p>
            </div>
          ) : filteredDonors.length ===
            0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>
                🩸
              </span>

              <h3 style={styles.emptyTitle}>
                No donor profiles found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search or
                filters.
              </p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th
                      style={styles.tableHeader}
                    >
                      Donor
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Blood Group
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Contact
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Details
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Verification
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Availability
                    </th>

                    <th
                      style={styles.tableHeader}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDonors.map(
                    (donor) => (
                      <tr key={donor._id}>
                        <td
                          style={styles.tableCell}
                        >
                          <div
                            style={
                              styles.personCell
                            }
                          >
                            <div
                              style={
                                styles.avatar
                              }
                            >
                              {(
                                donor.user
                                  ?.name || "D"
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p
                                style={
                                  styles.personName
                                }
                              >
                                {donor.user
                                  ?.name ||
                                  "Unknown Donor"}
                              </p>

                              <p
                                style={
                                  styles.personEmail
                                }
                              >
                                {donor.user
                                  ?.email ||
                                  "Email unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <span
                            style={
                              styles.bloodGroupBadge
                            }
                          >
                            {donor.bloodGroup}
                          </span>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <p
                            style={
                              styles.primaryText
                            }
                          >
                            📞 {donor.phone}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            📍 {donor.location}
                          </p>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <p
                            style={
                              styles.primaryText
                            }
                          >
                            Age: {donor.age}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            Gender:{" "}
                            {donor.gender}
                          </p>

                          <p
                            style={
                              styles.secondaryText
                            }
                          >
                            Donations:{" "}
                            {donor.totalDonations ||
                              0}
                          </p>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <span
                            style={getVerificationStyle(
                              donor.isVerified
                            )}
                          >
                            {donor.isVerified
                              ? "Verified"
                              : "Pending"}
                          </span>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <span
                            style={getAvailabilityStyle(
                              donor.isAvailable
                            )}
                          >
                            {donor.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </span>
                        </td>

                        <td
                          style={styles.tableCell}
                        >
                          <div
                            style={
                              styles.actionArea
                            }
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedDonor(
                                  donor
                                )
                              }
                              style={
                                styles.viewButton
                              }
                            >
                              👁 View
                            </button>

                            <button
                              type="button"
                              disabled={
                                actionLoadingId ===
                                donor._id
                              }
                              onClick={() =>
                                handleVerification(
                                  donor
                                )
                              }
                              style={
                                donor.isVerified
                                  ? styles.unverifyButton
                                  : styles.verifyButton
                              }
                            >
                              {donor.isVerified
                                ? "Remove Verify"
                                : "Verify"}
                            </button>

                            <button
                              type="button"
                              disabled={
                                actionLoadingId ===
                                donor._id
                              }
                              onClick={() =>
                                handleAvailability(
                                  donor
                                )
                              }
                              style={
                                styles.availabilityButton
                              }
                            >
                              {donor.isAvailable
                                ? "Make Unavailable"
                                : "Make Available"}
                            </button>

                            <button
                              type="button"
                              disabled={
                                actionLoadingId ===
                                donor._id
                              }
                              onClick={() =>
                                handleDelete(donor)
                              }
                              style={
                                styles.deleteButton
                              }
                            >
                              {actionLoadingId ===
                              donor._id
                                ? "..."
                                : "🗑 Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedDonor && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  Donor Profile Details
                </h2>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  Complete donor information
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedDonor(null)
                }
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <div style={styles.profileCard}>
              <div style={styles.largeAvatar}>
                {(
                  selectedDonor.user?.name ||
                  "D"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3 style={styles.profileName}>
                  {selectedDonor.user?.name ||
                    "Unknown Donor"}
                </h3>

                <p style={styles.profileEmail}>
                  {selectedDonor.user?.email ||
                    "Email unavailable"}
                </p>
              </div>
            </div>

            <div style={styles.detailsGrid}>
              <DetailCard
                label="Blood Group"
                value={
                  selectedDonor.bloodGroup
                }
              />

              <DetailCard
                label="Age"
                value={selectedDonor.age}
              />

              <DetailCard
                label="Gender"
                value={
                  selectedDonor.gender
                }
              />

              <DetailCard
                label="Phone"
                value={
                  selectedDonor.phone
                }
              />

              <DetailCard
                label="Location"
                value={
                  selectedDonor.location
                }
              />

              <DetailCard
                label="Last Donation"
                value={formatDate(
                  selectedDonor.lastDonationDate
                )}
              />

              <DetailCard
                label="Verification"
                value={
                  selectedDonor.isVerified
                    ? "Verified"
                    : "Pending"
                }
              />

              <DetailCard
                label="Availability"
                value={
                  selectedDonor.isAvailable
                    ? "Available"
                    : "Unavailable"
                }
              />

              <DetailCard
                label="Total Donations"
                value={
                  selectedDonor.totalDonations ||
                  0
                }
              />

              <DetailCard
                label="Profile Created"
                value={formatDate(
                  selectedDonor.createdAt
                )}
              />
            </div>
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
      <div style={styles.statIcon}>
        {icon}
      </div>

      <div>
        <h2 style={styles.statValue}>
          {value}
        </h2>

        <p style={styles.statTitle}>
          {title}
        </p>
      </div>
    </article>
  );
};

const DetailCard = ({
  label,
  value,
}) => {
  return (
    <div style={styles.detailCard}>
      <span style={styles.detailLabel}>
        {label}
      </span>

      <strong style={styles.detailValue}>
        {value ?? "Not available"}
      </strong>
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

  navbar: {
    minHeight: "74px",
    padding: "0 30px",
    backgroundColor: "#ffffff",
    borderBottom:
      "1px solid #e2e8f0",
    display: "flex",
    justifyContent:
      "space-between",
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
    backgroundColor: "#fee2e2",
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
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "30px 25px 60px",
    boxSizing: "border-box",
  },

  heroSection: {
    padding: "30px",
    borderRadius: "21px",
    background:
      "linear-gradient(135deg, #7f1d1d 0%, #dc2626 55%, #e11d48 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow:
      "0 16px 35px rgba(220,38,38,0.20)",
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
    fontSize: "35px",
    fontWeight: "900",
  },

  heroText: {
    margin: "11px 0 0",
    maxWidth: "720px",
    color: "#ffe4e6",
    lineHeight: "1.7",
  },

  refreshButton: {
    border:
      "1px solid rgba(255,255,255,0.35)",
    borderRadius: "10px",
    padding: "12px 17px",
    backgroundColor:
      "rgba(255,255,255,0.14)",
    color: "#ffffff",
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

  statsGrid: {
    marginTop: "23px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
  },

  statCard: {
    minHeight: "120px",
    padding: "20px",
    borderRadius: "17px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "55px",
    height: "55px",
    borderRadius: "15px",
    backgroundColor:
      "rgba(255,255,255,0.18)",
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
  },

  controlsSection: {
    marginTop: "23px",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "grid",
    gridTemplateColumns:
      "minmax(280px, 1fr) minmax(180px, 260px) minmax(180px, 260px)",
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
  },

  filterSelect: {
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
  },

  sectionHeader: {
    marginBottom: "20px",
    display: "flex",
    justifyContent:
      "space-between",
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
    backgroundColor: "#fee2e2",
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
    minWidth: "1300px",
    borderCollapse: "collapse",
  },

  tableHeader: {
    padding: "14px",
    textAlign: "left",
    backgroundColor: "#f8fafc",
    color: "#475569",
    fontSize: "11px",
    textTransform: "uppercase",
    borderBottom:
      "1px solid #e2e8f0",
  },

  tableCell: {
    padding: "15px 14px",
    borderBottom:
      "1px solid #f1f5f9",
    verticalAlign: "middle",
  },

  personCell: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  avatar: {
    width: "43px",
    height: "43px",
    minWidth: "43px",
    borderRadius: "50%",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  personName: {
    margin: 0,
    color: "#172554",
    fontWeight: "800",
    fontSize: "14px",
  },

  personEmail: {
    margin: "4px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  primaryText: {
    margin: 0,
    color: "#334155",
    fontWeight: "700",
    fontSize: "13px",
  },

  secondaryText: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
    textTransform: "capitalize",
  },

  bloodGroupBadge: {
    display: "inline-flex",
    minWidth: "44px",
    height: "44px",
    padding: "0 10px",
    borderRadius: "12px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
  },

  statusBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
  },

  actionArea: {
    display: "flex",
    gap: "7px",
    flexWrap: "wrap",
  },

  viewButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontWeight: "800",
    cursor: "pointer",
  },

  verifyButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#dcfce7",
    color: "#15803d",
    fontWeight: "800",
    cursor: "pointer",
  },

  unverifyButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#fef3c7",
    color: "#b45309",
    fontWeight: "800",
    cursor: "pointer",
  },

  availabilityButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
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
    border: "4px solid #fee2e2",
    borderTop: "4px solid #dc2626",
    animation:
      "spin 0.8s linear infinite",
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
    backgroundColor:
      "rgba(15,23,42,0.68)",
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
    justifyContent:
      "space-between",
    alignItems: "flex-start",
  },

  modalTitle: {
    margin: 0,
    color: "#172554",
  },

  modalSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
  },

  closeButton: {
    width: "38px",
    height: "38px",
    border: "none",
    borderRadius: "50%",
    backgroundColor: "#f1f5f9",
    fontSize: "24px",
    cursor: "pointer",
  },

  profileCard: {
    marginTop: "22px",
    padding: "18px",
    borderRadius: "16px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },

  largeAvatar: {
    width: "70px",
    height: "70px",
    borderRadius: "20px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "900",
  },

  profileName: {
    margin: 0,
    color: "#172554",
  },

  profileEmail: {
    margin: "6px 0 0",
    color: "#64748b",
  },

  detailsGrid: {
    marginTop: "20px",
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },

  detailCard: {
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  detailLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  detailValue: {
    display: "block",
    marginTop: "6px",
    color: "#334155",
    fontSize: "13px",
    textTransform: "capitalize",
  },
};

export default DonorManagement;