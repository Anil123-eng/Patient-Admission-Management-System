import { GENDERS, WARDS, DEPARTMENTS, DOCTORS } from "../utils/patientConstants";

function PatientForm({
  form,
  editingId,
  error,
  saving,
  todayString,
  handleChange,
  handleSubmit,
  closeForm,
}) {
  return (
    <form className="patient-form" onSubmit={handleSubmit} autoComplete="off">
      <h2>{editingId ? "Edit Patient" : "Add Patient"}</h2>

      {error && (
        <div className="error-message form-error" role="alert">
          {error}
        </div>
      )}

      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange}
          pattern="[A-Za-z ]+" maxLength={100} required />
      </label>

      <label>
        Age
        <input name="age" type="number" min="0" max="120" step="1"
          value={form.age} onChange={handleChange} required />
      </label>

      <label>
        Gender
        <select name="gender" value={form.gender} onChange={handleChange} required>
          <option value="">Select Gender</option>
          {GENDERS.map((gender) => <option key={gender} value={gender}>{gender}</option>)}
        </select>
      </label>

      <label>
        Ward
        <select name="ward" value={form.ward} onChange={handleChange} required>
          <option value="">Select Ward</option>
          {WARDS.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
        </select>
      </label>

      <label>
        Department
        <select name="department" value={form.department} onChange={handleChange} required>
          <option value="">Select Department</option>
          {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
        </select>
      </label>

      <label>
        Doctor
        <select name="doctor" value={form.doctor} onChange={handleChange} required>
          <option value="">Select Doctor</option>
          {DOCTORS.map((doctor) => <option key={doctor} value={doctor}>{doctor}</option>)}
        </select>
      </label>

      <label>
        Admission Date
        <input name="admission_date" type="date" max={todayString}
          value={form.admission_date} onChange={handleChange} required />
      </label>

      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? "Saving..." : editingId ? "Update Patient" : "Save Patient"}
        </button>
        <button type="button" className="secondary-button"
          onClick={closeForm} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default PatientForm;
