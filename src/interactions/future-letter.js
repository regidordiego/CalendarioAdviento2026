import { escapeHtml as e } from "../lib/html.js";
import { animateEnvelope, envelopeObjectMarkup } from "./day-one.js";
import "./future-letter.css";

const paragraphs = (text) => text.split(/\n\s*\n/).map((part) => `<p>${e(part)}</p>`).join("");

export const futureLetter = {
  title: "24 de diciembre",
  instruction: "El último regalo es un poquito diferente.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    root.innerHTML = `<div class="first-scene day24-scene" data-stage="${initiallyRevealed ? "reading" : "closed"}">
      ${envelopeObjectMarkup()}
      <p class="future-instruction">Abre la carta.</p>
      <article class="future-letter" aria-label="Carta del día 24">
        <div class="future-letter-inner">
          <span class="future-letter-date">24 · DICIEMBRE · 2026</span>
          <div class="future-letter-text">${paragraphs(item.letter.text)}</div>
          <p class="future-letter-signature">${e(item.letter.signature)}</p>
          <button type="button" class="future-meaning-button primary-button">${e(item.meaningCta)}</button>
          <div class="future-meaning" hidden>${paragraphs(item.meaning)}</div>
          <p class="future-closing" hidden>${e(item.closing)}</p>
          <button type="button" class="future-return text-button" data-close hidden>Volver a nuestro calendario</button>
        </div>
      </article>
    </div>`;
    const scene = root.querySelector(".day24-scene");
    const seal = scene.querySelector(".first-seal");
    const meaningButton = scene.querySelector(".future-meaning-button");
    const meaning = scene.querySelector(".future-meaning");
    const closing = scene.querySelector(".future-closing");
    const returnButton = scene.querySelector(".future-return");
    let completed = initiallyRevealed;
    const showReading = () => {
      scene.dataset.stage = "reading";
      meaningButton.focus({ preventScroll: true });
    };
    if (!initiallyRevealed) animateEnvelope(scene, showReading, signal);
    meaningButton.addEventListener("click", () => {
      if (scene.dataset.stage !== "reading") return;
      meaning.hidden = false;
      closing.hidden = false;
      returnButton.hidden = false;
      meaningButton.hidden = true;
      scene.dataset.meaning = "revealed";
      meaning.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "nearest" });
      if (!completed) { completed = true; finish(); }
    }, { signal });
    if (initiallyRevealed) {
      seal.disabled = true;
      meaning.hidden = false;
      closing.hidden = false;
      returnButton.hidden = false;
      meaningButton.hidden = true;
      scene.dataset.meaning = "revealed";
    }
  },
};
