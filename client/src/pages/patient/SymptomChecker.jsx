import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const initialFormData = {
  symptoms: "",
  age: "",
  gender: "",
  duration: "",
  severity: "moderate",
  additionalInformation: "",
};

const SymptomChecker = () => {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState(initialFormData);

  const [result, setResult] =
    useState(null);

  const [
    recommendedDoctors,
    setRecommendedDoctors,
  ] = useState([]);

  const [
    recommendedLoading,
    setRecommendedLoading,
  ] = useState(false);

  const [
    recommendedError,
    setRecommendedError,
  ] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const fetchRecommendedDoctors = async (
    department
  ) => {
    if (!department?.trim()) {
      setRecommendedDoctors([]);
      return;
    }

    try {
      setRecommendedLoading(true);
      setRecommendedError("");

      const response = await api.get(
        "/doctors/recommended",
        {
          params: {
            department:
              department.trim(),
          },
        }
      );

      setRecommendedDoctors(
        Array.isArray(
          response.data?.doctors
        )
          ? response.data.doctors
          : []
      );
    } catch (error) {
      console.error(
        "Recommended doctors error:",
        error.response?.data ||
          error.message
      );

      setRecommendedError(
        error.response?.data?.message ||
          "Unable to load recommended doctors."
      );

      setRecommendedDoctors([]);
    } finally {
      setRecommendedLoading(false);
    }
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setResult(null);
    setRecommendedDoctors([]);
    setRecommendedError("");

    if (!formData.symptoms.trim()) {
      setError(
        "Please enter your symptoms."
      );
      return;
    }

    const numericAge = Number(
      formData.age
    );

    if (
      !formData.age ||
      Number.isNaN(numericAge) ||
      numericAge < 1 ||
      numericAge > 120
    ) {
      setError(
        "Please enter a valid age between 1 and 120."
      );
      return;
    }

    if (!formData.gender) {
      setError(
        "Please select your gender."
      );
      return;
    }

    if (!formData.duration.trim()) {
      setError(
        "Please enter symptom duration."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/ai/symptom-check",
        {
          ...formData,
          age: numericAge,
          symptoms:
            formData.symptoms.trim(),
          duration:
            formData.duration.trim(),
          additionalInformation:
            formData.additionalInformation.trim(),
        }
      );

      const analysis =
        response.data?.analysis ||
        response.data?.result ||
        response.data;

      setResult(analysis);

      const department =
        analysis?.department ||
        analysis?.suggestedDepartment ||
        "General Medicine";

      await fetchRecommendedDoctors(
        department
      );
    } catch (error) {
      console.error(
        "Symptom analysis error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to analyse symptoms. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setResult(null);
    setRecommendedDoctors([]);
    setRecommendedError("");
    setError("");
  };

  const handleBookAppointment = (
    doctor
  ) => {
    navigate("/book-appointment", {
      state: {
        doctor,
        doctorId: doctor._id,
        symptoms:
          formData.symptoms.trim(),
        department:
          result?.department ||
          result?.suggestedDepartment ||
          doctor.specialization,
      },
    });
  };

  const getUrgencyStyle = (
    urgency
  ) => {
    const level =
      urgency?.toLowerCase();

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
          <li
            key={`${item}-${index}`}
            style={styles.listItem}
          >
            {item}
          </li>
        ))}
      </ul>
    );
  };

  const formatAvailableDays = (
    days
  ) => {
    if (
      !Array.isArray(days) ||
      days.length === 0
    ) {
      return "Not specified";
    }

    return days.join(", ");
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
            Enter your symptoms to receive
            preliminary healthcare guidance
            and suitable doctor
            recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(
              "/patient-dashboard"
            )
          }
          style={styles.dashboardButton}
        >
          Back to Dashboard
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.warningCard}>
          <div style={styles.warningIcon}>
            ⚠️
          </div>

          <div>
            <h3
              style={styles.warningTitle}
            >
              Medical Disclaimer
            </h3>

            <p
              style={styles.warningText}
            >
              This AI symptom checker
              provides preliminary guidance
              only. It does not replace
              professional medical diagnosis.
              For severe or emergency
              symptoms, contact a hospital
              immediately.
            </p>
          </div>
        </section>

        <div style={styles.contentGrid}>
          <section style={styles.formCard}>
            <div style={styles.cardHeader}>
              <div>
                <h2
                  style={styles.cardTitle}
                >
                  Describe Your Symptoms
                </h2>

                <p
                  style={
                    styles.cardSubtitle
                  }
                >
                  Provide complete information
                  for better preliminary
                  guidance.
                </p>
              </div>

              <div style={styles.aiIcon}>
                🤖
              </div>
            </div>

            {error && (
              <div
                style={
                  styles.errorMessage
                }
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
            >
              <div
                style={styles.formGroup}
              >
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
                  value={
                    formData.symptoms
                  }
                  onChange={handleChange}
                  placeholder="Example: I have fever, headache, body pain and cough..."
                  style={styles.textarea}
                />
              </div>

              <div
                style={
                  styles.twoColumnGrid
                }
              >
                <div
                  style={
                    styles.formGroup
                  }
                >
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

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    htmlFor="gender"
                    style={styles.label}
                  >
                    Gender *
                  </label>

                  <select
                    id="gender"
                    name="gender"
                    value={
                      formData.gender
                    }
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
                </div>
              </div>

              <div
                style={
                  styles.twoColumnGrid
                }
              >
                <div
                  style={
                    styles.formGroup
                  }
                >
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
                    value={
                      formData.duration
                    }
                    onChange={handleChange}
                    placeholder="Example: 2 days"
                    style={styles.input}
                  />
                </div>

                <div
                  style={
                    styles.formGroup
                  }
                >
                  <label
                    htmlFor="severity"
                    style={styles.label}
                  >
                    Severity
                  </label>

                  <select
                    id="severity"
                    name="severity"
                    value={
                      formData.severity
                    }
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="mild">
                      Mild
                    </option>

                    <option value="moderate">
                      Moderate
                    </option>

                    <option value="severe">
                      Severe
                    </option>
                  </select>
                </div>
              </div>

              <div
                style={styles.formGroup}
              >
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

              <div
                style={styles.buttonGroup}
              >
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    ...styles.analyseButton,
                    opacity: loading
                      ? 0.7
                      : 1,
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

          <section
            style={styles.resultCard}
          >
            {!result ? (
              <div
                style={styles.emptyResult}
              >
                <div
                  style={styles.emptyIcon}
                >
                  🩺
                </div>

                <h2
                  style={styles.emptyTitle}
                >
                  Your AI Guidance Will
                  Appear Here
                </h2>

                <p
                  style={styles.emptyText}
                >
                  Fill in your symptom
                  details and click Analyse
                  Symptoms.
                </p>
              </div>
            ) : (
              <div>
                <div
                  style={
                    styles.resultHeader
                  }
                >
                  <div>
                    <p
                      style={
                        styles.resultLabel
                      }
                    >
                      AI Preliminary Analysis
                    </p>

                    <h2
                      style={
                        styles.resultTitle
                      }
                    >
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

                <div
                  style={
                    styles.resultSection
                  }
                >
                  <span
                    style={
                      styles.resultSectionLabel
                    }
                  >
                    Suggested Department
                  </span>

                  <h3
                    style={
                      styles.department
                    }
                  >
                    {result.department ||
                      result.suggestedDepartment ||
                      "General Medicine"}
                  </h3>
                </div>

                {(result.possibleConditions ||
                  result.possibleCondition) && (
                  <div
                    style={
                      styles.resultSection
                    }
                  >
                    <h3
                      style={
                        styles.resultHeading
                      }
                    >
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
                  <div
                    style={
                      styles.resultSection
                    }
                  >
                    <h3
                      style={
                        styles.resultHeading
                      }
                    >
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
                  <div
                    style={
                      styles.warningResult
                    }
                  >
                    <h3
                      style={
                        styles.warningResultTitle
                      }
                    >
                      Warning Signs
                    </h3>

                    {renderList(
                      result.warningSigns ||
                        result.redFlags
                    )}
                  </div>
                )}

                {result.summary && (
                  <div
                    style={
                      styles.resultSection
                    }
                  >
                    <h3
                      style={
                        styles.resultHeading
                      }
                    >
                      Summary
                    </h3>

                    <p
                      style={
                        styles.summaryText
                      }
                    >
                      {result.summary}
                    </p>
                  </div>
                )}

                <section
                  style={
                    styles.recommendedSection
                  }
                >
                  <div
                    style={
                      styles.recommendedHeader
                    }
                  >
                    <div>
                      <p
                        style={
                          styles.recommendedLabel
                        }
                      >
                        Smart Recommendation
                      </p>

                      <h3
                        style={
                          styles.recommendedTitle
                        }
                      >
                        Recommended Doctors
                      </h3>
                    </div>

                    <span
                      style={
                        styles.doctorCountBadge
                      }
                    >
                      {
                        recommendedDoctors.length
                      }{" "}
                      found
                    </span>
                  </div>

                  {recommendedLoading ? (
                    <div
                      style={
                        styles.recommendedLoading
                      }
                    >
                      <div
                        style={
                          styles.smallLoader
                        }
                      />

                      <p>
                        Finding suitable
                        doctors...
                      </p>
                    </div>
                  ) : recommendedError ? (
                    <div
                      style={
                        styles.recommendedError
                      }
                    >
                      {recommendedError}
                    </div>
                  ) : recommendedDoctors.length ===
                    0 ? (
                    <div
                      style={
                        styles.noDoctorsCard
                      }
                    >
                      <div
                        style={
                          styles.noDoctorsIcon
                        }
                      >
                        👨‍⚕️
                      </div>

                      <h4
                        style={
                          styles.noDoctorsTitle
                        }
                      >
                        No matching doctors
                        found
                      </h4>

                      <p
                        style={
                          styles.noDoctorsText
                        }
                      >
                        You can view all
                        verified doctors from
                        the doctors page.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          navigate("/doctors")
                        }
                        style={
                          styles.viewAllDoctorsButton
                        }
                      >
                        View All Doctors
                      </button>
                    </div>
                  ) : (
                    <div
                      style={
                        styles.doctorsList
                      }
                    >
                      {recommendedDoctors.map(
                        (doctor) => (
                          <article
                            key={doctor._id}
                            style={
                              styles.doctorCard
                            }
                          >
                            <div
                              style={
                                styles.doctorCardHeader
                              }
                            >
                              <div
                                style={
                                  styles.doctorAvatar
                                }
                              >
                                {doctor.name
                                  ?.replace(
                                    /^Dr\.?\s*/i,
                                    ""
                                  )
                                  .charAt(0)
                                  .toUpperCase() ||
                                  "D"}
                              </div>

                              <div
                                style={
                                  styles.doctorNameArea
                                }
                              >
                                <h3
                                  style={
                                    styles.doctorName
                                  }
                                >
                                  {
                                    doctor.name
                                  }
                                </h3>

                                <p
                                  style={
                                    styles.specialization
                                  }
                                >
                                  {
                                    doctor.specialization
                                  }
                                </p>

                                <p
                                  style={
                                    styles.qualification
                                  }
                                >
                                  {
                                    doctor.qualification
                                  }
                                </p>
                              </div>

                              <span
                                style={
                                  styles.verifiedDoctorBadge
                                }
                              >
                                ✓ Verified
                              </span>
                            </div>

                            <div
                              style={
                                styles.doctorDivider
                              }
                            />

                            <div
                              style={
                                styles.doctorInfoGrid
                              }
                            >
                              <DoctorInfo
                                label="Experience"
                                value={`${doctor.experience || 0} Years`}
                              />

                              <DoctorInfo
                                label="Fee"
                                value={`₹${doctor.consultationFee || 0}`}
                              />

                              <DoctorInfo
                                label="Hospital"
                                value={
                                  doctor.hospital ||
                                  "Not available"
                                }
                              />

                              <DoctorInfo
                                label="Location"
                                value={
                                  doctor.location ||
                                  "Not available"
                                }
                              />

                              <DoctorInfo
                                label="Available Time"
                                value={
                                  doctor.availableTime ||
                                  "Not specified"
                                }
                              />
                            </div>

                            <div
                              style={
                                styles.availableDaysBox
                              }
                            >
                              <span
                                style={
                                  styles.availableDaysLabel
                                }
                              >
                                Available Days
                              </span>

                              <p
                                style={
                                  styles.availableDaysText
                                }
                              >
                                {formatAvailableDays(
                                  doctor.availableDays
                                )}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleBookAppointment(
                                  doctor
                                )
                              }
                              style={
                                styles.bookButton
                              }
                            >
                              📅 Book Appointment
                            </button>
                          </article>
                        )
                      )}
                    </div>
                  )}
                </section>

                <div
                  style={
                    styles.resultActions
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/doctors")
                    }
                    style={
                      styles.doctorButton
                    }
                  >
                    View All Doctors
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/blood-donors"
                      )
                    }
                    style={
                      styles.bloodButton
                    }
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

