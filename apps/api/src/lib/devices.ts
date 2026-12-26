// apps/api/src/lib/devices.ts - The browsers a person has signed in on, for alerts, "Your devices",
// and "This wasn't me". A browser is known by a random cookie, stored only as a hash. This is a
// security record: it is separate from website monitoring and never names visits.


import { newId } from "@1neon/domain";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { Config } from "../config.ts";
import { keys, type Repo } from "../store/repo.ts";
import type { Row } from "../store/types.ts";


export const DEVICE_COOKIE = "__Secure-1neon_dv";
/** The human check's pass cookie (neon1-verify). Path "/" so neon1.tech's forms send it too */
export const PASS_COOKIE = "__Host-neon1_pass";
// A device unused this long is forgotten, so its next sign-in alerts again
export const DEVICE_KEEP_S = 180 * 24 * 3600;
const COOKIE_S = 400 * 24 * 3600;
// Last use is rewritten at most this often
const SEEN_EVERY_MS = 3600_000;


export interface Device { id: string; name: string; place: string; firstSeen: string; lastSeen: string }


const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
export const digest = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export const randomToken = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");


/** "Safari on iPhone", from the user agent. Coarse on purpose: enough to recognize, nothing more */
export function deviceName(ua: string | undefined): string {
  const s = ua ?? "";
  const browser = /Edg(e|A|iOS)?\//.test(s) ? "Edge" : /OPR\/|OPiOS/.test(s) ? "Opera" : /SamsungBrowser/.test(s) ? "Samsung Internet" : /Ddg|DuckDuckGo/i.test(s) ? "DuckDuckGo" : /Firefox\/|FxiOS/.test(s) ? "Firefox" : /Chrome\/|CriOS/.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "";
  const os = /iPhone/.test(s) ? "iPhone" : /iPad/.test(s) ? "iPad" : /Android/.test(s) ? "Android" : /Windows/.test(s) ? "Windows" : /Mac OS X|Macintosh/.test(s) ? "Mac" : /CrOS/.test(s) ? "Chromebook" : /Linux/.test(s) ? "Linux" : "";
  return browser && os ? `${browser} on ${os}` : browser || os || "Unknown device";
}


/** Rough location from CloudFront's viewer headers: "Queens, New York, US". Empty when not sent */
export function roughPlace(c: Context): string {
  const read = (h: string) => {
    const v = c.req.header(h)?.trim();
    if (!v) return "";
    try { return decodeURIComponent(v).slice(0, 60); } catch { return v.slice(0, 60); }
  };
  return [read("cloudfront-viewer-city"), read("cloudfront-viewer-country-region-name"), read("cloudfront-viewer-country")].filter(Boolean).join(", ");
}


const cookieOpts = { httpOnly: true, secure: true, sameSite: "Lax" as const, path: "/1NEON/api", maxAge: COOKIE_S };


/** This browser's device id, or undefined if it has none yet. Local runs have no cookies to keep */
export async function currentDeviceId(c: Context, cfg: Config): Promise<string | undefined> {
  const raw = getCookie(c, DEVICE_COOKIE);
  if (raw && /^[A-Za-z0-9_-]{43}$/.test(raw)) return (await digest(raw)).slice(0, 32);
  return cfg.devAuth ? "local" : undefined;
}


// This browser's id, giving it a cookie first if it has none
async function ensureDeviceId(c: Context, cfg: Config) {
  const have = await currentDeviceId(c, cfg);
  // Sent again each sign-in, so a browser in use never ages out
  const raw = getCookie(c, DEVICE_COOKIE);
  if (have && raw) setCookie(c, DEVICE_COOKIE, raw, cookieOpts);
  if (have) return have;
  const fresh = randomToken();
  setCookie(c, DEVICE_COOKIE, fresh, cookieOpts);
  return (await digest(fresh)).slice(0, 32);
}


const toDevice = (r: Row): Device => ({ id: String(r.id), name: String(r.name), place: String(r.place ?? ""), firstSeen: String(r.firstSeen), lastSeen: String(r.lastSeen) });
const ttlFrom = (s: number) => Math.floor(Date.now() / 1000) + s;


export async function listDevices(repo: Repo, uid: string): Promise<Device[]> {
  return (await repo.table.query(`USER#${uid}`, "DEVICE#")).map(toDevice).sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}


