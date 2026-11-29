import { icon } from "../components/art.js";
import { assetUrl, escapeHtml as e } from "../lib/html.js";
import { trackDrag } from "./gestures.js";
import "./scratch-pearl.css";

const threshold = .55;

// Both cards use the same canvas, pointer and completion mechanics. The variant
// changes only the paper, foil shape and the way the result is presented.
function mountScratch(root, { item, finish, signal, initiallyRevealed = false }, pearl = false) {
  const photo = item.scratchPhoto;
  const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
  root.innerHTML = pearl ? `<div class="pearl-stage" data-state="covered"><article class="pearl-card">
    <span class="pearl-folio">DICIEMBRE · DÍA 13</span><div class="pearl-inner"><div class="pearl-scratch">
      <div class="pearl-under" aria-hidden="true">${e(message)}</div><canvas role="button" tabindex="0" aria-label="Rascar el óvalo perlado; pulsa Intro o Espacio para rascar con el teclado"></canvas>
    </div></div><span class="pearl-card-foot">UN MOMENTO SOLO PARA TI</span></article>
    <p class="pearl-status" role="status">Rasca la superficie para descubrir tu sorpresa.</p>
    <div class="pearl-actions"><button type="button" class="text-button pearl-reveal">Revelar sorpresa</button></div></div>`
    : `<div class="scratch-surface"><div class="scratch-under" aria-hidden="true">${photo
      ? `<img class="scratch-photo" src="${e(assetUrl(photo.src))}" alt="">`
      : `${icon("heart")}<em>Para ti.</em>`}</div>
      <canvas width="${photo ? 400 : 480}" height="${photo ? 500 : 300}" role="button" tabindex="0" aria-label="Rascar la superficie dorada; pulsa Intro o Espacio varias veces si usas teclado"></canvas>
    </div><p class="scratch-caption">Superficie descubierta <span>0 %</span></p>`;
  const canvas = root.querySelector("canvas");
  const status = pearl ? root.querySelector(".pearl-status") : root.querySelector(".scratch-caption span");
  const stage = pearl ? root.querySelector(".pearl-stage") : null;
  const revealButton = pearl ? root.querySelector(".pearl-reveal") : null;
  const under = pearl ? root.querySelector(".pearl-under") : null;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let done = false;
  let previous;
  let lastCheck = -Infinity;
  let keyboardRow = 0;
  let width = canvas.width;
  let height = canvas.height;

  function reveal(save = true) {
    if (done) return;
    done = true;
    if (pearl) {
      stage.dataset.state = "revealed";
      under.setAttribute("aria-hidden", "false");
      canvas.tabIndex = -1;
      canvas.setAttribute("aria-hidden", "true");
      revealButton.hidden = true;
      status.textContent = "Sorpresa descubierta.";
      if (save) finish();
    } else finish();
  }
  if (pearl && initiallyRevealed) reveal(false);
  if (!ctx) {
    if (pearl) revealButton.addEventListener("click", () => reveal(), { signal });
    else {
      root.querySelector(".scratch-caption").innerHTML = '<button type="button" class="text-button" data-canvas-fallback>Canvas no disponible: continuar</button>';
      root.querySelector("[data-canvas-fallback]").addEventListener("click", finish, { signal });
    }
    return;
  }

  function inside(x, y) {
    if (!pearl) return true;
    const nx = (x - width / 2) / (width * .49);
    const ny = (y - height / 2) / (height * .49);
    return nx * nx + ny * ny <= 1;
  }
  function paint() {
    if (pearl) {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 3);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    const foil = ctx.createLinearGradient(0, 0, width, height);
    if (pearl) {
      foil.addColorStop(0, "#c49d8f");
      foil.addColorStop(.23, "#f8e8da");
      foil.addColorStop(.48, "#d7bdac");
      foil.addColorStop(.74, "#fff1df");
      foil.addColorStop(1, "#bb988d");
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, width * .49, height * .49, 0, 0, Math.PI * 2);
      ctx.fillStyle = foil;
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let row = 0; row < height; row += 8) {
        ctx.fillStyle = row % 16 ? "#fff8ed23" : "#7958510d";
        ctx.fillRect(0, row, width, 1);
      }
      ctx.restore();
      ctx.strokeStyle = "#fff6e5b3";
      ctx.lineWidth = Math.max(2, width * .007);
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, width * .475, height * .46, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      foil.addColorStop(0, "#bc975e");
      foil.addColorStop(.42, "#ecd8b3");
      foil.addColorStop(1, "#b89258");
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#fff8e420";
      for (let row = 0; row < height; row += 7) ctx.fillRect(0, row, width, 1);
      ctx.strokeStyle = "#846641";
      ctx.strokeRect(11, 11, width - 22, height - 22);
    }
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = pearl ? Math.max(30, width * .14) : 58;
    keyboardRow = 0;
    lastCheck = -Infinity;
  }
  paint();
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * width / rect.width, (event.clientY - rect.top) * height / rect.height];
  }
  function measure() {
    const { data } = ctx.getImageData(0, 0, width, height);
    let erased = 0, total = 0;
    const stride = pearl ? Math.max(6, Math.round(width / 46)) : 8;
    for (let y = stride / 2; y < height; y += stride) for (let x = stride / 2; x < width; x += stride) {
      if (!inside(x, y)) continue;
      if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 128) erased++;
      total++;
    }
    const fraction = total ? erased / total : 0;
    const ready = fraction >= threshold;
    status.textContent = pearl ? ready ? "Sorpresa descubierta." : `Ya casi… ${Math.round(100 * fraction)} % de la superficie.`
      : ready ? "¡Listo!" : `${Math.round(100 * fraction)} %`;
    lastCheck = performance.now();
    return ready;
  }
  function stroke(event) {
    if (done) return;
    const next = point(event);
    ctx.beginPath();
    ctx.moveTo(...previous);
    ctx.lineTo(...next);
    ctx.stroke();
    previous = next;
    if (performance.now() - lastCheck >= 100) measure();
  }
  trackDrag(canvas, {
    start(event) {
      if (done) return;
      previous = point(event);
      ctx.beginPath();
      ctx.arc(...previous, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    },
    move: stroke,
    end(event) {
      if (done) return;
      stroke(event);
      // Keep the touched canvas mounted until the native touchend finishes.
      if (measure()) requestAnimationFrame(() => reveal());
    },
  }, signal);
  canvas.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (done || keyboardRow >= 7) return;
    const y = (keyboardRow + .5) * height / 7;
    keyboardRow++;
    ctx.beginPath();
    ctx.moveTo(pearl ? width * .11 : 12, y);
    ctx.lineTo(pearl ? width * .89 : width - 12, y);
    ctx.stroke();
    if (measure()) requestAnimationFrame(() => reveal());
  }, { signal });
  if (pearl) {
    revealButton.addEventListener("click", () => reveal(), { signal });
    const observer = new ResizeObserver(() => { if (!done) paint(); });
    observer.observe(canvas);
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  }
}

export const scratch = {
  title: "Un secreto bajo el dorado.",
  instruction: "Pasa el dedo por la tarjeta hasta descubrir algo más de la mitad.",
  mount(root, options) { mountScratch(root, options); },
};
export const pearlScratch = {
  title: "Un pequeño momento para ti.",
  instruction: "Rasca la superficie para descubrir tu sorpresa.",
  persistInScene: true,
  mount(root, options) { mountScratch(root, options, true); },
};
