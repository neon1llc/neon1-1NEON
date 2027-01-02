// apps/api/src/routes/reminders.ts - Email while a client's decision holds up the work: one when it's
// ready (unless a notice already said so), then on business days 3 and 7, all of a person's pending
// decisions in one message, at most one an hour. neon1 is told with the second reminder, to follow up.

import { isDev, testActor } from "../dev-guard.ts";
import {
  InvoiceFields, REMIND_BUSINESS_DAYS, askedToDecide, businessDaysBetween, dateIn, invoiceState, isOver, isOwnOrg, isProspect, money, projectDecisions, signatureDecision, stagesFor, suspensionOf, todayIn, lateOn, wants,
  type ClientDecision, type DuePart, type Item, type Project, type Tenant,
  longDay,
} from "@1neon/domain";
import type { Kit } from "../lib/kit.ts";
import { ConflictError } from "../store/types.ts";
import { alertNeon1 } from "../lib/alert.ts";
import { orgWork, type OrgWork } from "../lib/orgwork.ts";
import { remindKey } from "../lib/remind-key.ts";
import { takePass, type PassOpts } from "../lib/pass.ts";
import { offNow } from "../lib/off.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import type { SenderKind } from "../mail.ts";
import { activePause, pauseSpans } from "../lib/pause.ts";
import { heldByPause, resumedAt } from "../charges.ts";
import { inSendingHours } from "../lib/time.ts";
import { NAME_ONE } from "../lib/optionsmail.ts";

// Each organization's reminder state lives in this one row
const ROW = "REMIND#decisions";
// A decision already older than this when first seen starts its clock now, with no first email
const FRESH_MS = 24 * 60 * 60 * 1000;

// `told` holds who has heard that it's waiting, so someone named later hears too
interface State { since: string; told: string[]; sent: number; alerted?: boolean }
interface Waiting extends ClientDecision { people?: { userId: string; role: string }[] }

// Decisions waiting across the organization's open projects, with each project's people
async function waitingIn(work: OrgWork, t: Tenant, today: string): Promise<Waiting[]> {
  const out: Waiting[] = [];
  for (const p of work.projects) {
    // Nothing is waited for on a project that closed or ended
    if (p.archived || isOver(p, stagesFor(t, p))) continue;
    for (const d of projectDecisions(p, [...await work.items(p.id)], today)) out.push({ ...d, people: p.people });
  }
  const sign = signatureDecision(t, out);
  return sign ? [sign, ...out] : out;
}

/** The one email a person gets: every decision waiting on them */
export function decisionEmail(t: Tenant, list: ClientDecision[], reminder: boolean, portal: string, unnamed = false) {
  // The signature an approval needs isn't a decision of its own, as Home counts them
  const sign = list.find((d) => d.kind === "sign"), rest = list.filter((d) => d !== sign), n = rest.length || 1;
  const one = list.length === 1 ? list[0]! : undefined, title = rest.length === 1 ? rest[0]! : one;
  const home = `${portal}o/${t.slug}`;
  const url = (d: ClientDecision) => (d.projectKey ? `${home}/projects/${d.projectKey}` : `${home}/agreement`);
  // The subject keeps its words; the headline counts what is waiting
  const kind = reminder ? "Still waiting on you" : "Your decision is needed";
  const mail = factMail({
    kicker: reminder ? "reminder" : "decision",
    title: !rest.length ? "Your signature is needed" : n === 1 ? "1 decision is waiting on you" : `${n} decisions are waiting on you`,
    sub: t.name,
    preheader: title ? `${title.title}${title.projectKey ? `, ${title.projectKey}` : ""}.` : `${n} decisions are waiting.`,
    intro: [n === 1 ? "The work waits for it." : "The work waits for them.", ...(sign && rest.length ? ["Sign the service agreement first. An option can't be approved without it."] : []), ...(unnamed ? [NAME_ONE] : [])],
    figure: { kind: "list", rows: list.map((d) => ({ tag: d.projectKey ?? "Agreement", mono: Boolean(d.projectKey), v: d.title, href: url(d) })) },
    facts: [],
    action: { label: one ? (sign ? "Sign in 1NEON" : "Decide in 1NEON") : "See what needs you", url: one ? url(one) : `${home}/workspace` },
    why: unnamed ? `You're an admin of ${t.name} on 1NEON.` : `You decide for ${t.name} on 1NEON.`,
    settingsUrl: `${portal}me#notifications`,
    more: ["Reply to this email to reach neon1."],
  });
  return { subject: subjectOf(!rest.length && !reminder ? "Your signature is needed" : kind, title ? `${title.projectKey ? `${title.projectKey} ` : ""}${title.title}` : t.name), ...mail, as: "portal" as SenderKind, replyTo: "hello@neon1.tech" };
}

