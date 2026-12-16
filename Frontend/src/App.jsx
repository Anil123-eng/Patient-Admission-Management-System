import { useMemo, useState } from "react";
import PatientForm from "./components/PatientForm";
import PatientFilters from "./components/PatientFilters";
import PatientTable from "./components/PatientTable";
import usePatients from "./hooks/usePatients";
import "./App.css";

function App() {
  const {
    patients, loading, showForm, editingId, form, saving, error,
    todayString, handleChange, openAddForm, openEditForm,
    closeForm, handleSubmit, handleDelete, handleDischarge,
  } = usePatients();

  const [search, setSearch] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) =>
      patient.name.toLowerCase().includes(search.toLowerCase()) &&
      (!wardFilter || patient.ward === wardFilter) &&
      (!departmentFilter || patient.department === departmentFilter) &&
      (!doctorFilter || patient.doctor === doctorFilter)
    );
  }, [patients, search, wardFilter, departmentFilter, doctorFilter]);

  const emptyMessage = patients.length === 0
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
        <div className="error-message" role="alert">{error}</div>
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
