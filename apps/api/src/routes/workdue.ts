// apps/api/src/routes/workdue.ts - The due-soon email: once a day on a business day, within sending hours, each person
// with work assigned to them that is overdue or due by the next business day gets one email naming it. On by default,
// off under Work due in the profile's Notifications (notify.ts). Open projects only, as Home's Needs you counts them.


import { KIND_LAYER, assignedForEmail, dateIn, daysToNextBusinessDay, isClosed, isOwnOrg, isProspect, plusDays, stagesFor, suspensionOf, todayIn, wants, type Item, type ItemKind, type Project, type Tenant, unshared } from "@1neon/domain";
import type { Kit } from "../lib/kit.ts";
import { factMail, subjectOf, type ListRow } from "@neon1llc/tokens/email/fact-mail";
import { linkUrl } from "../lib/links.ts";
import { orgWork } from "../lib/orgwork.ts";
import { takePass, type PassOpts } from "../lib/pass.ts";
import { offNow } from "../lib/off.ts";
import { activePause } from "../lib/pause.ts";
import type { SenderKind } from "../mail.ts";
import { inSendingHours } from "../lib/time.ts";


// How long a day's claim is kept, in seconds
const KEEP_S = 3 * 86_400;

// One row the email names: the item, and the project it is on
interface Due { p: Project; i: Item }

/** How a due date reads against today: "Overdue 2 days", "Due today", "Due tomorrow", "Due Monday" */
export function dueWords(due: string, today: string): string {
  const late = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${due}T12:00:00Z`)) / 86_400_000);
  if (late > 0) return `Overdue ${late} ${late === 1 ? "day" : "days"}`;
  if (late === 0) return "Due today";
  return late === -1 ? "Due tomorrow" : `Due ${new Date(`${due}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })}`;
}

/** The one email a person gets: their overdue work and work due by the next business day */
export function workDueEmail(t: Tenant, list: Due[], today: string, portal: string) {
  const home = `${portal}o/${t.slug}`;
  const free = isProspect(t);
  const late = list.filter((x) => x.i.dueDate! < today).length;
  const one = list.length === 1 ? list[0]! : undefined;
  const url = (x: Due) => linkUrl(home, { project: x.p.key, layer: KIND_LAYER[x.i.kind as ItemKind], item: x.i.id })!;
  const rows: ListRow[] = list.map((x) => ({ tag: x.p.key, mono: true, v: x.i.title, href: url(x), note: dueWords(x.i.dueDate!, today) }));
  const mail = factMail({
    kicker: "work due",
    title: one ? "1 item is due" : `${list.length} items are due`,
    sub: t.name,
    preheader: one ? `${one.p.key}: ${one.i.title}, ${dueWords(one.i.dueDate!, today).toLowerCase()}.` : `${list.length} items${late ? `, ${late} overdue` : ""}.`,
    figure: { kind: "list", rows },
    facts: [],
    action: { label: one ? `Open ${one.p.key}` : "See your work", url: one ? url(one) : `${home}/workspace` },
    why: `Work is assigned to you in ${t.name}${free ? "'s free account" : ""} on 1NEON.`,
    settingsUrl: `${portal}me#notifications`,
    more: ["Reply to this email to reach neon1."],
  });
  return { subject: subjectOf("Work due", one ? `${one.p.key} ${one.i.title}` : t.name), ...mail, as: (free ? "trial" : "portal") as SenderKind, replyTo: "hello@neon1.tech" };
}

/** The due-soon pass, at most once an hour, and each person at most once a day */
// `only` runs the pass for one organization, test ones included, outside the hourly claim: dev's test clock (clock.ts)
export async function sweepWorkDue(k: Pick<Kit, "repo" | "d" | "cfg">, at = new Date(), opts: PassOpts = {}) {
  const { repo, d, cfg } = k;
  // While 1NEON is paused nobody but neon1 acts, so nobody is nudged
  if (await activePause(k)) return { sent: 0, paused: true };
  const pass = await takePass(repo, `WORKDUE#${at.toISOString().slice(0, 13)}`, at, opts);
  if (!pass) return { sent: 0, skipped: true };
  let sent = 0;
  const portal = `${cfg.publicUrl}/1NEON/`;
  const one = async (t: Tenant) => {
    const q = t.prospect;
    if (isOwnOrg(t.slug) || t.status === "archived" || t.archive || offNow(t.off) || suspensionOf(t) || (q && (q.deletingAt || q.heldAt))) return;
    if (t.test && !opts.only) return;
    if (!inSendingHours(at, t.timeZone)) return;
    const today = todayIn(t.timeZone, at);
    // Open work only: a paused, ended, or closed project asks nothing of anyone
    const dueIn = async (fresh: boolean) => {
      const work = await orgWork(repo, t.id, { fresh }), found: Due[] = [];
      for (const p of work.projects) {
        if (p.archived || p.deletedAt || p.paused || p.ended || isClosed(stagesFor(t, p), p.stageId)) continue;
        for (const i of await work.items(p.id)) if (i.assigneeId && !unshared(i) && i.dueDate && i.dueDate <= plusDays(today, daysToNextBusinessDay(today))) found.push({ p, i });
      }
      return found;
    };
    // A kept copy can say that nothing is due. The email goes on what stands now
    if (!(await dueIn(false)).length) return;
    const items = await dueIn(true);
    if (!items.length) return;
    for (const m of await repo.listMembers(t.id)) {
      if (m.status !== "joined" || m.suspended || offNow(m.off) || cfg.operatorEmails.includes(m.email.toLowerCase())) continue;
      const mine = assignedForEmail(items.map((x) => x.i), m.userId, today);
      if (!mine.length) continue;
      const u = await repo.getUser(m.userId);
      if (!u || !wants(u.notify, "work.due", "email")) continue;
      const day = dateIn(at.toISOString(), t.timeZone);
      // One a day per person: the claim is made first, so two passes at once never send twice, and given back if the mail service refuses
      const claim = { PK: `T#${t.id}`, SK: `WORKDUE#${day}#${m.userId}` };
      try {
        await repo.table.write([{ put: { ...claim, at: at.toISOString(), ttl: Math.floor(at.getTime() / 1000) + KEEP_S }, guard: { create: true } }]);
      } catch {
        continue;
      }
      const byId = new Map(items.map((x) => [x.i.id, x]));
      const mail = workDueEmail(t, mine.map((i) => byId.get(i.id)!), today, portal);
      try {
        await d.mailer.send(m.email, mail.subject, mail.text, mail.html, mail.replyTo, undefined, undefined, mail.as);
        sent++;
      } catch (e) {
        await repo.table.write([{ delete: claim }]).catch(() => undefined);
        console.error(JSON.stringify({ level: "error", message: "work due email refused", tenant: t.id, error: String(e).slice(0, 200) }));
      }
    }
  };
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    // One organization's failure never holds up the others
    await one(t).catch((e) => console.error(JSON.stringify({ level: "error", message: "work due failed", tenant: t.id, error: String(e).slice(0, 200) })));
  }
  return { sent };
}
