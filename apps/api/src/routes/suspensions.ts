// apps/api/src/routes/suspensions.ts - Suspending and recommissioning organizations and single accounts,
// downgrading a client to a potential, recommission requests, and the daily inactivity pass
// (packages/domain/src/suspension.ts). super's changes need a confirmed session (manage_orgs); members ask
// for recommissioning from the banner. A suspension never deletes anything.


import { testRun } from "../dev-guard.ts";
import { NEVER_QUIET, balanceOf, inChangesFeed, AccessInput, ABUSE_MUTES_TO_SUSPEND, ABUSE_WINDOW_DAYS, INACTIVE_DAYS, INACTIVE_LAST_NOTICE_DAYS, INACTIVE_NOTICE_DAYS, Recommission, RecommissionAsk, can, canAskRecommission, dormantCovered, dormantStep, isProspect, newId, suspensionOf, type Member, type Suspension, type Tenant, afterPauses, todayIn } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { orgWork } from "../lib/orgwork.ts";
import { takePass, type PassOpts } from "../lib/pass.ts";
import { body, check, fail, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import { alertNeon1 } from "../lib/alert.ts";
import { CONTACT_TO } from "./contact.ts";
import { ConflictError, type WriteOp } from "../store/types.ts";
import { isDev, neon1Only } from "../dev-guard.ts";
import { refuseHeld } from "../charges.ts";
import { activePause, pauseSpans } from "../lib/pause.ts";


// One day in milliseconds
const DAY_MS = 24 * 60 * 60 * 1000;
// Recommission requests live under one key, so super's list is one read
const REQ_PK = "RECOMMISSION";
const Note = AccessInput;
// The mark of one open request, for the organization or one account in it
const askedKey = (tid: string, uid: string | undefined) => ({ PK: `T#${tid}`, SK: `RECOMMISSION#${uid ?? "org"}` });


/** When anyone but super last opened the portal in this organization (Member.lastSeenAt, kept by GET /me),
 * changed something (T#ACTIVE), or was recommissioned; its creation if never */
export async function lastActive(k: Pick<Kit, "repo" | "cfg">, t: Tenant): Promise<string> {
  // Suspension and deletion decisions need the latest qualifying change, even deep in the trail
  const [members, row, audit] = await Promise.all([k.repo.listMembers(t.id), k.repo.table.get(`T#${t.id}`, "ACTIVE"), k.repo.listAuditMatching(t.id, 1, (e) => e.actorId !== "system" && e.actorId !== "stripe" && inChangesFeed(e.action), { exact: true })]);
  const seen = members.filter((m) => !k.cfg.operatorEmails.includes(m.email.toLowerCase())).map((m) => m.lastSeenAt ?? m.joinedAt ?? "");
  // neon1's own work in the organization counts too: the latest change anyone made (sign-ins and automatic
  // notices aside), so a client neon1 is serving isn't suspended while neon1 works
  const worked = audit[0]?.at ?? "";
  return [t.createdAt, row?.at ? String(row.at) : "", worked, ...seen].filter(Boolean).sort().at(-1)!;
}

/** Work under way holds the inactivity clock: a paused project, a live care plan, or an invoice still owing (a credit never holds it) */
async function engaged(k: Pick<Kit, "repo">, t: Tenant): Promise<boolean> {
  // An organization can be suspended on this, so it's read again even if a copy is kept
  const work = await orgWork(k.repo, t.id, { fresh: true });
  for (const p of work.projects.filter((x) => !x.deletedAt && !x.ended)) {
    if (p.paused) return true;
    const items = [...await work.items(p.id)];
    if (items.some((i) => (i.kind === "care" && !["done", "cancelled"].includes(i.status)) || (i.kind === "invoice" && i.status === "issued" && i.fields.type !== "credit" && balanceOf(i, items) > 0))) return true;
  }
  return false;
}


/** Restart the inactivity clock from now, so a recommissioned organization isn't suspended again at once */
const freshClock = (tid: string, at: string): WriteOp => ({ put: { PK: `T#${tid}`, SK: "ACTIVE", at }, guard: { always: true } });


/** The suspension written on an organization: free accounts keep their older mark in step, which their
 * clock and Clients sort by */
function suspendOrg(t: Tenant, s: Suspension | undefined, by: string, at: string): Tenant {
  const prospect = t.prospect ? { ...t.prospect, suspendedAt: s ? s.at : undefined } : undefined;
  return { ...t, suspended: s, dormant: undefined, ...(prospect ? { prospect } : {}), version: t.version + 1, updatedAt: at, updatedBy: by };
}


/** Records a suspension in neon1's notice log, which neon1's owner console reads. No channel sends anything, and
 * nothing names who: neon1-notify keeps only the source. A test organization is left out, and a failure never
 * undoes the suspension */
export async function noticeSuspension(k: { d?: Pick<Kit["d"], "notifier"> }, source: "suspension-org" | "suspension-org-inactive" | "suspension-account" | "suspension-account-abuse", target: string, test?: boolean) {
  if (!k.d?.notifier) return;
  // A test organization's is logged marked test, so a replay can follow it into admin's feed, which leaves it out
  await k.d.notifier.notify({ severity: "info", title: "Suspension", text: "A suspension was recorded.", source, dedupeKey: target, channels: [], ...(test ? { test: true } : {}) })
    .catch((e) => console.error(JSON.stringify({ level: "error", message: "suspension notice failed", error: String(e).slice(0, 200) })));
}


/** Suspend one account in an organization, for the abuse rule in chatguard as well as super */
async function suspendAccount(k: Pick<Kit, "repo">, tid: string, uid: string, s: Suspension, actorId: string, summary: string) {
  const m = await k.repo.getMember(tid, uid);
  // A suspension that has run out doesn't stand in the way of a new one
  if (!m || suspensionOf(undefined, m)) return false;
  const next: Member = { ...m, suspended: s, version: m.version + 1, updatedAt: s.at, updatedBy: actorId };
  await k.repo.table.write([k.repo.memberOp(next, { version: m.version }), k.repo.auditOp({ tenantId: tid, actorId, action: "account.suspended", target: uid, summary })]);
  return true;
}


/**
 * After an automatic chat mute (chatguard): the third in ABUSE_WINDOW_DAYS suspends the account for abuse.
 * Mutes are counted per person per organization, in a row that expires with the window
 */
export async function countAbuse(k: Pick<Kit, "repo"> & { d?: Pick<Kit["d"], "notifier"> }, tenant: Pick<Tenant, "id" | "test">, user: { id: string; name?: string; email: string }) {
  const until = Math.floor(Date.now() / 1000) + ABUSE_WINDOW_DAYS * 86_400;
  const n = await k.repo.table.increment("COUNTER", `ABUSE#${tenant.id}#${user.id}`, 1, until);
  if (n < ABUSE_MUTES_TO_SUSPEND) return false;
  const done = await suspendAccount(k, tenant.id, user.id, { at: now(), why: "abuse" }, "system", `${user.name || user.email} was suspended automatically for repeated rule breaks in chat`);
  if (done) await noticeSuspension(k, "suspension-account-abuse", `${tenant.id}#${user.id}`, tenant.test);
  return done;
}


// Suspension routes: super's suspend, recommission, downgrade and keep, and requests to be recommissioned
export function suspensionRoutes(app: App, k: Kit) {
  const { repo } = k;

  /** The organization named by :tid, for super in a confirmed session */
  async function org(c: Context<Env>) {
    check(can(who(c).actor, "manage_orgs", undefined));
    const t = await repo.getTenant(c.req.param("tid")!);
    if (!t) fail(404, "not_found", "That organization doesn't exist.");
    if (t.prospect?.deletingAt) fail(409, "deleting", `${t.name} is being deleted.`);
    if (t.slug === "neon1") fail(409, "own_org", "neon1's own organization can't be suspended or downgraded.");
    return t;
  }

  /** Save an organization change with its audit event */
  async function save(c: Context<Env>, t: Tenant, next: Tenant, action: string, summary: string, extra: WriteOp[] = []) {
    await repo.table.write([repo.tenantOp(next, { version: t.version }), repo.auditOp({ tenantId: t.id, actorId: who(c).user.id, action, target: t.id, summary }), ...extra]);
    return next;
  }

  /** Close the open requests this lift answers. Lifting the organization leaves its people's own suspensions, so their requests stay open */
  async function closeRequests(tid: string, scope: "org" | "account", uid: string | undefined, at: string): Promise<WriteOp[]> {
    const open = (await repo.table.query(REQ_PK, `${tid}#`)).map((r) => Recommission.parse(r)).filter((r) => r.state === "open" && r.scope === scope && r.userId === uid);
    return open.flatMap((r) => closeOps(r, "done", at));
  }

  /** One request answered: closed, and free to be asked again */
  const closeOps = (r: Recommission, state: "done" | "dismissed", at: string): WriteOp[] => [
    { put: { PK: REQ_PK, SK: `${r.tenantId}#${r.id}`, ...r, state, closedAt: at }, guard: { always: true } },
    { delete: askedKey(r.tenantId, r.userId) },
  ];

  /** The note and end date a suspension came with; a request with no body has neither, and a bad one is refused */
  const noteOf = async (c: Context<Env>): Promise<z.infer<typeof Note>> => ((await c.req.text()).trim() ? body(c, Note) : {});

  // Suspend an organization: everyone but super reads only. The note, if any, is the banner's words
  app.post("/orgs/:tid/suspend", async (c) => {
    const t = await org(c);
    if (suspensionOf(t)) fail(409, "already", `${t.name} is already suspended.`);
    const { note, until } = await noteOf(c);
    const at = now();
    if (until && until <= at) fail(400, "until", "Pick a date in the future.");
    const next = suspendOrg(t, { at, why: "super", by: who(c).user.id, ...(note ? { note } : {}), ...(until ? { until } : {}) }, who(c).user.id, at);
    const saved = await save(c, t, next, "access.suspended", `${t.name} was suspended`);
    await noticeSuspension(k, "suspension-org", t.id, t.test);
    return c.json(saved);
  });

  // Recommission an organization, and close the requests that asked for it
  app.post("/orgs/:tid/recommission", async (c) => {
    const t = await org(c);
    if (!suspensionOf(t)) fail(409, "not_suspended", `${t.name} isn't suspended.`);
    const at = now();
    const next = suspendOrg(t, undefined, who(c).user.id, at);
    return c.json(await save(c, t, next, "access.recommissioned", `${t.name} was recommissioned`, [freshClock(t.id, at), ...(await closeRequests(t.id, "org", undefined, at))]));
  });

  // Downgrade a client to a potential: free-account limits, listed as Free in Clients, its client ID kept for a
  // later promotion. The free-account clock never deletes it (prospect.ts quietDeletionDue)
  app.post("/orgs/:tid/downgrade", async (c) => {
    const t = await org(c);
    if (isProspect(t)) fail(409, "already", `${t.name} is already a potential.`);
    // A free account can't pay, so what's owed is settled first
    for (const p of await repo.listProjects(t.id)) {
      const items = await repo.listItems(t.id, p.id);
      for (const i of items) refuseHeld(i, todayIn(t.timeZone));
      const open = items.find((i) => i.kind === "invoice" && i.status === "issued" && i.fields.type !== "credit" && balanceOf(i, items) > 0);
      if (open) fail(409, "invoice_open", `${String(open.fields.number)} is still open, and a free account can't pay it. Settle or void it first.`);
    }
    const at = now();
    const next: Tenant = { ...t, prospect: { since: at, terms: "client", fromClient: t.clientId, keptUntil: NEVER_QUIET }, keptAt: undefined, version: t.version + 1, updatedAt: at, updatedBy: who(c).user.id };
    return c.json(await save(c, t, next, "prospect.downgraded", `${t.name} became a potential (${t.clientId})`, [freshClock(t.id, at)]));
  });

  // Keep an organization off the inactivity clock, or put it back on
  app.post("/orgs/:tid/keep", async (c) => {
    const t = await org(c);
    const { keep } = await body(c, z.object({ keep: z.boolean() }));
    const at = now();
    const next: Tenant = { ...t, keptAt: keep ? at : undefined, dormant: undefined, version: t.version + 1, updatedAt: at, updatedBy: who(c).user.id };
    return c.json(await save(c, t, next, keep ? "org.kept" : "org.unkept", keep ? `${t.name} is kept: no inactivity suspension` : `${t.name} is back on the inactivity clock`, keep ? [] : [freshClock(t.id, at)]));
  });

  // Suspend or recommission one account in an organization (never super's own)
  app.post("/orgs/:tid/members/:uid/suspend", async (c) => {
    const t = await org(c);
    const m = await repo.getMember(t.id, c.req.param("uid")!);
    if (!m || m.status === "deactivated") fail(404, "not_found", "That person isn't in this organization.");
    if (k.cfg.operatorEmails.includes(m.email.toLowerCase())) fail(409, "super", "super can't be suspended.");
    if (suspensionOf(undefined, m)) fail(409, "already", `${m.name || m.email} is already suspended.`);
    const { note, until } = await noteOf(c);
    if (until && until <= now()) fail(400, "until", "Pick a date in the future.");
    const s: Suspension = { at: now(), why: "super", by: who(c).user.id, ...(note ? { note } : {}), ...(until ? { until } : {}) };
    await suspendAccount(k, t.id, m.userId, s, who(c).user.id, `${m.name || m.email} was suspended`);
    await noticeSuspension(k, "suspension-account", `${t.id}#${m.userId}`, t.test);
    return c.json({ ok: true });
  });

  app.post("/orgs/:tid/members/:uid/recommission", async (c) => {
    const t = await org(c);
    const m = await repo.getMember(t.id, c.req.param("uid")!);
    if (!m?.suspended) fail(409, "not_suspended", "That account isn't suspended.");
    const at = now();
    const next: Member = { ...m, suspended: undefined, version: m.version + 1, updatedAt: at, updatedBy: who(c).user.id };
    // A recommissioned account starts clean: its abuse count goes too
    await repo.table.write([repo.memberOp(next, { version: m.version }), repo.auditOp({ tenantId: t.id, actorId: who(c).user.id, action: "account.recommissioned", target: m.userId, summary: `${m.name || m.email} was recommissioned` }), { delete: { PK: "COUNTER", SK: `ABUSE#${t.id}#${m.userId}` } }, ...(await closeRequests(t.id, "account", m.userId, at))]);
    return c.json({ ok: true });
  });

  // Everything suspended and every request, for Clients: organizations, single accounts, open requests first
  app.get("/suspensions", async (c) => {
    check(can(who(c).actor, "read", undefined, "all"));
    const tenants = (await repo.listTenants()).filter((t) => !t.test);
    const orgs = tenants.flatMap((t) => { const s = suspensionOf(t); return s ? [{ id: t.id, slug: t.slug, name: t.name, clientId: t.clientId, potential: isProspect(t), suspended: s }] : []; });
    // An organization that removed neon1's access keeps its people to itself: their names and requests stay out
    const out = new Set(tenants.filter((t) => t.neon1Out).map((t) => t.id));
    const accounts = (await Promise.all(tenants.filter((t) => !out.has(t.id)).map(async (t) => (await repo.listMembers(t.id)).filter((m) => m.suspended && m.status !== "deactivated").map((m) => ({ tenantId: t.id, slug: t.slug, orgName: t.name, userId: m.userId, name: m.name, email: m.email, suspended: m.suspended! }))))).flat();
    const requests = (await repo.table.query(REQ_PK)).map((r) => Recommission.parse(r)).filter((r) => !out.has(r.tenantId)).filter((r) => r.state === "open" || (r.closedAt && Date.now() - Date.parse(r.closedAt) < 30 * DAY_MS)).sort((a, b) => (a.state === b.state ? b.at.localeCompare(a.at) : a.state === "open" ? -1 : 1));
    return c.json({ orgs, accounts, requests });
  });

  // Set a request aside without lifting anything
  app.post("/recommissions/:tid/:rid/dismiss", async (c) => {
    check(can(who(c).actor, "manage_orgs", undefined));
    const row = await repo.table.get(REQ_PK, `${c.req.param("tid")}#${c.req.param("rid")}`);
    if (!row) fail(404, "not_found", "That request doesn't exist.");
    const r = Recommission.parse(row);
    await repo.table.write(closeOps(r, "dismissed", now()));
    return c.json({ ok: true });
  });

  // --- Inside the organization: the banner's request and its state ---

  // Open requests here, so the banner can say one is waiting. One about an account is for that person, the
  // organization's admins, and neon1, as the suspension itself is (domain notify.ts memberView)
  app.get("/t/:tid/recommission", async (c) => {
    const tid = c.get("tenant").id;
    const { user, actor } = who(c);
    const all = actor.operator || c.get("access") === "admin";
    const open = (await repo.table.query(REQ_PK, `${tid}#`)).map((r) => Recommission.parse(r)).filter((r) => r.state === "open" && (all || r.scope === "org" || r.userId === user.id));
    return c.json({ requests: open.map(({ id, scope, userId, userName, byName, at }) => ({ id, scope, userId, userName, byName, at })) });
  });

  // Ask super to recommission: your own account; an admin also a colleague's or the organization. One open
  // request per thing asked for; super hears by email
  app.post("/t/:tid/recommission", async (c) => {
    const t = c.get("tenant");
    const asker = c.get("member");
    const { user } = who(c);
    if (!asker) fail(403, "forbidden", "Only the organization's own people can ask.");
    const ask = await body(c, RecommissionAsk);
    const uid = ask.scope === "account" ? ask.userId ?? user.id : undefined;
    const target = uid ? await repo.getMember(t.id, uid) : undefined;
    if (!canAskRecommission(asker, { scope: ask.scope, userId: uid }, t, target)) fail(403, "forbidden", ask.scope === "org" ? "An admin can ask for the organization once it's suspended." : "You can ask for your own account; an admin can also ask for a colleague's.");
    // Read before the open requests, so of two asks at once only one can be first
    const mark = askedKey(t.id, uid);
    const left = await repo.table.get(mark.PK, mark.SK);
    const open = (await repo.table.query(REQ_PK, `${t.id}#`)).map((r) => Recommission.parse(r)).filter((r) => r.state === "open");
    const already = () => fail(409, "already_asked", "That's already been asked for. You'll hear back by email.");
    if (open.some((r) => r.scope === ask.scope && r.userId === uid)) already();
    const r: Recommission = { id: newId("rc"), tenantId: t.id, orgName: t.name, scope: ask.scope, ...(uid ? { userId: uid, userName: target!.name || target!.email } : {}), by: user.id, byName: user.name || user.email, reason: ask.reason, at: now(), state: "open" };
    const what = ask.scope === "org" ? t.name : uid === user.id ? "their account" : `${r.userName}'s account`;
    await repo.table.write([{ put: { ...mark, id: r.id, version: Number(left?.version ?? 0) + 1 }, guard: left ? { version: Number(left.version) } : { create: true } }, { put: { PK: REQ_PK, SK: `${t.id}#${r.id}`, ...r }, guard: { create: true } }, repo.auditOp({ tenantId: t.id, actorId: user.id, action: "recommission.requested", target: uid ?? t.id, summary: `${r.byName} asked to recommission ${what}: ${ask.reason.slice(0, 200)}` })]).catch((e) => { if (e instanceof ConflictError) already(); throw e; });
    // super hears at once, with the reason, the way assessment and call requests arrive; a failed email
    // leaves the request in Clients all the same
    const mail = factMail({
      kicker: "recommission request",
      title: `Recommission ${ask.scope === "org" ? t.name : r.userName}?`,
      sub: t.name,
      preheader: ask.reason.slice(0, 120),
      blocks: [["", ask.reason]],
      facts: [{ k: "Asked by", v: `${r.byName} (${user.email})` }, { k: "For", v: ask.scope === "org" ? "The organization" : uid === user.id ? "Their own account" : `${r.userName}'s account` }],
      action: { label: "Open Clients", url: `${k.cfg.publicUrl}/1NEON/all/clients` },
      why: "You're super in 1NEON, and someone suspended asked to be recommissioned.",
    });
    const subject = subjectOf("Recommission request", t.name);
    await alertNeon1(k.d, { testRun: testRun(k.cfg, t, user.email), severity: "important", title: `Recommission request: ${t.name}`, text: `${user.name || "Someone"} asked to recommission ${ask.scope === "org" ? "the organization" : uid === user.id ? "their own account" : `${r.userName}'s account`}.`, url: `${k.cfg.publicUrl}/1NEON/all/clients`, source: "recommission", to: [CONTACT_TO], mail: { subject, text: mail.text, html: mail.html, replyTo: user.email, as: "requests" } }).catch((e) => console.error(JSON.stringify({ level: "error", message: "recommission alert failed", tenant: t.id, error: String(e).slice(0, 200) })));
    return c.json({ request: r }, 201);
  });
}


/** The reminder before an inactivity suspension: to the organization's admins, with the date it happens */
export function dormantEmail(t: Tenant, when: string, url: string) {
  const mail = factMail({
    kicker: "account activity",
    title: `Sign in to keep ${t.name} active`,
    preheader: `Without a sign-in by ${when}, it's suspended.`,
    intro: ["Signing in is enough."],
    figure: { kind: "date", value: when, note: "Suspended if nobody signs in by then" },
    facts: [],
    action: { label: "Open 1NEON", url },
    why: "A suspension deletes nothing, and you can ask to recommission it any time.",
    more: ["Reply to this email to reach neon1."],
  });
  return { subject: subjectOf(`Sign in by ${when}`, t.name), ...mail };
}


/** The inactivity pass, at most once a day: reminders at INACTIVE_NOTICE_DAYS, then suspension (suspension.ts) */
// `only` runs the pass for one organization, test ones included, outside the daily claim: dev's test clock (clock.ts)
export async function sweepDormant(k: Pick<Kit, "repo" | "d" | "cfg">, at = new Date(), opts: PassOpts = {}) {
  const { repo, d, cfg } = k;
  // A pause stops the reminders and suspensions, and the quiet clock stands still through it
  if (await activePause(k)) return { noticed: 0, suspended: 0, paused: true };
  const pauses = await pauseSpans(k, at.toISOString());
  const pass = await takePass(repo, `DORMANT#${at.toISOString().slice(0, 10)}`, at, opts, { mails: true, keepDays: 3 });
  if (!pass) return { noticed: 0, suspended: 0, skipped: true };
  let noticed = 0, suspended = 0;
  const ts = at.toISOString();
  for await (let t of pass.each()) {
    // One organization's failure never holds up the others
    try {
      if (!dormantCovered(opts.only ? { ...t, test: false } : t)) continue;
      // dev's made-up sample organizations have nobody who can sign in there, so only organizations with a
      // reachable person (dev-guard.ts) are on the clock in dev
      if (isDev(cfg) && !(await repo.listMembers(t.id)).some((m) => !cfg.operatorEmails.includes(m.email.toLowerCase()) && neon1Only(cfg, m.email))) continue;
      if (await engaged(k, t)) continue;
      const last = await lastActive(k, t);
      // Activity since the last reminder: the reminders start again
      if (t.dormant && last > t.dormant.noticeAt) {
        const next: Tenant = { ...t, dormant: undefined, version: t.version + 1, updatedAt: ts };
        await repo.saveTenant(next, t.version);
        t = next;
      }
      const quiet = afterPauses(pauses, last, ts);
      const step = dormantStep((at.getTime() - Date.parse(quiet)) / DAY_MS, t.dormant?.notices ?? 0, t.dormant ? (at.getTime() - Date.parse(afterPauses(pauses, t.dormant.noticeAt, ts))) / DAY_MS : undefined);
      // A pause may have started while checking projects and activity
      if (step && await activePause(k)) break;
      if (step === "suspend") {
        const next = suspendOrg(t, { at: ts, why: "inactive" }, "system", ts);
        await repo.table.write([repo.tenantOp(next, { version: t.version }), repo.auditOp({ tenantId: t.id, actorId: "system", action: "access.suspended", target: t.id, summary: `${t.name} was suspended automatically: no activity for ${INACTIVE_DAYS} days` })]);
        suspended++;
        await noticeSuspension(k, "suspension-org-inactive", t.id, t.test);
        continue;
      }
      if (step !== "notice") continue;
      // The day it would be suspended: the limit, or a week after the last reminder if that comes later
      const left = INACTIVE_NOTICE_DAYS.length - (t.dormant?.notices ?? 0);
      const when = new Date(Math.max(Date.parse(quiet) + INACTIVE_DAYS * DAY_MS, at.getTime() + (left - 1 + INACTIVE_LAST_NOTICE_DAYS) * DAY_MS)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
      const mail = dormantEmail(t, when, `${cfg.publicUrl}/1NEON/o/${t.slug}`);
      const admins = (await repo.listMembers(t.id)).filter((m) => m.status === "joined" && m.access === "admin" && !m.suspended && !cfg.operatorEmails.includes(m.email.toLowerCase()));
      let accepted = 0;
      for (const m of admins) {
        try {
          await d.mailer.send(m.email, mail.subject, mail.text, mail.html, "hello@neon1.tech", undefined, undefined, "portal");
          accepted++;
        } catch (e) {
          console.error(JSON.stringify({ level: "error", message: "inactivity email refused", tenant: t.id, error: String(e).slice(0, 200) }));
        }
      }
      // The same reminder is tried again next pass if every send failed; nobody to tell still moves the clock on
      if (admins.length && !accepted) continue;
      // Saved over the organization as it is now, so an edit during the sends never loses the record of them
      const now = (await repo.getTenant(t.id)) ?? t;
      await repo.saveTenant({ ...now, dormant: { notices: (t.dormant?.notices ?? 0) + 1, noticeAt: ts }, version: now.version + 1, updatedAt: ts }, now.version);
      noticed++;
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "inactivity pass failed", tenant: t.id, error: String(e).slice(0, 200) }));
    }
  }
  return { noticed, suspended };
}
