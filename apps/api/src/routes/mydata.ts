// apps/api/src/routes/mydata.ts - A person's own data: a copy of what 1NEON holds about them, and asking neon1 to delete
// their account. The copy holds what they could open anyway, so it needs no more than a sign-in. Nothing is deleted
// from here: neon1 checks what the organization's records need, then does it by hand (docs/audit-model.md)


import { chatShown, chatVisibleTo, noticeSummary, type AuditEvent, type Member } from "@1neon/domain";
import { statement } from "@neon1llc/credits";
import { z } from "zod";
import { testRun } from "../dev-guard.ts";
import { deletionAskedEmail } from "../emails.ts";
import { CONTACT_TO } from "../lib/contact.ts";
import { accountOf } from "../lib/credits.ts";
import { listDevices } from "../lib/devices.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import { body, fail, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { offNow } from "../lib/off.ts";
import { keepUntilSent } from "../outbox.ts";


// Copies a day: each reads the whole history of every organization the person is in
const COPIES_A_DAY = 10;
// Lambda answers with 6 MB at the most. Past this, the oldest entries of the longest lists are left out, and it says so
const COPY_BYTES = 4_000_000;
// One request stands this long; neon1 answers within 30 days (Privacy)
const ASKED_DAYS = 30;
const DAY_MS = 24 * 3600 * 1000;

const COPIED = "data.copied";
const ASKED = "deletion.asked";

/** When this person's standing request to delete their account was made, if there is one */
export const deletionAsked = (events: { action: string; at: string }[]): string | undefined =>
  events.findLast((e) => e.action === ASKED && Date.now() - Date.parse(e.at) < ASKED_DAYS * DAY_MS)?.at;


// The other lists run oldest first
const NEWEST_FIRST = ["aiCredit", "devices", "refused"];

/** The copy within `most` bytes: the longest list loses its older half until it fits */
export function fitted<T extends { organizations: object[] }>(copy: T, most = COPY_BYTES): T & { shortened?: string } {
  const size = (x: unknown) => new TextEncoder().encode(JSON.stringify(x)).length;
  const lists = [copy, ...copy.organizations].flatMap((o) => Object.entries(o).filter(([k, v]) => k !== "organizations" && Array.isArray(v) && v.length).map(([k, v]) => ({ o: o as Record<string, unknown[]>, k, bytes: size(v) })));
  let total = size(copy);
  if (total <= most) return copy;
  while (total > most) {
    const big = lists.reduce((a, b) => (b.bytes > a.bytes ? b : a));
    const list = big.o[big.k]!;
    if (list.length < 2) break;
    big.o[big.k] = NEWEST_FIRST.includes(big.k) ? list.slice(0, Math.floor(list.length / 2)) : list.slice(Math.ceil(list.length / 2));
    const left = size(big.o[big.k]);
    total -= big.bytes - left;
    big.bytes = left;
  }
  return { ...copy, shortened: "Too much for one file, so the oldest entries are left out. Email hello@neon1.tech for the rest." };
}


