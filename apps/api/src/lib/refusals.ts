// apps/api/src/lib/refusals.ts - What was refused: failed sign-ins, wrong codes, and requests an account isn't allowed.
// Each one is counted as it happens, which the spike alarms watch (infra/modules/observability). Every 15 minutes the
// counts become audit events, one per person and organization, so guessing can't flood the trail.


import { NEON1_SLUG, type User } from "@1neon/domain";
import type { Context } from "hono";
import type { HTTPException } from "hono/http-exception";
import { keys } from "../store/repo.ts";
import type { Row, WriteOp } from "../store/types.ts";
import type { Env } from "./http.ts";
import type { Kit } from "./kit.ts";


export const REFUSED_PK = "REFUSED";
const WINDOW_MS = 15 * 60_000;
// A request that began in one window may count itself just after it closes
const GRACE_MS = 60_000;
// Counts normally live under 17 minutes; this only tidies up if the schedule stops
const KEEP_S = 7 * 24 * 3600;
// As long as other sign-in activity on the person's own page (signins.ts)
const ACTIVITY_S = 90 * 24 * 3600;
const NOBODY = "-";

/** "outside" is a refused request for an organization the person doesn't belong to */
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
      else if (DENIED.has(code)) await count("request.denied", uid, (c.get("tenant") as Env["Variables"]["tenant"] | undefined)?.id, at);
    },
  };
}


const times = (n: number) => (n === 1 ? "once" : `${n} times`);

/** What an organization reads, and what the person reads on their own page */
function words(kind: Kind, n: number, user: User | undefined): { org: string; own?: string } {
  const name = user?.name || user?.email;
  switch (kind) {
    case "signin.failed":
      return name
        ? { org: `Signing in as ${name} failed ${times(n)}`, own: `Signing in to your account failed ${times(n)}` }
        : { org: `Signing in failed ${times(n)} for addresses that can't sign in` };
    case "code.failed":
      return { org: `${name} entered a wrong confirmation code ${times(n)}`, own: `A wrong confirmation code was entered ${times(n)}` };
    case "request.denied":
      return { org: `${name} was refused something their access doesn't allow ${times(n)}` };
    case "outside":
      return { org: `Someone outside this organization was refused when they tried to open it ${times(n)}`, own: `Your account was refused an organization it can't open ${times(n)}` };
  }
}


/** Turn each closed window's counts into audit events; called by the scheduled worker */
export async function recordRefusals({ repo, cfg }: Store, opts: { now?: number; deadline?: number } = {}) {
  const now = opts.now ?? Date.now();
  let recorded = 0, failed = 0;
  for (const row of await repo.table.query(REFUSED_PK)) {
    if (opts.deadline !== undefined && Date.now() >= opts.deadline) break;
    const end = Date.parse(row.SK.split("#")[0]!) + WINDOW_MS;
    if (now < end + GRACE_MS) continue;
    try {
      await repo.table.write([...(await eventsFor({ repo, cfg }, row, end)), { delete: { PK: row.PK, SK: row.SK } }]);
      recorded++;
    } catch (e) {
      // Tried again next minute; one that keeps failing never holds up the rest
      failed++;
      console.error(JSON.stringify({ level: "error", message: "refusals not recorded", name: (e as Error).name }));
    }
  }
  return { recorded, ...(failed ? { failed } : {}) };
}


async function eventsFor({ repo, cfg }: Store, row: Row, end: number): Promise<WriteOp[]> {
  const [, kind, uid, tid] = row.SK.split("#") as [string, Kind, string, string];
  const user = uid === NOBODY ? undefined : await repo.getUser(uid);
  // Deleted meanwhile
  if (uid !== NOBODY && !user) return [];
  const at = new Date(end).toISOString();
  const { org, own } = words(kind, Number(row.n), user);

  const operator = Boolean(user && cfg.operatorEmails.includes(user.email));
  const tenants = tid !== NOBODY ? [tid] : kind === "signin.failed" || kind === "code.failed" ? await about(repo, user, operator) : [];
  // The same count always makes the same rows, so a pass that runs twice records it once
  const id = `rf_${await digest(row.SK)}`;
  // Nobody proved who a failed sign-in was, and an outsider's name isn't this organization's to read
  const actorId = kind === "signin.failed" || kind === "outside" ? "system" : uid;
  const action = kind === "outside" ? "request.denied" : kind;
  const live = (await Promise.all(tenants.map((t) => repo.getTenant(t)))).flatMap((t) => (t ? [t.id] : []));
  return [
    ...live.map((t) => repo.auditOp({ tenantId: t, actorId, action, target: kind === "outside" || !user ? t : user.id, tier: "audit", summary: org }, at, id)),
    ...(user && own ? [{ put: { ...keys.security(user.id, at, id), type: "security", action, summary: own, at, ttl: Math.floor(end / 1000) + ACTIVITY_S }, guard: { always: true } } satisfies WriteOp] : []),
  ];
}


/** The organizations that hear about someone's failed sign-in: the ones they joined. neon1's own staff are in every
 * organization and unknown addresses in none, so those go to neon1's alone */
async function about(repo: Kit["repo"], user: User | undefined, operator: boolean) {
  if (user && !operator) return (await repo.membershipsOf(user.id)).filter((m) => m.status === "joined").map((m) => m.tenantId);
  const own = await repo.tenantIdForSlug(NEON1_SLUG);
  return own ? [own] : [];
}


async function digest(s: string) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...hash.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
