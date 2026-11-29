import { escapeHtml as e } from "../lib/html.js";
import { normalizeSecretDate } from "../lib/secret-date.js";
import { afterMotion } from "./gestures.js";
import "./secret-date.css";

export const secretDate = {
  title: "¿Qué día nos dimos nuestro primer beso?",
  instruction: "Hay fechas que no se olvidan…",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="date-stage" data-state="waiting">
      <div class="date-plaque">
        <span class="date-folio">DICIEMBRE · DÍA 16</span>
        <div class="date-input-side"><p>Introduce la fecha para desbloquear tu sorpresa.</p>
          <form class="date-form" novalidate><label for="secret-date-input">Fecha del primer beso</label>
            <input id="secret-date-input" name="secret-date" type="text" autocomplete="off" spellcheck="false" placeholder="DD/MM/AAAA" aria-describedby="date-feedback" required>
            <button type="submit" class="primary-button date-submit">Abrir esta fecha <span aria-hidden="true">→</span></button>
          </form>
          <button type="button" class="text-button date-hint-button" aria-expanded="false" aria-controls="date-hint">Necesito una pista</button>
          <p id="date-hint" class="date-hint" hidden>${e(item.secretHint)}</p>
        </div>
        <div class="date-result" aria-hidden="true"><span>UNA FECHA ESPECIAL</span><p>${e(message)}</p><i aria-hidden="true"></i></div>
      </div>
      <p id="date-feedback" class="date-feedback" role="status" aria-live="polite"></p>
    </div>`;
    const stage = root.querySelector(".date-stage");
    const form = root.querySelector(".date-form");
    const input = root.querySelector("#secret-date-input");
    const feedback = root.querySelector(".date-feedback");
    const result = root.querySelector(".date-result");
    const hintButton = root.querySelector(".date-hint-button");
    const hint = root.querySelector(".date-hint");
    let completed = initiallyRevealed;
    const reveal = (save = true) => {
      stage.dataset.state = "revealed";
      result.setAttribute("aria-hidden", "false");
      form.inert = true;
      hintButton.inert = true;
      feedback.textContent = "";
      if (save && !completed) { completed = true; finish(); }
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (stage.dataset.state !== "waiting") return;
      const enteredDate = normalizeSecretDate(input.value);
      if (enteredDate !== item.secretDate) {
        feedback.textContent = enteredDate ? "Casi… prueba otra vez. ❤️" : "No reconozco ese formato. Prueba con día, mes y año.";
        stage.classList.remove("is-wrong");
        void stage.offsetWidth;
        stage.classList.add("is-wrong");
        input.focus({ preventScroll: true });
        return;
      }
      stage.dataset.state = "opening";
      feedback.textContent = "¡Te has acordado!";
      afterMotion(480, () => reveal(), signal);
    }, { signal });
    input.addEventListener("input", () => {
      stage.classList.remove("is-wrong");
      feedback.textContent = "";
    }, { signal });
    hintButton.addEventListener("click", () => {
      const expanded = hintButton.getAttribute("aria-expanded") === "true";
      hintButton.setAttribute("aria-expanded", String(!expanded));
      hint.hidden = expanded;
    }, { signal });
    if (initiallyRevealed) reveal(false);
  },
};
