import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "./styles.css";
import { calendar, config, vouchers, REQUIRE_ANNIVERSARY_DATE_IN_DEV } from "./data/calendar.js";
import { labels } from "./data/labels.js";
import { dateInZone, dayDate, isUnlocked, readableDate } from "./lib/dates.js";
import { countdownParts, midnightInZone } from "./lib/prelaunch.js";
import { readState, sanitizeState, writeState } from "./lib/storage.js";
import { escapeHtml as e } from "./lib/html.js";
import { icon } from "./components/art.js";
import { doorMarkup } from "./components/calendar.js";
import {
  contentMarkup,
  couponMarkup,
} from "./components/content.js";
import { createModal } from "./components/modal.js";
import { startInteraction } from "./interactions/index.js";
import { attachVoucherTurn } from "./components/voucher-ticket.js";
import { dayOneReading, openDayOne } from "./interactions/day-one.js";
import { createPrelaunch } from "./components/prelaunch.js";

import { resolveDoor, finalAccess } from "./lib/calendar-state.js";
import { finalInvitation, anniversaryContent } from "./components/anniversary.js";
import { celebrate, observeDoors, shakeDoor } from "./components/motion.js";
import "./stationery.css";
import "./objects.css";
import "./welcome.css";

const requireFinalDate = import.meta.env.PROD || REQUIRE_ANNIVERSARY_DATE_IN_DEV;
const resolvedDoors = (date) => calendar.map((item) => resolveDoor(item, date, state.opened, config));
const accessFor = (doors, date) => finalAccess(doors, date, config.anniversary.date, requireFinalDate);
let showInvitationOnClose = false;
const storageKey = `${config.storageKey}${import.meta.env.DEV ? "-development" : ""}`;
let storage;
try {
  storage = window.localStorage;
} catch {
  /* Private mode can deny access. */
}
const loaded = readState(storageKey, storage);
let state = loaded.state;
let previewDate = "";
const currentDate = () =>
  previewDate || dateInZone(new Date(), config.timeZone);
let today = currentDate();
let activeDay = null;
let toastTimer;
const modal = createModal();
const app = document.querySelector("#app");
const prelaunch = createPrelaunch();
const launchAt = midnightInZone(dayDate(1, config), config.timeZone);
let prelaunchVisible = false;
app.before(prelaunch.element);
app.innerHTML = `

  <main>
    <section id="welcome" class="welcome ${state.welcomed && location.hash !== "#welcome" ? "is-hidden" : ""}" aria-labelledby="welcome-title">
      <div class="hero-copy">
        <p class="eyebrow"><span></span>${e(config.welcome.eyebrow)}</p>
        <h1 id="welcome-title">${e(config.welcome.title)} <br><em>${e(config.welcome.titleAccent)}</em></h1>
        <p class="welcome-intro">${e(config.welcome.intro)}</p>
        <button class="primary-button discover-button" data-discover>${e(config.welcome.cta)}<span aria-hidden="true">→</span></button>
        <div class="hero-signature">${icon("heart")}<span>${e(config.welcome.signature)}${config.recipientName ? `, ${e(config.recipientName)}` : ""}</span></div>
      </div>
    </section>
    <section class="calendar-section" aria-label="Calendario de Adviento">
      <div class="calendar-heading">
        <div><p class="eyebrow">DICIEMBRE · ${config.year}</p><h2>Calendario de Adviento</h2></div>
        <div class="progress-plate">
          <div class="progress-folio"><div class="folio-count" aria-hidden="true"><span id="progress-count">00</span><i>/</i>24</div><small>DESCUBIERTAS</small></div>
          <div id="progress" class="folio-meter" role="progressbar" aria-label="Sorpresas descubiertas" aria-valuemin="0" aria-valuemax="24">${calendar.map(() => "<i></i>").join("")}</div>
        </div>
        <span id="progress-text" class="sr-only" role="status"></span>
      </div>
      <div id="calendar" class="calendar-grid" role="group" aria-label="Las 24 casillas" tabindex="-1"></div>
      <div class="calendar-legend"><span><i class="legend-dot available-dot"></i>Por descubrir</span><span><i class="legend-dot opened-dot"></i>Ya es un recuerdo</span><span>${icon("lock")}Cada día, a medianoche</span></div>
      <div id="anniversary-slot"></div>
      <p class="calendar-footnote">Las sorpresas se despiertan con la hora de Madrid.<br>Las que ya has abierto siempre te estarán esperando aquí.</p>
    </section>
  </main>
  <footer class="site-footer"><p>${e(labels.footer)}</p><button class="text-button" data-welcome>Volver a la portada ↑</button></footer>
  <div class="toast" role="status" hidden></div><p class="storage-warning" role="status" hidden>${e(labels.storageWarning)}</p>`;

const coverPhoto = app.querySelector(".keepsake-photo");
if (coverPhoto) {
  const showIllustration = () => { coverPhoto.hidden = true; };
  coverPhoto.addEventListener("error", showIllustration, { once: true });
  if (coverPhoto.complete && !coverPhoto.naturalWidth) showIllustration();
}

