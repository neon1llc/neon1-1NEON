// apps/api/src/lib/keep.ts - The "sessions" switch in neon1.tech's privacy panel, as the sign-in server sees it: the
// n1_keep cookie the panel writes ("on", or the letters of what is switched off: s sessions, p preferences).
// With sessions off, nothing about a sign-in is kept past the browser.

import type { Context } from "hono";
import { getCookie } from "hono/cookie";

export const KEEP_COOKIE = "n1_keep";
export const keepsSessions = (c: Context) => !/^[a-z]*s/.test(getCookie(c, KEEP_COOKIE) ?? "");
