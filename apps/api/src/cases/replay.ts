// apps/api/src/cases/replay.ts - Run one case through the real API, event by event, in time order, as the
// person who did it, with the clock set to that moment. After each call, compare what 1NEON recorded
// (audit rows, emails) with what the case expected. Every difference is a gap, whatever the author wrote.
// Works on any Repo: the memory table for CI and reports, the dev table for seeding (seed-dev.ts).


import { AGREEMENT_EDITION, AGREEMENT_TEXT, sha256Hex, type AuditEvent, type User } from "@1neon/domain";
import { createApp } from "../app.ts";
import type { Config } from "../config.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "../services.ts";
import { noteSignIn } from "../lib/signins.ts";
import { claimSignup } from "../lib/claim-signup.ts";
import { sweepSignups } from "../routes/signup.ts";
import { sweepRequests } from "../routes/requests.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "../routes/reminders.ts";
import { sweepWorkDue } from "../routes/workdue.ts";
import { sweepOutlineNudges } from "../routes/nudges.ts";
import { sweepDormant } from "../routes/suspensions.ts";
import { sweepQuietProspects } from "../routes/prospects.ts";
import type { Repo } from "../store/repo.ts";
import type { Case, Event } from "./schema.ts";


// The neon1 operator's address; a case's "op" actor acts as it
export const OPERATOR = "pradeep@neon1.tech";

// How 1NEON handled an event: natively, by a workaround, not at all (a gap), or outside it
export type Verdict = "native" | "workaround" | "gap" | "offline";

// One event's replay: the call's expected and actual status, and the expected events missing or extra
export interface EventResult {
  seq: number;
  at: string;
  actor: string;
  call?: string;
  status?: { expected: number; actual: number };
  events: { expected: string[]; actual: string[]; missing: string[]; extra: string[] };
  // Expected access-tier events that weren't written, kept apart from audit gaps
  accessMissing: string[];
  // Present only when a reader supplies actual access records or finds rows in the wrong partition
  accessActual?: string[];
  misplaced?: { action: string; tier: "audit" | "access" }[];
  notify?: { expected: string[]; actual: string[]; missing: string[] };
  authored: Event["fit"];
  verdict: Verdict;
  reason?: string;
  want?: string;
}

// A case's replay: totals by verdict, then every event's result
export interface Report {
  case: string;
  title: string;
  totals: Record<Verdict, number> & { events: number; calls: number; accessMissing: number };
  events: EventResult[];
}

/** The store, and optionally the stand-ins whose contents the caller wants afterwards (seed-dev uploads the files) */
interface ReplayDeps { repo: Repo; mailer?: MemoryMailer; storage?: MemoryStorage }


// --- The clock: every `new Date()` and `Date.now()` in the app reads the event's moment ----------------

// Fix every Date to the event's moment while it replays, then restore the real clock
const RealDate = Date;
function setClock(iso: string) {
  const fixed = RealDate.parse(iso);
  globalThis.Date = class extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(fixed);
      else super(...(args as [string]));
    }
    static override now() { return fixed; }
  } as DateConstructor;
}
function resetClock() { globalThis.Date = RealDate; }


/** Replay a case; the result says, for every event, whether 1NEON did what the case expected. `each` runs after every
 * call, with the clock still at that moment, so a test can look at what the call left */