function notify(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}
function persist() {
  if (!writeState(storageKey, state, storage))
    document.querySelector(".storage-warning").hidden = false;
}
function renderCalendar() {
  const focusedDay = document.activeElement?.dataset?.day;
  const doors = resolvedDoors(today);
  const count = doors.filter((door) => door.opened).length;
  const grid = document.querySelector(".calendar-grid");
  grid.innerHTML = doors.map(doorMarkup).join("");
  observeDoors(grid);
  document.querySelector("#progress-text").textContent = `${count} de ${doors.length} ${labels.progress}`;
  const progress = document.querySelector("#progress");
  progress.setAttribute("aria-valuenow", count);
  document.querySelector("#progress-count").textContent = String(count).padStart(2, "0");
  Array.from(progress.children).forEach((mark, i) => mark.classList.toggle("filled", i < count));
  document.querySelector("#anniversary-slot").innerHTML = finalInvitation(accessFor(doors, today));
  if (focusedDay)
    document
      .querySelector(`[data-day="${focusedDay}"]`)
      ?.focus({ preventScroll: true });
}
function refreshPrelaunch() {
  const now = previewDate
    ? midnightInZone(previewDate, config.timeZone) + 12 * 60 * 60 * 1000
    : Date.now();
  const remaining = countdownParts(launchAt, now);
  const waiting = now < launchAt;
  if (waiting) prelaunch.update(remaining);
  if (waiting === prelaunchVisible) return;
  prelaunchVisible = waiting;
  prelaunch.element.hidden = !waiting;
  app.hidden = waiting;
  app.inert = waiting;
  document.body.classList.toggle("is-prelaunch", waiting);
  if (waiting) {
    if (modal.element.open) modal.close();
    window.scrollTo(0, 0);
  } else if (!state.welcomed) {
    window.scrollTo(0, 0);
  }
}
function refreshDate() {
  refreshPrelaunch();
  const nextDate = currentDate();
  if (nextDate === today) return;
  today = nextDate;
  // Revalidate on clock changes, including returning from a suspended mobile tab.
  if (modal.element.open) modal.close();
  renderCalendar();
}
function openDay(day, trigger) {
  if (prelaunchVisible) return;
  refreshDate();
  if (!isUnlocked(day, today, config)) {
    shakeDoor(trigger);
    notify(
      `Un poquito de paciencia. Esta sorpresa se abre el ${readableDate(dayDate(day, config))}.`,
    );
    return;
  }
  const item = calendar.find((entry) => entry.day === day);
  if (!item) return;
  if (day === 1 && !state.opened.includes(day)) {
    activeDay = null;
    openDayOne(item, modal, trigger, () => {
      if (!isUnlocked(day, currentDate(), config)) {
        modal.close();
        refreshDate();
        return;
      }
      revealDay(item, trigger);
    });
    return;
  }
  if ([6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 19, 20, 21, 23, 24].includes(day)) {
    activeDay = null;
    startInteraction(item, modal, trigger, () => {
      if (!isUnlocked(day, currentDate(), config)) {
        modal.close();
        refreshDate();
        return;
      }
      revealDay(item, trigger, { keepScene: true });
    }, { initiallyRevealed: state.opened.includes(day) });
    return;
  }
  if (!state.opened.includes(day) && startInteraction(item, modal, trigger, () => {
    if (!isUnlocked(day, currentDate(), config)) {
      modal.close();
      refreshDate();
      return;
    }
    revealDay(item, trigger);
  })) {
    activeDay = null;
    return;
  }
  revealDay(item, trigger);
}

function revealDay(item, trigger, { keepScene = false } = {}) {
  const day = item.day;
  activeDay = day;
  const firstOpening = !state.opened.includes(day);
  if (firstOpening) {
    state.opened.push(day);
    persist();
  }
  renderCalendar();
  const completed = firstOpening && state.opened.length === calendar.length;
  const completionNote = completed ? `<p class="completion-note">${e(item.completionTeaser || config.anniversary.teaser)}</p>` : "";
  const newTrigger = document.querySelector(`[data-day="${day}"]`) || trigger;
  if (keepScene) {
    if (completed) modal.element.querySelector(".dialog-content")?.insertAdjacentHTML("beforeend", completionNote);
    showInvitationOnClose ||= completed;
    if (firstOpening) newTrigger.classList.add("just-opened");
    return;
  }
  const firstLetter = day === 1;
  modal.open({
    eyebrow: `DICIEMBRE · DÍA ${String(day).padStart(2, "0")}`,
    title: item.title,
    message: firstLetter ? "" : [item.rewardText, item.physicalGiftHint].filter(Boolean).join(" "),
    content: (firstLetter ? dayOneReading(item) : contentMarkup(item, state)) + completionNote,
    theme: firstLetter ? "first-dialog first-reading" : [3, 18].includes(item.day) ? "bubble-reward" : item.day === 4 ? "heart-reward" : item.interactionType === "voucher-envelope" ? "voucher-reward" : item.type === "future" ? "future-dialog" : `reward-scene reward-${item.type}`,
    trigger: newTrigger,
  });
  if (item.interactionType === "voucher-envelope") attachVoucherTurn(modal.element.querySelector(".voucher-gallery"));
  showInvitationOnClose = completed;
  if (firstOpening) {
    newTrigger.classList.add("just-opened");
    if (!firstLetter) celebrate(modal.element, completed);
  }
}
// After the last new door, return focus to the invitation wherever that door was.
modal.element.addEventListener("close", () => {
  if (!showInvitationOnClose) return;
  showInvitationOnClose = false;
  document.querySelector("[data-anniversary]")?.focus();
});

