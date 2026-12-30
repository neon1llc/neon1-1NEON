// apps/web/src/work/board-layout.tsx - Cards in columns by the view's Group by (state, priority, assignee, label,
// deliverable, or part; state by default). After Linear's board and Plane's Kanban: drag a card to another
// column to change that field, or use the card's "..." menu (Move to) or Alt with the left and right arrows,
// which work from a keyboard or a phone. A client sees it read-only. The board pans sideways inside itself.


import { isOpenWork, type Item } from "@1neon/domain";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { RowMenu } from "../components/row-menu.tsx";
import { useMoveItem } from "./move-item.tsx";
import { edgePan } from "../lib/edge-pan.ts";
import { PRIORITY_WORDS } from "../lib/work.ts";
import { workZoom } from "../lib/zoom.ts";
import { Card, QuickAdd, useOptimistic } from "./cards.tsx";
import { boardColumns, boardField, canTake, cardsIn, moveBody, type BoardField, type Column } from "./layout-math.ts";
import type { Prop, WorkLayoutProps } from "./types.ts";
import { addIn } from "./view-state.ts";
import { statusWord } from "../lib/statuswords.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// The card property a column already says, so its cards leave it out
const SAID: Record<BoardField, Prop | undefined> = { status: undefined, priority: "priority", assignee: "assignee", label: "labels", deliverable: "deliverable", part: "part" };

// What a dragged card carries: which card, and the column it was picked up from
const CARRY = "application/x-1neon-card";

// How long a card moved from the keyboard may take its focus back, in ms
const FOCUS_HOLD = 2000;


/** The board's columns for this project, in order */
function useColumns(p: WorkLayoutProps, field: BoardField, items: readonly Item[]): Column[] {
  return useMemo(() => boardColumns(field, items, {
    status: (s) => statusWord("task", s),
    priority: PRIORITY_WORDS,
    people: [...p.membersById.values()].map((m) => [m.userId, m.name || m.email] as const),
    labels: [...p.labelsById.values()].map((l) => [l.id, l.name] as const),
    deliverables: [...p.deliverablesById.values()].map((d) => [d.id, d.name] as const),
    parts: [...p.partsById.values()].sort((a, b) => a.startDate.localeCompare(b.startDate)).map((s) => [s.id, s.name] as const),
  }), [p.membersById, p.labelsById, p.deliverablesById, p.partsById, field, items]);
}


/** The plus reveals this column's own draft. Escape puts the keyboard back on the plus */
function ColumnHead({ col, count, add }: { col: Column; count: number; add?: (title: string) => Promise<boolean> }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (open) form.current?.querySelector("input")?.focus(); }, [open]);
  const label = `Add to ${col.label}`;
  return (
    <>
      <h2 className="section-h">{col.label} <small>{count}</small>
        {add && <button type="button" ref={button} className="icon-act" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}><Plus size={18} aria-hidden="true" /></button>}
      </h2>
      {add && <div hidden={!open} ref={form} onKeyDown={(e) => {
        if (e.key === "Escape") { e.stopPropagation(); setOpen(false); button.current?.focus(); }
      }}><QuickAdd label={label} onAdd={add} /></div>}
    </>
  );
}


/** The board pans and zooms independently of the page. Restore this entry, or start at active work on a phone */
function useBoardPosition() {
  return useCallback((el: HTMLElement) => {
    const leave = workZoom.join(el);
    const stop = edgePan(el, { carries: CARRY });
    const saved = history.state?.workBoard;
    const resize = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      resize.disconnect();
      if (el.scrollLeft || el.scrollTop) return;
      if (saved) {
        el.scrollTo(saved.left * workZoom.get(), saved.top * workZoom.get());
      } else if (matchMedia("(max-width: 640px)").matches) {
        const first = el.querySelector<HTMLElement>("[data-active]");
        if (first) el.scrollLeft = first.getBoundingClientRect().left - el.getBoundingClientRect().left;
      }
    });
    resize.observe(el);
    // A swipe to zero is also a position. Never reset it as the cards refresh
    const remember = () => {
      resize.disconnect();
      try {
        history.replaceState({ ...history.state, workBoard: { left: el.scrollLeft / workZoom.get(), top: el.scrollTop / workZoom.get() } }, "");
      } catch { /* history writes may be throttled during a long swipe */ }
    };
    el.addEventListener("scroll", remember);
    return () => { stop(); leave(); resize.disconnect(); el.removeEventListener("scroll", remember); };
  }, []);
}


