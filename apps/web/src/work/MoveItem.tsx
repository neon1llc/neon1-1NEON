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
import { moveItem, targetsFor } from "../lib/work.ts";
import { useReport } from "./report.ts";
import "./planning.css";


// A search box helps once the list outgrows a glance
const SEARCH_FROM = 6;

/** The menu choice and the picker it opens: render `picker` once beside the menu, and add `action(item)` to its actions */
export function useMoveItem(pid: string, onMoved?: () => void) {
  const { org } = useOrg();
  const projects = useProjects(org.id);
  const report = useReport(org.id);
  const refresh = useRefresh(org.id);
  const toast = useToast();
  const [asking, setAsking] = useState<{ item: Item; subs: number }>();
  const [q, setQ] = useState("");
  const [sending, setSending] = useState(false);
  // The menu's dots button, so Escape or Cancel hands focus back to where the choice was made
  const from = useRef<HTMLElement | null>(null);
  // On touch the search stays closed until tapped, so the keyboard doesn't cover the list
  const touch = matchMedia("(pointer: coarse)").matches;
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
      setSending(true);
      const done = await moveItem(org.id, pid, it.id, it.version, to.id);
      toast(`Moved to ${to.key}: ${it.title}${done.moved > 1 ? ` and ${plural(done.moved - 1, "sub-item")}` : ""}`);
      setAsking(undefined);
      setQ("");
      // The panel closes before the lists refetch, so nothing asks for the item where it no longer is
      onMoved?.();
      setTimeout(refresh, 80);
      // The item has left this list: once the lists have refetched, the keyboard lands on the first card or row, else the layout tabs
      const land = () => {
        if (document.activeElement && document.activeElement !== document.body) return;
        for (const sel of ["[data-card] .item-open", ".wk-title", ".wk-layouts [aria-pressed=true]"]) {
          const el = document.querySelector<HTMLElement>(sel);
          el?.focus();
          if (el && document.activeElement === el) return;
        }
      };
      setTimeout(land, 400);
      setTimeout(land, 1200);
    } catch (e) {
      report(e, `“${it.title}”`);
    } finally {
      setSending(false);
    }
  };

  const shown = others.filter((x) => !q.trim() || `${x.key} ${x.name}`.toLowerCase().includes(q.trim().toLowerCase()));
  const picker = (
    <Dialog open={Boolean(asking)} onClose={close} label="Move to project" className="pl-mgr">
      <header className="card-top"><h2>Move to project</h2></header>
      <div className="pl-pick">
        {asking && <p className="helper">{asking.subs ? `${asking.item.title} and its ${plural(asking.subs, "sub-item")}` : asking.item.title}</p>}
        {others.length > SEARCH_FROM && <input type="search" autoFocus={!touch} aria-label="Find a project" placeholder="Find a project" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} />}
        <ul className="wk-menu">
          {shown.map((x) => <li key={x.id}><button type="button" disabled={sending} onClick={() => void send(x)}><span>{x.name}</span><small className="muted">{x.key}</small></button></li>)}
          {shown.length === 0 && <li className="helper">No match.</li>}
        </ul>
      </div>
      <div className="actions"><button type="button" className="btn btn-ghost" autoFocus={touch} onClick={close}>Cancel</button></div>
    </Dialog>
  );
  return { action, picker };
}
