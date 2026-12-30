// apps/api/src/lib/session-choice.ts - The "sessions" switch in neon1.tech's privacy panel, as the sign-in server sees it: the
// n1_keep cookie the panel writes ("on", or the letters of what is switched off: s sessions, p preferences), with or
// without when it was picked ("sp.1700000000000"). With sessions off, nothing about a sign-in is kept past the
// browser.

import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";

export const KEEP_COOKIE = "n1_keep";
export const keepsSessions = (c: Context) => !/^[a-z]*s/.test(getCookie(c, KEEP_COOKIE) ?? "");

/** Set the choice again as a server cookie, on the whole of neon1.tech when served there */
export function restateKeep(c: Context, publicUrl: string) {
  const value = getCookie(c, KEEP_COOKIE);
  if (!value || !/^(on|s|p|sp)(\.\d{1,16})?$/.test(value)) return;
  const host = new URL(publicUrl).hostname;
  const domain = host === "neon1.tech" || host.endsWith(".neon1.tech") ? "neon1.tech" : undefined;
  setCookie(c, KEEP_COOKIE, value, { path: "/", secure: true, sameSite: "Lax", maxAge: 400 * 86_400, ...(domain ? { domain } : {}) });
}
