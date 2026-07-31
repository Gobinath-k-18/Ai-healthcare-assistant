import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  RefreshCw,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";

import api from "../../services/api";
import "./SymptomHistory.css";

const SymptomHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/ai/symptom-history");

      setHistory(response.data.history || []);
    } catch (err) {
      console.error("Symptom history fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load symptom analysis history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this symptom report?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/ai/symptom-history/${id}`);

      setHistory((previousHistory) =>
        previousHistory.filter((report) => report._id !== id)
      );

      if (expandedId === id) {
        setExpandedId(null);
      }
    } catch (err) {
      console.error("Delete symptom report error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to delete the symptom report."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const toggleReport = (id) => {
    setExpandedId((currentId) =>
      currentId === id ? null : id
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUrgencyClass = (urgency) => {
    const value = urgency?.toLowerCase();

    if (value === "high") {
      return "urgency-badge urgency-high";
    }

    if (value === "medium") {
      return "urgency-badge urgency-medium";
    }

    return "urgency-badge urgency-low";
  };

  if (loading) {
    return (
      <div className="history-loading-page">
        <div className="history-loader" />
        <p>Loading symptom history...</p>
      </div>
    );
  }

  return (
    <main className="history-page">
      <div className="history-container">
        <header className="history-header">
          <div className="history-header-icon">
            <Activity size={30} />
          </div>

          <div className="history-header-content">
            <p className="history-label">
              AI Healthcare Assistant
            </p>

            <h1>Symptom Analysis History</h1>

            <p className="history-description">
              View and manage your previous AI symptom analysis
              reports.
            </p>
          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={fetchHistory}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </header>

        <section className="history-stat-card">
          <div className="history-stat-icon">
            <FileText size={24} />
          </div>

          <div>
            <span className="history-stat-number">
              {history.length}
            </span>
            <span className="history-stat-text">
              Total AI Reports
            </span>
          </div>
        </section>

        {error && (
          <div className="history-error">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}

        {!error && history.length === 0 && (
          <section className="history-empty">
            <div className="history-empty-icon">
              <FileText size={42} />
            </div>

            <h2>No symptom reports found</h2>

            <p>
              Complete an AI symptom analysis to generate your first
              report.
            </p>
          </section>
        )}

        <section className="history-list">
          {history.map((report) => {
            const isExpanded = expandedId === report._id;

            return (
              <article
                key={report._id}
                className="history-report-card"
              >
                <div className="report-main">
                  <div className="report-top-row">
                    <div className="report-title-section">
                      <div className="report-badges">
                        <span
                          className={getUrgencyClass(
                            report.urgency
                          )}
                        >
                          {report.urgency || "Low"} Urgency
                        </span>

                        <span className="severity-badge">
                          {report.severity || "Not provided"}{" "}
                          Severity
                        </span>
                      </div>

                      <h2>
                        {report.symptoms ||
                          "Symptoms not provided"}
                      </h2>

                      <p className="report-summary-preview">
                        {report.summary ||
                          "AI symptom analysis report"}
                      </p>
                    </div>

                    <div className="report-actions">
                      <button
                        type="button"
                        className="details-button"
                        onClick={() =>
                          toggleReport(report._id)
                        }
                      >
                        {isExpanded ? (
                          <>
                            Hide Details
                            <ChevronUp size={18} />
                          </>
                        ) : (
                          <>
                            View Details
                            <ChevronDown size={18} />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          handleDelete(report._id)
                        }
                        disabled={deletingId === report._id}
                        title="Delete report"
                      >
                        <Trash2 size={18} />

                        {deletingId === report._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>

                  <div className="report-meta-grid">
                    <div className="report-meta-item">
                      <Stethoscope size={19} />

                      <div>
                        <span className="meta-label">
                          Department
                        </span>

                        <span className="meta-value">
                          {report.department ||
                            "General Medicine"}
                        </span>
                      </div>
                    </div>

                    <div className="report-meta-item">
                      <CalendarDays size={19} />

                      <div>
                        <span className="meta-label">
                          Analysis Date
                        </span>

                        <span className="meta-value">
                          {formatDate(report.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="report-meta-item">
                      <Clock size={19} />

                      <div>
                        <span className="meta-label">
                          Analysis Time
                        </span>

                        <span className="meta-value">
                          {formatTime(report.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="report-details">
                    <div className="details-grid">
                      <DetailSection
                        title="Patient Information"
                        icon={<UserRound size={20} />}
                      >
                        <div className="patient-info-grid">
                          <InfoRow
                            label="Age"
                            value={
                              report.age
                                ? `${report.age} years`
                                : "Not provided"
                            }
                          />

                          <InfoRow
                            label="Gender"
                            value={report.gender}
                          />

                          <InfoRow
                            label="Duration"
                            value={report.duration}
                          />

                          <InfoRow
                            label="Severity"
                            value={report.severity}
                          />
                        </div>
                      </DetailSection>

                      <DetailSection
                        title="Recommended Department"
                        icon={<Stethoscope size={20} />}
                      >
                        <div className="department-box">
                          <Stethoscope size={24} />

                          <span>
                            {report.department ||
                              "General Medicine"}
                          </span>
                        </div>
                      </DetailSection>

                      <DetailSection title="Possible Conditions">
                        <ReportList
                          items={report.possibleConditions}
                          emptyMessage="No possible conditions provided."
                        />
                      </DetailSection>

                      <DetailSection title="Recommendations">
                        <ReportList
                          items={report.recommendations}
                          emptyMessage="No recommendations provided."
                        />
                      </DetailSection>

                      <DetailSection
                        title="Warning Signs"
                        icon={
                          <AlertTriangle size={20} />
                        }
                        warning
                      >
                        <ReportList
                          items={report.warningSigns}
                          emptyMessage="No warning signs provided."
                          warning
                        />
                      </DetailSection>

                      <DetailSection title="AI Summary">
                        <p className="details-paragraph">
                          {report.summary ||
                            "No summary available."}
                        </p>
                      </DetailSection>
                    </div>

                    {report.additionalInformation && (
                      <div className="additional-info-box">
                        <h3>Additional Information</h3>

                        <p>
                          {report.additionalInformation}
                        </p>
                      </div>
                    )}

                    <div className="medical-warning">
                      <AlertTriangle size={21} />

                      <p>
                        This AI-generated report is for preliminary
                        guidance only. It is not a final medical
                        diagnosis. Please consult a qualified doctor
                        for proper examination and treatment.
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
};

const DetailSection = ({
  title,
  icon,
  children,
  warning = false,
}) => {
  return (
    <section
      className={`detail-section ${
        warning ? "warning-section" : ""
      }`}
    >
      <div className="detail-section-title">
        {icon}
        <h3>{title}</h3>
      </div>

      {children}
    </section>
  );
};

const InfoRow = ({ label, value }) => {
  return (
    <div className="patient-info-row">
      <span>{label}</span>

      <strong className="capitalize-text">
        {value || "Not provided"}
      </strong>
    </div>
  );
};

const ReportList = ({
  items,
  emptyMessage,
  warning = false,
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="empty-list-text">{emptyMessage}</p>;
  }

  return (
    <ul
      className={`report-detail-list ${
        warning ? "warning-list" : ""
      }`}
    >
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>
          <span className="list-dot" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};

export default SymptomHistory;