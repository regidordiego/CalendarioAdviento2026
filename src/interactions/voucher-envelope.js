import { vouchers } from "../data/calendar.js";
import { escapeHtml as e } from "../lib/html.js";
import { afterMotion } from "./gestures.js";
import "./voucher-envelope.css";

export const voucherEnvelope = {
  title: "Hoy tienes dos pequeños deseos por gastar.",
  instruction: "Toca el sello para abrir el sobre.",
  mount(root, { item, finish, signal }) {
    const selected = item.voucherIds.map(id => vouchers.find(voucher => voucher.id === id));
    if (item.voucherLayout === "pair") {
      root.innerHTML = `<div class="voucher-pair">
        ${selected.map((voucher, index) => `<div class="voucher-stage" data-state="sealed">
          <div class="voucher-envelope">
            <div class="voucher-lining"></div>
            <div class="voucher-slips" aria-hidden="true"><span class="voucher-slip"><span>VALE ${e(voucher.id)}</span><i></i></span></div>
            <div class="voucher-flap"></div><div class="voucher-pocket"></div>
            <button type="button" class="voucher-seal" aria-label="Abrir el sobre ${index + 1}"></button>
          </div><span class="voucher-hangtag">Sobre ${index + 1}</span>
        </div>`).join("")}
      </div><p class="voucher-pair-progress" role="status">Dos sobres por abrir</p>`;
      const stages = [...root.querySelectorAll(".voucher-stage")];
      const progress = root.querySelector(".voucher-pair-progress");
      let opened = 0;
      for (const stage of stages) {
        const seal = stage.querySelector(".voucher-seal");
        seal.addEventListener("click", () => {
          if (stage.dataset.state !== "sealed") return;
          stage.dataset.state = "opening";
          seal.disabled = true;
          afterMotion(850, () => {
            stage.dataset.state = "opened";
            opened++;
            progress.textContent = opened === stages.length ? "Los dos vales están listos" : "Queda un sobre por abrir";
            if (opened === stages.length) afterMotion(460, finish, signal);
          }, signal);
        }, { signal });
      }
      return;
    }
    root.innerHTML = `<div class="voucher-stage" data-state="sealed">
      <div class="voucher-envelope">
        <div class="voucher-lining"></div>
        <div class="voucher-slips" aria-hidden="true">
          ${selected.map((voucher) =>
            `<span class="voucher-slip"><span>VALE ${e(voucher.id)}</span><i></i></span>`
          ).join("")}
        </div>
        <div class="voucher-flap"></div>
        <div class="voucher-pocket"></div>
        <button type="button" class="voucher-seal" aria-label="Abrir el sello"></button>
      </div>
      <span class="voucher-hangtag">Dos cosas para ti</span>
    </div>`;
    const stage = root.querySelector(".voucher-stage");
    stage.querySelector(".voucher-seal").addEventListener("click", () => {
      if (stage.dataset.state !== "sealed") return;
      stage.dataset.state = "opening";
      stage.querySelector(".voucher-seal").disabled = true;
      afterMotion(850, () => {
        stage.dataset.state = "opened";
        afterMotion(460, finish, signal);
      }, signal);
    }, { signal });
  },
};
