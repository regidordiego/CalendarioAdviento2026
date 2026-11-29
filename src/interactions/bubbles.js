import { afterMotion } from "./gestures.js";
import "./bubbles.css";

const drops = [
  [12, 13, 78], [42, 6, 66], [72, 16, 83], [5, 43, 71],
  [37, 38, 94], [72, 51, 68], [18, 72, 82], [56, 76, 76],
];

export const bubbles = {
  title: "Un pequeño mimo para ti.",
  instruction: "Explota las burbujas para descubrir tu sorpresa.",
  mount(root, { item, finish, signal }) {
    const arrangement = item?.bubbleArrangement ?? drops;
    root.innerHTML = `<div class="serum-tray">
      <div class="serum-tray-inner">
        ${arrangement.map(([x, y, size], index) =>
          `<button type="button" class="serum-drop" style="--x:${x}%;--y:${y}%;--size:${size}px" aria-label="Explotar burbuja ${index + 1} de ${arrangement.length}"></button>`
        ).join("")}
      </div>
    </div>
    <p class="serum-progress" role="status">Quedan ${arrangement.length} burbujas</p>`;
    const progress = root.querySelector(".serum-progress");
    const tray = root.querySelector(".serum-tray-inner");
    let remaining = arrangement.length;
    for (const drop of root.querySelectorAll(".serum-drop")) {
      drop.addEventListener("pointerdown", () => drop.classList.add("pressed"), { signal });
      for (const eventName of ["pointerup", "pointercancel", "pointerleave"]) {
        drop.addEventListener(eventName, () => drop.classList.remove("pressed"), { signal });
      }
      drop.addEventListener("click", () => {
        if (drop.disabled) return;
        drop.disabled = true;
        drop.classList.add("burst");
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          const ripple = document.createElement("span");
          ripple.className = "serum-splash";
          ripple.style.left = `calc(${drop.style.getPropertyValue("--x")} + ${drop.offsetWidth / 2}px)`;
          ripple.style.top = `calc(${drop.style.getPropertyValue("--y")} + ${drop.offsetHeight / 2}px)`;
          tray.append(ripple);
          afterMotion(540, () => ripple.remove(), signal);
        }
        remaining--;
        progress.textContent = remaining
          ? `Quedan ${remaining} burbujas`
          : "La sorpresa está lista";
        if (!remaining) afterMotion(580, finish, signal);
      }, { signal });
    }
  },
};

export const bubblesEighteen = {
  title: "Las pequeñas cosas también hacen ilusión.",
  instruction: bubbles.instruction,
  mount(root, options) {
    root.closest("dialog").classList.add("scene-bubbles");
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      options.finish();
    };
    bubbles.mount(root, { ...options, finish: finishOnce });
    const reveal = document.createElement("button");
    reveal.type = "button";
    reveal.className = "text-button serum-reveal";
    reveal.textContent = "Revelar sorpresa";
    reveal.addEventListener("click", finishOnce, { signal: options.signal });
    root.append(reveal);
  },
};
