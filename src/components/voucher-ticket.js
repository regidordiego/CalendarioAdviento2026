import { escapeHtml as e } from "../lib/html.js";

function ticketEmblem(index) {
  return index === 0
    ? `<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M27 43C17 35 10 28 10 20c0-11 14-15 20-5 6-10 20-6 20 5 0 8-8 16-20 25m25-3c-10-8-16-14-16-21 0-9 11-13 16-5 5-8 16-4 16 5 0 7-6 13-16 21Z"/></svg>`
    : `<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M18 33c4-5 10-5 13-1 5-8 16-8 21 0 5-3 12 0 12 7H18c-4-2-4-5 0-6Zm2 6 7 15h29l7-15M30 27c0-7 13-7 16-1m-7-3c-1-5 4-7 8-6m7 10c5-3 9 1 8 5"/></svg>`;
}

export function voucherTicketMarkup(voucher, index) {
  return `<div class="voucher-ticket" data-voucher="${e(voucher.id)}">
    <button type="button" class="voucher-turn" aria-label="Leer reverso del vale ${e(voucher.id)}" aria-pressed="false">
      <span class="voucher-face voucher-front" aria-hidden="false">
        <span class="voucher-ribbon">VALE ${e(voucher.id)}</span>
        <span class="voucher-emblem" aria-hidden="true">${ticketEmblem(index)}</span>
        <strong>${e(voucher.title)}</strong>
        <span class="voucher-small">Para canjear cuando tú quieras</span>
      </span>
      <span class="voucher-face voucher-back" aria-hidden="true">
        <span class="voucher-ribbon">VALE ${e(voucher.id)}</span>
        <strong>${e(voucher.description)}</strong>
        <span class="voucher-small">Para disfrutar juntos</span>
      </span>
    </button>
  </div>`;
}

export function voucherGalleryMarkup(selected, completeMessage = "Dos vales, muchas ganas de disfrutarlos contigo. ❤️") {
  return `<div class="voucher-gallery">
    <p class="voucher-turn-hint">Toca un vale para leer su reverso.</p>
    ${selected.map(voucherTicketMarkup).join("")}
    <p class="voucher-complete">${e(completeMessage)}</p>
  </div>`;
}

export function attachVoucherTurn(root, signal) {
  root.addEventListener("click", (event) => {
    const turn = event.target.closest(".voucher-turn");
    if (!turn) return;
    const flipped = turn.getAttribute("aria-pressed") !== "true";
    turn.setAttribute("aria-pressed", String(flipped));
    turn.closest(".voucher-ticket").classList.toggle("is-flipped", flipped);
    turn.setAttribute("aria-label", `${flipped ? "Mostrar anverso" : "Leer reverso"} del vale ${turn.closest(".voucher-ticket").dataset.voucher}`);
    turn.querySelector(".voucher-front").setAttribute("aria-hidden", String(flipped));
    turn.querySelector(".voucher-back").setAttribute("aria-hidden", String(!flipped));
  }, signal ? { signal } : undefined);
}
