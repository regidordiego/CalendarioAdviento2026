
import { afterMotion } from "./gestures.js";

export const envelope = {
  title: "Un sobre para ti.",
  instruction: "Toca el sello para sacar lo que hay dentro.",
  mount(root, { finish, signal }) {
    root.innerHTML = `<div class="letter-stage">
      <div class="game-envelope">
        <div class="game-sheet" aria-hidden="true"><em>Para ti.</em></div>
        <div class="game-pocket" aria-hidden="true"></div>
        <div class="game-flap" aria-hidden="true"></div>
        <button class="game-seal" type="button" aria-label="Abrir el sello"></button>
      </div>
    </div>`;
    const scene = root.querySelector(".letter-stage");
    root.querySelector(".game-seal").addEventListener("click", () => {
      scene.classList.add("unsealed");
      afterMotion(1150, finish, signal);
    }, { once: true, signal });
  },
};
