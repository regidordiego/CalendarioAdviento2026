import { afterMotion } from "./gestures.js";
import { escapeHtml as e } from "../lib/html.js";
import "./hearts.css";

const finishes = [
  { light: "#d98d9d", mid: "#8c3b50", dark: "#49182c", rim: "#e6b5a7" },
  { light: "#fff1ed", mid: "#dcacb8", dark: "#a86e83", rim: "#fff9ed" },
  { light: "#fffef3", mid: "#e8d9bf", dark: "#ad9880", rim: "#fffef2" },
];
const silhouette = "M80 139C56 119 13 89 13 51 13 29 28 15 48 15c14 0 25 8 32 19 7-11 18-19 32-19 20 0 35 14 35 36 0 38-43 68-67 88Z";

function heartObject(index) {
  const color = finishes[index];
  return `<svg viewBox="0 0 160 150" aria-hidden="true">
    <defs>
      <radialGradient id="heart-face-${index}" cx="30%" cy="17%" r="85%">
        <stop stop-color="${color.light}"/><stop offset=".48" stop-color="${color.mid}"/>
        <stop offset=".87" stop-color="${color.dark}"/><stop offset="1" stop-color="${color.dark}"/>
      </radialGradient>
      <linearGradient id="heart-glaze-${index}" x1=".15" y1="0" x2=".85" y2="1">
        <stop stop-color="#fffaf5" stop-opacity=".66"/>
        <stop offset=".26" stop-color="#fffaf5" stop-opacity=".08"/>
        <stop offset=".75" stop-color="#160712" stop-opacity=".08"/>
        <stop offset="1" stop-color="#160712" stop-opacity=".32"/>
      </linearGradient>
      <filter id="heart-shadow-${index}" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="2" dy="8" stdDeviation="5" flood-color="#3d1b27" flood-opacity=".42"/>
      </filter>
    </defs>
    <path d="${silhouette}" fill="${color.dark}" filter="url(#heart-shadow-${index})"/>
    <path d="${silhouette}" fill="url(#heart-face-${index})" stroke="${color.rim}" stroke-width="2.4"/>
    <path d="${silhouette}" fill="url(#heart-glaze-${index})"/>
    <path d="M27 48c3-14 12-20 24-20 13 0 21 7 28 19" fill="none" stroke="#fffaf4" stroke-opacity=".56" stroke-width="5" stroke-linecap="round"/>
    <path d="M91 44c6-10 12-15 23-15" fill="none" stroke="#fffaf4" stroke-opacity=".27" stroke-width="3" stroke-linecap="round"/>
    <path d="M46 94c11 13 22 22 34 31" fill="none" stroke="#fffaf4" stroke-opacity=".14" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

function mountHearts(root, { item, finish, signal, initiallyRevealed = false }, retained = false) {
    const messages = item.heartMessages;
    root.innerHTML = `<div class="heart-stage">
      <div class="heart-plinth">
        ${messages.map((_, index) =>
          `<button type="button" class="heart-choice" data-heart="${index}" aria-label="Descubrir corazón ${index + 1}" aria-pressed="false">${heartObject(index)}</button>`
        ).join("")}
      </div>
      <div class="heart-message" role="status"><p>Elige el primero que te llame.</p></div>
      <p class="heart-progress">Tres mensajes por descubrir</p>
      ${retained ? `<article class="heart-result" aria-hidden="true"><span>DICIEMBRE · DÍA 17</span><p>${e([item.rewardText, item.physicalGiftHint].filter(Boolean).join(" "))}</p></article>` : ""}
    </div>`;
    const stage = root.querySelector(".heart-stage");
    const note = root.querySelector(".heart-message p");
    const progress = root.querySelector(".heart-progress");
    const result = retained ? root.querySelector(".heart-result") : null;
    let opened = retained && initiallyRevealed ? messages.length : 0;
    let completed = retained && initiallyRevealed;
    const reveal = (save = true) => {
      if (!retained || completed && save) return;
      completed = true;
      stage.classList.add("is-complete");
      result.setAttribute("aria-hidden", "false");
      progress.textContent = "Los tres corazones ya son tuyos.";
      if (save) finish();
    };
    for (const choice of root.querySelectorAll(".heart-choice")) {
      if (initiallyRevealed && retained) {
        choice.setAttribute("aria-pressed", "true");
        choice.classList.add("chosen");
      }
      choice.addEventListener("pointerdown", () => choice.classList.add("pressed"), { signal });
      for (const eventName of ["pointerup", "pointercancel", "pointerleave"]) {
        choice.addEventListener(eventName, () => choice.classList.remove("pressed"), { signal });
      }
      choice.addEventListener("click", () => {
        if (choice.getAttribute("aria-pressed") === "true") {
          if (retained && completed) note.textContent = messages[Number(choice.dataset.heart)];
          return;
        }
        choice.setAttribute("aria-pressed", "true");
        choice.classList.add("chosen");
        opened++;
        note.textContent = messages[Number(choice.dataset.heart)];
        progress.textContent = opened === messages.length
          ? "Tus tres mensajes están listos"
          : `${opened} de ${messages.length} mensajes descubiertos`;
        if (opened === messages.length) afterMotion(retained ? 650 : 1450, retained ? () => reveal() : finish, signal);
      }, { signal });
    }
    if (initiallyRevealed && retained) {
      note.textContent = "Toca un corazón para releer sus palabras.";
      reveal(false);
    }
}

export const hearts = {
  title: "Hay cosas que se eligen con el corazón.",
  instruction: "Toca los tres corazones para descubrir sus mensajes.",
  mount(root, options) { mountHearts(root, options); },
};

