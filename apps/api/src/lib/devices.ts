// apps/api/src/lib/devices.ts - The browsers a person has signed in on, for alerts, "Your devices",
// and "This wasn't me". A browser is known by a random cookie, stored only as a hash. This is a
// security record: it is separate from website monitoring and never names visits.


import { keepsSessions } from "./session-choice.ts";
import { newId, sha256Hex } from "@1neon/domain";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { COOKIE } from "../auth.ts";
import type { Config } from "../config.ts";
import { keys, type Repo } from "../store/repo.ts";
import { ConflictError, type Row } from "../store/types.ts";


const DEVICE_COOKIE = "__Secure-1neon_dv";
// A device unused this long is forgotten, so its next sign-in alerts again
const DEVICE_KEEP_S = 180 * 24 * 3600;
const COOKIE_S = DEVICE_KEEP_S;
// A browser that drops its cookie adds a row each time, so the list is capped
const MAX_DEVICES = 30;
// Last use is rewritten at most this often
const SEEN_EVERY_MS = 3600_000;
// And a warning that couldn't be emailed is tried again this often: the page waits for it
const UNSENT_EVERY_MS = 5 * 60_000;


export interface Device { id: string; name: string; place: string; firstSeen: string; lastSeen: string }


// Not Node's Buffer: the walkthroughs run this API inside the browser
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (x) => x.charCodeAt(0));
const randomToken = () => b64(crypto.getRandomValues(new Uint8Array(32)));


/** "Safari on iPhone", from the user agent. Coarse on purpose: enough to recognize, nothing more */
export function deviceName(ua: string | undefined): string {
  const s = ua ?? "";
  const browser = /Edg(e|A|iOS)?\//.test(s) ? "Edge" : /OPR\/|OPiOS/.test(s) ? "Opera" : /SamsungBrowser/.test(s) ? "Samsung Internet" : /Ddg|DuckDuckGo/i.test(s) ? "DuckDuckGo" : /Firefox\/|FxiOS/.test(s) ? "Firefox" : /Chrome\/|CriOS/.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "";
  const os = /iPhone/.test(s) ? "iPhone" : /iPad/.test(s) ? "iPad" : /Android/.test(s) ? "Android" : /Windows/.test(s) ? "Windows" : /Mac OS X|Macintosh/.test(s) ? "Mac" : /CrOS/.test(s) ? "Chromebook" : /Linux/.test(s) ? "Linux" : "";
  return browser && os ? `${browser} on ${os}` : browser || os || "Unknown device";
}


/** Rough location from CloudFront's viewer headers: "Queens, New York, US". Empty when not sent */
function roughPlace(c: Context): string {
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
  if (raw && /^[A-Za-z0-9_-]{43}$/.test(raw)) return (await sha256Hex(raw)).slice(0, 32);
  return cfg.devAuth ? "local" : undefined;
}


// With "sessions" off the id ends with the browser, so a later sign-in alerts again
function setDevice(c: Context, raw: string) {
  setCookie(c, DEVICE_COOKIE, raw, keepsSessions(c) ? cookieOpts : { ...cookieOpts, maxAge: undefined });
}


/** "sessions" was just switched off: the id already here now ends with the browser */
export function deviceEndsWithBrowser(c: Context) {
  const raw = getCookie(c, DEVICE_COOKIE);
  if (raw) setDevice(c, raw);
}


// This browser's id, giving it a cookie first if it has none
async function ensureDeviceId(c: Context, cfg: Config) {
  const have = await currentDeviceId(c, cfg);
  // Sent again each sign-in, so a browser in use never ages out
  const raw = getCookie(c, DEVICE_COOKIE);
  if (have && raw) setDevice(c, raw);
  if (have) return have;
  const fresh = randomToken();
  setDevice(c, fresh);
  return (await sha256Hex(fresh)).slice(0, 32);
}


const toDevice = (r: Row): Device => ({ id: String(r.id), name: String(r.name), place: String(r.place ?? ""), firstSeen: String(r.firstSeen), lastSeen: String(r.lastSeen) });
const ttlFrom = (s: number) => Math.floor(Date.now() / 1000) + s;


export async function listDevices(repo: Repo, uid: string): Promise<Device[]> {
  return (await repo.table.query(`USER#${uid}`, "DEVICE#")).map(toDevice).sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}


// Each session's refresh token is kept sealed, so signing it out can revoke it at Cognito too:
// otherwise a copied token still works against Cognito itself. The key is never in the table
const sealKey = async (secret: string) => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`1neon-refresh:${secret}`)), "AES-GCM", false, ["encrypt", "decrypt"]);
export async function seal(secret: string, text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await sealKey(secret), new TextEncoder().encode(text));
  return `${b64(iv)}.${b64(out)}`;
}
export async function unseal(secret: string, sealed: string): Promise<string | undefined> {
  const [iv, data] = sealed.split(".");
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv!) }, await sealKey(secret), unb64(data!)));
  } catch {
    // Sealed under a key since replaced: there is nothing to revoke with
    return undefined;
  }
}

