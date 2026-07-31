import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const BloodRequests = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedDonor = location.state?.donor || null;

  const [formData, setFormData] = useState({
    donorId: selectedDonor?._id || "",
    bloodGroup: selectedDonor?.bloodGroup || "",
    unitsRequired: 1,
    hospitalName: "",
    hospitalLocation: "",
    patientPhone: "",
    requiredDate: "",
    urgency: "urgent",
    message: "",
  });

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/blood-requests/my-requests"
      );

      const requestData =
        response.data?.requests || [];

      setRequests(
        Array.isArray(requestData)
          ? requestData
          : []
      );
    } catch (error) {
      console.error(
        "Fetch blood requests error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to fetch blood requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        donorId: formData.donorId,
        bloodGroup: formData.bloodGroup,
        unitsRequired: Number(
          formData.unitsRequired
        ),
        hospitalName:
          formData.hospitalName.trim(),
        hospitalLocation:
          formData.hospitalLocation.trim(),
        patientPhone:
          formData.patientPhone.trim(),
        requiredDate: formData.requiredDate,
        urgency: formData.urgency,
        message: formData.message.trim(),
      };

      const response = await api.post(
        "/blood-requests",
        payload
      );

      setMessage(
        response.data?.message ||
          "Blood request sent successfully."
      );

      setFormData((previousData) => ({
        ...previousData,
        unitsRequired: 1,
        hospitalName: "",
        hospitalLocation: "",
        patientPhone: "",
        requiredDate: "",
        urgency: "urgent",
        message: "",
      }));

      await fetchRequests();
    } catch (error) {
      console.error(
        "Create blood request error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to create blood request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (requestId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this blood request?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(requestId);
      setMessage("");
      setError("");

      const response = await api.patch(
        `/blood-requests/${requestId}/cancel`
      );

      setMessage(
        response.data?.message ||
          "Blood request cancelled successfully."
      );

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? {
                ...request,
                status: "cancelled",
              }
            : request
        )
      );
    } catch (error) {
      console.error(
        "Cancel blood request error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to cancel blood request."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    const normalised =
      status?.toLowerCase() || "pending";

    if (normalised === "accepted") {
      return {
        backgroundColor: "#dcfce7",
        color: "#166534",
      };
    }

    if (
      normalised === "rejected" ||
      normalised === "cancelled"
    ) {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    return {
      backgroundColor: "#fef3c7",
      color: "#92400e",
    };
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.headerLabel}>
            Emergency Blood Support
          </p>

          <h1 style={styles.title}>
            Blood Requests
          </h1>

          <p style={styles.subtitle}>
            Send a blood request and track its
            status.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button
            type="button"
            onClick={() =>
              navigate("/blood-donors")
            }
            style={styles.secondaryButton}
          >
            Find Donors
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/patient-dashboard")
            }
            style={styles.secondaryButton}
          >
            Dashboard
          </button>
        </div>
      </header>

      <main style={styles.container}>
        {selectedDonor ? (
          <section style={styles.card}>
            <div style={styles.selectedDonor}>
              <div>
                <p style={styles.selectedLabel}>
                  Selected Donor
                </p>

                <h2 style={styles.selectedName}>
                  {selectedDonor.user?.name ||
                    "Blood Donor"}
                </h2>

                <p style={styles.selectedText}>
                  {selectedDonor.bloodGroup} •{" "}
                  {selectedDonor.location}
                </p>
              </div>

              <div style={styles.bloodBadge}>
                {selectedDonor.bloodGroup}
              </div>
            </div>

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

            <form
              onSubmit={handleSubmit}
              style={styles.form}
            >
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Units Required
                </label>

                <input
                  type="number"
                  name="unitsRequired"
                  min="1"
                  max="10"
                  value={formData.unitsRequired}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Hospital Name
                </label>

                <input
                  type="text"
                  name="hospitalName"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  placeholder="Enter hospital name"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Hospital Location
                </label>

                <input
                  type="text"
                  name="hospitalLocation"
                  value={
                    formData.hospitalLocation
                  }
                  onChange={handleChange}
                  placeholder="Enter hospital location"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Patient Phone
                </label>

                <input
                  type="tel"
                  name="patientPhone"
                  value={formData.patientPhone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Required Date
                </label>

                <input
                  type="date"
                  name="requiredDate"
                  value={formData.requiredDate}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Urgency
                </label>

                <select
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="normal">
                    Normal
                  </option>
                  <option value="urgent">
                    Urgent
                  </option>
                  <option value="critical">
                    Critical
                  </option>
                </select>
              </div>

              <div style={styles.fullWidth}>
                <label style={styles.label}>
                  Message
                </label>

                <textarea
                  name="message"
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Additional information"
                  style={styles.textarea}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  ...styles.submitButton,
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting
                  ? "Sending..."
                  : "Send Blood Request"}
              </button>
            </form>
          </section>
        ) : (
          <section style={styles.noDonorCard}>
            <h2>No donor selected</h2>

            <p style={styles.noDonorText}>
              Select a donor before creating a
              blood request.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/blood-donors")
              }
              style={styles.submitButton}
            >
              Find Blood Donors
            </button>
          </section>
        )}

        <section style={styles.requestsSection}>
          <h2 style={styles.sectionTitle}>
            My Blood Requests
          </h2>

          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <div style={styles.emptyCard}>
              No blood requests found.
            </div>
          ) : (
            <div style={styles.grid}>
              {requests.map((request) => (
                <article
                  key={request._id}
                  style={styles.requestCard}
                >
                  <div style={styles.cardTop}>
                    <div>
                      <h3 style={styles.donorName}>
                        {request.donor?.user?.name ||
                          "Blood Donor"}
                      </h3>

                      <p style={styles.cardText}>
                        {request.bloodGroup} •{" "}
                        {request.donor?.location}
                      </p>
                    </div>

                    <span
                      style={{
                        ...styles.statusBadge,
                        ...getStatusStyle(
                          request.status
                        ),
                      }}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div style={styles.details}>
                    <p>
                      <strong>Units:</strong>{" "}
                      {request.unitsRequired}
                    </p>

                    <p>
                      <strong>Hospital:</strong>{" "}
                      {request.hospitalName}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {request.hospitalLocation}
                    </p>

                    <p>
                      <strong>Required Date:</strong>{" "}
                      {formatDate(
                        request.requiredDate
                      )}
                    </p>

                    <p>
                      <strong>Urgency:</strong>{" "}
                      {request.urgency}
                    </p>

                    {request.status ===
                      "accepted" && (
                      <>
                        <p>
                          <strong>
                            Donor Phone:
                          </strong>{" "}
                          {request.donor?.phone ||
                            "Not available"}
                        </p>

                        <p>
                          <strong>
                            Donor Email:
                          </strong>{" "}
                          {request.donor?.user?.email ||
                            "Not available"}
                        </p>
                      </>
                    )}
                  </div>

                  {request.status ===
                    "pending" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCancel(request._id)
                      }
                      disabled={
                        cancellingId ===
                        request._id
                      }
                      style={styles.cancelButton}
                    >
                      {cancellingId ===
                      request._id
                        ? "Cancelling..."
                        : "Cancel Request"}
                    </button>
                  )}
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
    fontFamily: "Arial, sans-serif",
    color: "#0f172a",
  },

  header: {
    background:
      "linear-gradient(135deg, #7f1d1d, #dc2626)",
    color: "#ffffff",
    padding: "38px 7%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  headerLabel: {
    margin: 0,
    color: "#fecaca",
    fontSize: "13px",
    fontWeight: "700",
  },

  title: {
    margin: "8px 0 0",
    fontSize: "36px",
  },

  subtitle: {
    margin: "10px 0 0",
    color: "#fee2e2",
  },

  headerActions: {
    display: "flex",
    gap: "10px",
  },

  secondaryButton: {
    border: "1px solid rgba(255,255,255,0.5)",
    borderRadius: "9px",
    backgroundColor:
      "rgba(255,255,255,0.12)",
    color: "#ffffff",
    padding: "11px 16px",
    fontWeight: "700",
    cursor: "pointer",
  },

  container: {
    maxWidth: "1150px",
    margin: "0 auto",
    padding: "30px 20px 60px",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "26px",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.08)",
  },

  selectedDonor: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },

  selectedLabel: {
    margin: 0,
    color: "#dc2626",
    fontSize: "12px",
    fontWeight: "700",
  },

  selectedName: {
    margin: "7px 0 0",
  },

  selectedText: {
    color: "#64748b",
  },

  bloodBadge: {
    width: "55px",
    height: "55px",
    borderRadius: "15px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "800",
  },

  form: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "18px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  fullWidth: {
    gridColumn: "1 / -1",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#334155",
    fontWeight: "700",
    fontSize: "14px",
  },

  input: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px 14px",
    fontSize: "14px",
  },

  textarea: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px 14px",
    resize: "vertical",
  },

  submitButton: {
    gridColumn: "1 / -1",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    padding: "13px 18px",
    fontWeight: "700",
    cursor: "pointer",
  },

  successMessage: {
    marginBottom: "20px",
    padding: "14px",
    borderRadius: "10px",
    backgroundColor: "#dcfce7",
    color: "#166534",
  },

  errorMessage: {
    marginBottom: "20px",
    padding: "14px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
  },

  noDonorCard: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "45px 20px",
    textAlign: "center",
    border: "1px solid #e2e8f0",
  },

  noDonorText: {
    color: "#64748b",
  },

  requestsSection: {
    marginTop: "35px",
  },

  sectionTitle: {
    fontSize: "26px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "18px",
  },

  requestCard: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "22px",
    border: "1px solid #e2e8f0",
  },

  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
  },

  donorName: {
    margin: 0,
  },

  cardText: {
    color: "#64748b",
  },

  statusBadge: {
    height: "fit-content",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  details: {
    marginTop: "18px",
    color: "#334155",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  cancelButton: {
    width: "100%",
    marginTop: "15px",
    border: "1px solid #dc2626",
    borderRadius: "9px",
    backgroundColor: "#ffffff",
    color: "#dc2626",
    padding: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },

  emptyCard: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
  },
};

export default BloodRequests;