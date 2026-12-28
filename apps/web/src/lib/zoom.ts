// apps/web/src/lib/zoom.ts - Zoom for the boards, beside their free pan. Two fingers on a phone, a trackpad pinch or
// Ctrl (Cmd) with the wheel on a computer, and the percent menu (components/BoardZoom.tsx). What is under the fingers
// stays under them, as in Miro and FigJam; the menu's steps and Fit are Google Docs'. A board scrolls itself sideways
// and, on a phone, up and down too; on a wide screen the page does the up and down.


// Zoom bounds, as a scale
export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 2;
/** The menu's percents; the buttons go from one to the next */
export const ZOOM_STEPS = [50, 75, 100, 125, 150, 200] as const;
// Letting go this near to 100% lands on it
const NEAR = 0.05;
// How long a step or Fit takes, in ms
const GLIDE = 180;
// Wheel turns this near in time are one pinch, in ms
const PINCH_GAP = 250;

// Keep a zoom in bounds; with reduced motion, a zoom jumps instead of easing
const clamp = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
const page = () => (document.documentElement.classList.contains("body-scrolls") ? document.body : (document.scrollingElement ?? document.documentElement));

/** The next percent up or down from where the zoom is */
export function nextStep(z: number, way: 1 | -1): number {
  const now = Math.round(z * 100);
  const on = way > 0 ? ZOOM_STEPS.find((s) => s > now) : [...ZOOM_STEPS].reverse().find((s) => s < now);
  return (on ?? (way > 0 ? ZOOM_STEPS[ZOOM_STEPS.length - 1]! : ZOOM_STEPS[0])) / 100;
}

// A place on the board at 100%, and where on the screen it is held
interface Hold { el: HTMLElement; left: number; top: number; x: number; y: number }

