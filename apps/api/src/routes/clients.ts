// apps/api/src/routes/clients.ts - super's Clients and Settings in All clients (docs/clients.md): every
// organization as one row, a keyword search inside each, tags, turning an organization or one account off and
// on, timed ends for suspensions and turn-offs, bulk actions, the 1NEON-wide pause, and GET /status for the
// sign-in page, neon1.tech, and the admin console. Every change needs a confirmed session (manage_orgs) and
// writes an audit event in the organization it touched.


import { AccessInput, BulkInput, InvoiceFields, TIMERS, accessOf, can, cleanTags, endedSpans, invoiceSearch, invoiceTotal, isClosed, stagesFor, isOwnOrg, kindOf, memberAccessOf, money, pauseOn, pauseText, suspensionOf, type AuditEvent, type ClientHit, type ClientRow, type Item, type Member, type Project, type Pause, type ServiceStatus, type Tenant } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { takePass, type PassOpts } from "../lib/pass.ts";
import { body, check, fail, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { PAUSE_ROW, forgetPause, readEndedSpans, readPause } from "../lib/pause.ts";
import type { WriteOp } from "../store/types.ts";
import { lastActive } from "./suspensions.ts";
import { SIGNUP_SWITCH, signupOpen } from "./signup.ts";


// Recommission requests share one partition; dates read as YYYY-MM-DD or a short until phrase
const REQ_PK = "RECOMMISSION";
const today = () => new Date().toISOString().slice(0, 10);
const until = (s?: string) => (s ? ` until ${new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" })}` : "");


/** The public status: the pause in force and whether free sign-up is open */
async function serviceStatus(k: Pick<Kit, "repo" | "cfg">): Promise<ServiceStatus> {
  const p = await readPause(k);
  return {
    pause: pauseOn(p) ? { at: p.at, note: pauseText(p), ...(p.until ? { until: p.until } : {}) } : null,
    signup: (await signupOpen(k)) ? "open" : "paused",
  };
}


/** One organization's row in Clients */
async function rowOf(k: Kit, t: Tenant, asks: Map<string, number>): Promise<ClientRow> {
  const { repo, cfg } = k;
  const [members, projects, audit, last] = await Promise.all([repo.listMembers(t.id), repo.listProjects(t.id), repo.listAudit(t.id, 300), lastActive(k, t)]);
  const live = projects.filter((p) => !p.deletedAt && !p.archived);
  const open = live.filter((p) => !p.ended && !isClosed(stagesFor(t, p), p.stageId));
  const late = (p: (typeof open)[number]) => Boolean(p.targetDate && p.targetDate < today());
  const people = members.filter((m) => m.status !== "deactivated" && !cfg.operatorEmails.includes(m.email.toLowerCase()));
  const joined = people.map((m) => m.joinedAt).filter(Boolean).sort() as string[];
  const promoted = audit.find((e) => e.action === "prospect.promoted")?.at;
  const s = suspensionOf(t);
  const access = accessOf(t);
  return {
    id: t.id, slug: t.slug, name: t.name, clientId: t.clientId, kind: kindOf(t), tags: t.tags ?? [], ...(t.standing ? { showcase: true } : {}),
    access,
    ...(access === "off" ? { accessNote: t.off!.note, accessUntil: t.off!.until } : access === "suspended" ? { accessNote: s?.note, accessUntil: s?.until } : {}),
    createdAt: t.createdAt,
    ...(t.prospect ? { freeSince: t.prospect.since } : {}),
    // A client from the start became one when it was made; a promoted one, at its promotion
    ...(!t.prospect ? { clientSince: promoted ?? t.createdAt } : {}),
    ...(joined[0] ? { firstJoinedAt: joined[0] } : {}),
    lastActive: last,
    people: people.map((m) => ({ userId: m.userId, name: m.name, email: m.email, access: m.access, status: m.status, state: memberAccessOf(m), invitedAt: m.invitedAt, ...(m.joinedAt ? { joinedAt: m.joinedAt } : {}), ...(m.lastSeenAt ? { lastSeenAt: m.lastSeenAt } : {}), ...((m.off?.until ?? m.suspended?.until) ? { until: m.off?.until ?? m.suspended?.until } : {}) })),
    alerts: { red: open.filter((p) => p.health === "off_track" || late(p)).length, amber: open.filter((p) => p.health === "at_risk" && !late(p)).length, neon1: asks.get(t.id) ?? 0 },
    projects: live.length,
    kept: Boolean(t.keptAt),
    held: Boolean(t.prospect?.heldAt),
  };
}


/** The words around a match, about 120 characters, on one line */
function snippet(text: string, at: number, len: number) {
  const flat = text.replace(/\s+/g, " ");
  const i = Math.max(0, at - 50);
  const out = flat.slice(i, i + 120).trim();
  return `${i > 0 ? "…" : ""}${out}${i + 120 < flat.length ? "…" : ""}`.slice(0, 140 + len);
}

/** Up to three places inside one organization where the words appear, best first: an invoice asked for by number,
 * then names, work, and activity */
async function searchOrg(k: Kit, t: Tenant, q: string): Promise<ClientHit[]> {
  const { repo } = k;
  const needle = q.toLowerCase();
  const hits: ClientHit[] = [];
  const look = (id: string, where: string, text: string | undefined, href?: string) => {
    if (!text || hits.length >= 3 || hits.some((h) => h.id === id)) return;
    const at = text.toLowerCase().indexOf(needle);
    if (at >= 0) hits.push({ id, where, text: snippet(text, at, q.length), ...(href ? { href } : {}) });
  };
  const base = `/o/${t.slug}`;
  const [members, projects] = await Promise.all([repo.listMembers(t.id), repo.listProjects(t.id)]);
  const live = projects.filter((p) => !p.deletedAt);
  let read: Promise<{ p: Project; items: Item[] }[]> | undefined;
  const work = () => (read ??= Promise.all(live.map(async (p) => ({ p, items: await repo.listItems(t.id, p.id) }))));
  const asked = invoiceSearch(q);
  if (asked) {
    for (const { p, items } of await work()) {
      for (const i of items) {
        const number = i.kind === "invoice" ? String(i.fields.number ?? "") : "";
        if (!number || hits.length >= 3 || !asked(number)) continue;
        const f = InvoiceFields.parse(i.fields);
        const state = i.status === "void" || i.status === "paid" ? ` · ${i.status}` : "";
        hits.push({ id: `i:${i.id}`, where: `${p.key} ${f.type === "credit" ? "credit" : "invoice"}`, text: `${number} · ${money(Math.abs(invoiceTotal(f)))}${state}`, href: `${base}/projects/${p.key}/invoices/${i.id}` });
      }
    }
  }
  look(`${t.id}:name`, "Name", `${t.name} ${t.clientId} ${(t.tags ?? []).join(" ")} ${t.place ?? ""}`);
  for (const m of members) look(`m:${m.userId}`, "Person", `${m.name} ${m.email} ${m.title}`.trim(), `${base}/people`);
  for (const p of live) look(`p:${p.id}`, "Project", `${p.key} ${p.name}. ${p.summary}`, `${base}/projects/${p.key}`);
  if (hits.length < 3) {
    const per = await Promise.all((await work()).map(async (w) => ({ ...w, pages: await repo.listPages(t.id, w.p.id), docs: await repo.listDocs(t.id, w.p.id) })));
    for (const { p, items, pages, docs } of per) {
      for (const i of items) look(`i:${i.id}`, `${p.key} item`, `${i.title}. ${i.body}`, `${base}/projects/${p.key}?item=${i.id}`);
      for (const g of pages) look(`g:${g.id}`, `${p.key} page`, `${g.title}. ${g.text}`, `${base}/projects/${p.key}`);
      for (const d of docs) look(`d:${d.id}`, `${p.key} file`, d.name, `${base}/documents`);
    }
    for (const d of await repo.listDocs(t.id, undefined)) look(`d:${d.id}`, "File", d.name, `${base}/documents`);
  }
  if (hits.length < 3) for (const e of await repo.listAudit(t.id, 300)) look(`a:${e.id}`, "Activity", e.summary);
  return hits;
}


// Public service status, then neon1's client list, access switches, bulk actions and platform pause
export function clientRoutes(app: App, k: Kit) {
  // Public: whether 1NEON is paused and sign-up is open. Registered ahead of the CSRF and sign-in layers (app.ts)
  // so the site and the admin console can read it; cached briefly at the edge
  app.get("/status", async (c) => {
    const s = await serviceStatus(k);
    return c.json(s, 200, { "cache-control": "public, max-age=30" });
  });
}


/** The signed-in routes, registered with the operator's others */
export function clientAdminRoutes(app: App, k: Kit) {
  const { repo, cfg } = k;
  const readAll = (c: Context<Env>) => check(can(who(c).actor, "read", undefined, "all"));
  const manage = (c: Context<Env>) => check(can(who(c).actor, "manage_orgs", undefined));
  const withTest = (c: Context<Env>) => c.req.query("test") === "1";

  /** The organizations Clients covers: every one but neon1's own and those whose admins removed neon1; test ones on request */
  async function covered(c: Context<Env>) {
    return (await repo.listTenants()).filter((t) => t.status === "active" && !isOwnOrg(t.slug) && !t.neon1Out && (withTest(c) || !t.test));
  }

  /** Open recommission requests by organization: the accent count on each row */
  async function asksBy() {
    const out = new Map<string, number>();
    for (const r of await repo.table.query(REQ_PK)) if (r.state === "open") out.set(String(r.tenantId), (out.get(String(r.tenantId)) ?? 0) + 1);
    return out;
  }

  app.get("/clients", async (c) => {
    readAll(c);
    const [tenants, asks] = await Promise.all([covered(c), asksBy()]);
    const rows = await Promise.all(tenants.map((t) => rowOf(k, t, asks)));
    const tags = [...new Set(rows.flatMap((r) => r.tags))].sort();
    return c.json({ clients: rows.sort((a, b) => a.name.localeCompare(b.name)), tags });
  });

  // Keyword search inside every organization's data. Two letters at the least
  app.get("/clients/search", async (c) => {
    readAll(c);
    const q = (c.req.query("q") ?? "").trim().slice(0, 80);
    if (q.length < 2) return c.json({ hits: {} });
    const tenants = await covered(c);
    const hits: Record<string, ClientHit[]> = {};
    // Eight organizations at a time keeps the table well inside its read rate
    for (let i = 0; i < tenants.length; i += 8) {
      const part = await Promise.all(tenants.slice(i, i + 8).map(async (t) => [t.id, await searchOrg(k, t, q)] as const));
      for (const [id, h] of part) if (h.length) hits[id] = h;
    }
    return c.json({ hits });
  });

  /** The organization named by :tid, for a change */
  async function org(c: Context<Env>, tid = c.req.param("tid")!) {
    manage(c);
    const t = await repo.getTenant(tid);
    if (!t) fail(404, "not_found", "That organization doesn't exist.");
    return t;
  }
  const guardOwn = (t: Tenant) => { if (isOwnOrg(t.slug)) fail(409, "own_org", "neon1's own organization can't be turned off or suspended."); };

  /** One organization's next state and its audit event, as write operations */
  const change = (c: Context<Env>, t: Tenant, next: Tenant, action: string, summary: string, details?: string[]): WriteOp[] => [
    repo.tenantOp({ ...next, version: t.version + 1, updatedAt: now(), updatedBy: who(c).user.id }, { version: t.version }),
    repo.auditOp({ tenantId: t.id, actorId: who(c).user.id, action, target: t.id, summary, ...(details?.length ? { details } : {}) }),
  ];

  // Tags and the test switch. A test organization carries the "test" tag too, and the tag alone doesn't make one
  app.patch("/orgs/:tid/meta", async (c) => {
    const t = await org(c);
    const input = await body(c, z.object({ tags: z.array(z.string().max(40)).max(20).optional(), test: z.boolean().optional() }));
    let tags = input.tags ? cleanTags(input.tags) : t.tags ?? [];
    const test = input.test ?? t.test ?? false;
    if (input.test === true && !tags.includes("test")) tags = cleanTags(["test", ...tags]);
    if (input.test === false) tags = tags.filter((x) => x !== "test");
    if (test && isOwnOrg(t.slug)) fail(409, "own_org", "neon1's own organization can't be a test organization.");
    const next: Tenant = { ...t, tags: tags.length ? tags : undefined, test: test || undefined };
    const details = [
      ...tags.filter((x) => !(t.tags ?? []).includes(x)).map((x) => `tag ${x} added`),
      ...(t.tags ?? []).filter((x) => !tags.includes(x)).map((x) => `tag ${x} removed`),
      ...(Boolean(t.test) !== test ? [test ? "marked as a test organization" : "no longer a test organization"] : []),
    ];
    if (!details.length) return c.json(t);
    await repo.table.write(change(c, t, next, "org.tagged", `${t.name}'s tags changed`, details));
    return c.json({ ...next, version: t.version + 1 });
  });

  // The note and end date are optional, so nothing sent means neither. Anything sent has to be right: a mistyped end
  // date would otherwise turn someone off for good
  const offInput = async (c: Context<Env>): Promise<z.infer<typeof AccessInput>> => ((await c.req.text()).trim() ? body(c, AccessInput) : {});

  // Turn an organization off: nobody but super opens it until it's turned on or `until` passes
  app.post("/orgs/:tid/off", async (c) => {
    const t = await org(c);
    guardOwn(t);
    if (t.off) fail(409, "already", `${t.name} is already off.`);
    const { note, until: end } = await offInput(c);
    if (end && end <= now()) fail(400, "until", "Pick a date in the future.");
    await repo.table.write(change(c, t, { ...t, off: { at: now(), by: who(c).user.id, ...(note ? { note } : {}), ...(end ? { until: end } : {}) } }, "access.off", `${t.name} was turned off${until(end)}`));
    return c.json({ ok: true });
  });

  app.post("/orgs/:tid/on", async (c) => {
    const t = await org(c);
    if (!t.off) fail(409, "not_off", `${t.name} isn't off.`);
    await repo.table.write(change(c, t, { ...t, off: undefined, reopenedAt: now() }, "access.on", `${t.name} was turned back on`));
    return c.json({ ok: true });
  });

  /** One account in an organization, never super's */
  async function account(c: Context<Env>, t: Tenant) {
    const m = await repo.getMember(t.id, c.req.param("uid")!);
    if (!m || m.status === "deactivated") fail(404, "not_found", "That person isn't in this organization.");
    if (cfg.operatorEmails.includes(m.email.toLowerCase())) fail(409, "super", "super can't be turned off.");
    return m;
  }
  const saveMember = (c: Context<Env>, t: Tenant, m: Member, next: Member, action: string, summary: string) =>
    repo.table.write([
      // Turning someone off in a free account voids the closing notices already sent, so what follows is a fresh one
      ...(t.prospect && (next.off || next.suspended) ? [repo.tenantOp({ ...t, prospect: { ...t.prospect, notices: undefined, noticeAt: undefined, warnedAt: undefined }, version: t.version + 1, updatedAt: now() }, { version: t.version })] : []),
      repo.memberOp({ ...next, version: m.version + 1, updatedAt: now(), updatedBy: who(c).user.id }, { version: m.version }), repo.auditOp({ tenantId: t.id, actorId: who(c).user.id, action, target: m.userId, summary })]);

  app.post("/orgs/:tid/members/:uid/off", async (c) => {
    const t = await org(c);
    const m = await account(c, t);
    if (m.off) fail(409, "already", `${m.name || m.email} is already off.`);
    const { note, until: end } = await offInput(c);
    if (end && end <= now()) fail(400, "until", "Pick a date in the future.");
    await saveMember(c, t, m, { ...m, off: { at: now(), by: who(c).user.id, ...(note ? { note } : {}), ...(end ? { until: end } : {}) } }, "account.off", `${m.name || m.email} was turned off${until(end)}`);
    return c.json({ ok: true });
  });

  app.post("/orgs/:tid/members/:uid/on", async (c) => {
    const t = await org(c);
    const m = await account(c, t);
    if (!m.off) fail(409, "not_off", `${m.name || m.email} isn't off.`);
    await saveMember(c, t, m, { ...m, off: undefined }, "account.on", `${m.name || m.email} was turned back on`);
    return c.json({ ok: true });
  });

  // Several organizations at once: each is its own change, so one refusal leaves the rest done. The answer
  // says which were done and why any weren't
  app.post("/clients/bulk", async (c) => {
    manage(c);
    const input = await body(c, BulkInput);
    if (input.until && input.until <= now()) fail(400, "until", "Pick a date in the future.");
    const tags = cleanTags(input.tags ?? []);
    if ((input.action === "tag" || input.action === "untag") && !tags.length) fail(400, "tags", "Name a tag.");
    const by = who(c).user.id;
    const done: string[] = [];
    const skipped: { id: string; name: string; why: string }[] = [];
    for (const tid of [...new Set(input.ids)]) {
      const t = await repo.getTenant(tid);
      if (!t) { skipped.push({ id: tid, name: tid, why: "doesn't exist" }); continue; }
      const skip = (why: string) => skipped.push({ id: t.id, name: t.name, why });
      if (input.action !== "tag" && input.action !== "untag" && isOwnOrg(t.slug)) { skip("is neon1's own"); continue; }
      if (t.prospect?.deletingAt || t.deletingAt) { skip("is being deleted"); continue; }
      let ops: WriteOp[] | undefined;
      const at = now();
      if (input.action === "tag" || input.action === "untag") {
        const have = t.tags ?? [];
        const next = input.action === "tag" ? cleanTags([...have, ...tags]) : have.filter((x) => !tags.includes(x));
        const added = next.filter((x) => !have.includes(x)), removed = have.filter((x) => !next.includes(x));
        if (!added.length && !removed.length) { skip(input.action === "tag" ? "already has it" : "doesn't have it"); continue; }
        ops = change(c, t, { ...t, tags: next.length ? next : undefined }, "org.tagged", `${t.name}'s tags changed`, [...added.map((x) => `tag ${x} added`), ...removed.map((x) => `tag ${x} removed`)]);
      } else if (input.action === "off") {
        if (t.off) { skip("is already off"); continue; }
        ops = change(c, t, { ...t, off: { at, by, ...(input.note ? { note: input.note } : {}), ...(input.until ? { until: input.until } : {}) } }, "access.off", `${t.name} was turned off${until(input.until)}`);
      } else if (input.action === "suspend") {
        if (suspensionOf(t)) { skip("is already suspended"); continue; }
        const s = { at, why: "super" as const, by, ...(input.note ? { note: input.note } : {}), ...(input.until ? { until: input.until } : {}) };
        const prospect = t.prospect ? { ...t.prospect, suspendedAt: at } : undefined;
        ops = change(c, t, { ...t, suspended: s, dormant: undefined, ...(prospect ? { prospect } : {}) }, "access.suspended", `${t.name} was suspended${until(input.until)}`);
      } else {
        // Open: lifts a turn-off and a suspension alike
        if (accessOf(t) === "open") { skip("is already open"); continue; }
        const prospect = t.prospect ? { ...t.prospect, suspendedAt: undefined } : undefined;
        ops = [
          ...change(c, t, { ...t, off: undefined, suspended: undefined, ...(t.off ? { reopenedAt: at } : {}), ...(prospect ? { prospect } : {}) }, t.off ? "access.on" : "access.recommissioned", t.off ? `${t.name} was turned back on` : `${t.name} was recommissioned`),
          { put: { PK: `T#${t.id}`, SK: "ACTIVE", at }, guard: { always: true } },
        ];
      }
      try {
        await repo.table.write(ops);
        done.push(t.id);
      } catch {
        skip("changed at the same moment; try again");
      }
    }
    return c.json({ done, skipped });
  });

  // Settings: the pause, sign-up, and every timer with where it's stated
  app.get("/platform", async (c) => {
    readAll(c);
    const [pause, open, row] = await Promise.all([readPause(k), signupOpen(k), repo.table.get(SIGNUP_SWITCH.PK, SIGNUP_SWITCH.SK)]);
    return c.json({ pause: pauseOn(pause) ? pause : null, signup: { open, configured: Boolean(cfg.signup), paused: Boolean(row?.paused) }, timers: TIMERS });
  });

  // Pause or resume 1NEON. Every organization's activity records it, so its people can see when and why
  app.put("/platform/pause", async (c) => {
    manage(c);
    const input = await body(c, z.object({ on: z.boolean(), note: z.string().trim().max(400).optional(), until: z.string().datetime().optional() }));
    if (input.on && input.until && input.until <= now()) fail(400, "until", "Pick a time in the future.");
    const was = await readPause(k);
    const at = now();
    // A change to a pause in force keeps its start; one that ends, or ran out, is kept for the clocks to leave out
    forgetPause();
    const [cur, ended] = [await readPause(k), await readEndedSpans(k)];
    const running = pauseOn(cur) ? cur : undefined;
    const spans = input.on && running ? ended : endedSpans(ended, cur, at);
    const pause: Pause | undefined = input.on ? { at: running?.at ?? at, by: who(c).user.id, ...(input.note ? { note: input.note } : {}), ...(input.until ? { until: input.until } : {}) } : undefined;
    await repo.table.write([{ put: { ...PAUSE_ROW, ...(pause ? { pause } : {}), spans, at, by: who(c).user.id }, guard: { always: true } }]);
    forgetPause();
    // One line in neon1's own activity; client activity stays theirs
    const own = (await repo.listTenants()).find((t) => isOwnOrg(t.slug));
    if (own && (input.on || pauseOn(was))) await repo.table.write([repo.auditOp({ tenantId: own.id, actorId: who(c).user.id, action: input.on ? "platform.paused" : "platform.resumed", target: "1NEON", summary: input.on ? `1NEON was paused${until(input.until)}` : "1NEON was resumed" })]);
    return c.json(await serviceStatus(k));
  });
}


/** The hourly pass: suspensions and turn-offs whose end has come are lifted */
export async function liftDue(k: Pick<Kit, "repo">, at = new Date(), opts: PassOpts = {}) {
  const { repo } = k;
  // One organization on its test clock (clock.ts): no hourly claim, and no read of every organization
  const pass = await takePass(repo, `LIFT#${at.toISOString().slice(0, 13)}`, at, opts);
  if (!pass) return { lifted: 0, skipped: true };
  const ts = at.toISOString();
  let lifted = 0;
  const audit = (tid: string, action: string, target: string, summary: string) => repo.auditOp({ tenantId: tid, actorId: "system", action, target, summary } satisfies Omit<AuditEvent, "id" | "at">);
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    const offDue = Boolean(t.off?.until && Date.parse(t.off.until) <= at.getTime());
    const suspDue = Boolean(t.suspended?.until && Date.parse(t.suspended.until) <= at.getTime());
    if (offDue || suspDue) {
      const prospect = suspDue && t.prospect ? { ...t.prospect, suspendedAt: undefined } : t.prospect;
      const next: Tenant = { ...t, ...(offDue ? { off: undefined, reopenedAt: ts } : {}), ...(suspDue ? { suspended: undefined } : {}), ...(prospect ? { prospect } : {}), version: t.version + 1, updatedAt: ts, updatedBy: "system" };
      const ops: WriteOp[] = [repo.tenantOp(next, { version: t.version })];
      if (offDue) ops.push(audit(t.id, "access.on", t.id, `${t.name} was turned back on, as set`));
      if (suspDue) ops.push(audit(t.id, "access.recommissioned", t.id, `${t.name} was recommissioned, as set`), { put: { PK: `T#${t.id}`, SK: "ACTIVE", at: ts }, guard: { always: true } });
      await repo.table.write(ops).then(() => { lifted++; }, () => undefined);
    }
    for (const m of await repo.listMembers(t.id)) {
      const mOff = Boolean(m.off?.until && Date.parse(m.off.until) <= at.getTime());
      const mSusp = Boolean(m.suspended?.until && Date.parse(m.suspended.until) <= at.getTime());
      if (!mOff && !mSusp) continue;
      const next: Member = { ...m, ...(mOff ? { off: undefined } : {}), ...(mSusp ? { suspended: undefined } : {}), version: m.version + 1, updatedAt: ts, updatedBy: "system" };
      const who = m.name || m.email;
      await repo.table.write([repo.memberOp(next, { version: m.version }), ...(mOff ? [audit(t.id, "account.on", m.userId, `${who} was turned back on, as set`)] : []), ...(mSusp ? [audit(t.id, "account.recommissioned", m.userId, `${who} was recommissioned, as set`)] : [])]).then(() => { lifted++; }, () => undefined);
    }
  }
  // Timed pauses expire on read. Only Settings writes the pause row, so this pass
  // cannot overwrite a new pause while tidying up the old one.
  return { lifted };
}

