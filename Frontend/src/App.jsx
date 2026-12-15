
import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

const GENDERS = ["Male", "Female", "Other"];
const WARDS = ["General", "ICU", "Private", "Emergency"];
const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "General Medicine",
  "Pediatrics",
];
const DOCTORS = ["Dr. Ravi", "Dr. Priya", "Dr. Kumar", "Dr. Anjali"];

const FIELD_LABELS = {
  name: "Name",
  age: "Age",
  gender: "Gender",
  ward: "Ward",
  department: "Department",
  doctor: "Doctor",
  admission_date: "Admission date",
  status: "Status",
  detail: "",
  non_field_errors: "",
};

const emptyForm = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: "",
  status: "Admitted",
};

const getTodayString = () => {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatApiError = (err, fallback) => {
  const data = err.response?.data;

  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.join(" ");

  return Object.entries(data)
    .map(([field, messages]) => {
      const label = FIELD_LABELS[field] ?? field;
      const message = Array.isArray(messages) ? messages.join(" ") : String(messages);
      return label ? `${label}: ${message}` : message;
    })
    .join(" ");
};

function App() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const todayString = getTodayString();

  useEffect(() => {
    let cancelled = false;

    const loadPatients = async () => {
      try {
        const response = await API.get("patients/");
        if (!cancelled) setPatients(response.data);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError("Unable to load patients. Check that the backend is running.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPatients();

    return () => {
      cancelled = true;
    };
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await API.get("patients/");
      setPatients(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to refresh patients. Check that the backend is running.");
    }
  };

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (patient) => {
    setEditingId(patient.id);
    setForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      ward: patient.ward,
      department: patient.department,
      doctor: patient.doctor,
      admission_date: patient.admission_date,
      status: patient.status,
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !/^[A-Za-z ]+$/.test(form.name.trim())) {
      setError("Name is required and must contain letters only.");
      return;
    }

    const ageValue = String(form.age).trim();
    const age = Number(ageValue);

    if (ageValue === "" || !Number.isInteger(age) || age < 0 || age > 120) {
      setError("Age must be a whole number between 0 and 120.");
      return;
    }

    if (
      !GENDERS.includes(form.gender) ||
      !WARDS.includes(form.ward) ||
      !DEPARTMENTS.includes(form.department) ||
      !DOCTORS.includes(form.doctor)
    ) {
      setError("Please select a valid Gender, Ward, Department and Doctor.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.admission_date)) {
      setError("Admission date is required.");
      return;
    }

    if (form.admission_date > todayString) {
      setError("Admission date cannot be in the future.");
      return;
    }

    const patientData = {
      ...form,
      name: form.name.trim(),
      age,
    };

    setSaving(true);

    try {
      if (editingId) {
        await API.put(`patients/${editingId}/`, patientData);
      } else {
        await API.post("patients/", patientData);
      }

      closeForm();
      await fetchPatients();
    } catch (err) {
      console.error(err);
      setError(formatApiError(err, "Unable to save patient. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name}?`
    );

    if (!confirmed) return;

    try {
      await API.delete(`patients/${patient.id}/`);
      await fetchPatients();
    } catch (err) {
      console.error(err);
      setError("Unable to delete patient.");
    }
  };

  const handleDischarge = async (patient) => {
    const confirmed = window.confirm(
      `Mark ${patient.name} as discharged?`
    );

    if (!confirmed) return;

    try {
      await API.patch(`patients/${patient.id}/`, {
        status: "Discharged",
      });
      await fetchPatients();
    } catch (err) {
      console.error(err);
      setError("Unable to update patient status.");
    }
  };

  const filteredPatients = patients.filter((patient) => {
    const matchesName = patient.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesWard = !wardFilter || patient.ward === wardFilter;
    const matchesDepartment =
      !departmentFilter || patient.department === departmentFilter;
    const matchesDoctor = !doctorFilter || patient.doctor === doctorFilter;

    return (
      matchesName &&
      matchesWard &&
      matchesDepartment &&
      matchesDoctor
    );
  });

  const emptyMessage =
    patients.length === 0
      ? "No patients yet. Add a patient to get started."
      : "No patients match your search or filters.";

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>Patient Admission Management</h1>
        <button type="button" className="primary-button" onClick={openAddForm}>
          + Add Patient
        </button>
      </header>

      {error && !showForm && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form className="patient-form" onSubmit={handleSubmit} autoComplete="off">
          <h2>{editingId ? "Edit Patient" : "Add Patient"}</h2>

          {error && (
            <div className="error-message form-error" role="alert">
              {error}
            </div>
          )}

          <label>
            Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              pattern="[A-Za-z ]+"
              maxLength={100}
              required
            />
          </label>

          <label>
            Age
            <input
              name="age"
              type="number"
              min="0"
              max="120"
              step="1"
              value={form.age}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Gender
            <select name="gender" value={form.gender} onChange={handleChange} required>
              <option value="">Select Gender</option>
              {GENDERS.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ward
            <select name="ward" value={form.ward} onChange={handleChange} required>
              <option value="">Select Ward</option>
              {WARDS.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </select>
          </label>

          <label>
            Department
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </label>

          <label>
            Doctor
            <select name="doctor" value={form.doctor} onChange={handleChange} required>
              <option value="">Select Doctor</option>
              {DOCTORS.map((doctor) => (
                <option key={doctor} value={doctor}>
                  {doctor}
                </option>
              ))}
            </select>
          </label>

          <label>
            Admission Date
            <input
              name="admission_date"
              type="date"
              max={todayString}
              value={form.admission_date}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Patient"
                  : "Save Patient"}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="filters" aria-label="Search and filter patients">
        <input
          type="search"
          aria-label="Search patients by name"
          placeholder="Search patient by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter by ward"
          value={wardFilter}
          onChange={(e) => setWardFilter(e.target.value)}
        >
          <option value="">All Wards</option>
          {WARDS.map((ward) => (
            <option key={ward} value={ward}>
              {ward}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by department"
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by doctor"
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
        >
          <option value="">All Doctors</option>
          {DOCTORS.map((doctor) => (
            <option key={doctor} value={doctor}>
              {doctor}
            </option>
          ))}
        </select>
      </section>

      <section className="patient-list">
        <h2>Patients {!loading && `(${filteredPatients.length})`}</h2>

        {loading ? (
          <p className="empty-state">Loading patients...</p>
        ) : filteredPatients.length === 0 ? (
          <p className="empty-state">{emptyMessage}</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Ward</th>
                  <th>Department</th>
                  <th>Doctor</th>
                  <th>Admission Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td data-label="Name">{patient.name}</td>
                    <td data-label="Age">{patient.age}</td>
                    <td data-label="Gender">{patient.gender}</td>
                    <td data-label="Ward">{patient.ward}</td>
                    <td data-label="Department">{patient.department}</td>
                    <td data-label="Doctor">{patient.doctor}</td>
                    <td data-label="Admission Date">{patient.admission_date}</td>
                    <td data-label="Status">
                      <span
                        className={`status-badge ${patient.status.toLowerCase()}`}
                      >
                        {patient.status}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => openEditForm(patient)}
                        >
                          Edit
                        </button>

                        {patient.status === "Admitted" && (
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => handleDischarge(patient)}
                          >
                            Discharge
                          </button>
                        )}

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(patient)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
