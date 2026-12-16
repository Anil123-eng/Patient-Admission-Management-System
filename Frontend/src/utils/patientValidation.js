import { GENDERS, WARDS, DEPARTMENTS, DOCTORS } from "./patientConstants";

export const validatePatientForm = (form, todayString) => {
  const name = form.name.trim();

  if (!name || !/^[A-Za-z ]+$/.test(name)) {
    return "Name is required and must contain letters only.";
  }

  const ageValue = String(form.age).trim();
  const age = Number(ageValue);

  if (ageValue === "" || !Number.isInteger(age) || age < 0 || age > 120) {
    return "Age must be a whole number between 0 and 120.";
  }

  if (
    !GENDERS.includes(form.gender) ||
    !WARDS.includes(form.ward) ||
    !DEPARTMENTS.includes(form.department) ||
    !DOCTORS.includes(form.doctor)
  ) {
    return "Please select a valid Gender, Ward, Department and Doctor.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.admission_date)) {
    return "Admission date is required.";
  }

  if (form.admission_date > todayString) {
    return "Admission date cannot be in the future.";
  }

  return "";
};
