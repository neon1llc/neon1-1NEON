// apps/web/src/lib/page-index-a11y.ts - The shared phone page index is visual progress only, with
// pointer input disabled.


// Only in a browser: tests and other non-DOM imports of ui.tsx load this module too
import { scaleQuery } from "@neon1llc/tokens/tools/desktop-scale.mjs";
if (typeof matchMedia === "function" && typeof document !== "undefined") {
  const compact = matchMedia(scaleQuery("(max-width: 1199px), (pointer: coarse)"));
  const sync = () => {
    document.querySelectorAll<HTMLElement>(".pi-rail").forEach((rail) => {
      rail.toggleAttribute("inert", compact.matches);
      if (compact.matches) rail.setAttribute("aria-hidden", "true");
      else rail.removeAttribute("aria-hidden");
    });
  };
  new MutationObserver(sync).observe(document.body, { childList: true });
  compact.addEventListener("change", sync);
}
