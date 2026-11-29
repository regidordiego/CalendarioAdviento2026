import { labels } from "../data/labels.js";
import { escapeHtml as e } from "../lib/html.js";

export function createModal() {
  const dialog = document.createElement("dialog");
  dialog.className = "gift-dialog";
  dialog.setAttribute("aria-labelledby", "gift-title");
  document.body.append(dialog);
  let returnFocus;
  const close = () => dialog.close();
  // Chromium can suppress a compatibility click just after a touch drag.
  // Recognise a deliberate tap on either close control without intercepting scroll.
  let closeTap;
  dialog.addEventListener("touchstart", (event) => {
    const button = event.target.closest("[data-close]");
    closeTap = button && event.touches.length === 1
      ? { button, touch: event.touches[0] }
      : null;
  }, { passive: true });
  dialog.addEventListener("touchcancel", () => { closeTap = null; });
  dialog.addEventListener("touchend", (event) => {
    const tap = closeTap;
    closeTap = null;
    if (!tap || event.touches.length) return;
    const end = event.changedTouches[0];
    if (end.identifier !== tap.touch.identifier ||
        Math.hypot(end.clientX - tap.touch.clientX, end.clientY - tap.touch.clientY) > 9 ||
        !tap.button.contains(document.elementFromPoint(end.clientX, end.clientY))) return;
    event.preventDefault();
    close();
  }, { passive: false });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) close();
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        close();
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    document.body.classList.remove("modal-open");
    dialog.innerHTML = "";
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });
  return {
    element: dialog,
    close,
    open({ eyebrow, title, message, content, theme = "", trigger }) {
      returnFocus = trigger || document.activeElement;
      dialog.className = `gift-dialog ${theme}`;
      dialog.innerHTML = `<button class="close-button" data-close aria-label="${e(labels.close)}" autofocus>×</button><div class="dialog-content"><p class="eyebrow">${e(eyebrow)}</p><h2 id="gift-title">${e(title)}</h2><p class="dialog-intro">${e(message)}</p>${content}<button class="back-button" data-close>← ${e(labels.back)}</button></div>`;
      document.body.classList.add("modal-open");
      if (!dialog.open) dialog.showModal();
      else {
        const heading = dialog.querySelector("#gift-title");
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      dialog.scrollTop = 0;
    },
  };
}
