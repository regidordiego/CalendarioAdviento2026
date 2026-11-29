import { escapeHtml as e } from "../lib/html.js";
import { afterMotion } from "./gestures.js";
import "./gift-box.css";

export const giftBox = {
  title: "Este es un poquito más especial…",
  instruction: "Empieza deshaciendo el lazo.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="gift-box-stage" data-state="closed">
      <div class="gift-box-object">
        <div class="gift-box-base" aria-hidden="true"></div>
        <article class="gift-box-letter" aria-hidden="true"><span>DICIEMBRE · DÍA 23</span><p>${e(message)}</p></article>
        <button type="button" class="gift-box-lid" aria-label="Abrir la tapa de la caja"></button>
        <div class="gift-box-band gift-box-band-vertical" aria-hidden="true"></div>
        <div class="gift-box-band gift-box-band-horizontal" aria-hidden="true"></div>
        <div class="gift-box-bow" aria-hidden="true"><i></i><i></i><b></b><em></em><em></em></div>
        <button type="button" class="gift-box-knot" aria-label="Deshacer el lazo de la caja"></button>
      </div>
    </div>
    <p class="gift-box-status" role="status">Toca el lazo para deshacerlo.</p>
    <button type="button" class="gift-box-reveal text-button">Revelar sorpresa</button>`;
    const stage = root.querySelector(".gift-box-stage");
    const knot = root.querySelector(".gift-box-knot");
    const lid = root.querySelector(".gift-box-lid");
    const letter = root.querySelector(".gift-box-letter");
    const status = root.querySelector(".gift-box-status");
    const revealButton = root.querySelector(".gift-box-reveal");
    let completed = initiallyRevealed;
    const reveal = (save = true) => {
      if (stage.dataset.state === "revealed") return;
      stage.dataset.state = "revealed";
      letter.setAttribute("aria-hidden", "false");
      knot.hidden = true;
      lid.disabled = true;
      revealButton.hidden = true;
      status.textContent = "Tu sorpresa te espera.";
      if (save && !completed) { completed = true; finish(); }
    };
    knot.addEventListener("click", () => {
      if (stage.dataset.state !== "closed") return;
      stage.dataset.state = "ribbonRemoved";
      knot.disabled = true;
      status.textContent = "Ahora abre la caja.";
    }, { signal });
    lid.addEventListener("click", () => {
      if (stage.dataset.state !== "ribbonRemoved") return;
      stage.dataset.state = "lidOpened";
      lid.disabled = true;
      status.textContent = "Una tarjeta estaba dentro…";
      afterMotion(650, () => reveal(), signal);
    }, { signal });
    revealButton.addEventListener("click", () => reveal(), { signal });
    if (initiallyRevealed) reveal(false);
  },
};
