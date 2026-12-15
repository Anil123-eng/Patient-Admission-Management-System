import { WARDS, DEPARTMENTS, DOCTORS } from "../utils/patientConstants";

function PatientFilters({
  search,
  setSearch,
  wardFilter,
  setWardFilter,
  departmentFilter,
  setDepartmentFilter,
  doctorFilter,
  setDoctorFilter,
}) {
  return (
    <section className="filters" aria-label="Search and filter patients">
      <input
        type="search"
        aria-label="Search patients by name"
        placeholder="Search patient by name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select aria-label="Filter by ward" value={wardFilter}
        onChange={(e) => setWardFilter(e.target.value)}>
        <option value="">All Wards</option>
        {WARDS.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
      </select>

      <select aria-label="Filter by department" value={departmentFilter}
        onChange={(e) => setDepartmentFilter(e.target.value)}>
        <option value="">All Departments</option>
        {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
      </select>

      <select aria-label="Filter by doctor" value={doctorFilter}
        onChange={(e) => setDoctorFilter(e.target.value)}>
        <option value="">All Doctors</option>
        {DOCTORS.map((doctor) => <option key={doctor} value={doctor}>{doctor}</option>)}
      </select>
    </section>
  );
}

export default PatientFilters;
