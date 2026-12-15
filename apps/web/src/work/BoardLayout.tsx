// apps/web/src/work/BoardLayout.tsx - Cards in columns by the view's Group by (state, priority, assignee, label,
// deliverable, or part; state by default). After Linear's board and Plane's Kanban: drag a card to another
// column to change that field, or pick "Move to" on the card, which works from a keyboard or a phone. A
// client sees it read-only. On a phone the columns pan sideways inside the board.


import type { Item } from "@1neon/domain";
import { useMemo, useState, type DragEvent } from "react";
import { statusWord } from "../components/ItemPanel.tsx";
import { PRIORITY_WORDS } from "../lib/work.ts";
import { Card, QuickAdd, useOptimistic } from "./cards.tsx";
import { boardColumns, boardField, canTake, cardsIn, moveBody, type BoardField, type Column } from "./layoutMath.ts";
import type { Prop, WorkLayoutProps } from "./types.ts";
import { addIn } from "./viewState.ts";


// The card property a column already says, so its cards leave it out
const SAID: Record<BoardField, Prop | undefined> = { status: undefined, priority: "priority", assignee: "assignee", label: "labels", deliverable: "deliverable", part: undefined };

// What a dragged card carries: which card, and the column it was picked up from
const CARRY = "application/x-1neon-card";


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


/** Columns over the items the view kept; cards move between them by drag or by menu */
export function BoardLayout(p: WorkLayoutProps) {
  const [over, setOver] = useState<string>();
  const o = useOptimistic(p.items);
  const field = boardField(p.view.group);
  // Moving cards is neon1's: a client reads the board
  const live = p.editable && p.operator;
  const items = useMemo(() => p.items.map(o.of), [p.items, o]);
  const columns = useColumns(p, field, items);

  // Move a card from one column to another, shown at once
  const move = (id: string, from: string, to: string) => {
    const at = items.find((i) => i.id === id);
    const source = p.items.find((i) => i.id === id);
    const body = at && moveBody(field, at, from, to);
    if (source && body) void o.change(p, source, body);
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
    <section className="wk-bd" aria-label="Board">
      {columns.map((col) => {
        const cards = cardsIn(field, items, col.key);
        return (
          <div
            key={col.key}
            className={`wk-bd-col${over === col.key ? " over" : ""}`}
            role="group"
            aria-label={col.label}
            onDragOver={live ? (e) => { e.preventDefault(); setOver(col.key); } : undefined}
            onDragLeave={live ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(undefined); } : undefined}
            onDrop={live ? drop(col.key) : undefined}
          >
            <h2 className="section-h">{col.label} <small>{cards.length}</small></h2>
            {cards.map((i) => (
              <Card
                key={i.id}
                item={i}
                p={p}
                skip={SAID[field]}
                onDrag={live ? (e) => { e.dataTransfer.setData(CARRY, JSON.stringify({ id: i.id, from: col.key })); e.dataTransfer.setData("text/plain", i.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
              >
                {live && (
                  <select className="wk-move" aria-label={`Move ${i.title} to`} value="" onChange={(e) => { if (e.target.value) move(i.id, col.key, e.target.value); }}>
                    <option value="">Move to…</option>
                    {columns.filter((c) => c.key !== col.key && canTake(field, i, c.key)).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                  </select>
                )}
              </Card>
            ))}
            {live && <QuickAdd label={`Add to ${col.label}`} onAdd={(t) => p.add(t, addIn(field, col.key))} />}
          </div>
        );
      })}
    </section>
  );
}