/** The reminder pass, at most once an hour */
// `only` runs the pass for one organization, test ones included, outside the daily claim: dev's test clock (clock.ts)
export async function sweepDecisionReminders(k: Pick<Kit, "repo" | "d" | "cfg">, at = new Date(), opts: PassOpts = {}) {
  const { repo, d, cfg } = k;
  // Clients can't act while 1NEON is paused, so nothing asks them to
  if (await activePause(k)) return { sent: 0, alerted: 0, paused: true };
  const pass = await takePass(repo, `REMIND#${at.toISOString().slice(0, 13)}`, at, opts, { mails: true });
  if (!pass) return { sent: 0, alerted: 0, skipped: true };
  let sent = 0, alerted = 0;
  const portal = `${cfg.publicUrl}/1NEON/`;
  const one = async (t: Tenant) => {
    const today = todayIn(t.timeZone, at);
    // Most organizations have nothing waiting, which a kept copy can say. People are only asked on what stands now
    let list = await waitingIn(await orgWork(repo, t.id), t, today);
    if (list.length) list = await waitingIn(await orgWork(repo, t.id, { fresh: true }), t, today);
    const row = await repo.table.get(`T#${t.id}`, ROW);
    if (!list.length) {
      // Everything is answered: the reminders stop, and a later decision starts its own clock
      if (row) await repo.table.write([{ delete: { PK: `T#${t.id}`, SK: ROW } }]);
      return;
    }
    // Someone turned off isn't asked, nor marked as told, so they hear once they're back
    const members = (await repo.listMembers(t.id)).filter((m) => !offNow(m.off) && !suspensionOf(t, m) && !cfg.operatorEmails.includes(m.email.toLowerCase()));
    // Who is asked about each decision. The signature goes to a named decision maker who is an admin, else the first admin
    const admins = members.filter((m) => m.access === "admin");
    const asked = new Map(list.map((x) => {
      if (x.kind !== "sign") return [x.key, askedToDecide(members, x.people ?? [])] as const;
      const who = askedToDecide(admins, list.flatMap((y) => y.people ?? []));
      return [x.key, { named: true, ids: who.ids.length ? who.ids : askedToDecide(admins, []).ids }] as const;
    }));
    const before = (row?.items ?? {}) as Record<string, State>;
    const next: Record<string, State> = {};
    for (const x of list) {
      const fresh = at.getTime() - Date.parse(x.since) < FRESH_MS;
      // A proposal's own notice tells whoever is asked when it's issued
      const kept = before[x.key];
      // A record without `told` counts as told, so nobody hears the same news twice
      next[x.key] = kept ? { ...kept, told: kept.told ?? asked.get(x.key)!.ids } : { since: fresh ? x.since : at.toISOString(), told: x.kind === "choose" || !fresh ? asked.get(x.key)!.ids : [], sent: 0 };
    }
    const open = inSendingHours(at, t.timeZone);
    // The reminder each decision is due now, if any; a late pass sends one, never two together
    const due = new Map<string, number>();
    for (const x of list) {
      const s = next[x.key]!;
      const age = businessDaysBetween(dateIn(s.since, t.timeZone), today);
      const step = REMIND_BUSINESS_DAYS.filter((n) => age >= n).length;
      if (open && step > s.sent) due.set(x.key, step);
    }
    const tried = new Set<string>(), reached = new Set<string>();
    for (const m of members) {
      const mine = list.filter((x) => asked.get(x.key)!.ids.includes(m.userId));
      const now = mine.filter((x) => due.has(x.key) || !next[x.key]!.told.includes(m.userId));
      if (!now.length) continue;
      const u = await repo.getUser(m.userId);
      const told = () => { for (const x of now) next[x.key] = { ...next[x.key]!, told: [...new Set([...next[x.key]!.told, m.userId])] }; };
      // Someone who turned these emails off isn't asked again; neon1 still hears if it stays open
      if (!u || !wants(u.notify, "decision.approved", "email")) { told(); continue; }
      for (const x of now) tried.add(x.key);
      const mail = decisionEmail(t, mine, now.some((x) => due.has(x.key)), portal, mine.some((x) => !asked.get(x.key)!.named));
      try {
        await d.mailer.send(m.email, mail.subject, mail.text, mail.html, mail.replyTo, undefined, undefined, mail.as);
        sent++;
        told();
        for (const x of now) reached.add(x.key);
      } catch (e) {
        console.error(JSON.stringify({ level: "error", message: "decision email refused", tenant: t.id, error: String(e).slice(0, 200) }));
      }
    }
    const stuck: ClientDecision[] = [];
    for (const x of list) {
      const s = next[x.key]!;
      // The mail service took none of them: the same email is tried on the next pass
      if (tried.has(x.key) && !reached.has(x.key)) continue;
      // Counted even when nobody wanted the email, so neon1 still hears about a decision that stays open
      const step = due.get(x.key);
      if (step !== undefined) next[x.key] = { ...s, sent: step };
      if (next[x.key]!.sent >= REMIND_BUSINESS_DAYS.length && !s.alerted) stuck.push(x);
    }
    // A test organization's alert is logged marked test and sent to nobody (lib/alert.ts), so a replay can follow it
    const testRun = Boolean(t.test) || (isDev(cfg) && (await repo.listMembers(t.id)).every((m) => cfg.operatorEmails.includes(m.email.toLowerCase()) || testActor(m.email)));
    if (stuck.length) {
      const mail = factMail({
        kicker: "follow up", title: "A client decision is still waiting", sub: t.name,
        preheader: `${stuck.length} waiting ${REMIND_BUSINESS_DAYS.at(-1)} business days or more.`,
        intro: [`Both reminders are done. Follow up personally.`],
        figure: { kind: "list", rows: stuck.map((x) => ({ tag: x.projectKey ?? "Agreement", mono: Boolean(x.projectKey), v: x.title, href: `${portal}o/${t.slug}${x.projectKey ? `/projects/${x.projectKey}` : "/agreement"}` })) },
        facts: [],
        action: { label: "Open the organization", url: `${portal}o/${t.slug}/workspace` },
        why: "You run 1NEON.",
      });
      try {
        await alertNeon1(d, {
          testRun,
          severity: "important", title: `Decision waiting: ${t.name}`, text: `${stuck.map((x) => `${x.projectKey ?? "Agreement"} ${x.title}`).join("; ")}. Both reminders are done.`, source: "decision-reminders",
          url: `${portal}o/${t.slug}/workspace`, to: cfg.operatorEmails, mail: { subject: subjectOf("Follow up", t.name), text: mail.text, html: mail.html, as: "alerts" },
        });
        for (const x of stuck) next[x.key] = { ...next[x.key]!, alerted: true };
        alerted++;
      } catch (e) {
        console.error(JSON.stringify({ level: "error", message: "decision follow-up alert failed", tenant: t.id, error: String(e).slice(0, 200) }));
      }
    }
    await repo.table.write([{ put: { PK: `T#${t.id}`, SK: ROW, items: next, at: at.toISOString() }, guard: { always: true as const } }]);
  };
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    // neon1 is its own client, a free account has nothing to approve, one turned off can't be opened, and a suspended
    // one can read but not decide
    if (isOwnOrg(t.slug) || isProspect(t) || t.status === "archived" || offNow(t.off) || suspensionOf(t)) continue;
    // One organization's failure never holds up the others
    await one(t).catch((e) => console.error(JSON.stringify({ level: "error", message: "decision reminders failed", tenant: t.id, error: String(e).slice(0, 200) })));
  }
  return { sent, alerted };
}


