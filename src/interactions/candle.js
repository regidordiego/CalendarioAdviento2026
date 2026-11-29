import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./candle.css";

const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const inside = (event, element, padding = 12) => {
  const rect = element.getBoundingClientRect();
  return event.clientX >= rect.left - padding && event.clientX <= rect.right + padding &&
    event.clientY >= rect.top - padding && event.clientY <= rect.bottom + padding;
};

// A short, finite canvas sequence keeps the uneven char line tied to the
// disappearing paper. The message underneath is inaccessible until completion.
function burnPaper(canvas, signal, done) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const paper = document.createElement("canvas");
  paper.width = width;
  paper.height = height;
  const base = paper.getContext("2d");
  const fill = base.createLinearGradient(0, 0, width, height);
  fill.addColorStop(0, "#823d4b");
  fill.addColorStop(.55, "#6b2335");
  fill.addColorStop(1, "#4a192b");
  base.fillStyle = fill;
  base.fillRect(0, 0, width, height);
  // Deterministic fibres read as stock texture, without an image download.
  for (let i = 0; i < 420; i++) {
    const x = ((i * 127.71) % 1) * width;
    const y = ((i * 53.89) % 1) * height;
    base.fillStyle = i % 3 ? "#e8b9a20d" : "#25111b17";
    base.fillRect(x, y, (1 + i % 4) * dpr, dpr);
  }
  const duration = prefersLessMotion() ? 0 : 2600;
  let frame = 0;
  const started = performance.now();
  const render = (time) => {
    if (signal.aborted || !canvas.isConnected) return;
    const progress = duration ? Math.min(1, (time - started) / duration) : 1;
    const edge = (progress * 1.22 - .1) * width;
    context.clearRect(0, 0, width, height);
    context.drawImage(paper, 0, 0);
    context.save();
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.moveTo(-2, -2);
    for (let y = -2; y <= height + 8; y += 5 * dpr) {
      const rough = Math.sin(y * .079) * 5 * dpr + Math.sin(y * .23) * 2.7 * dpr;
      context.lineTo(edge + rough, y);
    }
    context.lineTo(-2, height + 2);
    context.closePath();
    context.fill();
    context.restore();
    if (progress < 1) {
      context.save();
      context.shadowBlur = 15 * dpr;
      context.shadowColor = "#e07a43";
      context.strokeStyle = "#d69260";
      context.lineWidth = 3 * dpr;
      context.beginPath();
      for (let y = 0; y <= height; y += 5 * dpr) {
        const x = edge + Math.sin(y * .079) * 5 * dpr + Math.sin(y * .23) * 2.7 * dpr;
        if (!y) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
      context.restore();
      for (let i = 0; i < 7; i++) {
        const y = ((i * 67 + progress * 110) % height);
        const x = edge - (i * 19 % (27 * dpr));
        context.fillStyle = i % 2 ? "#d6a27b94" : "#38272970";
        context.beginPath();
        context.arc(x, y, (i % 3 + 1) * dpr, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(render);
    } else done();
  };
  frame = requestAnimationFrame(render);
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
}

export const candle = {
  title: "Hay sorpresas que empiezan con una chispa.",
  instruction: "Desliza para abrir la caja.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const directReveal = item.candleRevealMode === "direct";
    root.innerHTML = `<div class="candle-stage" data-state="matchboxClosed">
      <div class="candle-ambient" aria-hidden="true"></div>
      <div class="candle-vessel" aria-hidden="true"><div class="candle-wax"></div><div class="candle-wick"></div><div class="candle-flame"></div></div>
      <div class="matchbox" aria-label="Caja de cerillas">
        <div class="matchbox-tray"><span></span><span></span><span></span></div>
        <div class="matchbox-sleeve"><div class="matchbox-imprint">DICIEMBRE <i>·</i> CONTIGO</div><div class="matchbox-striker" aria-label="Lateral para encender la cerilla"></div></div>
        <div class="matchbox-grip" aria-hidden="true"></div>
      </div>
      <button type="button" class="loose-match" aria-label="Arrastrar cerilla" disabled><span class="match-head"></span><span class="match-flame"></span><span class="match-wood"></span></button>
      <div class="candle-reveal" aria-hidden="true"><article class="candle-reveal-card" tabindex="-1"><small>DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}</small><p>${e(item.rewardText)} ${e(item.physicalGiftHint)}</p></article><canvas class="burn-paper" aria-hidden="true"></canvas></div>
    </div>
    <p class="candle-instruction" role="status">Desliza la bandeja de la caja para abrirla.</p>
    <div class="candle-actions"><button type="button" class="text-button candle-next">Abrir la caja</button></div>`;
    const stage = root.querySelector(".candle-stage");
    const instruction = root.querySelector(".candle-instruction");
    const next = root.querySelector(".candle-next");
    const grip = root.querySelector(".matchbox-grip");
    const match = root.querySelector(".loose-match");
    const striker = root.querySelector(".matchbox-striker");
    const wick = root.querySelector(".candle-wick");
    const card = root.querySelector(".candle-reveal");
    let origin = 0;
    const setState = (value) => { stage.dataset.state = value; };
    const showResult = () => {
      setState("revealed");
      card.setAttribute("aria-hidden", "false");
      instruction.hidden = true;
      next.hidden = true;
      card.querySelector(".candle-reveal-card").focus({ preventScroll: true });
    };
    const openBox = () => {
      if (stage.dataset.state !== "matchboxClosed") return;
      setState("matchboxOpen");
      match.disabled = false;
      instruction.textContent = "Toma una cerilla y frótala en el lateral de la caja.";
      next.textContent = "Encender la cerilla";
      match.focus({ preventScroll: true });
    };
    const lightMatch = () => {
      if (stage.dataset.state !== "matchboxOpen") return;
      setState("matchLit");
      instruction.textContent = "Acerca la cerilla encendida a la mecha.";
      next.textContent = "Encender la vela";
    };
    const lightCandle = () => {
      if (stage.dataset.state !== "matchLit") return;
      setState("candleLit");
      match.disabled = true;
      instruction.textContent = "La luz va a descubrir tu sorpresa.";
      next.textContent = "Revelar sorpresa";
      afterMotion(720, directReveal ? revealWithoutCurtain : burnCurtain, signal);
    };
    const revealWithoutCurtain = () => {
      if (stage.dataset.state !== "candleLit") return;
      showResult();
      finish();
    };
    const burnCurtain = () => {
      if (stage.dataset.state !== "candleLit") return;
      setState("curtainBurning");
      next.hidden = true;
      card.setAttribute("aria-hidden", "true");
      burnPaper(card.querySelector("canvas"), signal, () => {
        showResult();
        finish();
      });
    };
    trackDrag(grip, {
      start(event) { origin = event.clientX; },
      move(event) {
        if (stage.dataset.state !== "matchboxClosed") return;
        stage.style.setProperty("--drawer-pull", `${Math.max(0, Math.min(72, event.clientX - origin))}px`);
      },
      end(event) {
        if (event.clientX - origin > 42) openBox();
        else stage.style.removeProperty("--drawer-pull");
      },
      cancel() { stage.style.removeProperty("--drawer-pull"); },
    }, signal);
    let activePointer = null;
    const positionMatch = (event) => {
      const rect = stage.getBoundingClientRect();
      stage.style.setProperty("--match-x", `${Math.max(20, Math.min(rect.width - 20, event.clientX - rect.left))}px`);
      stage.style.setProperty("--match-y", `${Math.max(20, Math.min(rect.height - 20, event.clientY - rect.top))}px`);
    };
    match.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || !["matchboxOpen", "matchLit"].includes(stage.dataset.state)) return;
      activePointer = event.pointerId;
      match.setPointerCapture(activePointer);
      positionMatch(event);
    }, { signal });
    match.addEventListener("pointermove", (event) => {
      if (event.pointerId !== activePointer) return;
      positionMatch(event);
      if (stage.dataset.state === "matchboxOpen" && inside(event, striker, 22)) lightMatch();
      else if (stage.dataset.state === "matchLit" && inside(event, wick, 27)) lightCandle();
    }, { signal });
    const release = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      if (match.hasPointerCapture(event.pointerId)) match.releasePointerCapture(event.pointerId);
      if (stage.dataset.state === "matchboxOpen") {
        stage.style.removeProperty("--match-x");
        stage.style.removeProperty("--match-y");
      }
    };
    match.addEventListener("pointerup", release, { signal });
    match.addEventListener("pointercancel", release, { signal });
    next.addEventListener("click", () => {
      switch (stage.dataset.state) {
        case "matchboxClosed": openBox(); break;
        case "matchboxOpen": lightMatch(); break;
        case "matchLit": lightCandle(); break;
        case "candleLit": if (directReveal) revealWithoutCurtain(); else burnCurtain(); break;
      }
    }, { signal });
    if (initiallyRevealed) showResult();
  },
};
