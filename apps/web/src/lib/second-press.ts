// apps/web/src/lib/second-press.ts - When a press closes a dialog or a form, the second half of a double press lands on
// whatever moved under the pointer. It is dropped, so pressing twice never opens or does something the person didn't see


let last: { on: Element; at: number; x: number; y: number } | undefined;

export function secondPress(e: MouseEvent) {
  const on = e.target as Element;
  // The keyboard and the walkthrough click with no count. A mouse counts its double press; Safari's taps don't, so a quick
  // one in the same spot counts too
  const again = last && e.detail && (e.detail > 1 || (e.timeStamp - last.at < 400 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 24));
  // What was pressed before is gone from the screen: closed, hidden, or removed
  if (again && !last!.on.getClientRects().length) {
    e.preventDefault();
    e.stopPropagation();
  }
  last = { on: on.closest("button, a") ?? on, at: e.timeStamp, x: e.clientX, y: e.clientY };
}
