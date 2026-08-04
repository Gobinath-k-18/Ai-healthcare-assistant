import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const defaultStatistics = {
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
  cancelled: 0,
  completed: 0,
};

const BloodRequestManagement = () => {
  const navigate = useNavigate();

  const [bloodRequests, setBloodRequests] = useState([]);
  const [statistics, setStatistics] =
    useState(defaultStatistics);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [urgencyFilter, setUrgencyFilter] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedRequest, setSelectedRequest] =
    useState(null);

  const fetchBloodRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/blood-requests"
      );

      const requests =
        response.data?.bloodRequests || [];

      setBloodRequests(requests);

      setStatistics({
        ...defaultStatistics,
        ...(response.data?.statistics || {}),
        cancelled: requests.filter(
          (request) => request.status === "cancelled"
        ).length,
      });
    } catch (error) {
      console.error(
        "Fetch blood requests error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load blood requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloodRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return bloodRequests.filter((request) => {
      const patientName =
        request.patient?.name?.toLowerCase() || "";

      const patientEmail =
        request.patient?.email?.toLowerCase() || "";

      const donorName =
        request.donor?.user?.name?.toLowerCase() ||
        request.donor?.name?.toLowerCase() ||
        "";

      const bloodGroup =
        request.bloodGroup?.toLowerCase() || "";

      const hospitalName =
        request.hospitalName?.toLowerCase() || "";

      const hospitalLocation =
        request.hospitalLocation?.toLowerCase() || "";

      const phone =
        request.patientPhone?.toLowerCase() || "";

      const matchesSearch =
        !keyword ||
        patientName.includes(keyword) ||
        patientEmail.includes(keyword) ||
        donorName.includes(keyword) ||
        bloodGroup.includes(keyword) ||
        hospitalName.includes(keyword) ||
        hospitalLocation.includes(keyword) ||
        phone.includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        request.status === statusFilter;

      const matchesUrgency =
        urgencyFilter === "all" ||
        request.urgency === urgencyFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesUrgency
      );
    });
  }, [
    bloodRequests,
    searchTerm,
    statusFilter,
    urgencyFilter,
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

  const getStatusStyle = (status) => {
    if (status === "accepted") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dbeafe",
        color: "#1d4ed8",
      };
    }

    if (status === "completed") {
      return {
        ...styles.statusBadge,
        backgroundColor: "#dcfce7",
        color: "#15803d",
      };
    }

    if (
      status === "rejected" ||
      status === "cancelled"
    ) {
      return {
        ...styles.statusBadge,
        backgroundColor: "#fee2e2",
        color: "#dc2626",
      };
    }

    return {
      ...styles.statusBadge,
      backgroundColor: "#fef3c7",
      color: "#b45309",
    };
  };

  const getUrgencyStyle = (urgency) => {
    if (urgency === "critical") {
      return {
        ...styles.urgencyBadge,
        backgroundColor: "#fee2e2",
        color: "#b91c1c",
      };
    }

    if (urgency === "urgent") {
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

  const handleStatusUpdate = async (
    request,
    newStatus
  ) => {
    if (request.status === newStatus) {
      return;
    }

    const confirmed = window.confirm(
      `Change blood request status from ${request.status} to ${newStatus}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(request._id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/admin/blood-requests/${request._id}/status`,
        {
          status: newStatus,
        }
      );

      const updatedRequest =
        response.data?.bloodRequest;

      setBloodRequests((previousRequests) =>
        previousRequests.map((currentRequest) =>
          currentRequest._id === request._id
            ? updatedRequest || {
                ...currentRequest,
                status: newStatus,
              }
            : currentRequest
        )
      );

      if (selectedRequest?._id === request._id) {
        setSelectedRequest(
          updatedRequest || {
            ...selectedRequest,
            status: newStatus,
          }
        );
      }

      setSuccess(
        response.data?.message ||
          "Blood request status updated successfully."
      );

      await fetchBloodRequests();
    } catch (error) {
      console.error(
        "Update blood request status error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to update blood request status."
      );
    } finally {
      setActionLoadingId("");
    }
  };

  const handleDelete = async (request) => {
    const confirmed = window.confirm(
      `Delete blood request for ${
        request.patient?.name || "this patient"
      }?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(request._id);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/admin/blood-requests/${request._id}`
      );

      setBloodRequests((previousRequests) =>
        previousRequests.filter(
          (currentRequest) =>
            currentRequest._id !== request._id
        )
      );

      if (selectedRequest?._id === request._id) {
        setSelectedRequest(null);
      }

      setSuccess(
        response.data?.message ||
          "Blood request deleted successfully."
      );

      await fetchBloodRequests();
    } catch (error) {
      console.error(
        "Delete blood request error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to delete blood request."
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
            <h2 style={styles.brand}>
              AI Healthcare
            </h2>

            <p style={styles.brandSubtitle}>
              Blood Request Administration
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
              Emergency Healthcare Administration
            </p>

            <h1 style={styles.heroTitle}>
              Blood Request Management
            </h1>

            <p style={styles.heroText}>
              Monitor emergency requests, review patient and
              donor information, manage request status and
              remove invalid records.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchBloodRequests}
            style={styles.refreshButton}
          >
            ↻ Refresh Requests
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
            title="Total Requests"
            value={statistics.total}
            background="linear-gradient(135deg, #2563eb, #1d4ed8)"
          />

          <StatCard
            icon="⏳"
            title="Pending"
            value={statistics.pending}
            background="linear-gradient(135deg, #d97706, #b45309)"
          />

          <StatCard
            icon="✅"
            title="Accepted"
            value={statistics.accepted}
            background="linear-gradient(135deg, #0891b2, #0e7490)"
          />

          <StatCard
            icon="🏁"
            title="Completed"
            value={statistics.completed}
            background="linear-gradient(135deg, #059669, #047857)"
          />

          <StatCard
            icon="❌"
            title="Rejected"
            value={statistics.rejected}
            background="linear-gradient(135deg, #dc2626, #b91c1c)"
          />

          <StatCard
            icon="🚫"
            title="Cancelled"
            value={statistics.cancelled}
            background="linear-gradient(135deg, #64748b, #475569)"
          />
        </section>

        <section style={styles.controlsSection}>
          <div style={styles.searchGroup}>
            <label
              htmlFor="bloodRequestSearch"
              style={styles.controlLabel}
            >
              Search Blood Requests
            </label>

            <input
              id="bloodRequestSearch"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Patient, donor, blood group, hospital or location..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label
              htmlFor="statusFilter"
              style={styles.controlLabel}
            >
              Request Status
            </label>

            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              style={styles.filterSelect}
            >
              <option value="all">
                All Requests
              </option>

              <option value="pending">
                Pending
              </option>

              <option value="accepted">
                Accepted
              </option>

              <option value="rejected">
                Rejected
              </option>

              <option value="cancelled">
                Cancelled
              </option>

              <option value="completed">
                Completed
              </option>
            </select>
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
        </section>

        <section style={styles.tableSection}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                Emergency Blood Requests
              </h2>

              <p style={styles.sectionSubtitle}>
                {filteredRequests.length} request(s) found
              </p>
            </div>

            <span style={styles.sectionIcon}>
              🩸
            </span>
          </div>

          {loading ? (
            <div style={styles.loadingArea}>
              <div style={styles.loader} />

              <p style={styles.loadingText}>
                Loading blood requests...
              </p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>
                🩸
              </span>

              <h3 style={styles.emptyTitle}>
                No blood requests found
              </h3>

              <p style={styles.emptyText}>
                Try changing the search or filters.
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
                      Blood Requirement
                    </th>

                    <th style={styles.tableHeader}>
                      Hospital
                    </th>

                    <th style={styles.tableHeader}>
                      Donor
                    </th>

                    <th style={styles.tableHeader}>
                      Required Date
                    </th>

                    <th style={styles.tableHeader}>
                      Urgency
                    </th>

                    <th style={styles.tableHeader}>
                      Status
                    </th>

                    <th style={styles.tableHeader}>
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request._id}>
                      <td style={styles.tableCell}>
                        <div style={styles.personCell}>
                          <div style={styles.patientAvatar}>
                            {(request.patient?.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p style={styles.personName}>
                              {request.patient?.name ||
                                "Unknown Patient"}
                            </p>

                            <p style={styles.personEmail}>
                              {request.patient?.email ||
                                "Email unavailable"}
                            </p>

                            <p style={styles.secondaryText}>
                              📞 {request.patientPhone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td style={styles.tableCell}>
                        <span style={styles.bloodGroupBadge}>
                          {request.bloodGroup}
                        </span>

                        <p style={styles.secondaryText}>
                          {request.unitsRequired} unit(s)
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {request.hospitalName}
                        </p>

                        <p style={styles.secondaryText}>
                          📍 {request.hospitalLocation}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {request.donor?.user?.name ||
                            request.donor?.name ||
                            "Donor unavailable"}
                        </p>

                        <p style={styles.secondaryText}>
                          {request.donor?.bloodGroup
                            ? `Blood group: ${request.donor.bloodGroup}`
                            : "Details unavailable"}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <p style={styles.primaryText}>
                          {formatDate(request.requiredDate)}
                        </p>

                        <p style={styles.secondaryText}>
                          Created:{" "}
                          {formatDate(request.createdAt)}
                        </p>
                      </td>

                      <td style={styles.tableCell}>
                        <span
                          style={getUrgencyStyle(
                            request.urgency
                          )}
                        >
                          {request.urgency || "urgent"}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <span
                          style={getStatusStyle(
                            request.status
                          )}
                        >
                          {request.status || "pending"}
                        </span>
                      </td>

                      <td style={styles.tableCell}>
                        <div style={styles.actionArea}>
                          <select
                            value={request.status}
                            disabled={
                              actionLoadingId === request._id
                            }
                            onChange={(event) =>
                              handleStatusUpdate(
                                request,
                                event.target.value
                              )
                            }
                            style={styles.statusSelect}
                          >
                            <option value="pending">
                              Pending
                            </option>

                            <option value="accepted">
                              Accepted
                            </option>

                            <option value="rejected">
                              Rejected
                            </option>

                            <option value="cancelled">
                              Cancelled
                            </option>

                            <option value="completed">
                              Completed
                            </option>
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedRequest(request)
                            }
                            style={styles.viewButton}
                          >
                            👁 View
                          </button>

                          <button
                            type="button"
                            disabled={
                              actionLoadingId === request._id
                            }
                            onClick={() =>
                              handleDelete(request)
                            }
                            style={styles.deleteButton}
                          >
                            {actionLoadingId === request._id
                              ? "..."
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

      {selectedRequest && (
        <div style={styles.modalOverlay}>
          <section style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  Blood Request Details
                </h2>

                <p style={styles.modalSubtitle}>
                  Complete emergency request information
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedRequest(null)
                }
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <div style={styles.modalDetailsGrid}>
              <DetailCard
                label="Patient Name"
                value={selectedRequest.patient?.name}
              />

              <DetailCard
                label="Patient Email"
                value={selectedRequest.patient?.email}
              />

              <DetailCard
                label="Patient Phone"
                value={selectedRequest.patientPhone}
              />

              <DetailCard
                label="Blood Group"
                value={selectedRequest.bloodGroup}
              />

              <DetailCard
                label="Units Required"
                value={`${selectedRequest.unitsRequired} unit(s)`}
              />

              <DetailCard
                label="Urgency"
                value={selectedRequest.urgency}
              />

              <DetailCard
                label="Hospital"
                value={selectedRequest.hospitalName}
              />

              <DetailCard
                label="Hospital Location"
                value={
                  selectedRequest.hospitalLocation
                }
              />

              <DetailCard
                label="Required Date"
                value={formatDate(
                  selectedRequest.requiredDate
                )}
              />

              <DetailCard
                label="Status"
                value={selectedRequest.status}
              />

              <DetailCard
                label="Donor Name"
                value={
                  selectedRequest.donor?.user?.name ||
                  selectedRequest.donor?.name
                }
              />

              <DetailCard
                label="Responded At"
                value={
                  selectedRequest.respondedAt
                    ? formatDate(
                        selectedRequest.respondedAt
                      )
                    : "Not responded"
                }
              />
            </div>

            <section style={styles.messageSection}>
              <h3 style={styles.messageTitle}>
                Patient Message
              </h3>

              <p style={styles.messageText}>
                {selectedRequest.message ||
                  "No patient message provided."}
              </p>
            </section>

            <section style={styles.messageSection}>
              <h3 style={styles.messageTitle}>
                Donor Response
              </h3>

              <p style={styles.messageText}>
                {selectedRequest.responseMessage ||
                  "No donor response available."}
              </p>
            </section>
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
    justifyContent: "space-between",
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
      "repeat(auto-fit, minmax(185px, 1fr))",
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
    minWidth: "1450px",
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
  },

  bloodGroupBadge: {
    display: "inline-flex",
    minWidth: "42px",
    height: "42px",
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
    textTransform: "capitalize",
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
    flexWrap: "wrap",
  },

  statusSelect: {
    padding: "8px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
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
    border: "4px solid #fee2e2",
    borderTop: "4px solid #dc2626",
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
    maxWidth: "900px",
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

  modalDetailsGrid: {
    marginTop: "22px",
    display: "grid",
    gridTemplateColumns:
      "repeat(2, minmax(0, 1fr))",
    gap: "13px",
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
  },

  messageSection: {
    marginTop: "20px",
  },

  messageTitle: {
    margin: "0 0 8px",
    color: "#172554",
    fontSize: "16px",
  },

  messageText: {
    margin: 0,
    padding: "15px",
    borderRadius: "12px",
    backgroundColor: "#f8fafc",
    color: "#475569",
    lineHeight: "1.7",
  },
};

export default BloodRequestManagement;