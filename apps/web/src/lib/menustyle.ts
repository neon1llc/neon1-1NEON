// apps/web/src/lib/menustyle.ts - Dev only: try the menu's other ways of opening (Plain, Curtain) beside the default, Draw.
// ?menu=plain|curtain|draw sets it and is kept in this browser (localStorage and sessionStorage), so a sign-in redirect or a new tab keeps it. Only dev hosts and local builds honour it;
// on any other host the choice is ignored and cleared, so production always draws.

export const MENU_STYLES = ["draw", "plain", "curtain"] as const;
export type MenuStyle = (typeof MENU_STYLES)[number];
const KEY = "dev-menu-style"; // dev hosts only, so not in the cookie and storage notice

/** True on local builds and the dev host, never on neon1.tech or any other host. */
export function menuSwitchAllowed(host: string, dev = false): boolean {
  return dev || host === "dev.neon1.tech" || host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost");
}

/** The style to use: the address's choice, else the tab's, else Draw; always Draw where the switch is off. */
export function chooseMenuStyle(allowed: boolean, search: string, stored: string | null): MenuStyle {
  if (!allowed) return "draw";
  const asked = new URLSearchParams(search).get("menu");
  for (const v of [asked, stored]) if (MENU_STYLES.includes(v as MenuStyle)) return v as MenuStyle;
  return "draw";
}

const allowedHere = () => menuSwitchAllowed(location.hostname, import.meta.env.DEV);

export function setMenuStyle(style: MenuStyle): void {
  const root = document.documentElement;
  if (style === "draw") root.removeAttribute("data-menu"); else root.setAttribute("data-menu", style);
  for (const store of [() => localStorage, () => sessionStorage]) try { store().setItem(KEY, style); } catch { /* storage off: the choice lasts until reload */ }
}

export function applyMenuStyle(): void {
  if (!allowedHere()) { document.documentElement.removeAttribute("data-menu"); for (const store of [() => localStorage, () => sessionStorage]) try { store().removeItem(KEY); } catch { /* none */ } return; }
  let stored: string | null = null;
  for (const store of [() => localStorage, () => sessionStorage]) try { stored ??= store().getItem(KEY); } catch { /* none */ }
  setMenuStyle(chooseMenuStyle(true, location.search, stored));
}

export const menuSwitchShown = allowedHere;
