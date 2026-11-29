import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./luck-machine.css";

const cycle = ["heart", "cherries", "bow", "cherries", "heart", "bow", "heart", "cherries", "bow", "cherries"];
const sequence = [...cycle, ...cycle, ...cycle, "heart"];
const stops = [[11, 12, 13], [22, 23, 24], [30, 30, 30]];

function symbol(kind) {
  if (kind === "heart") return `<svg class="luck-symbol luck-heart" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 65C22 52 10 41 10 27c0-11 8-18 18-18 6 0 10 3 12 8 3-5 8-8 14-8 10 0 18 7 18 18 0 14-13 25-32 38Z" fill="#8b3449" stroke="#70253a" stroke-width="2"/><path d="M18 25c1-7 5-10 11-10" fill="none" stroke="#f4c6ba" stroke-width="3" stroke-linecap="round"/></svg>`;
  if (kind === "cherries") return `<svg class="luck-symbol luck-cherries" viewBox="0 0 80 80" aria-hidden="true"><path d="M39 23c-9 7-14 16-17 28M41 23c7 7 13 16 17 28M38 24c4-6 9-8 17-7" fill="none" stroke="#6a704f" stroke-width="3" stroke-linecap="round"/><path d="M38 22c-7-8-14-8-19-3 6 6 13 7 19 3Zm2 0c6-10 15-12 22-9-5 9-13 13-22 9Z" fill="#84916e" stroke="#596646"/><circle cx="21" cy="54" r="13" fill="#a23e4b" stroke="#762735" stroke-width="2"/><circle cx="58" cy="54" r="13" fill="#8e2f40" stroke="#702438" stroke-width="2"/><path d="M16 47c2-3 4-4 7-4M53 47c2-2 4-3 7-3" fill="none" stroke="#e8aaa7" stroke-width="2" stroke-linecap="round"/></svg>`;
  return `<svg class="luck-symbol luck-bow" viewBox="0 0 80 80" aria-hidden="true"><path d="M38 35C23 15 10 20 9 33c-1 13 15 15 29 7m4-5c14-20 28-16 29-2 1 13-15 15-29 7" fill="#bb927b" stroke="#8e625b" stroke-width="2"/><path d="m37 43-13 26 18-10 10 10-8-26" fill="#b98679" stroke="#8e625b" stroke-width="2"/><path d="M35 31c5-3 10-2 12 2l-1 13c-5 3-10 2-12-2Z" fill="#8e3b4a" stroke="#6c2639" stroke-width="2"/><path d="M13 32c7-2 14 0 21 5m33-4c-7-2-14 0-21 5" fill="none" stroke="#f2d2bb" stroke-width="2" opacity=".7"/></svg>`;
}

