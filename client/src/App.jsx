import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import ForgotPassword from "./pages/ForgotPassword";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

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

import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";

import AdminDashboard from "./pages/admin/AdminDashboard";
import DoctorManagement from "./pages/admin/DoctorManagement";
import PatientManagement from "./pages/admin/PatientManagement";
import AppointmentManagement from "./pages/admin/AppointmentManagement";
import BloodRequestManagement from "./pages/admin/BloodRequestManagement";
import AnalyticsDashboard from "./pages/admin/AnalyticsDashboard";
import AIReportManagement from "./pages/admin/AIReportManagement";

import ResetPassword from "./pages/ResetPassword";
import DonorManagement from "./pages/admin/DonorManagement";
import DonorProfile from "./pages/donor/DonorProfile";
import MedicalHistory from "./pages/patient/MedicalHistory";

const App = () => {
  return (
    <Routes>
      {/* Default Route */}
      <Route
        path="/"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

      {/* Public Routes */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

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
          <ProtectedRoute
            allowedRoles={["patient"]}
          />
        }
      >
        <Route
          path="/patient-dashboard"
          element={<PatientDashboard />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/doctors"
          element={<Doctors />}
        />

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

      {/* Patient and Donor Protected Routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "patient",
              "donor",
            ]}
          />
        }
      >
        <Route
          path="/incoming-blood-requests"
          element={<IncomingBloodRequests />}
        />
      </Route>

      {/* Doctor Protected Routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["doctor"]}
          />
        }
      >
        <Route
          path="/doctor-dashboard"
          element={<DoctorDashboard />}
        />

        <Route
          path="/doctor-profile"
          element={<DoctorProfile />}
        />

        <Route
          path="/doctor-appointments"
          element={<DoctorAppointments />}
        />
      </Route>

      {/* Admin Protected Routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["admin"]}
          />
        }
      >
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin-doctors"
          element={<DoctorManagement />}
        />

        <Route
          path="/admin-patients"
          element={<PatientManagement />}
        />

        <Route
          path="/admin-appointments"
          element={<AppointmentManagement />}
        />

        <Route
          path="/admin-blood-requests"
          element={<BloodRequestManagement />}
        />
      </Route>

      {/* Unknown Route - Always Keep Last */}
      <Route
        path="*"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />
      <Route
  path="/admin-analytics"
  element={<AnalyticsDashboard />}
/>
<Route
  path="/admin-ai-reports"
  element={<AIReportManagement />}
/>
<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
<Route
  path="/reset-password/:token"
  element={<ResetPassword />}
/>
<Route
  path="/admin-donors"
  element={<DonorManagement />}
/>
<Route
  element={
    <ProtectedRoute
      allowedRoles={["donor"]}
    />
  }
>
  <Route
    path="/donor-profile"
    element={<DonorProfile />}
  />

  <Route
    path="/incoming-blood-requests"
    element={<IncomingBloodRequests />}
  />
</Route>
<Route
  path="/medical-history"
  element={<MedicalHistory />}
/>

    </Routes>
  );
};

export default App;