export const OVERDUE_REMINDERS_FROM = "2026-12-28";

/** The invoices a client is to be reminded of. `resumed` is when the last pause ended */
async function overdueIn(work: OrgWork, t: Tenant, today: string, resumed: string | undefined) {
  const out: { p: Project; i: Item; number: string | undefined; dueDate: string; owed: number; part: DuePart; disputed: boolean }[] = [];
  for (const p of work.projects) {
    if (p.deletedAt) continue;
    const items = [...await work.items(p.id)];
    for (const i of items) {
      if (i.kind !== "invoice" || i.status !== "issued" || invoiceState(i, items, today) !== "overdue") continue;
      const f = InvoiceFields.parse(i.fields);
      // Held over a pause: it waits on neon1, not on the client
      if (f.autopay?.status === "scheduled" && heldByPause(f.autopay, f.issuedAt, resumedAt(t, resumed), t.timeZone)) continue;
      // neon1 said it charges the saved method: while that charge is still to come, the client isn't asked to pay
      if (f.autopay && (f.autopay.status === "scheduled" || f.autopay.status === "charging")) continue;
      // Reminders began here: what was already overdue then is neon1's to follow up, not a first-run batch
      for (const x of lateOn(i, items, today)) if (x.due && x.due >= OVERDUE_REMINDERS_FROM) out.push({ p, i, number: f.number, dueDate: x.due, owed: x.cents, part: x, disputed: Boolean(f.dispute) });
    }
  }
  return out;
}