export const luckMachine = {
  title: "Hoy la suerte está de tu lado…",
  instruction: "Tira de la palanca para descubrir tu premio.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const ticketMessage = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="luck-stage" data-state="idle">
      <div class="luck-machine" aria-label="Máquina de la suerte de tres rodillos">
        <div class="luck-machine-inset"><span>DICIEMBRE · CONTIGO</span></div>
        <div class="luck-reels" aria-hidden="true">${[0, 1, 2].map((reel) =>
          `<div class="luck-reel" style="--start:${reel}"><div class="luck-reel-track">${sequence.map((kind) => `<div class="luck-reel-cell">${symbol(kind)}</div>`).join("")}</div></div>`
        ).join("")}</div>
        <div class="luck-reel-glass" aria-hidden="true"></div>
        <div class="luck-machine-crest" aria-hidden="true"></div>
        <div class="luck-slot" aria-hidden="true"></div>
      </div>
      <div class="luck-lever" aria-hidden="true"><span class="luck-lever-knob"></span><span class="luck-lever-shaft"></span><span class="luck-lever-socket"></span></div>
      <button type="button" class="luck-ticket" aria-label="Extraer ticket" aria-hidden="true" inert><span class="luck-ticket-head">DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}</span><span class="luck-ticket-copy" aria-hidden="true">${e(ticketMessage)}</span><span class="luck-ticket-grip">TIRA DE MÍ</span></button>
    </div>
    <p class="luck-status" role="status">Tira de la palanca o pulsa Girar.</p>
    <div class="luck-actions"><button type="button" class="text-button luck-spin">Girar</button><button type="button" class="text-button luck-extract" hidden>Extraer ticket</button></div>`;

    const stage = root.querySelector(".luck-stage");
    const reelTracks = [...root.querySelectorAll(".luck-reel-track")];
    const lever = root.querySelector(".luck-lever");
    const ticket = root.querySelector(".luck-ticket");
    const ticketCopy = root.querySelector(".luck-ticket-copy");
    const status = root.querySelector(".luck-status");
    const spinButton = root.querySelector(".luck-spin");
    const extractButton = root.querySelector(".luck-extract");
    let leverOrigin = 0;
    let ticketOrigin = 0;
    let spinCount = 0;
    const setState = (value) => { stage.dataset.state = value; };
    const showTicket = () => {
      reelTracks.forEach((track) => track.style.setProperty("--stop", 30));
      setState("revealed");
      stage.style.removeProperty("--ticket-pull");
      ticket.inert = false;
      ticket.setAttribute("aria-hidden", "false");
      ticket.setAttribute("aria-label", ticketMessage);
      ticketCopy.setAttribute("aria-hidden", "false");
      spinButton.hidden = true;
      extractButton.hidden = true;
      status.textContent = "¡Premio asegurado!";
      ticket.focus({ preventScroll: true });
    };
    const extract = () => {
      if (stage.dataset.state !== "ticketDispensing") return;
      showTicket();
      finish();
    };
    const dispense = () => {
      if (stage.dataset.state !== "winning") return;
      setState("ticketDispensing");
      ticket.inert = false;
      ticket.setAttribute("aria-hidden", "false");
      extractButton.hidden = false;
      status.textContent = "Tu ticket está listo. Tócalo o tira de él.";
      extractButton.focus({ preventScroll: true });
    };
    const win = () => {
      if (stage.dataset.state !== "spinning") return;
      if (spinCount < 3) {
        setState("waiting");
        stage.style.removeProperty("--lever-pull");
        spinButton.disabled = false;
        spinButton.hidden = false;
        status.textContent = spinCount === 1 ? "La suerte se está acercando… Vuelve a tirar de la palanca." : "Una vez más. Tira de la palanca.";
        return;
      }
      setState("winning");
      status.textContent = "¡Premio asegurado!";
      afterMotion(430, dispense, signal);
    };
    const spin = () => {
      if (!["idle", "waiting", "leverPulling", "leverPullingAgain"].includes(stage.dataset.state)) return;
      spinCount += 1;
      const round = spinCount;
      reelTracks.forEach((track, index) => track.style.setProperty("--stop", stops[spinCount - 1][index]));
      setState("spinning");
      stage.style.setProperty("--lever-pull", "70px");
      spinButton.disabled = true;
      spinButton.hidden = true;
      status.textContent = "Los rodillos están girando…";
      afterMotion(260, () => stage.style.removeProperty("--lever-pull"), signal);
      // The last reel is the longest transition. Restore the lever as soon as
      // it stops; the fallback also covers reduced motion/interrupted CSS.
      const lastReel = reelTracks[2];
      const onStop = (event) => {
        if (event.target !== lastReel || event.propertyName !== "transform") return;
        lastReel.removeEventListener("transitionend", onStop);
        if (spinCount === round) win();
      };
      lastReel.addEventListener("transitionend", onStop, { signal });
      afterMotion(2630, () => {
        lastReel.removeEventListener("transitionend", onStop);
        if (spinCount === round) win();
      }, signal);
    };

    trackDrag(lever, {
      start(event) {
        if (!["idle", "waiting"].includes(stage.dataset.state)) return;
        leverOrigin = event.clientY;
        setState(stage.dataset.state === "waiting" ? "leverPullingAgain" : "leverPulling");
      },
      move(event) {
        if (!["leverPulling", "leverPullingAgain"].includes(stage.dataset.state)) return;
        stage.style.setProperty("--lever-pull", `${Math.max(0, Math.min(70, event.clientY - leverOrigin))}px`);
      },
      end(event) {
        if (!["leverPulling", "leverPullingAgain"].includes(stage.dataset.state)) return;
        if (event.clientY - leverOrigin >= 44) spin();
        else {
          setState(spinCount ? "waiting" : "idle");
          stage.style.removeProperty("--lever-pull");
        }
      },
      cancel() {
        if (!["leverPulling", "leverPullingAgain"].includes(stage.dataset.state)) return;
        setState(spinCount ? "waiting" : "idle");
        stage.style.removeProperty("--lever-pull");
      },
    }, signal);
    trackDrag(ticket, {
      start(event) { if (stage.dataset.state === "ticketDispensing") ticketOrigin = event.clientY; },
      move(event) {
        if (stage.dataset.state !== "ticketDispensing") return;
        stage.style.setProperty("--ticket-pull", `${Math.max(0, Math.min(55, event.clientY - ticketOrigin))}px`);
      },
      end(event) {
        if (stage.dataset.state !== "ticketDispensing") return;
        const distance = event.clientY - ticketOrigin;
        if (distance >= 30 || Math.abs(distance) < 8) extract();
        else stage.style.removeProperty("--ticket-pull");
      },
      cancel() { stage.style.removeProperty("--ticket-pull"); },
    }, signal);
    ticket.addEventListener("click", extract, { signal });
    spinButton.addEventListener("click", spin, { signal });
    extractButton.addEventListener("click", extract, { signal });
    if (initiallyRevealed) showTicket();
  },
};
