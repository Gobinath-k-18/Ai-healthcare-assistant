import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/admin/dashboard-stats");
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40 }}>
        Loading Dashboard...
      </div>
    );
  }

  const stats = data.statistics;

  const cards = [
    {
      title: "Patients",
      value: stats.totalPatients,
      icon: "👨",
    },
    {
      title: "Doctors",
      value: stats.totalDoctors,
      icon: "👨‍⚕️",
    },
    {
      title: "Appointments",
      value: stats.totalAppointments,
      icon: "📅",
    },
    {
      title: "Blood Requests",
      value: stats.totalBloodRequests,
      icon: "🩸",
    },
    {
      title: "AI Reports",
      value: stats.totalAIReports,
      icon: "🤖",
    },
  ];

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>
        🏥 Admin Dashboard
      </h1>

      <div style={styles.grid}>
        {cards.map((card) => (
          <div key={card.title} style={styles.card}>
            <div style={styles.icon}>{card.icon}</div>

            <h2>{card.value}</h2>

            <p>{card.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  page: {
    padding: 30,
    background: "#f8fafc",
    minHeight: "100vh",
  },

  heading: {
    marginBottom: 30,
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(220px,1fr))",
    gap: 20,
  },

  card: {
    background: "#fff",
    borderRadius: 15,
    padding: 25,
    textAlign: "center",
    boxShadow: "0 5px 20px rgba(0,0,0,.08)",
  },

  icon: {
    fontSize: 40,
    marginBottom: 10,
  },
};

export default AdminDashboard;