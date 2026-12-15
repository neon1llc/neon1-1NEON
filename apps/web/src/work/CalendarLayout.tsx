// apps/web/src/work/CalendarLayout.tsx - The calendar layout: a month of weeks that start on Monday, each item on
// its due date (across its days when it also has a start date), a "+N more" for a crowded day, and a tray
// of work with no date. After Plane's calendar layout: drag an item to another day to change its date, or
// open its dates from the card, which works from a keyboard or a phone. On a phone the month is a list of the
// days that have work, so nothing is dragged or squeezed into seven narrow columns.


import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState, type DragEvent } from "react";
import { isFinished, isOverdue, type Item } from "@1neon/domain";
import { dateLabel, daysLate } from "../components/ui.tsx";
import { DateMenu, useOptimistic } from "./cards.tsx";
import { addMonths, itemsOn, longDay, monthGrid, monthStart, monthTitle, moveDates, spanPart, weekStart } from "./layoutMath.ts";
import type { WorkLayoutProps } from "./types.ts";


// Items a day shows before "+N more"
const MOST = 3;

// What a dragged item carries: which item, and the day it was picked up from
const CARRY = "application/x-1neon-day";

// Weekday names, Monday first
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];


/** The month's weeks of days with their items, a tray for work with no date, and a list of the days with work for a phone */
export function CalendarLayout(p: WorkLayoutProps) {
  const [anchor, setAnchor] = useState(monthStart(p.today));
  const [wide, setWide] = useState<ReadonlySet<string>>(new Set());
  const [over, setOver] = useState<string>();
  const o = useOptimistic(p.items);
  // Dates are neon1's to plan; a client reads the calendar
  const live = p.editable && p.operator;
  // Dropped work has no place on a calendar
  const work = useMemo(() => p.items.filter((i) => i.status !== "cancelled").map(o.of), [p.items, o]);
  const dated = work.filter((i) => i.dueDate);
  const tray = work.filter((i) => !i.dueDate && !isFinished(i.status));
  const weeks = monthGrid(anchor);
  // Lanes: inside a week each item keeps one row, so a span lines up across its days and the weeks stay level
  const lanes = useMemo(() => {
    const out = new Map<string, number>();
    for (const w of monthGrid(anchor)) {
      const ids = [...new Set(w.flatMap((d) => itemsOn(dated, d).map((i) => i.id)))];
      const taken: Set<string>[] = [];
      for (const id of ids) {
        const i = dated.find((x) => x.id === id)!;
        const days = w.filter((d) => itemsOn([i], d).length);
        let k = taken.findIndex((t) => !days.some((d) => t.has(d)));
        if (k < 0) k = taken.push(new Set()) - 1;
        days.forEach((d) => taken[k]!.add(d));
        out.set(`${w[0]}|${id}`, k);
      }
    }
    return out;
  }, [dated, anchor]);
  const source = (id: string) => p.items.find((i) => i.id === id);

  // Change an item's dates, shown at once
  const set = (item: Item, body: Record<string, unknown> | undefined) => {
    const src = source(item.id);
    if (src && body) void o.change(p, src, body);
  };
  const drop = (day: string) => (e: DragEvent) => {
    e.preventDefault();
    setOver(undefined);
    try {
      const { id, from } = JSON.parse(e.dataTransfer.getData(CARRY)) as { id: string; from?: string };
      const item = work.find((i) => i.id === id);
      if (item) set(item, moveDates(item, day, from));
    } catch { /* something other than an item was dropped */ }
  };
  const toggle = (day: string) => setWide(new Set(wide.has(day) ? [...wide].filter((d) => d !== day) : [...wide, day]));

  // An item's chip on a day: its title (on the first day of its span and each week's first), and the dates control
  const chip = (i: Item, day: string, key: string) => {
    const part = spanPart(i, day);
    const named = part === "only" || part === "start" || weekStart(day) === day;
    const late = isOverdue(i, p.today) ? daysLate(i.dueDate) : 0;
    return (
      <li
        key={key}
        className={`wk-cal-chip is-${part}${i.status === "done" ? " is-done" : ""}${late ? " is-late" : ""}`}
        draggable={live}
        onDragStart={live ? (e) => { e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id, from: day })); e.dataTransfer.setData("text/plain", i.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
      >
        <button type="button" className="item-open" onClick={() => p.onOpen(i)}>
          {named ? i.title : <span className="sr">{i.title}</span>}
          {late > 0 && <span className="sr">, {late}d late</span>}
        </button>
        {live && named && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
      </li>
    );
  };

  // The days of the visible month that have something due, for the phone's list
  const inMonth = dated.filter((i) => i.dueDate!.startsWith(anchor.slice(0, 7)));
  const agenda = [...new Set(inMonth.map((i) => i.dueDate!))].sort();

  return (
    <section className="wk-cal" aria-label="Calendar">
      <div className="wk-cal-bar">
        <h2 className="section-h" aria-live="polite">{monthTitle(anchor)}</h2>
        <div className="wk-cal-nav" role="group" aria-label="Month">
          <button type="button" className="wk-cal-btn" aria-label="Previous month" onClick={() => setAnchor(addMonths(anchor, -1))}><ChevronLeft size={16} aria-hidden="true" /></button>
          <button type="button" className="wk-cal-btn wk-cal-today" onClick={() => setAnchor(monthStart(p.today))}>Today</button>
          <button type="button" className="wk-cal-btn" aria-label="Next month" onClick={() => setAnchor(addMonths(anchor, 1))}><ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>

      <div className="wk-cal-grid">
        {WEEKDAYS.map((d) => <span key={d} className="wk-cal-dow">{d}</span>)}
        {weeks.flat().map((day) => {
          const wk = weekStart(day);
          const here = itemsOn(dated, day).sort((a, b) => lanes.get(`${wk}|${a.id}`)! - lanes.get(`${wk}|${b.id}`)!);
          const all = wide.has(day);
          const rows = weeks.find((w) => w[0] === wk)!.flatMap((d) => itemsOn(dated, d)).map((i) => lanes.get(`${wk}|${i.id}`)! + 1);
          const depth = all ? Math.max(...rows, 0) : Math.min(MOST, Math.max(...rows, 0));
          const slots = Array.from({ length: depth }, (_, k) => here.find((i) => lanes.get(`${wk}|${i.id}`) === k));
          const hidden = all ? 0 : here.filter((i) => lanes.get(`${wk}|${i.id}`)! >= MOST).length;
          return (
            <div
              key={day}
              className={`wk-cal-day${day.slice(0, 7) !== anchor.slice(0, 7) ? " is-out" : ""}${day === p.today ? " is-today" : ""}${over === day ? " over" : ""}`}
              role="group"
              aria-label={longDay(day)}
              onDragOver={live ? (e) => { e.preventDefault(); setOver(day); } : undefined}
              onDragLeave={live ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(undefined); } : undefined}
              onDrop={live ? drop(day) : undefined}
            >
              <span className="wk-cal-n">{day === p.today ? <><span className="sr">Today, </span>{Number(day.slice(8))}</> : Number(day.slice(8))}</span>
              {slots.length > 0 && <ul className="wk-cal-items">{slots.map((i, k) => i ? chip(i, day, i.id) : <li key={`g${k}`} className="wk-cal-chip is-gap" aria-hidden="true"><span className="item-open">&nbsp;</span></li>)}</ul>}
              {(hidden > 0 || all) && <button type="button" className="wk-cal-more" aria-expanded={all} onClick={() => toggle(day)}>{all ? "Show less" : `+${hidden} more`}</button>}
            </div>
          );
        })}
      </div>

      <div className="wk-cal-agenda">
        {agenda.length === 0 && <p className="helper wk-empty">Nothing due this month.</p>}
        {agenda.map((day) => (
          <section key={day} className={`wk-cal-ag${day === p.today ? " is-today" : ""}`} aria-label={longDay(day)}>
            <h3 className="section-h">{longDay(day)}{day === p.today && <> <small>Today</small></>}</h3>
            <ul>
              {inMonth.filter((i) => i.dueDate === day).map((i) => (
                <li key={i.id} className={`wk-cal-row${i.status === "done" ? " is-done" : ""}`}>
                  <button type="button" className="item-open" onClick={() => p.onOpen(i)}>{i.title}</button>
                  {i.startDate && i.startDate < day && <span className="small muted">from {dateLabel(i.startDate)}</span>}
                  {isOverdue(i, p.today) && <span className="small due-late">{daysLate(i.dueDate)}d late</span>}
                  {live && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {tray.length > 0 && (
        <section className="wk-cal-tray" aria-label="No date">
          <h2 className="section-h">No date <small>{tray.length}</small></h2>
          <ul>
            {tray.map((i) => (
              <li
                key={i.id}
                className="wk-cal-chip is-only"
                draggable={live}
                onDragStart={live ? (e) => { e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id })); e.dataTransfer.setData("text/plain", i.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
              >
                <button type="button" className="item-open" onClick={() => p.onOpen(i)}>{i.title}</button>
                {live && <DateMenu item={i} onSet={(body) => set(i, body)} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