function showWelcome() {
  if (prelaunchVisible) return;
  const welcome = document.querySelector("#welcome");
  welcome.classList.remove("is-hidden");
  welcome.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
app.addEventListener("click", (event) => {
  if (prelaunchVisible) return;
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.hasAttribute("data-discover")) {
    state.welcomed = true;
    persist();
    const grid = document.querySelector("#calendar");
    grid.focus({ preventScroll: true });
    grid.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  if (target.hasAttribute("data-welcome")) {
    event.preventDefault();
    showWelcome();
  }
  if (target.dataset.day) openDay(Number(target.dataset.day), target);
  if (target.hasAttribute("data-anniversary")) {
    refreshDate();
    if (accessFor(resolvedDoors(today), today) !== "ready") {
      notify(
        `Este secreto te espera el ${readableDate(config.anniversary.date)}.`,
      );
      return;
    }
    activeDay = null;
    const anniversary = config.anniversary;
    modal.open({
      eyebrow: `${anniversary.location.toUpperCase()} · ${readableDate(anniversary.date, { year: "numeric" }).toUpperCase()}`,
      title: anniversary.title,
      message: anniversary.message,
      content: anniversaryContent(anniversary),
      theme: "anniversary-dialog",
      trigger: target,
    });
  }
});

modal.element.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || activeDay === null) return;
  const item = calendar.find((entry) => entry.day === activeDay);
  if (!isUnlocked(activeDay, currentDate(), config)) {
    modal.close();
    refreshDate();
    return;
  }
  if (button.hasAttribute("data-reveal-future")) {
    button.hidden = true;
    const letter = document.querySelector("#future-letter");
    letter.hidden = false;
    letter.setAttribute("tabindex", "-1");
    letter.focus({ preventScroll: true });
    letter.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "nearest",
    });
  }
  const id =
    button.dataset.redeem ||
    button.dataset.confirmRedeem ||
    button.dataset.cancelRedeem;
  if (!id || !item.voucherIds?.includes(id)) return;
  const coupon = button.closest(".coupon");
  if (button.dataset.redeem && !state.redeemed.includes(id)) {
    coupon.querySelector(".coupon-action").innerHTML =
      `<div class="redeem-confirm"><p>${e(labels.redeemConfirm)}</p><button class="text-button" data-confirm-redeem="${id}">${e(labels.confirm)}</button><button class="text-button" data-cancel-redeem="${id}">${e(labels.cancel)}</button></div>`;
    coupon.querySelector("[data-cancel-redeem]").focus();
    return;
  }
  if (button.dataset.confirmRedeem) state.redeemed.push(id);
  else if (button.dataset.redeem)
    state.redeemed = state.redeemed.filter((value) => value !== id);
  persist();
  coupon.outerHTML = couponMarkup(
    vouchers.find((voucher) => voucher.id === id),
    state.redeemed.includes(id),
  );
  modal.element.querySelector(`[data-redeem="${id}"]`)?.focus();
  document.querySelector("#announcements").textContent =
    state.redeemed.includes(id) ? labels.redeemed : "Vale disponible de nuevo.";
});

// A missing image falls back to the same intentional placeholder, without a broken icon.
modal.element.addEventListener(
  "error",
  (event) => {
    if (event.target.tagName !== "IMG") return;
    const placeholder = document.createElement("div");
    placeholder.className = "photo-placeholder";
    placeholder.innerHTML = `${icon("heart")}<span>${e(labels.photoPlaceholder)}</span>`;
    event.target.replaceWith(placeholder);
  },
  true,
);

if (loaded.failed) document.querySelector(".storage-warning").hidden = false;
renderCalendar();
refreshPrelaunch();
setInterval(refreshDate, 1000);
document.addEventListener("visibilitychange", refreshDate);
window.addEventListener("focus", refreshDate);
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  state = readState(storageKey, storage).state;
  if (modal.element.open) modal.close();
  renderCalendar();
});
if (import.meta.env.DEV) {
  import("./dev/preview.js").then(({ mountPreview }) =>
    mountPreview({
      config,
      onChange(date) {
        if (modal.element.open) modal.close();
        previewDate = date;
        today = currentDate();
        renderCalendar();
        refreshPrelaunch();
      },
      onReset() {
        if (modal.element.open) modal.close();
        state = sanitizeState(null);
        persist();
        renderCalendar();
        refreshPrelaunch();
        showWelcome();
        notify("Progreso de prueba reiniciado.");
      },
    }),
  );
}
