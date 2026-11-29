import { config } from "../data/calendar.js";
import { labels } from "../data/labels.js";
import { dayDate, readableDate } from "../lib/dates.js";
import { escapeHtml as e } from "../lib/html.js";
import { icon } from "./art.js";

const formats = [
  "arch", "envelope", "diecut", "box", "tag", "arch",
  "paper", "box", "arch-sage", "envelope", "ribbed", "paper-sage",
  "paper-wine", "tag", "diecut", "envelope-wine", "paper", "diecut",
  "paper-sage", "ribbed", "envelope", "paper-wine", "tag", "box-wine",
];


export function doorMarkup(item) {
  const state = item.status;
  const status = item.isToday && !item.opened ? "Para hoy" : labels[state];
  const accessible =
    state === "locked"
      ? `Día ${item.day}. Disponible el ${readableDate(dayDate(item.day, config))}`
      : `Día ${item.day}. ${state === "opened" ? "Volver a ver la sorpresa" : "Abrir sorpresa"}`;
  return `<button type="button" class="door door-${(item.day - 1) % 8} object-${formats[item.day - 1]} ${state} ${item.isToday ? "door-today" : ""} ${item.special && !item.locked ? "door-special" : ""} ${item.day === 24 ? "door-finale" : ""}" data-day="${item.day}" ${item.isToday ? 'aria-current="date"' : ""} aria-label="${e(accessible)}" aria-disabled="${item.locked}">
    <span class="door-border"></span><span class="door-ornament" aria-hidden="true"></span><span class="object-detail" aria-hidden="true"></span>
    <span class="door-number">${String(item.day).padStart(2, "0")}</span>
    <span class="door-status">${state === "available" ? "" : icon(state === "locked" ? "lock" : "check")}<span>${e(status)}</span></span>

  </button>`;
}
