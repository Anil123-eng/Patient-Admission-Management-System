import { FIELD_LABELS } from "./patientConstants";

export const getTodayString = () => {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

export const formatApiError = (err, fallback) => {
  const data = err.response?.data;

  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.join(" ");

  return Object.entries(data)
    .map(([field, messages]) => {
      const label = FIELD_LABELS[field] ?? field;
      const message = Array.isArray(messages)
        ? messages.join(" ")
        : String(messages);

      return label ? `${label}: ${message}` : message;
    })
    .join(" ");
};