/**
 * Note that this browser is in use by this person, with its session so signing the device out can end
 * it. `unfamiliar` is true when the browser is new to an account that has been signed in before
 */
export async function noteDevice(repo: Repo, c: Context, cfg: Config, uid: string, jti: string | undefined): Promise<{ device: Device; unfamiliar: boolean }> {
  const id = await ensureDeviceId(c, cfg);
  const key = keys.device(uid, id);
  const prev = await repo.table.get(key.PK, key.SK);
  const at = new Date().toISOString();
  const place = roughPlace(c) || String(prev?.place ?? "");
  const row = { ...key, type: "device", id, name: deviceName(c.req.header("user-agent")), place, firstSeen: String(prev?.firstSeen ?? at), lastSeen: at, ttl: ttlFrom(DEVICE_KEEP_S) };
  let unfamiliar = false;
  // Called after this sign-in's session is saved, so any other session or device means a returning account
  if (!prev) unfamiliar = (await repo.table.query(`USER#${uid}`, "SESSIONREF#")).some((r) => String(r.SK) !== `SESSIONREF#${jti}`) || (await repo.table.query(`USER#${uid}`, "DEVICE#")).length > 0;
  await repo.table.write([
    { put: row, guard: { always: true } },
    ...(jti ? [{ put: { ...keys.deviceSession(uid, id, jti), ttl: ttlFrom(31 * 24 * 3600) }, guard: { always: true as const } }] : []),
  ]);
  return { device: toDevice(row), unfamiliar };
}


/** Keep last use fresh, and pick up a session signed in before devices were kept */
export async function seenDevice(repo: Repo, c: Context, cfg: Config, uid: string, jti: string | undefined) {
  const id = await currentDeviceId(c, cfg);
  const prev = id ? await repo.table.get(keys.device(uid, id).PK, keys.device(uid, id).SK) : undefined;
  if (prev && Date.now() - Date.parse(String(prev.lastSeen)) < SEEN_EVERY_MS) return;
  // Without a session there is nothing a device could be signed out of
  if (!jti) return;
  await noteDevice(repo, c, cfg, uid, jti);
}


/** Sign one device out: its sessions end at once, and it is forgotten, so its next sign-in alerts */
export async function signOutDevice(repo: Repo, uid: string, id: string): Promise<boolean> {
  const key = keys.device(uid, id);
  if (!(await repo.table.get(key.PK, key.SK))) return false;
  const rows = await repo.table.query(`USER#${uid}`, `DSESSION#${id}#`);
  for (const r of rows) await repo.endSession(String(r.SK).split("#")[2]!);
  for (const r of [...rows, key]) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
  return true;
}


/** Sign every device out, including sessions older than the device list */
export async function signOutAll(repo: Repo, uid: string) {
  // Proofs made before now stop counting, even for a session no list knows about
  await repo.raiseAssuranceFloor(uid, new Date().toISOString());
  for (const r of await repo.table.query(`USER#${uid}`, "SESSIONREF#")) await repo.endSession(String(r.SK).slice("SESSIONREF#".length));
  for (const prefix of ["DEVICE#", "DSESSION#"]) {
    for (const r of await repo.table.query(`USER#${uid}`, prefix)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
  }
}


// --- "This wasn't me" ------------------------------------------------------------
export const NOT_ME_S = 7 * 24 * 3600;
const notMeKey = async (token: string) => ({ PK: `NOTME#${await digest(token)}`, SK: "META" });


/** A single-use token for an email's "This wasn't me". It can only sign the person out, never in */
export async function notMeToken(repo: Repo, uid: string): Promise<string> {
  const token = randomToken();
  await repo.table.write([{ put: { ...(await notMeKey(token)), id: newId("nm"), userId: uid, version: 1, expires: new Date(Date.now() + NOT_ME_S * 1000).toISOString(), ttl: ttlFrom(NOT_ME_S) }, guard: { create: true } }]);
  return token;
}


/** Use a token up; returns whose it was, or undefined when unknown, used, or expired */
export async function takeNotMe(repo: Repo, token: string): Promise<string | undefined> {
  const key = await notMeKey(token);
  const row = await repo.table.get(key.PK, key.SK);
  if (!row || Date.parse(String(row.expires)) < Date.now()) return undefined;
  try {
    await repo.table.write([{ delete: key, guard: { version: Number(row.version), id: String(row.id) } }]);
  } catch {
    return undefined;
  }
  return String(row.userId);
}