/** Revoke one stored refresh token; throws when Cognito couldn't be told, so the person can retry */
export type Revoke = (sealed: string) => Promise<void>;

// A transaction holds 100 writes
async function remove(repo: Repo, rows: { PK: unknown; SK: unknown }[]) {
  for (let i = 0; i < rows.length; i += 100) await repo.table.write(rows.slice(i, i + 100).map((r) => ({ delete: { PK: String(r.PK), SK: String(r.SK) } })));
}

/**
 * Note that this browser is in use by this person, with its session so signing the device out can end
 * it. `unfamiliar` is true when the browser is new to an account that has been signed in before
 */
export async function noteDevice(repo: Repo, c: Context, cfg: Config, uid: string, jti: string | undefined, refresh?: string): Promise<{ device: Device; unfamiliar: boolean }> {
  const id = await ensureDeviceId(c, cfg);
  const key = keys.device(uid, id);
  const prev = await repo.table.get(key.PK, key.SK);
  const at = new Date().toISOString();
  const place = roughPlace(c) || String(prev?.place ?? "");
  let unfamiliar = prev?.unsent === true;
  if (!prev) {
    const devices = await repo.table.query(`USER#${uid}`, "DEVICE#");
    const marker = keys.signedIn(uid);
    // The marker lasts, so an account idle past every other record still counts as returning. Called
    // after this sign-in's session is saved, so any other session also means a returning account
    unfamiliar = devices.length > 0 || Boolean(await repo.table.get(marker.PK, marker.SK)) || (await repo.table.query(`USER#${uid}`, "SESSIONREF#")).some((r) => String(r.SK) !== `SESSIONREF#${jti}`);
    const extra = devices.sort((a, b) => String(a.lastSeen).localeCompare(String(b.lastSeen))).slice(0, Math.max(0, devices.length - MAX_DEVICES + 1));
    // A device that drops off the list is signed out too. Its session rows stay, so "Sign out everywhere" still revokes them
    for (const d of extra) for (const r of await repo.table.query(`USER#${uid}`, `DSESSION#${String(d.id)}#`)) await repo.endSession(String(r.SK).split("#")[2]!);
    await remove(repo, extra);
  }
  // `unsent` stays until the alert has gone, so a failed send is tried again
  const row = { ...key, type: "device", id, name: deviceName(c.req.header("user-agent")), place, firstSeen: String(prev?.firstSeen ?? at), lastSeen: at, unsent: unfamiliar, ttl: ttlFrom(DEVICE_KEEP_S) };
  const session = jti ? keys.deviceSession(uid, id, jti) : undefined;
  const sealing = cfg.sessionKey ?? cfg.originSecret;
  const rt = refresh && sealing ? await seal(sealing, refresh) : session ? (await repo.table.get(session.PK, session.SK))?.rt : undefined;
  await repo.table.write([
    { put: row, guard: { always: true } },
    { put: { ...keys.signedIn(uid), at }, guard: { always: true } },
    ...(session ? [{ put: { ...session, ...(rt ? { rt } : {}), ttl: ttlFrom(31 * 24 * 3600) }, guard: { always: true as const } }] : []),
  ]);
  return { device: toDevice(row), unfamiliar };
}

/** Keep last use fresh, and pick up a session signed in before devices were kept. Answers with the device when the session
 * was signed in on another one: a browser keeps its own session, so this one may have been copied */
export async function seenDevice(repo: Repo, c: Context, cfg: Config, uid: string, jti: string | undefined): Promise<Device | undefined> {
  const id = await currentDeviceId(c, cfg);
  const prev = id ? await repo.table.get(keys.device(uid, id).PK, keys.device(uid, id).SK) : undefined;
  const since = prev ? Date.now() - Date.parse(String(prev.lastSeen)) : Infinity;
  if (since < (prev?.unsent === true ? UNSENT_EVERY_MS : SEEN_EVERY_MS)) return;
  // Without a session there is nothing a device could be signed out of
  if (!jti) return;
  // One whose email didn't go out is answered with again, until it does
  const elsewhere = (!prev || prev.unsent === true) && (await repo.table.query(`USER#${uid}`, "DSESSION#")).some((r) => String(r.SK).endsWith(`#${jti}`) && !String(r.SK).startsWith(`DSESSION#${id}#`));
  if (!elsewhere && since < SEEN_EVERY_MS) return;
  const { device } = await noteDevice(repo, c, cfg, uid, jti, getCookie(c, COOKIE.refresh));
  return elsewhere ? device : undefined;
}

