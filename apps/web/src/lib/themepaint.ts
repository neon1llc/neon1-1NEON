// apps/web/src/lib/themepaint.ts - Paints the page's theme. The saved choice (lib/style.ts: family, mode, and the shared flag)
// is the one source of truth, and every trigger (a switch here, a switch on another page or tab, the signed-in profile arriving,
// a page restored by Back, the device's own setting) only asks for a repaint. A repaint reads the choice when it runs, never a
// value captured earlier, so a slow dawn or a late answer can't paint over a newer pick, and the page always ends on the
// newest saved choice however quickly the switches are pressed.


import { easeTheme } from "@neon1llc/ui/prefs";
import { lessMotion } from "./motion.ts";
import { isDarkLook, isSentinel, normalizeLook, onLookChange, paintExtras, prefs, readLook, resolveTheme, startFrom, watchPaper, watchPrefs } from "./style.ts";


// The device's dark and reduced-motion settings
const deviceDark = () => matchMedia("(prefers-color-scheme: dark)").matches;
// The device's setting or the person's own in 1NEON
const still = () => lessMotion();


/** Apply a theme to the page; with no attribute the styles show awake */
function applyTheme(theme: string) {
  // A named look is a family and a mode: the pair paints the palette, and Matrix's effects layer is a separate mark on the root
  const look = normalizeLook(theme);
  const dark = theme === "device" ? deviceDark() : isDarkLook(look);
  paintExtras({ sentinel: isSentinel(look), dark });
  document.documentElement.classList.toggle("n1-dark", dark);
}


/** Whether the page shows a dark mode right now: chosen outright, or "device" on a device set to dark. The html element carries
 * it as the class n1-dark, so Neo's window can follow the same look and repaint the moment it changes */
function isDark() {
  return document.documentElement.classList.contains("n1-dark");
}
function syncDark() {
  const shown = shownTheme();
  document.documentElement.classList.toggle("n1-dark", isDarkLook(shown) || (shown === "device" && deviceDark()));
}


// The signed-in person's saved theme: the fallback until they make a choice that is shared across the site. Null on public screens
let account: string | null = null;
export function setAccountTheme(theme: string | null) { account = theme; }
/** What the page should show now: the shared choice if there is one, else the account's theme, else the saved choice */
export const shownTheme = (): string => (account === null ? readLook() : resolveTheme(account));
startFrom(shownTheme);


// Screens that keep a copy of the look in React state hear about every paint
const listeners = new Set<() => void>();
export function onPainted(cb: () => void): () => void {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}


// The look last asked for, so what changes no color fades nothing
let painted = "";
// The pending end of a flicker
let flickerTimer = 0;
/** The neon parts flicker as the theme changes, the site's way (css: .flick-on / .flick-off on the page element); Sentinel never does */
function flicker(toDark: boolean) {
  if (still()) return;
  const root = document.documentElement;
  root.classList.remove("flick-on", "flick-off");
  void root.offsetWidth; // restart the animation if it was still running
  root.classList.add(toDark ? "flick-on" : "flick-off");
  clearTimeout(flickerTimer);
  flickerTimer = window.setTimeout(() => root.classList.remove("flick-on", "flick-off"), 2400);
}


/** Paint the page from the saved choice, one picture of the page fading into the next (easeTheme in @neon1llc/ui/prefs). Leaving dark
 * inside Matrix is the slow dawn, as the eyes take the light after the dark (css: html.dawn-vt); `instant` (arrival, restore) changes at
 * once. Safe to call at any time and any number of times */
export function paintTheme({ instant = false }: { instant?: boolean } = {}) {
  const target = shownTheme();
  const toDark = isDarkLook(target) || (target === "device" && deviceDark());
  const plain = isSentinel(target) || !document.documentElement.hasAttribute("data-effects");
  const wasDark = isDark();
  const leaving = !instant && !plain && wasDark && !toDark;
  if (!instant && !plain && !leaving && wasDark !== toDark) flicker(toDark);
  // Read again when the change runs: a fade paints a frame or more after it starts, and the choice may have moved on
  const paint = () => {
    applyTheme(shownTheme());
    listeners.forEach((cb) => cb());
  };
  // A size or a motion setting is announced the same way, and has no colors to fade
  const palette = `${target} ${prefs.palette()}`, same = palette === painted;
  painted = palette;
  if (instant || same) paint(); else easeTheme(paint, leaving ? "dawn" : "");
}


// Set once the watchers are in place
let watching = false;
/** Once at startup: every way the choice can change repaints the page from the saved choice */
export function watchTheme() {
  if (watching) return;
  watching = true;
  watchPrefs();
  // A pick on this page (announced by saveLook) and in another tab (storage)
  onLookChange(() => paintTheme());
  // At once, with no fade: the print dialog takes its picture of the page as soon as this returns
  watchPaper(() => applyTheme(shownTheme()));
  // A page restored from the back/forward cache, or a tab brought forward, may have missed events while it was asleep
  addEventListener("pageshow", (e) => { if ((e as PageTransitionEvent).persisted) paintTheme({ instant: true }); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") paintTheme({ instant: true }); });
  const device = matchMedia("(prefers-color-scheme: dark)");
  device.addEventListener?.("change", () => { if (account === "device") paintTheme({ instant: true }); else syncDark(); });
}
