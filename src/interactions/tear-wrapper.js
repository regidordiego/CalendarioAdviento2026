import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./tear-wrapper.css";

export const tearWrapper = {
  title: "Hay algo escondido para ti…",
  instruction: "Tira de la pestaña para abrir el envoltorio.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="tear-stage" data-state="closed">
      <div class="tear-object">
        <article class="tear-letter" aria-hidden="true"><span>DICIEMBRE · DÍA 14</span><p>${e(message)}</p><i aria-hidden="true"></i></article>
        <div class="tear-paper tear-paper-top" aria-hidden="true"></div>
        <div class="tear-paper tear-paper-bottom" aria-hidden="true"></div>
        <div class="tear-strip" role="button" tabindex="0" aria-label="Arrastrar la tira perforada hacia la derecha"><span class="tear-tab">TIRA AQUÍ <span aria-hidden="true">→</span></span></div>
      </div>
    </div><p class="tear-status" role="status">Arrastra la tira hacia la derecha para abrir.</p>`;
    const stage = root.querySelector(".tear-stage");
    const strip = root.querySelector(".tear-strip");
    const letter = root.querySelector(".tear-letter");
    const status = root.querySelector(".tear-status");
    let done = initiallyRevealed;
    let origin = 0;
    let dragging = false;
    const threshold = () => Math.max(65, strip.getBoundingClientRect().width * .28);
    const reveal = (save = true) => {
      stage.dataset.state = "revealed";
      letter.setAttribute("aria-hidden", "false");
      strip.hidden = true;
      status.textContent = "Tu sorpresa te espera.";
      if (save && !done) { done = true; finish(); }
    };
    const tear = () => {
      if (!["closed", "dragging"].includes(stage.dataset.state)) return;
      stage.dataset.state = "tearing";
      strip.style.removeProperty("--tear-pull");
      strip.inert = true;
      status.textContent = "Abriendo el envoltorio…";
      afterMotion(610, () => {
        stage.dataset.state = "opening";
        afterMotion(520, () => reveal(), signal);
      }, signal);
    };
    trackDrag(strip, {
      start(event) {
        if (stage.dataset.state !== "closed") return;
        origin = event.clientX;
        dragging = true;
        stage.dataset.state = "dragging";
      },
      move(event) {
        if (!dragging) return;
        strip.style.setProperty("--tear-pull", `${Math.max(0, Math.min(event.clientX - origin, threshold() * 1.25))}px`);
      },
      end(event) {
        if (!dragging) return;
        dragging = false;
        if (event.clientX - origin >= threshold()) tear();
        else { stage.dataset.state = "closed"; strip.style.removeProperty("--tear-pull"); }
      },
      cancel() {
        if (!dragging) return;
        dragging = false;
        stage.dataset.state = "closed";
        strip.style.removeProperty("--tear-pull");
      },
    }, signal);
    strip.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      tear();
    }, { signal });
    if (initiallyRevealed) reveal(false);
  },
};
