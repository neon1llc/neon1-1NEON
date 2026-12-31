// apps/web/src/components/coming-up.tsx - Home's calendar: one whole month at a time, named at the top
// ("November 2026"), with arrows to step a month either way, Today, and a jump to any month. Each day
// carries a mark for each dated thing: work due, milestones, project targets, and the organization's own
// events (someone's leave, an office closure or event, a meeting, a care plan's monthly call). A click on
// a day shows what's on it and, for editors, a short form to add an event there. Below the month, the
// same things as folds: Past (closed), Overdue (open, when there is any), Upcoming (open), and Repeated
// (closed): the events that come back every week or month.


import { CloseAll } from "@neon1llc/portal/close-all";
import { KIND_LAYER } from "@1neon/domain/src/plain.ts";
import type { CalEvent, ItemKind } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Pencil, Trash2, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Link, useHref, useSearchParams } from "react-router";
import { api, apiOnce, DEMO, PREVIEW } from "../lib/api.ts";
import { lessMotion } from "../lib/motion.ts";
import { problem, useMembers, useProjects, useRefresh, useSubmit } from "../lib/hooks.ts";
import { moveDay, tabDay } from "../lib/calendar-keys.ts";
import { read } from "../lib/reads.ts";
import type { CalEntry, CalendarMonth } from "../lib/types.ts";
import { gate } from "./reads.tsx";
import { Arr, layerSlug, useAsk, useToast } from "./ui.tsx";
import { Act, Acts } from "./act.tsx";
import { useOrg, useSession } from "../lib/context.ts";


// Short names for the kinds that show up here: work, targets, and the organization's own events
const KIND_WORD: Record<string, string> = { request: "Request", target: "Target", milestone: "Milestone", task: "Task", file_request: "File", change: "Change", check: "Check", handoff: "Handoff", training: "Training", option: "Option", invoice: "Invoice",
  leave: "Leave", office: "Office", meeting: "Meeting", care: "Care plan", other: "Event" };
// Where a dated item opens: an invoice has its own page, and work opens in its layer
const itemLink = (base: string, e: CalEntry) => e.kind === "invoice" ? `${base}/projects/${e.projectKey}/invoices/${e.itemId}` : `${base}/projects/${e.projectKey}/${layerSlug(KIND_LAYER[e.kind as ItemKind] ?? "needs")}#item-${e.itemId}`;
// The kinds whose mark on the month differs from the plain dot (styles/split/home.css)
const OWN_MARK = new Set(["milestone", "target", "leave", "office", "meeting", "care", "other"]);
// The organization's own kinds, in the order the form offers them
const EVENT_KINDS = [["leave", "Leave or time off"], ["office", "Office closure or event"], ["meeting", "Meeting or call"], ["care", "Care plan date (check-in, retro, re-check)"], ["other", "Something else"]] as const;
const REPEAT_WORD: Record<string, string> = { none: "Doesn't repeat", weekly: "Every week", monthly: "Every month" };


// Dates as strings: the calendar never crosses time zones, so plain UTC arithmetic on YYYY-MM-DD is safe
const addDays = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const shiftMonth = (m: string, n: number) => {
  const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};
