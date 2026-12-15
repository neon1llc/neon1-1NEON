// apps/web/src/work/BoardLayout.tsx - Cards in four columns by status. Drag between columns with a mouse; on
// touch or a keyboard, the item's panel sets any status. New cards land in To do. This is the board the
// project had before the Work view, moved here to take WorkLayoutProps; a fuller Board replaces it.


import { useState, type DragEvent } from "react";
import { STATUS_WORDS } from "../components/ItemPanel.tsx";
import { Card, QuickAdd } from "./cards.tsx";
import type { WorkLayoutProps } from "./types.ts";


const COLUMNS = ["open", "doing", "blocked", "done"] as const;
const columnOf = (status: string) => ((COLUMNS as readonly string[]).includes(status) ? status : "open");


/** Four status columns over the items the view kept */
export function BoardLayout(p: WorkLayoutProps) {
  const [over, setOver] = useState<string>();
  // Dropped work isn't a card to move
  const work = p.items.filter((i) => i.status !== "cancelled");
  const drop = (col: string) => (e: DragEvent) => {
    e.preventDefault();
    setOver(undefined);
    const it = work.find((i) => i.id === e.dataTransfer.getData("text/plain"));
    if (it && columnOf(it.status) !== col) void p.patch(it, { status: col });
  };
  return (
    <section className="lens-board" aria-label="Board">
      {COLUMNS.map((col) => {
        const cards = work.filter((i) => columnOf(i.status) === col);
        return (
          <div key={col} className={`lens-col${over === col ? " over" : ""}`} onDragOver={p.editable ? (e) => { e.preventDefault(); setOver(col); } : undefined} onDragLeave={() => setOver(undefined)} onDrop={p.editable ? drop(col) : undefined}>
            <h2 className="section-h">{STATUS_WORDS[col]} <small>{cards.length}</small></h2>
            {cards.map((i) => (
              <div key={i.id} className="lens-slot">
                <Card item={i} p={p} onDrag={p.editable ? (e) => e.dataTransfer.setData("text/plain", i.id) : undefined} />
              </div>
            ))}
            {col === "open" && p.editable && <QuickAdd label="Add a card" onAdd={(t) => p.add(t)} />}
          </div>
        );
      })}
    </section>
  );
}
