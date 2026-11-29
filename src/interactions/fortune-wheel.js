import { escapeHtml as e } from "../lib/html.js";
import { afterMotion, trackDrag } from "./gestures.js";
import "./fortune-wheel.css";

const colors = ["#773047", "#dbadad", "#f3e2cb", "#718075", "#b6747d", "#dfcfb5"];
const normalize = (angle) => ((angle % 360) + 360) % 360;
const shortest = (angle) => ((angle + 540) % 360) - 180;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function sector(index, label) {
  const start = (-120 + index * 60) * Math.PI / 180;
  const end = start + Math.PI / 3;
  const radius = 184;
  const point = (angle) => `${200 + radius * Math.cos(angle)} ${200 + radius * Math.sin(angle)}`;
  const center = (-90 + index * 60) * Math.PI / 180;
  const x = 200 + 115 * Math.cos(center);
  const y = 200 + 115 * Math.sin(center);
  const words = label.split(" ");
  const midpoint = Math.ceil(words.length / 2);
  const lines = label.length > 14 ? [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")] : [label];
  const dark = index === 0 || index === 3;
  return `<g class="fortune-sector" data-sector="${index}"><path d="M200 200 L${point(start)} A${radius} ${radius} 0 0 1 ${point(end)} Z" fill="${colors[index]}" stroke="#cba97b" stroke-width="2"/><path d="M200 200 L${point(start)} A${radius} ${radius} 0 0 1 ${point(end)} Z" fill="url(#grain)" opacity=".22"/><text x="${x}" y="${y}" fill="${dark ? "#fff4df" : "#592637"}" class="fortune-label" text-anchor="middle" dominant-baseline="middle">${lines.map((line, lineIndex) => `<tspan x="${x}" dy="${lineIndex ? 19 : lines.length === 2 ? -9 : 0}">${e(line)}</tspan>`).join("")}</text></g>`;
}

export const fortuneWheel = {
  title: "Hoy decides tu suerte.",
  instruction: "Da igual dónde caiga… hoy tienes premio.",
  persistInScene: true,
  mount(root, { item, finish, signal, initiallyRevealed = false }) {
    const segments = item.wheelSegments || [];
    const message = [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" ");
    root.innerHTML = `<div class="fortune-stage" data-state="idle">
      <div class="fortune-object">
        <div class="fortune-wheel-depth" aria-hidden="true"></div>
        <div class="fortune-disc" role="button" tabindex="0" aria-label="Gira la ruleta con el dedo, ratón o teclado">
          <svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"><defs><pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 1h1M6 5h1" stroke="#fff8ed" stroke-width=".6" opacity=".7"/></pattern><radialGradient id="sheen"><stop stop-color="#fffbe6" stop-opacity=".29"/><stop offset=".65" stop-color="#fffbe6" stop-opacity=".04"/><stop offset="1" stop-color="#321821" stop-opacity=".24"/></radialGradient></defs><circle cx="200" cy="200" r="197" fill="#6e493b" stroke="#d7b783" stroke-width="4"/>${segments.map((label, index) => sector(index, label)).join("")}<circle cx="200" cy="200" r="184" fill="url(#sheen)" pointer-events="none"/><circle cx="200" cy="200" r="188" fill="none" stroke="#f6d8a6" stroke-width="3" opacity=".85"/></svg>
          <span class="fortune-hub" aria-hidden="true"></span>
        </div>
        <div class="fortune-pointer" aria-hidden="true"><span></span></div>
        <div class="fortune-pedestal" aria-hidden="true"></div>
      </div>
      <article class="fortune-reward" aria-hidden="true"><span>DICIEMBRE · DÍA 12</span><p>${e(message)}</p><i aria-hidden="true"></i></article>
    </div>
    <p class="fortune-status" role="status">Arrastra el disco o pulsa «Girar ruleta».</p>
    <div class="fortune-actions"><button type="button" class="text-button fortune-spin">Girar ruleta</button><button type="button" class="text-button fortune-reveal">Revelar sorpresa</button></div>`;
    const stage = root.querySelector(".fortune-stage");
    const disc = root.querySelector(".fortune-disc");
    const reward = root.querySelector(".fortune-reward");
    const status = root.querySelector(".fortune-status");
    const spinButton = root.querySelector(".fortune-spin");
    const revealButton = root.querySelector(".fortune-reveal");
    let rotation = 0;
    let previousAngle = 0;
    let previousTime = 0;
    let velocity = 0;
    let travel = 0;
    let dragging = false;
    let sequence = 0;
    let completed = initiallyRevealed;
    const angleAt = (event) => {
      const box = disc.getBoundingClientRect();
      return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
    };
    const setRotation = (angle) => {
      rotation = angle;
      disc.style.transform = `rotate(${angle}deg)`;
      disc.style.setProperty("--counter-rotation", `${-angle}deg`);
    };
    const showReward = (save = true) => {
      stage.dataset.state = "revealed";
      reward.setAttribute("aria-hidden", "false");
      spinButton.hidden = true;
      revealButton.hidden = true;
      status.textContent = "";
      if (save && !completed) { completed = true; finish(); }
    };
    const stopAt = (index, speed = .35) => {
      if (stage.dataset.state !== "idle") return;
      sequence++;
      const current = sequence;
      const direction = speed < 0 ? -1 : 1;
      const turns = reduced() ? 0 : Math.min(6, Math.max(2, Math.ceil(Math.abs(speed) * 1.5) + 2));
      const target = normalize(-index * 60);
      const remainder = direction > 0 ? normalize(target - rotation) : -normalize(rotation - target);
      const destination = rotation + direction * turns * 360 + remainder;
      const duration = reduced() ? 0 : Math.min(4700, 2600 + turns * 320);
      stage.dataset.state = "spinning";
      stage.dataset.selected = String(index);
      spinButton.disabled = true;
      revealButton.disabled = true;
      disc.style.transition = `transform ${duration}ms cubic-bezier(.11,.72,.14,1)`;
      disc.style.setProperty("--spin-duration", `${duration}ms`);
      stage.style.setProperty("--click-duration", `${Math.max(100, duration / Math.max(1, turns * 6))}ms`);
      setRotation(destination);
      status.textContent = "La ruleta está girando…";
      afterMotion(duration + 30, () => {
        if (current !== sequence) return;
        stage.dataset.state = "selected";
        stage.querySelector(`[data-sector="${index}"]`)?.classList.add("is-selected");
        status.textContent = segments[index];
        afterMotion(620, () => showReward(), signal);
      }, signal);
    };
    const spin = (speed = .45) => stopAt(4, speed);
    trackDrag(disc, {
      start(event) {
        if (stage.dataset.state !== "idle") return;
        dragging = true;
        disc.style.transition = "none";
        disc.style.setProperty("--spin-duration", "0ms");
        previousAngle = angleAt(event);
        previousTime = performance.now();
        velocity = 0;
        travel = 0;
        stage.dataset.state = "dragging";
      },
      move(event) {
        if (!dragging) return;
        const next = angleAt(event);
        const delta = shortest(next - previousAngle);
        const now = performance.now();
        const dt = Math.max(8, now - previousTime);
        velocity = velocity * .7 + delta / dt * .3;
        travel += delta;
        setRotation(rotation + delta);
        previousAngle = next;
        previousTime = now;
      },
      end(event) {
        if (!dragging) return;
        dragging = false;
        const last = shortest(angleAt(event) - previousAngle);
        travel += last;
        setRotation(rotation + last);
        stage.dataset.state = "idle";
        if (Math.abs(travel) >= 12) spin(Math.abs(velocity) > .03 ? velocity : travel > 0 ? .3 : -.3);
      },
      cancel() { dragging = false; if (stage.dataset.state === "dragging") stage.dataset.state = "idle"; },
    }, signal);
    disc.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (stage.dataset.state === "idle") spin();
    }, { signal });
    spinButton.addEventListener("click", () => spin(), { signal });
    revealButton.addEventListener("click", () => spin(.25), { signal });
    if (initiallyRevealed) showReward(false);
  },
};
