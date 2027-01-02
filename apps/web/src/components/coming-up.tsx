// apps/web/src/components/coming-up.tsx - Home's calendar: one whole month at a time, named at the top
// ("November 2026"), with arrows to step a month either way, Today, and a jump to any month. Each day
// carries a mark for each dated thing: work due, milestones, project targets, and the organization's own
// events (someone's leave, an office closure or event, a meeting, a care plan's monthly call). A click on
// a day shows what's on it and, for editors, a short form to add an event there. Below the month, the
// same things as folds: Past (closed), Overdue (open, when there is any), Upcoming (open), and Repeated
// (closed): the events that come back every week or month.


import type { CalEvent } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { moveDay, tabDay } from "../lib/calendar-keys.ts";
import { dayName, itemLink, KIND_WORD, monthName, REPEAT_WORD, short, useAt } from "../lib/calendar-words.ts";
import { useMaySubscribe, useOrg } from "../lib/context.ts";
import { read } from "../lib/reads.ts";
import type { CalEntry, CalendarMonth } from "../lib/types.ts";
import { gate } from "./reads.tsx";
import { Arr } from "./ui.tsx";


// The kinds whose mark on the month differs from the plain dot (styles/split/home.css)
const OWN_MARK = new Set(["milestone", "target", "leave", "office", "meeting", "care", "other"]);


// Dates as strings: the calendar never crosses time zones, so plain UTC arithmetic on YYYY-MM-DD is safe
const addDays = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const shiftMonth = (m: string, n: number) => {
  const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

// The parts nobody sees until they press wait for that press: a day's panel and form, and Subscribe's
// It shows only once a dropdown is open, so its code and the shared fold come after the first screen
const CloseAll = lazy(() => import("@neon1llc/portal/close-all").then((m) => ({ default: m.CloseAll })));
const DayPanel = lazy(() => import("./day-panel.tsx").then((m) => ({ default: m.DayPanel })));
const Subscribe = lazy(() => import("./calendar-subscribe.tsx").then((m) => ({ default: m.CalendarSubscribe })));


/** Does an entry fall on day d (a span covers each of its days)? */
const covers = (e: CalEntry, d: string) => e.date === d || (Boolean(e.endDate) && e.date <= d && d <= e.endDate!);


// The month calendar card on Home
export function ComingUp({ tid, base }: { tid: string; base: string }) {
  const { canWrite, org } = useOrg();
  // A private calendar address is for a client's own people; the sample portals run in the browser, where one would lead nowhere
  const maySubscribe = useMaySubscribe();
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
        {/* Makes its room as it comes, so the arrows are never pushed from under the pointer in one step */}
        <div className={`cal-today${thisMonth ? "" : " on"}`} inert={thisMonth}><button type="button" className="btn btn-ghost btn-sm" onClick={() => go(today.slice(0, 7))}>Today</button></div>
        <div className="cal-nav">
          {maySubscribe && <button type="button" className="btn btn-ghost btn-sm" aria-expanded={subscribing} onClick={() => setSubscribing(!subscribing)}>Subscribe</button>}
          <button type="button" className="icon-btn" onClick={() => go(shiftMonth(shown, -1))} aria-label={`Previous month, ${monthName(shiftMonth(shown, -1))}`} title="Previous month"><Arr mixed /></button>
          <button type="button" className="icon-btn" onClick={() => go(shiftMonth(shown, 1))} aria-label={`Next month, ${monthName(shiftMonth(shown, 1))}`} title="Next month"><Arr dir="right" mixed /></button>
        </div>
      </div>

      {/* The whole month: a button per day, today outlined, a mark per dated thing */}
      <div key={shown} className={`strip month${sparse ? " sparse" : ""}`} role="group" aria-label={`${monthName(shown)}: ${data.entries.length} dated things. Choose a day to see it${canWrite ? " or add to it" : ""}.`}>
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
      {picked && <Suspense fallback={null}><DayPanel tid={tid} base={base} day={picked} entries={on(picked)} events={data.events} canWrite={canWrite} close={() => setPicked(undefined)} /></Suspense>}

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
          <Suspense fallback={null}><CloseAll /></Suspense>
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