const DoctorInfo = ({
  label,
  value,
}) => {
  return (
    <div style={styles.doctorInfoItem}>
      <span
        style={styles.doctorInfoLabel}
      >
        {label}
      </span>

      <strong
        style={styles.doctorInfoValue}
      >
        {value}
      </strong>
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
    maxWidth: "700px",
  },

  dashboardButton: {
    border:
      "1px solid rgba(255,255,255,0.5)",
    borderRadius: "10px",
    padding: "11px 16px",
    backgroundColor:
      "rgba(255,255,255,0.12)",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1350px",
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
      "minmax(360px, 0.9fr) minmax(420px, 1.1fr)",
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
      "0 10px 30px rgba(15,23,42,0.07)",
  },

  resultCard: {
    minHeight: "600px",
    padding: "25px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.07)",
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

  recommendedSection: {
    marginTop: "22px",
    padding: "18px",
    borderRadius: "15px",
    backgroundColor: "#eff6ff",
    border: "1px solid #bfdbfe",
  },

  recommendedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  recommendedLabel: {
    margin: 0,
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },

  recommendedTitle: {
    margin: "6px 0 0",
    color: "#172554",
    fontSize: "20px",
  },

  doctorCountBadge: {
    padding: "7px 10px",
    borderRadius: "999px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: "800",
  },

  recommendedLoading: {
    minHeight: "140px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#64748b",
  },

  smallLoader: {
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    animation: "spin 0.8s linear infinite",
  },

  recommendedError: {
    marginTop: "15px",
    padding: "13px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontSize: "13px",
    fontWeight: "700",
  },

  noDoctorsCard: {
    marginTop: "15px",
    padding: "25px",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    border: "1px solid #dbeafe",
    textAlign: "center",
  },

  noDoctorsIcon: {
    fontSize: "35px",
  },

  noDoctorsTitle: {
    margin: "10px 0 6px",
    color: "#172554",
  },

  noDoctorsText: {
    margin: 0,
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.6",
  },

  viewAllDoctorsButton: {
    marginTop: "14px",
    border: "none",
    borderRadius: "9px",
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  doctorsList: {
    marginTop: "15px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  doctorCard: {
    padding: "17px",
    borderRadius: "13px",
    backgroundColor: "#ffffff",
    border: "1px solid #dbeafe",
    boxShadow:
      "0 6px 18px rgba(37,99,235,0.08)",
  },

  doctorCardHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },

  doctorAvatar: {
    width: "48px",
    height: "48px",
    minWidth: "48px",
    borderRadius: "14px",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "20px",
    fontWeight: "900",
  },

  doctorNameArea: {
    flex: 1,
  },

  doctorName: {
    margin: 0,
    color: "#172554",
    fontSize: "17px",
  },

  specialization: {
    margin: "5px 0 0",
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: "700",
  },

  qualification: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  verifiedDoctorBadge: {
    padding: "6px 9px",
    borderRadius: "999px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontSize: "10px",
    fontWeight: "800",
  },

  doctorDivider: {
    height: "1px",
    margin: "15px 0",
    backgroundColor: "#e2e8f0",
  },

  doctorInfoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "12px",
  },

  doctorInfoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  doctorInfoLabel: {
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  doctorInfoValue: {
    color: "#334155",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  availableDaysBox: {
    marginTop: "14px",
    padding: "11px",
    borderRadius: "9px",
    backgroundColor: "#f8fafc",
  },

  availableDaysLabel: {
    color: "#64748b",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  availableDaysText: {
    margin: "6px 0 0",
    color: "#334155",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  bookButton: {
    width: "100%",
    marginTop: "14px",
    border: "none",
    borderRadius: "9px",
    padding: "11px 15px",
    background:
      "linear-gradient(135deg, #2563eb, #4f46e5)",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "800",
    cursor: "pointer",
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