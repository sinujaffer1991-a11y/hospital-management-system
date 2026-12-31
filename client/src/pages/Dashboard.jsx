import { useEffect, useState } from "react";
import api from "../api/api";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/dashboard");
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error-msg">{error}</p>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="cards">
        <div className="card"><h3>Total Patients</h3><p>{stats.totalPatients}</p></div>
        <div className="card"><h3>Total Doctors</h3><p>{stats.totalDoctors}</p></div>
        <div className="card"><h3>Appointments</h3><p>{stats.totalAppointments}</p></div>
        <div className="card"><h3>Today</h3><p>{stats.todaysAppointments}</p></div>
      </div>

      <h2>Recent Patients</h2>
      <ul className="list">
        {stats.recentPatients.map((p) => (
          <li key={p._id}>{p.name} — {p.phone}</li>
        ))}
      </ul>

      <h2>Upcoming Appointments</h2>
      <ul className="list">
        {stats.upcomingAppointments.map((a) => (
          <li key={a._id}>
            {a.patient?.name} with {a.doctor?.name} —{" "}
            {new Date(a.date).toLocaleDateString()} {a.time}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;