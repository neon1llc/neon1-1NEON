// apps/web/src/work/done-fold.tsx - One fold shared by the list and spreadsheet for this visit.


import { useEffect, useState } from "react";
import { isFinished, type Item } from "@1neon/domain";
import { Arr } from "../components/ui.tsx";
import { fade, lessMotion } from "../lib/motion.ts";
import type { WorkLayoutProps } from "./types.ts";


/** Let a confirmed change read in place before the row moves. A failed write never starts a move */
export function useDoneFold(items: readonly Item[]) {
  const [open, setOpen] = useState(false);
  const [settling, setSettling] = useState<ReadonlySet<string>>(new Set());
  const hold = (id: string) => {
    if (!lessMotion() && document.documentElement.dataset.motion !== "off") setSettling((ids) => new Set(ids).add(id));
  };

  // Start the pause when the refreshed status reaches the row, not while the request is in flight
  useEffect(() => {
    if (!settling.size) return;
    const finished = items.filter((i) => settling.has(i.id) && isFinished(i.status));
    if (!finished.length) return;
    const delay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-slow")) * 1000;
    const timer = setTimeout(() => fade(() => setSettling((ids) => {
      const next = new Set(ids);
      for (const i of finished) next.delete(i.id);
      return next;
    })), delay);
    return () => clearTimeout(timer);
  }, [items, settling]);

  return { open, toggle: () => setOpen(!open), settling, hold };
}


/** Keep the count on the trigger even while its rows are hidden. The phone calendar's Earlier uses the same fold */
export function DoneFold({ count, fold, label = "Done" }: { count: number; fold: WorkLayoutProps["fold"]; label?: string }) {
  return (
    <button data-content="" type="button" className="wk-finished" aria-expanded={fold.open} onClick={fold.toggle}>
      <Arr dir={fold.open ? "down" : "left"} mixed />{label} <small aria-live="polite">{count}</small>
    </button>
  );
}


/** When the focused row moves, keep the keyboard at the next row or the fold */
export function keepRowFocus(row: HTMLElement | null) {
  if (!row) return;
  return () => {
    if (!row.contains(document.activeElement)) return;
    const root = row.closest(".wk");
    const next = row.nextElementSibling?.querySelector<HTMLElement>(".wk-title");
    queueMicrotask(() => {
      if (document.activeElement !== document.body) return;
      const target = next?.isConnected ? next : root?.querySelector<HTMLElement>(".wk-finished") ?? [...root?.querySelectorAll<HTMLElement>(".wk-layouts [aria-pressed=true], .wk-layout") ?? []].find((e) => e.offsetWidth);
      target?.focus();
    });
  };
}
