// apps/web/src/lib/style.ts - Matrix/sentinel preferences shared with neon1.tech, with an independent mode.
// The choice lives in one record shared across neon1's products (@neon1llc/ui/prefs: theme, mode, size, motion; this product's own
// copy when "use here only" is on). Until a record exists, the older keys below are read as they always were.

import { createPrefs, displayStore, EVENT, watch, type Resolved } from "@neon1llc/ui/prefs";


// The four looks: two styles, each light and dark
export type Look = "awake" | "plugged" | "providence" | "desert-of-the-real";
export type Style = "matrix" | "sentinel";
const KEY_STYLE = "neon1.style";
const KEY_MODE = "neon1.mode";
const KEY_SHARED = "neon1.theme.shared";
const memory = new Map<string, string>();
/** The shared preference record, for this product */
export const prefs = createPrefs({ product: "1neon" });

// Storage may be blocked; a choice still applies for this page's lifetime
const read = (key: string): string | null => { if (memory.has(key)) return memory.get(key)!; try { return displayStore().getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { displayStore().setItem(key, value); memory.delete(key); } catch { memory.set(key, value); } };

/** Old names remain readable while saved profiles and browser preferences migrate */
export function normalizeLook(theme: string): Look {
  if (theme === "matrix" || theme === "plugged") return "plugged";
  if (theme === "alert" || theme === "providence") return "providence";
  if (theme === "lamp" || theme === "desert-of-the-real") return "desert-of-the-real";
  return "awake";
}
export const isSentinel = (theme: string): boolean => ["providence", "desert-of-the-real"].includes(normalizeLook(theme));
export const isDarkLook = (theme: string): boolean => ["plugged", "desert-of-the-real"].includes(normalizeLook(theme));
const darkDevice = () => matchMedia("(prefers-color-scheme: dark)").matches;
export const lookFor = (style: Style, dark: boolean): Look => style === "sentinel" ? (dark ? "desert-of-the-real" : "providence") : dark ? "plugged" : "awake";

/** Null means this browser has no family override for an account's saved preference */
export function styleChoice(): Style | null {
  if (prefs.hasRecord()) return prefs.get().theme === "matrix" ? "matrix" : "sentinel";
  const value = read(KEY_STYLE);
  if (value === "sentinel" || value === "business") return "sentinel";
  if (value === "matrix" || value === "stylized") return "matrix";
  return null;
}
export function setStyleChoice(style: Style) {
  write(KEY_STYLE, style);
  if (prefs.hasRecord()) prefs.set({ theme: style === "matrix" ? "matrix" : keepPair(prefs.get().theme) });
}
/** A pair stays when the structure stays Sentinel; otherwise Sentinel itself */
const keepPair = (theme: string): Resolved["theme"] => (["harbor", "ember", "dusk", "ink"].includes(theme) ? theme : "sentinel") as Resolved["theme"];
// Whether the person has chosen a browser-wide theme that takes priority over the saved profile
export const sharedThemeChoice = () => prefs.hasRecord() || read(KEY_SHARED) === "1";
// The browser's mode, with older saved looks used until a shared choice exists
export const modeChoice = (): "light" | "dark" => {
  if (prefs.hasRecord()) return prefs.resolved().dark ? "dark" : "light";
  const value = read(KEY_MODE);
  if (value === "light" || value === "dark") return value;
  const old = read((styleChoice() ?? "sentinel") === "sentinel" ? "neon1.theme.business" : "neon1.theme");
  return old && isDarkLook(old) ? "dark" : "light";
};

/** Prefer the common mode; migrate the active family's old saved choice once */
export function readLook(): Look {
  const style = styleChoice() ?? "sentinel";
  if (prefs.hasRecord()) return lookFor(style, modeChoice() === "dark");
  let mode = read(KEY_MODE);
  if (mode !== "light" && mode !== "dark") {
    mode = modeChoice();
    write(KEY_MODE, mode);
  }
  return lookFor(style, mode === "dark");
}

// Storage events reach only other tabs, so a pick in this tab is announced with this event too: every switch on the page
// then redraws from the same saved choice instead of a copy it held from before (two menu switches used to disagree)
export const LOOK_EVENT = EVENT;
const LOOK_KEYS = [KEY_STYLE, KEY_MODE, KEY_SHARED, "neon1.prefs", "neon1.prefs.1neon"];

/** A named selection explicitly sets both axes, including when saved from the profile */
export function saveLook(look: Look) {
  // Saving announces the pick (prefs.apply emits LOOK_EVENT); a pair stays when only the mode changes
  prefs.set({ theme: isSentinel(look) ? keepPair(prefs.get().theme) : "matrix", mode: isDarkLook(look) ? "dark" : "light" });
}

let printing = false;
const onPaper = () => printing || (typeof matchMedia === "function" && matchMedia("print").matches);
/** Repaint as the page goes to paper and comes back (the events for a print dialog, the query for a saved PDF) */
export function watchPaper(repaint: () => void) {
  addEventListener("beforeprint", () => { printing = true; repaint(); });
  addEventListener("afterprint", () => { printing = false; repaint(); });
  matchMedia("print").addEventListener?.("change", repaint);
}

/** Paint what the record adds to a look: the pair's palette, its effects layer, the sizes, and less motion (no event, so a repaint can call it) */
export function paintExtras(shown?: { sentinel: boolean; dark: boolean }) {
  const root = document.documentElement;
  const r = prefs.hasRecord() ? prefs.resolved() : null;
  // Before any choice is saved, the look in use is painted with its own pair, so the first press of a switch changes only what was pressed
  const pair = r ? r.pair : shown ? (shown.sentinel ? "sentinel" : "matrix") : null;
  // Paper takes the pair's light side: the dark side's pale ink printed nearly white on white
  const dark = !onPaper() && (r ? r.dark : !!shown?.dark);
  const effects = r ? r.effects : pair === "matrix" ? "matrix" : null;
  if (pair) { root.setAttribute("data-pair", pair); root.setAttribute("data-pair-mode", dark ? "dark" : "light"); }
  else { root.removeAttribute("data-pair"); root.removeAttribute("data-pair-mode"); }
  if (r?.rule) root.setAttribute("data-rule", "blend"); else root.removeAttribute("data-rule");
  if (effects) root.setAttribute("data-effects", effects); else root.removeAttribute("data-effects");
  const scale = r ? r.scale : 100, content = r ? r.content : 100;
  if (scale === 100) root.style.removeProperty("--ctl-user"); else root.style.setProperty("--ctl-user", String(scale / 100));
  root.setAttribute("data-ctl-scale", String(scale));
  if (content === 100) root.style.removeProperty("--content-user"); else root.style.setProperty("--content-user", String(content / 100));
  root.setAttribute("data-content-scale", String(content));
}

/** While this browser has no saved choice, `look` (what the page shows, lib/themepaint.ts) stands in for one: Preferences shows it,
 *  and the first change saves it with whatever was changed, so moving a size slider never changes the theme */
export function startFrom(look: () => string) {
  const saved = prefs.get;
  prefs.get = () => {
    if (prefs.hasRecord()) return saved();
    const shown = look();
    return { ...saved(), theme: isSentinel(shown) ? "sentinel" : "matrix", mode: shown === "device" ? "system" : isDarkLook(shown) ? "dark" : "light" };
  };
}

/** Once at startup: other tabs, a page restored by Back, a tab brought forward, and the device's own setting all redraw from the record */
export function watchPrefs() { watch(prefs); Object.assign(prefs, { __watched: true }); } // the mark tells the Preferences dialog not to watch it again

/** Call `cb` whenever the family or mode changes, in this tab or another; returns the unsubscribe */
export function onLookChange(cb: () => void): () => void {
  const storage = (e: StorageEvent) => { if (e.key === null || LOOK_KEYS.includes(e.key)) cb(); };
  addEventListener("storage", storage);
  addEventListener(LOOK_EVENT, cb);
  return () => { removeEventListener("storage", storage); removeEventListener(LOOK_EVENT, cb); };
}

/** The landing's family overrides the account's family, preserving the account's light/dark mode */
export function resolveTheme(theme: string): string {
  if (sharedThemeChoice()) return readLook();
  const style = styleChoice();
  if (theme === "device") return style === "sentinel" ? lookFor(style, darkDevice()) : "device";
  const look = normalizeLook(theme);
  return style ? lookFor(style, isDarkLook(look)) : look;
}
