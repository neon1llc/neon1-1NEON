// apps/web/src/work/TimelineLayout.tsx - The timeline layout: a row for each dated item on a scale of days, with a
// bar from its start to its due date (a diamond when it has only a due date), today and the project's target
// marked, and the work with no dates listed under it. After Plane's Gantt layout and GitHub Projects'
// roadmap: zoom between week, month, and quarter; drag a bar to move it or either end to change that date;
// open an item's dates from its row, which works from a keyboard. The title column stays put while the chart
// pans sideways, which is how a phone scrolls it.


import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { isFinished, isOverdue, type Item } from "@1neon/domain";
import { dateLabel } from "../components/ui.tsx";
import { DateMenu, useOptimistic } from "./cards.tsx";
import { ZOOMS, barKind, barSpan, daysBetween, dragDates, place, ticks, timelineRange, type Zoom } from "./layoutMath.ts";
import type { WorkLayoutProps } from "./types.ts";


type Mode = "move" | "start" | "end";

// A press that moves less than this many pixels is a click, not a drag
const SLOP = 4;

// The zooms, widest scale first in the switch
const ZOOM_ORDER: Zoom[] = ["week", "month", "quarter"];


/** A custom property on an element's style: the chart's geometry is days, turned into lengths by the stylesheet */
const vars = (v: Record<string, number>) => v as unknown as CSSProperties;


