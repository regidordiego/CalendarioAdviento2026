export function dateInZone(now = new Date(), timeZone = "Europe/Madrid") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type) => parts.find((part) => part.type === type).value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}
export function dayDate(day, config) {
  return `${config.year}-${String(config.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function isUnlocked(day, today, config) {
  return today >= dayDate(day, config);
}
export function dayState(day, today, opened, config) {
  if (!isUnlocked(day, today, config)) return "locked";
  return opened.includes(day) ? "opened" : "available";
}
export function readableDate(iso, options = {}) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    ...options,
  }).format(new Date(`${iso}T12:00:00Z`));
}
