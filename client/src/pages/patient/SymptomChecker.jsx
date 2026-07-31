import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const SymptomChecker = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    symptoms: "",
    age: "",
    gender: "",
    duration: "",
    severity: "moderate",
    additionalInformation: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!formData.symptoms.trim()) {
      setError("Please enter your symptoms.");
      return;
    }

    if (!formData.age) {
      setError("Please enter your age.");
      return;
    }

    if (!formData.gender) {
      setError("Please select your gender.");
      return;
    }

    if (!formData.duration.trim()) {
      setError("Please enter symptom duration.");
      return;
    }

    try {
      setLoading(true);

      /*
        IMPORTANT:
        Backend route different-na indha endpoint mattum change pannunga.
      */
     const response = await api.post(
  "/ai/symptom-check",
  formData
);

      setResult(
        response.data?.analysis ||
          response.data?.result ||
          response.data
      );
    } catch (err) {
      console.error(
        "Symptom analysis error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to analyse symptoms. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      symptoms: "",
      age: "",
      gender: "",
      duration: "",
      severity: "moderate",
      additionalInformation: "",
    });

    setResult(null);
    setError("");
  };

  const getUrgencyStyle = (urgency) => {
    const level = urgency?.toLowerCase();

    if (
      level === "emergency" ||
      level === "critical" ||
      level === "high"
    ) {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    if (
      level === "moderate" ||
      level === "medium"
    ) {
      return {
        backgroundColor: "#fef3c7",
        color: "#92400e",
      };
    }

    return {
      backgroundColor: "#dcfce7",
      color: "#166534",
    };
  };

  const renderList = (items) => {
    if (!items) {
      return null;
    }

    const list = Array.isArray(items)
      ? items
      : [items];

    return (
      <ul style={styles.list}>
        {list.map((item, index) => (
          <li key={`${item}-${index}`} style={styles.listItem}>
            {item}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.headerLabel}>
            AI Healthcare Assistant
          </p>

          <h1 style={styles.headerTitle}>
            AI Symptom Checker
          </h1>

          <p style={styles.headerText}>
            Enter your symptoms to receive preliminary
            healthcare guidance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/patient-dashboard")}
          style={styles.dashboardButton}
        >
          Back to Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.warningCard}>
          <div style={styles.warningIcon}>⚠️</div>

          <div>
            <h3 style={styles.warningTitle}>
              Medical Disclaimer
            </h3>

            <p style={styles.warningText}>
              This AI symptom checker provides preliminary
              guidance only. It does not replace professional
              medical diagnosis. For severe or emergency
              symptoms, contact a hospital immediately.
            </p>
          </div>
        </section>

        <div style={styles.contentGrid}>
          <section style={styles.formCard}>
            <div style={styles.cardHeader}>
              <div>
                <h2 style={styles.cardTitle}>
                  Describe Your Symptoms
                </h2>

                <p style={styles.cardSubtitle}>
                  Provide complete information for better
                  preliminary guidance.
                </p>
              </div>

              <div style={styles.aiIcon}>🤖</div>
            </div>

            {error && (
              <div style={styles.errorMessage}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label
                  htmlFor="symptoms"
                  style={styles.label}
                >
                  Symptoms *
                </label>

                <textarea
                  id="symptoms"
                  name="symptoms"
                  rows="5"
                  value={formData.symptoms}
                  onChange={handleChange}
                  placeholder="Example: I have fever, headache, body pain and cough..."
                  style={styles.textarea}
                />
              </div>

              <div style={styles.twoColumnGrid}>
                <div style={styles.formGroup}>
                  <label
                    htmlFor="age"
                    style={styles.label}
                  >
                    Age *
                  </label>

                  <input
                    id="age"
                    type="number"
                    name="age"
                    min="1"
                    max="120"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label
                    htmlFor="gender"
                    style={styles.label}
                  >
                    Gender *
                  </label>

                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    style={styles.input}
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
              </div>

              <div style={styles.twoColumnGrid}>
                <div style={styles.formGroup}>
                  <label
                    htmlFor="duration"
                    style={styles.label}
                  >
                    Symptom Duration *
                  </label>

                  <input
                    id="duration"
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="Example: 2 days"
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label
                    htmlFor="severity"
                    style={styles.label}
                  >
                    Severity
                  </label>

                  <select
                    id="severity"
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="mild">Mild</option>
                    <option value="moderate">
                      Moderate
                    </option>
                    <option value="severe">
                      Severe
                    </option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label
                  htmlFor="additionalInformation"
                  style={styles.label}
                >
                  Additional Information
                </label>

                <textarea
                  id="additionalInformation"
                  name="additionalInformation"
                  rows="3"
                  value={
                    formData.additionalInformation
                  }
                  onChange={handleChange}
                  placeholder="Mention existing diseases, medicines, allergies or other information..."
                  style={styles.textarea}
                />
              </div>

              <div style={styles.buttonGroup}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    ...styles.analyseButton,
                    opacity: loading ? 0.7 : 1,
                    cursor: loading
                      ? "not-allowed"
                      : "pointer",
                  }}
                >
                  {loading
                    ? "AI is Analysing..."
                    : "Analyse Symptoms"}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  style={styles.resetButton}
                >
                  Reset
                </button>
              </div>
            </form>
          </section>

          <section style={styles.resultCard}>
            {!result ? (
              <div style={styles.emptyResult}>
                <div style={styles.emptyIcon}>🩺</div>

                <h2 style={styles.emptyTitle}>
                  Your AI Guidance Will Appear Here
                </h2>

                <p style={styles.emptyText}>
                  Fill in your symptom details and click
                  Analyse Symptoms.
                </p>
              </div>
            ) : (
              <div>
                <div style={styles.resultHeader}>
                  <div>
                    <p style={styles.resultLabel}>
                      AI Preliminary Analysis
                    </p>

                    <h2 style={styles.resultTitle}>
                      Healthcare Guidance
                    </h2>
                  </div>

                  {result.urgency && (
                    <span
                      style={{
                        ...styles.urgencyBadge,
                        ...getUrgencyStyle(
                          result.urgency
                        ),
                      }}
                    >
                      {result.urgency}
                    </span>
                  )}
                </div>

                <div style={styles.resultSection}>
                  <span style={styles.resultSectionLabel}>
                    Suggested Department
                  </span>

                  <h3 style={styles.department}>
                    {result.department ||
                      result.suggestedDepartment ||
                      "General Medicine"}
                  </h3>
                </div>

                {(result.possibleConditions ||
                  result.possibleCondition) && (
                  <div style={styles.resultSection}>
                    <h3 style={styles.resultHeading}>
                      Possible Conditions
                    </h3>

                    {renderList(
                      result.possibleConditions ||
                        result.possibleCondition
                    )}
                  </div>
                )}

                {(result.recommendations ||
                  result.guidance ||
                  result.advice) && (
                  <div style={styles.resultSection}>
                    <h3 style={styles.resultHeading}>
                      Recommendations
                    </h3>

                    {renderList(
                      result.recommendations ||
                        result.guidance ||
                        result.advice
                    )}
                  </div>
                )}

                {(result.warningSigns ||
                  result.redFlags) && (
                  <div style={styles.warningResult}>
                    <h3 style={styles.warningResultTitle}>
                      Warning Signs
                    </h3>

                    {renderList(
                      result.warningSigns ||
                        result.redFlags
                    )}
                  </div>
                )}

                {result.summary && (
                  <div style={styles.resultSection}>
                    <h3 style={styles.resultHeading}>
                      Summary
                    </h3>

                    <p style={styles.summaryText}>
                      {result.summary}
                    </p>
                  </div>
                )}

                <div style={styles.resultActions}>
                  <button
                    type="button"
                    onClick={() => navigate("/doctors")}
                    style={styles.doctorButton}
                  >
                    Find Doctors
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/blood-donors")
                    }
                    style={styles.bloodButton}
                  >
                    Find Blood Donors
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    padding: "38px 7%",
    color: "#ffffff",
    background:
      "linear-gradient(135deg, #1e3a8a, #2563eb, #4f46e5)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  headerLabel: {
    margin: 0,
    color: "#bfdbfe",
    fontSize: "13px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  headerTitle: {
    margin: "8px 0 0",
    fontSize: "36px",
  },

  headerText: {
    margin: "10px 0 0",
    color: "#dbeafe",
    lineHeight: "1.6",
  },

  dashboardButton: {
    border: "1px solid rgba(255,255,255,0.5)",
    borderRadius: "10px",
    padding: "11px 16px",
    backgroundColor: "rgba(255,255,255,0.12)",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "28px 20px 60px",
    boxSizing: "border-box",
  },

  warningCard: {
    padding: "17px",
    borderRadius: "14px",
    backgroundColor: "#fff7ed",
    border: "1px solid #fed7aa",
    display: "flex",
    gap: "14px",
    alignItems: "flex-start",
  },

  warningIcon: {
    fontSize: "25px",
  },

  warningTitle: {
    margin: 0,
    color: "#9a3412",
    fontSize: "16px",
  },

  warningText: {
    margin: "6px 0 0",
    color: "#7c2d12",
    fontSize: "13px",
    lineHeight: "1.6",
  },

  contentGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "22px",
    marginTop: "22px",
    alignItems: "start",
  },

  formCard: {
    padding: "25px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15, 23, 42, 0.07)",
  },

  resultCard: {
    minHeight: "600px",
    padding: "25px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15, 23, 42, 0.07)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "15px",
    alignItems: "center",
    marginBottom: "22px",
  },

  cardTitle: {
    margin: 0,
    fontSize: "23px",
  },

  cardSubtitle: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.5",
  },

  aiIcon: {
    width: "50px",
    height: "50px",
    minWidth: "50px",
    borderRadius: "14px",
    backgroundColor: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
  },

  errorMessage: {
    marginBottom: "17px",
    padding: "13px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: "600",
    fontSize: "14px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "17px",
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
    padding: "12px 13px",
    color: "#0f172a",
    backgroundColor: "#ffffff",
    fontSize: "14px",
    outline: "none",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px 13px",
    color: "#0f172a",
    backgroundColor: "#ffffff",
    fontSize: "14px",
    lineHeight: "1.6",
    fontFamily: "Arial, sans-serif",
    resize: "vertical",
    outline: "none",
  },

  twoColumnGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
  },

  buttonGroup: {
    display: "flex",
    gap: "11px",
    flexWrap: "wrap",
  },

  analyseButton: {
    flex: 1,
    minWidth: "180px",
    border: "none",
    borderRadius: "10px",
    padding: "12px 18px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "700",
  },

  resetButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px 18px",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },

  emptyResult: {
    minHeight: "550px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "55px",
  },

  emptyTitle: {
    margin: "18px 0 8px",
    fontSize: "21px",
  },

  emptyText: {
    margin: 0,
    maxWidth: "360px",
    color: "#64748b",
    lineHeight: "1.6",
  },

  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    marginBottom: "22px",
  },

  resultLabel: {
    margin: 0,
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },

  resultTitle: {
    margin: "7px 0 0",
    fontSize: "24px",
  },

  urgencyBadge: {
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  resultSection: {
    marginTop: "18px",
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  resultSectionLabel: {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  department: {
    margin: "8px 0 0",
    color: "#1d4ed8",
    fontSize: "21px",
  },

  resultHeading: {
    margin: 0,
    fontSize: "16px",
  },

  list: {
    margin: "11px 0 0",
    paddingLeft: "20px",
    color: "#334155",
  },

  listItem: {
    marginBottom: "8px",
    lineHeight: "1.5",
  },

  warningResult: {
    marginTop: "18px",
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "#fff1f2",
    border: "1px solid #fecdd3",
  },

  warningResultTitle: {
    margin: 0,
    color: "#9f1239",
    fontSize: "16px",
  },

  summaryText: {
    margin: "10px 0 0",
    color: "#334155",
    lineHeight: "1.7",
  },

  resultActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "11px",
    marginTop: "22px",
  },

  doctorButton: {
    border: "none",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  bloodButton: {
    border: "none",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },
};

export default SymptomChecker;