export async function replayCase(c: Case, deps: ReplayDeps, opts: { tag?: string; each?: (at: string, tid: string | undefined) => Promise<void> } = {}): Promise<Report> {
  const { header, events } = c;
  const { repo } = deps;
  const mailer = deps.mailer ?? new MemoryMailer();
  const storage = deps.storage ?? new MemoryStorage();
  const directory = new MemoryDirectory();
  const cfg: Config = { env: "local", publicUrl: "https://synthetic.invalid", operatorEmails: [OPERATOR], devAuth: true, signup: true } as Config;
  const d = { cfg, repo, directory, mailer, storage };
  const app = createApp(d);
  const emailOf = new Map(header.cast.map((p) => [p.key, p.email.toLowerCase()]));
  const keyOf = new Map(header.cast.map((p) => [p.email.toLowerCase(), p.key]));
  // Names bound by earlier calls ({project:main} -> p_...), and the organization the case lives in
  const bound = new Map<string, string>();
  const versions = new Map<string, number>();
  const results: EventResult[] = [];

  try {
    setClock(events[0]?.at ?? `${header.span[0]}T12:00:00Z`);
    await ensureOperator(repo);

    for (const e of events) {
      setClock(e.at);
      const base: Omit<EventResult, "verdict"> = { seq: e.seq, at: e.at, actor: e.actor, events: { expected: [], actual: [], missing: [], extra: [] }, accessMissing: [], authored: e.fit, ...(e.want ? { want: e.want } : {}) };
      if (!e.call) {
        // Something 1NEON never sees, or something it can't do at all
        results.push({ ...base, verdict: e.fit === "gap" ? "gap" : "offline", ...(e.fit === "gap" ? { reason: e.gap ?? e.want ?? "1NEON has no way to do this" } : {}) });
        continue;
      }

      let path: string, body: unknown;
      try {
        await freshVersions(e.call.body, bound, versions, repo);
        path = fill(e.call.path, bound, versions);
        // A log written under an earlier agreement signs whichever edition is current, as a person reading it that day would
        const sent = path.endsWith("/agreement/sign") && (e.expect?.status ?? 200) < 300 ? { ...(e.call.body as object), edition: AGREEMENT_EDITION, hash: await sha256Hex(AGREEMENT_TEXT) } : e.call.body;
        body = sent === undefined ? undefined : fill(sent, bound, versions);
      } catch (err) {
        results.push({ ...base, call: `${e.call.method} ${e.call.path}`, verdict: "gap", reason: (err as Error).message });
        continue;
      }
      const tid = bound.get("org:main");
      const auditBefore = tid ? new Set((await repo.listAllAudit(tid)).map((a) => a.id)) : new Set<string>();
      const accessBefore = tid ? new Set((await repo.listAllAccess(tid)).map((a) => a.id)) : new Set<string>();
      const sentBefore = mailer.sent.length;
      let status = 200, reply: unknown;

      if (e.call.method === "JOB") {
        await runJob(path, { repo, d, cfg });
      } else {
        const email = e.actor === "op" ? OPERATOR : emailOf.get(e.actor);
        const restore = e.call.confirm && email ? await strengthen(repo, email) : undefined;
        const signup = path === "/auth/signup";
        const headers: Record<string, string> = { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": "203.0.113.50" };
        if (email && !signup) headers["x-dev-user"] = email;
        const r = await app.request(`/1NEON/api${path}`, { method: e.call.method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
        await restore?.();
        status = r.status;
        const text = await r.text();
        try { reply = text ? JSON.parse(text) : undefined; } catch { reply = text; }
        // Someone's first visit in a case is them joining: they press Accept, as the page asks them to
        const waiting = status < 300 && path === "/me" ? (reply as { invitations?: { tenantId: string }[] }).invitations ?? [] : [];
        for (const i of waiting) await app.request(`/1NEON/api/me/invitations/${i.tenantId}/accept`, { method: "POST", headers });
        // Opening 1NEON where the case has a sign-in: the replay carries no code or passkey, so it's noted here as one is
        if (email && status < 300 && path === "/me" && e.expect?.events?.some((x) => x.action === "member.signedin")) {
          const uid = await repo.userIdForEmail(email);
          const user = uid ? await repo.getUser(uid) : undefined;
          if (user) await noteSignIn(repo, user);
        }
        // A sign-up becomes an organization once its code is proved: do that here, as the person would
        if (signup && status < 300 && email) {
          const uid = await claimSignup({ repo, cfg }, email);
          const m = uid ? (await repo.membershipsOf(uid))[0] : undefined;
          if (m) bound.set("org:main", m.tenantId);
        }
        if (e.call.bind && status < 300) {
          const id = pick(reply, e.call.pick ?? "id");
          if (id) bound.set(e.call.bind, id);
        }
        // A new file's upload link: send stand-in bytes of the stated size, as the browser would send the file
        const up = reply as { doc?: { key?: string; size?: number; contentType?: string }; upload?: string } | undefined;
        if (status < 300 && up?.upload && up.doc?.key) await storage.put(up.doc.key, new Uint8Array(up.doc.size ?? 1), up.doc.contentType ?? "application/octet-stream");
        // The latest version of anything a reply returns, for the next edit's {v:kind:name}
        if (status < 300) noteVersions(reply, versions);
      }

      // What 1NEON recorded for this event, against what the case expected
      const tidAfter = bound.get("org:main");
      const written = tidAfter ? (await repo.listAllAudit(tidAfter)).filter((a) => !auditBefore.has(a.id)) : [];
      const accessed = tidAfter ? (await repo.listAllAccess(tidAfter)).filter((a) => !accessBefore.has(a.id)) : [];
      const comparison = compareEvents(e.expect?.events ?? [], written, accessed);
      const { missing } = comparison.events;
      const notifyExpected = e.expect?.notify ?? [];
      const notifyActual = [...new Set(mailer.sent.slice(sentBefore).map((m) => keyOf.get(m.to.toLowerCase()) ?? (m.to.toLowerCase() === OPERATOR ? "op" : m.to)))];
      const notifyMissing = notifyExpected.filter((k) => !notifyActual.includes(k));

      const res: EventResult = {
        ...base,
        call: `${e.call.method} ${e.call.path}`,
        status: { expected: e.expect?.status ?? 200, actual: status },
        ...comparison,
        ...(notifyExpected.length || notifyActual.length ? { notify: { expected: notifyExpected, actual: notifyActual, missing: notifyMissing } } : {}),
        verdict: "native",
      };
      const wantStatus = e.expect?.status ?? 200;
      if (status !== wantStatus) {
        res.verdict = "gap";
        res.reason = `expected ${wantStatus}, got ${status}${errorText(reply)}`;
      } else if (missing.length) {
        res.verdict = "gap";
        res.reason = `not recorded: ${missing.join(", ")}`;
      } else if (notifyMissing.length) {
        res.verdict = "gap";
        res.reason = `no email to ${notifyMissing.join(", ")}`;
      } else if (e.fit !== "native") {
        // It ran, but the author says it took a workaround (or wrote "gap" for a call that works)
        res.verdict = e.fit === "gap" ? "native" : "workaround";
        res.reason = e.fit === "gap" ? "authored as a gap, but 1NEON did it" : e.gap;
      }
      results.push(res);
      await opts.each?.(e.at, tidAfter);
    }
  } finally {
    resetClock();
  }

  const count = (v: Verdict) => results.filter((r) => r.verdict === v).length;
  return {
    case: header.case + (opts.tag ? ` ${opts.tag}` : ""),
    title: header.title,
    totals: { events: results.length, calls: results.filter((r) => r.call).length, native: count("native"), workaround: count("workaround"), gap: count("gap"), offline: count("offline"), accessMissing: results.reduce((n, r) => n + r.accessMissing.length, 0) },
    events: results,
  };
}


/** Compare stored tiers within their partitions. Legacy rows without a tier belong to audit. */
export function compareEvents(
  expected: NonNullable<Event["expect"]>["events"],
  auditRows: Pick<AuditEvent, "action" | "tier">[],
  accessRows: Pick<AuditEvent, "action" | "tier">[] = [],
) {
  const auditActual: string[] = [];
  const accessActual: string[] = [];
  const misplaced: { action: string; tier: "audit" | "access" }[] = [];
  for (const [partition, rows] of [["audit", auditRows], ["access", accessRows]] as const) {
    for (const row of rows) {
      const tier = row.tier ?? "audit";
      // A row in the wrong partition cannot satisfy either expectation
      if (tier !== partition) misplaced.push({ action: row.action, tier });
      else (tier === "audit" ? auditActual : accessActual).push(row.action);
    }
  }
  const auditExpected = expected.filter((e) => e.tier === "audit").map((e) => e.action);
  const accessExpected = expected.filter((e) => e.tier === "access").map((e) => e.action);
  return {
    events: {
      expected: auditExpected, actual: auditActual,
      missing: minus(auditExpected, auditActual), extra: minus(auditActual, auditExpected),
    },
    accessMissing: minus(accessExpected, accessActual),
    ...(accessActual.length ? { accessActual } : {}),
    ...(misplaced.length ? { misplaced } : {}),
  };
}


// --- Helpers ---------------------------------------------------------------------------------------

/** neon1's operator, who exists before any case begins */
async function ensureOperator(repo: Repo) {
  if (await repo.userIdForEmail(OPERATOR)) return;
  const ts = new Date().toISOString();
  const op: User = { id: "u_operator", email: OPERATOR, name: "Pradeep Tathineni", title: "Engineer", phone: "", operator: false, strongAuth: true, theme: "providence", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u_operator" };
  await repo.createUser(op);
}

/** For one call, the person has just proved it's them (a passkey or emailed code); undone after */
async function strengthen(repo: Repo, email: string) {
  const uid = await repo.userIdForEmail(email);
  const user = uid ? await repo.getUser(uid) : undefined;
  if (!user || user.strongAuth) return undefined;
  const put = (u: User) => repo.table.write([{ put: { PK: `USER#${u.id}`, SK: "PROFILE", ...u, type: "user" }, guard: { always: true } }]);
  await put({ ...user, strongAuth: true });
  return async () => {
    const now = await repo.getUser(user.id);
    if (now) await put({ ...now, strongAuth: false });
  };
}

/** One scheduled pass, as the minute and hourly schedules run them */
async function runJob(name: string, k: { repo: Repo; d: Parameters<typeof sweepRequests>[0]["d"]; cfg: Config }) {
  const at = new Date();
  switch (name) {
    case "requests": return sweepRequests(k, { at });
    case "reminders": return sweepDecisionReminders(k, at);
    case "overdue": return sweepOverdueInvoices(k, at);
    case "workdue": return sweepWorkDue(k, at);
    case "nudges": return sweepOutlineNudges(k, at);
    case "dormant": return sweepDormant(k, at);
    case "quiet": return sweepQuietProspects(k, at);
    case "signups": return sweepSignups(k as never, {});
    default: throw new Error(`Unknown job ${name}`);
  }
}

/**
 * Put bound IDs into a path or body: {org}, {project:main}, {item:kickoff-call}. A value that is exactly
 * {v:item:kickoff-call} becomes that record's latest version number, as every edit must send
 */
function fill<T>(value: T, bound: Map<string, string>, versions: Map<string, number>): T {
  if (typeof value === "string") {
    const v = /^\{v:([a-z]+:[a-z0-9-]+)\}$/.exec(value);
    if (v) {
      const id = bound.get(v[1]!);
      const n = id ? versions.get(id) : undefined;
      if (n === undefined) throw new Error(`no version known for ${v[1]}`);
      return n as T;
    }
    return value.replace(/\{([a-z]+)(?::([a-z0-9-]+))?\}/g, (_m, kind: string, name?: string) => {
      const key = name ? `${kind}:${name}` : kind === "org" ? "org:main" : kind;
      const id = bound.get(key);
      if (!id) throw new Error(`{${name ? `${kind}:${name}` : kind}} is not bound by an earlier call`);
      return id;
    }) as T;
  }
  if (Array.isArray(value)) return value.map((x) => fill(x, bound, versions)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, x]) => [k, fill(x, bound, versions)])) as T;
  return value;
}

/** Every { id, version } pair in a reply, however deep */
function noteVersions(reply: unknown, versions: Map<string, number>, depth = 0) {
  if (!reply || typeof reply !== "object" || depth > 4) return;
  if (Array.isArray(reply)) { for (const x of reply) noteVersions(x, versions, depth + 1); return; }
  const r = reply as Record<string, unknown>;
  if (typeof r.id === "string" && typeof r.version === "number") versions.set(r.id, r.version);
  for (const x of Object.values(r)) if (x && typeof x === "object") noteVersions(x, versions, depth + 1);
}

/** A dotted path into a reply ("project.id"); IDs only */
/**
 * A dotted path into a reply ("project.id"); IDs only. A list step may name the entry by a field instead
 * of its place, which shifts as records are added: "items[title=Handover checklist].id", "items[kind=handoff].id"
 */
function pick(reply: unknown, path: string): string | undefined {
  let v: unknown = reply;
  for (const part of path.split(/\.(?![^[]*\])/)) {
    const m = /^([^[]+)\[([^=\]]+)=([^\]]*)\]$/.exec(part);
    if (m) {
      const list = v && typeof v === "object" ? (v as Record<string, unknown>)[m[1]!] : undefined;
      v = Array.isArray(list) ? list.find((x) => x && typeof x === "object" && String((x as Record<string, unknown>)[m[2]!]) === m[3]) : undefined;
    } else {
      v = v && typeof v === "object" ? (v as Record<string, unknown>)[part] : undefined;
    }
  }
  return typeof v === "string" ? v : undefined;
}

