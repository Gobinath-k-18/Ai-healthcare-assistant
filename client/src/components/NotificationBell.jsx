import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

const NotificationBell = () => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const loadNotifications = async (
    showLoader = false
  ) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const { data } = await api.get(
        "/notifications"
      );

      setNotifications(
        Array.isArray(data?.notifications)
          ? data.notifications
          : []
      );

      setUnreadCount(
        Number(data?.unreadCount) || 0
      );
    } catch (error) {
      console.error(
        "Load notifications error:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadNotifications();

    const intervalId = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const handleBellClick = async () => {
    const nextOpenState = !open;

    setOpen(nextOpenState);

    if (nextOpenState) {
      await loadNotifications(true);
    }
  };

  const markAsRead = async (
    notification
  ) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/notifications/${notification._id}/read`
        );

        setNotifications(
          (previousNotifications) =>
            previousNotifications.map(
              (item) =>
                item._id ===
                notification._id
                  ? {
                      ...item,
                      isRead: true,
                    }
                  : item
            )
        );

        setUnreadCount(
          (previousCount) =>
            Math.max(
              previousCount - 1,
              0
            )
        );
      }

      setOpen(false);

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error(
        "Mark notification read error:",
        error.response?.data ||
          error.message
      );
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch(
        "/notifications/read-all"
      );

      setNotifications(
        (previousNotifications) =>
          previousNotifications.map(
            (item) => ({
              ...item,
              isRead: true,
            })
          )
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(
        "Mark all notifications error:",
        error.response?.data ||
          error.message
      );
    }
  };

  const deleteNotification = async (
    event,
    id
  ) => {
    event.stopPropagation();

    try {
      await api.delete(
        `/notifications/${id}`
      );

      const removedNotification =
        notifications.find(
          (item) => item._id === id
        );

      setNotifications(
        (previousNotifications) =>
          previousNotifications.filter(
            (item) => item._id !== id
          )
      );

      if (
        removedNotification &&
        !removedNotification.isRead
      ) {
        setUnreadCount(
          (previousCount) =>
            Math.max(
              previousCount - 1,
              0
            )
        );
      }
    } catch (error) {
      console.error(
        "Delete notification error:",
        error.response?.data ||
          error.message
      );
    }
  };

  const formatTimeAgo = (
    dateValue
  ) => {
    if (!dateValue) {
      return "";
    }

    const date = new Date(dateValue);
    const now = new Date();

    const differenceInSeconds =
      Math.floor(
        (now.getTime() -
          date.getTime()) /
          1000
      );

    if (
      Number.isNaN(
        differenceInSeconds
      )
    ) {
      return "";
    }

    if (differenceInSeconds < 60) {
      return "Just now";
    }

    const minutes = Math.floor(
      differenceInSeconds / 60
    );

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `${hours} hour${
        hours === 1 ? "" : "s"
      } ago`;
    }

    const days = Math.floor(
      hours / 24
    );

    if (days < 7) {
      return `${days} day${
        days === 1 ? "" : "s"
      } ago`;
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

  const getNotificationIcon = (
    type
  ) => {
    if (type === "appointment") {
      return "📅";
    }

    if (type === "blood_request") {
      return "🩸";
    }

    if (type === "ai_report") {
      return "🤖";
    }

    if (type === "security") {
      return "🔐";
    }

    if (type === "donor") {
      return "❤️";
    }

    return "🔔";
  };

  return (
    <div
      ref={wrapperRef}
      style={styles.wrapper}
    >
      <button
        type="button"
        onClick={handleBellClick}
        style={styles.bellButton}
        aria-label="Notifications"
      >
        <span style={styles.bellIcon}>
          🔔
        </span>

        {unreadCount > 0 && (
          <span style={styles.badge}>
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={styles.dropdown}>
          <div style={styles.header}>
            <div>
              <h3 style={styles.title}>
                Notifications
              </h3>

              <p style={styles.subtitle}>
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount === 1
                        ? ""
                        : "s"
                    }`
                  : "You are all caught up"}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                style={
                  styles.markAllButton
                }
              >
                Mark all read
              </button>
            )}
          </div>

          <div style={styles.divider} />

          {loading ? (
            <div
              style={
                styles.messageState
              }
            >
              <div style={styles.loader} />
              <p>Loading notifications...</p>
            </div>
          ) : error ? (
            <div
              style={
                styles.errorState
              }
            >
              {error}
            </div>
          ) : notifications.length ===
            0 ? (
            <div
              style={
                styles.messageState
              }
            >
              <div
                style={styles.emptyIcon}
              >
                🔔
              </div>

              <h4 style={styles.emptyTitle}>
                No notifications
              </h4>

              <p style={styles.emptyText}>
                New healthcare updates
                will appear here.
              </p>
            </div>
          ) : (
            <div
              style={
                styles.notificationList
              }
            >
              {notifications.map(
                (notification) => (
                  <button
                    key={
                      notification._id
                    }
                    type="button"
                    onClick={() =>
                      markAsRead(
                        notification
                      )
                    }
                    style={{
                      ...styles.notificationItem,
                      backgroundColor:
                        notification.isRead
                          ? "#ffffff"
                          : "#eff6ff",
                    }}
                  >
                    <div
                      style={
                        styles.notificationIcon
                      }
                    >
                      {getNotificationIcon(
                        notification.type
                      )}
                    </div>

                    <div
                      style={
                        styles.notificationContent
                      }
                    >
                      <div
                        style={
                          styles.notificationTitleRow
                        }
                      >
                        <h4
                          style={
                            styles.notificationTitle
                          }
                        >
                          {
                            notification.title
                          }
                        </h4>

                        {!notification.isRead && (
                          <span
                            style={
                              styles.unreadDot
                            }
                          />
                        )}
                      </div>

                      <p
                        style={
                          styles.notificationMessage
                        }
                      >
                        {
                          notification.message
                        }
                      </p>

                      <p
                        style={
                          styles.notificationTime
                        }
                      >
                        {formatTimeAgo(
                          notification.createdAt
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(event) =>
                        deleteNotification(
                          event,
                          notification._id
                        )
                      }
                      style={
                        styles.deleteButton
                      }
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </button>
                )
              )}
            </div>
          )}

          <div style={styles.footer}>
            <button
              type="button"
              onClick={() =>
                loadNotifications(true)
              }
              style={
                styles.refreshButton
              }
            >
              ↻ Refresh Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    position: "relative",
    display: "inline-flex",
  },

  bellButton: {
    width: "42px",
    height: "42px",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    cursor: "pointer",
    boxShadow:
      "0 4px 12px rgba(15,23,42,0.07)",
  },

  bellIcon: {
    fontSize: "21px",
  },

  badge: {
    minWidth: "19px",
    height: "19px",
    padding: "0 5px",
    boxSizing: "border-box",
    position: "absolute",
    top: "-6px",
    right: "-6px",
    borderRadius: "999px",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    border: "2px solid #ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "10px",
    fontWeight: "800",
  },

  dropdown: {
    width: "380px",
    maxHeight: "520px",
    position: "absolute",
    top: "52px",
    right: 0,
    zIndex: 9999,
    overflow: "hidden",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow:
      "0 24px 55px rgba(15,23,42,0.18)",
  },

  header: {
    padding: "17px 18px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "flex-start",
    gap: "14px",
  },

  title: {
    margin: 0,
    color: "#172554",
    fontSize: "18px",
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  markAllButton: {
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    cursor: "pointer",
  },

  divider: {
    height: "1px",
    backgroundColor: "#e2e8f0",
  },

  notificationList: {
    maxHeight: "390px",
    overflowY: "auto",
  },

  notificationItem: {
    width: "100%",
    padding: "14px 13px",
    border: "none",
    borderBottom:
      "1px solid #f1f5f9",
    display: "flex",
    alignItems: "flex-start",
    gap: "11px",
    textAlign: "left",
    cursor: "pointer",
  },

  notificationIcon: {
    width: "38px",
    height: "38px",
    minWidth: "38px",
    borderRadius: "11px",
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "18px",
  },

  notificationContent: {
    flex: 1,
    minWidth: 0,
  },

  notificationTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  },

  notificationTitle: {
    margin: 0,
    color: "#172554",
    fontSize: "13px",
    fontWeight: "800",
  },

  unreadDot: {
    width: "7px",
    height: "7px",
    minWidth: "7px",
    borderRadius: "50%",
    backgroundColor: "#2563eb",
  },

  notificationMessage: {
    margin: "6px 0 0",
    color: "#475569",
    fontSize: "11px",
    lineHeight: "1.55",
  },

  notificationTime: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "10px",
  },

  deleteButton: {
    width: "25px",
    height: "25px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "transparent",
    color: "#94a3b8",
    fontSize: "18px",
    cursor: "pointer",
  },

  messageState: {
    minHeight: "220px",
    padding: "25px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#64748b",
    textAlign: "center",
  },

  emptyIcon: {
    fontSize: "36px",
  },

  emptyTitle: {
    margin: "11px 0 5px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    maxWidth: "230px",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  loader: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "4px solid #dbeafe",
    borderTop:
      "4px solid #2563eb",
    animation:
      "spin 0.8s linear infinite",
  },

  errorState: {
    margin: "16px",
    padding: "13px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontSize: "12px",
    fontWeight: "700",
  },

  footer: {
    padding: "11px 14px",
    borderTop:
      "1px solid #e2e8f0",
    backgroundColor: "#f8fafc",
    textAlign: "center",
  },

  refreshButton: {
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    cursor: "pointer",
  },
};

export default NotificationBell;