// apps/web/src/work/SubItems.tsx - What an item sits under and what sits under it: its parent, its sub-items
// with how many are done, and a line to add another. After Plane's sub-work items and Linear's sub-issues.
// Anyone who can change work adds; a reader sees the list.


import { rollups, type Item } from "@1neon/domain";
import { useMemo, useState } from "react";
import { statusWord } from "../components/ItemPanel.tsx";
import { api } from "../lib/api.ts";
import { byRank, useRefresh } from "../lib/hooks.ts";
import { useReport } from "./report.ts";


/** The item's parent, its sub-items, and Add a sub-item */
export function SubItems({ item, items, tid, path, editable, onOpen }: { item: Item; items: readonly Item[]; tid: string; path: string; editable: boolean; onOpen: (id: string) => void }) {
  const refresh = useRefresh(tid);
  const report = useReport(tid);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const kids = useMemo(() => items.filter((i) => i.parentId === item.id && !i.archivedAt).sort(byRank), [items, item.id]);
  const parent = item.parentId ? items.find((i) => i.id === item.parentId) : undefined;
  const sum = useMemo(() => rollups(items).get(item.id), [items, item.id]);
  if (!parent && !kids.length && !editable) return null;
  return (
    <section className="pl-sec" aria-label="Sub-items">
      {parent && <p className="small pl-k">Under <button data-content="" type="button" className="linkish" onClick={() => onOpen(parent.id)}>{parent.title}</button></p>}
      {kids.length > 0 && (
        <div className="pl-group">
          <p className="pl-k">Sub-items{sum?.percent !== undefined && <small> {sum.done}/{sum.total}</small>}</p>
          <ul className="pl-list">
            {kids.map((k) => (
              <li key={k.id}>
                <button data-content="" type="button" className="item-open" onClick={() => onOpen(k.id)}>{k.title}</button>
                <small className="muted">{statusWord(k.kind, k.status)}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
      {editable && (
        <form className="pl-subadd" onSubmit={async (e) => {
          e.preventDefault();
          const t = title.trim();
          if (!t || busy) return;
          setBusy(true);
          try {
            await api(`${path}/items`, { method: "POST", body: { kind: "task", title: t, parentId: item.id } });
            setTitle((now) => (now.trim() === t ? "" : now));
            refresh();
          } catch (err) {
            report(err, "this item");
          }
          setBusy(false);
        }}>
          <input aria-label="Add a sub-item" placeholder="Add a sub-item" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
        </form>
      )}
    </section>
  );
}
