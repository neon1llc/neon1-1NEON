// apps/api/src/lib/kit.ts - What every route module is handed: the app's dependencies and the
// tenant-scoped lookups and guards that several features share.


import { canNameDecider, deciderIds, dollars, holdsLimit, keepApprovers, isOwnOrg, fileState, sharesProfile, type OnProject, type PersonInput, type Project, type User } from "@1neon/domain";
import { clientMembers } from "./clients.ts";
import type { Context, Hono } from "hono";
import type { CognitoAuth } from "../auth.ts";
import type { Config } from "../config.ts";
import type { AfterReport } from "../after-report.ts";
import type { Directory, HumanCheck, Mailer, Notifier, Pusher, Storage, Texter, PassService } from "../services.ts";
import type { Repo } from "../store/repo.ts";
import type { AiCredits } from "./credits.ts";
import type { TrinModel } from "../trin/trin.ts";
import type { WriteOp } from "../store/types.ts";
import type { Vetting } from "../vetting/types.ts";
import type { Guard } from "@neon1llc/signup-guard";
import type { Replies } from "./reply.ts";
import type { Payments, Records } from "../payments.ts";
import type { Verifier } from "./verify.ts";
import type { RefusalMetric } from "./refusals.ts";
import { actorId, check, fail, who, type Env } from "./http.ts";
import { heldUntil, heldWords } from "./hold.ts";
import { PASSKEY_ASK, hasPasskey } from "./passkeys.ts";
import { FRESH_MS } from "../store/repo.ts";


/** Everything the app needs from outside; tests and local dev pass in-memory versions */
export interface Deps {
  cfg: Config;
  repo: Repo;
  directory: Directory;
  mailer: Mailer;
  storage: Storage;
  // Optional: without it, nobody gets texts
  texter?: Texter;
  // Optional: push alerts to neon1's phone. Without it, chat alerts go by email only
  pusher?: Pusher;
  // Optional: neon1's alert service. When set, mail only neon1 receives and phone pushes go through it; without it
  // (local runs, tests, production until its service exists) they are sent here directly
  notifier?: Notifier;
  /** The human check's browser pass, where neon1-verify is deployed */
  pass?: PassService;
  /** What ends beyond 1NEON itself with a sign-out everywhere or "This wasn't me" */
  afterReport?: AfterReport;
  // Optional: reply-by-email for project messages (lib/reply.ts)
  replies?: Replies;
  auth?: CognitoAuth;
  // Set only in the inspector's own app (inspect.ts), whose table and services can't change anything: every request is theirs
  inspector?: User;
  // "worker": a scheduled worker sends queued messages (production). "inline" (the default): sent
  // right after the change, for local runs, tests, and the browser demo
  outbox?: "inline" | "worker";
  // Optional: Trin, the project assistant (Bedrock in production), with the month's spend cap. Without it, /trin answers 503
  trin?: { model: TrinModel; modelId: string; monthlyUsd: number };
  // Optional: the shared AI credit ledger. With it, Trin draws on each account's free allowance and paid credit
  // (lib/credits.ts); without it they keep their own caps
  credits?: AiCredits;
  // Optional: Stripe for card and bank payments. Without it, invoices are paid by check, Zelle, or wire
  payments?: Payments;
  // Optional: locked, write-once copies of signed and issued records (S3 Object Lock in production)
  records?: Records;
  // Optional: the bot check on the sign-up form (Cloudflare Turnstile). Deployed without it, sign-up stays shut
  humanCheck?: HumanCheck;
  // Optional: neon1-verify, the human check and email code on neon1.tech's forms. Without it they work as before
  verify?: Verifier;
  // Optional: the form checks that look outside (a mail domain, a website, a place). Without it, only the
  // checks that need nothing from outside run: the browser demo, local runs, and most tests
  vetting?: Vetting;
  // Optional: counts a refusal for the spike alarms (lib/refusals.ts). Without it nothing is measured, only recorded
  count?: (metric: RefusalMetric, detail: object) => void;
  // Who may not sign up or be invited (lib/guard.ts)
  guard?: Guard;
}


// The one Hono app every route module registers on, in the order createApp calls them
export type App = Hono<Env>;


