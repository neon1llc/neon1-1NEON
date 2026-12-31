// apps/api/src/routes/calendar.ts - Home's calendar: one month of everything dated (work due, invoices owed, project
// targets, and the organization's own events such as leave, office closures, meetings, and care plan
// calls), the work still overdue, and the repeating events; plus adding, changing, and removing the
// organization's own events. Each change is in the activity record, worded with what changed.


import { balanceOf, type CalEntry, type Tenant, CalEvent, dollars, InvoiceFields, invoiceState, CreateCalEventInput, clockDay, isFinished, UpdateCalEventInput, changeRecord, dayWords, asShown, isOver, RECORD_KINDS, newId, occurrences, plusDays, todayIn, stagesFor } from "@1neon/domain";
import { actorId, body, defined, fail, need, now } from "../lib/http.ts";
import { Named, once } from "../lib/once.ts";
import type { App, Kit } from "../lib/kit.ts";
import type { Repo } from "../store/repo.ts";


// Words for each kind of event, for the activity record
const KIND_WORD: Record<string, string> = { leave: "leave", office: "office event", meeting: "meeting", care: "care plan date", other: "event" };
const REPEAT_WORD: Record<string, string> = { none: "once", weekly: "every week", monthly: "every month" };


// Calendar routes: the month view and the organization's own events
export function calendarRoutes(app: App, k: Kit) {
  const { repo, activeMembers } = k;

  // The month asked for (?month=YYYY-MM, this month by default): its dated things, work still overdue
  // from before it, and the repeating events. Dates are the organization's calendar days (AUTH-P01)
  app.get("/t/:tid/calendar", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const today = todayIn(t.timeZone, new Date(now()));
    const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(c.req.query("month") ?? "") ? c.req.query("month")! : today.slice(0, 7);
    const from = `${month}-01`;
    const to = plusDays(`${month < "9999-12" ? nextMonth(month) : month}-01`, -1);
    const { entries, overdue, events } = await datedThings(repo, t, actorId(c), from, to, today);
    const repeating = events.filter((e) => e.repeat !== "none" && (!e.until || e.until >= today)).sort((a, b) => a.title.localeCompare(b.title));
    return c.json({ today, month, from, to, entries, overdue, repeating, events });
  });

  // Add an event to the organization's calendar
  app.post("/t/:tid/events", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const input = await body(c, CreateCalEventInput);
    sane(input);
    if (input.personId) await activeMembers(t.id, [input.personId]);
    if (input.projectId && !(await repo.getProject(t.id, input.projectId))) fail(400, "invalid", "That project doesn't exist.");
    const { requestId } = await body(c, Named);
    const made = await once(repo, t.id, actorId(c), requestId, (id) => repo.getCalEvent(t.id, id), async (claim) => {
    const at = now();
    const ev = CalEvent.parse({ ...input, tenantId: t.id, id: newId("e"), version: 1, createdAt: at, updatedAt: at, updatedBy: actorId(c) });
    const names = await namesOf(t.id);
    await repo.table.write([repo.calEventOp(ev, { create: true }), repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "calendar.created", target: ev.id, summary: `Added ${KIND_WORD[ev.kind]} "${ev.title}" to the calendar: ${describe(ev, names)}`.slice(0, 300) }), ...claim(ev.id)]);
      return ev;
    });
    return c.json(made, 201);
  });

  // Change one, guarded by the version the person last saw; null clears an optional field
  app.patch("/t/:tid/events/:eid", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const ev = await repo.getCalEvent(t.id, c.req.param("eid")!);
    if (!ev) fail(404, "not_found", "That event no longer exists.");
    const input = await body(c, UpdateCalEventInput);
    const { version, endDate, time, until, personId, projectId, ...patch } = input;
    const next: CalEvent = { ...ev, ...defined(patch), version: ev.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    if (endDate !== undefined) next.endDate = endDate ?? undefined;
    if (time !== undefined) next.time = time ?? undefined;
    if (until !== undefined) next.until = until ?? undefined;
    if (personId !== undefined) next.personId = personId ?? undefined;
    if (projectId !== undefined) next.projectId = projectId ?? undefined;
    sane(next);
    if (next.personId && next.personId !== ev.personId) await activeMembers(t.id, [next.personId]);
    if (next.projectId && next.projectId !== ev.projectId && !(await repo.getProject(t.id, next.projectId))) fail(400, "invalid", "That project doesn't exist.");
    const names = await namesOf(t.id);
    // What changed, in words
    const changes: string[] = [];
    if (ev.title !== next.title) changes.push(`renamed "${ev.title}" → "${next.title}"`);
    if (ev.kind !== next.kind) changes.push(`kind ${KIND_WORD[ev.kind]} → ${KIND_WORD[next.kind]}`);
    if (ev.date !== next.date || (ev.endDate ?? "") !== (next.endDate ?? "")) changes.push(`dates ${span(ev)} → ${span(next)}`);
    if ((ev.time ?? "") !== (next.time ?? "")) changes.push(`time ${ev.time ?? "all day"} → ${next.time ?? "all day"}`);
    if (ev.repeat !== next.repeat || (ev.until ?? "") !== (next.until ?? "")) changes.push(`repeats ${repeatWords(ev)} → ${repeatWords(next)}`);
    if ((ev.personId ?? "") !== (next.personId ?? "")) changes.push(`for ${next.personId ? names.get(next.personId) ?? "someone" : "nobody in particular"}`);
    if ((ev.projectId ?? "") !== (next.projectId ?? "")) changes.push(next.projectId ? "linked to a project" : "unlinked from its project");
    if (ev.notes !== next.notes) changes.push(next.notes ? "notes edited" : "notes cleared");
    const record = changeRecord(`Updated ${KIND_WORD[next.kind]} "${next.title}"`, changes);
    await repo.table.write([repo.calEventOp(next, { version }), ...(record ? [repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "calendar.updated", target: ev.id, ...record })] : [])]);
    return c.json(next);
  });

  // Remove one (every repeat of it), guarded by version
  app.delete("/t/:tid/events/:eid", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const ev = await repo.getCalEvent(t.id, c.req.param("eid")!);
    if (!ev) fail(404, "not_found", "That event no longer exists.");
    const version = Number(c.req.query("version") ?? ev.version);
    const names = await namesOf(t.id);
    const k2 = { PK: `T#${t.id}`, SK: `CAL#${ev.id}` };
    await repo.table.write([{ delete: k2, guard: { version } }, repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "calendar.deleted", target: ev.id, summary: `Removed ${KIND_WORD[ev.kind]} "${ev.title}" (${describe(ev, names)}) from the calendar`.slice(0, 300) })]);
    return c.body(null, 204);
  });

  // Members' names by id, for the record
  async function namesOf(tid: string) {
    return new Map((await repo.listMembers(tid)).map((m) => [m.userId, m.name || m.email]));
  }
}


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
        const left = i.status === "issued" && f?.type !== "credit" ? balanceOf(i, shown) : 0;
        if (!f?.dueDate || left <= 0) continue;
        const e: CalEntry = { date: f.dueDate, title: `${f.number ?? "Invoice"} due: ${dollars(left)}`, kind: "invoice", source: "work", projectKey: p.key, itemId: i.id, done: false, overdue: invoiceState(i, shown, today) === "overdue", mine: false };
        if (f.dueDate >= from && f.dueDate <= to) entries.push(e);
        else if (e.overdue && f.dueDate < from) overdue.push(e);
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
function sane(e: { date: string; endDate?: string; until?: string; repeat?: string }) {
  if (e.endDate && e.endDate < e.date) fail(400, "invalid", "The last day can't be before the first.");
  if (e.endDate && Date.parse(e.endDate) - Date.parse(e.date) > 366 * 864e5) fail(400, "invalid", "An event can span a year at most.");
  if (e.until && e.until < e.date) fail(400, "invalid", "A repeat can't end before it starts.");
}


// "Nov 3, 2026", "Nov 3, 2026 to Nov 7, 2026"
const span = (e: Pick<CalEvent, "date" | "endDate">) => e.endDate ? `${dayWords(e.date)} to ${dayWords(e.endDate)}` : dayWords(e.date);
const repeatWords = (e: Pick<CalEvent, "repeat" | "until">) => `${REPEAT_WORD[e.repeat] ?? e.repeat}${e.repeat !== "none" && e.until ? ` until ${dayWords(e.until)}` : ""}`;
function describe(e: CalEvent, names: Map<string, string>) {
  return [span(e), e.time ? `at ${e.time}` : "", e.repeat !== "none" ? repeatWords(e) : "", e.personId ? `for ${names.get(e.personId) ?? "someone"}` : ""].filter(Boolean).join(", ");
}


// The month after YYYY-MM
function nextMonth(m: string) {
  const y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
}
