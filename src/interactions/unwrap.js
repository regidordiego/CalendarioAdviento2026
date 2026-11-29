import { parcelArt } from "./parcel-art.js";
import { trackDrag, afterMotion } from "./gestures.js";

export const unwrap = {
  title: "Tira del lazo.",
  instruction: "Desliza el lazo hacia un lado o pulsa el botón para abrir la caja.",
  mount(root, { item, finish, signal }) {
    root.innerHTML = `<div class="wrap-stage" data-state="closed">${parcelArt(item.day)}<div class="wrap-grip" aria-hidden="true"></div></div>
      <button type="button" class="primary-button" data-untie>Desatar el lazo</button>`;
    const stage = root.querySelector(".wrap-stage");
    const ribbon = root.querySelector(".wrap-grip");
    const untie = root.querySelector("[data-untie]");
    let origin;
    let startY;
    function open() {
      if (stage.dataset.state !== "closed") return;
      stage.dataset.state = "opening";
      untie.setAttribute("aria-disabled", "true");
      afterMotion(520, () => {
        stage.dataset.state = "open";
        afterMotion(420, finish, signal);
      }, signal);
    }
    trackDrag(ribbon, {
      start(event) { origin = event.clientX; startY = event.clientY; },
      move(event) {
        if (stage.dataset.state !== "closed") return;
        const delta = Math.max(-52, Math.min(52, event.clientX - origin));
        stage.style.setProperty("--pull", `${delta}px`);
      },
      end(event) {
        const pull = Math.abs(event.clientX - origin);
        if (pull >= 32 || Math.hypot(pull, event.clientY - startY) <= 5) open();
        else stage.style.removeProperty("--pull");
      },
      cancel() { stage.style.removeProperty("--pull"); },
    }, signal);
    untie.addEventListener("click", open, { signal });
  },
};
