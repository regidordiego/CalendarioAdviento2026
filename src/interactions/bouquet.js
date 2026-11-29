import { escapeHtml as e } from "../lib/html.js";
import { afterMotion } from "./gestures.js";
import "./bouquet.css";

const flowerCount = 5;

export const bouquet = {
  title: "Hoy te toca preparar algo bonito.",
  instruction: "Toca las flores para completar tu ramo.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    root.innerHTML = `<div class="bouquet-stage${initiallyRevealed ? " is-complete" : ""}">
      <div class="bouquet-board" aria-label="Ramo de flores">
        <div class="bouquet-paper-back" aria-hidden="true"></div>
        ${Array.from({ length: flowerCount }, (_, index) => `<button type="button" class="bouquet-flower${initiallyRevealed ? " is-placed" : ""}" style="--flower-position:${index * 25}%" data-flower="${index}" aria-label="${initiallyRevealed ? "Flor colocada" : "Colocar flor"} ${index + 1} de 5" aria-pressed="${initiallyRevealed}"></button>`).join("")}
        <div class="bouquet-paper-front" aria-hidden="true"><span></span></div>
        <div class="bouquet-ribbon" aria-hidden="true"><i></i><b></b><span></span></div>
      </div>
      <p class="bouquet-progress" role="status">${initiallyRevealed ? "El ramo está listo para ti." : "Cinco flores por colocar"}</p>
      <button type="button" class="text-button bouquet-complete" ${initiallyRevealed ? "hidden" : ""}>Completar ramo</button>
      <article class="bouquet-result" ${initiallyRevealed ? "" : "hidden"}><span>DICIEMBRE · DÍA 19</span><p>${e(item.rewardText)}</p></article>
    </div>`;
    const stage = root.querySelector(".bouquet-stage");
    const board = root.querySelector(".bouquet-board");
    const flowers = [...root.querySelectorAll(".bouquet-flower")];
    const progress = root.querySelector(".bouquet-progress");
    const completeButton = root.querySelector(".bouquet-complete");
    const result = root.querySelector(".bouquet-result");
    let placed = initiallyRevealed ? flowers.length : 0;
    let completed = initiallyRevealed;
    const layout = () => {
      const width = board.clientWidth;
      const height = board.clientHeight;
      flowers.forEach((flower, index) => {
        const flowerWidth = flower.offsetWidth;
        const sourceX = index * (width - flowerWidth) / 4;
        // Keep the stem bases close together; rotation fans the blooms outward.
        const targetX = width * [.49, .48, .5, .52, .51][index] - flowerWidth / 2;
        flower.style.setProperty("--source-x", `${sourceX}px`);
        flower.style.setProperty("--dx", `${targetX - sourceX}px`);
        flower.style.setProperty("--dy", `${height * [-.23, -.29, -.32, -.28, -.23][index]}px`);
        flower.style.setProperty("--turn", `${[-27, -13, 0, 13, 27][index]}deg`);
      });
    };
    layout();
    window.addEventListener("resize", layout, { signal });
    const complete = () => {
      if (completed) return;
      completed = true;
      stage.classList.add("is-arranging");
      progress.textContent = "El ramo está listo para ti.";
      completeButton.hidden = true;
      afterMotion(660, () => {
        stage.classList.add("is-complete");
        result.hidden = false;
        finish();
      }, signal);
    };
    const place = (flower) => {
      if (flower.getAttribute("aria-pressed") === "true") return;
      flower.setAttribute("aria-pressed", "true");
      flower.setAttribute("aria-label", `Flor colocada ${Number(flower.dataset.flower) + 1} de 5`);
      flower.classList.add("is-placed");
      placed++;
      progress.textContent = placed === flowers.length ? "El ramo está tomando forma…" : `${flowers.length - placed} flores por colocar`;
      if (placed === flowers.length) complete();
    };
    for (const flower of flowers) flower.addEventListener("click", () => place(flower), { signal });
    completeButton.addEventListener("click", () => flowers.forEach(place), { signal });
  },
};
