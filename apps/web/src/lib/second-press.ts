// apps/web/src/lib/second-press.ts - The second half of a double press lands on whatever is under the pointer by then.
// When the first press closed, moved, or covered what was pressed, that is something else, so the second is dropped.
// Pressing twice never does something the person didn't see. Keyboard and screen reader presses are never touched


let last: { on: Element; at: number; x: number; y: number } | undefined;

export function secondPress(e: MouseEvent) {
  // The keyboard, a label passing its press on, and the walkthrough click with no count and no place
  if (!e.detail) return;
  const target = e.target as Element;
  // A label passes its press on to its field, which in some browsers carries the count along: still one press
  if (target !== last?.on && target === last?.on.closest("label")?.control) return;
  const on = target.closest("button, a") ?? target;
  // A mouse counts its double press; Safari's taps don't, so a quick one in the same spot counts too
  const first = last, again = first && (e.detail > 1 || (e.timeStamp - first.at < 400 && Math.hypot(e.clientX - first.x, e.clientY - first.y) < 24));
  if (again && (on === first.on
    // A button that turns into its own opposite, such as Keep and Stop keeping: pressed twice, it keeps
    ? on.matches("[data-once]")
    // The tour draws its Next and Back afresh at each step
    : !(on.matches(".driver-popover-footer button") && on.className === first.on.className)
      // What was pressed first is no longer the thing at that place: closed, removed, moved away, or covered. A neighbor
      // tapped on a still screen leaves it there
      && !first.on.contains(document.elementFromPoint(first.x, first.y)))) {
    e.preventDefault();
    e.stopPropagation();
  }
  last = { on, at: e.timeStamp, x: e.clientX, y: e.clientY };
}
