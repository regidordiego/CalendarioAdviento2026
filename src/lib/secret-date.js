const months = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export function normalizeSecretDate(value) {
  const cleaned = String(value).toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bde\b/g, " ").trim();
  const words = /^\d{8}$/.test(cleaned)
    ? [cleaned.slice(0, 2), cleaned.slice(2, 4), cleaned.slice(4)]
    : cleaned.replace(/[./-]/g, " ").split(/\s+/);
  if (words.length !== 3) return "";
  const [dayText, monthText, yearText] = words;
  if (!/^\d{1,2}$/.test(dayText) || !/^\d{4}$/.test(yearText)) return "";
  const month = /^\d{1,2}$/.test(monthText)
    ? Number(monthText) : months.indexOf(monthText) + 1;
  const day = Number(dayText);
  if (day < 1 || month < 1 || month > 12 ||
    day > new Date(Date.UTC(Number(yearText), month, 0)).getUTCDate()) return "";
  return `${yearText}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
