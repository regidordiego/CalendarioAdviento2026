// Resolve a local midnight through the configured IANA time zone, without
// assuming the visitor's device uses the same zone.
export function midnightInZone(isoDate, timeZone = "Europe/Madrid") {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utcGuess = Date.UTC(year, month - 1, day);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(utcGuess));
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  const wallAtGuess = Date.UTC(value("year"), value("month") - 1, value("day"),
    value("hour"), value("minute"), value("second"));
  return utcGuess - (wallAtGuess - utcGuess);
}

export function countdownParts(target, now) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
