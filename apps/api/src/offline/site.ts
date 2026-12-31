// apps/api/src/offline/site.ts - All of 1NEON in this process, over one data file (docs/offline.md): the real API with
// production's settings, and a stand-in for each outside service at its edge. serve.ts puts it on a local address.


import { AsyncLocalStorage } from "node:async_hooks";
import { Credits, KvCreditStore, type KvTable } from "@neon1llc/credits";
import { createApp } from "../app.ts";
import type { Config } from "../config.ts";
import type { Deps } from "../lib/kit.ts";
import { signupGuard } from "../lib/guard.ts";
import { useClockStore as setClockStore } from "../lib/time.ts";
import type { Records } from "../payments.ts";
import { MemoryNotifier, MemoryStorage } from "../services.ts";
import { Repo } from "../store/repo.ts";
import type { MemoryTable } from "../store/memory.ts";
import { RealVetting } from "../vetting/real.ts";
import { clockAhead, setClock } from "./clock.ts";
import { closeNetwork, refuseDeployed } from "./closed.ts";
import type { Data, SentMail } from "./data.ts";
import { Money, WAYS, type Way } from "./money.ts";
import { QUEUE, runPasses, SWEEPS } from "./passes.ts";
import { AUTH_DOMAIN, SignInStandIn } from "./signin.ts";
import { OfflineTable } from "./table.ts";
import { readPlan, Trouble } from "./trouble.ts";
import { must } from "./must.ts";


refuseDeployed();

const HOUR = 3_600_000;
const MAX_MOVE_DAYS = 400;

/** Uploads and downloads at this address, where S3's links would be */
class Files extends MemoryStorage {
  constructor(override readonly files: Data["files"], private publicUrl: string, private changed: () => void) { super(); }
  private link(key: string, q = "") { return `${this.publicUrl}/__offline/files/${encodeURIComponent(key)}${q}`; }
  override async putUrl(key: string) { return this.link(key); }
  override async getUrl(key: string, name?: string, inline?: string) { return this.link(key, `?${new URLSearchParams({ name: name ?? "", ...(inline ? { inline } : {}) })}`); }
  override async put(key: string, bytes: Uint8Array, type: string) { await super.put(key, bytes, type); this.changed(); }
  override async remove(key: string) { await super.remove(key); this.changed(); }
}

/** The locked bucket: a record can be written once, and the same record again is no fault */
class LockedRecords implements Records {
  constructor(private saved: Data["records"], private changed: () => void) {}
  async put(key: string, record: unknown) {
    if (this.saved.has(key)) return;
    this.saved.set(key, structuredClone(record));
    this.changed();
  }
}

/** The AI credit ledger's table (handlers/credits-table.ts) over a list of rows */
function creditsTable(rows: Data["credits"], changed: () => void): KvTable {
  const at = (pk: unknown, sk: unknown) => rows.findIndex((r) => r.pk === pk && r.sk === sk);
  const by = (field: string) => (a: Record<string, unknown>, b: Record<string, unknown>) => (String(a[field]) < String(b[field]) ? -1 : 1);
  return {
    async get(pk, sk) { return structuredClone(rows[at(pk, sk)]); },
    async put(item, guard) {
      const i = at(item.pk, item.sk);
      if (guard && ("absent" in guard ? i >= 0 : rows[i]?.version !== guard.version)) return false;
      rows.splice(i < 0 ? rows.length : i, i < 0 ? 0 : 1, structuredClone(item));
      changed();
      return true;
    },
    async query(pk, prefix = "") { return structuredClone(rows.filter((r) => r.pk === pk && String(r.sk).startsWith(prefix)).sort(by("sk"))); },
    async byIndex(pk, prefix = "") { return structuredClone(rows.filter((r) => r.gsi1pk === pk && String(r.gsi1sk).startsWith(prefix)).sort(by("gsi1sk"))); },
  };
}


