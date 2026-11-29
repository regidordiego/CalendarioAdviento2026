import { escapeHtml as e } from "../lib/html.js";
import { config } from "../data/calendar.js";
import "./day-one.css";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function envelopeObjectMarkup() {
  return `<div class="first-object">
    <div class="first-envelope">
      <div class="first-lining"></div>
      <div class="first-sheet" aria-hidden="true"><div class="first-sheet-border"></div></div>
      <div class="first-flap"></div>
      <div class="first-pocket"></div>
      <button type="button" class="first-seal" aria-label="Abrir el sello del sobre"></button>
    </div>
  </div>`;
}

export function animateEnvelope(scene, onComplete, signal) {
  const seal = scene.querySelector(".first-seal");
  const timers = [];
  let finished = false;
  const finish = () => {
    if (finished || signal.aborted || !scene.isConnected) return;
    finished = true;
    timers.forEach(clearTimeout);
    onComplete();
  };
  const later = (delay, callback) => {
    timers.push(setTimeout(() => { if (!signal.aborted) callback(); }, delay));
  };
  signal.addEventListener("abort", () => timers.forEach(clearTimeout), { once: true });
  seal.addEventListener("click", () => {
    if (scene.dataset.stage !== "closed") return;
    scene.dataset.stage = "unsealed";
    seal.disabled = true;
    if (reducedMotion()) return finish();
    later(280, () => { scene.dataset.stage = "open"; });
    later(830, () => { scene.dataset.stage = "drawn"; });
    later(1650, finish);
  }, { signal });
  return finish;
}

export function dayOneReading(item) {
  const paragraphs = item.letter.text.split(/\n\s*\n/);
  return `<article class="first-letter" aria-label="La carta del día 1">
    <div class="first-letter-inner">
      <p class="first-letter-kicker">DICIEMBRE · ${config.year}</p>
      <h3>${e(item.title)}</h3>
      <div class="first-letter-personal">${paragraphs.map((paragraph) => `<p>${e(paragraph)}</p>`).join("")}</div>
    </div>
  </article>`;
}

export function openDayOne(item, modal, trigger, onReveal) {
  modal.open({
    eyebrow: "DICIEMBRE · DÍA 01",
    title: "El primer sobre",
    message: "Toca el sello para descubrir tu sorpresa",
    content: `<div class="first-scene" data-stage="closed">
      ${envelopeObjectMarkup()}
      <p class="first-instruction">Toca el sello para descubrir tu sorpresa</p>
    </div>`,
    theme: "first-dialog",
    trigger,
  });

  const dialog = modal.element;
  const scene = dialog.querySelector(".first-scene");
  const controller = new AbortController();
  const { signal } = controller;
  animateEnvelope(scene, () => {
    if (!dialog.open) return;
    controller.abort();
    onReveal();
  }, signal);
  dialog.addEventListener("close", () => controller.abort(), { once: true, signal });
}
