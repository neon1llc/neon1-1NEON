// apps/web/src/lib/inkcenter.ts - Icons sit on their button's middle by what they draw, not by their 24-unit box.
// Lucide glyphs fill their viewBox unevenly (a mail-plus is heavier at the top, a play triangle at the left), so a
// geometrically centered icon looks off by half a pixel or more in a round button. Each icon in an icon-only
// control is shifted once by the difference between its viewBox center and its drawn bounds' center (getBBox,
// in viewBox units, scaled to the icon's size). Runs on what's in the page and on what's added later.

// The icons inside icon-only controls; each is shifted once
const ICONS = ":is(.act, .icon-btn, .icon-act, .bell-btn) > svg.lucide, :is(.act, .icon-btn, .icon-act) > svg.help-mark";
const done = new WeakSet<SVGSVGElement>();

// Shift one icon so its drawn shape sits on its box's center
function center(svg: SVGSVGElement) {
  if (done.has(svg)) return;
  const vb = svg.viewBox.baseVal;
  const size = svg.getBoundingClientRect();
  if (!vb || !vb.width || !size.width) return;
  let box: DOMRect;
  try { box = svg.getBBox(); } catch { return; }
  if (!box.width || !box.height) return;
  const k = size.width / vb.width;
  const dx = (vb.x + vb.width / 2 - (box.x + box.width / 2)) * k;
  const dy = (vb.y + vb.height / 2 - (box.y + box.height / 2)) * k;
  // Under a quarter pixel is noise; the shift never moves an icon more than 2px
  const clamp = (v: number) => (Math.abs(v) < 0.25 ? 0 : Math.max(-2, Math.min(2, v)));
  const x = clamp(dx), y = clamp(dy);
  if (x || y) svg.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
  done.add(svg);
}

// Center every matching icon, at most once a frame
let queued = false;
function run() {
  queued = false;
  for (const svg of document.querySelectorAll<SVGSVGElement>(ICONS)) center(svg);
}

/** Start centering icons in icon-only controls, now and as the page changes */
export function startInkCenter() {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  later();
}
