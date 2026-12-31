// apps/web/src/work/timeline-layout.tsx - The timeline layout: a row for each dated item on a scale of days, with a
// bar from its start to its due date (a diamond when it has only a due date), today and the project's target
// marked, and the work with no dates listed under it. After Plane's Gantt layout and GitHub Projects'
// roadmap: zoom between week, month, and quarter; drag a bar to move it or either end to change that date;
// open an item's dates from its row, which works from a keyboard. The title column stays put while the chart
// pans sideways, which is how a phone scrolls it.


import { Check, CircleAlert } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { isFinished, isOverdue, type Item } from "@1neon/domain";
import { dateLabel, daysLate } from "../components/ui.tsx";
import { DateMenu, useOptimistic } from "./cards.tsx";
import { edgePan } from "../lib/edge-pan.ts";
import { ZOOMS, barKind, barSpan, daysBetween, dragDates, place, ticks, timelineRange, type Zoom } from "./layout-math.ts";
import { nestedIds } from "./view-state.ts";
import type { WorkLayoutProps } from "./types.ts";
import { statusWord } from "../lib/statuswords.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// What a drag on a timeline bar changes
type Mode = "move" | "start" | "end";

// A press that moves less than this many pixels is a click, not a drag
const SLOP = 4;

// The zooms, widest scale first in the switch
const ZOOM_ORDER: Zoom[] = ["week", "month", "quarter"];


/** A custom property on an element's style: the chart's geometry is days, turned into lengths by the stylesheet */
const vars = (v: Record<string, number | string>) => v as unknown as CSSProperties;


// The same mark sits in the key, on a bar, and inside a milestone
function StateMark({ status }: { status: string }) {
  const Icon = status === "done" ? Check : status === "blocked" ? CircleAlert : undefined;
  return Icon ? <Icon aria-hidden="true" size={14} /> : null;
}


