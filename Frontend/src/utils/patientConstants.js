export const GENDERS = ["Male", "Female", "Other"];
export const WARDS = ["General", "ICU", "Private", "Emergency"];

export const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "General Medicine",
  "Pediatrics",
];

export const DOCTORS = ["Dr. Ravi", "Dr. Priya", "Dr. Kumar", "Dr. Anjali"];

export const FIELD_LABELS = {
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

export const emptyForm = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: "",
  status: "Admitted",
};
