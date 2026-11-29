import "../prelaunch.css";

export function createPrelaunch() {
  const element = document.createElement("main");
  element.className = "prelaunch";
  element.hidden = true;
  element.innerHTML = `<div class="prelaunch-content">
    <p class="prelaunch-eyebrow">ALGO ESPECIAL ESTÁ POR COMENZAR</p>
    <div class="prelaunch-envelope first-envelope" aria-hidden="true">
      <div class="first-lining"></div><div class="first-flap"></div>
      <div class="first-pocket"></div><span class="first-seal"></span>
    </div>
    <h1>Tengo algo preparado para ti.</h1>
    <p class="prelaunch-subtitle">Pero vas a tener que esperar un poquito…</p>
    <div class="prelaunch-clock" role="timer" aria-label="Tiempo hasta el 1 de diciembre">
      ${[["days", "días"], ["hours", "horas"], ["minutes", "minutos"], ["seconds", "segundos"]]
        .map(([unit, label]) => `<div class="prelaunch-unit"><strong data-countdown="${unit}">00</strong><span>${label}</span></div>`).join("")}
    </div>
    <p class="prelaunch-footer">El 1 de diciembre empieza tu primera sorpresa. ❤️</p>
  </div>`;
  const fields = Object.fromEntries([...element.querySelectorAll("[data-countdown]")]
    .map((node) => [node.dataset.countdown, node]));
  return {
    element,
    update(parts) {
      for (const [unit, node] of Object.entries(fields)) {
        node.textContent = String(parts[unit]).padStart(2, "0");
      }
    },
  };
}
