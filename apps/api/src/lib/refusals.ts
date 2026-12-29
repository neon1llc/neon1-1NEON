// apps/api/src/lib/refusals.ts - What was refused: failed sign-ins, wrong codes, and requests an account isn't allowed.
// Each one is counted as it happens, which the spike alarms watch (infra/modules/observability). Every 15 minutes the
// counts go on record, in one row a day per person and organization, so guessing can't flood or bury the audit trail.


import { NEON1_SLUG, type User } from "@1neon/domain";
import type { Context } from "hono";
import type { HTTPException } from "hono/http-exception";
import { keys } from "../store/repo.ts";
import { ConflictError, type Row, type WriteOp } from "../store/types.ts";
import type { Env } from "./http.ts";
import type { Kit } from "./kit.ts";


export const REFUSED_PK = "REFUSED";
const WINDOW_MS = 15 * 60_000;
// A request that began in one window may count itself just after it closes
const GRACE_MS = 60_000;
// Counts normally live under 17 minutes; this only tidies up if the schedule stops
const KEEP_S = 7 * 24 * 3600;
// As long as other sign-in activity on the person's own page (signins.ts)
const RECORD_S = 90 * 24 * 3600;
const NOBODY = "-";

/** "outside" is a refused request for an organization the person doesn't belong to, or one that doesn't exist */
type Kind = "signin.failed" | "code.failed" | "request.denied" | "outside";
export type RefusalMetric = "SignInFailed" | "RequestDenied";
const METRIC: Record<Kind, RefusalMetric> = { "signin.failed": "SignInFailed", "code.failed": "SignInFailed", "request.denied": "RequestDenied", outside: "RequestDenied" };

// The error codes (lib/http.ts fail) that count. Asking for a second step, a paused portal, and a turned-off
// organization are ordinary answers to people using 1NEON as they should, so they are left out
const WRONG_CODE = new Set(["wrong_code", "locked"]);
const DENIED = new Set(["forbidden", "admin_only", "neon1_only", "not_decider", "decider_admin_only", "not_allowed", "held"]);

type Store = Pick<Kit, "repo" | "cfg">;


/** Counting for one app. Nothing here throws: a refusal is answered the same whether or not it was counted */
export function refusals({ repo, d }: Pick<Kit, "repo" | "d">) {
  async function count(kind: Kind, uid: string | undefined, tid: string | undefined, more: object = {}) {
    try {
      // IDs only; the address someone typed is never logged or kept
      d.count?.(METRIC[kind], { refused: kind, ...(uid ? { userId: uid } : {}), ...(tid ? { tenantId: tid } : {}), ...more });
      const start = Math.floor(Date.now() / WINDOW_MS) * WINDOW_MS;
      await repo.table.increment(REFUSED_PK, [new Date(start).toISOString(), kind, uid ?? NOBODY, tid ?? NOBODY].join("#"), 1, Math.floor(start / 1000) + KEEP_S);
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "refusal not counted", name: (e as Error).name }));
    }
  }

  return {
    /** A sign-in that failed. An address with no account does the same work as one with, so timing tells nobody which it is */
    async signIn(email: string | undefined) {
      const uid = email ? await repo.userIdForEmail(email).catch(() => undefined) : undefined;
      await count("signin.failed", uid, undefined);
    },

    /** Any error a signed-in person was answered with; most don't count */
    async answered(c: Context<Env>, err: HTTPException) {
      // The page check has no account, and its table can't be written (inspect.ts)
      const who = d.inspector ? undefined : (c.get("who") as Env["Variables"]["who"] | undefined);
      if (!who) return;
      const uid = who.user.id;
      const code = String(err.cause ?? "");
      const outside = c.get("outside");
      const at = { method: c.req.method, path: c.req.path };
      if (outside) await count("outside", uid, outside.tenantId, at);
      else if (WRONG_CODE.has(code)) await count("code.failed", uid, undefined, at);
      else if (DENIED.has(code) || c.get("hidden")) await count("request.denied", uid, (c.get("tenant") as Env["Variables"]["tenant"] | undefined)?.id, at);
    },
  };
}


const times = (n: number) => (n === 1 ? "once" : `${n} times`);

/** What an organization reads, and what the person reads on their own page */
function words(kind: Kind, n: number, user: User | undefined, exists: boolean): { org: string; own?: string } {
  const name = user?.name || user?.email;
  switch (kind) {
    case "signin.failed":
      return name
        ? { org: `Signing in as ${name} failed ${times(n)}`, own: `Signing in to your account failed ${times(n)}` }
        : { org: `Signing in failed ${times(n)} for addresses that can't sign in` };
    case "code.failed":
      return { org: `${name} entered a wrong confirmation code ${times(n)}`, own: `A wrong confirmation code was entered ${times(n)}` };
    case "request.denied":
      return { org: `${name} was refused something their access doesn't allow ${times(n)}`, own: `Your account was refused something its access doesn't allow ${times(n)}` };
    case "outside":
      return {
        org: exists ? `Someone outside this organization was refused when they tried to open it ${times(n)}` : `${name} was refused an organization that doesn't exist ${times(n)}`,
        own: `Your account was refused an organization it can't open ${times(n)}`,
      };
  }
}


