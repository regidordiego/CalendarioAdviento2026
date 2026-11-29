const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Keep content visible by default. Only animate a door the first time it enters view.
const seen = new Set();
const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    seen.add(target.dataset.day);
    target.classList.add("in-view");
    observer.unobserve(target);
  }
}, { threshold: 0.12 }) : null;

export function observeDoors(grid) {
  observer?.disconnect();
  if (!observer || reduced.matches) return;
  for (const door of grid.children) {
    if (!seen.has(door.dataset.day)) observer.observe(door);
  }
}

export function shakeDoor(door) {
  if (reduced.matches) return;
  door.animate(
    [0, -3, 2, -1, 0].map((x) => ({ translate: `${x}px 0` })),
    { duration: 260, easing: "ease-in-out" }
  );
}

export function celebrate(dialog, complete) {
  if (reduced.matches) return;
  const shower = document.createElement("div");
  shower.className = "paper-shower";
  shower.setAttribute("aria-hidden", "true");
  const count = complete ? 18 : 9;
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("span");

    particle.style.left = `${5 + 90 * i / (count - 1)}%`;
    particle.style.setProperty("--delay", `${(i * 71) % 270}ms`);
    particle.style.setProperty("--drift", `${i % 2 ? 14 : -14}px`);
    shower.append(particle);
  }
  dialog.prepend(shower);
  setTimeout(() => shower.remove(), 1600);
}
