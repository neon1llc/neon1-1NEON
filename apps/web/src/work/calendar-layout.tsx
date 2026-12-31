// apps/web/src/work/calendar-layout.tsx - The calendar layout: a month of weeks that start on Monday, every week the same
// height. Each item is a one-line chip on its due date, or a bar across its days when it has a start date too;
// each day names only the open items that didn't fit. The day number opens its whole list. A tray holds work
// with no date. After Plane's and GitHub Projects' calendars (and Google's month view): drag a chip to another
// day to change its date, or move the focused chip with Alt and the arrows (a day sideways, a week up or down),
// or open its dates from the day's list, which works from a keyboard or a phone. On a phone the month is a list
// of the days that have work, so nothing is dragged or squeezed into seven narrow columns.


import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from "react";
import { isFinished, isOpenWork, isOverdue, type Item } from "@1neon/domain";
import { Arr, dateLabel, daysLate, Dialog } from "../components/ui.tsx";
import { useLaneCount } from "./work-wait.tsx";
import { DateMenu, useOptimistic } from "./cards.tsx";
import { addDays, addMonths, agendaDays, itemsOn, longDay, monthGrid, monthStart, monthTitle, moveDates, weekLanes, type WeekSlot } from "./layout-math.ts";
import { DoneFold } from "./done-fold.tsx";
import type { WorkLayoutProps } from "./types.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// What a dragged item carries: which item, and the day it was picked up from
const CARRY = "application/x-1neon-day";

// How long a chip moved from the keyboard may take its focus back, in ms
const FOCUS_HOLD = 2000;

// Weekday names, Monday first
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** A custom property on an element's style: where a chip sits in its week's grid */
const place = (v: Record<string, number>) => v as unknown as CSSProperties;


/** One item on a day's list: the words wrap together, and its dates button keeps the end of the row */
function DayRow({ item: i, day, today, onOpen, onSet }: { item: Item; day: string; today: string; onOpen: () => void; onSet?: Parameters<typeof DateMenu>[0]["onSet"] }) {
  return (
    <li className={`wk-cal-row${i.status === "done" ? " is-done" : ""}`}>
      <span className="wk-cal-words">
        <button data-content="" type="button" className="item-open" onClick={onOpen}>{i.title}</button>
        {i.startDate && i.startDate < day && <span className="small muted">from {dateLabel(i.startDate)}</span>}
        {isOverdue(i, today) && <span className="small due-late">{daysLate(i.dueDate, false, today)}d late</span>}
      </span>
      {onSet && <DateMenu item={i} start onSet={onSet} />}
    </li>
  );
}