/** Put each closed window's counts on record; called by the scheduled worker */
export async function recordRefusals({ repo, cfg }: Store, opts: { now?: number; deadline?: number } = {}) {
  const now = opts.now ?? Date.now();
  let recorded = 0, failed = 0;
  // Oldest window first, which `add` relies on. A count that couldn't be saved holds back its own later windows, or they
  // would pass it and it would read as already counted
  const waiting = new Set<string>();
  for (const row of await repo.table.query(REFUSED_PK)) {
    if (opts.deadline !== undefined && Date.now() >= opts.deadline) break;
    const end = Date.parse(row.SK.split("#")[0]!) + WINDOW_MS;
    if (now < end + GRACE_MS) continue;
    const key = row.SK.slice(row.SK.indexOf("#"));
    if (waiting.has(key)) continue;
    try {
      await repo.table.write([...(await records({ repo, cfg }, row, end)), { delete: { PK: row.PK, SK: row.SK } }]);
      recorded++;
    } catch (e) {
      waiting.add(key);
      // Another pass got to it first
      if (e instanceof ConflictError) continue;
      // Tried again next minute; one that keeps failing never holds up the rest
      failed++;
      console.error(JSON.stringify({ level: "error", message: "refusals not recorded", name: (e as Error).name }));
    }
  }
  return { recorded, ...(failed ? { failed } : {}) };
}


async function records({ repo, cfg }: Store, row: Row, end: number): Promise<WriteOp[]> {
  const [window, kind, uid, tid] = row.SK.split("#") as [string, Kind, string, string];
  const user = uid === NOBODY ? undefined : await repo.getUser(uid);
  // Deleted meanwhile
  if (uid !== NOBODY && !user) return [];
  const exists = tid !== NOBODY;
  // Nobody proved who a failed sign-in was, and an outsider's name isn't that organization's to read
  const unnamed = kind === "signin.failed" || (kind === "outside" && exists);
  const action = kind === "outside" ? "request.denied" : kind;
  // One row a day; the name says nothing about whose it is
  const id = `rf_${await digest([window.slice(0, 10), kind, uid, tid].join("#"))}`;
  const day = `${window.slice(0, 10)}#${id}`;

  /** Add this window to a day's row. A window already in it is left alone, so a pass that runs twice counts once */
  async function add(PK: string, SK: string, fields: Record<string, unknown>, say: (n: number) => string): Promise<WriteOp[]> {
    const was = await repo.table.get(PK, SK);
    if (was && String(was.window) >= window) return [];
    const n = Number(was?.n ?? 0) + Number(row.n);
    const next = { PK, SK, type: "refusal", id, action, ...fields, summary: say(n), at: new Date(end).toISOString(), n, window, version: Number(was?.version ?? 0) + 1, ttl: Math.floor(end / 1000) + RECORD_S };
    return [{ put: next, guard: was ? { version: Number(was.version) } : { create: true } }];
  }

  const tenants = exists ? [tid] : await about(repo, kind, user, Boolean(user && cfg.operatorEmails.includes(user.email)));
  const live = (await Promise.all(tenants.map((t) => repo.getTenant(t)))).flatMap((t) => (t ? [t.id] : []));
  const ops = await Promise.all(live.map((t) =>
    add(keys.refusals(t), day, { tenantId: t, actorId: unnamed ? "system" : uid, target: unnamed && kind === "outside" ? t : user?.id ?? t, tier: "audit" }, (n) => words(kind, n, user, exists).org)));
  // A refusal inside an organization is that organization's to see; the rest show on the person's own page too
  if (user && !(kind === "request.denied" && exists)) ops.push(await add(`USER#${user.id}`, `REFUSED#${day}`, {}, (n) => words(kind, n, user, exists).own!));
  return ops.flat();
}


/** Who hears about a refusal that happened in no organization. A failed sign-in or code: the ones the person joined.
 * neon1's own staff are in every organization, and unknown addresses in none, so theirs go to neon1's alone, as does
 * reaching for something only neon1 has */
async function about(repo: Kit["repo"], kind: Kind, user: User | undefined, operator: boolean) {
  if (user && !operator && (kind === "signin.failed" || kind === "code.failed")) return (await repo.membershipsOf(user.id)).filter((m) => m.status === "joined").map((m) => m.tenantId);
  const own = await repo.tenantIdForSlug(NEON1_SLUG);
  return own ? [own] : [];
}


async function digest(s: string) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...hash.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
