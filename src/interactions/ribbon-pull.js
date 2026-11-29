import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./ribbon-pull.css";

export const ribbonPull = {
  title: "Hay algo escondido aquí…",
  instruction: "Tira de la cinta para descubrirlo.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="ribbon-stage" data-state="idle">
      <div class="ribbon-object">
        <div class="ribbon-card" aria-hidden="true">
          <span class="ribbon-card-folio">DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}</span>
          <span class="ribbon-card-message">${e(message)}</span>
          <span class="ribbon-card-rule" aria-hidden="true"></span>
        </div>
        <div class="ribbon-sleeve"><span class="ribbon-sleeve-line" aria-hidden="true"></span><span class="ribbon-sleeve-mark">D · C</span></div>
        <div class="ribbon-sleeve-edge" aria-hidden="true"></div>
        <div class="ribbon-grip" aria-hidden="true"><span class="ribbon-tail"></span><span class="ribbon-loop ribbon-loop-top"></span><span class="ribbon-loop ribbon-loop-bottom"></span><span class="ribbon-knot"></span></div>
        <div class="ribbon-drag-area" role="button" tabindex="0" aria-label="Tirar de la cinta y la tarjeta hacia la derecha"></div>
      </div>
    </div>
    <p class="ribbon-status" role="status">Tira de la cinta hacia la derecha.</p>
    <div class="ribbon-actions"><button type="button" class="text-button ribbon-extract">Extraer tarjeta</button></div>`;

    const stage = root.querySelector(".ribbon-stage");
    const grip = root.querySelector(".ribbon-grip");
    const dragArea = root.querySelector(".ribbon-drag-area");
    const card = root.querySelector(".ribbon-card");
    const status = root.querySelector(".ribbon-status");
    const extractButton = root.querySelector(".ribbon-extract");
    let origin = 0;
    let progress = 0;
    const range = () => Math.max(76, stage.getBoundingClientRect().width * .23);
    const setProgress = (value) => {
      progress = Math.max(0, Math.min(1, value));
      stage.style.setProperty("--pull", `${Math.round(progress * range())}px`);
      stage.style.setProperty("--tension", `${Math.round(progress * 8)}px`);
      stage.style.setProperty("--depth", `${Math.round(progress * 16)}px`);
    };
    const reveal = (save = true) => {
      stage.dataset.state = "revealed";
      setProgress(1);
      card.setAttribute("aria-hidden", "false");
      extractButton.hidden = true;
      grip.hidden = true;
      dragArea.hidden = true;
      status.textContent = "";
      if (save) finish();
    };
    const complete = () => {
      if (!["idle", "dragging"].includes(stage.dataset.state)) return;
      stage.dataset.state = "extracting";
      setProgress(1);
      extractButton.disabled = true;
      status.textContent = "La tarjeta está saliendo…";
      afterMotion(630, () => reveal(), signal);
    };
    const reset = () => {
      stage.dataset.state = "idle";
      setProgress(0);
      card.setAttribute("aria-hidden", "true");
      grip.hidden = false;
      dragArea.hidden = false;
      extractButton.hidden = false;
      extractButton.disabled = false;
      status.textContent = "Tira de la cinta hacia la derecha.";
      dragArea.focus({ preventScroll: true });
    };
    trackDrag(dragArea, {
      start(event) {
        if (stage.dataset.state !== "idle") return;
        origin = event.clientX;
        stage.dataset.state = "dragging";
      },
      move(event) {
        if (stage.dataset.state !== "dragging") return;
        setProgress((event.clientX - origin) * .88 / range());
      },
      end(event) {
        if (stage.dataset.state !== "dragging") return;
        setProgress((event.clientX - origin) * .88 / range());
        if (progress >= .6) complete();
        else reset();
      },
      cancel() { if (stage.dataset.state === "dragging") reset(); },
    }, signal);
    extractButton.addEventListener("click", complete, { signal });
    dragArea.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      complete();
    }, { signal });
    if (initiallyRevealed) reveal(false);
  },
};
