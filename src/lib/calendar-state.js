import { dayDate, dayState } from "./dates.js";

// Never store date-derived flags. Recompute them for the current Madrid day,
// including after a clock change or returning to an earlier preview date.
export function resolveDoor(item, today, openedDays, config) {
  const status = dayState(item.day, today, openedDays, config);
  return {
    ...item,
    status,
    locked: status === "locked",
    opened: status === "opened",
    isToday: today === dayDate(item.day, config),
  };
}

export function finalAccess(doors, today, anniversaryDate, requireDate) {
  if (!doors.length || !doors.every((door) => door.opened)) return "hidden";
  if (requireDate && today < anniversaryDate) return "waiting";
  return "ready";
}
