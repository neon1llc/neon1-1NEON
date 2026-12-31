// apps/web/src/work/types.ts - What the Work view and its layouts share: the view's state, and the one
// contract every layout (List, Board, Spreadsheet, Calendar, Timeline) is written against.
//
// Layout contract. work-view.tsx owns the project's items, the filter bar, the Display menu, saved views,
// the item panel, and every write. It filters, orders, and groups the items once (runView in
// @1neon/domain), then hands the result to the chosen layout, which only draws it:
//
//   - `items` is the flat list that passed the filter, in the view's order, each item once
//   - `groups` is the same items under the view's Group by, in display order (one group, key "all",
//     plus a trailing "finished" fold for default list and spreadsheet rows). An item with several labels sits in each label's group
//   - `onOpen(item)` opens the item's panel through the address (#item-<id>); a layout never renders
//     ItemPanel itself
//   - `view` carries the Display choices a layout should honor (`view.props`, `view.subItems`)
//   - `editable` says whether the person may change work; `operator` whether this is neon1. A client
//     (`!operator`) gets a calm, read-mostly layout: no quick add, no planning fields
//   - `patch` changes one field of an item and refreshes; `add` makes a task and refreshes
//   - `setSort` (when given) changes the view's Order by; the spreadsheet's headers use it
//
// To add a layout: put a component taking WorkLayoutProps in work/, add its id to LayoutId, and add one
// entry to LAYOUTS in work/layouts.tsx (its label, icon, and component). Nothing else changes: the
// switch, the address (?layout=), and the remembered choice all follow that array.


import type { Deliverable, Item, Label, Part, Project, Rollup, ViewFilter, ViewGroup, ViewSort } from "@1neon/domain";
import type { MemberRow } from "../lib/types.ts";


/** The layouts that exist, by their address and stored name. Add a layout's id here and to LAYOUTS */
export type LayoutId = "list" | "board" | "sheet" | "calendar" | "timeline";


/** Row properties a person can show or hide in a list */
export const PROPS = ["kind", "status", "labels", "priority", "assignee", "due", "deliverable", "part", "progress"] as const;
export type Prop = (typeof PROPS)[number];

/** Words for each property, as the Display menu lists them */
export const PROP_WORDS: Record<Prop, string> = {
  kind: "Kind", status: "State", labels: "Labels", priority: "Priority", assignee: "Assignee", due: "Due date", deliverable: "Deliverable", part: "Part", progress: "Sub-items",
};


/** What the view shows now: which items, how grouped and ordered, and how a row looks. Layout is the person's own and is not part of a saved view */
export interface WorkViewState {
  layout: LayoutId;
  filter: ViewFilter;
  group: ViewGroup;
  // The first entry is Order by; later ones break ties
  sort: ViewSort[];
  // Items that sit under another item show among the rest, or only under their parent
  subItems: boolean;
  props: Prop[];
}


/** One section of a grouped list */
export interface WorkGroup {
  key: string;
  label: string;
  items: Item[];
}


/** What a layout receives (see the contract at the top of this file) */
export interface WorkLayoutProps {
  project: Project;
  items: Item[];
  groups: WorkGroup[];
  fold: { open: boolean; toggle: () => void };
  labelsById: ReadonlyMap<string, Label>;
  membersById: ReadonlyMap<string, MemberRow>;
  deliverablesById: ReadonlyMap<string, Deliverable>;
  partsById: ReadonlyMap<string, Part>;
  onOpen: (item: Item) => void;
  // The rest a layout needs to draw and change work
  view: WorkViewState;
  rollups: ReadonlyMap<string, Rollup>;
  today: string;
  // Set while Play it back shows a past day: `today` is then that day, and nothing is changed
  past?: true;
  kindLabel: (k: Item["kind"]) => string;
  editable: boolean;
  operator: boolean;
  // Answers with the item's new version when the write lands
  patch: (item: Item, body: Record<string, unknown>) => Promise<number | void>;
  // Changes Order by (a spreadsheet's header click); absent when a layout may not reorder the view
  setSort?: (sort: ViewSort[]) => void;
  add: (title: string, extra?: Record<string, unknown>) => Promise<boolean>;
}
