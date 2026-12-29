// packages/portal/src/ink-center.ts - Icons sit on their control's middle by what they draw, not by their 24-unit box.
// Lucide glyphs fill their viewBox unevenly (a mail-plus is heavier at the top, a play triangle at the left), so a
// geometrically centered icon looks off by half a pixel or more in a round button. Each icon in an icon-only control is
// shifted once by the difference between its viewBox center and its drawn bounds' center (getBBox, scaled to the icon's
// size). The search pill's glass is pulled to its left edge instead, so its ink starts as far in as the shortcut box ends.
// Runs on what's in the page and on what's added later.

// The icons inside icon-only controls and icon columns
const ICONS = ":is(.act, .icon-btn, .icon-act, .bell-btn, .side .ico) > svg.lucide, .tabbar svg.lucide, :is(.act, .icon-btn, .icon-act) > svg.help-mark";
const LEADING = ".search-btn > svg.lucide";
const done = new WeakSet<SVGSVGElement>();
// Under a quarter pixel is noise; the shift never moves an icon more than 2px
const clamp = (v: number) => (Math.abs(v) < 0.25 ? 0 : Math.max(-2, Math.min(2, v)));

// How far one icon's drawn shape is from where it belongs; nothing for one that isn't drawn yet
function measure(svg: SVGSVGElement): [SVGSVGElement, number, number] | undefined {
  const vb = svg.viewBox.baseVal;
  const size = svg.getBoundingClientRect();
  if (!vb || !vb.width || !size.width) return;
  let box: DOMRect;
  try { box = svg.getBBox(); } catch { return; }
  if (!box.width || !box.height) return;
  const k = size.width / vb.width;
  let dx = (vb.x + vb.width / 2 - (box.x + box.width / 2)) * k;
  const button = svg.matches(LEADING) ? svg.parentElement! : undefined;
  const end = button?.querySelector<HTMLElement>(".kbd");
  if (button && end?.offsetParent) {
    const b = button.getBoundingClientRect(), e = end.getBoundingClientRect(), border = parseFloat(getComputedStyle(button).borderLeftWidth) || 0;
    dx = (b.right - border - e.right) - (size.left + (box.x - vb.x) * k - (b.left + border));
  }
  return [svg, clamp(dx), clamp((vb.y + vb.height / 2 - (box.y + box.height / 2)) * k)];
}

// Center every matching icon, at most once a frame. All are measured before any is moved, so the page is laid
// out once rather than once for each icon
let queued = false;
function run() {
  queued = false;
  const found = [...document.querySelectorAll<SVGSVGElement>(`${ICONS}, ${LEADING}`)].filter((svg) => !done.has(svg)).map(measure);
  for (const one of found) {
    if (!one) continue;
    const [svg, x, y] = one;
    if (x || y) svg.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    done.add(svg);
  }
}

/** Start centering icons in icon-only controls, now and as the page changes */
export function startInkCenter(): void {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  later();
}