export interface Site {
  data: Data;
  repo: Repo;
  table: MemoryTable;
  money: Money;
  /** Set a plan to make the outside services misbehave */
  trouble: Trouble;
  /** Any request to this address, answered as neon1.tech/1NEON would */
  fetch(input: string | URL | Request, init?: RequestInit): Promise<Response>;
  /** Sign someone in: 1NEON's own steps, with the code read from their mail. Returns the cookies */
  signIn(email: string, opts?: { confirmed?: boolean }): Promise<string>;
  /** Move the clock forward ("90m", "6h", "3d"), doing the scheduled work of each hour on the way */
  advance(by: string): Promise<{ now: string; failed: { pass: string; error: string }[] }>;
  /** One minute's scheduled work, now */
  tick(): Promise<{ pass: string; error: string }[]>;
  /** Only the work people wait on: mail and texts to send, files to finish */
  queue(): Promise<{ pass: string; error: string }[]>;
  /** Everything as it is now, to write to a file */
  snapshot(): Data;
}


/** Start 1NEON over this data, which it reads and writes from here on. `table` is another backend, for compare.ts */
export async function offlineSite(data: Data, opts: { publicUrl?: string; changed?: () => void; table?: MemoryTable } = {}): Promise<Site> {
  refuseDeployed();
  closeNetwork();
  const publicUrl = opts.publicUrl ?? "http://localhost:4173";
  const changed = opts.changed ?? (() => {});
  setClock(data.now);
  setClockStore(new AsyncLocalStorage<number>());

  const table = opts.table ?? new OfflineTable();
  table.restore(data.rows);
  if (table instanceof OfflineTable) table.changed = changed;
  const trouble = new Trouble();
  // What 1NEON itself uses can be put in trouble; what these pages look at can't
  const repo = new Repo(table), itsRepo = new Repo(trouble.around("table", table));

  const keepMail = (mail: SentMail) => { data.mail.push(mail); changed(); };
  const signin = new SignInStandIn(data, publicUrl, keepMail, changed);
  const cfg: Config = { env: "prod", publicUrl, operatorEmails: data.operators, devAuth: false, signup: true, malwareScan: true, phoneHoldKey: "offline-phone-hold", smsNumber: "+18885550100", mailFrom: "hello@neon1.tech" };
  const money = new Money(data, publicUrl, (body, signature) => api("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signature }, body }));

  const deps: Deps = {
    cfg, repo: itsRepo,
    auth: signin.auth((command, answer) => trouble.run("signin", "call", [command], answer)),
    directory: trouble.around("signin", signin.directory()),
    mailer: trouble.around("mail", { async send(to, subject, text, html, replyTo, _signal, attachments) { keepMail({ at: new Date().toISOString(), to, subject, text, html, replyTo, ...(attachments?.length ? { attachments: attachments.map((a) => a.name) } : {}) }); } } satisfies Deps["mailer"]),
    texter: trouble.around("texts", { async send(to: string, body: string) { data.texts.push({ at: new Date().toISOString(), to, body }); changed(); } }),
    storage: trouble.around("files", new Files(data.files, publicUrl, changed)),
    records: trouble.around("records", new LockedRecords(data.records, changed)),
    payments: trouble.around("payments", money.payments),
    notifier: new MemoryNotifier(),
    // Messages wait for the scheduled worker, as in production
    outbox: "worker",
    humanCheck: { async verify() { return true; } },
    // The real place and throwaway-address lists. Only the DNS lookup is stood in for: a domain with "no-mail" in it takes none
    vetting: new (class extends RealVetting { override async mailDomain(domain: string) { return domain.includes("no-mail") ? "no_mail" as const : "ok" as const; } })(signupGuard()),
    guard: signupGuard(),
    credits: { ledger: new Credits(new KvCreditStore(creditsTable(data.credits, changed)), { freeMonthly: 750_000, freePool: 15_000_000, enabled: true, topUpUrl: "/1NEON/me#credits" }), topUpUrl: "/1NEON/me#credits", checkout: trouble.around("credit", money.checkout) },
  };
  const app = createApp(deps);
  const k = { repo: itsRepo, d: deps, cfg };

  // auth.ts reaches Cognito's token addresses with fetch; every other address is refused
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.hostname === AUTH_DOMAIN) return trouble.run("signin", "endpoint", [url.pathname], () => signin.endpoint(url.pathname, new URLSearchParams(String(init?.body ?? ""))));
    throw new Error(`offline: refused a request to ${url.origin}`);
  };

  /** A request to the API, from the address CloudFront would name */
  async function api(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    if (!headers.has("cloudfront-viewer-address")) headers.set("cloudfront-viewer-address", "203.0.113.10:4000");
    const r = await app.request(path, { ...init, headers });
    // Cognito's own pages are pages here
    const to = r.headers.get("location");
    const ours = (s: string) => s.replaceAll(`https://${AUTH_DOMAIN}`, `${publicUrl}/__offline/cognito`);
    if (to?.includes(AUTH_DOMAIN)) { const h = new Headers(r.headers); h.set("location", ours(to)); return new Response(null, { status: r.status, headers: h }); }
    if (path === "/1NEON/api/auth/logout") return new Response(ours(await r.text()), { status: r.status, headers: r.headers });
    return r;
  }

  const signIn: Site["signIn"] = (email, opts) => trouble.without(() => signingIn(email, opts));
  async function signingIn(email: string, { confirmed = true }: { confirmed?: boolean } = {}) {
    let cookie = "";
    const step = async (body: object) => {
      const r = await api("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", cookie, "cloudfront-viewer-address": `198.51.100.${1 + Math.floor(Math.random() * 250)}:4000` }, body: JSON.stringify(body) });
      const jar = new Map(cookie.split("; ").filter(Boolean).map((c) => [must(c.split("=")[0]), c]));
      for (const c of r.headers.getSetCookie()) { const pair = must(c.split(";")[0]); if (pair.endsWith("=")) jar.delete(pair.slice(0, -1)); else jar.set(must(pair.split("=")[0]), pair); }
      cookie = [...jar.values()].join("; ");
      return (await r.json()) as { step?: string; message?: string };
    };
    let next = await step({ op: "start", email });
    if (next.step === "choose") next = await step({ op: "choose", method: "code" });
    const code = next.step === "code" ? data.mail.filter((m) => m.to === email.toLowerCase()).at(-1)?.text.match(/\d{8}/)?.[0] : undefined;
    if (!code) throw new Error(`${email} can't sign in: ${next.message ?? "there is no such account in this data"}`);
    next = await step({ op: "answer", kind: "code", value: code });
    if (next.step !== "done") throw new Error(`${email} can't sign in: ${next.message ?? next.step}`);
    // A code alone can't open what needs a passkey or authenticator, so this session is marked as having shown one
    const who = await must(deps.auth).identify({ req: { raw: new Request(publicUrl, { headers: { cookie } }) } } as never);
    const uid = who && await repo.userIdForSubject(who.sub);
    if (confirmed && who?.jti && uid) await repo.saveSession(who.jti, uid, true, { live: true });
    return cookie;
  }

  // One at a time: a move of the clock and the minute's own work never overlap
  let turn: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(f: () => Promise<T>): Promise<T> => { const p = turn.then(f, f); turn = p.catch(() => undefined); return p; };
  const work = async () => { await money.sendAgain(); return runPasses(k, [...QUEUE, ...SWEEPS]); };

  async function advance(by: string) {
    const m = /^(\d{1,4})([mhd])$/.exec(by);
    const ms = m ? Number(m[1]) * { m: 60_000, h: HOUR, d: 24 * HOUR }[m[2] as "m" | "h" | "d"] : 0;
    if (!ms || ms > MAX_MOVE_DAYS * 24 * HOUR) throw new Error(`move the clock by a number of m, h, or d, like 3d, up to ${MAX_MOVE_DAYS}d`);
    return inTurn(async () => {
      const failed = await work();
      const end = Date.now() + ms;
      while (Date.now() < end) {
        setClock(new Date(Math.min(end, Date.now() + HOUR)).toISOString());
        failed.push(...await work());
      }
      changed();
      return { now: new Date().toISOString(), failed };
    });
  }

  /** The stand-ins' own pages, under /__offline */
  async function offline(url: URL, req: Request): Promise<Response> {
    const path = url.pathname.slice("/__offline".length) || "/";
    const post = req.method === "POST" || req.method === "PUT";
    const go = (to: string, more: [string, string][] = []) => new Response(null, { status: 303, headers: [["location", to], ...more] });
    const mailTo = (url.searchParams.get("to") ?? "").toLowerCase();

    if (path === "/") return page("1NEON offline", `<p>${esc(data.about)}</p><p>The clock says ${esc(new Date().toUTCString())}. <a href="/__offline/mail">Mail</a></p>
      <ul>${data.people.map((p) => `<li><a href="/__offline/as?email=${encodeURIComponent(p.email)}">${esc(p.name)}</a>, ${esc(p.what)} (${esc(p.email)})</li>`).join("")}</ul>
      <form method="post" action="/__offline/clock"><label>Move the clock <input name="advance" value="1d" size="5"></label> <button>Move</button></form>
      <form method="post" action="/__offline/trouble"><label>Make things go wrong <input name="plan" size="40" placeholder="seed=7,slow=0.2,fail=0.05,refuse=0.05,lost=0.02,hang=0.01"></label> <button>Set</button></form>
      ${money.waiting().map((w) => `<form method="post" action="/__offline/stripe/${w.id}/settle"><p>Bank payment of ${dollars(w.amountCents)} on its way <button name="cleared" value="1">It clears</button> <button name="cleared" value="">It comes back unpaid</button></p></form>`).join("")}`);

    // Straight in as someone, to any page
    if (path === "/as") {
      const to = url.searchParams.get("next") ?? "/1NEON/";
      if (!to.startsWith("/1NEON/")) return new Response("next must be a page of 1NEON", { status: 400 });
      const cookie = await signIn(url.searchParams.get("email") ?? "", { confirmed: url.searchParams.get("confirmed") !== "0" }).catch((e: Error) => e);
      if (cookie instanceof Error) return new Response(cookie.message, { status: 404 });
      return go(to, cookie.split("; ").map((c) => ["set-cookie", `${c}; Path=/1NEON/api; HttpOnly; Secure; SameSite=Strict`]));
    }

    if (path === "/mail" || path === "/mail.json") {
      const mail = data.mail.filter((m) => !mailTo || m.to.toLowerCase() === mailTo).reverse();
      if (path.endsWith(".json")) return Response.json(mail);
      return page("Mail", mail.slice(0, 200).map((m) => `<details><summary>${esc(m.at.slice(0, 16).replace("T", " "))} to ${esc(m.to)}: ${esc(m.subject)}</summary><pre>${esc(m.text)}</pre></details>`).join("") || "<p>None sent.</p>");
    }

    if (path === "/clock" && post) {
      const form = await req.formData();
      const moved = await advance(String(form.get("advance"))).catch((e: Error) => e);
      if (moved instanceof Error) return new Response(moved.message, { status: 400 });
      return req.headers.get("accept")?.includes("text/html") ? go("/__offline/") : Response.json(moved);
    }
    if (path === "/clock") return Response.json({ now: new Date().toISOString(), aheadMs: clockAhead() });
    if (path === "/counts" && table instanceof OfflineTable) return Response.json(post ? table.resetCounts() : table.counts);

    // What is going wrong, and a new plan for it: seed=7,slow=0.2,fail=0.05
    if (path === "/trouble") {
      if (!post) return Response.json({ plan: trouble.plan, faults: trouble.faults });
      try { trouble.set(readPlan(String((await req.formData()).get("plan") ?? ""))); } catch (e) { return new Response((e as Error).message, { status: 400 }); }
      return req.headers.get("accept")?.includes("text/html") ? go("/__offline/") : Response.json({ plan: trouble.plan });
    }

    const stripe = /^\/stripe\/([A-Za-z0-9_]+)(\/settle)?$/.exec(path);
    if (stripe) {
      if (post && stripe[2]) {
        const done = await money.settle(must(stripe[1]), Boolean((await req.formData()).get("cleared")));
        changed();
        return done ? go("/__offline/") : new Response("No bank payment is waiting there.", { status: 404 });
      }
      if (post) {
        const to = await money.finish(must(stripe[1]), String((await req.formData()).get("way")) as Way);
        changed();
        return to ? go(to) : new Response("This page is closed.", { status: 410 });
      }
      const p = money.page(must(stripe[1]));
      if (!p) return new Response("This page is closed.", { status: 410 });
      return page("Stripe (stand-in)", `<p>${esc(p.title)}${p.amountCents === undefined ? "" : `, ${dollars(p.amountCents)}`}</p><form method="post">${p.ways.map((w) => `<p><button name="way" value="${w}">${WAYS[w].replace(/^Pay (by|from)/, p.amountCents === undefined ? "Save" : "Pay $1")}</button></p>`).join("")}</form><p><a href="${esc(p.cancelUrl)}">Go back</a></p>`);
    }

    // Google's account page, and the sign-out address
    if (path === "/cognito/logout") return go(url.searchParams.get("logout_uri") ?? "/1NEON/");
    if (path === "/cognito/oauth2/authorize") {
      const pick = url.searchParams.get("pick");
      if (pick) return go(signin.googleReturn(url.searchParams, pick));
      return page("Google (stand-in)", `<ul>${data.people.map((p) => `<li><a href="?${esc(url.search.slice(1))}&amp;pick=${encodeURIComponent(p.email)}">${esc(p.email)}</a></li>`).join("")}</ul>`);
    }

    const file = /^\/files\/([^/]+)$/.exec(path);
    if (file) {
      const key = decodeURIComponent(must(file[1])), was = data.files.get(key);
      const broken = await trouble.run("files", req.method === "PUT" ? "upload" : "download", [], async () => undefined).catch(() => new Response("<Error><Code>InternalError</Code></Error>", { status: 503 }));
      if (broken) return broken;
      if (req.method === "PUT") {
        // S3's links make an object once (services.ts, putUrl)
        if (was) return new Response(null, { status: 412 });
        data.files.set(key, { type: req.headers.get("content-type") ?? "application/octet-stream", bytes: new Uint8Array(await req.arrayBuffer()) });
        changed();
        return new Response(null, { status: 200 });
      }
      if (!was) return new Response(null, { status: 404 });
      const inline = url.searchParams.get("inline");
      return new Response(new Uint8Array(was.bytes), { headers: { "content-type": inline ?? was.type, "content-disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(url.searchParams.get("name") ?? "file")}` } });
    }
    return new Response("Not found", { status: 404 });
  }

  return {
    data, repo, table, money, trouble, signIn, advance,
    tick: () => inTurn(work),
    queue: () => inTurn(() => runPasses(k, QUEUE)),
    // DynamoDB deletes a record some time after its ttl; here it goes as soon as the file is written
    snapshot() { return { ...data, now: new Date().toISOString(), rows: table.snapshot().filter((r) => r.ttl === undefined || r.ttl * 1000 > Date.now()), ...money.save() }; },
    async fetch(input, init) {
      const req = input instanceof Request ? input : new Request(new URL(input, publicUrl), init);
      const url = new URL(req.url);
      if (url.pathname.startsWith("/__offline")) return offline(url, req);
      if (!url.pathname.startsWith("/1NEON/api")) return new Response("Not found", { status: 404 });
      return api(url.pathname + url.search, { method: req.method, headers: req.headers, ...(["GET", "HEAD"].includes(req.method) ? {} : { body: await req.arrayBuffer() }) });
    },
  };
}


const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const dollars = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
const page = (title: string, html: string) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><h1>${title}</h1>${html}</html>`, { headers: { "content-type": "text/html; charset=utf-8" } });
