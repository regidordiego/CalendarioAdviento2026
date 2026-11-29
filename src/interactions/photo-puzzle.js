import { assetUrl, escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./photo-puzzle.css";

const shuffledPieces = [5, 0, 7, 2, 4, 1, 6, 3];
const pieceCount = shuffledPieces.length;

export const photoPuzzle = {
  title: "Reconstruye nuestro recuerdo.",
  instruction: "Coloca las ocho piezas para descubrir nuestra foto.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const path = item.day9Photo?.trim();
    const url = path ? assetUrl(path) : "";
    const alt = item.image?.alt || "Una fotografía nuestra juntos";
    const fragment = (index) => `<button type="button" class="memory-piece" data-piece="${index}" aria-label="Pieza ${index + 1} de ${pieceCount}. Arrástrala a su lugar o pulsa Intro para colocarla"><img class="memory-fragment" src="${e(url)}" alt="" draggable="false" style="--col:${index % 4};--row:${Math.floor(index / 4)}"></button>`;
    root.innerHTML = `<div class="memory-stage" data-state="assembling" data-photo="loading">
      <div class="memory-polaroid">
        <div class="memory-rotator">
          <div class="memory-face memory-front">
            <div class="memory-photo-window">
              <div class="memory-slots" aria-label="Marco de ocho piezas">${Array.from({length:pieceCount}, (_, index) => `<div class="memory-slot" data-slot="${index}" aria-label="Posición ${index + 1}"></div>`).join("")}</div>
              <img class="memory-full-photo" src="${e(url)}" alt="${e(alt)}" aria-hidden="true" draggable="false">
            </div>
            <span class="memory-polaroid-caption">DICIEMBRE · 09</span>
          </div>
          <div class="memory-face memory-back" aria-hidden="true"><span class="memory-back-mark">DICIEMBRE · CONTIGO</span>${item.day9Back.split(/\n\s*\n/).map((part) => `<p>${e(part)}</p>`).join("")}<span class="memory-back-line" aria-hidden="true"></span></div>
        </div>
        <button type="button" class="memory-flip-hit" aria-label="Girar la fotografía" hidden></button>
      </div>
      <div class="memory-workbench"><p class="memory-tray-label">OCHO FRAGMENTOS · UN RECUERDO</p><div class="memory-tray">${shuffledPieces.map(fragment).join("")}</div><button type="button" class="text-button memory-access">Colocar una pieza sin arrastrar</button></div>
      <p class="memory-status" role="status">Arrastra cada fragmento a su lugar en la foto.</p>
      <div class="memory-missing" role="alert" hidden><strong>Falta la fotografía del día 9.</strong><p>Añádela a <code>public/assets/photos/</code> y configura <code>memoryPhotos[9].src</code> en <code>src/data/photos.js</code>. Ruta actual: <code class="memory-missing-path"></code></p></div>
    </div>`;

    const stage = root.querySelector(".memory-stage");
    const tray = root.querySelector(".memory-tray");
    const pieces = [...root.querySelectorAll(".memory-piece")];
    const slots = [...root.querySelectorAll(".memory-slot")];
    const fullPhoto = root.querySelector(".memory-full-photo");
    const back = root.querySelector(".memory-back");
    const flipHit = root.querySelector(".memory-flip-hit");
    const access = root.querySelector(".memory-access");
    const status = root.querySelector(".memory-status");
    const missing = root.querySelector(".memory-missing");
    missing.querySelector(".memory-missing-path").textContent = path || "sin configurar";
    const placed = new Set();
    let ready = false;
    let done = false;

    const showComplete = (save = true) => {
      if (done && save) return;
      done = true;
      stage.dataset.state = "assembled";
      stage.classList.remove("is-flipped");
      fullPhoto.setAttribute("aria-hidden", "false");
      back.setAttribute("aria-hidden", "true");
      slots.forEach(slot => { slot.inert = true; slot.setAttribute("aria-hidden", "true"); });
      flipHit.hidden = false;
      flipHit.setAttribute("aria-label", "Girar la fotografía");
      access.hidden = true;
      status.textContent = "Toca la foto para girarla ❤️";
      if (save) finish();
    };
    const place = (piece) => {
      if (!ready || done || placed.has(Number(piece.dataset.piece))) return;
      const index = Number(piece.dataset.piece);
      const slot = slots[index];
      piece.style.removeProperty("--drag-x");
      piece.style.removeProperty("--drag-y");
      piece.classList.remove("is-dragging");
      piece.classList.add("is-placed");
      piece.disabled = true;
      slot.append(piece);
      placed.add(index);
      status.textContent = placed.size === pieceCount ? "Nuestro recuerdo está completo." : `Pieza colocada. Quedan ${pieceCount - placed.size}.`;
      if (placed.size === pieceCount) {
        stage.dataset.state = "settling";
        access.disabled = true;
        afterMotion(440, () => showComplete(), signal);
      } else {
        tray.querySelector(".memory-piece")?.focus({ preventScroll: true });
      }
    };
    const missingPhoto = () => {
      ready = false;
      stage.dataset.photo = "missing";
      missing.hidden = false;
      status.textContent = "La fotografía aún no está disponible.";
    };
    pieces.forEach(piece => {
      let startX = 0;
      let startY = 0;
      trackDrag(piece, {
        start(event) {
          if (!ready || done || piece.disabled) return;
          startX = event.clientX;
          startY = event.clientY;
          piece.classList.add("is-dragging");
        },
        move(event) {
          if (!piece.classList.contains("is-dragging")) return;
          piece.style.setProperty("--drag-x", `${event.clientX - startX}px`);
          piece.style.setProperty("--drag-y", `${event.clientY - startY}px`);
        },
        end(event) {
          if (!piece.classList.contains("is-dragging")) return;
          const slot = slots[Number(piece.dataset.piece)];
          const rect = slot.getBoundingClientRect();
          const near = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2)) <= rect.width * .65;
          if (near) place(piece);
          else {
            piece.classList.remove("is-dragging");
            piece.style.removeProperty("--drag-x");
            piece.style.removeProperty("--drag-y");
            status.textContent = "Acerca la pieza a su lugar dentro del marco.";
          }
        },
        cancel() {
          piece.classList.remove("is-dragging");
          piece.style.removeProperty("--drag-x");
          piece.style.removeProperty("--drag-y");
        },
      }, signal);
      piece.addEventListener("click", (event) => { if (event.detail === 0) place(piece); }, { signal });
    });
    access.addEventListener("click", () => {
      const next = tray.querySelector(".memory-piece");
      if (next) place(next);
    }, { signal });
    flipHit.addEventListener("click", () => {
      if (!done) return;
      const flipped = stage.classList.toggle("is-flipped");
      back.setAttribute("aria-hidden", String(!flipped));
      fullPhoto.setAttribute("aria-hidden", String(flipped));
      flipHit.setAttribute("aria-label", flipped ? "Volver a ver la fotografía" : "Girar la fotografía");
      status.textContent = flipped ? "Toca la foto para volver a verla ❤️" : "Toca la foto para girarla ❤️";
    }, { signal });

    if (!path) { missingPhoto(); return; }
    const probe = new Image();
    probe.onload = () => {
      if (signal.aborted) return;
      ready = true;
      stage.dataset.photo = "ready";
      if (initiallyRevealed) showComplete(false);
    };
    probe.onerror = missingPhoto;
    probe.src = url;
  },
};