// Each formatter is made once, on first use: building one for every day cell is slow on a phone
const made = new Map<string, Intl.DateTimeFormat>();
const said = (at: string, options: Intl.DateTimeFormatOptions) => {
  const key = Object.values(options).join();
  let f = made.get(key);
  if (!f) made.set(key, (f = new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" })));
  return f.format(new Date(at));
};
const monthName = (m: string, style: "long" | "short" = "long") => said(m + "-15T12:00:00Z", { month: style, year: "numeric" });
const dayName = (d: string) => said(d + "T12:00:00Z", { weekday: "long", month: "short", day: "numeric" });
const short = (d: string) => said(d + "T12:00:00Z", { month: "short", day: "numeric" });

// Subscribe's panel waits for its first press (components/calendar-subscribe.tsx)
const Subscribe = lazy(() => import("./calendar-subscribe.tsx").then((m) => ({ default: m.CalendarSubscribe })));


/** Does an entry fall on day d (a span covers each of its days)? */
const covers = (e: CalEntry, d: string) => e.date === d || (Boolean(e.endDate) && e.date <= d && d <= e.endDate!);


/** The calendar for one organization */
// A time is in the organization's time zone; its short name goes beside it, so nobody reads it in their own
function useAt() {
  const { org } = useOrg();
  const zone = useMemo(() => new Intl.DateTimeFormat("en-US", { timeZone: org.timeZone, timeZoneName: "short" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName")?.value, [org.timeZone]);
  return (time: string) => (zone ? `${time} ${zone}` : time);
}

// The month calendar card on Home
export function ComingUp({ tid, base }: { tid: string; base: string }) {
  const { canWrite, org, prospect } = useOrg();
  // A private calendar address is for a client's own people: not neon1's account, and not a free account
  // The sample portals run in the browser, where an address would lead nowhere
  const maySubscribe = !useSession().operator && !prospect && (!DEMO || PREVIEW === "layout");
  const [subscribing, setSubscribing] = useState(false);
  const at = useAt();
  // The month in view; the first answer tells us today's month in the organization's time zone
  const [month, setMonth] = useState<string>();
  const [picked, setPicked] = useState<string>();
  // The day last focused: the only one in the tab order, so the month is one stop and the arrow keys move between days
  const [focusDay, setFocusDay] = useState<string>();
  const cal = useQuery({ queryKey: ["calendar", tid, month ?? "now"], queryFn: () => read<CalendarMonth>(`/t/${tid}/calendar${month ? `?month=${month}` : ""}`, { today: "string", entries: "array" }), refetchInterval: 60_000, placeholderData: (prev) => prev });
  const data = cal.data;
  const today = data?.today;
  const shown = month ?? data?.month;
  // A link can name a day (?day=2026-11-30, from a notification): show its month and open it
  const [params] = useSearchParams();
  const asked = params.get("day") ?? "";
  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(asked)) return;
    setMonth(asked.slice(0, 7));
    setPicked(asked);
  }, [asked]);
  // A new month clears the picked day unless it's in that month
  useEffect(() => { if (picked && shown && !picked.startsWith(shown)) setPicked(undefined); }, [shown, picked]);

  const wait = gate([cal], { compact: true });
  if (!data || !shown || !today) return <section className="card coming" aria-busy={cal.isPending} data-tour="coming-up"><h2 className="section-h">Coming up</h2>{cal.isError && wait}</section>;

  // The month's days, Monday first, with blanks before the 1st so each row is one week
  const first = `${shown}-01`;
  const len = new Date(Date.UTC(Number(shown.slice(0, 4)), Number(shown.slice(5, 7)), 0)).getUTCDate();
  const lead = (new Date(first + "T00:00:00Z").getUTCDay() + 6) % 7;
  const days = Array.from({ length: len }, (_, i) => addDays(first, i));
  const on = (d: string) => data.entries.filter((e) => covers(e, d));
  const currentMonth = today.slice(0, 7);
  const thisMonth = shown === currentMonth;
  // The folds: what's late, what's passed this month, what's ahead, and what repeats
  const overdue = thisMonth ? [...data.overdue, ...data.entries.filter((e) => e.overdue)] : [];
  const past = data.entries.filter((e) => !e.overdue && (e.endDate ?? e.date) < today);
  // What's finished is no longer upcoming; another month's fold lists everything dated in it
  const ahead = data.entries.filter((e) => !e.overdue && (e.endDate ?? e.date) >= today && !(thisMonth && e.done));
  // Jump: a year back to two years ahead, plus the viewed month if arrows took us outside that range
  const jumps = [...new Set([...Array.from({ length: 37 }, (_, i) => shiftMonth(currentMonth, i - 12)), shown])].sort();
  const go = (m: string) => setMonth(m === currentMonth ? undefined : m);
  // Nothing dated at all: the month stays, shorter
  const sparse = data.entries.length === 0 && overdue.length === 0 && data.repeating.length === 0;
  const stop = tabDay(shown, days, focusDay, picked, today);
  // Arrow keys move focus to the day they point at; Enter and Space still pick it
  const arrow = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = moveDay(e.key, i, days.length, lead);
    if (to === undefined) return;
    e.preventDefault();
    const next = days[to]!;
    setFocusDay(next);
    e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus();
  };

  return (
    <section id="coming-up" className="card coming cal" data-tour="coming-up" aria-busy={cal.isFetching}>
      {/* The month's name, and the ways to move: back, forward, Today, or straight to a month */}
      <div className="cal-head">
        {/* The month is named once: the picker carries it in full, and the heading is for screen readers */}
        <div className="cal-title" data-count-host>
          <h2 className="sr-only" aria-live="polite">{monthName(shown)}</h2>
          <select className="cal-jump" value={shown} onChange={(e) => go(e.target.value)} aria-label="Go to a month">
            {[...new Set([currentMonth, ...jumps])].sort().map((m) => <option key={m} value={m}>{monthName(m)}{m === currentMonth && !thisMonth ? " (this month)" : ""}</option>)}
          </select>
        </div>
        <div className="cal-nav">
          {!thisMonth && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(today.slice(0, 7))}>Today</button>}
          {maySubscribe && <button type="button" className="btn btn-ghost btn-sm" aria-expanded={subscribing} onClick={() => setSubscribing(!subscribing)}>Subscribe</button>}
          <button type="button" className="icon-btn" onClick={() => go(shiftMonth(shown, -1))} aria-label={`Previous month, ${monthName(shiftMonth(shown, -1))}`} title="Previous month"><Arr mixed /></button>
          <button type="button" className="icon-btn" onClick={() => go(shiftMonth(shown, 1))} aria-label={`Next month, ${monthName(shiftMonth(shown, 1))}`} title="Next month"><Arr dir="right" mixed /></button>
        </div>
      </div>

      {/* The whole month: a button per day, today outlined, a mark per dated thing */}
      <div className={`strip month${sparse ? " sparse" : ""}`} role="group" aria-label={`${monthName(shown)}: ${data.entries.length} dated things. Choose a day to see it${canWrite ? " or add to it" : ""}.`}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} className="day blank" aria-hidden="true" />)}
        {days.map((d, i) => {
          const list = on(d);
          return (
            <button type="button" key={d} className={`day${d === today ? " today" : ""}${d < today ? " past" : ""}${d === picked ? " picked" : ""}${list.some((e) => e.kind === "leave") ? " away" : ""}`}
              data-day={d} tabIndex={d === stop ? 0 : -1} onFocus={() => setFocusDay(d)} onKeyDown={(e) => arrow(e, i)}
              onClick={() => setPicked(d === picked ? undefined : d)} aria-pressed={d === picked}
              aria-label={`${dayName(d)}${list.length ? `, ${list.length} ${list.length === 1 ? "thing" : "things"}` : ""}`} title={list.map((e) => `${KIND_WORD[e.kind] ?? "Item"}: ${e.title}`).join("\n") || undefined}>
              <span className="num">{Number(d.slice(8))}</span>
              <span className="marks" aria-hidden="true">{list.slice(0, 3).map((e, i) => <i key={i} className={`mark k-${e.kind}${e.mine ? " mine" : ""}${e.done ? " done" : ""}`} />)}{list.length > 3 && <b>+{list.length - 3}</b>}</span>
            </button>
          );
        })}
      </div>

      {/* What each mark this month means, one entry per look: every kind of project work shares a dot */}
      {!sparse && data.entries.length > 0 && (
        <p className="cal-key small muted" aria-hidden="true">
          {[...new Set(data.entries.map((e) => (OWN_MARK.has(e.kind) ? e.kind : "work")))].map((k) => <span key={k}><i className={`mark k-${k}`} />{KIND_WORD[k] ?? "Work"}</span>)}
        </p>
      )}
      {/* Subscribe: the private address a calendar app reads these dates from */}
      {subscribing && <Suspense fallback={null}><Subscribe key={tid} tid={tid} zone={org.timeZone} close={() => setSubscribing(false)} /></Suspense>}

      {/* The picked day: what's on it, and the form to add to it */}
      {picked && <DayPanel tid={tid} base={base} day={picked} entries={on(picked)} events={data.events} canWrite={canWrite} close={() => setPicked(undefined)} />}

      {/* The same things, readable, in folds */}
      {data.entries.length === 0 && overdue.length === 0 && data.repeating.length === 0 ? (
        <p className="muted small">Nothing dated in {monthName(shown)}.{canWrite ? " Choose a day to add leave, an office event, or a meeting." : ""}</p>
      ) : (
        <div className="agenda">
          {overdue.length > 0 && <Fold name="Overdue" count={overdue.length} open late><Entries base={base} list={overdue} /></Fold>}
          {past.length > 0 && <Fold name="Past" count={past.length}><Entries base={base} list={past} /></Fold>}
          <Fold name={thisMonth ? "Upcoming" : `In ${monthName(shown, "short")}`} count={ahead.length} open>
            {ahead.length ? <Entries base={base} list={ahead} /> : <p className="muted small">Nothing else coming up this month.</p>}
          </Fold>
          <Fold name="Repeated" count={data.repeating.length}>
            {data.repeating.length ? (
              <ul>
                {data.repeating.map((r) => (
                  <li key={r.id}>
                    <time>{r.repeat === "weekly" ? new Date(r.date + "T12:00:00Z").toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" }) : `${Number(r.date.slice(8))}${ordinal(Number(r.date.slice(8)))}`}</time>
                    <button data-content="" type="button" className="linkish" onClick={() => { go(nextIn(r, today).slice(0, 7)); setPicked(nextIn(r, today)); }}>{r.title}</button>
                    <span className="s">{REPEAT_WORD[r.repeat]}{r.time ? ` · ${at(r.time)}` : ""}{r.until ? ` · until ${short(r.until)}` : ""}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="muted small">Nothing repeats yet. Set a care plan call or check-in to repeat when you add it.</p>}
          </Fold>
          <CloseAll />
        </div>
      )}
    </section>
  );
}


// "1st", "2nd", "23rd"
const ordinal = (n: number) => (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");


// The next day a repeating event falls on, from today
function nextIn(r: CalEvent, today: string) {
  if (r.date >= today) return r.date;
  if (r.repeat === "weekly") return addDays(r.date, Math.ceil((Date.parse(today) - Date.parse(r.date)) / (7 * 864e5)) * 7);
  const day = Number(r.date.slice(8));
  for (let k = 0; k < 2; k++) {
    const m = shiftMonth(today.slice(0, 7), k);
    const n = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate();
    const d = `${m}-${String(Math.min(day, n)).padStart(2, "0")}`;
    if (d >= today) return d;
  }
  return today;
}


/** A fold: the label with its count and an arrow that points left when closed and down when open */
function Fold({ name, count, open, late, children }: { name: string; count: number; open?: boolean; late?: boolean; children: ReactNode }) {
  return (
    <details className={`ag-group fold${late ? " late" : ""}`} open={open}>
      <summary><h3>{name} <small>{count}</small></h3><Arr mixed /></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}


/** A list of dated things, each opening where it lives */
function Entries({ base, list }: { base: string; list: CalEntry[] }) {
  const at = useAt();
  const [all, setAll] = useState(false);
  const link = (e: CalEntry) => e.itemId ? itemLink(base, e) : e.projectKey ? `${base}/projects/${e.projectKey}` : undefined;
  const limit = 8;
  return (
    <ul>
      {(all ? list : list.slice(0, limit)).map((e, i) => {
        const to = link(e);
        return (
          <li key={i} className={e.done ? "done" : ""}>
            <time>{short(e.date)}{e.endDate ? `–${short(e.endDate).replace(/^[A-Za-z]+ /, (m) => (e.endDate!.slice(0, 7) === e.date.slice(0, 7) ? "" : m))}` : ""}</time>
            {to && e.source !== "event" ? <Link to={to}>{e.title}</Link> : <span className="t">{e.title}</span>}
            <span className="s">{KIND_WORD[e.kind] ?? "Item"}{e.time ? ` · ${at(e.time)}` : ""}{e.projectKey ? ` · ${e.projectKey}` : ""}{e.repeat && e.repeat !== "none" ? ` · ${REPEAT_WORD[e.repeat]!.toLowerCase()}` : ""}{e.requestedTiming ? ` · asked for ${e.requestedTiming}` : ""}</span>
          </li>
        );
      })}
      {list.length > limit && <li className="small"><button data-content="" type="button" className="linkish" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `and ${list.length - limit} more`}</button></li>}
    </ul>
  );
}


/** One day: its dated things, and (for editors) adding, changing, or removing the organization's own */
function DayPanel({ tid, base, day, entries, events, canWrite, close }: { tid: string; base: string; day: string; entries: CalEntry[]; events: CalEvent[]; canWrite: boolean; close: () => void }) {
  const at = useAt();
  const { org, prospect } = useOrg();
  const maySubscribe = !useSession().operator && !prospect && (!DEMO || PREVIEW === "layout");
  // The address of the app itself, so a calendar file's link opens 1NEON at the right place
  const root = useHref("/").replace(/\/$/, "");
  const [editing, setEditing] = useState<CalEvent | "new" | undefined>(entries.length ? undefined : canWrite ? "new" : undefined);
  const ask = useAsk();
  const toast = useToast();
  const refresh = useRefresh(tid);
  const qc = useQueryClient();
  useEffect(() => setEditing(entries.length ? undefined : canWrite ? "new" : undefined), [day]); // eslint-disable-line react-hooks/exhaustive-deps
  // The day opens under the month, which can be past the card's own end or the window's: bring it into view, no further than needed
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest", behavior: lessMotion() ? "auto" : "smooth" }); }, [day]);
  const remove = async (ev: CalEvent) => {
    const many = ev.repeat !== "none";
    if (!(await ask({ title: `Remove "${ev.title}"?`, body: many ? "It leaves the calendar on every day it repeats." : "It comes off the calendar.", yes: "Remove", danger: true }))) return;
    try {
      await api(`/t/${tid}/events/${ev.id}?version=${ev.version}`, { method: "DELETE" });
      toast(`Removed "${ev.title}".`);
      void qc.invalidateQueries({ queryKey: ["calendar", tid] });
      refresh();
    } catch (e) { toast(problem(e)); }
  };
  // One dated thing as a file for the person's own calendar; the file is a copy and says so, briefly enough for a phone
  const toCalendar = async (e: CalEntry, to?: string) => {
    try {
      const { addToCalendar } = await import("../lib/add-to-calendar.ts");
      addToCalendar(e, org, new URL(`${root}${to ?? `${base}?day=${e.date}`}`, location.href).href);
      toast(`Calendar file made. It's a copy, so later changes here won't reach it.${maySubscribe ? " Subscribe keeps dates current." : ""}`);
    } catch (err) { toast(problem(err)); }
  };
  return (
    <div ref={box} className="cal-day" role="region" aria-label={dayName(day)}>
      <div className="cal-day-head">
        <b>{dayName(day)}</b>
        <span className="spacer" />
        {canWrite && editing === undefined && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing("new")}>Add to this day</button>}
        <button type="button" className="icon-act" onClick={close} aria-label="Close this day" title="Close"><X size={18} aria-hidden="true" /></button>
      </div>
      {entries.length > 0 && (
        <ul className="cal-day-list">
          {entries.map((e, i) => {
            const ev = e.eventId ? events.find((x) => x.id === e.eventId) : undefined;
            const to = e.itemId ? itemLink(base, e) : e.projectKey && e.source !== "event" ? `${base}/projects/${e.projectKey}` : undefined;
            return (
              <li key={i}>
                <i className={`mark k-${e.kind}`} aria-hidden="true" />
                <span className="t">{to ? <Link to={to}>{e.title}</Link> : e.title}<small>{KIND_WORD[e.kind] ?? "Item"}{e.time ? ` · ${at(e.time)}` : " · all day"}{e.endDate ? ` · until ${short(e.endDate)}` : ""}{e.projectKey ? ` · ${e.projectKey}` : ""}{e.repeat && e.repeat !== "none" ? ` · ${REPEAT_WORD[e.repeat]!.toLowerCase()}` : ""}</small></span>
                <Acts>
                  <Act icon={CalendarPlus} label="Add to calendar" title={`Add "${e.title}" to your calendar`} run={() => void toCalendar(e, to)} />
                  {ev && canWrite && <>
                    <Act icon={Pencil} label="Change" title={`Change "${ev.title}"`} run={() => setEditing(ev)} />
                    <Act icon={Trash2} label="Delete" tone="danger" title={`Delete "${ev.title}"`} run={() => void remove(ev)} />
                  </>}
                </Acts>
              </li>
            );
          })}
        </ul>
      )}
      {entries.length === 0 && !canWrite && <p className="muted small">Nothing on this day.</p>}
      {editing !== undefined && <EventForm key={editing === "new" ? `new ${day}` : editing.id} tid={tid} day={day} ev={editing === "new" ? undefined : editing} done={() => setEditing(undefined)} />}
    </div>
  );
}


/** Add an event on a day, or change one: what, who, when, and whether it repeats */
function EventForm({ tid, day, ev, done }: { tid: string; day: string; ev?: CalEvent; done: () => void }) {
  const members = useMembers(tid);
  const projects = useProjects(tid);
  const toast = useToast();
  const refresh = useRefresh(tid);
  const qc = useQueryClient();
  const [pending, run] = useSubmit();
  const [f, setF] = useState(() => ({
    title: ev?.title ?? "", kind: ev?.kind ?? "meeting", date: ev?.date ?? day, endDate: ev?.endDate ?? "", time: ev?.time ?? "",
    repeat: ev?.repeat ?? "none", until: ev?.until ?? "", personId: ev?.personId ?? "", projectId: ev?.projectId ?? "", notes: ev?.notes ?? "",
  }));
  const people = useMemo(() => (members.data ?? []).filter((m) => m.status !== "deactivated").sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email)), [members.data]);
  const live = (projects.data ?? []).filter((p) => !p.archived);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  // Leave is about someone; a title can follow from who it is
  const title = f.title.trim() || (f.kind === "leave" && f.personId ? `${people.find((m) => m.userId === f.personId)?.name || "Someone"} away` : "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title) return;
    void run(async () => {
      const opt = (v: string) => (v ? v : ev ? null : undefined);
      const payload = { title, kind: f.kind, date: f.date, endDate: opt(f.endDate), time: opt(f.time), repeat: f.repeat, until: f.repeat !== "none" ? opt(f.until) : ev ? null : undefined, personId: opt(f.personId), projectId: opt(f.projectId), notes: f.notes };
      try {
        if (ev) await api(`/t/${tid}/events/${ev.id}`, { method: "PATCH", body: { version: ev.version, ...payload } });
        else await apiOnce(`/t/${tid}/events`, payload);
        toast(ev ? `Saved "${title}".` : `Added "${title}" on ${short(f.date)}.`);
        void qc.invalidateQueries({ queryKey: ["calendar", tid] });
        refresh();
        done();
      } catch (err) { toast(problem(err)); }
    });
  };
  return (
    <form className="form cal-form" onSubmit={submit}>
      <div className="row2">
        <div><label htmlFor="ce-kind">What kind</label>
          <select id="ce-kind" value={f.kind} onChange={set("kind")}>{EVENT_KINDS.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></div>
        <div><label htmlFor="ce-who">{f.kind === "leave" ? "Who's away" : "Who it's for"} <small className="muted">(optional)</small></label>
          <select id="ce-who" value={f.personId} onChange={set("personId")}><option value="">Nobody in particular</option>{people.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}</select></div>
      </div>
      <div><label htmlFor="ce-title">Title</label>
        <input id="ce-title" value={f.title} onChange={set("title")} maxLength={120} placeholder={f.kind === "leave" ? "e.g. Tomas on vacation" : f.kind === "care" ? "e.g. Monthly check-in call" : f.kind === "office" ? "e.g. Office closed for the holiday" : "e.g. Quarterly review"} required={!title} /></div>
      <div className="row3">
        <div><label htmlFor="ce-date">First day</label><input id="ce-date" type="date" value={f.date} onChange={set("date")} required /></div>
        <div><label htmlFor="ce-end">Last day <small className="muted">(optional)</small></label><input id="ce-end" type="date" value={f.endDate} min={f.date} onChange={set("endDate")} /></div>
        <div><label htmlFor="ce-time">Time <small className="muted">blank is all day</small></label><input id="ce-time" type="time" value={f.time} onChange={set("time")} /></div>
      </div>
      <div className="row3">
        <div><label htmlFor="ce-rep">Repeats</label>
          <select id="ce-rep" value={f.repeat} onChange={set("repeat")}>{Object.entries(REPEAT_WORD).map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></div>
        {f.repeat !== "none" && <div><label htmlFor="ce-until">Until <small className="muted">(optional)</small></label><input id="ce-until" type="date" value={f.until} min={f.date} onChange={set("until")} /></div>}
        <div><label htmlFor="ce-proj">Project <small className="muted">(optional)</small></label>
          <select id="ce-proj" value={f.projectId} onChange={set("projectId")}><option value="">None</option>{live.map((p) => <option key={p.id} value={p.id}>{p.key} {p.name}</option>)}</select></div>
      </div>
      <div className="form-acts">
        <button className="btn btn-primary btn-sm" disabled={pending || !title}>{pending ? "Saving…" : ev ? "Save" : "Add"}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={done}>Cancel</button>
      </div>
    </form>
  );
}
