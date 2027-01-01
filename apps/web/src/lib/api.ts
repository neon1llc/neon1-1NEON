// apps/web/src/lib/api.ts - Thin client for the 1NEON API. Same origin, cookies only; no tokens in
// JavaScript.


import type { ApiError } from "@1neon/domain";


// Every API call is same-origin under /1NEON/api
const BASE = "/1NEON/api";


/** A non-2xx reply, carrying the API's { error, message, current? } body */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError,
  ) {
    super(body.message);
  }
}

/** Someone else saved first. Other refusals share the 409 status and carry their own reason to show instead */
export const clashed = (e: unknown): e is HttpError => e instanceof HttpError && e.status === 409 && e.body.error === "conflict";

/** A sign-in try refused only for now: too many, or one that couldn't be counted. The step stays, with the API's own words */
export const askedToWait = (e: unknown): e is HttpError => e instanceof HttpError && (e.status === 429 || (e.status === 503 && e.body.error === "signin_busy"));


// Who you're being in the demo and local development: memory first, storage optional (devuser.ts)
export { devUser } from "./devuser.ts";
import { devUser } from "./devuser.ts";
import { takeEarly } from "./early.ts";
import { heldMark, settle } from "./kept.ts";
import { hold } from "./whole.ts";


// True only in Vite's dev server; production builds drop the dev paths
const isDev = import.meta.env.DEV;

// Is the page under this path, or the path itself?
const under = (p: string) => location.pathname === p || location.pathname.startsWith(`${p}/`);
/** /1NEON/live: the demo playing itself, a whole project from start to finish */
export const LIVE = under("/1NEON/live");
/** A branch preview (built with VITE_PREVIEW=<name>, served as /1NEON/<name>.html on dev): one file
 * beside dev's own build, routed in the address's fragment, running as the demo does with its own
 * saved copy and the MATRIS fixture. Never set in a dev or production build */
export const PREVIEW: string = import.meta.env.VITE_PREVIEW ?? "";
/** /1NEON/demo (and live): the whole portal runs in this browser, with its own copy of the API and nothing sent anywhere */
export const DEMO = LIVE || under("/1NEON/demo") || Boolean(PREVIEW);
/** Documents and previews (a proposal, an invoice) open in a new tab, so the page they came from stays
 * as it was. The demo and the live playback keep them in the same tab: their data lives in this one */
export const NEW_TAB = (DEMO ? {} : { target: "_blank", rel: "noopener", title: "Opens in a new tab" }) as { target?: string; rel?: string; title?: string };
// The router's base: the demo and the live playback keep every page under their own path
export const BASE_PATH = PREVIEW ? `/1NEON/${PREVIEW}.html#` : LIVE ? "/1NEON/live" : DEMO ? "/1NEON/demo" : "/1NEON";
// Pick a person to be, as in local development: true in the dev server and in the demo
export const pickPerson = isDev || DEMO;
// The in-browser API, loaded only for the demo so the real portal never carries it
const engine = DEMO ? import("../demo/engine.ts") : undefined;

/** Every request goes here: the network normally, the in-browser API in the demo */
export async function send(url: string, init: RequestInit = {}): Promise<Response> {
  // The load check's slow line, and its reads that never answer or fail (layout/whole-load.mjs): only its build has this
  if (PREVIEW === "layout") {
    const line = window as { __slow?: number; __hang?: string; __fail?: string };
    await new Promise((done) => setTimeout(done, line.__slow ?? 0));
    if (line.__hang && url.includes(line.__hang)) await new Promise(() => {});
    if (line.__fail && url.includes(line.__fail)) return new Response('{"error":"http","message":"sample"}', { status: 500 });
  }
  return engine ? (await engine).demoFetch(url, init) : fetch(url, init);
}

/** A link the browser can open: demo files become local object links */
export async function openable(url: string): Promise<string> {
  if (!engine) return url;
  return URL.createObjectURL(await (await send(url)).blob());
}

