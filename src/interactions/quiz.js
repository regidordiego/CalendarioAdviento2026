import { escapeHtml as e } from "../lib/html.js";
import { afterMotion } from "./gestures.js";
import "./quiz-twenty-one.css";

export const quiz = {
  title: "¿Te acuerdas?",
  instruction: "Elige una respuesta. Si lo necesitas, puedes pedir una pista.",
  mount(root, { item, finish, signal, initiallyRevealed = false, variant = "" }) {
    const data = item.quiz;
    const retained = variant === "twenty-one";
    if (!data?.question || !Array.isArray(data.options) || data.options.length < 2 ||
        !Number.isInteger(data.correctIndex) || data.correctIndex < 0 || data.correctIndex >= data.options.length) {
      root.innerHTML = '<p>Esta pregunta está pendiente de personalizar.</p><button type="button" class="primary-button" data-quiz-fallback>Continuar</button>';
      root.querySelector("[data-quiz-fallback]").addEventListener("click", finish, { signal });
      return;
    }
    root.innerHTML = `<fieldset class="quiz-card"><legend>${e(data.question)}</legend>
      ${data.options.map((option, i) => `<button type="button" data-answer="${i}">${e(option)}</button>`).join("")}
      </fieldset>
      ${data.hint ? `<button class="text-button" type="button" data-hint>${retained ? "Necesito una pista" : "Ver una pista"}</button>` : ""}
      <p class="quiz-feedback" role="status"></p>
      <button type="button" class="primary-button" data-continue hidden>Descubrir mi sorpresa</button>
      ${retained ? `<button type="button" class="text-button quiz-reveal">Revelar sorpresa</button><article class="quiz-result" aria-hidden="true"><small>DICIEMBRE · DÍA 21</small><p>${e([item.rewardText, item.physicalGiftHint].filter(Boolean).join(" "))}</p></article>` : ""}`;
    const feedback = root.querySelector(".quiz-feedback");
    const next = root.querySelector("[data-continue]");
    const result = root.querySelector(".quiz-result");
    let completed = initiallyRevealed;
    const showResult = (save = true) => {
      if (!retained || root.classList.contains("is-revealed")) return;
      root.classList.add("is-revealed");
      result.setAttribute("aria-hidden", "false");
      feedback.textContent = "";
      if (save && !completed) { completed = true; finish(); }
    };
    if (retained && initiallyRevealed) showResult(false);
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (retained && button.classList.contains("quiz-reveal")) return showResult();
      if (button === next) return finish();
      if (button.hasAttribute("data-hint")) {
        feedback.textContent = data.hint;
        return;
      }
      if (Number(button.dataset.answer) === data.correctIndex) {
        button.classList.add("is-correct");
        feedback.textContent = data.correctFeedback || "¡Eso es! Tu sorpresa te espera.";
        root.querySelector("fieldset").disabled = true;
        root.querySelector("[data-hint]")?.setAttribute("hidden", "");
        if (retained) afterMotion(700, () => showResult(), signal);
        else { next.hidden = false; next.focus(); }
      } else {
        button.classList.add("is-wrong");
        feedback.textContent = data.retryFeedback || "Prueba otra vez, con cariño y sin prisa.";
      }
    }, { signal });
  },
};

export const quizTwentyOne = {
  title: "Una pregunta para ti.",
  instruction: "Elige una respuesta.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const question = item.quiz;
    root.innerHTML = `<article class="quiz-card">
        <h3>${e(question.question)}</h3>
        <div class="quiz-options">${question.options.map((option, answer) =>
          `<button type="button" data-answer="${answer}">${e(option)}</button>`).join("")}</div>
      </article>
      <article class="quiz-result" aria-hidden="true"><small>DICIEMBRE · DÍA 21</small><p>${e(item.rewardText)}</p><p>${e(item.physicalGiftHint)}</p></article>`;
    const card = root.querySelector(".quiz-card");
    const result = root.querySelector(".quiz-result");
    let completed = initiallyRevealed;
    let selected = false;
    const showResult = (save = true) => {
      if (root.classList.contains("is-revealed")) return;
      root.classList.add("is-revealed");
      result.setAttribute("aria-hidden", "false");
      if (save && !completed) { completed = true; finish(); }
    };
    card.addEventListener("click", (event) => {
      const button = event.target.closest("[data-answer]");
      if (!button || selected || completed) return;
      selected = true;
      button.classList.add("is-selected");
      card.querySelectorAll("[data-answer]").forEach((option) => { option.disabled = true; });
      afterMotion(520, () => showResult(), signal);
    }, { signal });
    if (initiallyRevealed) showResult(false);
  },
};
