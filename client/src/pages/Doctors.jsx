import { useEffect, useState } from "react";
import api from "../api/api";

const emptyForm = {
  name: "",
  specialization: "",
  department: "",
  phone: "",
  email: "",
  availableDays: "",
  consultationFee: "",
};

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDoctors = async () => {
    try {
      const { data } = await api.get(`/doctors?search=${search}`);
      setDoctors(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load doctors");
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [search]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const payload = {
      ...form,
      availableDays: form.availableDays
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
    };
    try {
      if (editId) {
        await api.put(`/doctors/${editId}`, payload);
        setSuccess("Doctor updated");
      } else {
        await api.post("/doctors", payload);
        setSuccess("Doctor added");
      }
      setForm(emptyForm);
      setEditId(null);
      fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleEdit = (d) => {
    setForm({
      name: d.name,
      specialization: d.specialization,
      department: d.department,
      phone: d.phone,
      email: d.email || "",
      availableDays: (d.availableDays || []).join(", "),
      consultationFee: d.consultationFee,
    });
    setEditId(d._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor?")) return;
    await api.delete(`/doctors/${id}`);
    fetchDoctors();
  };

  return (
    <div>
      <h1>Doctors</h1>
      {error && <p className="error-msg">{error}</p>}
      {success && <p className="success-msg">{success}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="specialization" placeholder="Specialization" value={form.specialization} onChange={handleChange} required />
        <input name="department" placeholder="Department" value={form.department} onChange={handleChange} required />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="availableDays" placeholder="Days: Monday, Wednesday" value={form.availableDays} onChange={handleChange} />
        <input name="consultationFee" type="number" placeholder="Consultation fee" value={form.consultationFee} onChange={handleChange} required />
        <button>{editId ? "Update Doctor" : "Add Doctor"}</button>
      </form>

      <input
        className="search"
        placeholder="Search doctor..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table className="table">
        <thead>
          <tr><th>Name</th><th>Specialization</th><th>Department</th><th>Fee</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {doctors.map((d) => (
            <tr key={d._id}>
              <td>{d.name}</td>
              <td>{d.specialization}</td>
              <td>{d.department}</td>
              <td>₹{d.consultationFee}</td>
              <td>
                <button onClick={() => handleEdit(d)}>Edit</button>{" "}
                <button className="danger" onClick={() => handleDelete(d._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Doctors;