/**
 * The overdue reminder the service agreement promises: once per issued invoice (and once for each part with a day of its own: what neon1 answered a dispute on, or a payment it reversed), the first business day
 * after it's due, in sending hours, when an undisputed amount is still owed. It's an audit notice, so
 * everyone in the organization with billing notices on gets it by bell and email (always, like the agreement's other notices),
 * turned off or not
 */
// `only` runs the pass for one organization, test ones included, outside the daily claim: dev's test clock (clock.ts)
export async function sweepOverdueInvoices(k: Pick<Kit, "repo">, at = new Date(), opts: PassOpts = {}) {
  const { repo } = k;
  // Clients can't act while 1NEON is paused, so nothing asks them to
  if (await activePause(k)) return { sent: 0, paused: true };
  // At most once an hour, like the decision reminders
  const pass = await takePass(repo, `REMIND#inv#${at.toISOString().slice(0, 13)}`, at, opts);
  if (!pass) return { sent: 0, skipped: true };
  let sent = 0;
  const resumed = (await pauseSpans(k, at.toISOString())).at(-1)?.to;
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    if (isOwnOrg(t.slug) || isProspect(t) || t.status === "archived" || !inSendingHours(at, t.timeZone)) continue;
    const today = todayIn(t.timeZone, at);
    try {
      // Those reminded before stay overdue until they're paid, so ask about the reminder before reading the invoice again
      const told = await Promise.all((await overdueIn(await orgWork(repo, t.id), t, today, resumed)).map((x) => { const { PK, SK } = remindKey(t.id, x.i.id, x.part); return repo.table.get(PK, SK); }));
      if (told.every(Boolean)) continue;
      for (const { p, i, number, dueDate, owed, part, disputed } of await overdueIn(await orgWork(repo, t.id, { fresh: true }), t, today, resumed)) {
        // Do not consume the one reminder if a pause began during the project reads
        if (await activePause(k)) return { sent, paused: true };
        try {
          await repo.table.write([
            { put: { ...remindKey(t.id, i.id, part), at: at.toISOString() }, guard: { create: true } },
            repo.auditOp({ tenantId: t.id, actorId: "system", action: "invoice.reminded", target: i.id, summary: `${p.key}: ${number} was due ${longDay(dueDate)}${part.answered ? `, for the disputed part neon1 answered, and ${money(owed)} of that is still owed. It can be paid from the invoice` : part.reversed ? `, counting a payment that was reversed, and ${money(owed)} of that is still owed. It can be paid from the invoice` : `, and ${money(owed)} is still owed. It can be paid${disputed ? "" : ", or any part of it disputed,"} from the invoice`}` }),
          ]);
          sent++;
        } catch (e) {
          // Already reminded (the row exists): one reminder per invoice. Anything else is a failure to hear about
          if (!(e instanceof ConflictError)) throw e;
        }
      }
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "overdue reminders failed", tenant: t.id, error: String(e).slice(0, 200) }));
    }
  }
  return { sent };
}