/** Columns over the items the view kept; cards move between them by drag or by menu */
export function BoardLayout(p: WorkLayoutProps) {
  const board = useBoardPosition();
  const [over, setOver] = useState<string>();
  const o = useOptimistic(p.items);
  const field = boardField(p.view.group);
  // Moving cards is neon1's: a client reads the board
  const live = p.editable && p.operator;
  const mover = useMoveItem(p.project.id);
  const items = useMemo(() => p.items.map(o.of), [p.items, o]);
  const columns = useColumns(p, field, items);
  // A card moved from the keyboard gets its focus back in its new column
  const back = useRef<{ id: string; until: number } | undefined>(undefined);
  // The fresh items may reorder the column, which drops focus again, so it is taken back for a moment
  useEffect(() => {
    const b = back.current;
    if (!b) return;
    if (Date.now() > b.until) { back.current = undefined; return; }
    if (document.activeElement && document.activeElement !== document.body) return;
    document.querySelector<HTMLElement>(`[data-card="${b.id}"] .item-open`)?.focus();
  }, [items]);

  // Move a card from one column to another, shown at once
  const move = (id: string, from: string, to: string) => {
    const at = items.find((i) => i.id === id);
    const source = p.items.find((i) => i.id === id);
    const body = at && moveBody(field, at, from, to);
    if (source && body) void o.change(p, source, body);
  };
  // Where the card may go from here: the columns it can take, in order
  const targets = (i: Item, from: string) => columns.filter((c) => c.key !== from && canTake(field, i, c.key));
  // A card's menu: a column it can go to, another project, and a copy (a card the kind keeps in its project has none)
  const menuOf = (i: Item, from: string) => {
    const go = mover.action(i);
    const copy = mover.duplicate(i);
    const actions = [
      ...targets(i, from).map((c) => ({ label: `Move to ${c.label}`, run: () => { back.current = { id: i.id, until: Date.now() + FOCUS_HOLD }; move(i.id, from, c.key); } })),
      ...(go ? [go] : []),
      ...(copy ? [copy] : []),
    ];
    return actions.length ? <RowMenu label={`More for ${i.title}`} actions={actions} /> : undefined;
  };
  // Alt with an arrow moves the focused card a column left or right, to the nearest column that takes it
  const nudge = (i: Item, from: string) => (e: KeyboardEvent) => {
    if (!e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    const at = columns.findIndex((c) => c.key === from);
    const dir = e.key === "ArrowLeft" ? -1 : 1;
    const to = (dir < 0 ? columns.slice(0, at).reverse() : columns.slice(at + 1)).find((c) => canTake(field, i, c.key));
    e.preventDefault();
    if (!to) return;
    back.current = { id: i.id, until: Date.now() + FOCUS_HOLD };
    move(i.id, from, to.key);
  };
  const drop = (key: string) => (e: DragEvent) => {
    e.preventDefault();
    setOver(undefined);
    try {
      const { id, from } = JSON.parse(e.dataTransfer.getData(CARRY)) as { id: string; from: string };
      move(id, from, key);
    } catch { /* something other than a card was dropped */ }
  };

  if (!items.length && !live) return <p className="helper wk-empty">Nothing here.</p>;
  return (
    <section ref={board} className="wk-bd" aria-label="Board">
      {mover.picker}
      <div className="wk-bd-in">
      {columns.map((col) => {
        const cards = cardsIn(field, items, col.key);
        return (
          <div
            key={col.key}
            className={`wk-bd-col${over === col.key ? " over" : ""}`}
            data-active={cards.some((i) => i.status !== "backlog" && isOpenWork(i)) || undefined}
            role="group"
            aria-label={col.label}
            onDragOver={live ? (e) => { e.preventDefault(); setOver(col.key); } : undefined}
            onDragLeave={live ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(undefined); } : undefined}
            onDrop={live ? drop(col.key) : undefined}
          >
            <ColumnHead col={col} count={cards.length} add={live ? (t) => p.add(t, addIn(field, col.key)) : undefined} />
            {cards.map((i) => (
              <Card
                key={i.id}
                item={i}
                p={p}
                skip={SAID[field]}
                statusSaid={field === "status"}
                menu={live ? menuOf(i, col.key) : undefined}
                onKeyDown={live ? nudge(i, col.key) : undefined}
                onDrag={live ? (e) => { e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id, from: col.key })); e.dataTransfer.setData("text/plain", i.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
              />
            ))}
          </div>
        );
      })}
      </div>
    </section>
  );
}
