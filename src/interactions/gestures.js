// One active pointer per surface. Lost capture, touch cancellation and closing
// the dialog all end the gesture without treating it as a successful drop.
export function trackDrag(surface, { start, move, end, cancel }, signal) {
  let pointer = null;
  // These surfaces handle drags only. Suppress the compatibility tap generated
  // after a touch stroke, especially when the gesture replaces the surface.
  surface.addEventListener("touchend", (event) => event.preventDefault(),
    { signal, passive: false });
  function stop() {
    if (pointer === null) return;
    const id = pointer;
    pointer = null;
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
  }
  surface.addEventListener("pointerdown", (event) => {
    if (pointer !== null || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    surface.setPointerCapture(pointer);
    start(event);
  }, { signal });
  surface.addEventListener("pointermove", (event) => {
    if (event.pointerId === pointer) move(event);
  }, { signal });
  surface.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointer) return;
    stop();
    end(event);
  }, { signal });
  function interrupted(event) {
    if (event.pointerId !== pointer) return;
    stop();
    cancel?.();
  }
  surface.addEventListener("pointercancel", interrupted, { signal });
  surface.addEventListener("lostpointercapture", interrupted, { signal });
  signal.addEventListener("abort", stop, { once: true });
}

export function afterMotion(ms, callback, signal) {
  const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
  const timer = setTimeout(() => { if (!signal.aborted) callback(); }, delay);
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
}
