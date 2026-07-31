import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const IncomingBloodRequests = () => {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [responseMessages, setResponseMessages] = useState({});
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetchIncomingRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/blood-requests/incoming"
      );

      const requestData =
        response.data?.requests || [];

      setRequests(
        Array.isArray(requestData)
          ? requestData
          : []
      );
    } catch (err) {
      console.error(
        "Fetch incoming requests error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to fetch incoming blood requests."
      );

      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncomingRequests();
  }, [fetchIncomingRequests]);

  const handleMessageChange = (
    requestId,
    value
  ) => {
    setResponseMessages((previous) => ({
      ...previous,
      [requestId]: value,
    }));
  };

  const handleRespond = async (
    requestId,
    status
  ) => {
    const action =
      status === "accepted"
        ? "accept"
        : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this blood request?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setRespondingId(requestId);
      setSuccess("");
      setError("");

      const payload = {
        status,
        responseMessage:
          responseMessages[requestId]?.trim() ||
          "",
      };

      const response = await api.patch(
        `/blood-requests/${requestId}/respond`,
        payload
      );

      setSuccess(
        response.data?.message ||
          `Blood request ${status} successfully.`
      );

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? {
                ...request,
                status,
                responseMessage:
                  payload.responseMessage,
                respondedAt:
                  new Date().toISOString(),
              }
            : request
        )
      );
    } catch (err) {
      console.error(
        "Respond to request error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to respond to blood request."
      );
    } finally {
      setRespondingId(null);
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

  const formatDateTime = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status) => {
    const currentStatus =
      status?.toLowerCase() || "pending";

    if (currentStatus === "accepted") {
      return {
        backgroundColor: "#dcfce7",
        color: "#166534",
      };
    }

    if (currentStatus === "rejected") {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    if (currentStatus === "cancelled") {
      return {
        backgroundColor: "#e2e8f0",
        color: "#475569",
      };
    }

    return {
      backgroundColor: "#fef3c7",
      color: "#92400e",
    };
  };

  const getUrgencyStyle = (urgency) => {
    const currentUrgency =
      urgency?.toLowerCase() || "urgent";

    if (currentUrgency === "critical") {
      return {
        backgroundColor: "#fee2e2",
        color: "#991b1b",
      };
    }

    if (currentUrgency === "urgent") {
      return {
        backgroundColor: "#ffedd5",
        color: "#9a3412",
      };
    }

    return {
      backgroundColor: "#dbeafe",
      color: "#1d4ed8",
    };
  };

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader}></div>

        <p style={styles.loadingText}>
          Loading incoming blood requests...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.headerLabel}>
            Donor Request Centre
          </p>

          <h1 style={styles.title}>
            Incoming Blood Requests
          </h1>

          <p style={styles.subtitle}>
            Review patient requests and accept or
            reject them.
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
            Blood Donors
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/register-donor")
            }
            style={styles.secondaryButton}
          >
            Donor Profile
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
        {success && (
          <div style={styles.successMessage}>
            {success}
          </div>
        )}

        {error && (
          <div style={styles.errorMessage}>
            {error}
          </div>
        )}

        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>
              Patient Requests
            </h2>

            <p style={styles.sectionText}>
              {requests.length} request
              {requests.length === 1 ? "" : "s"}{" "}
              received
            </p>
          </div>

          <button
            type="button"
            onClick={fetchIncomingRequests}
            style={styles.refreshButton}
          >
            Refresh
          </button>
        </div>

        {requests.length === 0 ? (
          <section style={styles.emptyCard}>
            <div style={styles.emptyIcon}>
              🩸
            </div>

            <h3 style={styles.emptyTitle}>
              No incoming requests
            </h3>

            <p style={styles.emptyText}>
              Blood requests sent to your donor
              profile will appear here.
            </p>
          </section>
        ) : (
          <section style={styles.grid}>
            {requests.map((request) => (
              <article
                key={request._id}
                style={styles.requestCard}
              >
                <div style={styles.cardHeader}>
                  <div style={styles.patientSection}>
                    <div style={styles.avatar}>
                      {request.patient?.name
                        ?.charAt(0)
                        .toUpperCase() || "P"}
                    </div>

                    <div>
                      <h3 style={styles.patientName}>
                        {request.patient?.name ||
                          "Patient"}
                      </h3>

                      <p style={styles.patientEmail}>
                        {request.patient?.email ||
                          "Email unavailable"}
                      </p>
                    </div>
                  </div>

                  <div style={styles.badgeColumn}>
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

                    <span
                      style={{
                        ...styles.urgencyBadge,
                        ...getUrgencyStyle(
                          request.urgency
                        ),
                      }}
                    >
                      {request.urgency}
                    </span>
                  </div>
                </div>

                <div style={styles.divider}></div>

                <div style={styles.bloodSummary}>
                  <div style={styles.bloodBadge}>
                    {request.bloodGroup}
                  </div>

                  <div>
                    <p style={styles.unitsLabel}>
                      Units Required
                    </p>

                    <h3 style={styles.unitsValue}>
                      {request.unitsRequired} Unit
                      {Number(
                        request.unitsRequired
                      ) === 1
                        ? ""
                        : "s"}
                    </h3>
                  </div>
                </div>

                <div style={styles.detailsGrid}>
                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>
                      Hospital
                    </span>

                    <strong style={styles.detailValue}>
                      {request.hospitalName}
                    </strong>
                  </div>

                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>
                      Hospital Location
                    </span>

                    <strong style={styles.detailValue}>
                      {request.hospitalLocation}
                    </strong>
                  </div>

                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>
                      Required Date
                    </span>

                    <strong style={styles.detailValue}>
                      {formatDate(
                        request.requiredDate
                      )}
                    </strong>
                  </div>

                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>
                      Patient Phone
                    </span>

                    <strong style={styles.detailValue}>
                      {request.patientPhone}
                    </strong>
                  </div>

                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>
                      Request Created
                    </span>

                    <strong style={styles.detailValue}>
                      {formatDateTime(
                        request.createdAt
                      )}
                    </strong>
                  </div>
                </div>

                {request.message && (
                  <div style={styles.patientMessage}>
                    <span
                      style={
                        styles.messageHeading
                      }
                    >
                      Patient Message
                    </span>

                    <p style={styles.messageText}>
                      {request.message}
                    </p>
                  </div>
                )}

                {request.status === "pending" ? (
                  <div style={styles.responseSection}>
                    <label
                      htmlFor={`response-${request._id}`}
                      style={styles.responseLabel}
                    >
                      Response Message
                    </label>

                    <textarea
                      id={`response-${request._id}`}
                      rows="3"
                      value={
                        responseMessages[
                          request._id
                        ] || ""
                      }
                      onChange={(event) =>
                        handleMessageChange(
                          request._id,
                          event.target.value
                        )
                      }
                      placeholder="Add a message for the patient..."
                      style={styles.textarea}
                    />

                    <div style={styles.actionButtons}>
                      <button
                        type="button"
                        disabled={
                          respondingId ===
                          request._id
                        }
                        onClick={() =>
                          handleRespond(
                            request._id,
                            "accepted"
                          )
                        }
                        style={{
                          ...styles.acceptButton,
                          opacity:
                            respondingId ===
                            request._id
                              ? 0.7
                              : 1,
                        }}
                      >
                        {respondingId === request._id
                          ? "Processing..."
                          : "Accept Request"}
                      </button>

                      <button
                        type="button"
                        disabled={
                          respondingId ===
                          request._id
                        }
                        onClick={() =>
                          handleRespond(
                            request._id,
                            "rejected"
                          )
                        }
                        style={{
                          ...styles.rejectButton,
                          opacity:
                            respondingId ===
                            request._id
                              ? 0.7
                              : 1,
                        }}
                      >
                        Reject Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={styles.respondedSection}>
                    <p style={styles.respondedTitle}>
                      Request {request.status}
                    </p>

                    {request.responseMessage && (
                      <p style={styles.respondedMessage}>
                        {request.responseMessage}
                      </p>
                    )}

                    {request.respondedAt && (
                      <p style={styles.respondedDate}>
                        Responded on{" "}
                        {formatDateTime(
                          request.respondedAt
                        )}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    color: "#0f172a",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    padding: "40px 7%",
    color: "#ffffff",
    background:
      "linear-gradient(135deg, #7f1d1d, #dc2626)",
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
    textTransform: "uppercase",
    letterSpacing: "1px",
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
    flexWrap: "wrap",
  },

  secondaryButton: {
    border: "1px solid rgba(255,255,255,0.5)",
    borderRadius: "10px",
    padding: "11px 15px",
    backgroundColor: "rgba(255,255,255,0.12)",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  container: {
    width: "100%",
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "30px 20px 60px",
    boxSizing: "border-box",
  },

  successMessage: {
    marginBottom: "20px",
    padding: "14px 16px",
    borderRadius: "10px",
    backgroundColor: "#dcfce7",
    color: "#166534",
    fontWeight: "600",
  },

  errorMessage: {
    marginBottom: "20px",
    padding: "14px 16px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: "600",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "22px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "27px",
  },

  sectionText: {
    margin: "6px 0 0",
    color: "#64748b",
  },

  refreshButton: {
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "10px 16px",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontWeight: "700",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "20px",
  },

  requestCard: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "23px",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.07)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  patientSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "18px",
  },

  patientName: {
    margin: 0,
    fontSize: "18px",
  },

  patientEmail: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  badgeColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    alignItems: "flex-end",
  },

  statusBadge: {
    borderRadius: "999px",
    padding: "7px 11px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  urgencyBadge: {
    borderRadius: "999px",
    padding: "7px 11px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  divider: {
    height: "1px",
    backgroundColor: "#e2e8f0",
    margin: "20px 0",
  },

  bloodSummary: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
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

  unitsLabel: {
    margin: 0,
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  unitsValue: {
    margin: "5px 0 0",
  },

  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginTop: "22px",
  },

  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  detailLabel: {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "700",
  },

  detailValue: {
    color: "#1e293b",
    fontSize: "14px",
  },

  patientMessage: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  messageHeading: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },

  messageText: {
    margin: "8px 0 0",
    color: "#334155",
    lineHeight: "1.6",
  },

  responseSection: {
    marginTop: "22px",
  },

  responseLabel: {
    display: "block",
    marginBottom: "8px",
    fontSize: "14px",
    fontWeight: "700",
    color: "#334155",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "12px",
    resize: "vertical",
    fontFamily: "Arial, sans-serif",
  },

  actionButtons: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "14px",
  },

  acceptButton: {
    border: "none",
    borderRadius: "10px",
    padding: "11px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    fontWeight: "700",
    cursor: "pointer",
  },

  rejectButton: {
    border: "1px solid #dc2626",
    borderRadius: "10px",
    padding: "11px",
    backgroundColor: "#ffffff",
    color: "#dc2626",
    fontWeight: "700",
    cursor: "pointer",
  },

  respondedSection: {
    marginTop: "22px",
    padding: "14px",
    borderRadius: "10px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  respondedTitle: {
    margin: 0,
    fontWeight: "700",
    textTransform: "capitalize",
  },

  respondedMessage: {
    margin: "9px 0 0",
    color: "#334155",
  },

  respondedDate: {
    margin: "9px 0 0",
    color: "#64748b",
    fontSize: "12px",
  },

  emptyCard: {
    padding: "60px 20px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "48px",
  },

  emptyTitle: {
    margin: "15px 0 8px",
  },

  emptyText: {
    color: "#64748b",
  },

  loadingPage: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },

  loader: {
    width: "42px",
    height: "42px",
    border: "4px solid #fee2e2",
    borderTop: "4px solid #dc2626",
    borderRadius: "50%",
  },

  loadingText: {
    marginTop: "15px",
    color: "#64748b",
  },
};

export default IncomingBloodRequests;