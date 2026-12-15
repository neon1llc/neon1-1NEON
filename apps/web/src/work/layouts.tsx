// apps/web/src/work/layouts.tsx - The layouts the Work view offers, in the order its switch shows them. One
// array: adding a layout is one entry here (and its id in LayoutId, types.ts). Each component takes
// WorkLayoutProps; see the contract at the top of types.ts.


import type { LucideIcon } from "lucide-react";
import { CalendarDays, Kanban, List } from "lucide-react";
import type { ComponentType } from "react";
import { BoardLayout } from "./BoardLayout.tsx";
import { ListLayout } from "./ListLayout.tsx";
import { TimelineLayout } from "./TimelineLayout.tsx";
import type { LayoutId, WorkLayoutProps } from "./types.ts";


/** A layout: its address and stored name, its words and icon in the switch, and what draws it */
export interface Layout {
  id: LayoutId;
  label: string;
  icon: LucideIcon;
  component: ComponentType<WorkLayoutProps>;
}


/** Every layout that exists. List first: it is where a project opens until someone chooses another */
export const LAYOUTS: readonly Layout[] = [
  { id: "list", label: "List", icon: List, component: ListLayout },
  { id: "board", label: "Board", icon: Kanban, component: BoardLayout },
  { id: "timeline", label: "Timeline", icon: CalendarDays, component: TimelineLayout },
];
