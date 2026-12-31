import { useEffect, useState } from "react";
import api from "../api/api";

const emptyForm = {
  patient: "",
  doctor: "",
  date: "",
  time: "",
  reason: "",
  status: "Booked",
};

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get(
        statusFilter ? `/appointments?status=${statusFilter}` : "/appointments"
      );
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load appointments");
    }
  };

  useEffect(() => {
    const loadLists = async () => {
      const [p, d] = await Promise.all([
        api.get("/patients"),
        api.get("/doctors"),
      ]);
      setPatients(p.data);
      setDoctors(d.data);
    };
    loadLists();
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editId) {
        await api.put(`/appointments/${editId}`, form);
        setSuccess("Appointment updated");
      } else {
        await api.post("/appointments", form);
        setSuccess("Appointment booked");
      }
      setForm(emptyForm);
      setEditId(null);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleEdit = (a) => {
    setForm({
      patient: a.patient?._id || a.patient,
      doctor: a.doctor?._id || a.doctor,
      date: a.date.slice(0, 10),
      time: a.time,
      reason: a.reason || "",
      status: a.status,
    });
    setEditId(a._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    await api.delete(`/appointments/${id}`);
    fetchAppointments();
  };

  return (
    <div>
      <h1>Appointments</h1>
      {error && <p className="error-msg">{error}</p>}
      {success && <p className="success-msg">{success}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <select name="patient" value={form.patient} onChange={handleChange} required>
          <option value="">Select patient</option>
          {patients.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <select name="doctor" value={form.doctor} onChange={handleChange} required>
          <option value="">Select doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>
          ))}
        </select>
        <input name="date" type="date" value={form.date} onChange={handleChange} required />
        <input name="time" placeholder="Time: 10:00 AM" value={form.time} onChange={handleChange} required />
        <input name="reason" placeholder="Reason" value={form.reason} onChange={handleChange} />
        <select name="status" value={form.status} onChange={handleChange}>
          <option>Booked</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
        <button>{editId ? "Update Appointment" : "Book Appointment"}</button>
      </form>

      <select
        className="search"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="">All status</option>
        <option>Booked</option>
        <option>Completed</option>
        <option>Cancelled</option>
      </select>

      <table className="table">
        <thead>
          <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a._id}>
              <td>{a.patient?.name}</td>
              <td>{a.doctor?.name}</td>
              <td>{new Date(a.date).toLocaleDateString()}</td>
              <td>{a.time}</td>
              <td>{a.status}</td>
              <td>
                <button onClick={() => handleEdit(a)}>Edit</button>{" "}
                <button className="danger" onClick={() => handleDelete(a._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Appointments;