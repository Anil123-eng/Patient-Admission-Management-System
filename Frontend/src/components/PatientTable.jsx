function PatientTable({
  loading,
  filteredPatients,
  emptyMessage,
  onEdit,
  onDischarge,
  onDelete,
}) {
  return (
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
                <th>Name</th><th>Age</th><th>Gender</th><th>Ward</th>
                <th>Department</th><th>Doctor</th><th>Admission Date</th>
                <th>Status</th><th>Actions</th>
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
                    <span className={`status-badge ${patient.status.toLowerCase()}`}>
                      {patient.status}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div className="action-buttons">
                      <button type="button" className="secondary-button"
                        onClick={() => onEdit(patient)}>Edit</button>
                      {patient.status === "Admitted" && (
                        <button type="button" className="secondary-button"
                          onClick={() => onDischarge(patient)}>Discharge</button>
                      )}
                      <button type="button" className="delete-button"
                        onClick={() => onDelete(patient)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default PatientTable;