/** The live playback's handle on the in-browser API: act as someone else, and save or restore everything */
export const liveEngine = () => engine;

/** Start the demo over, then reload into it */
export async function resetDemo() {
  if (engine) await (await engine).resetDemo();
  if (PREVIEW) { location.hash = "#/"; location.reload(); return; }
  location.href = "/1NEON/demo/";
}


// How long a read may take before it counts as failed (a slow phone network still fits)
const READ_DEADLINE = 20_000;
// How long a write may take before the page stops waiting. Longer than a read, since a write does
// more, but bounded, so Continue, Creating, and Saving always end
export const WRITE_DEADLINE = 30_000;


/**
 * A write that got no answer: it timed out or the connection dropped after it was sent, so it may or
 * may not have happened on the server. Pages keep what was typed and say so; nothing is retried on
 * its own, since an approval, invite, or create could then happen twice. The app answers the
 * "1neon:unconfirmed" event by re-reading what's on screen (a safe GET), which shows the real outcome
 */
export class Unconfirmed extends Error {
  constructor(
    readonly method: string,
    readonly path: string,
  ) {
    super("Couldn't confirm whether this finished.");
  }
}

// A deadline for a request, where the browser supports one
const deadline = (ms: number) => (typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(ms) : undefined);


/** Call the API. The x-1neon header satisfies the CSRF check; cookies ride along automatically */
// Writes not yet answered, by what they say, so saying it again carries the same requestId
const unanswered = new Map<string, string>();

/** A POST the server makes only once: pressed twice, or sent again after its answer was lost */
export async function apiOnce<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const what = `${path} ${JSON.stringify(body)}`;
  const requestId = unanswered.get(what) ?? crypto.randomUUID();
  unanswered.set(what, requestId);
  const r = await api<T>(path, { method: "POST", body: { ...body, requestId } });
  unanswered.delete(what);
  return r;
}

// The last sign of somebody here, for the header below. A page just opened counts; one scrolling itself doesn't
let here = Date.now();
const AWAY_MS = 2 * 60_000;
if (typeof addEventListener === "function") for (const sign of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]) addEventListener(sign, () => { here = Date.now(); }, { passive: true, capture: true });

/** Whether a request now would come from the page alone, with nobody at it: that doesn't keep a sign-in going */
const nobodyHere = () => Date.now() - here > AWAY_MS || (typeof document !== "undefined" && document.hidden);

const answered = new Set<string>();

/** What "Confirm it's you" is asked: whether an approval waits on it, and where to say if the person confirmed */
export interface ConfirmAsk { approve: boolean; taken?: boolean; settle?: (confirmed: boolean) => void }

/**
 * Ask the person to confirm it's them. True once they have, false if they close the dialog or no page is there to ask.
 * The dialog says it took the ask as the event fires, so a request never waits on a dialog that isn't there
 */
const confirmed = (approve: boolean) => new Promise<boolean>((settle) => {
  const detail: ConfirmAsk = { approve, settle };
  dispatchEvent(new CustomEvent("1neon:confirm", { detail }));
  if (!detail.taken) settle(false);
});

/** `once`: never sent again after "Confirm it's you", for a change that names no version of what the person saw */
type Init = { method?: string; body?: unknown; once?: boolean };

// A write that names a version can only be refused as changed when sent again, so a second press shares the first answer
const sending = new Map<string, Promise<unknown>>();

export function api<T>(path: string, init: Init = {}): Promise<T> {
  const body = init.body as { version?: unknown } | undefined;
  const key = body?.version === undefined ? "" : `${init.method} ${path} ${JSON.stringify(body)}`;
  const first = sending.get(key) as Promise<T> | undefined;
  if (first) return first;
  const answer = ask<T>(path, init);
  if (key) {
    sending.set(key, answer);
    const done = () => { sending.delete(key); };
    void answer.then(done, done);
  }
  // A first read counts toward its page appearing whole (lib/whole.ts). One made before is a refresh: the page already
  // has that answer to show, and if it doesn't, it says it is loading, which holds it too
  if ((init.method ?? "GET") !== "GET" || answered.has(path)) return answer;
  void answer.then(() => answered.add(path), () => undefined);
  return hold(answer);
}

