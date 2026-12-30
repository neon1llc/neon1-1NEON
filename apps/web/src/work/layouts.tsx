// apps/web/src/work/layouts.tsx - The layouts the Work view offers, in the order its switch shows them. One
// array: adding a layout is one entry here (and its id in LayoutId, types.ts). Each component takes
// WorkLayoutProps; see the contract at the top of types.ts.


import type { LucideIcon } from "lucide-react";
import { CalendarDays, ChartGantt, Kanban, List, Table } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { ListLayout } from "./list-layout.tsx";
import type { LayoutId, WorkLayoutProps } from "./types.ts";


/** A layout: its address and stored name, its words and icon in the switch, and what draws it */
export interface Layout {
  id: LayoutId;
  label: string;
  icon: LucideIcon;
  component: ComponentType<WorkLayoutProps>;
  preload?: () => Promise<void>;
}


/** A warmed layout renders synchronously. Keep the first mount stable if it loaded through Suspense */
function deferred(load: () => Promise<ComponentType<WorkLayoutProps>>) {
  let ready: ComponentType<WorkLayoutProps> | undefined;
  const Lazy = lazyChunk(async () => ({ default: ready = await load() }));
  return {
    component(props: WorkLayoutProps) {
      const [Layout] = useState(() => ready ?? Lazy);
      return <Layout {...props} />;
    },
    async preload() { ready ??= await load(); },
  };
}


/** List is already in the project bundle */
export const LAYOUTS: readonly Layout[] = [
  { id: "list", label: "List", icon: List, component: ListLayout },
  { id: "board", label: "Board", icon: Kanban, ...deferred(() => import("./board-layout.tsx").then((m) => m.BoardLayout)) },
  { id: "sheet", label: "Spreadsheet", icon: Table, ...deferred(() => import("./sheet-layout.tsx").then((m) => m.SheetLayout)) },
  { id: "calendar", label: "Calendar", icon: CalendarDays, ...deferred(() => import("./calendar-layout.tsx").then((m) => m.CalendarLayout)) },
  { id: "timeline", label: "Timeline", icon: ChartGantt, ...deferred(() => import("./timeline-layout.tsx").then((m) => m.TimelineLayout)) },
];


/** Mount inside the boundary so the first layout and its data take priority */
export function WarmLayouts() {
  useEffect(() => {
    const warm = () => {
      for (const layout of LAYOUTS) void layout.preload?.().catch(() => { /* retry on selection */ });
    };
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(warm);
      return () => cancelIdleCallback(id);
    }
    const timer = setTimeout(warm);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