export function mydataRoutes(app: App, k: Kit) {
  const { d, repo, cfg } = k;

  // What one person wrote, uploaded, and did in one organization, as they may see it today
  async function inOrganization(m: Member, operator: boolean) {
    const t = await repo.getTenant(m.tenantId);
    if (!t) return undefined;
    const org = { id: t.id, name: t.name, access: m.access, status: m.status, ...(m.joinedAt ? { joinedAt: m.joinedAt } : {}), ...(m.lastSeenAt ? { lastSeenAt: m.lastSeenAt } : {}) };
    // An organization that no longer opens for them is named and nothing more, as everywhere else
    if (m.status === "deactivated" || (!operator && (t.deletingAt || t.prospect?.deletingAt || t.status === "archived" || offNow(t.off) || offNow(m.off)))) return { ...org, closed: true };
    const projects = await repo.listProjects(t.id);
    const mine = (events: AuditEvent[]) => events.filter((e) => e.actorId === m.userId)
      .sort((a, b) => a.at.localeCompare(b.at))
      .map((e) => ({ at: e.at, action: e.action, summary: operator ? e.summary : noticeSummary(e.summary, false), ...(e.details ? { details: e.details } : {}) }));
    const [comments, files, chat, audit, access] = await Promise.all([
      Promise.all(projects.map(async (p) => (await repo.listProjectComments(t.id, p.id)).map((x) => ({ project: p.key, ...x })))).then((x) => x.flat()),
      Promise.all([undefined, ...projects].map(async (p) => (await repo.listDocs(t.id, p?.id)).map((x) => ({ project: p?.key, ...x })))).then((x) => x.flat()),
      repo.listAllChat(t.id),
      repo.listAllAudit(t.id),
      repo.listAllAccess(t.id),
    ]);
    return {
      ...org,
      comments: comments.filter((x) => x.authorId === m.userId).map(({ project, itemId, at, body: text }) => ({ project, itemId, at, text })).sort((a, b) => a.at.localeCompare(b.at)),
      // Their own messages, and a private conversation with neon1 from both sides
      chat: chat.filter((x) => (x.authorId === m.userId || x.privateWith === m.userId) && chatVisibleTo(x, m.userId, operator)).map((x) => chatShown(x, false)).map(({ at, authorName, body: text, privateWith }) => ({ at, from: authorName, text, ...(privateWith ? { private: true } : {}) })),
      // Files they last changed. The files themselves download from the organization
      files: files.filter((x) => x.updatedBy === m.userId).map(({ project, name, size, createdAt, updatedAt }) => ({ ...(project ? { project } : {}), name, size, createdAt, updatedAt })),
      activity: mine(audit),
      opened: mine(access),
    };
  }

  app.get("/me/export", async (c) => {
    const { user, actor, locked } = who(c);
    const day = now().slice(0, 10);
    if ((await repo.table.increment("COUNTER", `COPY#${user.id}#${day}`, 1, Math.floor(Date.now() / 1000) + 2 * 24 * 3600)) > COPIES_A_DAY) fail(429, "too_many", "That's a lot of copies in a day. Try again tomorrow.");
    // An unconfirmed operator reaches their own account and nothing about any organization
    const memberships = locked ? [] : await repo.membershipsOf(user.id);
    const [devices, security, refused, credit, ...organizations] = await Promise.all([
      listDevices(repo, user.id),
      repo.listSecurityEvents(user.id),
      repo.listOwnRefusals(user.id, 90),
      d.credits ? d.credits.ledger.history(accountOf(c)).then(statement) : [],
      ...memberships.map((m) => inOrganization(m, actor.operator)),
    ]);
    await repo.securityEvent(user.id, COPIED, "A copy of your data was downloaded", 90);
    c.header("cache-control", "no-store");
    const { version: _, ...profile } = user;
    return c.json(fitted({ madeAt: now(), profile, devices, security, refused, aiCredit: credit, organizations: organizations.filter((o) => o !== undefined) }));
  });

  app.post("/me/deletion-request", async (c) => {
    const { user } = who(c);
    const { note } = await body(c, z.object({ note: z.string().trim().max(1000).default("") }).strict());
    if (deletionAsked(await repo.listSecurityEvents(user.id))) fail(409, "already_asked", "You've already asked. neon1 will answer by email.");
    // Asked again and again at once, before the first is recorded
    if ((await repo.table.increment("COUNTER", `DELETION#${user.id}#${now().slice(0, 10)}`, 1, Math.floor(Date.now() / 1000) + 2 * 24 * 3600)) > 3) fail(429, "too_many", "Email hello@neon1.tech instead.");
    const orgs = (await Promise.all((await repo.membershipsOf(user.id)).filter((m) => m.status !== "deactivated").map(async (m) => ({ m, t: await repo.getTenant(m.tenantId) })))).filter((x) => x.t);
    const mail = factMail({
      kicker: "deletion request",
      title: "Delete a 1NEON account",
      sub: user.email,
      preheader: `${user.name || user.email} asked neon1 to delete their account.`,
      ...(note ? { blocks: [["", note]] as [string, string][] } : {}),
      facts: [{ k: "Account", v: `${user.name ? `${user.name}, ` : ""}${user.email}` }, { k: "Organizations", v: orgs.map(({ m, t }) => `${t!.name} (${m.access})`).join(", ") || "None" }, { k: "Answer by", v: new Date(Date.now() + ASKED_DAYS * DAY_MS).toISOString().slice(0, 10) }],
      action: { label: "Open Clients", url: `${cfg.publicUrl}/1NEON/all/clients` },
      why: "Someone asked from their 1NEON profile. Nothing is deleted until neon1 does it.",
    });
    // Saved before it's sent, so a request is never lost to a failed email
    await keepUntilSent({ ...d, repo }, { testRun: testRun(cfg, orgs[0]?.t, user.email), severity: "important", title: "Account deletion request", text: "Someone asked neon1 to delete their 1NEON account. The details come by email.", url: `${cfg.publicUrl}/1NEON/all/clients`, source: "deletion", to: [CONTACT_TO], mail: { subject: subjectOf("Account deletion request", user.email, 90), text: mail.text, html: mail.html, replyTo: user.email, as: "requests" } });
    await repo.securityEvent(user.id, ASKED, "You asked neon1 to delete your account");
    const told = deletionAskedEmail({ email: user.email, zone: user.timeZone });
    await d.mailer.send(user.email, told.subject, told.text, told.html, told.replyTo, undefined, undefined, told.as).catch((e) => console.error(JSON.stringify({ level: "error", message: "deletion confirmation not sent", error: (e as Error).name })));
    return c.json({ askedAt: now() }, 201);
  });
}
