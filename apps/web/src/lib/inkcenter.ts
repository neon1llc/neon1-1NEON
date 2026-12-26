// apps/web/src/lib/inkcenter.ts - Icons sit on their button's middle by what they draw, not by their 24-unit box.
// Lucide glyphs fill their viewBox unevenly (a mail-plus is heavier at the top, a play triangle at the left), so a
// geometrically centered icon looks off by half a pixel or more in a round button. Each icon in an icon-only
// control is shifted once by the difference between its viewBox center and its drawn bounds' center (getBBox,
// in viewBox units, scaled to the icon's size). Runs on what's in the page and on what's added later.

// The icons inside icon-only controls; each is shifted once
const ICONS = ":is(.act, .icon-btn, .icon-act, .bell-btn) > svg.lucide, :is(.act, .icon-btn, .icon-act) > svg.help-mark";
const done = new WeakSet<SVGSVGElement>();

// How far one icon's drawn shape is from its box's center; nothing for one that isn't drawn yet
function measure(svg: SVGSVGElement): [SVGSVGElement, number, number] | undefined {
  const vb = svg.viewBox.baseVal;
  const size = svg.getBoundingClientRect();
  if (!vb || !vb.width || !size.width) return;
  let box: DOMRect;
  try { box = svg.getBBox(); } catch { return; }
  if (!box.width || !box.height) return;
  const k = size.width / vb.width;
  // Under a quarter pixel is noise; the shift never moves an icon more than 2px
  const clamp = (v: number) => (Math.abs(v) < 0.25 ? 0 : Math.max(-2, Math.min(2, v)));
  return [svg, clamp((vb.x + vb.width / 2 - (box.x + box.width / 2)) * k), clamp((vb.y + vb.height / 2 - (box.y + box.height / 2)) * k)];
}

// Center every matching icon, at most once a frame. All are measured before any is moved, so the page is laid
// out once rather than once for each icon
let queued = false;
function run() {
  queued = false;
  const found = [...document.querySelectorAll<SVGSVGElement>(ICONS)].filter((svg) => !done.has(svg)).map(measure);
  for (const one of found) {
    if (!one) continue;
    const [svg, x, y] = one;
    if (x || y) svg.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    done.add(svg);
  }
}

/** Start centering icons in icon-only controls, now and as the page changes */
export function startInkCenter() {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  later();
}