/** The alert for this device went out */
export async function alerted(repo: Repo, uid: string, id: string) {
  const key = keys.device(uid, id);
  const row = await repo.table.get(key.PK, key.SK);
  if (row) await repo.table.write([{ put: { ...row, unsent: false }, guard: { always: true } }]);
}

/** Sign one device out: its sessions end at once, and it is forgotten, so its next sign-in alerts. Says whether a session
 * was still open to end, or undefined for a device that isn't there */
export async function signOutDevice(repo: Repo, uid: string, id: string, revoke: Revoke): Promise<boolean | undefined> {
  const key = keys.device(uid, id);
  if (!(await repo.table.get(key.PK, key.SK))) return undefined;
  const rows = await repo.table.query(`USER#${uid}`, `DSESSION#${id}#`);
  let ended = false;
  for (const r of rows) if (await repo.signOut(String(r.SK).split("#")[2]!)) ended = true;
  for (const r of rows) if (typeof r.rt === "string") await revoke(r.rt);
  await remove(repo, [...rows, key]);
  return ended;
}

/** Every session 1NEON itself holds ends. It asks no other service, so nothing slow can hold it up. The rows stay, for
 * signOutAll to revoke their refresh tokens */
export async function endSessions(repo: Repo, uid: string) {
  // Proofs made before now stop counting, even for a session no list knows about
  await repo.raiseAssuranceFloor(uid, new Date().toISOString());
  for (const r of await repo.table.query(`USER#${uid}`, "SESSIONREF#")) await repo.endSession(String(r.SK).slice("SESSIONREF#".length));
  const sessions = await repo.table.query(`USER#${uid}`, "DSESSION#");
  for (const r of sessions) await repo.endSession(String(r.SK).split("#")[2]!);
  return sessions;
}

/** Sign every device out, including sessions older than the device list */
export async function signOutAll(repo: Repo, uid: string, revoke: Revoke) {
  const sessions = await endSessions(repo, uid);
  for (const r of sessions) if (typeof r.rt === "string") await revoke(r.rt);
  await remove(repo, [...sessions, ...(await repo.table.query(`USER#${uid}`, "DEVICE#"))]);
}

// --- "This wasn't me" ------------------------------------------------------------
const NOT_ME_S = 7 * 24 * 3600;
const notMeKey = async (token: string) => ({ PK: `NOTME#${await sha256Hex(token)}`, SK: "META" });


/** The "This wasn't me" page for a token; it rides in the fragment, which no server sees */
export const notMeUrl = (publicUrl: string, token: string) => `${publicUrl}/1NEON/not-me#${token}`;

/** A single-use token for an email's "This wasn't me". It can only sign the person out, never in */
export async function notMeToken(repo: Repo, uid: string): Promise<string> {
  const token = randomToken();
  await repo.table.write([{ put: { ...(await notMeKey(token)), id: newId("nm"), userId: uid, version: 1, expires: new Date(Date.now() + NOT_ME_S * 1000).toISOString(), ttl: ttlFrom(NOT_ME_S) }, guard: { create: true } }]);
  return token;
}


/**
 * Whose token this is, or undefined when unknown, used, or expired. `use` spends it, and every link emailed before this
 * press with it: they would sign out, and take the new passkey from, a person who has already put things right. It is
 * called only after the sign-out has happened, so one that fails part way can be pressed again. `failureTold` notes
 * that the notice of one that failed went out, so it goes out once however often it is tried
 */
export async function peekNotMe(repo: Repo, token: string): Promise<{ userId: string; use: () => Promise<void>; toldFailed: boolean; failureTold: () => Promise<void> } | undefined> {
  const key = await notMeKey(token);
  const row = await repo.table.get(key.PK, key.SK);
  if (!row || Date.parse(String(row.expires)) < Date.now()) return undefined;
  const uid = String(row.userId), pressed = Date.now(), mark = keys.disowned(uid);
  const last = await repo.table.get(mark.PK, mark.SK);
  if (last && Date.parse(String(row.expires)) - NOT_ME_S * 1000 < Date.parse(String(last.at))) return undefined;
  const use = async () => {
    await repo.table.write([{ put: { ...mark, at: new Date(pressed).toISOString(), ttl: ttlFrom(NOT_ME_S) }, guard: { always: true } }]);
    try {
      await repo.table.write([{ delete: key, guard: { version: Number(row.version), id: String(row.id) } }]);
    } catch (e) {
      // A second press spent it first
      if (!(e instanceof ConflictError)) throw e;
    }
  };
  const failureTold = async () => {
    try {
      await repo.table.write([{ put: { ...row, failed: true, version: Number(row.version) + 1 }, guard: { version: Number(row.version), id: String(row.id) } }]);
    } catch (e) {
      // Another press noted it, or spent the link, first
      if (!(e instanceof ConflictError)) throw e;
    }
  };
  return { userId: uid, use, toldFailed: Boolean(row.failed), failureTold };
}
