import { useEffect, useState } from "react";
import API from "../api";
import { emptyForm } from "../utils/patientConstants";
import { getTodayString, formatApiError } from "../utils/patientHelpers";
import { validatePatientForm } from "../utils/patientValidation";

export default function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const todayString = getTodayString();

  const loadPatients = async (errorMessage) => {
    try {
      const response = await API.get("patients/");
      setPatients(response.data);
    } catch (err) {
      console.error(err);
      setError(errorMessage);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadInitialPatients = async () => {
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

    loadInitialPatients();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    setForm((previousForm) => ({
      ...previousForm,
      [event.target.name]: event.target.value,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const openAddForm = () => {
    resetForm();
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
    resetForm();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validatePatientForm(form, todayString);

    if (validationError) {
      setError(validationError);
      return;
    }

    const age = Number(String(form.age).trim());
    const patientData = { ...form, name: form.name.trim(), age };
    setSaving(true);

    try {
      if (editingId) {
        await API.put(`patients/${editingId}/`, patientData);
      } else {
        await API.post("patients/", patientData);
      }

      closeForm();
      await loadPatients("Unable to refresh patients. Check that the backend is running.");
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
      await loadPatients("Unable to refresh patients. Check that the backend is running.");
    } catch (err) {
      console.error(err);
      setError("Unable to delete patient.");
    }
  };

  const handleDischarge = async (patient) => {
    if (!window.confirm(`Mark ${patient.name} as discharged?`)) return;

    try {
      await API.patch(`patients/${patient.id}/`, { status: "Discharged" });
      await loadPatients("Unable to refresh patients. Check that the backend is running.");
    } catch (err) {
      console.error(err);
      setError("Unable to update patient status.");
    }
  };

  return {
    patients, loading, showForm, editingId, form, saving, error,
    todayString, handleChange, openAddForm, openEditForm, closeForm,
    handleSubmit, handleDelete, handleDischarge,
  };
}
