import { useEffect, useState } from "react";
import api from "../api/api";

const emptyForm = {
  name: "",
  age: "",
  gender: "Female",
  phone: "",
  email: "",
  address: "",
  medicalHistory: "",
};

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPatients = async () => {
    try {
      const { data } = await api.get(`/patients?search=${search}`);
      setPatients(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load patients");
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editId) {
        await api.put(`/patients/${editId}`, form);
        setSuccess("Patient updated");
      } else {
        await api.post("/patients", form);
        setSuccess("Patient added");
      }
      setForm(emptyForm);
      setEditId(null);
      fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      age: p.age,
      gender: p.gender,
      phone: p.phone,
      email: p.email || "",
      address: p.address || "",
      medicalHistory: p.medicalHistory || "",
    });
    setEditId(p._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this patient?")) return;
    await api.delete(`/patients/${id}`);
    fetchPatients();
  };

  return (
    <div>
      <h1>Patients</h1>
      {error && <p className="error-msg">{error}</p>}
      {success && <p className="success-msg">{success}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="age" type="number" placeholder="Age" value={form.age} onChange={handleChange} required />
        <select name="gender" value={form.gender} onChange={handleChange}>
          <option>Female</option>
          <option>Male</option>
          <option>Other</option>
        </select>
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
        <input name="medicalHistory" placeholder="Medical history" value={form.medicalHistory} onChange={handleChange} />
        <button>{editId ? "Update Patient" : "Add Patient"}</button>
      </form>

      <input
        className="search"
        placeholder="Search patient..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table className="table">
        <thead>
          <tr><th>Name</th><th>Age</th><th>Gender</th><th>Phone</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.age}</td>
              <td>{p.gender}</td>
              <td>{p.phone}</td>
              <td>
                <button onClick={() => handleEdit(p)}>Edit</button>{" "}
                <button className="danger" onClick={() => handleDelete(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Patients;