async function ask<T>(path: string, init: Init, again = false): Promise<T> {
  const method = init.method ?? "GET";
  const write = method !== "GET";
  const headers: Record<string, string> = { "x-1neon": (nobodyHere() ? "away" : "1") + (write ? "" : heldMark(path)) };
  if (init.body !== undefined) headers["content-type"] = "application/json";
  if (pickPerson && devUser.get()) headers["x-dev-user"] = devUser.get();
  // Every request ends: a read that never answers becomes a failure the page can offer to retry; a
  // write that never answers becomes Unconfirmed (giving up locally can't undo what the server did)
  let r: Response;
  let text: string;
  try {
    // The first reads arrive started by the page (public/arrive.js); this takes each answer once
    const early = write || pickPerson ? undefined : takeEarly(path);
    r = (await early?.catch(() => undefined)) ?? (await send(BASE + path, {
      method,
      headers,
      credentials: "same-origin",
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: deadline(write ? WRITE_DEADLINE : READ_DEADLINE),
    }));
    // Empty bodies (204) come back as undefined. The deadline covers the body too
    text = await r.text();
  } catch (e) {
    // No answer to a write: say so, and let the app re-read what's on screen to find out
    if (!write) throw e;
    dispatchEvent(new CustomEvent("1neon:unconfirmed", { detail: { method, path } }));
    throw new Unconfirmed(method, path);
  }
  // A non-JSON reply (a gateway error page) still becomes a readable error
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = r.ok ? undefined : { error: "http", message: "The server's answer was invalid. Try again." };
  }
  if (!write) {
    const now = settle(path, r, data);
    // Told "unchanged" with nothing held any more: the same read goes without a mark and gets the whole answer
    if (!now) return ask<T>(path, init);
    data = now.data;
  }
  // A 401 anywhere but the session check itself means the sign-in ended: Root checks again and shows sign-in
  if (r.status === 401 && path !== "/me" && !path.startsWith("/auth/")) dispatchEvent(new CustomEvent("1neon:signed-out"));
  // Admin actions from an unconfirmed session, and an approval without a recent check, open the "Confirm it's you" dialog
  // (for an approval, an emailed code also works). This refusal says nothing was done, so once the person confirms, what
  // they already asked for is sent again, once; the server checks it afresh. A lost answer is never sent again
  const refused = r.status === 403 ? (data as ApiError | undefined)?.error : undefined;
  if (refused === "strong_auth_required" || refused === "fresh_auth_required") {
    const approve = refused === "fresh_auth_required";
    // A read fails at once, so its page can say why, and is tried again by the person
    if (!write || again || init.once) dispatchEvent(new CustomEvent<ConfirmAsk>("1neon:confirm", { detail: { approve } }));
    else if (await confirmed(approve)) return ask<T>(path, init, true);
  }
  // The operator's proof stopped counting: the session check again, which shows "Confirm it's you"
  if (r.status === 403 && (data as ApiError | undefined)?.error === "passkey_required") dispatchEvent(new CustomEvent("1neon:signed-out"));
  if (!r.ok) throw new HttpError(r.status, (data as ApiError | undefined) ?? { error: "http", message: r.statusText });
  return data as T;
}



/** Where a text's short link leads, or undefined once it has expired */
export async function shortPath(code: string): Promise<string | undefined> {
  const res = await fetch(`${BASE}/go/${encodeURIComponent(code)}`);
  if (res.ok) return ((await res.json()) as { path?: string }).path;
  // Only "no such link" reads as expired; a fault is shown as one, so the link can be tried again
  if (res.status === 404 || res.status === 410) return undefined;
  throw new HttpError(res.status, { error: "http", message: "That link didn't open. Try again." });
}
