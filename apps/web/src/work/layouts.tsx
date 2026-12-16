// apps/web/src/work/layouts.tsx - The layouts the Work view offers, in the order its switch shows them. One
// array: adding a layout is one entry here (and its id in LayoutId, types.ts). Each component takes
// WorkLayoutProps; see the contract at the top of types.ts.


import type { LucideIcon } from "lucide-react";
import { CalendarDays, ChartGantt, Kanban, List, Table } from "lucide-react";
import type { ComponentType } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { ListLayout } from "./ListLayout.tsx";
import type { LayoutId, WorkLayoutProps } from "./types.ts";


/** A layout: its address and stored name, its words and icon in the switch, and what draws it */
export interface Layout {
  id: LayoutId;
  label: string;
  icon: LucideIcon;
  component: ComponentType<WorkLayoutProps>;
}


// List draws at once; the other four load the first time someone switches to them (WorkView wraps them in Suspense)
const BoardLayout = lazyChunk(() => import("./BoardLayout.tsx").then((m) => ({ default: m.BoardLayout })));
const SheetLayout = lazyChunk(() => import("./SheetLayout.tsx").then((m) => ({ default: m.SheetLayout })));
const CalendarLayout = lazyChunk(() => import("./CalendarLayout.tsx").then((m) => ({ default: m.CalendarLayout })));
const TimelineLayout = lazyChunk(() => import("./TimelineLayout.tsx").then((m) => ({ default: m.TimelineLayout })));


/** Every layout that exists. List first: it is where a project opens until someone chooses another */
export const LAYOUTS: readonly Layout[] = [
  { id: "list", label: "List", icon: List, component: ListLayout },
  { id: "board", label: "Board", icon: Kanban, component: BoardLayout },
  { id: "sheet", label: "Spreadsheet", icon: Table, component: SheetLayout },
  { id: "calendar", label: "Calendar", icon: CalendarDays, component: CalendarLayout },
  { id: "timeline", label: "Timeline", icon: ChartGantt, component: TimelineLayout },
];
