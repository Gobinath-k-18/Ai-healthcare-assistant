import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

const bloodGroups = [
  "",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const emptyFilters = {
  bloodGroup: "",
  location: "",
};

const BloodDonors = () => {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);

  const [filters, setFilters] =
    useState(emptyFilters);

  const [loading, setLoading] =
    useState(true);

  const [searching, setSearching] =
    useState(false);

  const [error, setError] =
    useState("");

  const fetchDonors = useCallback(
    async (activeFilters = filters) => {
      try {
        setLoading(true);
        setSearching(true);
        setError("");

        const params = {};

        if (activeFilters.bloodGroup) {
          params.bloodGroup =
            activeFilters.bloodGroup;
        }

        if (
          activeFilters.location?.trim()
        ) {
          params.location =
            activeFilters.location.trim();
        }

        const response = await api.get(
          "/donors/available",
          {
            params,
          }
        );

        setDonors(
          response.data?.donors || []
        );
      } catch (error) {
        console.error(
          "Fetch donors error:",
          error.response?.data ||
            error.message
        );

        setError(
          error.response?.data?.message ||
            "Unable to fetch blood donors."
        );

        setDonors([]);
      } finally {
        setLoading(false);
        setSearching(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchDonors(emptyFilters);
  }, [fetchDonors]);

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  const handleSearch = async (
    event
  ) => {
    event.preventDefault();

    await fetchDonors(filters);
  };

  const handleReset = async () => {
    setFilters(emptyFilters);

    await fetchDonors(emptyFilters);
  };

  const handleRequestBlood = (
    donor
  ) => {
    navigate("/blood-requests", {
      state: {
        donor,
      },
    });
  };

  const formatDate = (
    dateValue
  ) => {
    if (!dateValue) {
      return "Not donated yet";
    }

    const date = new Date(dateValue);

    if (
      Number.isNaN(date.getTime())
    ) {
      return "Not available";
    }

    return date.toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <p style={styles.loadingText}>
          Loading blood donors...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.headerLabel}>
            Emergency Blood Support
          </p>

          <h1 style={styles.headerTitle}>
            Find Blood Donors
          </h1>

          <p style={styles.headerText}>
            Search verified and available
            donors by blood group and
            location.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button
            type="button"
            onClick={() =>
              navigate(
                "/patient-dashboard"
              )
            }
            style={
              styles.secondaryButton
            }
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/register-donor"
              )
            }
            style={styles.primaryButton}
          >
            Register as Donor
          </button>
        </div>
      </header>

      <main style={styles.container}>
        <section style={styles.searchCard}>
          <form
            onSubmit={handleSearch}
            style={styles.searchForm}
          >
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
                value={
                  filters.bloodGroup
                }
                onChange={handleChange}
                style={styles.input}
              >
                {bloodGroups.map(
                  (group) => (
                    <option
                      key={
                        group || "all"
                      }
                      value={group}
                    >
                      {group ||
                        "All Blood Groups"}
                    </option>
                  )
                )}
              </select>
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
                value={filters.location}
                onChange={handleChange}
                placeholder="Example: Coimbatore"
                style={styles.input}
              />
            </div>

            <div
              style={styles.searchButtons}
            >
              <button
                type="submit"
                disabled={searching}
                style={{
                  ...styles.primaryButton,
                  opacity: searching
                    ? 0.7
                    : 1,
                  cursor: searching
                    ? "not-allowed"
                    : "pointer",
                }}
              >
                {searching
                  ? "Searching..."
                  : "Search Donors"}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={searching}
                style={styles.resetButton}
              >
                Reset
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div
            style={
              styles.errorMessage
            }
          >
            {error}
          </div>
        )}

        <section
          style={styles.resultsSection}
        >
          <div
            style={styles.resultsHeader}
          >
            <div>
              <h2
                style={styles.resultsTitle}
              >
                Available Donors
              </h2>

              <p
                style={styles.resultsText}
              >
                {donors.length} donor
                {donors.length === 1
                  ? ""
                  : "s"}{" "}
                found
              </p>
            </div>
          </div>

          {!error &&
          donors.length === 0 ? (
            <div style={styles.emptyCard}>
              <div style={styles.emptyIcon}>
                🩸
              </div>

              <h3 style={styles.emptyTitle}>
                No donors found
              </h3>

              <p style={styles.emptyText}>
                Try another blood group or
                location.
              </p>
            </div>
          ) : (
            <div style={styles.grid}>
              {donors.map((donor) => (
                <article
                  key={donor._id}
                  style={styles.donorCard}
                >
                  <div style={styles.cardTop}>
                    <div style={styles.avatar}>
                      {donor.user?.name
                        ?.charAt(0)
                        .toUpperCase() ||
                        "D"}
                    </div>

                    <div
                      style={
                        styles.donorNameSection
                      }
                    >
                      <h3
                        style={
                          styles.donorName
                        }
                      >
                        {donor.user?.name ||
                          "Blood Donor"}
                      </h3>

                      <p
                        style={
                          styles.location
                        }
                      >
                        📍{" "}
                        {donor.location ||
                          "Location unavailable"}
                      </p>
                    </div>

                    <div
                      style={
                        styles.bloodGroup
                      }
                    >
                      {donor.bloodGroup}
                    </div>
                  </div>

                  <div
                    style={styles.divider}
                  />

                  <div
                    style={styles.infoGrid}
                  >
                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Age
                      </span>

                      <strong
                        style={
                          styles.infoValue
                        }
                      >
                        {donor.age}
                      </strong>
                    </div>

                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Gender
                      </span>

                      <strong
                        style={{
                          ...styles.infoValue,
                          textTransform:
                            "capitalize",
                        }}
                      >
                        {donor.gender}
                      </strong>
                    </div>

                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Last Donation
                      </span>

                      <strong
                        style={
                          styles.infoValue
                        }
                      >
                        {formatDate(
                          donor.lastDonationDate
                        )}
                      </strong>
                    </div>

                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Donations
                      </span>

                      <strong
                        style={
                          styles.infoValue
                        }
                      >
                        {donor.totalDonations ||
                          0}
                      </strong>
                    </div>

                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Phone
                      </span>

                      <strong
                        style={
                          styles.infoValue
                        }
                      >
                        {donor.phone ||
                          "Not available"}
                      </strong>
                    </div>

                    <div
                      style={styles.infoItem}
                    >
                      <span
                        style={
                          styles.infoLabel
                        }
                      >
                        Email
                      </span>

                      <strong
                        style={
                          styles.infoValue
                        }
                      >
                        {donor.user?.email ||
                          "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div
                    style={styles.cardFooter}
                  >
                    <div
                      style={
                        styles.badgeGroup
                      }
                    >
                      <span
                        style={
                          styles.availableBadge
                        }
                      >
                        ● Available
                      </span>

                      {donor.isVerified && (
                        <span
                          style={
                            styles.verifiedBadge
                          }
                        >
                          ✓ Verified
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleRequestBlood(
                          donor
                        )
                      }
                      style={
                        styles.requestButton
                      }
                    >
                      Request Blood
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    fontFamily:
      "Arial, sans-serif",
    color: "#0f172a",
  },

  header: {
    background:
      "linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #ef4444 100%)",
    color: "#ffffff",
    padding: "42px 7%",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "25px",
  },

  headerLabel: {
    margin: "0 0 8px",
    color: "#fecaca",
    fontWeight: "700",
    fontSize: "13px",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  headerTitle: {
    margin: 0,
    fontSize: "38px",
    fontWeight: "800",
  },

  headerText: {
    margin: "12px 0 0",
    color: "#fee2e2",
    fontSize: "15px",
  },

  headerActions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  container: {
    width: "100%",
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "32px 20px 60px",
    boxSizing: "border-box",
  },

  searchCard: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "24px",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.08)",
    border: "1px solid #e2e8f0",
  },

  searchForm: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "18px",
    alignItems: "end",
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
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    outline: "none",
  },

  searchButtons: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  primaryButton: {
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "12px 18px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  secondaryButton: {
    border:
      "1px solid rgba(255,255,255,0.5)",
    borderRadius: "10px",
    backgroundColor:
      "rgba(255,255,255,0.12)",
    color: "#ffffff",
    padding: "12px 18px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  resetButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#334155",
    padding: "12px 18px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  errorMessage: {
    marginTop: "20px",
    padding: "14px 16px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: "600",
  },

  resultsSection: {
    marginTop: "32px",
  },

  resultsHeader: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },

  resultsTitle: {
    margin: 0,
    fontSize: "25px",
  },

  resultsText: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "14px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
  },

  donorCard: {
    backgroundColor: "#ffffff",
    borderRadius: "17px",
    padding: "22px",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 24px rgba(15,23,42,0.07)",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },

  avatar: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    fontWeight: "800",
  },

  donorNameSection: {
    flex: 1,
  },

  donorName: {
    margin: 0,
    fontSize: "18px",
  },

  location: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  bloodGroup: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  divider: {
    height: "1px",
    backgroundColor: "#e2e8f0",
    margin: "20px 0",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "15px",
  },

  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  infoLabel: {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  infoValue: {
    color: "#1e293b",
    fontSize: "14px",
    wordBreak: "break-word",
  },

  cardFooter: {
    marginTop: "20px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },

  badgeGroup: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  availableBadge: {
    backgroundColor: "#dcfce7",
    color: "#166534",
    padding: "7px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
  },

  verifiedBadge: {
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    padding: "7px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
  },

  requestButton: {
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
  },

  emptyCard: {
    backgroundColor: "#ffffff",
    borderRadius: "17px",
    padding: "55px 20px",
    textAlign: "center",
    border: "1px solid #e2e8f0",
  },

  emptyIcon: {
    fontSize: "48px",
  },

  emptyTitle: {
    margin: "14px 0 8px",
  },

  emptyText: {
    color: "#64748b",
  },

  loadingPage: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent:
      "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },

  loader: {
    width: "42px",
    height: "42px",
    border:
      "4px solid #fee2e2",
    borderTop:
      "4px solid #dc2626",
    borderRadius: "50%",
    animation:
      "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: "15px",
    color: "#64748b",
  },
};

export default BloodDonors;