/** One zoom, shared by every board that joins it and the menu that sets it. It lasts while the portal stays open */
export function makeZoom() {
  let z = 1;
  let gliding = 0;
  const boards = new Set<HTMLElement>();
  const heard = new Set<() => void>();

  // What is under a point of the screen, in the board's own pixels at 100%
  const under = (el: HTMLElement, x: number, y: number): Hold => {
    const r = el.getBoundingClientRect();
    return { el, left: (el.scrollLeft + x - r.left) / z, top: (el.scrollTop + y - r.top) / z, x, y };
  };
  // The middle of the part of a board that is on screen
  const middle = (el: HTMLElement): Hold => {
    const r = el.getBoundingClientRect();
    return under(el, (r.left + r.right) / 2, (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2);
  };
  // The board nearest the middle of the screen, where several share the zoom
  const main = () => [...boards].sort((a, b) => Math.abs(middle(a).y - innerHeight / 2) - Math.abs(middle(b).y - innerHeight / 2))[0];
  const pans = (el: HTMLElement) => el.toggleAttribute("data-pans", el.scrollWidth > el.clientWidth + 1);

  const set = (to: number, hold?: Hold) => {
    const next = clamp(to);
    const others = [...boards].filter((el) => el !== hold?.el).map((el) => [el, el.scrollLeft / z] as const);
    z = next;
    for (const el of boards) el.style.setProperty("--zoom", String(next));
    if (hold) {
      const { el, left, top, x, y } = hold;
      const r = el.getBoundingClientRect();
      el.scrollLeft = left * next - (x - r.left);
      const down = top * next - (y - r.top);
      // A board with a height of its own scrolls inside it; otherwise the page moves
      if (getComputedStyle(el).maxHeight === "none") page().scrollTop += down; else el.scrollTop = down;
    }
    for (const [el, left] of others) el.scrollLeft = left * next;
    for (const el of boards) pans(el);
    for (const fn of heard) fn();
  };

  const glide = (to: number, hold?: Hold) => {
    cancelAnimationFrame(gliding);
    const from = z, end = clamp(to), t0 = performance.now();
    if (still() || from === end) { set(end, hold); return; }
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / GLIDE));
      set(k === 1 ? end : from * (end / from) ** (1 - (1 - k) ** 3), hold);
      if (k < 1) gliding = requestAnimationFrame(step);
    };
    gliding = requestAnimationFrame(step);
  };

  // Every column across at once, as Google Docs' Fit does for a page; the cards run on down. It never goes past 100%
  const fit = () => {
    const el = main();
    if (!el) return;
    const was = el.style.getPropertyValue("--zoom");
    el.style.setProperty("--zoom", "1");
    const wide = Math.max(...[...boards].map((b) => b.scrollWidth / (b === el ? 1 : z)));
    el.style.setProperty("--zoom", was || "1");
    const r = el.getBoundingClientRect(), bar = document.querySelector(".top")?.getBoundingClientRect().bottom ?? 0;
    glide(Math.floor(Math.min(1, el.clientWidth / wide) * 100) / 100, { el, left: 0, top: 0, x: r.left, y: getComputedStyle(el).maxHeight === "none" ? Math.max(r.top, bar + 16) : r.top });
  };

  /** Joins a board: it takes the zoom now and follows it, and its own gestures set it. Returns how to leave */
  const join = (el: HTMLElement) => {
    const size = () => { el.style.setProperty("--board-w", `${el.clientWidth}px`); pans(el); };
    el.style.setProperty("--zoom", String(z));
    size();
    const watch = new ResizeObserver(size);
    watch.observe(el);
    boards.add(el);

    const settle = () => { if (z !== 1 && Math.abs(z - 1) < NEAR) glide(1, middle(el)); };

    // Two fingers: how far apart they are sets the zoom, and the board follows their middle
    let grip: { far: number; z: number; hold: Hold } | undefined;
    const touch = (e: TouchEvent) => {
      const [a, b] = e.touches;
      if (!a || !b) return;
      if (e.cancelable) e.preventDefault();
      const x = (a.clientX + b.clientX) / 2, y = (a.clientY + b.clientY) / 2, far = Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
      if (!grip) { cancelAnimationFrame(gliding); grip = { far, z, hold: under(el, x, y) }; return; }
      set(grip.z * (far / grip.far), { ...grip.hold, x, y });
    };
    const lift = (e: TouchEvent) => { if (grip && e.touches.length < 2) { grip = undefined; settle(); } };

    // A trackpad pinch reaches the page as the wheel with Ctrl held; one notch of a mouse's wheel is held to a small step.
    // One pinch is many small turns, so it keeps the place it began on: reading it again each time adds up the scroll's rounding
    let turn: { at: number; hold: Hold } | undefined;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      cancelAnimationFrame(gliding);
      const same = turn && e.timeStamp - turn.at < PINCH_GAP && Math.hypot(e.clientX - turn.hold.x, e.clientY - turn.hold.y) < 2;
      turn = { at: e.timeStamp, hold: same ? turn!.hold : under(el, e.clientX, e.clientY) };
      set(z * Math.exp(-Math.max(-12, Math.min(12, e.deltaY)) * 0.01), turn.hold);
    };
    // Safari sends its own pinch events; on an iPhone they only need stopping, so the page itself doesn't zoom
    let from = 1, held: Hold | undefined;
    const pinch = (e: Event) => {
      e.preventDefault();
      if (navigator.maxTouchPoints > 0) return;
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      if (e.type === "gesturestart") { from = z; held = under(el, g.clientX, g.clientY); return; }
      if (e.type === "gesturechange") set(from * g.scale, { ...(held ??= under(el, g.clientX, g.clientY)), x: g.clientX, y: g.clientY }); else settle();
    };

    // A mouse drags the board by its empty space, as on Trello
    let stopDrag = () => {};
    const drag = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !el.hasAttribute("data-pans") || (e.target as Element).closest("a, button, input, select, textarea, label, [data-card], [data-id], .row-menu")) return;
      // Or the browser starts a text selection or a drag of its own, which cancels this one
      e.preventDefault();
      let x = e.clientX, y = e.clientY;
      el.classList.add("panning");
      const move = (m: PointerEvent) => {
        el.scrollLeft -= m.clientX - x;
        (getComputedStyle(el).maxHeight === "none" ? page() : el).scrollTop -= m.clientY - y;
        x = m.clientX; y = m.clientY;
      };
      const up = () => {
        el.classList.remove("panning");
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.removeEventListener("lostpointercapture", up);
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        stopDrag = () => {};
      };
      stopDrag = up;
      el.setPointerCapture(e.pointerId);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("lostpointercapture", up);
    };

    const own = { passive: false } as const;
    el.addEventListener("touchstart", touch, own);
    el.addEventListener("touchmove", touch, own);
    el.addEventListener("touchend", lift);
    el.addEventListener("touchcancel", lift);
    el.addEventListener("wheel", wheel, own);
    for (const t of ["gesturestart", "gesturechange", "gestureend"]) el.addEventListener(t, pinch, own);
    el.addEventListener("pointerdown", drag);
    return () => {
      stopDrag();
      boards.delete(el);
      watch.disconnect();
      el.removeEventListener("touchstart", touch);
      el.removeEventListener("touchmove", touch);
      el.removeEventListener("touchend", lift);
      el.removeEventListener("touchcancel", lift);
      el.removeEventListener("wheel", wheel);
      for (const t of ["gesturestart", "gesturechange", "gestureend"]) el.removeEventListener(t, pinch);
      el.removeEventListener("pointerdown", drag);
    };
  };

  return {
    get: () => z,
    on: (fn: () => void) => { heard.add(fn); return () => { heard.delete(fn); }; },
    to: (next: number) => { const el = main(); glide(next, el && middle(el)); },
    step: (way: 1 | -1) => { const el = main(); glide(nextStep(z, way), el && middle(el)); },
    fit,
    join,
  };
}

// A board's zoom controller
export type Zoom = ReturnType<typeof makeZoom>;

/** The project boards (Projects and All clients), and a project's Work board */
export const projectZoom = makeZoom();
export const workZoom = makeZoom();
