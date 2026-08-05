import { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  RefreshCw,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import api from "../../services/api";
import "./SymptomHistory.css";

const SymptomHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/ai/symptom-history"
      );

      setHistory(
        Array.isArray(response.data?.history)
          ? response.data.history
          : []
      );
    } catch (error) {
      console.error(
        "Symptom history fetch error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load symptom analysis history."
      );

      setHistory([]);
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

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);

      await api.delete(
        `/ai/symptom-history/${id}`
      );

      setHistory((previousHistory) =>
        previousHistory.filter(
          (report) => report._id !== id
        )
      );

      if (expandedId === id) {
        setExpandedId(null);
      }
    } catch (error) {
      console.error(
        "Delete symptom report error:",
        error.response?.data ||
          error.message
      );

      window.alert(
        error.response?.data?.message ||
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

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatTime = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  const getUrgencyClass = (urgency) => {
    const value =
      urgency?.toLowerCase();

    if (
      value === "high" ||
      value === "critical" ||
      value === "emergency"
    ) {
      return "urgency-badge urgency-high";
    }

    if (
      value === "medium" ||
      value === "moderate"
    ) {
      return "urgency-badge urgency-medium";
    }

    return "urgency-badge urgency-low";
  };

  const normalizeList = (items) => {
    if (!items) {
      return [];
    }

    if (Array.isArray(items)) {
      return items.filter(Boolean);
    }

    return [String(items)];
  };

  const createPdfFileName = (report) => {
    const reportDate = report.createdAt
      ? new Date(report.createdAt)
          .toISOString()
          .split("T")[0]
      : new Date()
          .toISOString()
          .split("T")[0];

    return `AI_Healthcare_Report_${reportDate}_${report._id}.pdf`;
  };

  const addWrappedText = ({
    doc,
    text,
    x,
    y,
    maxWidth,
    lineHeight = 6,
    fontSize = 10,
    color = [51, 65, 85],
  }) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);

    const safeText =
      text || "Not available";

    const lines = doc.splitTextToSize(
      safeText,
      maxWidth
    );

    doc.text(lines, x, y);

    return y + lines.length * lineHeight;
  };

  const downloadPDF = async (report) => {
    try {
      setDownloadingId(report._id);

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth =
        doc.internal.pageSize.getWidth();

      const pageHeight =
        doc.internal.pageSize.getHeight();

      const margin = 14;
      const contentWidth =
        pageWidth - margin * 2;

      doc.setFillColor(37, 99, 235);
      doc.rect(
        0,
        0,
        pageWidth,
        38,
        "F"
      );

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(21);
      doc.setFont(
        "helvetica",
        "bold"
      );

      doc.text(
        "AI Healthcare Report",
        margin,
        17
      );

      doc.setFontSize(10);
      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.text(
        "AI Symptom Analysis and Preliminary Healthcare Guidance",
        margin,
        25
      );

      doc.setFontSize(8.5);

      doc.text(
        `Report ID: ${report._id}`,
        margin,
        32
      );

      doc.text(
        `Generated: ${new Date().toLocaleString(
          "en-IN"
        )}`,
        pageWidth - margin,
        32,
        {
          align: "right",
        }
      );

      let currentY = 47;

      doc.setTextColor(23, 37, 84);
      doc.setFontSize(14);
      doc.setFont(
        "helvetica",
        "bold"
      );

      doc.text(
        "Patient and Analysis Information",
        margin,
        currentY
      );

      currentY += 5;

      autoTable(doc, {
        startY: currentY,

        margin: {
          left: margin,
          right: margin,
        },

        theme: "grid",

        head: [
          [
            "Field",
            "Information",
          ],
        ],

        body: [
          [
            "Symptoms",
            report.symptoms ||
              "Not provided",
          ],
          [
            "Age",
            report.age
              ? `${report.age} years`
              : "Not provided",
          ],
          [
            "Gender",
            report.gender ||
              "Not provided",
          ],
          [
            "Duration",
            report.duration ||
              "Not provided",
          ],
          [
            "Severity",
            report.severity ||
              "Not provided",
          ],
          [
            "Suggested Department",
            report.department ||
              "General Medicine",
          ],
          [
            "Urgency",
            report.urgency ||
              "Low",
          ],
          [
            "Analysis Date",
            formatDate(
              report.createdAt
            ),
          ],
          [
            "Analysis Time",
            formatTime(
              report.createdAt
            ),
          ],
        ],

        styles: {
          fontSize: 9,
          cellPadding: 3,
          textColor: [
            51,
            65,
            85,
          ],
          lineColor: [
            226,
            232,
            240,
          ],
          lineWidth: 0.25,
          overflow: "linebreak",
          valign: "top",
        },

        headStyles: {
          fillColor: [
            30,
            58,
            138,
          ],
          textColor: [
            255,
            255,
            255,
          ],
          fontStyle: "bold",
        },

        columnStyles: {
          0: {
            cellWidth: 48,
            fontStyle: "bold",
            fillColor: [
              248,
              250,
              252,
            ],
          },

          1: {
            cellWidth:
              contentWidth - 48,
          },
        },
      });

      currentY =
        doc.lastAutoTable.finalY + 10;

      const possibleConditions =
        normalizeList(
          report.possibleConditions
        );

      const recommendations =
        normalizeList(
          report.recommendations
        );

      const warningSigns =
        normalizeList(
          report.warningSigns
        );

      const ensurePageSpace = (
        requiredSpace = 35
      ) => {
        if (
          currentY + requiredSpace >
          pageHeight - 18
        ) {
          doc.addPage();
          currentY = 18;
        }
      };

      const addSectionTitle = (
        title,
        color = [30, 58, 138]
      ) => {
        ensurePageSpace(15);

        doc.setFontSize(13);
        doc.setFont(
          "helvetica",
          "bold"
        );
        doc.setTextColor(...color);

        doc.text(
          title,
          margin,
          currentY
        );

        currentY += 7;
      };

      const addBulletList = (
        items,
        emptyMessage
      ) => {
        const finalItems =
          items.length > 0
            ? items
            : [emptyMessage];

        doc.setFontSize(10);
        doc.setFont(
          "helvetica",
          "normal"
        );
        doc.setTextColor(
          51,
          65,
          85
        );

        finalItems.forEach(
          (item) => {
            const bulletText =
              `• ${item}`;

            const lines =
              doc.splitTextToSize(
                bulletText,
                contentWidth
              );

            const requiredHeight =
              lines.length * 5.5 + 3;

            ensurePageSpace(
              requiredHeight
            );

            doc.text(
              lines,
              margin,
              currentY
            );

            currentY +=
              lines.length * 5.5 +
              3;
          }
        );

        currentY += 2;
      };

      addSectionTitle(
        "Possible Conditions"
      );

      addBulletList(
        possibleConditions,
        "No possible conditions provided."
      );

      addSectionTitle(
        "Recommendations",
        [5, 150, 105]
      );

      addBulletList(
        recommendations,
        "No recommendations provided."
      );

      addSectionTitle(
        "Warning Signs",
        [190, 24, 93]
      );

      addBulletList(
        warningSigns,
        "No warning signs provided."
      );

      if (
        report.additionalInformation
      ) {
        addSectionTitle(
          "Additional Information"
        );

        currentY = addWrappedText({
          doc,
          text:
            report.additionalInformation,
          x: margin,
          y: currentY,
          maxWidth: contentWidth,
          fontSize: 10,
        });

        currentY += 5;
      }

      addSectionTitle(
        "AI Summary"
      );

      currentY = addWrappedText({
        doc,
        text:
          report.summary ||
          "No summary available.",
        x: margin,
        y: currentY,
        maxWidth: contentWidth,
        fontSize: 10,
      });

      currentY += 8;

      ensurePageSpace(36);

      doc.setFillColor(
        255,
        247,
        237
      );

      doc.setDrawColor(
        251,
        146,
        60
      );

      doc.roundedRect(
        margin,
        currentY,
        contentWidth,
        29,
        3,
        3,
        "FD"
      );

      doc.setFontSize(10);
      doc.setFont(
        "helvetica",
        "bold"
      );
      doc.setTextColor(
        154,
        52,
        18
      );

      doc.text(
        "Medical Disclaimer",
        margin + 5,
        currentY + 7
      );

      doc.setFont(
        "helvetica",
        "normal"
      );

      const disclaimer =
        "This AI-generated report is for preliminary guidance only. It is not a final medical diagnosis. Please consult a qualified doctor for proper examination and treatment.";

      const disclaimerLines =
        doc.splitTextToSize(
          disclaimer,
          contentWidth - 10
        );

      doc.text(
        disclaimerLines,
        margin + 5,
        currentY + 14
      );

      const totalPages =
        doc.getNumberOfPages();

      for (
        let pageNumber = 1;
        pageNumber <= totalPages;
        pageNumber += 1
      ) {
        doc.setPage(pageNumber);

        doc.setDrawColor(
          226,
          232,
          240
        );

        doc.line(
          margin,
          pageHeight - 13,
          pageWidth - margin,
          pageHeight - 13
        );

        doc.setFontSize(8);
        doc.setTextColor(
          100,
          116,
          139
        );

        doc.text(
          "AI Healthcare Assistant",
          margin,
          pageHeight - 7
        );

        doc.text(
          `Page ${pageNumber} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 7,
          {
            align: "right",
          }
        );
      }

      doc.save(
        createPdfFileName(report)
      );
    } catch (error) {
      console.error(
        "PDF download error:",
        error
      );

      window.alert(
        "Unable to generate the PDF report."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="history-loading-page">
        <div className="history-loader" />

        <p>
          Loading symptom history...
        </p>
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

            <h1>
              Symptom Analysis History
            </h1>

            <p className="history-description">
              View, download and manage your
              previous AI symptom analysis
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

        {!error &&
          history.length === 0 && (
            <section className="history-empty">
              <div className="history-empty-icon">
                <FileText size={42} />
              </div>

              <h2>
                No symptom reports found
              </h2>

              <p>
                Complete an AI symptom
                analysis to generate your
                first report.
              </p>
            </section>
          )}

        <section className="history-list">
          {history.map((report) => {
            const isExpanded =
              expandedId === report._id;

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
                          {report.urgency ||
                            "Low"}{" "}
                          Urgency
                        </span>

                        <span className="severity-badge">
                          {report.severity ||
                            "Not provided"}{" "}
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
                          toggleReport(
                            report._id
                          )
                        }
                      >
                        {isExpanded ? (
                          <>
                            Hide Details
                            <ChevronUp
                              size={18}
                            />
                          </>
                        ) : (
                          <>
                            View Details
                            <ChevronDown
                              size={18}
                            />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="details-button"
                        onClick={() =>
                          downloadPDF(report)
                        }
                        disabled={
                          downloadingId ===
                          report._id
                        }
                        title="Download PDF"
                      >
                        <Download size={18} />

                        {downloadingId ===
                        report._id
                          ? "Generating..."
                          : "Download PDF"}
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          handleDelete(
                            report._id
                          )
                        }
                        disabled={
                          deletingId ===
                          report._id
                        }
                        title="Delete report"
                      >
                        <Trash2 size={18} />

                        {deletingId ===
                        report._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>

                  <div className="report-meta-grid">
                    <div className="report-meta-item">
                      <Stethoscope
                        size={19}
                      />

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
                      <CalendarDays
                        size={19}
                      />

                      <div>
                        <span className="meta-label">
                          Analysis Date
                        </span>

                        <span className="meta-value">
                          {formatDate(
                            report.createdAt
                          )}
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
                          {formatTime(
                            report.createdAt
                          )}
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
                        icon={
                          <UserRound
                            size={20}
                          />
                        }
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
                            value={
                              report.gender
                            }
                          />

                          <InfoRow
                            label="Duration"
                            value={
                              report.duration
                            }
                          />

                          <InfoRow
                            label="Severity"
                            value={
                              report.severity
                            }
                          />
                        </div>
                      </DetailSection>

                      <DetailSection
                        title="Recommended Department"
                        icon={
                          <Stethoscope
                            size={20}
                          />
                        }
                      >
                        <div className="department-box">
                          <Stethoscope
                            size={24}
                          />

                          <span>
                            {report.department ||
                              "General Medicine"}
                          </span>
                        </div>
                      </DetailSection>

                      <DetailSection title="Possible Conditions">
                        <ReportList
                          items={
                            report.possibleConditions
                          }
                          emptyMessage="No possible conditions provided."
                        />
                      </DetailSection>

                      <DetailSection title="Recommendations">
                        <ReportList
                          items={
                            report.recommendations
                          }
                          emptyMessage="No recommendations provided."
                        />
                      </DetailSection>

                      <DetailSection
                        title="Warning Signs"
                        icon={
                          <AlertTriangle
                            size={20}
                          />
                        }
                        warning
                      >
                        <ReportList
                          items={
                            report.warningSigns
                          }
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
                        <h3>
                          Additional Information
                        </h3>

                        <p>
                          {
                            report.additionalInformation
                          }
                        </p>
                      </div>
                    )}

                    <div className="medical-warning">
                      <AlertTriangle
                        size={21}
                      />

                      <p>
                        This AI-generated report
                        is for preliminary
                        guidance only. It is not
                        a final medical
                        diagnosis. Please
                        consult a qualified
                        doctor for proper
                        examination and
                        treatment.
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
        warning
          ? "warning-section"
          : ""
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

const InfoRow = ({
  label,
  value,
}) => {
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
  if (
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return (
      <p className="empty-list-text">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul
      className={`report-detail-list ${
        warning
          ? "warning-list"
          : ""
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