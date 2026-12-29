// apps/web/src/work/Relations.tsx - An item's relations: Blocks, Blocked by, Relates to, Duplicate of, and
// the Duplicated by it reads from the other side, each with the related item's title and state. After Plane's
// work item relations and Linear's relation menu (pick the kind, search the project's items by title). A
// blocked item says so quietly while what blocks it is still open. Anyone who can change work adds and
// removes; a reader sees the list.


import { isFinished, type Item, type RelationInput } from "@1neon/domain";
import { Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Act } from "../components/Act.tsx";
import { statusWord } from "../components/ItemPanel.tsx";
import { RELATION_CHOICES, RELATION_WORDS, openBlockers, relatable, relationGroups, useItemRelations, useRelationWrites } from "../lib/work.ts";
import { Pop } from "./Pop.tsx";
import { useReport } from "./report.ts";


/** "Blocked by X" while X is open work; "and 2 more" past the first. Nothing when nothing open holds it up */
export function BlockedLine({ item, items, tid, pid }: { item: Item; items: readonly Item[]; tid: string; pid: string }) {
  const rows = useItemRelations(tid, pid, item.id, true).data;
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const titles = rows && !isFinished(item.status) ? openBlockers(rows, byId) : [];
  if (!titles.length) return null;
  return <p className="small muted pl-blocked">Blocked by {titles[0]}{titles.length > 1 ? ` and ${titles.length - 1} more` : ""}</p>;
}


/** The kind to add, then a search of the project's items; choosing one relates it */
function Add({ item, items, rows, tid, pid }: { item: Item; items: readonly Item[]; rows: readonly { itemId: string }[]; tid: string; pid: string }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<RelationInput>("blocks");
  const [q, setQ] = useState("");
  const writes = useRelationWrites(tid, pid);
  const report = useReport(tid);
  const found = relatable(item, items, rows, q).slice(0, 8);
  const close = () => { setOpen(false); setQ(""); };
  const relate = async (other: Item) => {
    if (writes.add.isPending) return;
    try {
      await writes.add.mutateAsync({ from: item.id, to: other.id, type });
      close();
    } catch (e) {
      report(e, `“${other.title}”`);
    }
  };
  return (
    <Pop open={open} onClose={close} label="Add relation" className="pl-pop" trigger={
      <button type="button" className="pl-add" aria-haspopup="true" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}><Plus size={14} aria-hidden="true" /><span>Add relation</span></button>
    }>
      <div className="pl-pick">
        <select className="sel-sm" aria-label="Kind" value={type} onChange={(e) => setType(e.target.value as RelationInput)}>
          {RELATION_CHOICES.map((c) => <option key={c} value={c}>{RELATION_WORDS[c]}</option>)}
        </select>
        <input type="search" aria-label="Find an item" placeholder="Find an item" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && found[0]) { e.preventDefault(); void relate(found[0]); } }} />
        <ul className="wk-menu pl-found">
          {found.map((i) => (
            <li key={i.id}><button type="button" disabled={writes.add.isPending} onClick={() => void relate(i)}><span>{i.title}</span><small className="muted">{statusWord(i.kind, i.status)}</small></button></li>
          ))}
          {found.length === 0 && <li className="helper">{q.trim() ? "No match" : "Nothing to relate"}</li>}
        </ul>
      </div>
    </Pop>
  );
}


/** The relations section: each kind under its heading, then Add relation */
export function Relations({ item, items, tid, pid, editable, onOpen }: { item: Item; items: readonly Item[]; tid: string; pid: string; editable: boolean; onOpen: (id: string) => void }) {
  const rows = useItemRelations(tid, pid, item.id, true).data ?? [];
  const writes = useRelationWrites(tid, pid);
  const report = useReport(tid);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  if (!rows.length && !editable) return null;
  return (
    <section className="pl-sec" aria-label="Relations">
      {relationGroups(rows).map((g) => (
        <div key={g.type} className="pl-group">
          <p className="pl-k">{RELATION_WORDS[g.type]}</p>
          <ul className="pl-list">
            {g.rows.map((r) => {
              const other = byId.get(r.itemId);
              return (
                <li key={r.id}>
                  <button data-content="" type="button" className="item-open" onClick={() => onOpen(r.itemId)}>{other?.title ?? r.title}</button>
                  {other && <small className="muted">{statusWord(other.kind, other.status)}</small>}
                  {editable && (
                    <Act icon={X} label="Remove" title={`Remove: ${RELATION_WORDS[g.type]} ${r.title}`} run={() => void writes.remove.mutateAsync(r.id).catch((e) => report(e, "this relation"))} />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {editable && <Add item={item} items={items} rows={rows} tid={tid} pid={pid} />}
    </section>
  );
}
