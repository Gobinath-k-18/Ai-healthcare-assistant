import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";

import PatientDashboard from "./pages/patient/PatientDashboard";
import Profile from "./pages/patient/Profile";
import Doctors from "./pages/patient/Doctors";
import BookAppointment from "./pages/patient/BookAppointment";
import Appointments from "./pages/patient/Appointments";
import BloodDonors from "./pages/patient/BloodDonors";
import RegisterDonor from "./pages/patient/RegisterDonor";
import BloodRequests from "./pages/patient/BloodRequests";
import SymptomChecker from "./pages/patient/SymptomChecker";
import SymptomHistory from "./pages/patient/SymptomHistory";

import IncomingBloodRequests from "./pages/donor/IncomingBloodRequests";
import AdminDashboard from "./pages/admin/AdminDashboard";

const App = () => {
  return (
    <Routes>
      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* General Protected Route */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
      </Route>

      {/* Patient Protected Routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["patient"]} />
        }
      >
        <Route
          path="/patient-dashboard"
          element={<PatientDashboard />}
        />

        <Route path="/profile" element={<Profile />} />

        <Route path="/doctors" element={<Doctors />} />

        <Route
          path="/book-appointment"
          element={<BookAppointment />}
        />

        <Route
          path="/appointments"
          element={<Appointments />}
        />

        <Route
          path="/blood-donors"
          element={<BloodDonors />}
        />

        <Route
          path="/register-donor"
          element={<RegisterDonor />}
        />

        <Route
          path="/blood-requests"
          element={<BloodRequests />}
        />

        <Route
          path="/symptom-checker"
          element={<SymptomChecker />}
        />

        <Route
          path="/symptom-history"
          element={<SymptomHistory />}
        />
      </Route>

      {/* Donor Protected Routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["patient", "donor"]}
          />
        }
      >
        <Route
          path="/incoming-blood-requests"
          element={<IncomingBloodRequests />}
        />
      </Route>

      {/* Unknown Route */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
      <Route
  path="/admin-dashboard"
  element={<AdminDashboard />}
/>
    </Routes>
  );
};

export default App;