/** The month's weeks of days with their items, a tray for work with no date, and a list of the days with work for a phone */
export function CalendarLayout(p: WorkLayoutProps) {
  const lanes = useLaneCount();
  const [anchor, setAnchor] = useState(monthStart(p.today));
  // Play it back moves the day shown: the month follows it into another month, and back to today's
  const month = monthStart(p.today);
  useEffect(() => setAnchor(month), [month]);
  const [more, setMore] = useState<string>();
  const [over, setOver] = useState<string>();
  const [earlierOpen, setEarlierOpen] = useState(false);
  const o = useOptimistic(p.items);
  // A chip moved from the keyboard gets its focus back where it lands
  const back = useRef<{ id: string; until: number } | undefined>(undefined);
  // Dates are neon1's to plan; a client reads the calendar
  const live = p.editable && p.operator;
  // Dropped work has no place on a calendar
  const work = useMemo(() => p.items.filter((i) => i.status !== "cancelled").map(o.of), [p.items, o]);
  const dated = work.filter((i) => i.dueDate);
  const tray = work.filter((i) => !i.dueDate && !isFinished(i.status));
  const weeks = monthGrid(anchor);
  const source = (id: string) => p.items.find((i) => i.id === id);

  // The fresh items may reorder a week, which drops focus again, so it is taken back for a moment
  useEffect(() => {
    const b = back.current;
    if (!b) return;
    if (Date.now() > b.until) { back.current = undefined; return; }
    if (document.activeElement && document.activeElement !== document.body) return;
    document.querySelector<HTMLElement>(`[data-cal-item="${b.id}"] .item-open`)?.focus();
  }, [work]);

  // Change an item's dates, shown at once
  const set = (item: Item, body: Record<string, unknown> | undefined) => {
    const src = source(item.id);
    if (src && body) void o.change(p, src, body);
  };

  // The day under a pointer in a week: seven equal columns
  const dayAt = (week: readonly string[], el: HTMLElement, x: number) => {
    const r = el.getBoundingClientRect();
    return week[Math.min(6, Math.max(0, Math.floor(((x - r.left) / r.width) * 7)))]!;
  };
  const drop = (week: readonly string[]) => (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setOver(undefined);
    try {
      const { id, from } = JSON.parse(e.dataTransfer.getData(CARRY)) as { id: string; from?: string };
      const item = work.find((i) => i.id === id);
      if (item) set(item, moveDates(item, dayAt(week, e.currentTarget, e.clientX), from));
    } catch { /* something other than an item was dropped */ }
  };
  // Alt with an arrow moves the focused chip a day (left, right) or a week (up, down)
  const nudge = (i: Item) => (e: KeyboardEvent) => {
    const by = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" ? -7 : e.key === "ArrowDown" ? 7 : 0;
    if (!e.altKey || !by || !i.dueDate) return;
    e.preventDefault();
    back.current = { id: i.id, until: Date.now() + FOCUS_HOLD };
    set(i, moveDates(i, addDays(i.dueDate, by)));
  };

  // One item's chip or bar in a week, over its columns and in its lane
  const chip = (week: readonly string[], s: WeekSlot<Item>) => {
    const i = s.item;
    const late = isOverdue(i, p.today) ? daysLate(i.dueDate, false, p.today) : 0;
    const words = s.bar ? `${i.title}, ${dateLabel(i.startDate)} to ${dateLabel(i.dueDate)}` : `${i.title}, due ${dateLabel(i.dueDate)}`;
    const state = i.status === "done" ? "done" : late || i.status === "blocked" ? "late" : i.status === "doing" ? "doing" : "open";
    return (
      <li
        key={`${week[0]}|${i.id}|${s.from}`}
        data-cal-item={i.id}
        className={`wk-cal-chip${s.bar ? " is-bar" : ""}${s.before ? " is-before" : ""}${s.after ? " is-after" : ""} is-${state}`}
        style={place({ "--c": s.from + 1, "--e": s.to + 2, "--l": s.lane + 2 })}
        draggable={live}
        onKeyDown={live ? nudge(i) : undefined}
        onDragStart={live ? (e) => {
          const el = e.currentTarget.closest<HTMLElement>(".wk-cal-week")!;
          e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id, from: dayAt(week, el, e.clientX) }));
          e.dataTransfer.setData("text/plain", i.id);
          e.dataTransfer.effectAllowed = "move";
        } : undefined}
      >
        <i className="wk-cal-dot" aria-hidden="true" />
        <button data-content="" type="button" className="item-open" title={words} onClick={() => p.onOpen(i)}>
          {i.title}
          {late > 0 && <span className="sr">, {late}d late</span>}
        </button>
      </li>
    );
  };

  // The days of the visible month that have something due, for the phone's list
  const inMonth = dated.filter((i) => i.dueDate!.startsWith(anchor.slice(0, 7)));
  const here = more ? itemsOn(dated, more).sort((a, b) => Number(isOpenWork(b)) - Number(isOpenWork(a))) : [];
  const { days: agenda, earlier } = agendaDays(dated, anchor, p.today);

  // One day of the phone's list
  const agendaDay = (day: string) => (
    <section key={day} className={`wk-cal-ag${day === p.today ? " is-today" : ""}`} aria-label={longDay(day)}>
      <h3 className="section-h">{longDay(day)}{day === p.today && <> <small>Today</small></>}</h3>
      <ul>
        {inMonth.filter((i) => i.dueDate === day).map((i) => (
          <DayRow key={i.id} item={i} day={day} today={p.today} onOpen={() => p.onOpen(i)} onSet={live ? (body) => set(i, body) : undefined} />
        ))}
      </ul>
    </section>
  );

  return (
    <section className="wk-cal" aria-label="Calendar">
      <div className="wk-cal-bar">
        <h2 className="section-h" aria-live="polite">{monthTitle(anchor)}</h2>
        <div className="wk-cal-nav" role="group" aria-label="Month">
          <button type="button" className="wk-cal-btn" aria-label="Previous month" onClick={() => setAnchor(addMonths(anchor, -1))}><Arr mixed /></button>
          <button type="button" className="wk-cal-btn wk-cal-today" disabled={anchor === monthStart(p.today)} onClick={() => setAnchor(monthStart(p.today))}>Today</button>
          <button type="button" className="wk-cal-btn" aria-label="Next month" onClick={() => setAnchor(addMonths(anchor, 1))}><Arr dir="right" mixed /></button>
        </div>
      </div>

      <div className="wk-cal-grid" style={place({ "--lanes": lanes })}>
        <div className="wk-cal-head">{WEEKDAYS.map((d) => <span key={d} className="wk-cal-dow">{d}</span>)}</div>
        {weeks.map((week) => {
          const { slots, more: left } = weekLanes(dated, week, lanes);
          return (
            <div
              key={week[0]}
              className="wk-cal-week"
              onDragOver={live ? (e) => { e.preventDefault(); setOver(dayAt(week, e.currentTarget, e.clientX)); } : undefined}
              onDragLeave={live ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(undefined); } : undefined}
              onDrop={live ? drop(week) : undefined}
            >
              {week.map((day, c) => (
                <div
                  key={day}
                  className={`wk-cal-day${day.slice(0, 7) !== anchor.slice(0, 7) ? " is-out" : ""}${c > 4 ? " is-weekend" : ""}${day === p.today ? " is-today" : ""}${over === day ? " over" : ""}`}
                  style={place({ "--c": c + 1 })}
                  role="group"
                  aria-label={longDay(day)}
                >
                  {itemsOn(dated, day).length
                    ? <button type="button" className="wk-cal-n" aria-label={`Work on ${longDay(day)}`} aria-current={day === p.today ? "date" : undefined} aria-haspopup="dialog" onClick={() => setMore(day)}>{Number(day.slice(8))}</button>
                    : <span className="wk-cal-n">{Number(day.slice(8))}</span>}
                </div>
              ))}
              {slots.length > 0 && <ul className="wk-cal-items">{slots.map((s) => chip(week, s))}</ul>}
              {week.map((day, c) => {
                const n = left[c]!.length;
                if (!n) return null;
                const date = new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
                return (
                  <div key={day} className="wk-cal-more-wrap" style={place({ "--c": c + 1 })}>
                    <button type="button" className="wk-cal-more" aria-label={`${n} more on ${date}`} aria-haspopup="dialog" onClick={() => setMore(day)}>+{n}</button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* The whole day stays reachable even in the last week, clear of the grid's clip */}
      <Dialog className="wk-cal-pop" open={!!more} label={more ? `Work on ${longDay(more)}` : "Day"} onClose={() => setMore(undefined)}>
        {more && <>
          <header className="card-top">
            <h3 className="section-h">{longDay(more)}</h3>
            <button type="button" className="icon-act" aria-label="Close day" onClick={() => setMore(undefined)}><X size={18} aria-hidden="true" /></button>
          </header>
          <ul>
            {here.map((i) => (
              <DayRow key={i.id} item={i} day={more} today={p.today} onOpen={() => { setMore(undefined); p.onOpen(i); }} onSet={live ? (body) => set(i, body) : undefined} />
            ))}
          </ul>
        </>}
      </Dialog>

      <div className="wk-cal-agenda">
        {agenda.length === 0 && !earlier.count && <p className="helper wk-empty">Nothing due this month.</p>}
        {earlier.count > 0 && (
          <>
            <h3 className="section-h wk-group-h"><DoneFold label="Earlier" count={earlier.count} fold={{ open: earlierOpen, toggle: () => setEarlierOpen(!earlierOpen) }} /></h3>
            {earlierOpen && earlier.days.map((day) => agendaDay(day))}
          </>
        )}
        {agenda.map((day) => agendaDay(day))}
      </div>

      {tray.length > 0 && (
        <section className="wk-cal-tray" aria-label="No date">
          <h2 className="section-h">No date <small>{tray.length}</small></h2>
          <ul>
            {tray.map((i) => (
              <li
                key={i.id}
                className="wk-cal-chip is-only is-open"
                draggable={live}
                onDragStart={live ? (e) => { e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id })); e.dataTransfer.setData("text/plain", i.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
              >
                <i className="wk-cal-dot" aria-hidden="true" />
                <button data-content="" type="button" className="item-open" onClick={() => p.onOpen(i)}>{i.title}</button>
                {live && <DateMenu item={i} onSet={(body) => set(i, body)} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

