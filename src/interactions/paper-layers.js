import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./paper-layers.css";

const layers = [
  { state: "firstLayer", direction: "right", label: "Retirar la primera hoja" },
  { state: "secondLayer", direction: "left", label: "Retirar la segunda hoja" },
  { state: "thirdLayer", direction: "up", label: "Retirar la última lámina" },
];

export const paperLayers = {
  title: "Las mejores sorpresas se descubren poco a poco.",
  instruction: "Tira de las pestañas para descubrir qué hay debajo.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="paper-stage" data-state="firstLayer">
      <div class="paper-stack">
        <div class="paper-final" aria-hidden="true"><span class="paper-folio">DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}</span><span class="paper-final-message">${e(message)}</span><i aria-hidden="true"></i></div>
        <div class="paper-sheet paper-third" data-layer="2"><span class="paper-sheet-inner"><span class="paper-overline">UNA ÚLTIMA CAPA</span><span class="paper-third-emboss" aria-hidden="true"></span></span><button type="button" class="paper-tab" aria-label="Tirar de la última lámina hacia arriba"><span aria-hidden="true">III</span></button></div>
        <div class="paper-sheet paper-second" data-layer="1"><span class="paper-sheet-inner"><span class="paper-overline">DICIEMBRE · CONTIGO</span><span class="paper-middle-copy">Un poquito más…</span></span><button type="button" class="paper-tab" aria-label="Tirar de la segunda hoja hacia la izquierda"><span aria-hidden="true">II</span></button></div>
        <div class="paper-sheet paper-first" data-layer="0"><span class="paper-sheet-inner"><span class="paper-overline">DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}</span><span class="paper-first-emboss" aria-hidden="true"></span><span class="paper-first-caption">Para abrir despacito</span></span><button type="button" class="paper-tab" aria-label="Tirar de la primera hoja hacia la derecha"><span aria-hidden="true">I</span></button></div>
      </div>
    </div>
    <p class="paper-status" role="status">Empieza por la pestaña de la hoja burdeos.</p>
    <div class="paper-actions"><button type="button" class="text-button paper-remove">Retirar la primera hoja</button><button type="button" class="text-button paper-reveal">Revelar sorpresa</button></div>`;

    const stage = root.querySelector(".paper-stage");
    const sheets = [...root.querySelectorAll(".paper-sheet")].reverse();
    const final = root.querySelector(".paper-final");
    const status = root.querySelector(".paper-status");
    const removeButton = root.querySelector(".paper-remove");
    const revealButton = root.querySelector(".paper-reveal");
    sheets.forEach((sheet, index) => {
      sheet.inert = index !== 0;
      sheet.setAttribute("aria-hidden", String(index !== 0));
    });
    let step = 0;
    let origin = 0;
    let dragging = false;
    let animating = false;
    let autoReveal = false;

    const current = () => sheets[step];
    const distance = (event, direction) => direction === "right" ? event.clientX - origin
      : direction === "left" ? origin - event.clientX : origin - event.clientY;
    const threshold = (sheet, direction) => direction === "up"
      ? sheet.getBoundingClientRect().height * .17 : sheet.getBoundingClientRect().width * .16;
    const setOffset = (sheet, direction, amount) => {
      const d = Math.max(0, amount * .88);
      sheet.style.setProperty("--dx", `${direction === "right" ? d : direction === "left" ? -d : 0}px`);
      sheet.style.setProperty("--dy", `${direction === "up" ? -d : 0}px`);
      sheet.style.setProperty("--angle", `${direction === "right" ? d * .055 : direction === "left" ? -d * .045 : d * .04}deg`);
      sheet.style.setProperty("--lift", `${Math.min(24, d * .2)}px`);
    };
    const clearOffset = (sheet) => {
      ["--dx", "--dy", "--angle", "--lift"].forEach(name => sheet.style.removeProperty(name));
    };
    const showFinal = (save = true) => {
      stage.dataset.state = "revealed";
      stage.removeAttribute("data-moving");
      final.setAttribute("aria-hidden", "false");
      removeButton.hidden = true;
      revealButton.hidden = true;
      status.textContent = "Ya puedes leer tu sorpresa.";
      if (save) finish();
    };
    const update = () => {
      stage.dataset.state = layers[step].state;
      current().inert = false;
      current().setAttribute("aria-hidden", "false");
      removeButton.textContent = layers[step].label;
      status.textContent = step === 1 ? "Un poquito más… Tira de la pestaña rosa." : "Solo queda una lámina. Tira hacia arriba.";
      current().querySelector(".paper-tab").focus({ preventScroll: true });
    };
    const removeCurrent = () => {
      if (animating || step >= layers.length) return;
      animating = true;
      dragging = false;
      stage.removeAttribute("data-moving");
      const sheet = current();
      sheet.classList.add("is-leaving");
      sheet.querySelector(".paper-tab").disabled = true;
      removeButton.disabled = true;
      status.textContent = "La hoja se está retirando…";
      afterMotion(590, () => {
        sheet.hidden = true;
        sheet.inert = true;
        sheet.setAttribute("aria-hidden", "true");
        clearOffset(sheet);
        step += 1;
        animating = false;
        removeButton.disabled = false;
        if (step === layers.length) showFinal();
        else {
          update();
          if (autoReveal) afterMotion(220, removeCurrent, signal);
        }
      }, signal);
    };

    sheets.forEach((sheet, index) => {
      const tab = sheet.querySelector(".paper-tab");
      const direction = layers[index].direction;
      trackDrag(sheet, {
        start(event) {
          if (step !== index || animating) return;
          origin = direction === "up" ? event.clientY : event.clientX;
          dragging = true;
          stage.dataset.moving = "true";
        },
        move(event) {
          if (!dragging || step !== index) return;
          setOffset(sheet, direction, Math.min(distance(event, direction), threshold(sheet, direction) * 1.4));
        },
        end(event) {
          if (!dragging || step !== index) return;
          dragging = false;
          stage.removeAttribute("data-moving");
          if (distance(event, direction) >= threshold(sheet, direction)) removeCurrent();
          else clearOffset(sheet);
        },
        cancel() {
          if (step !== index) return;
          dragging = false;
          stage.removeAttribute("data-moving");
          clearOffset(sheet);
        },
      }, signal);
      tab.addEventListener("click", (event) => {
        if (event.detail === 0 && step === index) removeCurrent();
      }, { signal });
    });
    removeButton.addEventListener("click", removeCurrent, { signal });
    revealButton.addEventListener("click", () => {
      autoReveal = true;
      revealButton.disabled = true;
      removeCurrent();
    }, { signal });
    if (initiallyRevealed) {
      sheets.forEach(sheet => { sheet.hidden = true; sheet.inert = true; sheet.setAttribute("aria-hidden", "true"); });
      step = layers.length;
      showFinal(false);
    }
  },
};