/** Build the shared kit once per app; route modules destructure what they use */
export function kit(d: Deps, drainNow: (queued: WriteOp[]) => Promise<void>) {
  const { repo, cfg } = d;

  /** The project in :pid within this tenant; trashed projects are gone as far as routes are concerned */
  async function project(c: Context<Env>, allow: { archived?: boolean } = {}) {
    const p = await repo.getProject(c.get("tenant").id, c.req.param("pid")!);
    if (!p || p.deletedAt) fail(404, "not_found", "That project doesn't exist or was deleted.");
    // Archived projects read as usual but refuse changes, except the routes that unarchive or trash them
    const reading = c.req.method === "GET" || c.req.method === "HEAD";
    if (p.archived && !reading && !allow.archived) fail(409, "archived", "This project is archived. Unarchive it to make changes.");
    return p;
  }

  /**
   * The people a save sends, with who may approve settled: someone already marked to approve stays so while they keep the
   * role and the save says nothing, and naming a project's first approver leaves the right with its sponsor when they had it as an
   * admin of the client (keepApprovers)
   */
  async function settledApprovers<T extends PersonInput>(tid: string, before: Project["people"], sent: T[]): Promise<T[]> {
    if (sent.some((x) => x.approves && !holdsLimit(x.role) && x.role !== "decision_maker")) fail(400, "invalid", "Only a sponsor, stakeholder, or tech contact can be marked to approve.");
    const carried = sent.map((x) => {
      const was = before.find((b) => b.userId === x.userId && b.role === x.role);
      return x.approves === undefined && was?.approves ? { ...x, approves: true } : x;
    });
    return keepApprovers(before, carried, await clientAdmins(tid)).map(({ approves, ...x }) => ({ ...x, ...(approves && holdsLimit(x.role) ? { approves: true } : {}) }) as T);
  }

  /** The client's own joined admins, never neon1 (in neon1's own organization, its admins) */
  async function clientAdmins(tid: string) {
    const t = await repo.getTenant(tid);
    return new Set(t ? (await clientMembers(repo, cfg, t)).filter((m) => m.access === "admin").map((m) => m.userId) : []);
  }

  /** A person's name as an organization's record may say it: their profile's once they've joined, else the one it has for them */
  async function nameIn(tid: string, uid: string) {
    const [u, m] = await Promise.all([repo.getUser(uid), repo.getMember(tid, uid)]);
    return (m && !sharesProfile(m) ? m.name : u?.name) || u?.email;
  }

  /**
   * A change to who decides needs a confirmed client admin (canNameDecider), and the operator is never
   * named. Returns "old → new" names for the audit record, or undefined when the approvers stay
   */
  async function deciderChange(c: Context<Env>, before: Project["people"], after: readonly OnProject[]) {
    const was = deciderIds(before);
    const now_ = deciderIds(after);
    if (was.join() === now_.join()) return undefined;
    const own = isOwnOrg(c.get("tenant").slug);
    check(canNameDecider(who(c).actor, c.get("access"), own));
    await unheld(c);
    const users = new Map((await Promise.all([...new Set([...was, ...now_])].map((id) => repo.getUser(id)))).filter((u) => u).map((u) => [u!.id, u!]));
    // A client's decider can't be neon1, which proposes; in neon1's own organization it can
    if (!own && now_.some((id) => cfg.operatorEmails.includes(users.get(id)?.email ?? ""))) fail(400, "operator_decider", "neon1 proposes the options, so it can't approve them here. Name someone from the organization.");
    const list = async (ids: string[]) => (await Promise.all(ids.map(async (id) => (await nameIn(c.get("tenant").id, id)) || id))).join(", ") || "nobody";
    return `${await list(was)} → ${await list(now_)}`;
  }

  /**
   * Resolve the people a save sends against those the project has: a limit that is new, changed or taken away
   * is the decision maker's to give, so it needs a confirmed client admin or a named decision maker, and only a
   * sponsor, stakeholder, or tech contact (never neon1) can hold one. Returns the people to store, with whoever set each limit,
   * and one audit line per change ("Renata let Imelda approve up to $5,000")
   */
  async function limitChange(c: Context<Env>, before: Project["people"], sent: PersonInput[]) {
    const stored: Project["people"] = [];
    const lines: string[] = [];
    const actor = who(c).actor;
    let checked = false;
    const allowed = () => {
      if (checked) return;
      const own = isOwnOrg(c.get("tenant").slug);
      const named = before.some((b) => b.userId === actor.userId && b.role === "decision_maker");
      if (!(named && actor.strongSession && !actor.operator)) check(canNameDecider(actor, c.get("access"), own));
      checked = true;
    };
    const nameOf = async (uid: string) => (await nameIn(c.get("tenant").id, uid)) || "someone";
    const takenAway = async (uid: string) => `${who(c).user.name || who(c).user.email} took away ${await nameOf(uid)}'s approval limit`;
    // Taking someone off the project takes their limit away too
    for (const b of before) {
      if (b.approveUpTo === undefined || sent.some((x) => x.userId === b.userId)) continue;
      allowed();
      lines.push(await takenAway(b.userId));
    }
    for (const x of sent) {
      const was = before.find((b) => b.userId === x.userId);
      const sameRole = was?.role === x.role;
      // Someone who may approve anything needs no limit; the change to who approves is its own line
      if (x.approves) { stored.push({ userId: x.userId, role: x.role, approves: true }); continue; }
      // Keeping what they have: a sent limit that matches, nothing sent, or a role that no longer carries one
      const next = x.approveUpTo === undefined ? (sameRole ? was?.approveUpTo : undefined) : x.approveUpTo ?? undefined;
      const changed = next !== was?.approveUpTo;
      if (next !== undefined && !holdsLimit(x.role)) fail(400, "invalid", "Only a sponsor, stakeholder, or tech contact can be given an approval limit.");
      if (changed) allowed();
      if (changed && next !== undefined) {
        const u = await repo.getUser(x.userId);
        if (u && cfg.operatorEmails.includes(u.email.toLowerCase())) fail(400, "invalid", "neon1 proposes the work, so it can't be given a limit to approve it.");
      }
      const by = changed ? who(c).user.name || who(c).user.email : was?.limitBy;
      stored.push({ userId: x.userId, role: x.role, ...(next !== undefined ? { approveUpTo: next, ...(by ? { limitBy: by } : {}) } : {}) });
      if (changed) {
        lines.push(next !== undefined ? `${by} let ${await nameOf(x.userId)} approve up to ${dollars(next * 100)}` : await takenAway(x.userId));
      }
    }
    if (lines.length) await unheld(c);
    return { people: stored, lines };
  }

  /** Refuse anyone who isn't an active member of the organization (assignees, project people) */
  async function activeMembers(tid: string, uids: string[]) {
    for (const uid of new Set(uids)) {
      const m = await repo.getMember(tid, uid);
      if (m && m.status !== "deactivated") continue;
      // neon1's own people serve every client organization, so they can be given work without a seat
      const u = await repo.getUser(uid);
      if (u && cfg.operatorEmails.includes(u.email.toLowerCase())) continue;
      fail(400, "not_member", "Choose someone who is in this organization.");
    }
  }

  /** Record an audit event on its own (most writes add theirs to the same transaction instead) */
  async function audit(c: Context<Env>, action: string, target: string, summary: string) {
    await repo.table.write([repo.auditOp({ tenantId: c.get("tenant").id, actorId: actorId(c), action, target, summary })]);
  }

  /**
   * Every file past its upload link in the organization: the general files and each live project's.
   * Files still checking, or that failed, are listed with their state so nobody uploads twice
   */
  async function allDocs(tid: string, pids: string[]) {
    const lists = await Promise.all([repo.listDocs(tid, undefined), ...pids.map((pid) => repo.listDocs(tid, pid))]);
    return lists.flat().filter((x) => fileState(x) !== "receiving").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /**
   * An approval or signature commits the client to scope and cost, so it needs this session to have proved
   * it's this person in the last ten minutes: a passkey, authenticator, texted code, or emailed code
   * (Pradeep, 2026-12-18). Local runs without a session use the seeded flag, as admin actions do
   */
  async function approving(c: Context<Env>, why = "Confirm it's you to approve, with your passkey or a code by email.") {
    const { user, actor, jti } = who(c);
    let fresh: boolean;
    let ask = why;
    if (cfg.devAuth && !jti) fresh = actor.strongSession;
    else if (await hasPasskey(repo, user)) {
      // Someone with a passkey proves it with the passkey: a mailbox alone can't approve anything of theirs
      const { keyAt, provedAt } = await repo.sessionState(jti, user.id);
      fresh = Boolean(keyAt && provedAt) && Date.now() - Date.parse(provedAt!) < FRESH_MS;
      ask = PASSKEY_ASK;
    } else fresh = await repo.sessionFresh(jti, user.id);
    if (!fresh) fail(403, "fresh_auth_required", ask);
    await unheld(c);
  }

  /** Refuse a change that commits money or people while a reported sign-in holds them */
  async function unheld(c: Context<Env>) {
    const { user, jti } = who(c);
    const until = await heldUntil(repo, user.id, jti);
    if (until) fail(403, "held", heldWords(until, user.timeZone));
  }

  return { d, repo, cfg, drainNow, project, settledApprovers, clientAdmins, deciderChange, limitChange, activeMembers, audit, allDocs, approving };
}


// The kit's type, as built above
export type Kit = ReturnType<typeof kit>;