/**
 * The stored version of each record an edit names with {v:kind:name}, read just before the call, so side
 * effects (a file attached, a sign-in touching a member) never leave the case holding a stale number
 */
async function freshVersions(value: unknown, bound: Map<string, string>, versions: Map<string, number>, repo: Repo) {
  const tid = bound.get("org:main");
  if (!tid) return;
  for (const m of JSON.stringify(value ?? null).matchAll(/\{v:([a-z]+):([a-z0-9-]+)\}/g)) {
    const id = bound.get(`${m[1]}:${m[2]}`);
    if (!id) continue;
    let found: { version: number } | undefined;
    if (m[1] === "org") found = await repo.getTenant(id) ?? undefined;
    else if (m[1] === "project") found = await repo.getProject(tid, id);
    else if (m[1] === "member" || m[1] === "user") found = await repo.getMember(tid, id);
    else {
      // Items (of any kind name) live in one of the case's projects
      for (const [k, pid] of bound) {
        if (!k.startsWith("project:")) continue;
        found = await repo.getItem(tid, pid, id).catch(() => undefined);
        if (found) break;
      }
    }
    if (found) versions.set(id, found.version);
  }
}

/** Items of `a` not matched one-for-one in `b` */
function minus(a: string[], b: string[]) {
  const left = [...b];
  return a.filter((x) => {
    const i = left.indexOf(x);
    if (i < 0) return true;
    left.splice(i, 1);
    return false;
  });
}

// The error code and message from a failed reply, cut short for the report
function errorText(reply: unknown) {
  if (reply && typeof reply === "object") {
    const r = reply as { code?: string; message?: string; error?: string };
    const msg = r.message ?? r.error;
    return msg ? `: ${r.code ? `${r.code} ` : ""}${String(msg).slice(0, 160)}` : "";
  }
  return "";
}
