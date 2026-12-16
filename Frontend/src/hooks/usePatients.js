import { useEffect, useState } from "react";
import API from "../api";
import { GENDERS, WARDS, DEPARTMENTS, DOCTORS, emptyForm } from "../utils/patientConstants";
import { getTodayString, formatApiError } from "../utils/patientHelpers";

export default function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const todayString = getTodayString();

  const fetchPatients = async () => {
    try {
      const response = await API.get("patients/");
      setPatients(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to refresh patients. Check that the backend is running.");
    }
  };

  useEffect(() => {
    let cancelled = false;

    API.get("patients/")
      .then((response) => {
        if (!cancelled) setPatients(response.data);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("Unable to load patients. Check that the backend is running.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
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

    const patientData = { ...form, name: form.name.trim(), age };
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
    if (!window.confirm(`Are you sure you want to delete ${patient.name}?`)) return;

    try {
      await API.delete(`patients/${patient.id}/`);
      await fetchPatients();
    } catch (err) {
      console.error(err);
      setError("Unable to delete patient.");
    }
  };

  const handleDischarge = async (patient) => {
    if (!window.confirm(`Mark ${patient.name} as discharged?`)) return;

    try {
      await API.patch(`patients/${patient.id}/`, { status: "Discharged" });
      await fetchPatients();
    } catch (err) {
      console.error(err);
      setError("Unable to update patient status.");
    }
  };

  return {
    patients, loading, showForm, editingId, form, saving, error, setError,
    todayString, handleChange, openAddForm, openEditForm, closeForm,
    handleSubmit, handleDelete, handleDischarge,
  };
}
