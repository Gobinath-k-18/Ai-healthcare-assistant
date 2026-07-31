import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const Doctors = () => {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors");

      console.log("Doctors API response:", response.data);

      const doctorList =
        response.data.doctors ||
        response.data.data ||
        response.data;

      setDoctors(Array.isArray(doctorList) ? doctorList : []);
    } catch (error) {
      console.error(
        "Doctors fetch error:",
        error.response?.data || error.message
      );

      setError(
        error.response?.data?.message ||
          "Failed to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  if (loading) {
    return (
      <div style={styles.page}>
        <h2>Loading doctors...</h2>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.heading}>Available Doctors</h1>

        {error && (
          <div style={styles.errorBox}>
            {error}
          </div>
        )}

        {!error && doctors.length === 0 && (
          <div style={styles.emptyBox}>
            No doctors found.
          </div>
        )}

        <div style={styles.grid}>
          {doctors.map((doctor) => (
            <div key={doctor._id} style={styles.card}>
              <h2 style={styles.doctorName}>
                {doctor.name || "Doctor"}
              </h2>

              <p>
                <strong>Specialization:</strong>{" "}
                {doctor.specialization || "Not available"}
              </p>

              <p>
                <strong>Qualification:</strong>{" "}
                {doctor.qualification || "Not available"}
              </p>

              <p>
                <strong>Hospital:</strong>{" "}
                {doctor.hospital || "Not available"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {doctor.location || "Not available"}
              </p>

              <p>
                <strong>Experience:</strong>{" "}
                {doctor.experience ?? 0} years
              </p>

              <p>
                <strong>Available Days:</strong>{" "}
                {Array.isArray(doctor.availableDays)
                  ? doctor.availableDays.join(", ")
                  : doctor.availableDays || "Not available"}
              </p>

              <p>
                <strong>Available Time:</strong>{" "}
                {doctor.availableTime || "Not available"}
              </p>

              <p>
                <strong>Consultation Fee:</strong>{" "}
                ₹{doctor.consultationFee ?? 0}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {doctor.isVerified
                  ? "Verified"
                  : "Not verified"}
              </p>

              <button
                type="button"
                style={styles.button}
                onClick={() =>
                  navigate("/book-appointment", {
                    state: { doctor },
                  })
                }
              >
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#111318",
    color: "#ffffff",
    padding: "40px 20px",
  },

  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },

  heading: {
    textAlign: "center",
    marginBottom: "30px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  },

  card: {
    backgroundColor: "#1b1e24",
    border: "1px solid #343a46",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.25)",
  },

  doctorName: {
    marginTop: 0,
    color: "#60a5fa",
  },

  button: {
    width: "100%",
    marginTop: "12px",
    padding: "12px",
    border: "none",
    borderRadius: "7px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: "600",
    cursor: "pointer",
  },

  errorBox: {
    backgroundColor: "#4a1f24",
    color: "#ff9da5",
    padding: "14px",
    borderRadius: "8px",
    marginBottom: "20px",
    textAlign: "center",
  },

  emptyBox: {
    backgroundColor: "#1b1e24",
    padding: "20px",
    borderRadius: "8px",
    textAlign: "center",
  },
};

export default Doctors;