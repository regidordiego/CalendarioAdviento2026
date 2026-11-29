// Dynamically imported ONLY under import.meta.env.DEV. No query-string bypass.
export function mountPreview({ config, onChange, onReset }) {
  let simulatedDate = "";
  const panel = document.createElement("details");
  panel.className = "dev-panel";
  panel.innerHTML = `<summary>Vista de desarrollo</summary><div><p>Solo visible en local · progreso de prueba independiente</p><label>Fecha simulada (Europe/Madrid)<input type="date" aria-label="Fecha simulada" value="${config.year}-12-01" /></label><div class="dev-buttons"><button data-dev-apply>Probar fecha</button><button data-dev-all>Ver todo</button><button data-dev-real>Fecha real</button><button data-dev-reset>Reiniciar prueba</button></div><output>Usando la fecha real</output></div>`;
  document.body.append(panel);
  const input = panel.querySelector("input");
  const output = panel.querySelector("output");
  panel.addEventListener("click", (event) => {
    if (event.target.matches("[data-dev-reset]")) {
      onReset();
      return;
    }
    if (event.target.matches("[data-dev-apply]")) {
      if (!input.value || !input.validity.valid) {
        input.reportValidity();
        return;
      }
      simulatedDate = input.value;
    } else if (event.target.matches("[data-dev-all]")) {
      simulatedDate = config.anniversary.date;
      input.value = simulatedDate;
    } else if (event.target.matches("[data-dev-real]")) simulatedDate = "";
    else return;
    output.textContent = simulatedDate
      ? `Simulando ${simulatedDate} · 12:00 en Madrid`
      : "Usando la fecha real";
    onChange(simulatedDate);
  });
}
