
import { useEffect, useState } from "react";
import API from "./api";
import PatientForm from "./components/PatientForm";
import PatientFilters from "./components/PatientFilters";
import PatientTable from "./components/PatientTable";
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
        <PatientForm
          form={form}
          editingId={editingId}
          error={error}
          saving={saving}
          todayString={todayString}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          closeForm={closeForm}
        />
      )}

      <PatientFilters
        search={search}
        setSearch={setSearch}
        wardFilter={wardFilter}
        setWardFilter={setWardFilter}
        departmentFilter={departmentFilter}
        setDepartmentFilter={setDepartmentFilter}
        doctorFilter={doctorFilter}
        setDoctorFilter={setDoctorFilter}
      />

      <PatientTable
        loading={loading}
        filteredPatients={filteredPatients}
        emptyMessage={emptyMessage}
        onEdit={openEditForm}
        onDischarge={handleDischarge}
        onDelete={handleDelete}
      />
    </main>
  );
}

export default App;
