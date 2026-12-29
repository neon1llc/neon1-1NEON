// apps/api/src/inspect.ts - The inspector: a read-only visitor that checks 1NEON's signed-in pages, in production too.
// It sees what super sees in neon1's own and test organizations, and can't open a client's or change anything.
//
// It has no account, email, or passkey, so nobody can sign in as it. Whoever may invoke this function in AWS opens
// one session of up to an hour (openInspection, called by handlers/api.ts); with none open, there is no way in.
// Its requests run in an app of their own, over store/inspect.ts and services that refuse, so no route has to
// remember the rule. Real people's requests never pass through here. How to use it: docs/page-check.md


import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { User } from "@1neon/domain";
import type { Hono } from "hono";
import { createApp } from "./app.ts";
import { fromEdge } from "./lib/edge.ts";
import { fail, type Env } from "./lib/http.ts";
import type { Deps } from "./lib/kit.ts";
import type { Payments } from "./payments.ts";
import type { Texter } from "./services.ts";
import { InspectTable } from "./store/inspect.ts";
import type { TrinModel } from "./trin/trin.ts";
import { Repo } from "./store/repo.ts";
import type { TableStore } from "./store/types.ts";


export const INSPECT_COOKIE = "__Secure-1neon_inspect";
const ROW = { PK: "INSPECT", SK: "SESSION" } as const;
const MAX_MINUTES = 60;

const digest = (token: string) => createHash("sha256").update(token).digest();
const log = (level: "info" | "warn", message: string, more: object) => console.log(JSON.stringify({ level, message, ...more }));

/** Who the pages say is signed in. Made here, never stored */
export const INSPECTOR: User = {
  id: "u_inspector", email: "inspector@neon1.invalid", name: "Page check", title: "", phone: "", operator: false, strongAuth: false,
  theme: "providence", menu: "default", tour: "done", version: 1, createdAt: "2026-12-28T00:00:00.000Z", updatedAt: "2026-12-28T00:00:00.000Z", updatedBy: "u_inspector",
};


/** Open the one session, replacing any before it. The token is returned once and only its hash is kept */
export async function openInspection(table: TableStore, env: string, minutes = 30, now = Date.now()) {
  if (!(minutes > 0 && minutes <= MAX_MINUTES)) throw new Error(`minutes must be 1 to ${MAX_MINUTES}`);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now + minutes * 60_000).toISOString();
  await table.write([{ put: { ...ROW, hash: digest(token).toString("hex"), expiresAt, ttl: Math.ceil((now + minutes * 60_000) / 1000) }, guard: { always: true } }]);
  // Counted as an embedded metric, so the page-check-opened alarm (infra/modules/observability) emails neon1 each time.
  // Written straight out: the JSON log wrapper would hide the metric inside its message field
  process.stdout.write(`${JSON.stringify({
    _aws: { Timestamp: now, CloudWatchMetrics: [{ Namespace: "1NEON", Dimensions: [["Env"]], Metrics: [{ Name: "InspectionOpened", Unit: "Count" }] }] },
    level: "warn", message: "inspection opened", Env: env, InspectionOpened: 1, expiresAt,
  })}\n`);
  return { cookie: INSPECT_COOKIE, token, expiresAt };
}

/** End it now */
export async function closeInspection(table: TableStore) {
  await table.write([{ delete: ROW }]);
  log("info", "inspection closed", {});
  return { closed: true };
}

async function isOpen(table: Pick<TableStore, "get">, token: string) {
  const row = await table.get(ROW.PK, ROW.SK);
  if (typeof row?.hash !== "string" || !(Date.parse(String(row.expiresAt)) > Date.now())) return false;
  const kept = Buffer.from(row.hash, "hex"), sent = digest(token);
  return kept.length === sent.length && timingSafeEqual(kept, sent);
}


// Present, so pages show what they would to super, but refusing every call
const refusing = <T extends object>() => new Proxy({} as T, { get: () => async () => fail(403, "read_only", "This is a read-only check. Nothing was sent or opened.") });

/** The app's services for one inspection request: the narrowed table, and nothing that acts */
export function readOnly(d: Deps, table: InspectTable): Deps {
  return {
    cfg: d.cfg,
    repo: new Repo(table),
    directory: refusing(),
    mailer: refusing(),
    // Files are listed but not opened: a download link would go on working after the session ends
    storage: refusing(),
    ...(d.texter ? { texter: refusing<Texter>() } : {}),
    ...(d.payments ? { payments: refusing<Payments>() } : {}),
    ...(d.trin ? { trin: { ...d.trin, model: refusing<TrinModel>() } } : {}),
    outbox: "worker",
    inspector: INSPECTOR,
  };
}

/** A written page is read by POST (routes/pages.ts), the one read that is; with anything to merge it's a change.
 *  What it records about being read is dropped with every other write (store/inspect.ts) */
async function reads(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return true;
  if (req.method !== "POST" || !/\/pages\/[^/]+\/sync$/.test(new URL(req.url).pathname)) return false;
  const b = await req.clone().json().catch(() => undefined) as object | undefined;
  return typeof b === "object" && b !== null && !("update" in b);
}

const cookieIn = (header: string | null) =>
  (header ?? "").split(";").map((x) => x.trim()).find((x) => x.startsWith(`${INSPECT_COOKIE}=`))?.slice(INSPECT_COOKIE.length + 1);

const refuse = (status: 401 | 403 | 503, error: string, message: string) => Response.json({ error, message }, { status });


/** The app as deployed: a request carrying the inspector's cookie is answered here, every other by `app` */
export function withInspector(app: Hono<Env>, d: Deps) {
  async function answer(req: Request, token: string, note: Record<string, unknown>, rest: unknown[]) {
    if (!(await isOpen(d.repo.table, token))) return refuse(401, "signed_out", "This check has ended.");
    note.open = true;
    if (!(await reads(req))) return refuse(403, "read_only", "This is a read-only check. Nothing was changed.");
    const table = new InspectTable(d.repo.table, d.cfg.operatorEmails);
    const res = await (createApp(readOnly(d, table)).fetch as (r: Request, ...rest: unknown[]) => Response | Promise<Response>)(req, ...rest);
    if (table.dropped) note.dropped = table.dropped;
    if (table.refused.size) note.refused = [...table.refused];
    return res;
  }
  async function fetch(req: Request, ...rest: unknown[]): Promise<Response> {
    const token = cookieIn(req.headers.get("cookie"));
    // One that skipped CloudFront is the app's to refuse, before anything is read
    const skipped = d.cfg.originLock && !fromEdge(req.headers.get("x-origin-verify") ?? undefined, d.cfg.originSecret);
    if (token === undefined || skipped) return (app.fetch as (r: Request, ...rest: unknown[]) => Response | Promise<Response>)(req, ...rest);
    const note: Record<string, unknown> = {};
    const res = await answer(req, token, note, rest).catch((e: unknown) => {
      note.error = (e as Error).name;
      return refuse(503, "busy", "1NEON is busy. Try again.");
    });
    // Anyone can send a made-up cookie, so what one asked for isn't written down as a check's
    if (!note.open) {
      log("warn", "inspection refused", { status: res.status, ...note });
      return res;
    }
    // Every request leaves a line: the path without its query, and how it was answered
    log("info", "inspection", { method: req.method, path: new URL(req.url).pathname, status: res.status, ...note });
    const headers = new Headers(res.headers);
    // It starts no session and leaves nothing in a shared cache
    headers.delete("set-cookie");
    headers.set("cache-control", "no-store");
    return new Response(res.body, { status: res.status, headers });
  }
  return { fetch };
}
