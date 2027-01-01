// apps/api/src/lib/guards.ts - Limits that keep one account from running away with the portal:
// change counters for everyone, and the prospect rules (packages/domain/src/prospect.ts) for people in
// an organization that signed itself up. neon1's operator is never limited inside a prospect
// organization, and its own change counter is the same as everyone's.


import { awaitsYes, FILE_KIND_REFUSED, PROSPECT_LIMITS, clientFileAllowed, isFinished, isProspect, prospectFileAllowed, prospectMay, suspendedMay, suspendText, suspensionOf, type Member } from "@1neon/domain";
import type { Context } from "hono";
import { fail, who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";
import type { WriteOp } from "../store/types.ts";
import { replayExempt } from "../replay.ts";
import { timeNow } from "./time.ts";


// Changes one person may make, for everyone and, tighter, for a prospect's own people
export const WRITE_LIMITS = {
  everyone: { hourly: 300, daily: 2000 },
  prospect: { hourly: 60, daily: 300 },
} as const;
// Counters only need to outlive the day they count
const KEEP_S = 2 * 24 * 60 * 60;

// Requests that cost money per use, which a prospect-only account may not make: anything that sends a text message
const COSTLY: [method: string, path: RegExp][] = [
  ["POST", /\/me\/phone\/(verify|confirm)$/],
  ["POST", /\/me\/text-factor$/],
  ["POST", /\/me\/confirm\/text$/],
];


/** True for a state-changing request */
const changes = (c: Context) => !["GET", "HEAD", "OPTIONS"].includes(c.req.method);


/** Count one change against a person's hourly and daily allowance; past either, the change is refused */
async function countChange(k: Pick<Kit, "repo">, scope: string, uid: string, limits: { hourly: number; daily: number }) {
  const hour = new Date().toISOString().slice(0, 13);
  const until = Math.floor(Date.now() / 1000) + KEEP_S;
  const h = await k.repo.table.increment("COUNTER", `WRITES#${scope}#${uid}#${hour}`, 1, until);
  const d = await k.repo.table.increment("COUNTER", `WRITES#${scope}#${uid}#${hour.slice(0, 10)}`, 1, until);
  if (h > limits.hourly || d > limits.daily) fail(429, "too_many_changes", "That's a lot of changes in a short time, so 1NEON is pausing yours for a while. Try again later, or email hello@neon1.tech.");
}


/** A change that comes in without a request, such as a reply by email, counted like one made on the page (a free
 * account's own people against its tighter allowance too). False once they're past it */
export async function countedChange(k: Pick<Kit, "repo">, uid: string, freeAccount: boolean) {
  try {
    await countChange(k, "ALL", uid, WRITE_LIMITS.everyone);
    if (freeAccount) await countChange(k, "PROSPECT", uid, WRITE_LIMITS.prospect);
    return true;
  } catch (e) {
    if ((e as { status?: number }).status === 429) return false;
    throw e;
  }
}


/**
 * Is this person limited to prospect rules everywhere? True when they aren't neon1 and every organization
 * they have joined is a prospect one (or they have joined none). An invitation still waiting lifts nothing
 */
async function prospectOnly(k: Pick<Kit, "repo">, uid: string, operator: boolean) {
  if (operator) return false;
  const active = (await k.repo.membershipsOf(uid)).filter((m) => m.status === "joined" && !awaitsYes(m));
  const tenants = await Promise.all(active.map((m) => k.repo.getTenant(m.tenantId)));
  return tenants.every((t) => !t || isProspect(t));
}


/** Invited isn't in: nothing in an organization opens until they accept (routes/me.ts) */
export function stillInvited(member: Pick<Member, "status" | "joinedAt" | "lastSeenAt"> | undefined) {
  if (member && awaitsYes(member)) fail(403, "invitation_waiting", "Accept the invitation to open this organization.");
}


/** After sign-in: everyone's change counter, and no costly requests from prospect-only accounts */
export function accountGuard(k: Pick<Kit, "repo">) {
  return async (c: Context<Env>, next: () => Promise<void>) => {
    const { user, actor } = who(c);
    if (changes(c)) {
      // Dev scenario replays (replay.ts) skip the pacing; the literal drops this from other builds
      if (!(process.env.MACHINE_SIGNIN === "1" && (await replayExempt(k, c)))) await countChange(k, "ALL", user.id, WRITE_LIMITS.everyone);
      if (COSTLY.some(([m, re]) => m === c.req.method && re.test(c.req.path)) && (await prospectOnly(k, user.id, actor.operator))) {
        fail(403, "prospect_limit", "That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here.");
      }
    }
    await next();
  };
}


// Requests this guard has already looked at; it's registered for "/t/:tid" and "/t/:tid/*", and a
// request matched by both must be counted once
const seen = new WeakSet<object>();

/** Inside an organization: a prospect's own people get the allowlist, a tighter counter, and nothing while suspended */
export function prospectGuard(k: Pick<Kit, "repo">) {
  return async (c: Context<Env>, next: () => Promise<void>) => {
    if (seen.has(c.req.raw)) return next();
    seen.add(c.req.raw);
    const tenant = c.get("tenant");
    const { user, actor } = who(c);
    if (tenant.deletingAt && !actor.operator) fail(403, "suspended", "This organization is being deleted.");
    if (isProspect(tenant) && !actor.operator) {
      // Being deleted: refused everything. A suspension reads only, which suspensionGuard decides
      if (tenant.prospect?.deletingAt) fail(403, "suspended", "This account is being deleted.");
      // The path after /t/:tid, which the allowlist is written against
      const rest = c.req.path.replace(/^.*?\/t\/[^/]+/, "");
      // Dev's test clock checks its own callers (clock.ts); the literal drops this from other builds
      if (!(process.env.MACHINE_SIGNIN === "1" && rest === "/dev/clock") && !prospectMay(c.req.method, rest)) fail(403, "prospect_limit", "That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here.");
      if (changes(c) && !(process.env.MACHINE_SIGNIN === "1" && (await replayExempt(k, c, tenant)))) await countChange(k, "PROSPECT", user.id, WRITE_LIMITS.prospect);
      await next();
      // A real change that landed starts the quiet-prospect clock again (routes/prospects.ts). Marking
      // reading notifications, asking Trin, and edit markers don't count
      if (changes(c) && c.res.status < 400 && !/^\/(trin$|notifications\/|projects\/[^/]+\/edits)/.test(rest)) {
        await k.repo.table.write([{ put: { PK: `T#${tenant.id}`, SK: "ACTIVE", at: timeNow().toISOString() }, guard: { always: true } }]).catch(() => undefined);
      }
      return;
    }
    await next();
  };
}


/** Inside an organization: a suspended organization or account reads, asks to be recommissioned, marks
 * notifications read and (unless suspended for abuse) writes to super; nothing else. super is never suspended */
export async function suspensionGuard(c: Context<Env>, next: () => Promise<void>) {
  if (who(c).actor.operator) return next();
  const s = suspensionOf(c.get("tenant"), c.get("member"));
  if (s && !suspendedMay(c.req.method, c.req.path.replace(/^.*?\/t\/[^/]+/, ""), s.why)) fail(403, "suspended", suspendText(s));
  await next();
}


// --- Prospect quotas -------------------------------------------------------

// Said when a quota is reached: what to do instead
const QUOTA_NEXT = "Email hello@neon1.tech, and we'll make room once we're working together.";

/** Is this request from a prospect's own person (neon1 is never limited)? */
const limited = (c: Context<Env>) => isProspect(c.get("tenant")) && !who(c).actor.operator;


/**
 * The quota's lock: one row per counted thing, read before counting and bumped in the same
 * transaction as the create. Two creates racing for the last place both count the same number, but
 * only the first one's bump matches the version both read, so the second fails as a whole (no row
 * lands) and is answered "try again" (app.ts), when its recount sees the quota full. Reads are
 * consistent (store/dynamo.ts), so a create that committed before the lock was read is always counted
 */
async function lock(k: Pick<Kit, "repo">, tid: string, what: string): Promise<WriteOp> {
  const SK = `${QUOTA_SK}${what}`;
  const row = await k.repo.table.get(`T#${tid}`, SK);
  const v = typeof row?.version === "number" ? row.version : undefined;
  return { put: { PK: `T#${tid}`, SK, version: (v ?? 0) + 1 }, guard: v === undefined ? { create: true } : { version: v } };
}
/** The sort-key prefix of quota locks, which app.ts recognizes in a conflict */
export const QUOTA_SK = "QUOTA#";


/** Before a new project: a prospect keeps at most PROSPECT_LIMITS.projects live. Returns the write
 * that must go in the create's own transaction (none for anyone unlimited) */
export async function projectQuota(k: Pick<Kit, "repo">, c: Context<Env>): Promise<WriteOp[]> {
  if (!limited(c)) return [];
  const tid = c.get("tenant").id;
  const op = await lock(k, tid, "projects");
  const live = (await k.repo.listProjects(tid)).filter((p) => !p.deletedAt);
  if (live.length >= PROSPECT_LIMITS.projects) fail(409, "quota_projects", `A new account holds up to ${PROSPECT_LIMITS.projects} projects. ${QUOTA_NEXT}`);
  return [op];
}


/** Before new items (one, or `adding` at once): at most PROSPECT_LIMITS.itemsPerProject in one project (same lock pattern) */
export async function itemQuota(k: Pick<Kit, "repo">, c: Context<Env>, pid: string, adding = 1): Promise<WriteOp[]> {
  if (!limited(c)) return [];
  const tid = c.get("tenant").id;
  const op = await lock(k, tid, `items#${pid}`);
  // Finished work frees its room: only open items count
  const items = (await k.repo.listItems(tid, pid)).filter((i) => !isFinished(i.status) && !i.archivedAt);
  if (items.length + adding > PROSPECT_LIMITS.itemsPerProject) fail(409, "quota_items", `A new account holds up to ${PROSPECT_LIMITS.itemsPerProject} items in a project. ${QUOTA_NEXT}`);
  return [op];
}


/** Before a new file: a kind the account may add and, for a prospect, at most the size, the count, and the total across the
 * organization (same lock pattern). A file saved over the one it `replaces` takes that one's place in both */
export async function fileQuota(k: Pick<Kit, "repo">, c: Context<Env>, f: { name: string; contentType: string; size: number }, replaces?: string): Promise<WriteOp[]> {
  if (!limited(c)) {
    // A client's people add no programs; neon1 adds what the work needs
    if (!who(c).actor.operator && !clientFileAllowed(f.name)) fail(400, "file_type", FILE_KIND_REFUSED);
    return [];
  }
  if (!prospectFileAllowed(f.name, f.contentType)) fail(400, "file_type", "A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files.");
  if (f.size > PROSPECT_LIMITS.fileBytes) fail(400, "file_size", `A new account can add files up to ${PROSPECT_LIMITS.fileBytes / 1024 / 1024} MB.`);
  const tid = c.get("tenant").id;
  const op = await lock(k, tid, "files");
  // Trashed projects still hold their files until deleted, so they count too
  const projects = await k.repo.listProjectsWithTrash(tid);
  // Every file record counts, uploading or failed included, so starting many at once can't slip past
  const docs = (await Promise.all([k.repo.listDocs(tid, undefined), ...projects.map((p) => k.repo.listDocs(tid, p.id))])).flat().filter((x) => x.id !== replaces);
  if (docs.length >= PROSPECT_LIMITS.files) fail(409, "quota_files", `A new account holds up to ${PROSPECT_LIMITS.files} files, and all ${PROSPECT_LIMITS.files} are in use. Delete one under Files to add this one, or email hello@neon1.tech, and we'll make room once we're working together.`);
  const total = docs.reduce((n, x) => n + (x.size ?? 0), 0);
  if (total + f.size > PROSPECT_LIMITS.totalBytes) fail(409, "quota_bytes", `A new account holds up to ${PROSPECT_LIMITS.totalBytes / 1024 / 1024} MB of files. ${QUOTA_NEXT}`);
  return [op];
}
