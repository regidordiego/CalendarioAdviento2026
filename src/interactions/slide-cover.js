import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./slide-cover.css";

export const slideCover = {
  title: "Un poquito de cuidado para ti.",
  instruction: "Desliza la cubierta hacia la derecha.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="slide-stage" data-state="idle">
      <div class="slide-object">
        <article class="slide-card" aria-hidden="true"><span>DICIEMBRE · DÍA 15</span><p>${e(message)}</p><i aria-hidden="true"></i></article>
        <div class="slide-cover" aria-hidden="true"><span>DICIEMBRE · CONTIGO</span><i aria-hidden="true"></i></div>
        <button type="button" class="slide-grip" aria-label="Deslizar la cubierta hacia la derecha"><span aria-hidden="true">TIRA DE MÍ</span></button>
      </div>
    </div><p class="slide-status" role="status">Desliza la cubierta hacia la derecha.</p>
    <button type="button" class="text-button slide-reveal">Revelar sorpresa</button>`;
    const stage = root.querySelector(".slide-stage");
    const grip = root.querySelector(".slide-grip");
    const card = root.querySelector(".slide-card");
    const status = root.querySelector(".slide-status");
    const revealButton = root.querySelector(".slide-reveal");
    let origin = 0;
    let progress = 0;
    let done = initiallyRevealed;
    const range = () => Math.max(90, stage.getBoundingClientRect().width * .28);
    const setProgress = (value) => {
      progress = Math.max(0, Math.min(1, value));
      stage.style.setProperty("--slide", `${Math.round(progress * range())}px`);
    };
    const reveal = (save = true) => {
      stage.dataset.state = "revealed";
      setProgress(1);
      card.setAttribute("aria-hidden", "false");
      grip.hidden = true;
      revealButton.hidden = true;
      status.textContent = "Tu tarjeta está descubierta.";
      if (save && !done) { done = true; finish(); }
    };
    const complete = () => {
      if (!["idle", "dragging"].includes(stage.dataset.state)) return;
      stage.dataset.state = "opening";
      setProgress(1);
      revealButton.disabled = true;
      status.textContent = "Descubriendo tu tarjeta…";
      afterMotion(620, () => reveal(), signal);
    };
    const reset = () => {
      stage.dataset.state = "idle";
      setProgress(0);
      status.textContent = "Desliza la cubierta hacia la derecha.";
    };
    // Same Pointer Events helper, resistance and 60 % threshold as day 8.
    trackDrag(root.querySelector(".slide-object"), {
      start(event) {
        if (stage.dataset.state !== "idle") return;
        origin = event.clientX;
        stage.dataset.state = "dragging";
      },
      move(event) {
        if (stage.dataset.state === "dragging") setProgress((event.clientX - origin) * .88 / range());
      },
      end(event) {
        if (stage.dataset.state !== "dragging") return;
        setProgress((event.clientX - origin) * .88 / range());
        if (progress >= .6) complete();
        else reset();
      },
      cancel() { if (stage.dataset.state === "dragging") reset(); },
    }, signal);
    grip.addEventListener("click", (event) => { if (event.detail === 0) complete(); }, { signal });
    revealButton.addEventListener("click", complete, { signal });
    if (initiallyRevealed) reveal(false);
  },
};
