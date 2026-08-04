import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const location = useLocation();

  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader} />

        <p style={styles.loadingText}>
          Checking authentication...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  const currentRole = String(
    user.role || ""
  )
    .trim()
    .toLowerCase();

  const normalizedAllowedRoles =
    allowedRoles.map((role) =>
      String(role).trim().toLowerCase()
    );

  const hasRoleRestriction =
    normalizedAllowedRoles.length > 0;

  const hasPermission =
    !hasRoleRestriction ||
    normalizedAllowedRoles.includes(
      currentRole
    );

  if (hasPermission) {
    return <Outlet />;
  }

  const roleDashboardMap = {
    admin: "/admin-dashboard",
    patient: "/patient-dashboard",
    donor: "/incoming-blood-requests",
    doctor: "/dashboard",
  };

  const redirectPath =
    roleDashboardMap[currentRole] ||
    "/login";

  return (
    <Navigate
      to={redirectPath}
      replace
    />
  );
};

const styles = {
  loadingPage: {
    width: "100%",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "14px",
    backgroundColor: "#f1f5f9",
    fontFamily: "Arial, sans-serif",
  },

  loader: {
    width: "44px",
    height: "44px",
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },

  loadingText: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
  },
};

export default ProtectedRoute;