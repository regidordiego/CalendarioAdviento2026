import { escapeHtml as e } from "../lib/html.js";
import { afterMotion } from "./gestures.js";
import "./candle.css";
import "./candle-light.css";

export const candleLight = {
  title: "Un poquito de luz para hoy.",
  instruction: "Toca la mecha para encenderla.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    root.closest("dialog").classList.add("scene-candle");
    root.innerHTML = `<div class="candle-stage candle-light-stage" data-state="${initiallyRevealed ? "revealed" : "unlit"}">
      <div class="candle-ambient" aria-hidden="true"></div>
      <div class="candle-vessel"><div class="candle-wax" aria-hidden="true"></div>
        <button type="button" class="candle-light-wick" aria-label="Encender la mecha" ${initiallyRevealed ? "disabled" : ""}><span class="candle-wick" aria-hidden="true"></span></button>
        <div class="candle-flame" aria-hidden="true"></div>
      </div>
      <span class="candle-light-spark" aria-hidden="true"></span>
      <article class="candle-light-message" aria-hidden="${!initiallyRevealed}"><small>DICIEMBRE · DÍA 20</small><p>${e([item.rewardText, item.physicalGiftHint].filter(Boolean).join(" "))}</p></article>
    </div>
    <p class="candle-instruction candle-light-instruction" role="status" hidden></p>
    <button type="button" class="text-button candle-light-action" ${initiallyRevealed ? "hidden" : ""}>Encender la vela</button>`;
    const stage = root.querySelector(".candle-light-stage");
    const wick = root.querySelector(".candle-light-wick");
    const action = root.querySelector(".candle-light-action");
    const instruction = root.querySelector(".candle-light-instruction");
    const message = root.querySelector(".candle-light-message");
    const light = () => {
      if (stage.dataset.state !== "unlit") return;
      stage.dataset.state = "spark";
      wick.disabled = true;
      action.hidden = true;
      instruction.hidden = false;
      instruction.textContent = "La luz está llegando…";
      afterMotion(260, () => {
        stage.dataset.state = "candleLit";
        afterMotion(650, () => {
          stage.dataset.state = "revealed";
          message.setAttribute("aria-hidden", "false");
          instruction.hidden = true;
          finish();
        }, signal);
      }, signal);
    };
    wick.addEventListener("click", light, { signal });
    action.addEventListener("click", light, { signal });
  },
};