/** Dated work on a scale of days, then the work with no dates */
export function TimelineLayout(p: WorkLayoutProps) {
  const [zoom, setZoom] = useState<Zoom>("month");
  const [drag, setDrag] = useState<{ id: string; mode: Mode; by: number }>();
  const scroll = useRef<HTMLDivElement>(null);
  // The press under way: where it began, what it holds (the bar or one end), and how far it has gone
  const press = useRef<{ x: number; day: number; mode: Mode; by: number; moved: boolean }>({ x: 0, day: 1, mode: "move", by: 0, moved: false });
  const o = useOptimistic(p.items);
  // Dates are neon1's to plan; a client reads the timeline
  const live = p.editable && p.operator;
  // Dropped work has no place on a plan
  const groups = useMemo(() => p.groups.map((g) => ({ ...g, items: g.items.filter((i) => i.status !== "cancelled").map(o.of) })), [p.groups, o]);
  const all = useMemo(() => [...new Map(groups.flatMap((g) => g.items).map((i) => [i.id, i])).values()], [groups]);
  const range = timelineRange(all, p.today, zoom, p.project.targetDate);
  const none = all.filter((i) => barKind(i) === "none" && !isFinished(i.status));
  const grouped = p.view.group !== "none";
  const marks = [
    { label: "Today", date: p.today, at: daysBetween(range.start, p.today), kind: "today" },
    ...(p.project.targetDate ? [{ label: "Target date", date: p.project.targetDate, at: daysBetween(range.start, p.project.targetDate), kind: "target" }] : []),
  ].filter((m) => m.at >= 0 && m.at < range.days);

  // Bring today into view when the chart opens or the scale changes
  useEffect(() => {
    const el = scroll.current;
    const today = marks.find((m) => m.kind === "today");
    if (el && today) el.scrollLeft = Math.max(0, (today.at / range.days) * el.scrollWidth - el.clientWidth / 3);
  }, [zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  // Change an item's dates, shown at once
  const set = (item: Item, body: Record<string, unknown> | undefined) => {
    const src = p.items.find((i) => i.id === item.id);
    if (src && body) void o.change(p, src, body);
  };

  // A press on a bar moves it, on an end changes that date; the days it spans are read from the track's width
  const down = (e: PointerEvent<HTMLElement>) => {
    if (!live || e.button !== 0 || e.pointerType === "touch") return;
    const track = e.currentTarget.closest<HTMLElement>(".wk-tl-track");
    if (!track) return;
    press.current = { x: e.clientX, day: track.getBoundingClientRect().width / range.days, mode: ((e.target as HTMLElement).dataset.edge as Mode | undefined) ?? "move", by: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (item: Item) => (e: PointerEvent<HTMLElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - press.current.x;
    if (Math.abs(dx) >= SLOP) press.current.moved = true;
    if (!press.current.moved) return;
    press.current.by = Math.round(dx / press.current.day);
    setDrag({ id: item.id, mode: press.current.mode, by: press.current.by });
  };
  const up = (item: Item) => (e: PointerEvent<HTMLElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (press.current.moved) set(item, dragDates(item, press.current.mode, press.current.by));
    setDrag(undefined);
  };
  // A click that ended a drag opens nothing
  const open = (item: Item) => () => {
    if (press.current.moved) { press.current.moved = false; return; }
    p.onOpen(item);
  };

  // One item's row: its title and dates control, and its mark on the track
  const row = (i: Item) => {
    const shown = drag?.id === i.id ? { ...i, ...dragDates(i, drag.mode, drag.by) } : i;
    const span = barSpan(shown);
    const at = span && place(span, range);
    const kind = barKind(shown);
    const late = isOverdue(i, p.today);
    const state = `${i.status === "done" ? " is-done" : ""}${late ? " is-late" : ""}`;
    const words = kind === "bar" ? `${i.title}, ${dateLabel(shown.startDate)} to ${dateLabel(shown.dueDate ?? shown.startDate)}` : `${i.title}, due ${dateLabel(i.dueDate)}`;
    return (
      <div key={i.id} className="wk-tl-row">
        <div className="wk-tl-title">
          <button type="button" className="item-open wk-title" title={i.title} onClick={() => p.onOpen(i)}>{i.title}</button>
          {live && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
        </div>
        <div className="wk-tl-track">
          {at && kind === "bar" && (
            <button type="button" className={`wk-tl-bar${state}${live ? " can-drag" : ""}${drag?.id === i.id ? " is-held" : ""}`} style={vars({ "--at": at.at, "--n": at.days })} aria-label={words} onPointerDown={down} onPointerMove={move(i)} onPointerUp={up(i)} onPointerCancel={() => setDrag(undefined)} onClick={open(i)}>
              {live && <><span className="wk-tl-edge wk-tl-edge-start" data-edge="start" aria-hidden="true" /><span className="wk-tl-edge wk-tl-edge-end" data-edge="end" aria-hidden="true" /></>}
            </button>
          )}
          {at && kind === "milestone" && (
            <button type="button" className={`wk-tl-ms${state}${live ? " can-drag" : ""}${drag?.id === i.id ? " is-held" : ""}`} style={vars({ "--at": at.at })} aria-label={words} onPointerDown={down} onPointerMove={move(i)} onPointerUp={up(i)} onPointerCancel={() => setDrag(undefined)} onClick={open(i)} />
          )}
        </div>
      </div>
    );
  };

  const dated = groups.map((g) => ({ ...g, items: g.items.filter((i) => barKind(i) !== "none") })).filter((g) => g.items.length);
  if (!dated.length && !none.length) return <p className="helper wk-empty">Nothing here.</p>;
  return (
    <section className="wk-tl" aria-label="Timeline">
      {dated.length > 0 && (
        <>
          <div className="switch wk-tl-zoom" role="group" aria-label="Zoom">
            {ZOOM_ORDER.map((z) => <button key={z} type="button" aria-pressed={zoom === z} onClick={() => setZoom(z)}>{ZOOMS[z].label}</button>)}
          </div>
          <div className="wk-tl-scroll" ref={scroll} role="region" aria-label="Timeline chart" tabIndex={0}>
            <div className="wk-tl-chart" data-zoom={zoom} style={vars({ "--days": range.days })}>
              <div className="wk-tl-head">
                <span className="wk-tl-title wk-tl-corner">Item</span>
                <div className="wk-tl-ticks" aria-hidden="true">
                  {ticks(range, zoom).map((t) => <span key={t.at} className="wk-tl-tick" style={vars({ "--at": t.at, "--n": t.days })}>{t.label}</span>)}
                  {marks.map((m) => <span key={m.kind} className={`wk-tl-mark-l is-${m.kind}`} style={vars({ "--at": m.at })}>{m.label}</span>)}
                </div>
              </div>
              {marks.map((m) => <span key={m.kind} className={`wk-tl-mark is-${m.kind}`} style={vars({ "--at": m.at })}><span className="sr">{m.label}, {dateLabel(m.date)}</span></span>)}
              <div>
                {dated.map((g) => (
                  <div key={g.key} className="wk-tl-group">
                    {grouped && <h2 className="section-h wk-tl-gh"><span>{g.label} <small>{g.items.length}</small></span></h2>}
                    {g.items.map(row)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {none.length > 0 && (
        <section className="wk-tl-none" aria-label="No dates">
          <h2 className="section-h">No dates <small>{none.length}</small></h2>
          <ul>
            {none.map((i) => (
              <li key={i.id}>
                <button type="button" className="item-open" onClick={() => p.onOpen(i)}>{i.title}</button>
                {live && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
