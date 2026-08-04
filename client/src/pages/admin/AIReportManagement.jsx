import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

const defaultStatistics = {
  total: 0,
  high: 0,
  medium: 0,
  low: 0,
};

const AIReportManagement = () => {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [statistics, setStatistics] =
    useState(defaultStatistics);

  const [searchTerm, setSearchTerm] = useState("");
  const [urgencyFilter, setUrgencyFilter] =
    useState("all");
  const [departmentFilter, setDepartmentFilter] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedReport, setSelectedReport] =
    useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/ai-reports"
      );

      setReports(response.data?.reports || []);

      setStatistics({
        ...defaultStatistics,
        ...(response.data?.statistics || {}),
      });
    } catch (error) {
      console.error(
        "Fetch AI reports error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load AI reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const departments = useMemo(() => {
    return [
      ...new Set(
        reports
          .map((report) => report.department)
          .filter(Boolean)
      ),
    ].sort();
  }, [reports]);

  const filteredReports = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return reports.filter((report) => {
      const patientName =
        report.patient?.name?.toLowerCase() || "";

      const patientEmail =
        report.patient?.email?.toLowerCase() || "";

      const symptoms =
        String(report.symptoms || "").toLowerCase();

      const department =
        report.department?.toLowerCase() || "";

      const summary =
        report.summary?.toLowerCase() || "";

      const possibleConditions = Array.isArray(
        report.possibleConditions
      )
        ? report.possibleConditions
            .join(" ")
            .toLowerCase()
        : "";

      const matchesSearch =
        !keyword ||
        patientName.includes(keyword) ||
        patientEmail.includes(keyword) ||
        symptoms.includes(keyword) ||
        department.includes(keyword) ||
        summary.includes(keyword) ||
        possibleConditions.includes(keyword);

      const matchesUrgency =
        urgencyFilter === "all" ||
        report.urgency?.toLowerCase() ===
          urgencyFilter;

      const matchesDepartment =
        departmentFilter === "all" ||
        report.department === departmentFilter;

      return (
        matchesSearch &&
        matchesUrgency &&
        matchesDepartment
      );
    });
  }, [
    reports,
    searchTerm,
    urgencyFilter,
    departmentFilter,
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

  const formatDateTime = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUrgencyStyle = (urgency) => {
    const normalizedUrgency =
      urgency?.toLowerCase();

    if (normalizedUrgency === "high") {
      return {
        ...styles.urgencyBadge,
        backgroundColor: "#fee2e2",
        color: "#b91c1c",
      };
    }

    if (normalizedUrgency === "medium") {
      return {
        ...styles.urgencyBadge,
        backgroundColor: "#ffedd5",
        color: "#c2410c",
      };
    }

    return {
      ...styles.urgencyBadge,
      backgroundColor: "#dcfce7",
      color: "#15803d",
    };
  };

  const handleDelete = async (report) => {
    const confirmed = window.confirm(
      `Delete AI report for ${
        report.patient?.name || "this patient"
      }?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(report._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/admin/ai-reports/${report._id}`
      );

      setReports((previousReports) =>
        previousReports.filter(
          (currentReport) =>
            currentReport._id !== report._id
        )
      );

      if (selectedReport?._id === report._id) {
        setSelectedReport(null);
      }

      setSuccess(
        response.data?.message ||
          "AI report deleted successfully."
      );

      await fetchReports();
    } catch (error) {
      console.error(
        "Delete AI report error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete AI report."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.navbar}>
        <div style={styles.brandSection}>
          <div style={styles.logo}>🤖</div>

          <div>
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              AI Report Administration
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
              Artificial Intelligence Monitoring
            </p>

            <h1 style={styles.heroTitle}>
              AI Report Management
            </h1>

            <p style={styles.heroText}>
              Review patient symptom analyses,
              predicted departments, urgency levels,
              recommendations and AI-generated
              healthcare guidance.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReports}
            style={styles.refreshButton}
          >
            ↻ Refresh Reports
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
            icon="🤖"
            title="Total Reports"
            value={statistics.total}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="🔴"
            title="High Risk"
            value={statistics.high}
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />

          <StatCard
            icon="🟠"
            title="Medium Risk"
            value={statistics.medium}
            background="linear-gradient(135deg, #d97706, #b45309)"
          />

          <StatCard
            icon="🟢"
            title="Low Risk"
            value={statistics.low}
            background="linear-gradient(135deg, #059669, #047857)"
          />
        </section>

        <section style={styles.controlsSection}>
          <div style={styles.searchGroup}>
            <label
              htmlFor="reportSearch"
              style={styles.controlLabel}
            >
              Search AI Reports
            </label>

            <input
              id="reportSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search patient, email, symptoms, department or condition..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="urgencyFilter"
              style={styles.controlLabel}
            >
              Urgency
            </label>

            <select
              id="urgencyFilter"
              value={urgencyFilter}
              onChange={(event) =>
                setUrgencyFilter(event.target.value)
              }
              style={styles.filterSelect}
            >
              <option value="all">
                All Urgency Levels
              </option>

              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="departmentFilter"
              style={styles.controlLabel}
            >
              Department
            </label>

            <select
              id="departmentFilter"
              value={departmentFilter}
              onChange={(event) =>
                setDepartmentFilter(
                  event.target.value
                )
              }
              style={styles.filterSelect}
            >
              <option value="all">
                All Departments
              </option>

              {departments.map((department) => (
                <option
                  key={department}
                  value={department}
                >
                  {department}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section style={styles.tableSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                AI Symptom Reports
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredReports.length} report(s)
                found
              </p>
            </div>

            <span style={styles.sectionIcon}>
              🧠
            </span>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p style={styles.loadingText}>
                Loading AI reports...
              </p>
            </div>
          ) : filteredReports.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>
                🤖
              </span>

              <h3 style={styles.emptyTitle}>
                No AI reports found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search or filter
                values.
              </p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>
                      Patient
                    </th>

                    <th style={styles.tableHeader}>
                      Symptoms
                    </th>

                    <th style={styles.tableHeader}>
                      Patient Details
                    </th>

                    <th style={styles.tableHeader}>
                      Department
                    </th>

                    <th style={styles.tableHeader}>
                      Urgency
                    </th>

                    <th style={styles.tableHeader}>
                      Created On
                    </th>

                    <th style={styles.tableHeader}>
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report._id}>
                      <td style={styles.tableCell}>
                        <div style={styles.personCell}>
                          <div style={styles.patientAvatar}>
                            {(report.patient?.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p style={styles.personName}>
                              {report.patient?.name ||
                                "Unknown Patient"}
                            </p>

                            <p style={styles.personEmail}>
                              {report.patient?.email ||
                                "Email unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {report.symptoms ||
                            "Not provided"}
                        </p>

                        <p style={styles.secondaryText}>
                          Duration:{" "}
                          {report.duration
                            ? `${report.duration} day(s)`
                            : "Not available"}
                        </p>

                        <p style={styles.secondaryText}>
                          Severity:{" "}
                          {report.severity ||
                            "Not available"}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          Age: {report.age || "N/A"}
                        </p>

                        <p style={styles.secondaryText}>
                          Gender:{" "}
                          {report.gender || "N/A"}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <span
                          style={
                            styles.departmentBadge
                          }
                        >
                          {report.department ||
                            "Not assigned"}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span
                          style={getUrgencyStyle(
                            report.urgency
                          )}
                        >
                          {report.urgency || "Low"}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {formatDate(
                            report.createdAt
                          )}
                        </p>

                        <p style={styles.secondaryText}>
                          {formatDateTime(
                            report.createdAt
                          )}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <div style={styles.actionArea}>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedReport(report)
                            }
                            style={styles.viewButton}
                          >
                            👁 View
                          </button>

                          <button
                            type="button"
                            disabled={
                              actionLoadingId === report._id
                            }
                            onClick={() =>
                              handleDelete(report)
                            }
                            style={styles.deleteButton}
                          >
                            {actionLoadingId === report._id
                              ? "Deleting..."
                              : "🗑 Delete"}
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

      {selectedReport && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  AI Symptom Analysis
                </h2>

                <p style={styles.modalSubtitle}>
                  Complete AI-generated healthcare
                  assessment
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedReport(null)
                }
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <section style={styles.patientProfileCard}>
              <div style={styles.largeAvatar}>
                {(selectedReport.patient?.name || "P")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3 style={styles.profileName}>
                  {selectedReport.patient?.name ||
                    "Unknown Patient"}
                </h3>

                <p style={styles.profileEmail}>
                  {selectedReport.patient?.email ||
                    "Email unavailable"}
                </p>

                <p style={styles.profileDate}>
                  Analysed on{" "}
                  {formatDateTime(
                    selectedReport.createdAt
                  )}
                </p>
              </div>
            </section>

            <div style={styles.detailsGrid}>
              <DetailCard
                label="Age"
                value={selectedReport.age}
              />

              <DetailCard
                label="Gender"
                value={selectedReport.gender}
              />

              <DetailCard
                label="Duration"
                value={`${selectedReport.duration || 0} day(s)`}
              />

              <DetailCard
                label="Severity"
                value={selectedReport.severity}
              />

              <DetailCard
                label="Department"
                value={selectedReport.department}
              />

              <DetailCard
                label="Urgency"
                value={selectedReport.urgency}
              />
            </div>

            <ReportSection
              title="Symptoms"
              icon="🤒"
            >
              <p style={styles.reportParagraph}>
                {selectedReport.symptoms ||
                  "No symptoms provided."}
              </p>
            </ReportSection>

            <ReportSection
              title="Additional Information"
              icon="📝"
            >
              <p style={styles.reportParagraph}>
                {selectedReport.additionalInformation ||
                  "No additional information provided."}
              </p>
            </ReportSection>

            <ReportSection
              title="AI Summary"
              icon="🤖"
            >
              <p style={styles.reportParagraph}>
                {selectedReport.summary ||
                  "Summary unavailable."}
              </p>
            </ReportSection>

            <ReportSection
              title="Possible Conditions"
              icon="🩺"
            >
              <ListItems
                items={
                  selectedReport.possibleConditions
                }
                emptyText="No possible conditions available."
              />
            </ReportSection>

            <ReportSection
              title="Recommendations"
              icon="✅"
            >
              <ListItems
                items={
                  selectedReport.recommendations
                }
                emptyText="No recommendations available."
              />
            </ReportSection>

            <ReportSection
              title="Warning Signs"
              icon="⚠️"
            >
              <ListItems
                items={selectedReport.warningSigns}
                emptyText="No warning signs available."
                warning
              />
            </ReportSection>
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

const DetailCard = ({ label, value }) => {
  return (
    <div style={styles.detailCard}>
      <span style={styles.detailLabel}>
        {label}
      </span>

      <strong style={styles.detailValue}>
        {value || "Not available"}
      </strong>
    </div>
  );
};

const ReportSection = ({
  title,
  icon,
  children,
}) => {
  return (
    <section style={styles.reportSection}>
      <h3 style={styles.reportTitle}>
        <span>{icon}</span>
        {title}
      </h3>

      {children}
    </section>
  );
};

const ListItems = ({
  items,
  emptyText,
  warning = false,
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p style={styles.reportParagraph}>
        {emptyText}
      </p>
    );
  }

  return (
    <div style={styles.listContainer}>
      {items.map((item, index) => (
        <div
          key={`${item}-${index}`}
          style={{
            ...styles.listItem,
            backgroundColor: warning
              ? "#fff7ed"
              : "#f8fafc",
            borderColor: warning
              ? "#fed7aa"
              : "#e2e8f0",
          }}
        >
          <span>{warning ? "⚠️" : "✓"}</span>
          <span>{item}</span>
        </div>
      ))}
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
    backgroundColor: "#ede9fe",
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
      "linear-gradient(135deg, #172554 0%, #4f46e5 55%, #7c3aed 100%)",
    color: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow:
      "0 16px 35px rgba(79,70,229,0.22)",
  },

  heroLabel: {
    margin: "0 0 8px",
    color: "#c4b5fd",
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
    color: "#ede9fe",
    lineHeight: "1.7",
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
      "minmax(280px, 1fr) minmax(180px, 260px) minmax(180px, 300px)",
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
    backgroundColor: "#ede9fe",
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
    minWidth: "1200px",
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

  personCell: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  patientAvatar: {
    width: "43px",
    height: "43px",
    minWidth: "43px",
    borderRadius: "50%",
    backgroundColor: "#ede9fe",
    color: "#6d28d9",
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
  },

  departmentBadge: {
    display: "inline-block",
    padding: "8px 11px",
    borderRadius: "999px",
    backgroundColor: "#e0e7ff",
    color: "#4338ca",
    fontSize: "11px",
    fontWeight: "800",
  },

  urgencyBadge: {
    display: "inline-block",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  actionArea: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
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
    border: "4px solid #ede9fe",
    borderTop: "4px solid #7c3aed",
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
    maxWidth: "950px",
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

  patientProfileCard: {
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
    backgroundColor: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "28px",
    fontWeight: "900",
  },

  profileName: {
    margin: 0,
    color: "#172554",
    fontSize: "22px",
  },

  profileEmail: {
    margin: "6px 0 0",
    color: "#64748b",
  },

  profileDate: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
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

  reportSection: {
    marginTop: "22px",
  },

  reportTitle: {
    margin: "0 0 10px",
    color: "#172554",
    fontSize: "17px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  reportParagraph: {
    margin: 0,
    padding: "15px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    lineHeight: "1.7",
  },

  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "9px",
  },

  listItem: {
    padding: "13px",
    borderRadius: "11px",
    border: "1px solid",
    color: "#475569",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    lineHeight: "1.6",
  },
};

export default AIReportManagement;