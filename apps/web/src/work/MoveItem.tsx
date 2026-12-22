// apps/web/src/work/MoveItem.tsx - Move work to another project of the organization: the "Move to project..."
// choice in an item's menu opens this small picker of the organization's other open projects. After Jira's
// Move and Linear's change of team, it says what comes along only when something does (sub-items).


import { moveSet, movableProblem, type Item, type Project } from "@1neon/domain";
import { useRef, useState } from "react";
import { type RowAction } from "../components/RowMenu.tsx";
import { useOrg } from "../components/Shell.tsx";
import { Dialog, useToast } from "../components/ui.tsx";
import { useProjects, useRefresh } from "../lib/hooks.ts";
import { plural } from "../lib/plural.ts";
import { targetsFor, useItemWrites } from "../lib/work.ts";
import { useReport } from "./report.ts";
import "./planning.css";


// A search box helps once the list outgrows a glance
const SEARCH_FROM = 6;

/** The menu choice and the picker it opens: render `picker` once beside the menu, and add `action(item)` to its actions */
export function useMoveItem(pid: string, onMoved?: () => void) {
  const { org } = useOrg();
  const projects = useProjects(org.id);
  const writes = useItemWrites(org.id, pid);
  const report = useReport(org.id);
  const refresh = useRefresh(org.id);
  const toast = useToast();
  const [asking, setAsking] = useState<{ item: Item; subs: number }>();
  const [q, setQ] = useState("");
  // The menu's dots button, so Escape or Cancel hands focus back to where the choice was made
  const from = useRef<HTMLElement | null>(null);
  const others = targetsFor(projects.data, pid);
  const close = () => { setAsking(undefined); setQ(""); queueMicrotask(() => from.current?.focus()); };

  // The choice for an item's menu, or nothing when this kind of item stays; with nowhere to go it says so
  const action = (item: Item, items?: readonly Item[]): RowAction | undefined => {
    if (movableProblem(item)) return undefined;
    const subs = items ? moveSet(items, item.id).length - 1 : 0;
    return {
      label: "Move to project…",
      reason: projects.data && !others.length ? "No other open project." : undefined,
      run: () => {
        from.current = document.activeElement?.closest(".row-menu")?.querySelector<HTMLElement>(".row-menu-btn") ?? null;
        setAsking({ item, subs });
      },
    };
  };

  const send = async (to: Project) => {
    const it = asking!.item;
    try {
      const done = await writes.move.mutateAsync({ id: it.id, version: it.version, toProjectId: to.id });
      toast(`Moved to ${to.key}: ${it.title}${done.moved > 1 ? ` and ${plural(done.moved - 1, "sub-item")}` : ""}`);
      refresh();
      setAsking(undefined);
      setQ("");
      onMoved?.();
      // The item has left this list: the keyboard lands on the list's first row
      setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) document.querySelector<HTMLElement>(".wk-title, .wk-layouts [aria-pressed=true]")?.focus(); }, 0);
    } catch (e) {
      report(e, `“${it.title}”`);
    }
  };

  const shown = others.filter((x) => !q.trim() || `${x.key} ${x.name}`.toLowerCase().includes(q.trim().toLowerCase()));
  const picker = (
    <Dialog open={Boolean(asking)} onClose={close} label="Move to project" className="pl-mgr">
      <header className="card-top"><h2>Move to project</h2></header>
      <div className="pl-pick">
        {asking && <p className="helper">{asking.subs ? `${asking.item.title} and its ${plural(asking.subs, "sub-item")}` : asking.item.title}</p>}
        {others.length > SEARCH_FROM && <input type="search" aria-label="Find a project" placeholder="Find a project" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} />}
        <ul className="wk-menu">
          {shown.map((x) => <li key={x.id}><button type="button" disabled={writes.move.isPending} onClick={() => void send(x)}><span>{x.name}</span><small className="muted">{x.key}</small></button></li>)}
          {shown.length === 0 && <li className="helper">No match.</li>}
        </ul>
      </div>
      <div className="actions"><button type="button" className="btn btn-ghost" onClick={close}>Cancel</button></div>
    </Dialog>
  );
  return { action, picker };
}
