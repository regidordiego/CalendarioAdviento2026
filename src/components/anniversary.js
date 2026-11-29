import { config } from "../data/calendar.js";
import { finalSurprisePhotos } from "../data/photos.js";
import { readableDate } from "../lib/dates.js";
import { escapeHtml as e } from "../lib/html.js";
import { cordobaArt, icon } from "./art.js";
import { letterMarkup, photoStrip } from "./content.js";

export function finalInvitation(access) {
  if (access === "hidden") return "";
  const { date, teaser, cta } = config.anniversary;
  const waiting = access === "waiting";
  return `<section class="anniversary-teaser" aria-label="Sorpresa final">
    <span class="secret-number" aria-hidden="true">${Number(date.slice(-2))}</span>
    <h3>${e(teaser)}</h3>
    ${waiting ? `<p>Reserva este sobre para el ${e(readableDate(date))}.</p>` : ""}
    <button class="primary-button" data-anniversary aria-disabled="${waiting}">${icon(waiting ? "lock" : "envelope")}${e(cta)}</button>
  </section>`;
}

export function anniversaryContent(anniversary) {
  const letter = letterMarkup(anniversary.letter) ||
    `<div class="letter-paper sealed-letter" aria-label="Sobre para la carta de aniversario">${icon("envelope")}<span>Para ti, con amor.</span></div>`;
  const milestones = anniversary.timeline.map(({ date, title, memoryText }) =>
    `<li><small>${e(date)}</small><strong>${e(title)}</strong>${memoryText ? `<p>${e(memoryText)}</p>` : ""}</li>`
  ).join("");
  return `<div class="anniversary-scene"><span>${anniversary.years}<small>años contigo</small></span>${cordobaArt()}</div>
    <section><h3>Mi carta para ti</h3>${letter}</section>
    <section><h3>Nuestro álbum</h3>${photoStrip(finalSurprisePhotos, "Fotografías de aniversario")}</section>
    <section><h3>Nuestra historia</h3><ol class="memory-timeline">${milestones}</ol></section>`;
}