/** Dated work on a scale of days, then the work with no dates */
export function TimelineLayout(p: WorkLayoutProps) {
  const [zoom, setZoom] = useState<Zoom>("month");
  const [drag, setDrag] = useState<{ id: string; mode: Mode; by: number }>();
  const scroll = useRef<HTMLDivElement>(null);
  // Set while a bar is held by a mouse, to move it again as the chart pans under a still pointer
  const carried = useRef<{ to: () => void; scrolled: number; max: { x: number; y: number } } | undefined>(undefined);
  // The press under way: where it began, what it holds (the bar or one end), and how far it has gone
  const press = useRef<{ x: number; at: number; day: number; mode: Mode; by: number; moved: boolean }>({ x: 0, at: 0, day: 1, mode: "move", by: 0, moved: false });
  const o = useOptimistic(p.items);
  // Dates are neon1's to plan; a client reads the timeline
  const live = p.editable && p.operator;
  // Dropped work has no place on a plan
  const groups = useMemo(() => p.groups.map((g) => ({ ...g, items: g.items.filter((i) => i.status !== "cancelled").map(o.of) })), [p.groups, o]);
  const all = useMemo(() => [...new Map(groups.flatMap((g) => g.items).map((i) => [i.id, i])).values()], [groups]);
  const range = timelineRange(all, p.today, zoom, p.project.targetDate);
  const nested = useMemo(() => new Set(groups.flatMap((g) => [...nestedIds(g.items.filter((i) => barKind(i) !== "none"))])), [groups]);
  const none = all.filter((i) => barKind(i) === "none" && !isFinished(i.status));
  const grouped = p.view.group !== "none";
  const marks = [
    { label: p.past ? "Day shown" : "Today", date: p.today, at: daysBetween(range.start, p.today), kind: "today" },
    ...(p.project.targetDate ? [{ label: "Target date", date: p.project.targetDate, at: daysBetween(range.start, p.project.targetDate), kind: "target" }] : []),
  ].filter((m) => m.at >= 0 && m.at < range.days);

  // Use the visible track alone. The pinned title takes no part in the distance to today
  const hasDates = all.some((i) => barKind(i) !== "none");
  useLayoutEffect(() => {
    const el = scroll.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      const today = el.querySelector<HTMLElement>(".wk-tl-mark.is-today");
      const title = el.querySelector<HTMLElement>(".wk-tl-corner");
      if (!title || !el.clientWidth) return;
      const room = el.clientWidth - title.offsetWidth;
      // Open on today; when no work sits near it, open on the dated work nearest to it, so a bar is in view
      const chart = el.firstElementChild!.getBoundingClientRect().left;
      const marks = [...el.querySelectorAll<HTMLElement>(".wk-tl-bar, .wk-tl-ms")].map((b) => { const r = b.getBoundingClientRect(); return { l: r.left - chart, r: r.right - chart }; });
      const now = today ? today.offsetLeft : undefined;
      const gap = (m: { l: number; r: number }) => (now === undefined ? 0 : now < m.l ? m.l - now : now > m.r ? now - m.r : 0);
      const near = marks.sort((a, b) => gap(a) - gap(b))[0];
      const anchor = near && (now === undefined || gap(near) > room / 2) ? near.l - room / 8 : now;
      if (anchor === undefined) return;
      el.scrollLeft = anchor - title.offsetWidth - (anchor === now ? room / 3 : 0);
      resize.disconnect();
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [zoom, hasDates]);

  // The chart pans from its edges, beyond the pinned titles and header
  useEffect(() => {
    const el = scroll.current;
    if (!el) return;
    return edgePan(el, {
      // Held only once the pointer itself has dragged the bar: a press that stays put is a click, and must not pan the
      // chart under it and change the bar's dates
      dragging: () => Boolean(carried.current) && press.current.moved,
      pinned: () => ({ left: el.querySelector<HTMLElement>(".wk-tl-corner")?.offsetWidth ?? 0, top: el.querySelector<HTMLElement>(".wk-tl-head")?.offsetHeight ?? 0 }),
      limit: () => carried.current?.max,
      onPan: () => carried.current?.to(),
    });
  }, [hasDates]);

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
    press.current = { x: e.clientX, at: e.clientX, day: track.getBoundingClientRect().width / range.days, mode: ((e.target as HTMLElement).dataset.edge as Mode | undefined) ?? "move", by: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = scroll.current;
    if (!el || e.pointerType !== "mouse") return;
    const item = all.find((i) => i.id === e.currentTarget.dataset.item);
    if (item) carried.current = { to: () => carry(item), scrolled: el.scrollLeft, max: { x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight } };
  };
  // The days dragged: how far the pointer has gone, plus how far the chart has moved under it
  const carry = (item: Item) => {
    const dx = press.current.at - press.current.x + (scroll.current?.scrollLeft ?? 0) - (carried.current?.scrolled ?? scroll.current?.scrollLeft ?? 0);
    if (Math.abs(dx) >= SLOP) press.current.moved = true;
    if (!press.current.moved) return;
    press.current.by = Math.round(dx / press.current.day);
    setDrag({ id: item.id, mode: press.current.mode, by: press.current.by });
  };
  const move = (item: Item) => (e: PointerEvent<HTMLElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    press.current.at = e.clientX;
    carry(item);
  };
  const up = (item: Item) => (e: PointerEvent<HTMLElement>) => {
    carried.current = undefined;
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
    const late = isOverdue(shown, p.today) ? daysLate(shown.dueDate, false, p.today) : 0;
    const state = ["doing", "done", "blocked"].includes(i.status) ? i.status : "open";
    const roll = i.status === "doing" ? p.rollups.get(i.id) : undefined;
    const progress = roll?.percent === undefined ? "" : `, ${roll.done} of ${roll.total} done`;
    const dates = kind === "bar" ? `${dateLabel(shown.startDate)} to ${dateLabel(shown.dueDate ?? shown.startDate)}` : `due ${dateLabel(shown.dueDate)}`;
    const words = `${i.title}, ${statusWord(i.kind, i.status)}${progress}, ${dates}${late ? `, ${late}d late` : ""}`;
    return (
      <div key={i.id} className={`wk-tl-row${nested.has(i.id) ? " is-child" : ""}`}>
        <div className="wk-tl-title">
          <button data-content="" type="button" className="item-open wk-title" title={words} onClick={() => p.onOpen(i)}><span>{i.title}</span></button>
          {live && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
        </div>
        <div className="wk-tl-track">
          {at && (
            <button type="button" className={`wk-tl-${kind === "bar" ? "bar" : "ms"} is-${state}${late ? " is-late" : ""}${live ? " can-drag" : ""}${drag?.id === i.id ? " is-held" : ""}`}
              style={vars({ "--at": at.at, "--n": at.days, "--share": roll?.percent === undefined ? "var(--sp-2)" : `${roll.percent}%` })}
              aria-label={words} title={words} onPointerDown={down}
              onPointerMove={move(i)} onPointerUp={up(i)} data-item={i.id} onPointerCancel={() => { carried.current = undefined; setDrag(undefined); }} onClick={open(i)}>
              <StateMark status={state} />
              {live && kind === "bar" && <><span className="wk-tl-edge wk-tl-edge-start" data-edge="start" aria-hidden="true" /><span className="wk-tl-edge wk-tl-edge-end" data-edge="end" aria-hidden="true" /></>}
            </button>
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
          <div className="wk-tl-tools">
            <div className="switch" role="group" aria-label="Zoom">
              {ZOOM_ORDER.map((z) => <button key={z} type="button" aria-pressed={zoom === z} onClick={() => setZoom(z)}>{ZOOMS[z].label}</button>)}
            </div>
            <ul className="wk-tl-key" aria-label="States">
              {["open", "doing", "done", "blocked"].map((s) => (
                <li key={s}><span className={`wk-tl-sample is-${s}`} aria-hidden="true"><StateMark status={s} /></span>{statusWord("task", s)}</li>
              ))}
            </ul>
          </div>
          <div className="wk-tl-scroll" ref={scroll} role="region" aria-label="Timeline chart" tabIndex={0}>
            <div className="wk-tl-chart" data-zoom={zoom} style={vars({ "--days": range.days })}>
              <div className="wk-tl-head">
                <span className="wk-tl-title wk-tl-corner">Item</span>
                <div key={zoom} className="wk-tl-ticks" aria-hidden="true">
                  {ticks(range, zoom).map((t) => <span key={t.at} className="wk-tl-tick" style={vars({ "--at": t.at, "--n": t.days })}><span>{t.label}</span></span>)}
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
                <button data-content="" type="button" className="item-open" onClick={() => p.onOpen(i)}>{i.title}</button>
                {live && <DateMenu item={i} start onSet={(body) => set(i, body)} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
