// apps/api/src/lib/dated.ts - Everything dated in an organization, read once for both Home's calendar
// (routes/calendar.ts) and the private calendar address (routes/calendar-feed.ts), so the two can't differ.


import { asShown, type CalEntry, clockDay, dollars, duesOn, figuresOn, firstDueOn, InvoiceFields, isFinished, isOver, lateOn, occurrences, plusDays, RECORD_KINDS, stagesFor, type Tenant } from "@1neon/domain";
import type { Repo } from "../store/repo.ts";


/**
 * Everything dated in an organization between two days, as the person asking may read it: work due, invoices
 * owed, project targets, and the organization's own events on each day they fall, plus what is still overdue
 * from before the first day. Home's calendar and the calendar feed both read this, so they can't differ
 */
export async function datedThings(repo: Repo, t: Tenant, me: string, from: string, to: string, today: string) {
  const live = (await repo.listProjects(t.id)).filter((p) => !p.archived);
  const keyOf = new Map(live.map((p) => [p.id, p.key]));
  const entries: CalEntry[] = [];
  const overdue: CalEntry[] = [];
  for await (const { project: p, items } of repo.projectsWithItems(t.id, live)) {
    const open = !isOver(p, stagesFor(t, p));
    // A paused or ended project's clock stopped, so nothing in it falls late after that day
    const now = clockDay(p, today, t.timeZone);
    if (p.targetDate && p.targetDate >= from && p.targetDate <= to) entries.push({ date: p.targetDate, title: `${p.name} target`, kind: "target", source: "target", projectKey: p.key, done: !open, overdue: open && p.targetDate < today, mine: false });
    else if (p.targetDate && open && p.targetDate < today && p.targetDate < from) overdue.push({ date: p.targetDate, title: `${p.name} target`, kind: "target", source: "target", projectKey: p.key, done: false, overdue: true, mine: false });
    const shown = asShown(items);
    for (const i of shown) {
      // An issued invoice with money still owed falls due on its day, for everyone who reads the project
      // and not only the person asked to pay it. A credit note, a draft, and a paid invoice aren't shown
      if (i.kind === "invoice") {
        const f = InvoiceFields.safeParse(i.fields).data;
        // A disputed part isn't due while neon1 hasn't answered. Once answered, what stays owed of it falls on its own day
        const left = f && i.status === "issued" && f.type !== "credit" ? figuresOn(i, shown).balance : 0;
        if (!f?.dueDate || left <= 0) continue;
        // A payment still clearing stays in the amount until it lands
        const parts = duesOn(i, shown), isLate = lateOn(i, shown, today).length > 0, moving = left - parts.reduce((n, x) => n + x.cents, 0);
        for (const [n, x] of (parts.length ? parts : [{ cents: 0, due: firstDueOn(i, shown) }]).entries()) {
          const date = x.due ?? f.dueDate, late = isLate && x.cents > 0 && date < today;
          const e: CalEntry = { date, title: `${f.number ?? "Invoice"} due: ${dollars(x.cents + (n ? 0 : moving))}`, kind: "invoice", source: "work", projectKey: p.key, itemId: i.id, ...(x.answered ? { part: "answered" as const } : x.reversed ? { part: `reversed-${date}` as const } : {}), done: false, overdue: late, mine: false };
          if (date >= from && date <= to) entries.push(e);
          else if (late && date < from) overdue.push(e);
        }
        continue;
      }
      // Records, such as a standing rule or an update, are not work that falls due
      if (!i.dueDate || RECORD_KINDS.has(i.kind)) continue;
      const done = isFinished(i.status) || i.status === "approved" || i.status === "declined";
      // Work left open on a closed or ended project is asked of nobody; what was done stays on its day
      if (!done && !open) continue;
      const e: CalEntry = { date: i.dueDate, title: i.title, kind: i.kind, source: "work", projectKey: p.key, itemId: i.id, done, overdue: !done && i.dueDate < now, mine: i.assigneeId === me, personId: i.assigneeId, requestedTiming: i.requestedTiming };
      if (i.dueDate >= from && i.dueDate <= to) entries.push(e);
      else if (e.overdue && i.dueDate < from) overdue.push(e);
    }
  }
  // The organization's own events: each day they fall on this month; a span shows from its first day
  const events = await repo.listCalEvents(t.id);
  for (const ev of events) {
    const span = ev.endDate ? Math.round((Date.parse(ev.endDate) - Date.parse(ev.date)) / 864e5) : 0;
    // A span that started last month still shows this month, so look back by its length
    for (const d of occurrences(ev, plusDays(from, -span), to)) {
      entries.push({ date: d, endDate: span ? plusDays(d, span) : undefined, time: ev.time, title: ev.title, kind: ev.kind, source: "event", eventId: ev.id, projectKey: ev.projectId ? keyOf.get(ev.projectId) : undefined, done: (span ? plusDays(d, span) : d) < today, overdue: false, mine: ev.personId === me, personId: ev.personId, repeat: ev.repeat });
    }
  }
  entries.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
  overdue.sort((a, b) => a.date.localeCompare(b.date));
  return { entries, overdue, events };
}


// Dates that make sense together: an end on or after the start, a repeat's last day after its first,
// and spans no longer than a year
